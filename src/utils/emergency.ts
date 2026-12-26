/**
 * Emergency contacts. Each one gets twelve words of their own, which work in
 * two places without any server:
 *
 * - on this device, `access` holds the vault key locked with their words
 * - anywhere else, an emergency file holds the items, locked with a separate
 *   file key. It never contains the vault key, so a contact who is removed
 *   can't use an old file to get into this vault.
 *
 * Names and email addresses are encrypted with the vault key.
 */
import { decryptData, encryptData, importKey } from './crypto';
import { newRawKey, loadVaultKey, openWithPassword, sealWithPassword, unwrapVaultKey, type Sealed } from './keyring';
import { readItems } from './backup';
import { getMeta, logAuditEvent, storeMeta } from './storage';

interface Details {
  name: string;
  email: string;
  fileKey: string;
}

interface StoredContact {
  id: string;
  addedAt: number;
  access: Sealed;
  fileAccess: Sealed;
  details: { ciphertext: string; iv: string };
  fileSavedAt?: number;
  lastUsedAt?: number;
}

export interface EmergencyContact {
  id: string;
  name: string;
  email: string;
  addedAt: number;
  fileSavedAt?: number;
  lastUsedAt?: number;
}

const STORE_KEY = 'emergencyContacts';
const load = async (): Promise<StoredContact[]> => (await getMeta(STORE_KEY)) ?? [];
const patch = async (id: string, changes: Partial<StoredContact>) =>
  storeMeta(STORE_KEY, (await load()).map((contact) => (contact.id === id ? { ...contact, ...changes } : contact)));

export async function hasEmergencyContacts(): Promise<boolean> {
  return (await load()).length > 0;
}

export async function listContacts(vaultKey: CryptoKey): Promise<EmergencyContact[]> {
  return Promise.all(
    (await load()).map(async ({ id, addedAt, fileSavedAt, lastUsedAt, details }) => {
      const { name, email }: Details = await decryptData(details.ciphertext, details.iv, vaultKey);
      return { id, name, email, addedAt, fileSavedAt, lastUsedAt };
    })
  );
}

/** Needs the master password, because the vault key can't be read back from memory. */
export async function addContact(name: string, email: string, phrase: string, masterPassword: string): Promise<boolean> {
  const raw = await unwrapVaultKey(masterPassword);
  if (!raw) return false;
  const fileKey = newRawKey();
  const [access, fileAccess, details] = await Promise.all([
    sealWithPassword(raw, phrase),
    sealWithPassword(fileKey, phrase),
    encryptData({ name, email, fileKey } satisfies Details, await loadVaultKey(raw)),
  ]);
  const id = `contact_${window.crypto.randomUUID()}`;
  await storeMeta(STORE_KEY, [...(await load()), { id, addedAt: Date.now(), access, fileAccess, details }]);
  await logAuditEvent({ type: 'EMERGENCY_CONTACT_ADD', timestamp: Date.now(), details: { success: true } });
  return true;
}

export async function removeContact(id: string): Promise<void> {
  await storeMeta(STORE_KEY, (await load()).filter((contact) => contact.id !== id));
  await logAuditEvent({ type: 'EMERGENCY_CONTACT_REMOVE', timestamp: Date.now(), details: { success: true } });
}

/** Open the vault on this device with a contact's words. Null if they match no contact. */
export async function openWithContactPhrase(phrase: string): Promise<CryptoKey | null> {
  for (const contact of await load()) {
    const raw = await openWithPassword<string>(contact.access, phrase);
    if (!raw) continue;
    await patch(contact.id, { lastUsedAt: Date.now() });
    return loadVaultKey(raw);
  }
  return null;
}

/** Everything in the vault right now, for the contact to open on their own device. */
export async function createEmergencyFile(id: string, vaultKey: CryptoKey): Promise<{ file: string; count: number; skipped: number }> {
  const contact = (await load()).find((entry) => entry.id === id);
  if (!contact) throw new Error('Contact not found');
  const { fileKey }: Details = await decryptData(contact.details.ciphertext, contact.details.iv, vaultKey);
  const { items, skipped } = await readItems(vaultKey);
  const content = await encryptData({ items }, await importKey(fileKey));
  await patch(id, { fileSavedAt: Date.now() });
  await logAuditEvent({ type: 'EMERGENCY_FILE', timestamp: Date.now(), details: { success: true, count: items.length } });
  return {
    file: JSON.stringify({ format: 'securevault-emergency', version: 1, createdAt: Date.now(), key: contact.fileAccess, content }),
    count: items.length,
    skipped,
  };
}
