// Pretend payment provider for building and testing the checkout. It behaves like a hosted checkout:
// the buyer sees a payment page and the result comes back as a signed confirmation.
// It only runs when PAYMENTS_PROVIDER=sandbox and ALLOW_TEST_PAYMENTS=1 (never in production).
import { hmacHex, rand, sameHex } from '../lib.js';

export function createSandboxProvider({ secret = rand(32) } = {}) {
  const sign = (raw) => hmacHex(secret, raw);
  return {
    name: 'sandbox',
    label: 'Test payments (no real money)',
    createCheckout({ order, baseUrl }) {
      return { redirectUrl: `${baseUrl}/api/payments/sandbox/pay?order=${encodeURIComponent(order.id)}` };
    },
    // What the provider would POST to our webhook.
    async signedConfirmation({ order, paid }) {
      const raw = JSON.stringify({
        orderId: order.id,
        paid,
        amount: order.amount,
        currency: order.currency,
        providerRef: 'sbx_' + rand(6),
      });
      return { raw, headers: { 'x-sandbox-signature': await sign(raw) } };
    },
    async verifyWebhook({ raw, headers }) {
      const given = headers.get ? headers.get('x-sandbox-signature') : headers['x-sandbox-signature'];
      if (!sameHex(given, await sign(raw))) return null;
      return JSON.parse(raw);
    },
  };
}
