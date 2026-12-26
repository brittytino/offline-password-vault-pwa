/**
 * How a password protects a key.
 *
 * The vault has one random key that encrypts every item. It is never stored as
 * is: only a copy encrypted ("wrapped") with a key derived from the master
 * password is. A wrong password fails to unwrap it, so there is nothing else to
 * store or compare. Backup files use the same construction.
 *
 * A second copy, `recovery`, is wrapped the same way with the recovery phrase.
 * It opens the same key, so a forgotten password can be replaced without
 * touching a single item. The phrase itself is never stored.
 */
import {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  decryptData,
  deriveKeyFromPassword,
  encryptData,
  exportKey,
  generateSalt,
  importKey,
} from './crypto';
import { commitAll, getData, getKey, getMeta, listData, storeMeta, type Write } from './storage';

/** OWASP's recommended minimum for PBKDF2 with SHA-256. */
const ITERATIONS = 600_000;
/** Used by vaults and backups made before wrapped keys. */
const LEGACY_ITERATIONS = 100_000;

export interface Sealed {
  salt: string;
  iterations: number;
  iv: string;
  ciphertext: string;
}

interface Encrypted {
  ciphertext: string;
  iv: string;
}

/** Encrypt anything with a password. */
export async function sealWithPassword(value: unknown, password: string): Promise<Sealed> {
  const salt = generateSalt();
  const key = await deriveKeyFromPassword(password, salt, ITERATIONS);
  return { salt: arrayBufferToBase64(salt), iterations: ITERATIONS, ...(await encryptData(value, key)) };
}

/** Undo `sealWithPassword`. Null means a wrong password or altered data. */
export async function openWithPassword<T>(sealed: Sealed, password: string): Promise<T | null> {
  const { salt, iterations } = sealed;
  // Backup files are outside input: refuse counts that are weak or would hang the page.
  if (!Number.isInteger(iterations) || iterations < LEGACY_ITERATIONS || iterations > 10_000_000) return null;
  try {
    const key = await deriveKeyFromPassword(password, new Uint8Array(base64ToArrayBuffer(salt)), iterations);
    return await tryDecrypt<T>(sealed, [key]);
  } catch {
    return null;
  }
}

async function tryDecrypt<T>(item: Encrypted, keys: CryptoKey[]): Promise<T | null> {
  for (const key of keys) {
    try {
      return (await decryptData(item.ciphertext, item.iv, key)) as T;
    } catch {
      // Try the next key.
    }
  }
  return null;
}

/** The working copy: usable for this session, but scripts can't read it back out. */
export async function loadVaultKey(rawBase64: string): Promise<CryptoKey> {
  return window.crypto.subtle.importKey('raw', base64ToArrayBuffer(rawBase64), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export const newRawKey = () => arrayBufferToBase64(window.crypto.getRandomValues(new Uint8Array(32)));

/** Create the key for a new vault. False if this browser already has a vault. */
export async function createKeyring(password: string, phrase: string): Promise<boolean> {
  if ((await getMeta('authSalt')) !== null) return false;
  const raw = newRawKey();
  const [keyring, recovery] = await Promise.all([sealWithPassword(raw, password), sealWithPassword(raw, phrase)]);
  return commitAll(
    [
      { store: 'metaStore', key: 'keyring', value: keyring },
      { store: 'metaStore', key: 'recovery', value: recovery },
      { store: 'metaStore', key: 'vaultInitialized', value: true },
    ],
    { store: 'metaStore', key: 'keyring' }
  );
}

/** Get the vault key, upgrading an older vault on the way. Null for a wrong password. */
export async function unlockKeyring(password: string): Promise<{ key: CryptoKey; upgraded: boolean } | null> {
  const upgraded = (await getMeta('keyring')) === null && (await upgradeLegacyVault(password));
  const keyring: Sealed | null = await getMeta('keyring');
  if (!keyring) return null;
  const raw = await openWithPassword<string>(keyring, password);
  return raw ? { key: await loadVaultKey(raw), upgraded } : null;
}

/** The vault key itself, for locking another copy of it. Null for a wrong password. */
export async function unwrapVaultKey(password: string): Promise<string | null> {
  const keyring: Sealed | null = await getMeta('keyring');
  return keyring && openWithPassword<string>(keyring, password);
}

/** Whether a forgotten password can be reset. Older vaults have no phrase until one is made in Settings. */
export async function hasRecoveryPhrase(): Promise<boolean> {
  return (await getMeta('recovery')) !== null;
}

/** Set a new master password using the recovery phrase. Null if the phrase is wrong. */
export async function recoverKeyring(phrase: string, newPassword: string): Promise<CryptoKey | null> {
  const recovery: Sealed | null = await getMeta('recovery');
  const raw = recovery && (await openWithPassword<string>(recovery, phrase));
  if (!raw) return null;
  await storeMeta('keyring', await sealWithPassword(raw, newPassword));
  return loadVaultKey(raw);
}

/** Give the vault a new recovery phrase. The previous one stops working. */
export async function setRecoveryPhrase(password: string, phrase: string): Promise<boolean> {
  const raw = await unwrapVaultKey(password);
  if (!raw) return false;
  await storeMeta('recovery', await sealWithPassword(raw, phrase));
  return true;
}

/** The key an older vault or backup derived straight from the master password. */
export async function legacyKey(password: string, saltHex: string): Promise<CryptoKey> {
  const salt = new Uint8Array((saltHex.match(/.{1,2}/g) ?? []).map((byte) => parseInt(byte, 16)));
  return deriveKeyFromPassword(password, salt, LEGACY_ITERATIONS);
}

/**
 * Older vaults kept their key readable in storage. Move to a fresh random key,
 * re-encrypt every item with it, and delete the readable one, all in a single
 * transaction so an interruption leaves the old vault intact.
 */
async function upgradeLegacyVault(password: string): Promise<boolean> {
  const saltHex: string | null = await getMeta('authSalt');
  if (!saltHex) return false;
  const derived = await legacyKey(password, saltHex);
  const stored = await getKey('masterKey');
  const items = await Promise.all((await listData()).map(async (id) => ({ id, item: (await getData(id)) as Encrypted })));

  let correct = stored !== null && (await exportKey(derived)) === stored;
  // Restoring a backup used to overwrite the salt and lock people out. If the
  // derived key opens an item, the password is right and the vault can be saved.
  for (const { item } of correct ? [] : items) {
    if ((await tryDecrypt(item, [derived])) !== null) {
      correct = true;
      break;
    }
  }
  if (!correct) return false;

  const oldKeys = stored ? [derived, await importKey(stored)] : [derived];
  const raw = newRawKey();
  const key = await loadVaultKey(raw);
  const writes: Write[] = [];
  for (const { id, item } of items) {
    const value = await tryDecrypt(item, oldKeys);
    // Anything neither key opens was already unreadable. Leave it untouched.
    if (value !== null) writes.push({ store: 'dataStore', key: id, value: await encryptData(value, key) });
  }
  writes.push(
    { store: 'metaStore', key: 'keyring', value: await sealWithPassword(raw, password) },
    { store: 'metaStore', key: 'authSalt' },
    { store: 'keyStore', key: 'masterKey' }
  );
  return commitAll(writes, { store: 'metaStore', key: 'keyring' });
}
