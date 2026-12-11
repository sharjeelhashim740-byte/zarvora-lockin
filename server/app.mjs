// Zarvora Lockin server: accounts, sessions, Pro status, referral codes and the static site.
// No third-party packages. Payment providers plug in through server/providers/ and payments.mjs.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { formatPkr, normalizeReferralCode, prepaidPlan } from '../src/core/plan.js';
import { openDatabase } from './db.mjs';
import { createPaymentStore } from './payments.mjs';
import {
  burnPasswordCheck,
  createRateLimiter,
  hashPassword,
  newReferralCode,
  newSessionToken,
  normalizeEmail,
  passwordProblem,
  tokenHash,
  verifyPassword,
} from './security.mjs';

const COOKIE = 'lockin_session';
const SESSION_DAYS = 30;
const MAX_BODY = 8 * 1024;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createLockinServer({
  dbPath = ':memory:',
  staticDir = null,
  secureCookies = false,
  allowedOrigins = [],
  paymentProvider = null,
  publicUrl = '',
  trustProxy = false,
  now = () => Date.now(),
} = {}) {
  if (paymentProvider?.name === 'sandbox' && secureCookies) {
    throw new Error('Sandbox payments are for local testing only and cannot run with COOKIE_SECURE=1.');
  }
  const db = openDatabase(dbPath);
  const payments = createPaymentStore(db, { now });
  const checkoutLimiter = createRateLimiter({ limit: 10, windowMs: 15 * 60_000, now });
  const authLimiter = createRateLimiter({ limit: 20, windowMs: 15 * 60_000, now });
  const emailLimiter = createRateLimiter({ limit: 8, windowMs: 15 * 60_000, now });
  const iso = (ms = now()) => new Date(ms).toISOString();
  const root = staticDir ? resolve(staticDir) : null;

  const q = {
    userByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
    userById: db.prepare('SELECT * FROM users WHERE id = ?'),
    userByCode: db.prepare('SELECT id FROM users WHERE referral_code = ?'),
    insertUser: db.prepare(
      'INSERT INTO users (email, pass_hash, referral_code, referred_by, created_at) VALUES (?, ?, ?, ?, ?)',
    ),
    deleteUser: db.prepare('DELETE FROM users WHERE id = ?'),
    insertSession: db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'),
    session: db.prepare('SELECT user_id, expires_at FROM sessions WHERE token_hash = ?'),
    deleteSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
    pruneSessions: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
    activeEntitlement: db.prepare(
      'SELECT source, expires_at FROM entitlements WHERE user_id = ? AND starts_at <= ? AND expires_at > ? ORDER BY expires_at DESC LIMIT 1',
    ),
    // Months bought ahead start when earlier time ends, so Pro lasts until the latest end date.
    paidUntil: db.prepare('SELECT MAX(expires_at) AS until FROM entitlements WHERE user_id = ? AND expires_at > ?'),
    insertEntitlement: db.prepare(
      'INSERT INTO entitlements (user_id, source, external_id, starts_at, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ),
  };

  const CSP =
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; worker-src 'self'; manifest-src 'self'";

  function securityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // same-origin (not no-referrer): browsers then send a real Origin on same-site form posts.
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Content-Security-Policy', CSP);
    if (secureCookies) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  function json(res, status, body, headers = {}) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    });
    res.end(body === undefined ? '' : JSON.stringify(body));
  }

  function cookieHeader(token, maxAgeSeconds) {
    const parts = [`${COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSeconds}`];
    if (secureCookies) parts.push('Secure');
    return parts.join('; ');
  }

  function readCookie(req) {
    const header = req.headers.cookie || '';
    for (const part of header.split(';')) {
      const [name, ...value] = part.trim().split('=');
      if (name === COOKIE) return value.join('=');
    }
    return '';
  }

  // Browsers send Origin on every POST/DELETE; a mismatch means a cross-site request.
  function checkOrigin(req) {
    const origin = req.headers.origin;
    if (!origin) throw new HttpError(403, 'Request blocked.');
    const host = req.headers.host;
    const allowed = new Set(allowedOrigins);
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      throw new HttpError(403, 'Request blocked.');
    }
    if (originHost !== host && !allowed.has(origin)) throw new HttpError(403, 'Request blocked.');
  }

  async function readRaw(req, limit = MAX_BODY) {
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > limit) throw new HttpError(413, 'That request is too large.');
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString('utf8');
  }

  const escapeHtml = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );

  function baseUrl(req) {
    return publicUrl || `${secureCookies ? 'https' : 'http'}://${req.headers.host}`;
  }

  function safeReturnPath(value) {
    const path = String(value || '/app/');
    return /^\/(?!\/)[A-Za-z0-9/_.-]{0,100}$/.test(path) ? path : '/app/';
  }

  function orderView(order) {
    return {
      id: order.id,
      planId: order.plan_id,
      status: order.status,
      amount: order.amount,
      discount: order.discount,
      currency: order.currency,
    };
  }

  async function checkout(req, res, user) {
    if (!paymentProvider) throw new HttpError(503, 'Payments are not open yet. Nothing has been charged.');
    if (!checkoutLimiter.take('user:' + user.id)) throw new HttpError(429, 'Too many tries. Wait a few minutes.');
    const body = await readJson(req);
    const order = payments.createOrder(user, String(body.planId || ''), {
      provider: paymentProvider.name,
      returnPath: safeReturnPath(body.returnPath),
    });
    if (!order) throw new HttpError(400, 'Choose 1, 3 or 12 months.');
    const redirectUrl =
      paymentProvider.kind === 'form'
        ? `${baseUrl(req)}/api/payments/go?order=${encodeURIComponent(order.id)}`
        : (await paymentProvider.createCheckout({ order, baseUrl: baseUrl(req) })).redirectUrl;
    json(res, 201, { order: orderView(order), redirectUrl });
  }

  function returnLocation(req, order) {
    const status = order.status === 'paid' ? 'paid' : order.status === 'pending' ? 'pending' : 'cancelled';
    return `${baseUrl(req)}${order.return_path}?payment=${status}&order=${encodeURIComponent(order.id)}`;
  }

  async function webhook(req, res, providerName) {
    if (!paymentProvider || paymentProvider.name !== providerName) throw new HttpError(404, 'Not found.');
    const raw = await readRaw(req, 64 * 1024);
    let event = null;
    try {
      event = await paymentProvider.verifyWebhook({ raw, headers: req.headers });
    } catch {
      event = null;
    }
    if (!event) throw new HttpError(401, 'Signature check failed.');
    const result = payments.completeOrder(event);
    if (!result.ok) {
      console.error('Payment confirmation refused:', result.reason, event.orderId);
      throw new HttpError(400, 'Order could not be confirmed.');
    }
    json(res, 200, { received: true });
  }

  // Gateways such as PayFast need the buyer's browser to POST a form to them. This page holds
  // that form; a small same-origin script submits it, and the button works without scripts.
  async function formHandoff(req, res, user) {
    const order = payments.getOrder(new URL(req.url, 'http://localhost').searchParams.get('order'));
    if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
    if (order.status !== 'pending') {
      res.writeHead(303, { Location: returnLocation(req, order) });
      return res.end();
    }
    const base = baseUrl(req);
    const name = paymentProvider.name;
    const { action, fields } = await paymentProvider.startCheckout({
      order,
      user,
      returnUrl: `${base}/api/payments/return/${name}?order=${encodeURIComponent(order.id)}`,
      notifyUrl: `${base}/api/payments/webhook/${name}`,
    });
    const target = new URL(action);
    const allowedOrigin = new URL(paymentProvider.formOrigin).origin;
    if (target.origin !== allowedOrigin || (secureCookies && target.protocol !== 'https:')) {
      throw new Error(`Payment form target ${target.origin} is not the provider's origin.`);
    }
    const inputs = Object.entries(fields)
      .map(([key, value]) => `<input type="hidden" name="${escapeHtml(key)}" value="${escapeHtml(value)}">`)
      .join('');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': CSP.replace("form-action 'self'", `form-action 'self' ${allowedOrigin}`),
    });
    res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Secure payment · Zarvora Lockin</title></head>
<body><main><h1>Taking you to secure payment…</h1><p>${escapeHtml(paymentProvider.label || 'Payment')} · ${escapeHtml(formatPkr(order.amount))}</p>
<form id="pay" method="post" action="${escapeHtml(target.href)}">${inputs}<button>Continue to secure payment</button></form></main>
<script src="/api/payments/autosubmit.js"></script></body></html>`);
  }

  // Where the gateway sends the buyer back. The provider must confirm the result on the
  // server side (signature and/or status lookup); the browser's word alone never turns Pro on.
  async function paymentReturn(req, res, providerName) {
    if (!paymentProvider || paymentProvider.name !== providerName || !paymentProvider.confirmReturn) {
      throw new HttpError(404, 'Not found.');
    }
    const params = new URL(req.url, 'http://localhost').searchParams;
    if (req.method === 'POST') {
      for (const [key, value] of new URLSearchParams(await readRaw(req, 16 * 1024))) params.append(key, value);
    }
    const order = payments.getOrder(params.get('order'));
    if (!order) throw new HttpError(404, 'Not found.');
    let event = null;
    try {
      event = await paymentProvider.confirmReturn({ params, order });
    } catch (error) {
      console.error('Payment return check failed:', error.message);
    }
    if (event && event.orderId === order.id) {
      const result = payments.completeOrder(event);
      if (!result.ok) console.error('Payment return refused:', result.reason, order.id);
    }
    res.writeHead(303, { Location: returnLocation(req, payments.getOrder(order.id)) });
    res.end();
  }

  function sandboxPage(res, order) {
    const plan = prepaidPlan(order.plan_id);
    const discount = order.discount ? `<p>Referral discount: −${escapeHtml(formatPkr(order.discount))}</p>` : '';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Test checkout · Zarvora Lockin</title></head>
<body><main><p><strong>TEST CHECKOUT — no real money moves</strong></p><h1>Zarvora Lockin Pro · ${escapeHtml(plan?.label || order.plan_id)}</h1>
${discount}<p>Total: <strong>${escapeHtml(formatPkr(order.amount))}</strong></p>
<p>A real payment page (JazzCash, Easypaisa, card) replaces this screen once a payment gateway is connected.</p>
<form method="post" action="/api/payments/sandbox/complete"><input type="hidden" name="order" value="${escapeHtml(order.id)}">
<button name="outcome" value="paid">Pay ${escapeHtml(formatPkr(order.amount))} (test)</button> <button name="outcome" value="cancel">Cancel</button></form></main></body></html>`);
  }

  async function sandboxRoute(req, res, path, user) {
    if (paymentProvider?.name !== 'sandbox') throw new HttpError(404, 'Not found.');
    if (path === '/api/payments/sandbox/pay' && req.method === 'GET') {
      const order = payments.getOrder(new URL(req.url, 'http://localhost').searchParams.get('order'));
      if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
      if (order.status !== 'pending') {
        res.writeHead(303, { Location: returnLocation(req, order) });
        return res.end();
      }
      return sandboxPage(res, order);
    }
    if (path === '/api/payments/sandbox/complete' && req.method === 'POST') {
      const form = new URLSearchParams(await readRaw(req));
      const order = payments.getOrder(form.get('order'));
      if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
      // Go through the same signed-confirmation path a real gateway uses.
      const { raw, headers } = paymentProvider.signedConfirmation({ order, paid: form.get('outcome') === 'paid' });
      const event = paymentProvider.verifyWebhook({ raw, headers });
      payments.completeOrder(event);
      res.writeHead(303, { Location: returnLocation(req, payments.getOrder(order.id)) });
      return res.end();
    }
    throw new HttpError(404, 'Not found.');
  }

  async function readJson(req) {
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
      throw new HttpError(415, 'Send JSON.');
    }
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY) throw new HttpError(413, 'That request is too large.');
      chunks.push(chunk);
    }
    try {
      const value = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('not an object');
      return value;
    } catch {
      throw new HttpError(400, 'That request could not be read.');
    }
  }

  // Behind Caddy every request comes from 127.0.0.1; Caddy appends the real address to
  // X-Forwarded-For, so the last entry is the one we can trust (earlier ones are client-supplied).
  function clientIp(req) {
    if (trustProxy) {
      const forwarded = String(req.headers['x-forwarded-for'] || '')
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);
      if (forwarded.length) return forwarded[forwarded.length - 1];
    }
    return req.socket.remoteAddress || 'unknown';
  }

  function currentUser(req) {
    const token = readCookie(req);
    if (!token) return null;
    const row = q.session.get(tokenHash(token));
    if (!row || row.expires_at <= iso()) return null;
    return q.userById.get(row.user_id) || null;
  }

  function startSession(userId) {
    const token = newSessionToken();
    const created = now();
    q.insertSession.run(tokenHash(token), userId, iso(created), iso(created + SESSION_DAYS * 86_400_000));
    if (Math.random() < 0.05) q.pruneSessions.run(iso());
    return cookieHeader(token, SESSION_DAYS * 86_400);
  }

  function profile(user) {
    const time = iso();
    const active = q.activeEntitlement.get(user.id, time, time);
    return {
      email: user.email,
      referralCode: user.referral_code,
      referred: !!user.referred_by,
      referralDiscountAvailable: !!user.referred_by && !user.referral_discount_used,
      plan: active
        ? { tier: 'pro', source: active.source, expiresAt: q.paidUntil.get(user.id, time).until }
        : { tier: 'free', source: 'none', expiresAt: '' },
    };
  }

  function uniqueReferralCode() {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const code = newReferralCode();
      if (!q.userByCode.get(code)) return code;
    }
    throw new HttpError(500, 'Please try again.');
  }

  async function signup(req, res) {
    if (!authLimiter.take('ip:' + clientIp(req))) throw new HttpError(429, 'Too many tries. Wait a few minutes.');
    const body = await readJson(req);
    const email = normalizeEmail(body.email);
    if (!email) throw new HttpError(400, 'Enter a valid email address.');
    const problem = passwordProblem(body.password);
    if (problem) throw new HttpError(400, problem);
    let referredBy = null;
    if (body.referralCode) {
      const code = normalizeReferralCode(body.referralCode);
      const referrer = code.ok ? q.userByCode.get(code.code) : null;
      if (!referrer) throw new HttpError(400, 'That referral code was not found. Check it, or leave it empty.');
      referredBy = referrer.id;
    }
    const passHash = await hashPassword(body.password);
    if (q.userByEmail.get(email)) {
      throw new HttpError(409, 'An account may already use this email. Try signing in instead.');
    }
    let result;
    try {
      result = q.insertUser.run(email, passHash, uniqueReferralCode(), referredBy, iso());
    } catch (error) {
      if (/UNIQUE/.test(String(error?.message))) {
        throw new HttpError(409, 'An account may already use this email. Try signing in instead.');
      }
      throw error;
    }
    const user = q.userById.get(Number(result.lastInsertRowid));
    json(res, 201, profile(user), { 'Set-Cookie': startSession(user.id) });
  }

  async function login(req, res) {
    if (!authLimiter.take('ip:' + clientIp(req))) throw new HttpError(429, 'Too many tries. Wait a few minutes.');
    const body = await readJson(req);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
    if (!emailLimiter.take('email:' + email)) throw new HttpError(429, 'Too many tries. Wait a few minutes.');
    const user = email ? q.userByEmail.get(email) : null;
    if (!user) {
      await burnPasswordCheck(password);
      throw new HttpError(401, 'That email and password do not match.');
    }
    if (!(await verifyPassword(password, user.pass_hash))) {
      throw new HttpError(401, 'That email and password do not match.');
    }
    emailLimiter.reset('email:' + email);
    json(res, 200, profile(user), { 'Set-Cookie': startSession(user.id) });
  }

  async function deleteAccount(req, res, user) {
    const body = await readJson(req);
    if (!emailLimiter.take('delete:' + user.id)) throw new HttpError(429, 'Too many tries. Wait a few minutes.');
    if (!(await verifyPassword(String(body.password || ''), user.pass_hash))) {
      throw new HttpError(401, 'That password is not right.');
    }
    q.deleteUser.run(user.id);
    json(res, 200, { deleted: true }, { 'Set-Cookie': cookieHeader('', 0) });
  }

  async function api(req, res, path) {
    const method = req.method;
    const webhookMatch = /^\/api\/payments\/webhook\/([a-z0-9_-]{1,30})$/.exec(path);
    if (webhookMatch && method === 'POST') return webhook(req, res, webhookMatch[1]); // signed, no browser Origin
    const returnMatch = /^\/api\/payments\/return\/([a-z0-9_-]{1,30})$/.exec(path);
    if (returnMatch && (method === 'GET' || method === 'POST')) return paymentReturn(req, res, returnMatch[1]);
    if (path === '/api/payments/autosubmit.js' && method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
      return res.end("document.getElementById('pay')?.submit();\n");
    }
    if (method !== 'GET' && method !== 'HEAD') checkOrigin(req);
    if (path === '/api/health' && method === 'GET') {
      const pay = paymentProvider ? { provider: paymentProvider.name, label: paymentProvider.label || '' } : null;
      return json(res, 200, { ok: true, payments: pay });
    }
    if (path === '/api/signup' && method === 'POST') return signup(req, res);
    if (path === '/api/login' && method === 'POST') return login(req, res);
    if (path === '/api/logout' && method === 'POST') {
      const token = readCookie(req);
      if (token) q.deleteSession.run(tokenHash(token));
      return json(res, 200, { signedOut: true }, { 'Set-Cookie': cookieHeader('', 0) });
    }
    const user = currentUser(req);
    if (path === '/api/me' && method === 'GET') {
      // Signed out is a normal state, not an error, so the app's console stays clean.
      return json(res, 200, user ? { signedIn: true, ...profile(user) } : { signedIn: false });
    }
    if (path.startsWith('/api/payments/sandbox/')) return sandboxRoute(req, res, path, user);
    if (path === '/api/payments/go' && method === 'GET' && paymentProvider?.kind === 'form') {
      return formHandoff(req, res, user);
    }
    if (path === '/api/checkout' && method === 'POST') {
      if (!user) throw new HttpError(401, 'Sign in first so Pro is saved to your account.');
      return checkout(req, res, user);
    }
    const orderMatch = /^\/api\/orders\/(ord_[A-Za-z0-9_-]{10,40})$/.exec(path);
    if (orderMatch && method === 'GET') {
      const order = payments.getOrder(orderMatch[1]);
      if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
      return json(res, 200, { order: orderView(order), ...profile(user) });
    }
    if (path === '/api/account' && method === 'DELETE') {
      if (!user) throw new HttpError(401, 'Not signed in.');
      return deleteAccount(req, res, user);
    }
    throw new HttpError(404, 'Not found.');
  }

  async function serveStatic(req, res, path) {
    if (!root || (req.method !== 'GET' && req.method !== 'HEAD')) throw new HttpError(404, 'Not found.');
    let decoded;
    try {
      decoded = decodeURIComponent(path);
    } catch {
      throw new HttpError(400, 'Bad path.');
    }
    if (decoded.includes('\0')) throw new HttpError(400, 'Bad path.');
    let file = resolve(join(root, normalize(decoded)));
    if (file !== root && !file.startsWith(root + sep)) throw new HttpError(404, 'Not found.');
    let info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      if (!path.endsWith('/')) {
        res.writeHead(301, { Location: path + '/' });
        return res.end();
      }
      file = join(file, 'index.html');
      info = await stat(file).catch(() => null);
    }
    if (!info?.isFile()) throw new HttpError(404, 'Not found.');
    const ext = extname(file).toLowerCase();
    const hashed = /\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/.test(file);
    res.writeHead(200, {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).pipe(res);
  }

  const server = createServer(async (req, res) => {
    securityHeaders(res);
    let path = '/';
    try {
      path = new URL(req.url, 'http://localhost').pathname;
      if (path.startsWith('/api/')) await api(req, res, path);
      else await serveStatic(req, res, path);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 500) console.error(error);
      if (res.headersSent) return res.end();
      if (path.startsWith('/api/'))
        json(res, status, { error: status === 500 ? 'Something went wrong.' : error.message });
      else {
        res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(status === 404 ? 'Not found' : 'Error');
      }
    }
  });

  // For payment webhooks and support tools: record a paid period for a user.
  function grantPro(email, { source = 'manual', externalId, days = 31, startsAt = now() } = {}) {
    const user = q.userByEmail.get(normalizeEmail(email));
    if (!user) throw new Error('No account for that email.');
    const id = externalId || `${source}-${user.id}-${startsAt}`;
    q.insertEntitlement.run(user.id, source, id, iso(startsAt), iso(startsAt + days * 86_400_000), iso());
    return profile(q.userById.get(user.id));
  }

  return { server, db, grantPro, payments };
}
