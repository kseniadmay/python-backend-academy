import { logRuntimeWarning } from './safe_runtime.js';

export const IDE_DRAFTS_META_KEY = 'practice-ide-drafts-meta';

/** @returns {Record<string, number>} */
function readIdeDraftsMeta() {
  try {
    const raw = localStorage.getItem(IDE_DRAFTS_META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_e) {
    return {};
  }
}

/** @param {number | string} taskId */
export function touchIdeDraftTimestamp(taskId) {
  try {
    const meta = readIdeDraftsMeta();
    meta[String(taskId)] = Date.now();
    localStorage.setItem(IDE_DRAFTS_META_KEY, JSON.stringify(meta));
  } catch (err) {
    logRuntimeWarning('core/persistence_idb', err);
  }
}

/**
 * Возвращает ключи самых старых черновиков (LRU) по сохранённым меткам времени.
 * Ключи без метки считаются самыми старыми (ts = 0).
 * @param {string[]} keys
 * @param {number} count
 * @returns {string[]}
 */
export function pickOldestIdeDraftKeys(keys, count) {
  const meta = readIdeDraftsMeta();
  const sorted = keys.slice().sort((a, b) => (Number(meta[a]) || 0) - (Number(meta[b]) || 0));
  return sorted.slice(0, Math.max(0, Math.min(count, sorted.length)));
}

/** @param {string[]} removedKeys */
export function dropIdeDraftTimestamps(removedKeys) {
  if (!removedKeys.length) return;
  try {
    const meta = readIdeDraftsMeta();
    let changed = false;
    for (const k of removedKeys) {
      if (Object.prototype.hasOwnProperty.call(meta, k)) {
        delete meta[k];
        changed = true;
      }
    }
    if (changed) localStorage.setItem(IDE_DRAFTS_META_KEY, JSON.stringify(meta));
  } catch (err) {
    logRuntimeWarning('core/persistence_idb', err);
  }
}

/** @returns {IDBOpenDBRequest | null} */
export function openAcademyProgressDB() {
  if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') return null;
  const req = indexedDB.open('AcademyProgressDB', 1);
  req.onupgradeneeded = () => {
    try {
      if (!req.result.objectStoreNames.contains('snapshots')) req.result.createObjectStore('snapshots');
    } catch (err) {
      logRuntimeWarning('core/persistence_idb', err);
    }
  };
  req.onerror = () => logRuntimeWarning('core/persistence_idb', req.error || new Error('indexedDB open error'));
  req.onblocked = () => logRuntimeWarning('core/persistence_idb', new Error('indexedDB blocked'));
  return req;
}

export function clearIndexedDBProgressAsync() {
  try {
    const req = openAcademyProgressDB();
    if (!req) return;
    req.onsuccess = function () {
      try {
        const db = req.result;
        if (db.objectStoreNames.contains('snapshots')) {
          const tx = db.transaction('snapshots', 'readwrite');
          tx.objectStore('snapshots').clear();
          tx.oncomplete = tx.onerror = tx.onabort = () => db.close();
        } else db.close();
      } catch (err) {
        logRuntimeWarning('core/persistence_idb', err);
      }
    };
  } catch (e) {
    logRuntimeWarning('core/persistence_idb', e);
  }
}
