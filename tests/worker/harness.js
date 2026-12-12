// Test harness: the real Lockin Worker code, a SQLite stand-in for D1, and a pretend Google that signs
// ID tokens with a test RSA key (so the signature and claim checks really run).
import { createApp } from '../../worker/app.js';
import { createD1 } from '../../worker/d1-shim.mjs';
import { resetJwksCache } from '../../worker/google.js';

export const BASE = 'https://lockin.test';
export const CLIENT_ID = 'test-client.apps.googleusercontent.com';
const b64url = (data) =>
  Buffer.from(typeof data === 'string' ? data : new Uint8Array(data))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

export async function createHarness({ env = {}, paymentProvider = null, assets = null, ai = null, tts = null } = {}) {
  resetJwksCache();
  const clock = { now: Date.parse('2026-12-11T12:00:00Z') };
  const keys = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  );
  const jwk = { ...(await crypto.subtle.exportKey('jwk', keys.publicKey)), kid: 'test-kid', alg: 'RS256', use: 'sig' };
  const google = { nextIdentity: null, tamper: null, codes: new Map(), tokenCalls: [] };

  async function idToken(claims) {
    const header = b64url(JSON.stringify({ alg: 'RS256', kid: 'test-kid', typ: 'JWT' }));
    const payload = b64url(JSON.stringify(claims));
    const signature = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      keys.privateKey,
      new TextEncoder().encode(`${header}.${payload}`),
    );
    return `${header}.${payload}.${b64url(signature)}`;
  }

  async function fetchImpl(input, init = {}) {
    const url = String(input);
    if (url === 'https://www.googleapis.com/oauth2/v3/certs') return Response.json({ keys: [jwk] });
    if (url === 'https://oauth2.googleapis.com/token') {
      const form = new URLSearchParams(String(init.body));
      google.tokenCalls.push(Object.fromEntries(form));
      const grant = google.codes.get(form.get('code'));
      if (!grant || form.get('client_secret') !== 'test-secret') return new Response('bad', { status: 400 });
      const claims = {
        iss: 'https://accounts.google.com',
        aud: CLIENT_ID,
        sub: grant.sub,
        email: grant.email,
        email_verified: true,
        nonce: grant.nonce,
        iat: Math.floor(clock.now / 1000),
        exp: Math.floor(clock.now / 1000) + 3600,
        ...(google.tamper || {}),
      };
      return Response.json({ id_token: await idToken(claims) });
    }
    throw new Error('Unexpected fetch ' + url);
  }

  const db = createD1();
  const app = createApp({
    db,
    env: { GOOGLE_CLIENT_ID: CLIENT_ID, GOOGLE_CLIENT_SECRET: 'test-secret', ...env },
    paymentProvider,
    assets,
    ai,
    tts,
    fetchImpl,
    now: () => clock.now,
  });

  // A browser with its own cookie jar.
  function browser() {
    const jar = new Map();
    async function request(path, { method = 'GET', body, json, form, headers = {}, origin = BASE } = {}) {
      const url = path.startsWith('http') ? path : BASE + path;
      const cookieHeader = [...jar].map(([name, value]) => `${name}=${value}`).join('; ');
      const response = await app.handle(
        new Request(url, {
          method,
          headers: {
            ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
            ...(origin && method !== 'GET' ? { Origin: origin } : {}),
            ...(cookieHeader ? { Cookie: cookieHeader } : {}),
            ...headers,
          },
          body: json !== undefined ? JSON.stringify(json) : form ? new URLSearchParams(form).toString() : body,
        }),
      );
      for (const line of response.headers.getSetCookie()) {
        const [pair, ...attrs] = line.split(';');
        const [name, ...rest] = pair.split('=');
        const maxAge = attrs.find((attr) => attr.trim().startsWith('Max-Age='));
        if (maxAge && maxAge.trim() === 'Max-Age=0') jar.delete(name.trim());
        else jar.set(name.trim(), rest.join('='));
      }
      return response;
    }
    // Full Google sign-in: start -> (pretend Google consent) -> callback.
    async function signIn(email = 'sam@example.com', { ref = '', sub = 'google-' + email, returnPath = '/app/' } = {}) {
      const start = await request(
        `/api/auth/google/start?return=${encodeURIComponent(returnPath)}${ref ? '&ref=' + ref : ''}`,
      );
      const googleUrl = new URL(start.headers.get('location'));
      const code = 'code-' + Math.random().toString(36).slice(2);
      google.codes.set(code, { sub, email, nonce: googleUrl.searchParams.get('nonce') });
      const callback = await request(
        `/api/auth/google/callback?code=${code}&state=${googleUrl.searchParams.get('state')}`,
      );
      return { start, googleUrl, callback };
    }
    const me = async () => (await request('/api/me')).json();
    return { request, signIn, me, jar };
  }

  return { app, db, clock, google, browser, idToken };
}
