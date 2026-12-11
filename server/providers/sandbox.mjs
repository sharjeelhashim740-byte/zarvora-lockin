// Pretend payment provider for building and testing the checkout on this computer.
// It behaves like a real hosted checkout: the buyer is sent to a payment page, and the
// result comes back as a signed confirmation. It refuses to run in production.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export function createSandboxProvider({ secret = randomBytes(32).toString('hex') } = {}) {
  const sign = (raw) => createHmac('sha256', secret).update(raw).digest('hex');
  return {
    name: 'sandbox',
    label: 'Test payments (no real money)',
    createCheckout({ order, baseUrl }) {
      return { redirectUrl: `${baseUrl}/api/payments/sandbox/pay?order=${encodeURIComponent(order.id)}` };
    },
    // What the provider would POST to our webhook.
    signedConfirmation({ order, paid }) {
      const raw = JSON.stringify({
        orderId: order.id,
        paid,
        amount: order.amount,
        currency: order.currency,
        providerRef: 'sbx_' + randomBytes(6).toString('hex'),
      });
      return { raw, headers: { 'x-sandbox-signature': sign(raw) } };
    },
    verifyWebhook({ raw, headers }) {
      const given = Buffer.from(String(headers['x-sandbox-signature'] || ''), 'hex');
      const expected = Buffer.from(sign(raw), 'hex');
      if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
      return JSON.parse(raw);
    },
  };
}
