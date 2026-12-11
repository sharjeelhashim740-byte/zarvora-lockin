// Zarvora Lockin server: accounts, sessions, Pro status, referral codes and the static site.
// No third-party packages. Payment providers plug in later by writing `entitlements` rows.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { normalizeReferralCode } from '../src/core/plan.js';
import { openDatabase } from './db.mjs';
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
  now = () => Date.now(),
} = {}) {
  const db = openDatabase(dbPath);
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
    insertEntitlement: db.prepare(
      'INSERT INTO entitlements (user_id, source, external_id, starts_at, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ),
  };

  function securityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; worker-src 'self'; manifest-src 'self'",
    );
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

  function clientIp(req) {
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
        ? { tier: 'pro', source: active.source, expiresAt: active.expires_at }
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
    if (method !== 'GET' && method !== 'HEAD') checkOrigin(req);
    if (path === '/api/health' && method === 'GET') return json(res, 200, { ok: true });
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

  return { server, db, grantPro };
}
