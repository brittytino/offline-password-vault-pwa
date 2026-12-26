import { decryptData, encryptData } from './crypto';
import { legacyKey, openWithPassword, sealWithPassword, type Sealed } from './keyring';
import { commitAll, getData, listData, logAuditEvent, type Write } from './storage';

const FORMAT = 'securevault-backup';

interface BackupItem {
  id: string;
  name: string;
  type: string;
  createdAt: number;
  updatedAt: number;
  data: Record<string, unknown>;
}

const isItem = (item: unknown): item is BackupItem => {
  const it = item as BackupItem | null;
  return (
    !!it &&
    typeof it.id === 'string' &&
    typeof it.name === 'string' &&
    typeof it.type === 'string' &&
    typeof it.createdAt === 'number' &&
    typeof it.updatedAt === 'number' &&
    typeof it.data === 'object' &&
    it.data !== null
  );
};

/** Every item, encrypted with the backup password. The file needs nothing from this browser. */
export async function createBackup(vaultKey: CryptoKey, backupPassword: string): Promise<{ file: string; count: number; skipped: number }> {
  const items: BackupItem[] = [];
  let skipped = 0;
  for (const id of await listData()) {
    try {
      const { ciphertext, iv } = await getData(id);
      items.push({ ...(await decryptData(ciphertext, iv, vaultKey)), id });
    } catch {
      skipped++;
    }
  }
  const sealed = await sealWithPassword({ items }, backupPassword);
  await logAuditEvent({ type: 'EXPORT', timestamp: Date.now(), details: { success: true, count: items.length } });
  return { file: JSON.stringify({ format: FORMAT, version: 2, createdAt: Date.now(), ...sealed }), count: items.length, skipped };
}

/**
 * Add a backup's items to the open vault, re-encrypted with its own key. The
 * vault's password and key are never touched. Returns how many items were restored.
 */
export async function restoreBackup(file: string, password: string, vaultKey: CryptoKey): Promise<number> {
  let parsed;
  try {
    parsed = JSON.parse(file);
  } catch {
    throw new Error("That file isn't a SecureVault backup.");
  }

  let items: unknown[];
  if (parsed?.format === FORMAT) {
    if (parsed.version !== 2) throw new Error('This backup was made by a newer version of SecureVault.');
    const content = await openWithPassword<{ items: unknown[] }>(parsed as Sealed, password);
    if (!Array.isArray(content?.items)) throw new Error('Wrong password, or the file is damaged.');
    items = content.items;
  } else if (typeof parsed?.meta?.authSalt === 'string' && parsed.data) {
    items = await readLegacyBackup(parsed, password);
  } else {
    throw new Error("That file isn't a SecureVault backup.");
  }

  const valid = items.filter(isItem);
  const writes: Write[] = await Promise.all(
    valid.map(async ({ id, name, type, createdAt, updatedAt, data }) => ({
      store: 'dataStore' as const,
      key: id,
      value: await encryptData({ name, type, createdAt, updatedAt, data }, vaultKey),
    }))
  );
  await commitAll(writes);
  await logAuditEvent({ type: 'IMPORT', timestamp: Date.now(), details: { success: true, count: valid.length } });
  return valid.length;
}

/** Older backups hold items encrypted with the master password of the day. */
async function readLegacyBackup(
  backup: { meta: { authSalt: string }; data: Record<string, { ciphertext: string; iv: string }> },
  masterPassword: string
): Promise<unknown[]> {
  const key = await legacyKey(masterPassword, backup.meta.authSalt);
  const entries = Object.entries(backup.data);
  const items: unknown[] = [];
  for (const [id, item] of entries) {
    try {
      items.push({ ...(await decryptData(item.ciphertext, item.iv, key)), id });
    } catch {
      // Not readable with this password. The restored count shows what was.
    }
  }
  if (entries.length && !items.length) {
    throw new Error('Wrong password. This older backup opens with the master password you had when you made it.');
  }
  return items;
}
