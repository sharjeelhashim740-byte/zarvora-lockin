// Google sign-in (OpenID Connect, authorization code + PKCE). Adapted from the ZARVORA customer app
// (trading_bot/crypto_lab/deploy/app-worker/app.js), which is verified end to end in sandbox.
// No passwords are stored: Google proves who the person is, and we check Google's signature ourselves.
import { base64url } from './lib.js';

const fromB64url = (text) =>
  Uint8Array.from(
    atob(
      String(text)
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(Math.ceil(String(text).length / 4) * 4, '='),
    ),
    (character) => character.charCodeAt(0),
  );

// OIDC id_token claim checks (OpenID Connect Core 3.1.3.7): issuer, audience, expiry, issue time,
// verified email, and the nonce bound to this browser at the start of sign-in (stops token replay).
export function checkClaims(claims, { aud, nonce, nowMs }) {
  const errs = [];
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss)) errs.push('iss');
  if (claims.aud !== aud) errs.push('aud');
  if (!(claims.exp * 1000 > nowMs)) errs.push('exp');
  if (claims.iat && claims.iat * 1000 > nowMs + 300_000) errs.push('iat');
  if (!claims.email_verified) errs.push('email_verified');
  if (!claims.sub) errs.push('sub');
  if (!nonce || claims.nonce !== nonce) errs.push('nonce');
  return errs;
}

let JWKS = { at: 0, keys: [] };
export function resetJwksCache() {
  JWKS = { at: 0, keys: [] };
}

export async function verifyIdToken(token, options, fetchJwks) {
  const [h, p, sig] = String(token || '').split('.');
  if (!h || !p || !sig) return { ok: false, errs: ['format'] };
  let header;
  try {
    header = JSON.parse(new TextDecoder().decode(fromB64url(h)));
  } catch {
    return { ok: false, errs: ['format'] };
  }
  if (header.alg !== 'RS256') return { ok: false, errs: ['alg'] };
  if (Date.now() - JWKS.at > 3_600_000 || !JWKS.keys.some((key) => key.kid === header.kid)) {
    JWKS = { at: Date.now(), keys: (await fetchJwks()).keys || [] };
  }
  const jwk = JWKS.keys.find((key) => key.kid === header.kid);
  if (!jwk) return { ok: false, errs: ['kid'] };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, [
    'verify',
  ]);
  const good = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    fromB64url(sig),
    new TextEncoder().encode(`${h}.${p}`),
  );
  if (!good) return { ok: false, errs: ['signature'] };
  const claims = JSON.parse(new TextDecoder().decode(fromB64url(p)));
  const errs = checkClaims(claims, options);
  return { ok: errs.length === 0, errs, claims };
}

export async function pkceChallenge(verifier) {
  return base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
}
