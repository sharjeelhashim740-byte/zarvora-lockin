// A pretend form-based gateway (the way PayFast and most Pakistani gateways work):
// the browser POSTs a form to the gateway, the gateway sends the buyer back, and the
// server must verify the result itself before Pro turns on.
import { createHmac } from 'node:crypto';
import { mkdtempSync, writeFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLockinServer } from '../../server/app.mjs';
import { loadEnvFile, parseEnvFile } from '../../server/env.mjs';

const SECRET = 'gateway-secret';
const sign = (text) => createHmac('sha256', SECRET).update(text).digest('hex');
let ctx;
let base;
let startCalls;

const gateway = {
  name: 'fakegate',
  label: 'Fake Gateway',
  kind: 'form',
  formOrigin: 'https://pay.fakegate.example',
  async startCheckout({ order, returnUrl, notifyUrl }) {
    startCalls.push({ returnUrl, notifyUrl });
    return {
      action: 'https://pay.fakegate.example/checkout',
      fields: { ORDER: order.id, AMOUNT: String(order.amount), BACK: returnUrl },
    };
  },
  async confirmReturn({ params, order }) {
    const status = params.get('status');
    const amount = params.get('amount');
    if (params.get('sig') !== sign(`${order.id}|${status}|${amount}`)) return null;
    return { orderId: order.id, paid: status === 'ok', amount: Number(amount), currency: 'PKR', providerRef: 'fg-1' };
  },
  verifyWebhook() {
    return null;
  },
};

async function start(provider = gateway) {
  startCalls = [];
  ctx = createLockinServer({ paymentProvider: provider });
  await new Promise((resolve) => ctx.server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${ctx.server.address().port}`;
}

function call(path, { method = 'GET', body, cookie, origin = base } = {}) {
  return fetch(base + path, {
    method,
    redirect: 'manual',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(origin && method !== 'GET' ? { Origin: origin } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function orderFor() {
  const signup = await call('/api/signup', {
    method: 'POST',
    body: { email: 'sam@example.com', password: 'calm-focus-42' },
  });
  const cookie = (signup.headers.get('set-cookie') || '').split(';')[0];
  const made = await (await call('/api/checkout', { method: 'POST', cookie, body: { planId: 'm1' } })).json();
  return { cookie, made };
}

beforeEach(() => start());
afterEach(() => new Promise((resolve) => ctx.server.close(resolve)));

describe('form-based gateway checkout', () => {
  it('hands the buyer to the gateway with a form only that gateway may receive', async () => {
    const { cookie, made } = await orderFor();
    expect(made.redirectUrl).toBe(`${base}/api/payments/go?order=${made.order.id}`);
    const page = await call(`/api/payments/go?order=${made.order.id}`, { cookie });
    const html = await page.text();
    expect(page.headers.get('content-security-policy')).toContain("form-action 'self' https://pay.fakegate.example");
    expect(html).toContain('action="https://pay.fakegate.example/checkout"');
    expect(html).toContain(`name="ORDER" value="${made.order.id}"`);
    expect(html).toContain('<script src="/api/payments/autosubmit.js"></script>');
    expect(html).not.toMatch(/<script>|style=/); // works under the strict CSP
    expect(startCalls[0].returnUrl).toBe(`${base}/api/payments/return/fakegate?order=${made.order.id}`);
    expect((await call(`/api/payments/go?order=${made.order.id}`)).status).toBe(404); // not signed in
  });

  it('turns Pro on only after the server verifies the gateway result', async () => {
    const { cookie, made } = await orderFor();
    const id = made.order.id;
    const forged = await call(`/api/payments/return/fakegate?order=${id}&status=ok&amount=230&sig=bad`);
    expect(forged.headers.get('location')).toBe(`${base}/app/?payment=pending&order=${id}`);
    expect((await (await call('/api/me', { cookie })).json()).plan.tier).toBe('free');
    const good = await call(
      `/api/payments/return/fakegate?order=${id}&status=ok&amount=230&sig=${sign(`${id}|ok|230`)}`,
    );
    expect(good.headers.get('location')).toBe(`${base}/app/?payment=paid&order=${id}`);
    expect((await (await call('/api/me', { cookie })).json()).plan.tier).toBe('pro');
  });

  it('accepts the gateway posting the buyer back from its own site', async () => {
    const { made } = await orderFor();
    const id = made.order.id;
    const response = await fetch(`${base}/api/payments/return/fakegate?order=${id}`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://pay.fakegate.example' },
      body: new URLSearchParams({ status: 'ok', amount: '230', sig: sign(`${id}|ok|230`) }).toString(),
    });
    expect(response.headers.get('location')).toContain('payment=paid');
  });

  it('marks a declined payment as not completed', async () => {
    const { made } = await orderFor();
    const id = made.order.id;
    const declined = await call(
      `/api/payments/return/fakegate?order=${id}&status=declined&amount=230&sig=${sign(`${id}|declined|230`)}`,
    );
    expect(declined.headers.get('location')).toContain('payment=cancelled');
  });

  it('refuses to send the buyer anywhere except the gateway it trusts', async () => {
    await new Promise((resolve) => ctx.server.close(resolve));
    await start({ ...gateway, startCheckout: async () => ({ action: 'https://evil.example/steal', fields: {} }) });
    const { cookie, made } = await orderFor();
    expect((await call(`/api/payments/go?order=${made.order.id}`, { cookie })).status).toBe(500);
  });
});

describe('private keys file', () => {
  it('reads KEY=value lines, ignores comments, and never overrides real settings', () => {
    expect(parseEnvFile('# note\nPAYFAST_MERCHANT_ID=123\nPAYFAST_SECURED_KEY="abc def"\nbad line\n')).toEqual({
      PAYFAST_MERCHANT_ID: '123',
      PAYFAST_SECURED_KEY: 'abc def',
    });
    const dir = mkdtempSync(join(tmpdir(), 'lockin-env-'));
    const file = join(dir, '.env.local');
    writeFileSync(file, 'PAYMENTS_PROVIDER=payfast\nPORT=9999\n');
    chmodSync(file, 0o600);
    const env = { PORT: '8080' };
    expect(loadEnvFile(file, env)).toEqual(['PAYMENTS_PROVIDER']);
    expect(env).toEqual({ PORT: '8080', PAYMENTS_PROVIDER: 'payfast' });
    expect(loadEnvFile(join(dir, 'missing'), env)).toEqual([]);
  });
});
