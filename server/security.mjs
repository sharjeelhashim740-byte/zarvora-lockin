// Password hashing, session tokens, referral codes and rate limiting.
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
// scrypt N=2^15, r=8, p=1 (OWASP-recommended minimum), 64-byte key.
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password.normalize('NFKC'), salt, 64, SCRYPT);
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), key.toString('base64')].join('$');
}

export async function verifyPassword(password, stored) {
  const [kind, n, r, p, saltB64, keyB64] = String(stored || '').split('$');
  if (kind !== 'scrypt') return false;
  const expected = Buffer.from(keyB64 || '', 'base64');
  if (expected.length !== 64) return false;
  const key = await scryptAsync(password.normalize('NFKC'), Buffer.from(saltB64, 'base64'), 64, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: SCRYPT.maxmem,
  });
  return timingSafeEqual(key, expected);
}

// Spent on unknown emails so a login takes the same time whether or not the account exists.
let dummyHash = null;
export async function burnPasswordCheck(password) {
  dummyHash ??= await hashPassword('zarvora-lockin-timing-guard');
  await verifyPassword(password, dummyHash);
}

export function newSessionToken() {
  return randomBytes(32).toString('base64url');
}

export function tokenHash(token) {
  return createHash('sha256').update(String(token)).digest('hex');
}

// Same alphabet the app accepts: no 0/O or 1/I/L look-alikes.
const REFERRAL_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function newReferralCode() {
  let body = '';
  for (let index = 0; index < 6; index += 1) body += REFERRAL_ALPHABET[randomInt(REFERRAL_ALPHABET.length)];
  return 'LOCKIN-' + body;
}

export function normalizeEmail(input) {
  const email = String(input ?? '')
    .trim()
    .toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return '';
  return email;
}

export function passwordProblem(password) {
  if (typeof password !== 'string') return 'Choose a password.';
  if (password.length < 8) return 'Use at least 8 characters for your password.';
  if (password.length > 200) return 'That password is too long.';
  return '';
}

// Fixed-window limiter kept in memory; enough for a single small server.
export function createRateLimiter({ limit, windowMs, now = () => Date.now() }) {
  const hits = new Map();
  return {
    take(key) {
      const time = now();
      if (hits.size > 10_000) {
        for (const [oldKey, old] of hits) if (time - old.start >= windowMs) hits.delete(oldKey);
      }
      const entry = hits.get(key);
      if (!entry || time - entry.start >= windowMs) {
        hits.set(key, { start: time, count: 1 });
        return true;
      }
      entry.count += 1;
      return entry.count <= limit;
    },
    reset(key) {
      hits.delete(key);
    },
  };
}
