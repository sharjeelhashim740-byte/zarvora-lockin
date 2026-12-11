// Website orders: create a priced order, then turn a confirmed payment into Pro time.
// Every payment provider ends in completeOrder(), so the rules live in one place.
import { randomBytes } from 'node:crypto';
import { quotePrepaid } from '../src/core/plan.js';

export function createPaymentStore(db, { now = () => Date.now() } = {}) {
  const iso = (ms = now()) => new Date(ms).toISOString();
  const q = {
    insert: db.prepare(
      `INSERT INTO orders (id, user_id, plan_id, days, currency, list_amount, discount, amount, provider, return_path, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
    ),
    get: db.prepare('SELECT * FROM orders WHERE id = ?'),
    markPaid: db.prepare(
      "UPDATE orders SET status = 'paid', provider_ref = ?, paid_at = ? WHERE id = ? AND status != 'paid'",
    ),
    markFailed: db.prepare("UPDATE orders SET status = 'failed', provider_ref = ? WHERE id = ? AND status = 'pending'"),
    latestExpiry: db.prepare('SELECT MAX(expires_at) AS until FROM entitlements WHERE user_id = ?'),
    grant: db.prepare(
      `INSERT INTO entitlements (user_id, source, external_id, starts_at, expires_at, created_at)
       VALUES (?, 'local_gateway', ?, ?, ?, ?)`,
    ),
    useDiscount: db.prepare('UPDATE users SET referral_discount_used = 1 WHERE id = ?'),
  };

  function createOrder(user, planId, { provider, returnPath }) {
    const referralDiscount = !!user.referred_by && !user.referral_discount_used;
    const quote = quotePrepaid(planId, { referralDiscount });
    if (!quote) return null;
    const id = 'ord_' + randomBytes(16).toString('base64url');
    q.insert.run(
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
    );
    return q.get.get(id);
  }

  // Idempotent: providers resend confirmations, and the same order must never add time twice.
  function completeOrder({ orderId, paid, amount, currency, providerRef = '' }) {
    const order = q.get.get(String(orderId || ''));
    if (!order) return { ok: false, reason: 'unknown-order' };
    if (order.status === 'paid') return { ok: true, order, duplicate: true };
    if (!paid) {
      q.markFailed.run(String(providerRef), order.id);
      return { ok: true, order: q.get.get(order.id) };
    }
    if (Number(amount) !== order.amount || String(currency).toUpperCase() !== order.currency) {
      return { ok: false, reason: 'amount-mismatch', order };
    }
    db.exec('BEGIN IMMEDIATE');
    try {
      const time = now();
      const until = Date.parse(q.latestExpiry.get(order.user_id)?.until || '') || 0;
      const start = Math.max(time, until); // buying early adds on top of time already paid for
      q.grant.run(order.user_id, order.id, iso(start), iso(start + order.days * 86_400_000), iso(time));
      if (order.discount > 0) q.useDiscount.run(order.user_id);
      q.markPaid.run(String(providerRef), iso(time), order.id);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    return { ok: true, order: q.get.get(order.id) };
  }

  return { createOrder, completeOrder, getOrder: (id) => q.get.get(String(id || '')) || null };
}
