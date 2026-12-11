import { createSalt, decryptVaultData, deriveVaultKey, encryptVaultData, VAULT_ITERATIONS } from './vault.js';

export const LEGACY_KEY = 'zarvora-v1';
export const STORAGE_PREFIX = 'morrow:v2:';
export const SCHEMA_VERSION = 2;
export const MIGRATION_BACKUP_KEY = STORAGE_PREFIX + 'backup:before-migration';
const PRIVATE_DATA_KEY = STORAGE_PREFIX + 'private';
const PRIVATE_SECURITY_KEY = STORAGE_PREFIX + 'security';
let privateVaultKey = null;
let privateDataCache = null;
let privateWriteQueue = Promise.resolve();

const DOMAIN_KEYS = {
  tasks: ['tasks', 'done'],
  projects: ['projects'],
  sessions: ['sessions'],
  routines: ['routineDate', 'routineDone'],
  medication: ['meds'],
  preferences: ['prefs'],
  learning: ['savedReels', 'watchedReels', 'reelIndex'],
  sound: ['soundKind', 'soundVolume', 'musicMood'],
  profile: ['morrow'],
};
const DOMAIN_FIELDS = new Set(Object.values(DOMAIN_KEYS).flat());

function dispatchWarning(message) {
  if (typeof globalThis.dispatchEvent !== 'function' || typeof globalThis.CustomEvent !== 'function') return;
  globalThis.dispatchEvent(new CustomEvent('morrow:storage-warning', { detail: { message } }));
}

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    dispatchWarning('Some saved information could not be read. Your original data is still preserved.');
    return fallback;
  }
}

function collectLegacyStorage() {
  const entries = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key && (key.startsWith('zarvora-') || key.startsWith('zarvora:'))) {
      entries.push([key, localStorage.getItem(key)]);
    }
  }
  return entries;
}

function asRoot(legacy) {
  if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) return legacy;
  return {};
}

function writeDomains(root) {
  const workspace = Object.fromEntries(Object.entries(root).filter(([key]) => !DOMAIN_FIELDS.has(key)));
  for (const [domain, keys] of Object.entries(DOMAIN_KEYS)) {
    const value = {};
    for (const key of keys) {
      if (Object.prototype.hasOwnProperty.call(root, key)) value[key] = root[key];
    }
    localStorage.setItem(STORAGE_PREFIX + domain, JSON.stringify(value));
  }
  localStorage.setItem(STORAGE_PREFIX + 'workspace', JSON.stringify(workspace));
}

export function migrateLegacyStorage() {
  const savedVersion = Number(localStorage.getItem(STORAGE_PREFIX + 'schema') || 0);
  const legacyRoot = asRoot(readJson(LEGACY_KEY, {}));
  if (savedVersion >= SCHEMA_VERSION) return { migrated: false, version: savedVersion };

  const legacyEntries = collectLegacyStorage();
  if (!localStorage.getItem(MIGRATION_BACKUP_KEY)) {
    try {
      localStorage.setItem(
        MIGRATION_BACKUP_KEY,
        JSON.stringify({ version: 1, savedAt: new Date().toISOString(), entries: legacyEntries }),
      );
    } catch {
      dispatchWarning('Lockin could not create a migration backup. Your original data has not been changed.');
      return { migrated: false, version: savedVersion, backupFailed: true };
    }
  }

  try {
    legacyRoot.legacyKeys = Object.fromEntries(
      legacyEntries.filter(([key]) => key !== LEGACY_KEY).map(([key, value]) => [key, value]),
    );
    writeDomains(legacyRoot);
    localStorage.setItem(STORAGE_PREFIX + 'schema', String(SCHEMA_VERSION));
    legacyEntries.forEach(([key]) => localStorage.removeItem(key));
    return { migrated: true, version: SCHEMA_VERSION };
  } catch {
    dispatchWarning('Lockin could not finish organizing saved data. Your original data remains available.');
    return { migrated: false, version: savedVersion, writeFailed: true };
  }
}

export function readLegacyRoot() {
  const root = {
    ...asRoot(readJson(LEGACY_KEY, {})),
    ...asRoot(readJson(STORAGE_PREFIX + 'workspace', {})),
  };
  for (const [domain, keys] of Object.entries(DOMAIN_KEYS)) {
    const record = readJson(STORAGE_PREFIX + domain, null);
    if (!record || typeof record !== 'object') continue;
    for (const key of keys) {
      if (Object.prototype.hasOwnProperty.call(record, key)) root[key] = record[key];
    }
  }
  if (privateDataCache) {
    root.meds = privateDataCache.meds || [];
    root.morrow = { ...(root.morrow || {}), care: privateDataCache.care || {}, circle: privateDataCache.circle || {} };
    root.legacyKeys = privateDataCache.legacyKeys || {};
  }
  return root;
}

function privateFieldsFrom(root) {
  return {
    meds: Array.isArray(root.meds) ? root.meds : [],
    care: root.morrow?.care && typeof root.morrow.care === 'object' ? root.morrow.care : {},
    circle: root.morrow?.circle && typeof root.morrow.circle === 'object' ? root.morrow.circle : {},
    legacyKeys: root.legacyKeys && typeof root.legacyKeys === 'object' ? root.legacyKeys : {},
  };
}

function withoutPrivateFields(root) {
  const safe = { ...root, meds: [], legacyKeys: {} };
  if (root.morrow && typeof root.morrow === 'object') {
    safe.morrow = { ...root.morrow, care: {}, circle: {} };
  }
  return safe;
}

export function isPrivateVaultEnabled() {
  return readJson(PRIVATE_SECURITY_KEY, null)?.enabled === true;
}

export function isPrivateVaultUnlocked() {
  return isPrivateVaultEnabled() && privateVaultKey !== null && privateDataCache !== null;
}

export function exportPrivateVault() {
  if (!isPrivateVaultEnabled()) return null;
  return {
    security: readJson(PRIVATE_SECURITY_KEY, null),
    payload: readJson(PRIVATE_DATA_KEY, null),
  };
}

export async function enablePrivateVault(passcode, rootInput) {
  if (isPrivateVaultEnabled()) throw new Error('Private data protection is already enabled.');
  const root = asRoot(rootInput);
  const salt = createSalt();
  const key = await deriveVaultKey(passcode, salt);
  const data = privateFieldsFrom(root);
  const payload = await encryptVaultData(data, key);
  const security = {
    enabled: true,
    version: 1,
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2-SHA-256',
    iterations: VAULT_ITERATIONS,
    salt,
  };
  try {
    localStorage.setItem(PRIVATE_DATA_KEY, JSON.stringify(payload));
    writeDomains(withoutPrivateFields(root));
    localStorage.setItem(STORAGE_PREFIX + 'schema', String(SCHEMA_VERSION));
    localStorage.setItem(PRIVATE_SECURITY_KEY, JSON.stringify(security));
    localStorage.removeItem(MIGRATION_BACKUP_KEY);
    privateVaultKey = key;
    privateDataCache = data;
    return true;
  } catch {
    localStorage.removeItem(PRIVATE_DATA_KEY);
    try {
      writeDomains(root);
    } catch {}
    throw new Error(
      'Lockin could not safely save the protected data. Your private values remain available in this session.',
    );
  }
}

export async function unlockPrivateVault(passcode) {
  const security = readJson(PRIVATE_SECURITY_KEY, null);
  const payload = readJson(PRIVATE_DATA_KEY, null);
  if (!security?.enabled || !payload) throw new Error('Private data protection is not set up on this device.');
  try {
    const key = await deriveVaultKey(passcode, security.salt);
    const data = await decryptVaultData(payload, key);
    privateVaultKey = key;
    privateDataCache = data;
    return data;
  } catch {
    throw new Error('That passcode did not unlock your private Lockin details.');
  }
}

export async function lockPrivateVault() {
  await privateWriteQueue;
  privateVaultKey = null;
  privateDataCache = null;
}

export async function disablePrivateVault(passcode) {
  await privateWriteQueue;
  const data = await unlockPrivateVault(passcode);
  const root = readLegacyRoot();
  root.meds = data.meds || [];
  root.legacyKeys = data.legacyKeys || {};
  root.morrow = { ...(root.morrow || {}), care: data.care || {}, circle: data.circle || {} };
  writeDomains(root);
  localStorage.removeItem(PRIVATE_DATA_KEY);
  localStorage.removeItem(PRIVATE_SECURITY_KEY);
  privateVaultKey = null;
  privateDataCache = null;
  return true;
}

export async function restorePrivateVault(record) {
  await privateWriteQueue;
  if (!record) {
    localStorage.removeItem(PRIVATE_DATA_KEY);
    localStorage.removeItem(PRIVATE_SECURITY_KEY);
    privateVaultKey = null;
    privateDataCache = null;
    return;
  }
  if (record.security?.enabled !== true || !record.payload)
    throw new Error('This backup has an invalid encrypted private data section.');
  localStorage.setItem(PRIVATE_DATA_KEY, JSON.stringify(record.payload));
  localStorage.setItem(PRIVATE_SECURITY_KEY, JSON.stringify(record.security));
  privateVaultKey = null;
  privateDataCache = null;
}

export function syncLegacyRoot(rootInput) {
  const root = asRoot(rootInput);
  try {
    if (isPrivateVaultEnabled()) {
      const safeRoot = withoutPrivateFields(root);
      if (privateVaultKey) {
        const data = privateFieldsFrom(root);
        privateDataCache = data;
        const key = privateVaultKey;
        privateWriteQueue = privateWriteQueue
          .then(async () => {
            const payload = await encryptVaultData(data, key);
            if (privateVaultKey === key) localStorage.setItem(PRIVATE_DATA_KEY, JSON.stringify(payload));
          })
          .catch(() =>
            dispatchWarning('Lockin could not save protected details. Your current session still has them.'),
          );
      }
      writeDomains(safeRoot);
    } else writeDomains(root);
    localStorage.setItem(STORAGE_PREFIX + 'schema', String(SCHEMA_VERSION));
    return true;
  } catch {
    dispatchWarning('Lockin could not save this change. Free some device storage, then try again.');
    return false;
  }
}

export async function clearMorrowStorage() {
  await privateWriteQueue;
  const keys = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (
      key &&
      (key.startsWith(STORAGE_PREFIX) || key === LEGACY_KEY || key.startsWith('zarvora-') || key.startsWith('zarvora:'))
    )
      keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
  privateVaultKey = null;
  privateDataCache = null;
}

export function domainsFromRoot(root) {
  return Object.fromEntries(
    Object.entries(DOMAIN_KEYS).map(([domain, keys]) => {
      const data = {};
      keys.forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(root, key)) data[key] = root[key];
      });
      return [domain, data];
    }),
  );
}
