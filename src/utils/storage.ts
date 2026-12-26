import localforage from 'localforage';

// Initialize localforage instances for different storage needs
const keyStore = localforage.createInstance({
  name: 'secureVault',
  storeName: 'keyStore',
});

const dataStore = localforage.createInstance({
  name: 'secureVault',
  storeName: 'dataStore',
});

const metaStore = localforage.createInstance({
  name: 'secureVault',
  storeName: 'metaStore',
});

const auditStore = localforage.createInstance({
  name: 'secureVault',
  storeName: 'auditStore',
});

// Key Storage
export async function getKey(keyId: string): Promise<string | null> {
  return keyStore.getItem<string>(keyId);
}

export async function removeKey(keyId: string): Promise<void> {
  await keyStore.removeItem(keyId);
}

export async function listKeys(): Promise<string[]> {
  const keys: string[] = [];
  await keyStore.iterate((value, key) => {
    keys.push(key);
  });
  return keys;
}

// Data Storage
export async function storeData(dataId: string, encryptedData: any): Promise<void> {
  await dataStore.setItem(dataId, encryptedData);
}

export async function getData(dataId: string): Promise<any> {
  return dataStore.getItem(dataId);
}

export async function removeData(dataId: string): Promise<void> {
  await dataStore.removeItem(dataId);
}

export async function listData(): Promise<string[]> {
  const dataIds: string[] = [];
  await dataStore.iterate((value, key) => {
    dataIds.push(key);
  });
  return dataIds;
}

// Metadata Storage
export async function storeMeta(metaId: string, metadata: any): Promise<void> {
  await metaStore.setItem(metaId, metadata);
}

export async function getMeta(metaId: string): Promise<any> {
  return metaStore.getItem(metaId);
}

export async function updateMeta(metaId: string, updates: any): Promise<void> {
  const existing = await getMeta(metaId) || {};
  await metaStore.setItem(metaId, { ...existing, ...updates });
}

// Audit Log Storage
export async function logAuditEvent(event: {
  type: string;
  timestamp: number;
  details: any;
}): Promise<void> {
  const logId = `log_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  await auditStore.setItem(logId, event);
}

export async function getAuditLogs(limit = 100, offset = 0): Promise<any[]> {
  const logs: any[] = [];
  let count = 0;
  let skipped = 0;
  
  await auditStore.iterate((value, key) => {
    if (skipped < offset) {
      skipped++;
      return;
    }
    
    if (count < limit) {
      logs.push({ id: key, ...value });
      count++;
    }
  });
  
  // Sort logs by timestamp (newest first)
  return logs.sort((a, b) => b.timestamp - a.timestamp);
}

type StoreName = 'keyStore' | 'dataStore' | 'metaStore';
const stores = { keyStore, dataStore, metaStore };

/** One write in a batch. Leave `value` out to delete the key. */
export interface Write {
  store: StoreName;
  key: string;
  value?: unknown;
}

/**
 * Apply several writes as a single transaction: all of them land, or none do.
 * With `onlyIfAbsent`, nothing is written when that key already exists, which
 * stops two tabs from replacing each other's keys. Returns whether it wrote.
 */
export async function commitAll(writes: Write[], onlyIfAbsent?: { store: StoreName; key: string }): Promise<boolean> {
  await Promise.all(Object.values(stores).map((store) => store.ready()));

  // Browsers without IndexedDB have no transactions, so write in order.
  if (keyStore.driver() !== localforage.INDEXEDDB) {
    if (onlyIfAbsent && (await stores[onlyIfAbsent.store].getItem(onlyIfAbsent.key)) !== null) return false;
    for (const { store, key, value } of writes) {
      await (value === undefined ? stores[store].removeItem(key) : stores[store].setItem(key, value));
    }
    return true;
  }

  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('secureVault');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise<boolean>((resolve, reject) => {
      let written = false;
      const tx = db.transaction(Object.keys(stores), 'readwrite');
      tx.oncomplete = () => resolve(written);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
      const write = () => {
        written = true;
        try {
          for (const { store, key, value } of writes) {
            if (value === undefined) tx.objectStore(store).delete(key);
            else tx.objectStore(store).put(value, key);
          }
        } catch (error) {
          // Without this, the writes made so far would still be saved.
          tx.abort();
          reject(error);
        }
      };
      if (!onlyIfAbsent) return write();
      const check = tx.objectStore(onlyIfAbsent.store).count(onlyIfAbsent.key);
      check.onsuccess = () => {
        if (check.result === 0) write();
      };
    });
  } finally {
    db.close();
  }
}

// Clear all data (for testing or reset)
export async function clearAllData(): Promise<void> {
  await Promise.all([
    keyStore.clear(),
    dataStore.clear(),
    metaStore.clear(),
    auditStore.clear(),
  ]);
}

// Check if the vault is initialized
export async function isVaultInitialized(): Promise<boolean> {
  const initStatus = await metaStore.getItem('vaultInitialized');
  return initStatus === true;
}
