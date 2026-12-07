import { StarStorage } from './githubStars';

const DATABASE = 'leetcode-5-visualizer';
const STORE = 'cache';
const KEY = 'github-stars';
const LEGACY_KEY = 'leetcode-5-stars';

export function createStarStorage(): StarStorage {
  let fallbackValue: string | null = null;
  const openDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return {
    getItem: async key => {
      if (key !== LEGACY_KEY) return null;
      try { fallbackValue = localStorage.getItem(key) ?? fallbackValue; } catch { /* storage can be disabled */ }
      if (!('indexedDB' in window)) return fallbackValue;
      try {
        const db = await openDatabase();
        const stored = await new Promise<string | undefined>((resolve, reject) => {
          const request = db.transaction(STORE).objectStore(STORE).get(KEY);
          request.onsuccess = () => resolve(request.result as string | undefined);
          request.onerror = () => reject(request.error);
        });
        db.close();
        return stored ?? fallbackValue;
      } catch { return fallbackValue; }
    },
    setItem: async (key, value) => {
      if (key !== LEGACY_KEY) return;
      fallbackValue = value;
      try { localStorage.setItem(key, value); } catch { /* optional fallback */ }
      if (!('indexedDB' in window)) return;
      try {
        const db = await openDatabase();
        await new Promise<void>((resolve, reject) => {
          const transaction = db.transaction(STORE, 'readwrite');
          transaction.objectStore(STORE).put(value, KEY);
          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(transaction.error);
        });
        db.close();
      } catch { /* API response remains successful */ }
    },
  };
}
