// PayFast Pakistan hosted checkout, against a simulated PayFast that behaves like the real one:
// a token for the basket and amount, a form post to PayFast's page, and a hashed result.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { pickProvider } from '../../worker/index.js';
import { createPayfastProvider, PAYFAST_UAT } from '../../worker/providers/payfast.js';
import { BASE, createHarness } from './harness.js';

const MERCHANT = '10293';
const KEY = 'test-secured-key';
const hash = (basket, code) => createHash('sha256').update(`${basket}|${KEY}|${MERCHANT}|${code}`).digest('hex');

function fakePayfast() {
  const tokenCalls = [];
  const fetchImpl = async (url, init) => {
    const body = new URLSearchParams(init.body);
    tokenCalls.push({ url, body });
    if (body.get('SECURED_KEY') !== KEY) return new Response('{"error":"invalid"}', { status: 401 });
    return Response.json({ MERCHANT_ID: MERCHANT, ACCESS_TOKEN: 'tok-' + body.get('BASKET_ID').slice(0, 6) });
  };
  const provider = createPayfastProvider({ merchantId: MERCHANT, securedKey: KEY, fetchImpl, now: () => 0 });
  return { provider, tokenCalls };
}

async function startOrder() {
  const pf = fakePayfast();
  const h = await createHarness({ paymentProvider: pf.provider });
  const b = h.browser();
  await b.signIn('payer@example.com');
  const made = await (await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).json();
  const page = await b.request(made.redirectUrl);
  const html = await page.text();
  const basket = made.order.id.replace('ord_', '');
  return { ...pf, h, b, made, page, html, basket };
}

describe('PayFast checkout', () => {
  it('gets a token for the exact basket and amount, then hands the buyer to PayFast only', async () => {
    const { tokenCalls, page, html, basket } = await startOrder();
    const call = tokenCalls.at(-1);
    expect(call.url).toBe(`${PAYFAST_UAT}/Ecommerce/api/Transaction/GetAccessToken`);
    expect(Object.fromEntries(call.body)).toEqual({
      MERCHANT_ID: MERCHANT,
      SECURED_KEY: KEY,
      TXNAMT: '230',
      BASKET_ID: basket,
      CURRENCY_CODE: 'PKR',
    });
    expect(page.headers.get('content-security-policy')).toContain(`form-action 'self' ${PAYFAST_UAT}`);
    expect(html).toContain(`action="${PAYFAST_UAT}/Ecommerce/api/Transaction/PostTransaction"`);
    for (const field of [
      `name="TOKEN" value="tok-${basket.slice(0, 6)}"`,
      `name="BASKET_ID" value="${basket}"`,
      'name="TXNAMT" value="230"',
      'name="PROCCODE" value="00"',
      'name="CUSTOMER_EMAIL_ADDRESS" value="payer@example.com"',
      `name="SUCCESS_URL" value="${BASE}/api/payments/return/payfast"`,
      `name="CHECKOUT_URL" value="${BASE}/api/payments/webhook/payfast"`,
      'name="ORDER_DATE" value="1970-01-01 05:00:00"',
    ])
      expect(html).toContain(field);
    expect(html).not.toContain(KEY); // the secured key never reaches the browser
  });

  it('turns Pro on only for a correctly hashed success, found again from the basket id', async () => {
    const { h, b, basket, made } = await startOrder();
    const visitor = h.browser();
    const forged = await visitor.request(
      `/api/payments/return/payfast?basket_id=${basket}&err_code=000&validation_hash=${'0'.repeat(64)}`,
    );
    expect(forged.headers.get('location')).toBe(`${BASE}/app/?payment=pending&order=${made.order.id}`);
    expect((await b.me()).plan.tier).toBe('free');

    const wrongKey = createHash('sha256').update(`${basket}|guess|${MERCHANT}|000`).digest('hex');
    await visitor.request(`/api/payments/return/payfast?basket_id=${basket}&err_code=000&validation_hash=${wrongKey}`);
    expect((await b.me()).plan.tier).toBe('free');

    const good = await visitor.request(
      `/api/payments/return/payfast?basket_id=${basket}&err_code=000&err_msg=Success&transaction_id=PF123&validation_hash=${hash(basket, '000')}`,
    );
    expect(good.headers.get('location')).toBe(`${BASE}/app/?payment=paid&order=${made.order.id}`);
    expect((await b.me()).plan.tier).toBe('pro');
  });

  it('marks a declined payment, refuses a changed amount, and ignores unknown baskets', async () => {
    const first = await startOrder();
    const declined = await first.h.browser().request(`/api/payments/return/payfast`, {
      method: 'POST',
      origin: PAYFAST_UAT,
      form: { basket_id: first.basket, err_code: '97', validation_hash: hash(first.basket, '97') },
    });
    expect(declined.headers.get('location')).toContain('payment=cancelled');
    expect((await first.b.me()).plan.tier).toBe('free');

    const second = await startOrder();
    await second.h
      .browser()
      .request(
        `/api/payments/return/payfast?basket_id=${second.basket}&err_code=000&transaction_amount=1&validation_hash=${hash(second.basket, '000')}`,
      );
    expect((await second.b.me()).plan.tier).toBe('free');

    const nobody = 'f'.repeat(32);
    const missing = await second.h
      .browser()
      .request(`/api/payments/return/payfast?basket_id=${nobody}&err_code=000&validation_hash=${hash(nobody, '000')}`);
    expect(missing.status).toBe(404);
  });

  it("accepts PayFast's server notification once, as a form or JSON", async () => {
    const { h, b, basket } = await startOrder();
    const bad = await h.browser().request('/api/payments/webhook/payfast', {
      method: 'POST',
      origin: '',
      form: { basket_id: basket, err_code: '000', validation_hash: hash(basket, '001') },
    });
    expect(bad.status).toBe(401);
    for (let i = 0; i < 2; i += 1) {
      const ok = await h.browser().request('/api/payments/webhook/payfast', {
        method: 'POST',
        origin: '',
        json: { basket_id: basket, err_code: '000', transaction_id: 'PF9', validation_hash: hash(basket, '000') },
      });
      expect(ok.status).toBe(200);
    }
    const me = await b.me();
    expect(me.plan.tier).toBe('pro');
  });

  it('says so when PayFast refuses the token, and charges nothing', async () => {
    const provider = createPayfastProvider({
      merchantId: MERCHANT,
      securedKey: 'wrong',
      fetchImpl: async () => new Response('{}', { status: 401 }),
    });
    const h = await createHarness({ paymentProvider: provider });
    const b = h.browser();
    await b.signIn();
    const made = await (await b.request('/api/checkout', { method: 'POST', json: { planId: 'm1' } })).json();
    expect((await b.request(made.redirectUrl)).status).toBe(500);
    expect((await b.me()).plan.tier).toBe('free');
  });
});

describe('PayFast setup', () => {
  it('needs keys, stays in test mode by default, and needs a deliberate switch for real money', () => {
    expect(() => pickProvider({ PAYMENTS_PROVIDER: 'payfast' })).toThrow(/PAYFAST_MERCHANT_ID/);
    const keys = { PAYMENTS_PROVIDER: 'payfast', PAYFAST_MERCHANT_ID: MERCHANT, PAYFAST_SECURED_KEY: KEY };
    const uat = pickProvider(keys);
    expect(uat.live).toBe(false);
    expect(uat.label).toMatch(/test mode/);
    expect(() => pickProvider({ ...keys, PAYFAST_API_BASE: 'https://ipg1.apps.net.pk' })).toThrow(/PAYFAST_LIVE=1/);
    const live = pickProvider({ ...keys, PAYFAST_API_BASE: 'https://ipg1.apps.net.pk', PAYFAST_LIVE: '1' });
    expect(live.live).toBe(true);
    expect(live.formOrigin).toBe('https://ipg1.apps.net.pk');
    expect(() => pickProvider({ ...keys, PAYFAST_API_BASE: 'http://ipg1.apps.net.pk', PAYFAST_LIVE: '1' })).toThrow(
      /https/,
    );
  });
});
