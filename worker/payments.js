// Website orders: create a priced order, then turn a confirmed payment into Pro time.
// Every payment provider ends in completeOrder(), so the rules live in one place.
import { quotePrepaid } from '../src/core/plan.js';
import { rand } from './lib.js';

export function createPaymentStore(db, { now = () => Date.now() } = {}) {
  const iso = (ms = now()) => new Date(ms).toISOString();
  const getOrder = async (id) =>
    (await db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .bind(String(id || ''))
      .first()) || null;

  async function createOrder(user, planId, { provider, returnPath }) {
    const referralDiscount = !!user.referred_by && !user.referral_discount_used;
    const quote = quotePrepaid(planId, { referralDiscount });
    if (!quote) return null;
    const id = 'ord_' + rand(16);
    await db
      .prepare(
        `INSERT INTO orders (id, user_id, plan_id, days, currency, list_amount, discount, amount, provider, return_path, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      )
      .bind(
        id,
        user.id,
        quote.planId,
        quote.days,
        quote.currency,
        quote.list,
        quote.discount,
        quote.total,
        provider,
        returnPath,
        iso(),
      )
      .run();
    return getOrder(id);
  }

  // Idempotent: providers resend confirmations, and the same order must never add time twice.
  // The UNIQUE (source, external_id) rule on entitlements is the final guard against races.
  async function completeOrder({ orderId, paid, amount, currency, providerRef = '' }) {
    const order = await getOrder(orderId);
    if (!order) return { ok: false, reason: 'unknown-order' };
    if (order.status === 'paid') return { ok: true, order, duplicate: true };
    if (!paid) {
      await db
        .prepare("UPDATE orders SET status = 'failed', provider_ref = ? WHERE id = ? AND status = 'pending'")
        .bind(String(providerRef), order.id)
        .run();
      return { ok: true, order: await getOrder(order.id) };
    }
    if (Number(amount) !== order.amount || String(currency).toUpperCase() !== order.currency) {
      return { ok: false, reason: 'amount-mismatch', order };
    }
    const time = now();
    const latest = await db
      .prepare('SELECT MAX(expires_at) AS until FROM entitlements WHERE user_id = ?')
      .bind(order.user_id)
      .first();
    const start = Math.max(time, Date.parse(latest?.until || '') || 0); // buying early adds on top of paid time
    const steps = [
      db
        .prepare(
          `INSERT OR IGNORE INTO entitlements (user_id, source, external_id, starts_at, expires_at, created_at)
           VALUES (?, 'local_gateway', ?, ?, ?, ?)`,
        )
        .bind(order.user_id, order.id, iso(start), iso(start + order.days * 86_400_000), iso(time)),
      db
        .prepare("UPDATE orders SET status = 'paid', provider_ref = ?, paid_at = ? WHERE id = ? AND status != 'paid'")
        .bind(String(providerRef), iso(time), order.id),
    ];
    if (order.discount > 0) {
      steps.push(db.prepare('UPDATE users SET referral_discount_used = 1 WHERE id = ?').bind(order.user_id));
    }
    await db.batch(steps); // one transaction
    return { ok: true, order: await getOrder(order.id) };
  }

  return { createOrder, completeOrder, getOrder };
}
