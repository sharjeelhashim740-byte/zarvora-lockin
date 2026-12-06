import { describe, expect, it } from 'vitest';
import {
  createSalt,
  decryptVaultData,
  deriveVaultKey,
  encryptVaultData,
  VAULT_ITERATIONS,
} from '../../src/core/vault.js';

describe('optional private data vault', () => {
  it('uses the required PBKDF2 work factor and encrypts a round-trip', async () => {
    const salt = createSalt();
    const key = await deriveVaultKey('correct horse battery', salt);
    const original = { meds: [{ name: 'Reminder' }], care: { phone: 'tel:+15550000' } };
    const encrypted = await encryptVaultData(original, key);
    expect(VAULT_ITERATIONS).toBeGreaterThanOrEqual(310_000);
    expect(JSON.stringify(encrypted)).not.toContain('Reminder');
    expect(await decryptVaultData(encrypted, key)).toEqual(original);
  });

  it('rejects a wrong passcode through AES-GCM authentication', async () => {
    const salt = createSalt();
    const key = await deriveVaultKey('correct horse battery', salt);
    const wrongKey = await deriveVaultKey('not the right passphrase', salt);
    const encrypted = await encryptVaultData({ circle: { email: 'person@example.org' } }, key);
    await expect(decryptVaultData(encrypted, wrongKey)).rejects.toThrow();
  });
});
