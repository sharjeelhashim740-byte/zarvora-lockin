import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLockinServer } from '../../server/app.mjs';
import { createRateLimiter, hashPassword, verifyPassword } from '../../server/security.mjs';

let ctx;
let base;
let clock;

async function start(options = {}) {
  clock = Date.parse('2026-12-11T12:00:00Z');
  const staticDir = mkdtempSync(join(tmpdir(), 'lockin-static-'));
  mkdirSync(join(staticDir, 'app'));
  writeFileSync(join(staticDir, 'index.html'), '<!doctype html><title>site</title>');
  writeFileSync(join(staticDir, 'app', 'index.html'), '<!doctype html><title>app</title>');
  ctx = createLockinServer({ staticDir, now: () => clock, ...options });
  await new Promise((resolve) => ctx.server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${ctx.server.address().port}`;
}

function call(path, { method = 'GET', body, cookie, origin = base, headers = {} } = {}) {
  return fetch(base + path, {
    method,
    redirect: 'manual',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(origin && method !== 'GET' ? { Origin: origin } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const sessionCookie = (response) => (response.headers.get('set-cookie') || '').split(';')[0];

async function signup(email = 'sam@example.com', extra = {}) {
  const response = await call('/api/signup', { method: 'POST', body: { email, password: 'calm-focus-42', ...extra } });
  return { response, data: await response.json(), cookie: sessionCookie(response) };
}

beforeEach(() => start());
afterEach(() => new Promise((resolve) => ctx.server.close(resolve)));

describe('accounts', () => {
  it('signs up, keeps the session in an HttpOnly cookie and reports a Free plan', async () => {
    const { response, data, cookie } = await signup('  Sam@Example.com ');
    expect(response.status).toBe(201);
    expect(data.email).toBe('sam@example.com');
    expect(data.referralCode).toMatch(/^LOCKIN-[A-HJ-KM-NP-Z2-9]{6}$/);
    expect(data.plan).toEqual({ tier: 'free', source: 'none', expiresAt: '' });
    const setCookie = response.headers.get('set-cookie');
    expect(setCookie).toMatch(/HttpOnly/);
    expect(setCookie).toMatch(/SameSite=Lax/);
    const me = await call('/api/me', { cookie });
    expect(me.status).toBe(200);
    expect((await me.json()).email).toBe('sam@example.com');
  });

  it('stores only a scrypt hash, never the password', async () => {
    await signup();
    const row = ctx.db.prepare('SELECT pass_hash FROM users').get();
    expect(row.pass_hash).toMatch(/^scrypt\$32768\$8\$1\$/);
    expect(row.pass_hash).not.toContain('calm-focus-42');
    expect(await verifyPassword('calm-focus-42', row.pass_hash)).toBe(true);
    expect(await verifyPassword('wrong', row.pass_hash)).toBe(false);
  });

  it('rejects bad emails, short passwords and duplicate accounts', async () => {
    expect((await signup('not-an-email')).response.status).toBe(400);
    const short = await call('/api/signup', { method: 'POST', body: { email: 'a@b.co', password: 'short' } });
    expect(short.status).toBe(400);
    await signup();
    expect((await signup('SAM@example.com')).response.status).toBe(409);
  });

  it('logs in and out with one generic error for wrong email or password', async () => {
    await signup();
    const wrongPass = await call('/api/login', {
      method: 'POST',
      body: { email: 'sam@example.com', password: 'nope-nope' },
    });
    const noUser = await call('/api/login', {
      method: 'POST',
      body: { email: 'who@example.com', password: 'nope-nope' },
    });
    expect(wrongPass.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect((await wrongPass.json()).error).toBe((await noUser.json()).error);
    const ok = await call('/api/login', {
      method: 'POST',
      body: { email: 'sam@example.com', password: 'calm-focus-42' },
    });
    expect(ok.status).toBe(200);
    const cookie = sessionCookie(ok);
    await call('/api/logout', { method: 'POST', cookie, body: {} });
    expect((await (await call('/api/me', { cookie })).json()).signedIn).toBe(false);
  });

  it('expires sessions after 30 days', async () => {
    const { cookie } = await signup();
    clock += 31 * 86_400_000;
    expect((await (await call('/api/me', { cookie })).json()).signedIn).toBe(false);
  });

  it('deletes the account only with the right password', async () => {
    const { cookie } = await signup();
    expect((await call('/api/account', { method: 'DELETE', cookie, body: { password: 'wrong-one' } })).status).toBe(
      401,
    );
    expect((await call('/api/account', { method: 'DELETE', cookie, body: { password: 'calm-focus-42' } })).status).toBe(
      200,
    );
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(0);
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n).toBe(0);
  });
});

describe('referrals', () => {
  it('links a new account to the friend whose code was used', async () => {
    const friend = await signup('friend@example.com');
    const { response, data } = await signup('new@example.com', {
      referralCode: friend.data.referralCode.toLowerCase(),
    });
    expect(response.status).toBe(201);
    expect(data.referred).toBe(true);
    expect(data.referralDiscountAvailable).toBe(true);
    expect(friend.data.referred).toBe(false);
  });

  it('refuses unknown or malformed codes without creating the account', async () => {
    expect((await signup('a@example.com', { referralCode: 'LOCKIN-ZZZZZZ' })).response.status).toBe(400);
    expect((await signup('a@example.com', { referralCode: '<script>' })).response.status).toBe(400);
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM users').get().n).toBe(0);
  });
});

describe('pro status', () => {
  it('turns Pro on for a paid period and off when it ends', async () => {
    const { cookie } = await signup();
    ctx.grantPro('sam@example.com', { source: 'google_play', externalId: 'order-1', days: 31 });
    let me = await (await call('/api/me', { cookie })).json();
    expect(me.plan.tier).toBe('pro');
    expect(me.plan.source).toBe('google_play');
    clock += 32 * 86_400_000;
    me = await (await call('/api/me', { cookie: sessionCookie(await relogin()) })).json();
    expect(me.plan.tier).toBe('free');
  });

  it('ignores the same store order twice', async () => {
    await signup();
    ctx.grantPro('sam@example.com', { source: 'paddle', externalId: 'txn-9' });
    expect(() => ctx.grantPro('sam@example.com', { source: 'paddle', externalId: 'txn-9' })).toThrow();
  });
});

async function relogin() {
  return call('/api/login', { method: 'POST', body: { email: 'sam@example.com', password: 'calm-focus-42' } });
}

describe('request safety', () => {
  it('blocks cross-site and origin-less writes', async () => {
    const evil = await call('/api/signup', {
      method: 'POST',
      origin: 'https://evil.example',
      body: { email: 'x@example.com', password: 'calm-focus-42' },
    });
    expect(evil.status).toBe(403);
    const none = await call('/api/signup', {
      method: 'POST',
      origin: '',
      body: { email: 'x@example.com', password: 'calm-focus-42' },
    });
    expect(none.status).toBe(403);
  });

  it('requires JSON and caps the body size', async () => {
    const form = await call('/api/login', { method: 'POST', headers: { 'Content-Type': 'text/plain' } });
    expect(form.status).toBe(415);
    const huge = await call('/api/login', { method: 'POST', body: { email: 'a@b.co', password: 'x'.repeat(20_000) } });
    expect(huge.status).toBe(413);
  });

  it('rate-limits repeated login attempts', async () => {
    await signup();
    const statuses = [];
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await call('/api/login', {
        method: 'POST',
        body: { email: 'sam@example.com', password: 'guess-' + attempt },
      });
      statuses.push(response.status);
    }
    expect(statuses).toContain(429);
  });

  it('sends security headers and never serves files outside the site folder', async () => {
    const page = await call('/');
    expect(page.status).toBe(200);
    expect(page.headers.get('content-security-policy')).toMatch(/frame-ancestors 'none'/);
    expect(page.headers.get('x-content-type-options')).toBe('nosniff');
    expect((await call('/app')).status).toBe(301);
    expect(await (await call('/app/')).text()).toContain('<title>app</title>');
    expect((await call('/../package.json')).status).toBe(404);
    expect((await call('/%2e%2e/%2e%2e/etc/passwd')).status).toBe(404);
    expect((await call('/api/nothing')).status).toBe(404);
  });
});

describe('rate limiter', () => {
  it('allows the limit per window then resets', () => {
    let time = 0;
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => time });
    expect([limiter.take('k'), limiter.take('k'), limiter.take('k')]).toEqual([true, true, false]);
    time = 1000;
    expect(limiter.take('k')).toBe(true);
  });

  it('hashes the same password differently each time', async () => {
    expect(await hashPassword('same-password')).not.toBe(await hashPassword('same-password'));
  });
});

describe('behind the HTTPS proxy', () => {
  it('rate-limits each visitor by their real address, not the proxy', async () => {
    await new Promise((resolve) => ctx.server.close(resolve));
    await start({ trustProxy: true });
    const attempt = (ip) =>
      call('/api/login', {
        method: 'POST',
        headers: { 'X-Forwarded-For': `9.9.9.9, ${ip}` },
        body: { email: `x${Math.random()}@example.com`, password: 'nope-nope' },
      });
    const busy = [];
    for (let index = 0; index < 21; index += 1) busy.push((await attempt('203.0.113.7')).status);
    expect(busy).toContain(429);
    expect((await attempt('198.51.100.2')).status).toBe(401); // a different visitor is unaffected
  });
});
