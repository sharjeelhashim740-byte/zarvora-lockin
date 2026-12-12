// A pretend form-based gateway (how PayFast and most Pakistani gateways work): the browser POSTs a form
// to the gateway, the buyer is sent back, and the server verifies the result before Pro turns on.
import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { pickProvider } from '../../worker/index.js';
import { BASE, createHarness } from './harness.js';

const SECRET = 'gateway-secret';
const sign = (text) => createHmac('sha256', SECRET).update(text).digest('hex');
const gateway = {
  name: 'fakegate',
  label: 'Fake Gateway',
  kind: 'form',
  formOrigin: 'https://pay.fakegate.example',
  calls: [],
  async startCheckout({ order, returnUrl, notifyUrl }) {
    this.calls.push({ returnUrl, notifyUrl });
    return {
      action: 'https://pay.fakegate.example/checkout',
      fields: { ORDER: order.id, AMOUNT: String(order.amount) },
    };
  },
  async confirmReturn({ params, order }) {
    const status = params.get('status');
    const amount = params.get('amount');
    if (params.get('sig') !== sign(`${order.id}|${status}|${amount}`)) return null;
    return { orderId: order.id, paid: status === 'ok', amount: Number(amount), currency: 'PKR', providerRef: 'fg-1' };
  },
  verifyWebhook: async () => null,
};

async function orderFor(provider = gateway) {
  const h = await createHarness({ paymentProvider: provider });
  const b = h.browser();
  await b.signIn();
  const made = await (await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).json();
  return { h, b, made };
}

describe('form-based gateway checkout', () => {
  it('hands the buyer to the gateway with a form only that gateway may receive', async () => {
    const { h, b, made } = await orderFor();
    expect(made.redirectUrl).toBe(`${BASE}/api/payments/go?order=${made.order.id}`);
    const page = await b.request(made.redirectUrl);
    const html = await page.text();
    expect(page.headers.get('content-security-policy')).toContain("form-action 'self' https://pay.fakegate.example");
    expect(html).toContain('action="https://pay.fakegate.example/checkout"');
    expect(html).toContain('<script src="/api/payments/autosubmit.js"></script>');
    expect(html).not.toMatch(/<script>|style=/);
    expect(gateway.calls.at(-1).returnUrl).toBe(`${BASE}/api/payments/return/fakegate?order=${made.order.id}`);
    expect((await h.browser().request(made.redirectUrl)).status).toBe(404); // not signed in
  });

  it('turns Pro on only after the server verifies the gateway result', async () => {
    const { h, b, made } = await orderFor();
    const id = made.order.id;
    const visitor = h.browser();
    const forged = await visitor.request(`/api/payments/return/fakegate?order=${id}&status=ok&amount=230&sig=bad`);
    expect(forged.headers.get('location')).toBe(`${BASE}/app/?payment=pending&order=${id}`);
    expect((await b.me()).plan.tier).toBe('free');
    const good = await visitor.request(
      `/api/payments/return/fakegate?order=${id}&status=ok&amount=230&sig=${sign(`${id}|ok|230`)}`,
    );
    expect(good.headers.get('location')).toBe(`${BASE}/app/?payment=paid&order=${id}`);
    expect((await b.me()).plan.tier).toBe('pro');
  });

  it('accepts the gateway posting the buyer back from its own site, and marks declines', async () => {
    const { h, made } = await orderFor();
    const id = made.order.id;
    const back = await h.browser().request(`/api/payments/return/fakegate?order=${id}`, {
      method: 'POST',
      origin: 'https://pay.fakegate.example',
      form: { status: 'declined', amount: '230', sig: sign(`${id}|declined|230`) },
    });
    expect(back.headers.get('location')).toContain('payment=cancelled');
  });

  it('refuses to send the buyer anywhere except the gateway it trusts', async () => {
    const evil = { ...gateway, startCheckout: async () => ({ action: 'https://evil.example/steal', fields: {} }) };
    const { b, made } = await orderFor(evil);
    expect((await b.request(made.redirectUrl)).status).toBe(500);
  });
});

describe('payment provider choice', () => {
  it('keeps test payments and PayFast off unless set up properly', () => {
    expect(pickProvider({})).toBeNull();
    expect(() => pickProvider({ PAYMENTS_PROVIDER: 'sandbox' })).toThrow(/ALLOW_TEST_PAYMENTS/);
    expect(pickProvider({ PAYMENTS_PROVIDER: 'sandbox', ALLOW_TEST_PAYMENTS: '1' }).name).toBe('sandbox');
    expect(() => pickProvider({ PAYMENTS_PROVIDER: 'payfast' })).toThrow(/PAYFAST_MERCHANT_ID/);
  });
});
