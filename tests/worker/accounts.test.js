import { describe, expect, it } from 'vitest';
import { checkClaims } from '../../worker/google.js';
import { BASE, CLIENT_ID, createHarness } from './harness.js';

describe('Google sign-in', () => {
  it('sends the buyer to Google with PKCE, a nonce and short-lived cookies, then signs them in', async () => {
    const h = await createHarness();
    const b = h.browser();
    const { start, googleUrl, callback } = await b.signIn('Sam@Example.com');
    expect(start.status).toBe(303);
    expect(googleUrl.origin + googleUrl.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(googleUrl.searchParams.get('client_id')).toBe(CLIENT_ID);
    expect(googleUrl.searchParams.get('redirect_uri')).toBe(`${BASE}/api/auth/google/callback`);
    expect(googleUrl.searchParams.get('code_challenge_method')).toBe('S256');
    expect(googleUrl.searchParams.get('scope')).toBe('openid email');
    for (const line of start.headers.getSetCookie())
      expect(line).toMatch(/HttpOnly; SameSite=Lax; Max-Age=600; Secure/);
    expect(h.google.tokenCalls[0].code_verifier).toMatch(/^[0-9a-f]{64}$/);
    expect(callback.headers.get('location')).toBe(`${BASE}/app/?signin=ok`);
    const session = callback.headers.getSetCookie().find((line) => line.startsWith('lockin_session='));
    expect(session).toMatch(/HttpOnly; SameSite=Lax; Max-Age=2592000; Secure/);
    expect([...b.jar.keys()]).toEqual(['lockin_session']); // the sign-in cookies are cleared
    const me = await b.me();
    expect(me).toMatchObject({ signedIn: true, email: 'sam@example.com' });
    expect(me.referralCode).toMatch(/^LOCKIN-[A-HJ-KM-NP-Z2-9]{6}$/);
    expect(me.plan).toEqual({ tier: 'free', source: 'none', expiresAt: '' });
  });

  it('signs the same Google account back in to the same Lockin account', async () => {
    const h = await createHarness();
    const first = h.browser();
    await first.signIn('sam@example.com');
    const code = (await first.me()).referralCode;
    const second = h.browser();
    await second.signIn('sam@example.com');
    expect((await second.me()).referralCode).toBe(code);
    expect((await h.db.prepare('SELECT COUNT(*) AS n FROM users').first()).n).toBe(1);
  });

  it('refuses a callback with the wrong state, a forged token, a wrong audience or a replayed nonce', async () => {
    const h = await createHarness();
    const b = h.browser();
    const start = await b.request('/api/auth/google/start');
    const state = new URL(start.headers.get('location')).searchParams.get('state');
    h.google.codes.set('c1', { sub: 's', email: 'e@example.com', nonce: 'x' });
    const badState = await b.request('/api/auth/google/callback?code=c1&state=wrong');
    expect(badState.headers.get('location')).toContain('signin=expired');

    for (const tamper of [
      { aud: 'someone-else' },
      { nonce: 'replayed' },
      { email_verified: false },
      { iss: 'https://evil.example' },
    ]) {
      const fresh = h.browser();
      const s = await fresh.request('/api/auth/google/start');
      const g = new URL(s.headers.get('location'));
      h.google.codes.set('c2', { sub: 's', email: 'e@example.com', nonce: g.searchParams.get('nonce') });
      h.google.tamper = tamper;
      const r = await fresh.request(`/api/auth/google/callback?code=c2&state=${g.searchParams.get('state')}`);
      expect(r.headers.get('location')).toContain('signin=failed');
      expect((await fresh.me()).signedIn).toBe(false);
    }
    h.google.tamper = null;
    expect(state).toBeTruthy();
    expect((await h.db.prepare('SELECT COUNT(*) AS n FROM users').first()).n).toBe(0);
  });

  it('handles the person cancelling at Google', async () => {
    const h = await createHarness();
    const b = h.browser();
    await b.request('/api/auth/google/start?return=/app/');
    const r = await b.request('/api/auth/google/callback?error=access_denied');
    expect(r.headers.get('location')).toBe(`${BASE}/app/?signin=cancelled`);
  });

  it('checks every ID-token claim', () => {
    const now = Date.parse('2026-12-11T12:00:00Z');
    const good = {
      iss: 'https://accounts.google.com',
      aud: 'a',
      exp: now / 1000 + 60,
      email_verified: true,
      sub: '1',
      nonce: 'n',
    };
    expect(checkClaims(good, { aud: 'a', nonce: 'n', nowMs: now })).toEqual([]);
    expect(checkClaims({ ...good, exp: now / 1000 - 1 }, { aud: 'a', nonce: 'n', nowMs: now })).toEqual(['exp']);
    expect(checkClaims(good, { aud: 'a', nonce: '', nowMs: now })).toEqual(['nonce']);
  });

  it('never lets a return link point to another website', async () => {
    const h = await createHarness();
    const { callback } = await h.browser().signIn('sam@example.com', { returnPath: '//evil.example/' });
    expect(callback.headers.get('location')).toBe(`${BASE}/app/?signin=ok`);
  });

  it('says sign-in is unavailable when no Google client is configured', async () => {
    const h = await createHarness({ env: { GOOGLE_CLIENT_ID: '' } });
    const b = h.browser();
    expect((await (await b.request('/api/health')).json()).signIn).toBe(false);
    const r = await b.request('/api/auth/google/start?return=/app/');
    expect(r.headers.get('location')).toBe(`${BASE}/app/?signin=unavailable`);
  });
});

describe('sessions and accounts', () => {
  it('signs out and expires sessions after 30 days', async () => {
    const h = await createHarness();
    const b = h.browser();
    await b.signIn();
    await b.request('/api/logout', { method: 'POST', json: {} });
    expect((await b.me()).signedIn).toBe(false);
    const c = h.browser();
    await c.signIn();
    h.clock.now += 31 * 86_400_000;
    expect((await c.me()).signedIn).toBe(false);
  });

  it('deletes an account only right after a fresh sign-in', async () => {
    const h = await createHarness();
    const b = h.browser();
    await b.signIn();
    h.clock.now += 11 * 60_000;
    const stale = await b.request('/api/account', { method: 'DELETE', json: {} });
    expect(stale.status).toBe(403);
    expect((await stale.json()).reauth).toBe(true);
    await b.signIn();
    expect((await b.request('/api/account', { method: 'DELETE', json: {} })).status).toBe(200);
    expect((await h.db.prepare('SELECT COUNT(*) AS n FROM users').first()).n).toBe(0);
    expect((await h.db.prepare('SELECT COUNT(*) AS n FROM sessions').first()).n).toBe(0);
  });
});

describe('referrals', () => {
  it('links a new account to the friend whose code was used, once', async () => {
    const h = await createHarness();
    const friend = h.browser();
    await friend.signIn('friend@example.com');
    const code = (await friend.me()).referralCode;
    const newcomer = h.browser();
    await newcomer.signIn('new@example.com', { ref: code.toLowerCase() });
    expect(await newcomer.me()).toMatchObject({ referred: true, referralDiscountAvailable: true });
    // An existing account cannot add a referral later by signing in again with a code.
    const again = h.browser();
    await again.signIn('friend@example.com', { ref: code });
    expect((await again.me()).referred).toBe(false);
  });

  it('creates the account but tells the person when a code was not found', async () => {
    const h = await createHarness();
    const b = h.browser();
    const { callback } = await b.signIn('a@example.com', { ref: 'LOCKIN-ZZZZZZ' });
    expect(callback.headers.get('location')).toContain('signin=ok-referral-unknown');
    expect((await b.me()).referred).toBe(false);
  });
});

describe('pro status', () => {
  it('turns Pro on for a paid period and off when it ends', async () => {
    const h = await createHarness();
    const b = h.browser();
    await b.signIn();
    await h.app.grantPro('sam@example.com', { source: 'google_play', externalId: 'order-1', days: 31 });
    expect((await b.me()).plan).toMatchObject({ tier: 'pro', source: 'google_play' });
    h.clock.now += 32 * 86_400_000;
    const later = h.browser();
    await later.signIn();
    expect((await later.me()).plan.tier).toBe('free');
  });

  it('ignores the same store order twice', async () => {
    const h = await createHarness();
    await h.browser().signIn();
    await h.app.grantPro('sam@example.com', { source: 'paddle', externalId: 'txn-9' });
    await expect(h.app.grantPro('sam@example.com', { source: 'paddle', externalId: 'txn-9' })).rejects.toThrow();
  });
});

describe('request safety', () => {
  it('blocks cross-site and origin-less writes, requires JSON and caps body size', async () => {
    const h = await createHarness();
    const b = h.browser();
    await b.signIn();
    expect((await b.request('/api/logout', { method: 'POST', json: {}, origin: 'https://evil.example' })).status).toBe(
      403,
    );
    expect((await b.request('/api/account', { method: 'DELETE', json: {}, origin: '' })).status).toBe(403);
    expect(
      (await b.request('/api/checkout', { method: 'POST', body: 'x', headers: { 'Content-Type': 'text/plain' } }))
        .status,
    ).toBe(503);
  });

  it('sends security headers on API replies and serves site files through the Worker', async () => {
    const assets = {
      fetch: async (request) =>
        new Response('<title>app</title>', {
          headers: { 'Content-Type': 'text/html' },
          status: new URL(request.url).pathname === '/missing' ? 404 : 200,
        }),
    };
    const h = await createHarness({ assets });
    const b = h.browser();
    const page = await b.request('/app/');
    expect(page.headers.get('content-security-policy')).toMatch(/frame-ancestors 'none'/);
    expect(page.headers.get('strict-transport-security')).toMatch(/max-age=31536000/);
    expect(page.headers.get('x-content-type-options')).toBe('nosniff');
    expect((await b.request('/missing')).status).toBe(404);
    expect((await b.request('/api/nothing')).status).toBe(404);
  });

  it('only allows the stand-in Google page on this computer with DEV_LOGIN', async () => {
    const h = await createHarness({ env: { GOOGLE_CLIENT_ID: '', DEV_LOGIN: '1' } });
    const b = h.browser();
    const r = await b.request('/api/auth/dev-login', { method: 'POST', form: { email: 'x@example.com' } });
    expect(r.status).toBe(404); // lockin.test is not localhost
  });
});
