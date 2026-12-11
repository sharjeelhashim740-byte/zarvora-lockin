import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLockinServer } from '../../server/app.mjs';
import { createSandboxProvider } from '../../server/providers/sandbox.mjs';

let ctx;
let base;
let clock;
let provider;

async function start(options = {}) {
  clock = Date.parse('2026-12-11T12:00:00Z');
  provider = createSandboxProvider({ secret: 'test-secret' });
  ctx = createLockinServer({ paymentProvider: provider, now: () => clock, ...options });
  await new Promise((resolve) => ctx.server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${ctx.server.address().port}`;
}

function call(path, { method = 'GET', body, cookie, form, headers = {}, origin = base } = {}) {
  return fetch(base + path, {
    method,
    redirect: 'manual',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      ...(origin && method !== 'GET' ? { Origin: origin } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: form ? new URLSearchParams(form).toString() : body === undefined ? undefined : JSON.stringify(body),
  });
}

async function account(email, referralCode) {
  const response = await call('/api/signup', {
    method: 'POST',
    body: { email, password: 'calm-focus-42', ...(referralCode ? { referralCode } : {}) },
  });
  return { data: await response.json(), cookie: (response.headers.get('set-cookie') || '').split(';')[0] };
}

async function buy(cookie, planId, outcome = 'paid') {
  const made = await call('/api/checkout', { method: 'POST', cookie, body: { planId, returnPath: '/app/' } });
  const { order, redirectUrl } = await made.json();
  const page = await call(new URL(redirectUrl).pathname + new URL(redirectUrl).search, { cookie });
  const html = await page.text();
  const done = await call('/api/payments/sandbox/complete', {
    method: 'POST',
    cookie,
    form: { order: order.id, outcome },
  });
  return { made, order, html, done };
}

const me = async (cookie) => (await call('/api/me', { cookie })).json();

beforeEach(() => start());
afterEach(() => new Promise((resolve) => ctx.server.close(resolve)));

describe('website checkout', () => {
  it('needs an account and a real plan, and prices orders on the server', async () => {
    expect((await call('/api/checkout', { method: 'POST', body: { planId: 'm1' } })).status).toBe(401);
    const { cookie } = await account('sam@example.com');
    const bad = await call('/api/checkout', { method: 'POST', cookie, body: { planId: 'm1', amount: 1 } });
    expect((await bad.json()).order.amount).toBe(230); // a price sent by the browser is ignored
    expect((await call('/api/checkout', { method: 'POST', cookie, body: { planId: 'free-forever' } })).status).toBe(
      400,
    );
  });

  it('turns a paid order into Pro for the right number of days and returns to the app', async () => {
    const { cookie } = await account('sam@example.com');
    const { made, html, done, order } = await buy(cookie, 'm3');
    expect(made.status).toBe(201);
    expect(html).toContain('Rs 650');
    expect(html).toContain('no real money');
    expect(done.status).toBe(303);
    expect(done.headers.get('location')).toBe(`${base}/app/?payment=paid&order=${order.id}`);
    const profile = await me(cookie);
    expect(profile.plan.tier).toBe('pro');
    expect(Date.parse(profile.plan.expiresAt) - clock).toBe(92 * 86_400_000);
    const status = await (await call(`/api/orders/${order.id}`, { cookie })).json();
    expect(status.order.status).toBe('paid');
  });

  it('adds new months on top of time already paid for', async () => {
    const { cookie } = await account('sam@example.com');
    await buy(cookie, 'm1');
    clock += 10 * 86_400_000;
    await buy(cookie, 'm1');
    const profile = await me(cookie);
    expect(Date.parse(profile.plan.expiresAt)).toBe(Date.parse('2026-12-11T12:00:00Z') + 62 * 86_400_000);
  });

  it('gives Pro nothing for a cancelled payment', async () => {
    const { cookie } = await account('sam@example.com');
    const { done, order } = await buy(cookie, 'm1', 'cancel');
    expect(done.headers.get('location')).toContain('payment=cancelled');
    expect((await me(cookie)).plan.tier).toBe('free');
    expect(ctx.payments.getOrder(order.id).status).toBe('failed');
  });

  it('applies the referral discount to the first order only', async () => {
    const friend = await account('friend@example.com');
    const { cookie } = await account('new@example.com', friend.data.referralCode);
    const first = await buy(cookie, 'm1');
    expect(first.order).toMatchObject({ amount: 115, discount: 115 });
    expect(first.html).toContain('Referral discount');
    expect((await me(cookie)).referralDiscountAvailable).toBe(false);
    const second = await buy(cookie, 'm1');
    expect(second.order).toMatchObject({ amount: 230, discount: 0 });
  });

  it('keeps orders private to their owner', async () => {
    const sam = await account('sam@example.com');
    const eve = await account('eve@example.com');
    const made = await call('/api/checkout', { method: 'POST', cookie: sam.cookie, body: { planId: 'm1' } });
    const { order } = await made.json();
    expect((await call(`/api/orders/${order.id}`, { cookie: eve.cookie })).status).toBe(404);
    expect((await call(`/api/payments/sandbox/pay?order=${order.id}`, { cookie: eve.cookie })).status).toBe(404);
    const steal = await call('/api/payments/sandbox/complete', {
      method: 'POST',
      cookie: eve.cookie,
      form: { order: order.id, outcome: 'paid' },
    });
    expect(steal.status).toBe(404);
  });

  it('refuses a return link that points to another website', async () => {
    const { cookie } = await account('sam@example.com');
    const made = await call('/api/checkout', {
      method: 'POST',
      cookie,
      body: { planId: 'm1', returnPath: '//evil.example/' },
    });
    const { order } = await made.json();
    expect(ctx.payments.getOrder(order.id).return_path).toBe('/app/');
  });
});

describe('payment confirmations (webhooks)', () => {
  async function pendingOrder() {
    const { cookie } = await account('sam@example.com');
    const made = await call('/api/checkout', { method: 'POST', cookie, body: { planId: 'm1' } });
    return { cookie, order: ctx.payments.getOrder((await made.json()).order.id) };
  }

  it('accepts a correctly signed confirmation once, even if it is sent twice', async () => {
    const { cookie, order } = await pendingOrder();
    const { raw, headers } = provider.signedConfirmation({ order, paid: true });
    const send = () =>
      call('/api/payments/webhook/sandbox', { method: 'POST', origin: '', body: JSON.parse(raw), headers });
    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM entitlements').get().n).toBe(1);
    expect((await me(cookie)).plan.tier).toBe('pro');
  });

  it('rejects forged or altered confirmations', async () => {
    const { cookie, order } = await pendingOrder();
    const { raw } = provider.signedConfirmation({ order, paid: true });
    const forged = await call('/api/payments/webhook/sandbox', {
      method: 'POST',
      origin: '',
      body: JSON.parse(raw),
      headers: { 'x-sandbox-signature': 'ab'.repeat(32) },
    });
    expect(forged.status).toBe(401);
    // Signed, but for less money than the order costs.
    const cheap = JSON.stringify({ ...JSON.parse(raw), amount: 1 });
    const { createHmac } = await import('node:crypto');
    const sig = createHmac('sha256', 'test-secret').update(cheap).digest('hex');
    const underpaid = await call('/api/payments/webhook/sandbox', {
      method: 'POST',
      origin: '',
      body: JSON.parse(cheap),
      headers: { 'x-sandbox-signature': sig },
    });
    expect(underpaid.status).toBe(400);
    expect((await me(cookie)).plan.tier).toBe('free');
  });

  it('says payments are closed when no provider is set, and never runs the sandbox in production', async () => {
    await new Promise((resolve) => ctx.server.close(resolve));
    await start({ paymentProvider: null });
    expect((await (await call('/api/health')).json()).payments).toBeNull();
    const { cookie } = await account('sam@example.com');
    expect((await call('/api/checkout', { method: 'POST', cookie, body: { planId: 'm1' } })).status).toBe(503);
    expect(() => createLockinServer({ paymentProvider: createSandboxProvider(), secureCookies: true })).toThrow(
      /local testing/,
    );
  });
});
