// PayFast Pakistan (gopayfast.com, run by APPS) hosted checkout.
//
// 1. The server asks PayFast for a one-time token for this basket and amount (GetAccessToken).
// 2. The buyer's browser posts a form to PayFast's own page (PostTransaction). Card and wallet
//    details are entered there, never on our server.
// 3. PayFast sends the buyer back (SUCCESS_URL / FAILURE_URL) and notifies the server (CHECKOUT_URL)
//    with err_code and validation_hash = SHA-256(basket_id|secured_key|merchant_id|err_code).
//    Pro turns on only when that hash matches; the amount is fixed by the token in step 1.
//
// Keys live in Worker secrets (PAYFAST_MERCHANT_ID, PAYFAST_SECURED_KEY), never in the code.
import { sha256, sameHex } from '../lib.js';

export const PAYFAST_UAT = 'https://ipguat.apps.net.pk';
const TOKEN_PATH = '/Ecommerce/api/Transaction/GetAccessToken';
const POST_PATH = '/Ecommerce/api/Transaction/PostTransaction';
const SUCCESS_CODES = new Set(['000', '00']);

// Our order ids are "ord_" + 32 hex; PayFast gets just the hex as BASKET_ID.
export const basketFor = (orderId) => String(orderId).replace(/^ord_/, '');
export const orderForBasket = (basket) => (/^[0-9a-f]{32}$/.test(String(basket)) ? 'ord_' + basket : '');

const plain = (address) => {
  const url = new URL(address);
  url.search = '';
  return url.href;
};
const pad = (n) => String(n).padStart(2, '0');
function karachiDate(ms) {
  const d = new Date(ms + 5 * 3_600_000); // Pakistan time, no daylight saving
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export function createPayfastProvider({
  merchantId,
  securedKey,
  merchantName = 'Zarvora Lockin',
  apiBase = PAYFAST_UAT,
  fetchImpl = (...args) => fetch(...args),
  now = () => Date.now(),
} = {}) {
  if (!merchantId || !securedKey) throw new Error('PayFast needs PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY.');
  const base = new URL(apiBase);
  if (base.protocol !== 'https:') throw new Error('PAYFAST_API_BASE must be https.');
  const live = base.origin !== PAYFAST_UAT;

  const expectedHash = (basket, errCode) => sha256(`${basket}|${securedKey}|${merchantId}|${errCode}`);

  // Shared by the buyer's return and PayFast's server notification.
  async function verify(params, order) {
    const basket = params.get('basket_id') || params.get('BASKET_ID') || '';
    const errCode = params.get('err_code') ?? params.get('ERR_CODE') ?? '';
    const given = params.get('validation_hash') || params.get('VALIDATION_HASH') || '';
    if (!basket || !given || basket !== basketFor(order.id)) return null;
    if (!sameHex(given.toLowerCase(), await expectedHash(basket, errCode))) return null;
    const reported = params.get('transaction_amount') || params.get('TXNAMT');
    if (reported && Number(reported) !== order.amount) return null;
    return {
      orderId: order.id,
      paid: SUCCESS_CODES.has(String(errCode)),
      amount: order.amount,
      currency: order.currency,
      providerRef: String(params.get('transaction_id') || params.get('TRANSACTION_ID') || '').slice(0, 64),
    };
  }

  return {
    name: 'payfast',
    label: live ? 'PayFast (cards, JazzCash, Easypaisa, bank accounts)' : 'PayFast test mode (no real money)',
    kind: 'form',
    formOrigin: base.origin,
    live,

    async startCheckout({ order, user, returnUrl, notifyUrl }) {
      const basket = basketFor(order.id);
      const amount = String(order.amount);
      const response = await fetchImpl(base.origin + TOKEN_PATH, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
        body: new URLSearchParams({
          MERCHANT_ID: merchantId,
          SECURED_KEY: securedKey,
          TXNAMT: amount,
          BASKET_ID: basket,
          CURRENCY_CODE: order.currency,
        }).toString(),
      });
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      const token = payload?.ACCESS_TOKEN;
      if (!response.ok || !token) {
        const reason = [payload?.errorCode, payload?.errorDescription].filter(Boolean).join(' ').slice(0, 160);
        throw new Error(`PayFast token request failed (HTTP ${response.status}${reason ? ': ' + reason : ''}).`);
      }
      const months = { m1: '1 month', m3: '3 months', m12: '12 months' }[order.plan_id] || 'Pro';
      return {
        action: base.origin + POST_PATH,
        fields: {
          MERCHANT_ID: merchantId,
          MERCHANT_NAME: merchantName,
          TOKEN: token,
          PROCCODE: '00',
          TXNAMT: amount,
          CURRENCY_CODE: order.currency,
          CUSTOMER_MOBILE_NO: '',
          CUSTOMER_EMAIL_ADDRESS: user?.email || '',
          SIGNATURE: basket.slice(0, 12) + '-' + now().toString(36),
          VERSION: 'LOCKIN-WEB-1.0',
          TXNDESC: `Lockin Pro, ${months}`,
          // Plain address: PayFast adds its own query; the order is found again from BASKET_ID.
          SUCCESS_URL: plain(returnUrl),
          FAILURE_URL: plain(returnUrl),
          BASKET_ID: basket,
          ORDER_DATE: karachiDate(now()),
          CHECKOUT_URL: notifyUrl,
        },
      };
    },

    confirmReturn: ({ params, order }) => verify(params, order),
    orderIdFromParams: (params) => orderForBasket(params.get('basket_id') || params.get('BASKET_ID')),

    // PayFast's server-to-server notification (to CHECKOUT_URL). Fields arrive as a form or JSON.
    async verifyWebhook({ raw, getOrder }) {
      let params;
      const text = String(raw || '').trim();
      if (text.startsWith('{')) {
        params = new URLSearchParams();
        for (const [key, value] of Object.entries(JSON.parse(text))) params.set(key, String(value ?? ''));
      } else params = new URLSearchParams(text);
      const orderId = orderForBasket(params.get('basket_id') || params.get('BASKET_ID'));
      const order = orderId && getOrder ? await getOrder(orderId) : null;
      return order ? verify(params, order) : null;
    },
  };
}
