import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createSandboxProvider } from '../../worker/providers/sandbox.js';
import { BASE, createHarness } from './harness.js';

async function setup() {
  const provider = createSandboxProvider({ secret: 'test-secret' });
  const h = await createHarness({ paymentProvider: provider });
  return { h, provider };
}

async function buy(b, planId, outcome = 'paid') {
  const made = await b.request('/api/checkout', { method: 'POST', json: { planId, returnPath: '/app/' } });
  const { order, redirectUrl } = await made.json();
  const html = await (await b.request(redirectUrl)).text();
  const done = await b.request('/api/payments/sandbox/complete', {
    method: 'POST',
    form: { order: order.id, outcome },
  });
  return { made, order, html, done };
}

describe('website checkout', () => {
  it('needs an account and a real plan, and prices orders on the server', async () => {
    const { h } = await setup();
    const b = h.browser();
    expect((await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).status).toBe(401);
    await b.signIn();
    const cheeky = await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1', amount: 1 } });
    expect((await cheeky.json()).order.amount).toBe(230);
    expect((await b.request('/api/checkout', { method: 'POST', json: { planId: 'free-forever' } })).status).toBe(400);
  });

  it('turns a paid order into Pro for the right number of days and returns to the app', async () => {
    const { h } = await setup();
    const b = h.browser();
    await b.signIn();
    const { made, html, done, order } = await buy(b, 'm3');
    expect(made.status).toBe(201);
    expect(html).toContain('Rs 650');
    expect(html).toContain('no real money');
    expect(done.headers.get('location')).toBe(`${BASE}/app/?payment=paid&order=${order.id}`);
    const me = await b.me();
    expect(me.plan.tier).toBe('pro');
    expect(Date.parse(me.plan.expiresAt) - h.clock.now).toBe(92 * 86_400_000);
    expect((await (await b.request(`/api/orders/${order.id}`)).json()).order.status).toBe('paid');
  });

  it('adds new months on top of time already paid for', async () => {
    const { h } = await setup();
    const b = h.browser();
    await b.signIn();
    const start = h.clock.now;
    await buy(b, 'm1');
    h.clock.now += 10 * 86_400_000;
    await buy(b, 'm1');
    expect(Date.parse((await b.me()).plan.expiresAt)).toBe(start + 62 * 86_400_000);
  });

  it('gives nothing for a cancelled payment', async () => {
    const { h } = await setup();
    const b = h.browser();
    await b.signIn();
    const { done, order } = await buy(b, 'm1', 'cancel');
    expect(done.headers.get('location')).toContain('payment=cancelled');
    expect((await b.me()).plan.tier).toBe('free');
    expect((await h.app.payments.getOrder(order.id)).status).toBe('failed');
  });

  it('applies the referral discount to the first order only', async () => {
    const { h } = await setup();
    const friend = h.browser();
    await friend.signIn('friend@example.com');
    const b = h.browser();
    await b.signIn('new@example.com', { ref: (await friend.me()).referralCode });
    const first = await buy(b, 'm1');
    expect(first.order).toMatchObject({ amount: 115, discount: 115 });
    expect(first.html).toContain('Referral discount');
    expect((await b.me()).referralDiscountAvailable).toBe(false);
    expect((await buy(b, 'm1')).order).toMatchObject({ amount: 230, discount: 0 });
  });

  it('keeps orders private to their owner', async () => {
    const { h } = await setup();
    const sam = h.browser();
    await sam.signIn('sam@example.com');
    const eve = h.browser();
    await eve.signIn('eve@example.com');
    const { order } = await (await sam.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).json();
    expect((await eve.request(`/api/orders/${order.id}`)).status).toBe(404);
    expect((await eve.request(`/api/payments/sandbox/pay?order=${order.id}`)).status).toBe(404);
    expect(
      (
        await eve.request('/api/payments/sandbox/complete', {
          method: 'POST',
          form: { order: order.id, outcome: 'paid' },
        })
      ).status,
    ).toBe(404);
  });

  it('limits how many orders one account can start in 15 minutes', async () => {
    const { h } = await setup();
    const b = h.browser();
    await b.signIn();
    const statuses = [];
    for (let i = 0; i < 11; i += 1)
      statuses.push((await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).status);
    expect(statuses.slice(0, 10).every((s) => s === 201)).toBe(true);
    expect(statuses[10]).toBe(429);
  });
});

describe('payment confirmations (webhooks)', () => {
  async function pending() {
    const { h, provider } = await setup();
    const b = h.browser();
    await b.signIn();
    const { order } = await (await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).json();
    return { h, provider, b, order: await h.app.payments.getOrder(order.id) };
  }

  it('accepts a correctly signed confirmation once, even if it is sent twice', async () => {
    const { h, provider, b, order } = await pending();
    const { raw, headers } = await provider.signedConfirmation({ order, paid: true });
    const send = () =>
      h.browser().request('/api/payments/webhook/sandbox', { method: 'POST', origin: '', body: raw, headers });
    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    expect((await h.db.prepare('SELECT COUNT(*) AS n FROM entitlements').first()).n).toBe(1);
    expect((await b.me()).plan.tier).toBe('pro');
  });

  it('rejects forged or underpaid confirmations', async () => {
    const { h, provider, b, order } = await pending();
    const { raw } = await provider.signedConfirmation({ order, paid: true });
    const forged = await h.browser().request('/api/payments/webhook/sandbox', {
      method: 'POST',
      origin: '',
      body: raw,
      headers: { 'x-sandbox-signature': 'ab'.repeat(32) },
    });
    expect(forged.status).toBe(401);
    const cheap = JSON.stringify({ ...JSON.parse(raw), amount: 1 });
    const underpaid = await h.browser().request('/api/payments/webhook/sandbox', {
      method: 'POST',
      origin: '',
      body: cheap,
      headers: { 'x-sandbox-signature': createHmac('sha256', 'test-secret').update(cheap).digest('hex') },
    });
    expect(underpaid.status).toBe(400);
    expect((await b.me()).plan.tier).toBe('free');
  });

  it('says payments are closed when no provider is set', async () => {
    const h = await createHarness();
    const b = h.browser();
    expect((await (await b.request('/api/health')).json()).payments).toBeNull();
    await b.signIn();
    expect((await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).status).toBe(503);
  });
});
