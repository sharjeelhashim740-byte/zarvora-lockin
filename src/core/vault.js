export const VAULT_ITERATIONS = 310_000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function encodeBase64(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decodeBase64(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

export function createSalt(cryptoApi = globalThis.crypto) {
  return encodeBase64(cryptoApi.getRandomValues(new Uint8Array(16)));
}

export async function deriveVaultKey(passcode, salt, cryptoApi = globalThis.crypto) {
  if (typeof passcode !== 'string' || passcode.length < 8) {
    throw new Error('Choose a passcode with at least 8 characters.');
  }
  const material = await cryptoApi.subtle.importKey('raw', encoder.encode(passcode), 'PBKDF2', false, ['deriveKey']);
  return cryptoApi.subtle.deriveKey(
    { name: 'PBKDF2', salt: decodeBase64(salt), iterations: VAULT_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptVaultData(data, key, cryptoApi = globalThis.crypto) {
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));
  const encrypted = await cryptoApi.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(JSON.stringify(data)));
  return { version: 1, iv: encodeBase64(iv), ciphertext: encodeBase64(new Uint8Array(encrypted)) };
}

export async function decryptVaultData(payload, key, cryptoApi = globalThis.crypto) {
  if (!payload || payload.version !== 1 || typeof payload.iv !== 'string' || typeof payload.ciphertext !== 'string') {
    throw new Error('The private Lockin data is not a valid encrypted record.');
  }
  const plaintext = await cryptoApi.subtle.decrypt(
    { name: 'AES-GCM', iv: decodeBase64(payload.iv) },
    key,
    decodeBase64(payload.ciphertext),
  );
  return JSON.parse(decoder.decode(plaintext));
}
