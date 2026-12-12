// Zarvora Lockin server for Cloudflare Workers: Google sign-in, sessions, Pro status, referral codes,
// website checkout, and the website + app files. Uses only Web APIs, so it also runs in Node for tests.
import { formatPkr, normalizeReferralCode, prepaidPlan } from '../src/core/plan.js';
import { pkceChallenge, verifyIdToken } from './google.js';
import { cookie, escapeHtml, rand, readCookies, sha256 } from './lib.js';
import { createPaymentStore } from './payments.js';
import { AiError } from './ai.js';
import { createRooms, normalizeRoomCode } from './rooms.js';
import { cleanSpeech } from './tts.js';

const SESSION_COOKIE = 'lockin_session';
const SESSION_DAYS = 30;
const DELETE_WINDOW_MS = 10 * 60_000; // deleting an account needs a sign-in from the last 10 minutes
const TRIAL_DAYS = 7; // one free Pro week per Google account
const MAX_JSON = 8 * 1024;
const REFERRAL_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const GOOGLE_AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';
const GOOGLE_JWKS = 'https://www.googleapis.com/oauth2/v3/certs';
export const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; worker-src 'self'; manifest-src 'self'";

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function newReferralCode() {
  let body = '';
  while (body.length < 6) {
    const byte = crypto.getRandomValues(new Uint8Array(1))[0];
    if (byte < 248) body += REFERRAL_ALPHABET[byte % REFERRAL_ALPHABET.length]; // 248 = 8 × 31, no bias
  }
  return 'LOCKIN-' + body;
}

function safeReturnPath(value) {
  const path = String(value || '/app/');
  return /^\/(?!\/)[A-Za-z0-9/_.-]{0,100}$/.test(path) ? path : '/app/';
}

const isLocalHost = (hostname) => ['localhost', '127.0.0.1', '[::1]'].includes(hostname);

export function createApp({
  db,
  env = {},
  assets = null,
  paymentProvider = null,
  ai = null,
  tts = null,
  fetchImpl = (...args) => fetch(...args),
  now = () => Date.now(),
}) {
  const payments = createPaymentStore(db, { now });
  const rooms = createRooms(db, { now });
  const iso = (ms = now()) => new Date(ms).toISOString();
  const clientId = env.GOOGLE_CLIENT_ID || '';
  const allowedOrigins = new Set(
    String(env.ALLOWED_ORIGINS || '')
      .split(',')
      .filter(Boolean),
  );

  // ---------------------------------------------------------------- responses
  function withSecurity(headers, url) {
    headers.set('X-Content-Type-Options', 'nosniff');
    // same-origin (not no-referrer): browsers then send a real Origin on same-site form posts.
    headers.set('Referrer-Policy', 'same-origin');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    if (!headers.has('Content-Security-Policy')) headers.set('Content-Security-Policy', CSP);
    if (url.protocol === 'https:') headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    return headers;
  }

  function json(url, status, body, cookies = []) {
    const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    for (const value of cookies) headers.append('Set-Cookie', value);
    return new Response(JSON.stringify(body), { status, headers: withSecurity(headers, url) });
  }

  function redirect(url, location, cookies = []) {
    const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
    for (const value of cookies) headers.append('Set-Cookie', value);
    return new Response(null, { status: 303, headers: withSecurity(headers, url) });
  }

  function htmlPage(url, body, extraCsp = '') {
    const headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    if (extraCsp)
      headers.set('Content-Security-Policy', CSP.replace("form-action 'self'", `form-action 'self' ${extraCsp}`));
    return new Response(body, { status: 200, headers: withSecurity(headers, url) });
  }

  const pageShell = (title, inner) =>
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)} · Zarvora Lockin</title></head><body><main>${inner}</main></body></html>`;

  // ---------------------------------------------------------------- request helpers
  const baseUrl = (url) => env.APP_URL || url.origin;
  const secure = (url) => url.protocol === 'https:';

  function checkOrigin(request, url) {
    const origin = request.headers.get('origin');
    if (!origin || (origin !== url.origin && !allowedOrigins.has(origin))) throw new HttpError(403, 'Request blocked.');
  }

  async function readBody(request, limit) {
    const declared = Number(request.headers.get('content-length') || 0);
    if (declared > limit) throw new HttpError(413, 'That request is too large.');
    const text = await request.text();
    if (text.length > limit) throw new HttpError(413, 'That request is too large.');
    return text;
  }

  async function readJson(request) {
    if (!String(request.headers.get('content-type') || '').startsWith('application/json')) {
      throw new HttpError(415, 'Send JSON.');
    }
    const text = await readBody(request, MAX_JSON);
    try {
      const value = JSON.parse(text || '{}');
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('not an object');
      return value;
    } catch {
      throw new HttpError(400, 'That request could not be read.');
    }
  }

  // ---------------------------------------------------------------- accounts
  function sessionToken(request) {
    // Browsers use the HttpOnly cookie; the downloadable apps send their own session as a bearer token.
    const bearer = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('authorization') || '');
    return bearer ? bearer[1] : readCookies(request)[SESSION_COOKIE];
  }

  async function currentSession(request) {
    const token = sessionToken(request);
    if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
    const hash = await sha256(token);
    const row = await db
      .prepare(
        'SELECT u.*, s.created_at AS session_created, s.expires_at AS session_expires FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?',
      )
      .bind(hash)
      .first();
    if (!row || row.session_expires <= iso()) return null;
    return { user: row, hash };
  }

  async function profile(user) {
    const time = iso();
    const active = await db
      .prepare(
        'SELECT source FROM entitlements WHERE user_id = ? AND starts_at <= ? AND expires_at > ? ORDER BY expires_at DESC LIMIT 1',
      )
      .bind(user.id, time, time)
      .first();
    // Months bought ahead start when earlier time ends, so Pro lasts until the latest end date.
    const until = active
      ? await db
          .prepare('SELECT MAX(expires_at) AS until FROM entitlements WHERE user_id = ? AND expires_at > ?')
          .bind(user.id, time)
          .first()
      : null;
    return {
      email: user.email,
      referralCode: user.referral_code,
      referred: !!user.referred_by,
      referralDiscountAvailable: !!user.referred_by && !user.referral_discount_used,
      plan: active
        ? { tier: 'pro', source: active.source, expiresAt: until.until }
        : { tier: 'free', source: 'none', expiresAt: '' },
      trialAvailable: !(await db
        .prepare('SELECT 1 FROM trial_claims WHERE sub_hash = ?')
        .bind(await sha256(`trial:${user.google_sub}`))
        .first()),
      trialDays: TRIAL_DAYS,
    };
  }

  async function startSession(userId, url) {
    const token = await newSessionToken(userId);
    return cookie(SESSION_COOKIE, token, { maxAge: SESSION_DAYS * 86_400, secure: secure(url) });
  }

  async function newSessionToken(userId) {
    const token = rand(32);
    const created = now();
    await db
      .prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .bind(await sha256(token), userId, iso(created), iso(created + SESSION_DAYS * 86_400_000))
      .run();
    if (Math.random() < 0.05) await db.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(iso()).run();
    return token;
  }

  // Find the account for this Google identity, or create it (applying a friend's referral code once).
  async function findOrCreateUser({ sub, email, referralCode }) {
    email = String(email || '').toLowerCase();
    const existing = await db.prepare('SELECT * FROM users WHERE google_sub = ?').bind(sub).first();
    if (existing) {
      if (existing.email !== email)
        await db.prepare('UPDATE users SET email = ? WHERE id = ?').bind(email, existing.id).run();
      return { user: { ...existing, email }, created: false };
    }
    let referredBy = null;
    const code = normalizeReferralCode(referralCode);
    if (code.ok) {
      const referrer = await db.prepare('SELECT id FROM users WHERE referral_code = ?').bind(code.code).first();
      referredBy = referrer ? referrer.id : null;
    }
    for (let attempt = 0; attempt < 10; attempt += 1) {
      try {
        const result = await db
          .prepare(
            'INSERT INTO users (google_sub, email, referral_code, referred_by, created_at) VALUES (?, ?, ?, ?, ?)',
          )
          .bind(sub, email, newReferralCode(), referredBy, iso())
          .run();
        const user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(result.meta.last_row_id).first();
        return { user, created: true, referralApplied: !!referredBy, referralRequested: code.ok };
      } catch (error) {
        if (!/UNIQUE/i.test(String(error?.message))) throw error;
        const raced = await db.prepare('SELECT * FROM users WHERE google_sub = ?').bind(sub).first();
        if (raced) return { user: raced, created: false };
      }
    }
    throw new HttpError(500, 'Please try again.');
  }

  // ---------------------------------------------------------------- Google sign-in
  const AUTH_COOKIES = ['lk_state', 'lk_verifier', 'lk_nonce', 'lk_ref', 'lk_return'];
  const clearAuthCookies = (url) =>
    AUTH_COOKIES.map((name) => cookie(name, '', { maxAge: 0, path: '/api/auth', secure: secure(url) }));
  const devLoginAllowed = (url) => env.DEV_LOGIN === '1' && isLocalHost(url.hostname);

  async function googleStart(url) {
    const referral = normalizeReferralCode(url.searchParams.get('ref'));
    const returnPath = safeReturnPath(url.searchParams.get('return'));
    if (!clientId) {
      if (devLoginAllowed(url)) return devLoginPage(url, referral.ok ? referral.code : '', returnPath);
      return redirect(url, `${baseUrl(url)}${returnPath}?signin=unavailable`);
    }
    const state = rand(16);
    const verifier = rand(32);
    const nonce = rand(16);
    const query = new URLSearchParams({
      client_id: clientId,
      redirect_uri: `${baseUrl(url)}/api/auth/google/callback`,
      response_type: 'code',
      scope: 'openid email',
      state,
      nonce,
      code_challenge: await pkceChallenge(verifier),
      code_challenge_method: 'S256',
      prompt: 'select_account',
    });
    const short = (name, value) => cookie(name, value, { maxAge: 600, path: '/api/auth', secure: secure(url) });
    return redirect(url, `${GOOGLE_AUTH}?${query}`, [
      short('lk_state', state),
      short('lk_verifier', verifier),
      short('lk_nonce', nonce),
      short('lk_ref', referral.ok ? referral.code : ''),
      short('lk_return', encodeURIComponent(returnPath)),
    ]);
  }

  async function finishSignIn(url, identity, returnPath) {
    const { user, created, referralApplied, referralRequested } = await findOrCreateUser(identity);
    const status = created && referralRequested && !referralApplied ? 'ok-referral-unknown' : 'ok';
    return redirect(url, `${baseUrl(url)}${returnPath}?signin=${status}`, [
      ...clearAuthCookies(url),
      await startSession(user.id, url),
    ]);
  }

  async function googleCallback(request, url) {
    const jar = readCookies(request);
    const returnPath = safeReturnPath(decodeURIComponent(jar.lk_return || ''));
    const fail = (status) => redirect(url, `${baseUrl(url)}${returnPath}?signin=${status}`, clearAuthCookies(url));
    if (url.searchParams.get('error')) return fail('cancelled');
    const code = url.searchParams.get('code');
    if (!code || !jar.lk_state || url.searchParams.get('state') !== jar.lk_state || !jar.lk_verifier || !jar.lk_nonce) {
      return fail('expired');
    }
    const tokenResponse = await fetchImpl(GOOGLE_TOKEN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: `${baseUrl(url)}/api/auth/google/callback`,
        grant_type: 'authorization_code',
        code_verifier: jar.lk_verifier,
      }),
    });
    if (!tokenResponse.ok) return fail('failed');
    const tokens = await tokenResponse.json();
    // Defence in depth: verify Google's RS256 signature (JWKS) and every claim, including the nonce.
    const verified = await verifyIdToken(
      tokens.id_token,
      { aud: clientId, nonce: jar.lk_nonce, nowMs: now() },
      async () => (await fetchImpl(GOOGLE_JWKS)).json(),
    );
    if (!verified.ok) return fail('failed');
    return finishSignIn(
      url,
      { sub: verified.claims.sub, email: verified.claims.email, referralCode: jar.lk_ref },
      returnPath,
    );
  }

  // Local development and browser tests only (DEV_LOGIN=1 on localhost, with no Google client set):
  // a stand-in for Google's account picker.
  function devLoginPage(url, referral, returnPath) {
    return htmlPage(
      url,
      pageShell(
        'Test sign-in',
        `<p><strong>TEST SIGN-IN — only on this computer</strong></p><h1>Pretend Google account</h1>
<form method="post" action="/api/auth/dev-login"><label for="email">Email</label> <input id="email" name="email" type="email" required>
<input type="hidden" name="ref" value="${escapeHtml(referral)}"><input type="hidden" name="return" value="${escapeHtml(returnPath)}">
<button>Continue</button></form>`,
      ),
    );
  }

  async function devLogin(request, url) {
    if (!devLoginAllowed(url)) throw new HttpError(404, 'Not found.');
    checkOrigin(request, url);
    const form = new URLSearchParams(await readBody(request, MAX_JSON));
    const email = String(form.get('email') || '')
      .trim()
      .toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new HttpError(400, 'Enter an email.');
    return finishSignIn(
      url,
      { sub: 'dev:' + email, email, referralCode: form.get('ref') },
      safeReturnPath(form.get('return')),
    );
  }

  // ---------------------------------------------------------------- payments
  const orderView = (order) => ({
    id: order.id,
    planId: order.plan_id,
    status: order.status,
    amount: order.amount,
    discount: order.discount,
    currency: order.currency,
  });

  function returnLocation(url, order) {
    const status = order.status === 'paid' ? 'paid' : order.status === 'pending' ? 'pending' : 'cancelled';
    return `${baseUrl(url)}${order.return_path}?payment=${status}&order=${encodeURIComponent(order.id)}`;
  }

  async function checkout(request, url, user) {
    if (!paymentProvider) throw new HttpError(503, 'Payments are not open yet. Nothing has been charged.');
    const recent = await db
      .prepare('SELECT COUNT(*) AS n FROM orders WHERE user_id = ? AND created_at > ?')
      .bind(user.id, iso(now() - 15 * 60_000))
      .first();
    if (recent.n >= 10) throw new HttpError(429, 'Too many tries. Wait a few minutes.');
    const body = await readJson(request);
    const order = await payments.createOrder(user, String(body.planId || ''), {
      provider: paymentProvider.name,
      returnPath: safeReturnPath(body.returnPath),
    });
    if (!order) throw new HttpError(400, 'Choose 1, 3 or 12 months.');
    const redirectUrl =
      paymentProvider.kind === 'form'
        ? `${baseUrl(url)}/api/payments/go?order=${encodeURIComponent(order.id)}`
        : (await paymentProvider.createCheckout({ order, baseUrl: baseUrl(url) })).redirectUrl;
    return json(url, 201, { order: orderView(order), redirectUrl });
  }

  async function webhook(request, url, providerName) {
    if (!paymentProvider || paymentProvider.name !== providerName) throw new HttpError(404, 'Not found.');
    const raw = await readBody(request, 64 * 1024);
    let event = null;
    try {
      event = await paymentProvider.verifyWebhook({ raw, headers: request.headers, getOrder: payments.getOrder });
    } catch {
      event = null;
    }
    if (!event) throw new HttpError(401, 'Signature check failed.');
    const result = await payments.completeOrder(event);
    if (!result.ok) {
      console.error('Payment confirmation refused:', result.reason, event.orderId);
      throw new HttpError(400, 'Order could not be confirmed.');
    }
    return json(url, 200, { received: true });
  }

  // Gateways such as PayFast need the buyer's browser to POST a form to them. This page holds the form;
  // a small same-origin script submits it, and the button works without scripts.
  async function formHandoff(url, user) {
    const order = await payments.getOrder(url.searchParams.get('order'));
    if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
    if (order.status !== 'pending') return redirect(url, returnLocation(url, order));
    const base = baseUrl(url);
    const name = paymentProvider.name;
    const { action, fields } = await paymentProvider.startCheckout({
      order,
      user,
      returnUrl: `${base}/api/payments/return/${name}?order=${encodeURIComponent(order.id)}`,
      notifyUrl: `${base}/api/payments/webhook/${name}`,
    });
    const target = new URL(action);
    const allowedOrigin = new URL(paymentProvider.formOrigin).origin;
    if (target.origin !== allowedOrigin || (secure(url) && target.protocol !== 'https:')) {
      throw new Error(`Payment form target ${target.origin} is not the provider's origin.`);
    }
    const inputs = Object.entries(fields)
      .map(([key, value]) => `<input type="hidden" name="${escapeHtml(key)}" value="${escapeHtml(value)}">`)
      .join('');
    return htmlPage(
      url,
      pageShell(
        'Secure payment',
        `<h1>Taking you to secure payment…</h1><p>${escapeHtml(paymentProvider.label || 'Payment')} · ${escapeHtml(formatPkr(order.amount))}</p>
<form id="pay" method="post" action="${escapeHtml(target.href)}">${inputs}<button>Continue to secure payment</button></form>
<script src="/api/payments/autosubmit.js"></script>`,
      ),
      allowedOrigin,
    );
  }

  // Where the gateway sends the buyer back. The provider confirms the result on the server side;
  // the browser's word alone never turns Pro on.
  async function paymentReturn(request, url, providerName) {
    if (!paymentProvider || paymentProvider.name !== providerName || !paymentProvider.confirmReturn) {
      throw new HttpError(404, 'Not found.');
    }
    const params = new URLSearchParams(url.search);
    if (request.method === 'POST') {
      for (const [key, value] of new URLSearchParams(await readBody(request, 16 * 1024))) params.append(key, value);
    }
    const orderId = params.get('order') || paymentProvider.orderIdFromParams?.(params) || '';
    const order = await payments.getOrder(orderId);
    if (!order) throw new HttpError(404, 'Not found.');
    let event = null;
    try {
      event = await paymentProvider.confirmReturn({ params, order });
    } catch (error) {
      console.error('Payment return check failed:', error.message);
    }
    if (event && event.orderId === order.id) {
      const result = await payments.completeOrder(event);
      if (!result.ok) console.error('Payment return refused:', result.reason, order.id);
    }
    return redirect(url, returnLocation(url, await payments.getOrder(order.id)));
  }

  async function sandboxRoute(request, url, path, user) {
    if (paymentProvider?.name !== 'sandbox') throw new HttpError(404, 'Not found.');
    if (path === '/api/payments/sandbox/pay' && request.method === 'GET') {
      const order = await payments.getOrder(url.searchParams.get('order'));
      if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
      if (order.status !== 'pending') return redirect(url, returnLocation(url, order));
      const plan = prepaidPlan(order.plan_id);
      const discount = order.discount ? `<p>Referral discount: −${escapeHtml(formatPkr(order.discount))}</p>` : '';
      return htmlPage(
        url,
        pageShell(
          'Test checkout',
          `<p><strong>TEST CHECKOUT — no real money moves</strong></p><h1>Zarvora Lockin Pro · ${escapeHtml(plan?.label || order.plan_id)}</h1>
${discount}<p>Total: <strong>${escapeHtml(formatPkr(order.amount))}</strong></p>
<p>A real payment page (JazzCash, Easypaisa, card) replaces this screen once a payment gateway is connected.</p>
<form method="post" action="/api/payments/sandbox/complete"><input type="hidden" name="order" value="${escapeHtml(order.id)}">
<button name="outcome" value="paid">Pay ${escapeHtml(formatPkr(order.amount))} (test)</button> <button name="outcome" value="cancel">Cancel</button></form>`,
        ),
      );
    }
    if (path === '/api/payments/sandbox/complete' && request.method === 'POST') {
      checkOrigin(request, url);
      const form = new URLSearchParams(await readBody(request, MAX_JSON));
      const order = await payments.getOrder(form.get('order'));
      if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
      // Go through the same signed-confirmation path a real gateway uses.
      const { raw, headers } = await paymentProvider.signedConfirmation({
        order,
        paid: form.get('outcome') === 'paid',
      });
      const event = await paymentProvider.verifyWebhook({ raw, headers });
      await payments.completeOrder(event);
      return redirect(url, returnLocation(url, await payments.getOrder(order.id)));
    }
    throw new HttpError(404, 'Not found.');
  }

  // ---------------------------------------------------------------- routing
  async function api(request, url, path) {
    const method = request.method;
    const webhookMatch = /^\/api\/payments\/webhook\/([a-z0-9_-]{1,30})$/.exec(path);
    if (webhookMatch && method === 'POST') return webhook(request, url, webhookMatch[1]); // signed, no browser Origin
    const returnMatch = /^\/api\/payments\/return\/([a-z0-9_-]{1,30})$/.exec(path);
    if (returnMatch && (method === 'GET' || method === 'POST')) return paymentReturn(request, url, returnMatch[1]);
    if (path === '/api/payments/autosubmit.js' && method === 'GET') {
      const headers = new Headers({ 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
      return new Response("document.getElementById('pay')?.submit();\n", { headers: withSecurity(headers, url) });
    }
    if (path === '/api/health' && method === 'GET') {
      const pay = paymentProvider ? { provider: paymentProvider.name, label: paymentProvider.label || '' } : null;
      return json(url, 200, {
        ok: true,
        payments: pay,
        signIn: !!clientId || devLoginAllowed(url),
        ai: !!ai,
        tts: !!tts,
      });
    }
    if (path === '/api/auth/google/start' && method === 'GET') return googleStart(url);
    if (path === '/api/auth/google/callback' && method === 'GET') return googleCallback(request, url);
    if (path === '/api/auth/dev-login' && method === 'POST') return devLogin(request, url);
    if (method !== 'GET' && method !== 'HEAD') checkOrigin(request, url);
    if (path === '/api/logout' && method === 'POST') {
      const token = sessionToken(request);
      if (token)
        await db
          .prepare('DELETE FROM sessions WHERE token_hash = ?')
          .bind(await sha256(token))
          .run();
      return json(url, 200, { signedOut: true }, [cookie(SESSION_COOKIE, '', { maxAge: 0, secure: secure(url) })]);
    }
    const session = await currentSession(request);
    const user = session?.user || null;
    if (path === '/api/me' && method === 'GET') {
      // Signed out is a normal state, not an error, so the app's console stays clean.
      return json(url, 200, user ? { signedIn: true, ...(await profile(user)) } : { signedIn: false });
    }
    if (path.startsWith('/api/payments/sandbox/')) return sandboxRoute(request, url, path, user);
    if (path === '/api/payments/go' && method === 'GET' && paymentProvider?.kind === 'form')
      return formHandoff(url, user);
    if (path === '/api/checkout' && method === 'POST') {
      if (!user) throw new HttpError(401, 'Sign in first so Pro is saved to your account.');
      return checkout(request, url, user);
    }
    const orderMatch = /^\/api\/orders\/(ord_[a-f0-9]{32})$/.exec(path);
    if (orderMatch && method === 'GET') {
      const order = await payments.getOrder(orderMatch[1]);
      if (!user || !order || order.user_id !== user.id) throw new HttpError(404, 'Not found.');
      return json(url, 200, { order: orderView(order), ...(await profile(user)) });
    }
    if (path === '/api/link/start' && method === 'POST') return linkStart(url);
    if (path === '/api/link/claim' && method === 'POST') return linkClaim(request, url);
    if (path === '/api/link/approve' && method === 'POST') {
      if (!user) throw new HttpError(401, 'Sign in first, then approve the code.');
      return linkApprove(request, url, user);
    }
    if (path === '/api/trial' && method === 'POST') {
      if (!user) throw new HttpError(401, 'Sign in first so your trial is saved to your account.');
      return startTrial(url, user);
    }
    if (path === '/api/rooms' && method === 'POST') {
      if (!user) throw new HttpError(401, 'Sign in to make a room.');
      if ((await profile(user)).plan.tier !== 'pro') throw new HttpError(402, 'Private rooms are part of Lockin Pro.');
      const body = await readJson(request);
      const room = await rooms.create(user, body.name);
      return json(url, 201, { room });
    }
    const roomMatch = /^\/api\/rooms\/([A-Za-z0-9-]{4,10})(\/presence|\/leave)?$/.exec(path);
    if (roomMatch) {
      if (!user) throw new HttpError(401, 'Sign in to work with others.');
      const room = await rooms.find(normalizeRoomCode(roomMatch[1]));
      if (!room) throw new HttpError(404, 'No room with that code. Check it and try again.');
      if (!roomMatch[2] && method === 'GET')
        return json(url, 200, { room, members: await rooms.members(room, user.id) });
      if (roomMatch[2] === '/presence' && method === 'POST') {
        const members = await rooms.heartbeat(room, user, await readJson(request));
        if (Math.random() < 0.02) await rooms.sweep();
        return json(url, 200, { room, members });
      }
      if (roomMatch[2] === '/leave' && method === 'POST') {
        await rooms.leave(room, user);
        return json(url, 200, { left: true });
      }
    }
    if (path === '/api/tts' && method === 'POST') return ttsRoute(request, url, user);
    const aiMatch = /^\/api\/ai\/([a-z]{3,12})$/.exec(path);
    if (aiMatch && method === 'POST') return aiRoute(request, url, user, aiMatch[1]);
    if (path === '/api/account' && method === 'DELETE') {
      if (!user) throw new HttpError(401, 'Not signed in.');
      if (now() - Date.parse(user.session_created) > DELETE_WINDOW_MS) {
        return json(url, 403, {
          error: 'For your safety, sign in again, then delete within 10 minutes.',
          reauth: true,
        });
      }
      await db.prepare('DELETE FROM users WHERE id = ?').bind(user.id).run();
      return json(url, 200, { deleted: true }, [cookie(SESSION_COOKIE, '', { maxAge: 0, secure: secure(url) })]);
    }
    throw new HttpError(404, 'Not found.');
  }

  // ---------------------------------------------------------------- AI helper (Pro, daily limit)
  async function aiRoute(request, url, user, task) {
    if (!ai) throw new HttpError(503, 'The AI helper is not set up yet.');
    if (!user) throw new HttpError(401, 'Sign in to use the AI helper.');
    if ((await profile(user)).plan.tier !== 'pro') throw new HttpError(402, 'The AI helper is part of Lockin Pro.');
    const body = await readJson(request);
    const limit = Math.max(1, Number(env.AI_DAILY_LIMIT) || 30);
    const day = iso().slice(0, 10);
    const used = await db
      .prepare('SELECT count FROM ai_usage WHERE user_id = ? AND day = ?')
      .bind(user.id, day)
      .first('count');
    if ((used || 0) >= limit) throw new HttpError(429, `You’ve used today’s ${limit} AI requests. More tomorrow.`);
    let result;
    try {
      result = await ai.run(task, body.text);
    } catch (error) {
      if (error instanceof AiError) throw new HttpError(error.status, error.message);
      throw error;
    }
    await db
      .prepare(
        'INSERT INTO ai_usage (user_id, day, count) VALUES (?, ?, 1) ON CONFLICT (user_id, day) DO UPDATE SET count = count + 1',
      )
      .bind(user.id, day)
      .run();
    return json(url, 200, { ...result, remaining: limit - (used || 0) - 1 });
  }

  // ---------------------------------------------------------------- natural voice (Pro)
  async function ttsRoute(request, url, user) {
    if (!tts) throw new HttpError(503, 'The natural voice is not switched on.');
    if (!user) throw new HttpError(401, 'Sign in to use the natural voice.');
    if ((await profile(user)).plan.tier !== 'pro') throw new HttpError(402, 'The natural voice is part of Lockin Pro.');
    const body = await readJson(request);
    const text = cleanSpeech(body.text);
    if (!text) throw new HttpError(400, 'Nothing to say.');
    const day = iso().slice(0, 10);
    const perUser = Math.max(100, Number(env.TTS_DAILY_CHARS) || 4000);
    const whole = Math.max(1000, Number(env.TTS_GLOBAL_DAILY_CHARS) || 50000);
    const usage = async (id) =>
      (await db.prepare('SELECT chars FROM tts_usage WHERE user_id = ? AND day = ?').bind(id, day).first('chars')) || 0;
    const result = await (async () => {
      // Lines already in the cache are free, so they never count against the limits.
      if ((await usage(user.id)) + text.length > perUser || (await usage(0)) + text.length > whole) {
        const cachedOnly = await tts.speak(text, body.voice, { cachedOnly: true }).catch(() => null);
        if (cachedOnly?.cached) return cachedOnly;
        throw new HttpError(429, 'Natural voice limit reached for today. Your device voice will read instead.');
      }
      return tts.speak(text, body.voice);
    })();
    if (!result.cached) {
      const add = db.prepare(
        'INSERT INTO tts_usage (user_id, day, chars) VALUES (?, ?, ?) ON CONFLICT (user_id, day) DO UPDATE SET chars = chars + excluded.chars',
      );
      await db.batch([add.bind(user.id, day, text.length), add.bind(0, day, text.length)]);
    }
    const headers = withSecurity(
      new Headers({ 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' }),
      url,
    );
    return new Response(result.audio, { status: 200, headers });
  }

  async function serveAsset(request, url) {
    if (!assets || (request.method !== 'GET' && request.method !== 'HEAD')) throw new HttpError(404, 'Not found.');
    const response = await assets.fetch(request);
    const copy = new Response(response.body, response);
    withSecurity(copy.headers, url);
    return copy;
  }

  async function handle(request) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) return await api(request, url, url.pathname);
      return await serveAsset(request, url);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 500) console.error(error);
      if (url.pathname.startsWith('/api/')) {
        return json(url, status, { error: status === 500 ? 'Something went wrong.' : error.message });
      }
      const headers = withSecurity(new Headers({ 'Content-Type': 'text/plain; charset=utf-8' }), url);
      return new Response(status === 404 ? 'Not found' : 'Error', { status, headers });
    }
  }

  // ---------------------------------------------------------------- app sign-in (device codes)
  const LINK_MINUTES = 10;
  const LINK_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I
  function linkCode() {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    const chars = [...bytes].map((b) => LINK_ALPHABET[b % LINK_ALPHABET.length]).join('');
    return `${chars.slice(0, 4)}-${chars.slice(4)}`;
  }
  const normalizeLinkCode = (value) => {
    const clean = String(value || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    return /^[A-HJ-NP-Z2-9]{8}$/.test(clean) ? `${clean.slice(0, 4)}-${clean.slice(4)}` : '';
  };

  async function linkStart(url) {
    const created = now();
    const recent = await db
      .prepare('SELECT COUNT(*) AS n FROM device_links WHERE created_at > ?')
      .bind(iso(created - 10 * 60_000))
      .first();
    if (recent.n >= 300) throw new HttpError(429, 'Too many sign-in codes right now. Try again in a few minutes.');
    await db.prepare('DELETE FROM device_links WHERE expires_at <= ?').bind(iso(created)).run();
    const secret = rand(32);
    const code = linkCode();
    const expires = created + LINK_MINUTES * 60_000;
    await db
      .prepare('INSERT INTO device_links (code, secret_hash, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .bind(code, await sha256(secret), iso(created), iso(expires))
      .run();
    return json(url, 201, {
      code,
      secret,
      approveUrl: `${baseUrl(url)}/app/?link=${encodeURIComponent(code)}`,
      expiresAt: iso(expires),
      interval: 2,
    });
  }

  async function linkApprove(request, url, user) {
    const code = normalizeLinkCode((await readJson(request)).code);
    if (!code) throw new HttpError(400, 'That code does not look right.');
    const result = await db
      .prepare(
        'UPDATE device_links SET user_id = ? WHERE code = ? AND user_id IS NULL AND claimed = 0 AND expires_at > ?',
      )
      .bind(user.id, code, iso())
      .run();
    if (!result.meta?.changes)
      throw new HttpError(404, 'That code has expired or was already used. Start again in the app.');
    return json(url, 200, { approved: true });
  }

  async function linkClaim(request, url) {
    const secret = String((await readJson(request)).secret || '');
    if (!/^[a-f0-9]{64}$/.test(secret)) throw new HttpError(400, 'That request could not be read.');
    const row = await db
      .prepare('SELECT * FROM device_links WHERE secret_hash = ?')
      .bind(await sha256(secret))
      .first();
    if (!row || row.claimed || row.expires_at <= iso()) throw new HttpError(410, 'This sign-in code has expired.');
    if (!row.user_id) return json(url, 202, { pending: true });
    const taken = await db
      .prepare('UPDATE device_links SET claimed = 1 WHERE code = ? AND claimed = 0')
      .bind(row.code)
      .run();
    if (!taken.meta?.changes) throw new HttpError(410, 'This sign-in code has expired.');
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(row.user_id).first();
    if (!user) throw new HttpError(410, 'This sign-in code has expired.');
    const token = await newSessionToken(user.id);
    return json(url, 200, { token, signedIn: true, ...(await profile(user)) });
  }

  // A free Pro trial, once per Google account (it survives deleting and re-creating the account).
  async function startTrial(url, user) {
    const subHash = await sha256(`trial:${user.google_sub}`);
    const start = now();
    const claimed = await db
      .prepare('INSERT OR IGNORE INTO trial_claims (sub_hash, claimed_at) VALUES (?, ?)')
      .bind(subHash, iso(start))
      .run();
    if (!claimed.meta?.changes)
      throw new HttpError(409, 'Your free trial has already been used on this Google account.');
    await db
      .prepare(
        'INSERT INTO entitlements (user_id, source, external_id, starts_at, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .bind(user.id, 'manual', `trial-${subHash}`, iso(start), iso(start + TRIAL_DAYS * 86_400_000), iso(start))
      .run();
    return json(url, 201, { trialStarted: true, ...(await profile(user)) });
  }

  // Support tool: record a paid period for an account (e.g. a refund fix or a gift).
  async function grantPro(email, { source = 'manual', externalId, days = 31, startsAt = now() } = {}) {
    const user = await db.prepare('SELECT * FROM users WHERE email = ?').bind(String(email).toLowerCase()).first();
    if (!user) throw new Error('No account for that email.');
    await db
      .prepare(
        'INSERT INTO entitlements (user_id, source, external_id, starts_at, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .bind(
        user.id,
        source,
        externalId || `${source}-${user.id}-${startsAt}`,
        iso(startsAt),
        iso(startsAt + days * 86_400_000),
        iso(),
      )
      .run();
    return profile(user);
  }

  return { handle, payments, grantPro };
}
