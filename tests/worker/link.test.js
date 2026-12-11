import { describe, expect, it } from 'vitest';
import { BASE, createHarness } from './harness.js';

async function start(h) {
  const app = h.browser(); // the downloadable app: no cookies, uses the returned token
  const res = await app.request('/api/link/start', { method: 'POST', json: {} });
  return { app, res, body: await res.json() };
}
const claim = (app, secret) => app.request('/api/link/claim', { method: 'POST', json: { secret } });
const asApp = (app, token, path, init = {}) =>
  app.request(path, { ...init, headers: { ...(init.headers || {}), authorization: `Bearer ${token}` } });

describe('signing in the downloadable apps with a code', () => {
  it('gives the app its own session once the code is approved in a signed-in browser', async () => {
    const h = await createHarness();
    const { app, res, body } = await start(h);
    expect(res.status).toBe(201);
    expect(body.code).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(body.approveUrl).toBe(`${BASE}/app/?link=${body.code}`);
    expect((await claim(app, body.secret)).status).toBe(202);

    const browser = h.browser();
    await browser.signIn('desk@example.com');
    const approved = await browser.request('/api/link/approve', {
      method: 'POST',
      json: { code: body.code.toLowerCase().replace('-', ' ') },
    });
    expect(approved.status).toBe(200);

    const claimed = await claim(app, body.secret);
    expect(claimed.status).toBe(200);
    const { token, email } = await claimed.json();
    expect(email).toBe('desk@example.com');
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect((await claim(app, body.secret)).status).toBe(410); // works once

    expect(await (await asApp(app, token, '/api/me')).json()).toMatchObject({
      signedIn: true,
      email: 'desk@example.com',
    });
    expect((await asApp(app, token, '/api/logout', { method: 'POST', json: {} })).status).toBe(200);
    expect((await (await asApp(app, token, '/api/me')).json()).signedIn).toBe(false);
    expect((await browser.me()).signedIn).toBe(true); // the browser stays signed in
  });

  it('needs a signed-in browser to approve, and expires after 10 minutes', async () => {
    const h = await createHarness();
    const { app, body } = await start(h);
    expect((await h.browser().request('/api/link/approve', { method: 'POST', json: { code: body.code } })).status).toBe(
      401,
    );
    h.clock.now += 11 * 60_000;
    const browser = h.browser();
    await browser.signIn();
    expect((await browser.request('/api/link/approve', { method: 'POST', json: { code: body.code } })).status).toBe(
      404,
    );
    expect((await claim(app, body.secret)).status).toBe(410);
  });

  it('rejects wrong secrets, junk codes, forged tokens and other websites', async () => {
    const h = await createHarness();
    const { app, body } = await start(h);
    expect((await claim(app, 'ab'.repeat(32))).status).toBe(410);
    expect((await claim(app, 'nope')).status).toBe(400);
    const browser = h.browser();
    await browser.signIn();
    expect((await browser.request('/api/link/approve', { method: 'POST', json: { code: 'O0O0-1I1I' } })).status).toBe(
      400,
    );
    const evil = await browser.request('/api/link/approve', {
      method: 'POST',
      json: { code: body.code },
      origin: 'https://evil.example',
    });
    expect(evil.status).toBe(403);
    expect((await (await asApp(app, 'cd'.repeat(32), '/api/me')).json()).signedIn).toBe(false);
  });
});
