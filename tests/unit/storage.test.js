import { beforeEach, describe, expect, it } from 'vitest';
import {
  LEGACY_KEY,
  MIGRATION_BACKUP_KEY,
  STORAGE_PREFIX,
  clearMorrowStorage,
  disablePrivateVault,
  enablePrivateVault,
  isPrivateVaultEnabled,
  isPrivateVaultUnlocked,
  lockPrivateVault,
  migrateLegacyStorage,
  readLegacyRoot,
  syncLegacyRoot,
  unlockPrivateVault,
} from '../../src/core/storage.js';

class MemoryStorage {
  values = new Map();
  get length() {
    return this.values.size;
  }
  key(index) {
    return [...this.values.keys()][index] ?? null;
  }
  getItem(key) {
    return this.values.get(key) ?? null;
  }
  setItem(key, value) {
    this.values.set(String(key), String(value));
  }
  removeItem(key) {
    this.values.delete(key);
  }
}

beforeEach(() => {
  globalThis.localStorage = new MemoryStorage();
});

describe('local-first storage migration', () => {
  it('backs up v1 data before writing versioned domain records', () => {
    const v1 = { tasks: [{ id: 'a', name: 'Study' }], done: [], meds: [{ id: 'm', name: 'Reminder', time: '08:00' }] };
    localStorage.setItem(LEGACY_KEY, JSON.stringify(v1));
    localStorage.setItem('zarvora-profile', JSON.stringify({ legacy: true }));

    expect(migrateLegacyStorage().migrated).toBe(true);
    expect(JSON.parse(localStorage.getItem(MIGRATION_BACKUP_KEY)).entries).toHaveLength(2);
    expect(JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'tasks'))).toEqual({ tasks: v1.tasks, done: [] });
    expect(JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'medication'))).toEqual({ meds: v1.meds });
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(localStorage.getItem('zarvora-profile')).toBeNull();
    expect(readLegacyRoot().legacyKeys['zarvora-profile']).toBe(JSON.stringify({ legacy: true }));
    expect(readLegacyRoot().tasks).toEqual(v1.tasks);
  });

  it('syncs app-namespaced domains without recreating the old Zarvora root', () => {
    const state = { tasks: [{ id: '1', name: 'Start' }], done: [], sessions: [], prefs: { theme: 'light' } };
    expect(syncLegacyRoot(state)).toBe(true);
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'preferences'))).toEqual({ prefs: state.prefs });
    expect(readLegacyRoot()).toMatchObject(state);
  });

  it('protects medication and care details behind the optional local vault', async () => {
    const privateRoot = {
      tasks: [{ id: 'a', name: 'Study' }],
      meds: [{ id: 'm', name: 'Morning label', time: '08:00' }],
      morrow: { care: { clinicianPhone: 'tel:+15550123' }, circle: { email: 'person@example.org' } },
    };
    localStorage.setItem(MIGRATION_BACKUP_KEY, JSON.stringify({ entries: [] }));
    await enablePrivateVault('a long local passphrase', privateRoot);
    expect(isPrivateVaultEnabled()).toBe(true);
    expect(isPrivateVaultUnlocked()).toBe(true);
    expect(localStorage.getItem(MIGRATION_BACKUP_KEY)).toBeNull();
    expect(localStorage.getItem(STORAGE_PREFIX + 'private')).not.toContain('Morning label');
    expect(localStorage.getItem(STORAGE_PREFIX + 'profile')).not.toContain('tel:+15550123');
    expect(localStorage.getItem(STORAGE_PREFIX + 'medication')).not.toContain('Morning label');

    await lockPrivateVault();
    expect(isPrivateVaultUnlocked()).toBe(false);
    expect(readLegacyRoot().meds).toEqual([]);
    await expect(unlockPrivateVault('wrong passphrase')).rejects.toThrow(/did not unlock/i);
    expect(await unlockPrivateVault('a long local passphrase')).toMatchObject({
      meds: privateRoot.meds,
      care: privateRoot.morrow.care,
      circle: privateRoot.morrow.circle,
    });
    await disablePrivateVault('a long local passphrase');
    expect(isPrivateVaultEnabled()).toBe(false);
    expect(readLegacyRoot().meds).toEqual(privateRoot.meds);
  });

  it('clears app data and its migration backup on explicit reset', async () => {
    localStorage.setItem(LEGACY_KEY, '{}');
    localStorage.setItem(MIGRATION_BACKUP_KEY, '{}');
    localStorage.setItem('other-app', 'keep');
    localStorage.setItem('zarvora-profile', 'legacy');
    await clearMorrowStorage();
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(localStorage.getItem(MIGRATION_BACKUP_KEY)).toBeNull();
    expect(localStorage.getItem('other-app')).toBe('keep');
    expect(localStorage.getItem('zarvora-profile')).toBeNull();
  });
});
