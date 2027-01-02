import {
  emitApplyProgressSyncUiUpdate,
  emitScheduleProgressSync,
  getTechInterviewStateSnapshot,
  mergeIncomingTechInterviewState,
  runBeforeSaveHooks,
} from './app_bus.js';
import {
  ACADEMY_SCHEMA_VERSION,
  IDE_DRAFTS_KEY,
  IDE_STATUS_KEYS,
  LEGACY_ACADEMY_KEYS,
  STORE_KEY,
  WIN_NAME_PREFIX,
} from './constants.js';
import { dateIsoKeyFromDate } from './date_utils.js';
import {
  clearIndexedDBProgressAsync,
  dropIdeDraftTimestamps,
  openAcademyProgressDB,
  pickOldestIdeDraftKeys,
  touchIdeDraftTimestamp,
} from './persistence_idb.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from './py_runtime.js';
import { runtimeCache } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import {
  canonicalProgressSignature,
  mergeIdeDraftMaps,
  mergeIdeStatusMaps,
  mergeProgressStates,
  safeParseJsonObj,
} from './state_merge.js';
import { ensureExtendedState, sanitizeAcademyState } from './state_sanitize.js';
import { appStore, state, syncViewStoresFromState } from './store.js';

/** @param {string} key @param {string} val */
function _safeSetItem(key, val) {
  try {
    localStorage.setItem(key, val);
    return true;
  } catch (err) {
    logRuntimeWarning('core/persistence', err);
    return false;
  }
}

/** @param {Record<string, string>} map */
function _persistIdeStatusPair(map) {
  const ser = JSON.stringify(map);
  _safeSetItem('practice-ide-status', ser);
  _safeSetItem('practice-ide-status-backup', ser);
  _ideSolvedCache = { r1: null, r2: null, wn: null, ct: null, out: map };
}

/** @param {{ download?: boolean, silent?: boolean }} [options] */
export function performFullProgressSave(options) {
  const opts = options || {};
  runBeforeSaveHooks();
  ensureExtendedState();
  sanitizeAcademyState(state);
  saveState(state);
  if (opts.download) {
    try {
      const schemaVer = ACADEMY_SCHEMA_VERSION !== undefined ? ACADEMY_SCHEMA_VERSION : 3;
      const exportObj = {
        schemaVersion: schemaVer,
        exportedAt: new Date().toISOString(),
        academyState: state,
        ideStatus: getIdeSolvedMap(),
        ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {},
        techInterviewState: getTechInterviewStateSnapshot(),
      };
      const jsonStr = JSON.stringify(exportObj, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const datePart = dateIsoKeyFromDate(new Date());
      a.download = 'python_backend_academy_backup_' + datePart + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1500);
    } catch (err) {
      console.warn('Backup download failed:', err);
    }
  }
  return true;
}

let _wnCacheRaw = '';

/** @type {import('../types.d.ts').WindowNameBackupPayload | null} */
let _wnCacheVal = null;

/** @type {{ r1: string | null, r2: string | null, wn: string | null, ct: string | null, out: Record<string, string> | null }} */
let _ideSolvedCache = { r1: null, r2: null, wn: null, ct: null, out: null };

/** @param {string | null | undefined} raw @returns {Record<string, string> | null} */
const parseStringMap = (raw) => /** @type {Record<string, string> | null} */ (safeParseJsonObj(raw));

/** @returns {import('../types.d.ts').WindowNameBackupPayload | null} */
function readWindowNameBackup() {
  try {
    const wn = String(window.name || '');
    if (wn.indexOf(WIN_NAME_PREFIX) !== 0) return null;
    if (wn === _wnCacheRaw) return _wnCacheVal;
    const parsed = /** @type {import('../types.d.ts').WindowNameBackupPayload | null} */ (
      safeParseJsonObj(wn.slice(WIN_NAME_PREFIX.length))
    );
    _wnCacheRaw = wn;
    _wnCacheVal = parsed;
    return parsed;
  } catch (e) {
    logRuntimeWarning('core/persistence', e);
  }
  return null;
}

export function resetPersistenceCaches() {
  _wnCacheRaw = '';
  _wnCacheVal = null;
  _ideSolvedCache = { r1: null, r2: null, wn: null, ct: null, out: null };
}

export { clearIndexedDBProgressAsync };

/** @param {import('../types.d.ts').AcademyState | null | undefined} [academySt] @param {Record<string, string> | null | undefined} [ideStatusMap] @param {Record<string, string> | null | undefined} [ideDraftsMap] @param {import('../types.d.ts').TechInterviewState | Record<string, unknown> | null | undefined} [techState] */
export function writeWindowNameBackup(academySt, ideStatusMap, ideDraftsMap, techState) {
  try {
    const prevWn = readWindowNameBackup() || {};
    const curDrafts = ideDraftsMap || parseStringMap(localStorage.getItem(IDE_DRAFTS_KEY)) || prevWn.ideDrafts || {};
    const curTech = techState || getTechInterviewStateSnapshot() || prevWn.techInterviewState || null;
    let resolvedIdeStatus = ideStatusMap;
    if (!resolvedIdeStatus) {
      if (_ideSolvedCache?.out) {
        resolvedIdeStatus = _ideSolvedCache.out;
      } else {
        resolvedIdeStatus = {};
        IDE_STATUS_KEYS.forEach((k) => {
          const parsed = parseStringMap(localStorage.getItem(k));
          if (parsed) resolvedIdeStatus = mergeIdeStatusMaps(resolvedIdeStatus, parsed);
        });
        if (prevWn.ideStatus) resolvedIdeStatus = mergeIdeStatusMaps(resolvedIdeStatus, prevWn.ideStatus);
        if (state && Array.isArray(state.completedTasks)) {
          state.completedTasks.forEach((tid) => {
            if (tid !== null && tid !== undefined && resolvedIdeStatus) resolvedIdeStatus[tid] = 'mastered';
          });
        }
      }
    }
    /** @type {import('../types.d.ts').WindowNameBackupPayload} */
    const payload = {
      academyState: academySt || prevWn.academyState || state,
      ideStatus: resolvedIdeStatus,
      ideDrafts: curDrafts,
      techInterviewState: curTech,
    };
    const nextWn = WIN_NAME_PREFIX + JSON.stringify(payload);
    window.name = nextWn;
    _wnCacheRaw = nextWn;
    _wnCacheVal = payload;
  } catch (e) {
    logRuntimeWarning('core/persistence', e);
  }
}

/** @param {import('../types.d.ts').AcademyState | null | undefined} [academySt] @param {Record<string, string> | null | undefined} [ideStatusMap] @param {Record<string, string> | null | undefined} [ideDraftsMap] @param {import('../types.d.ts').TechInterviewState | Record<string, unknown> | null | undefined} [techState] */
export function syncToIndexedDBAsync(academySt, ideStatusMap, ideDraftsMap, techState) {
  try {
    const req = openAcademyProgressDB();
    if (!req) return;
    const curDrafts = ideDraftsMap || safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};
    const curTech = techState || getTechInterviewStateSnapshot() || null;
    req.onsuccess = function () {
      try {
        const db = req.result;
        const tx = db.transaction('snapshots', 'readwrite');
        tx.objectStore('snapshots').put(
          {
            academyState: academySt,
            ideStatus: ideStatusMap || getIdeSolvedMap(),
            ideDrafts: curDrafts,
            techInterviewState: curTech,
            savedAt: Date.now(),
          },
          'latest'
        );
        tx.oncomplete = tx.onerror = tx.onabort = () => db.close();
      } catch (err) {
        logRuntimeWarning('core/persistence', err);
      }
    };
  } catch (e) {
    logRuntimeWarning('core/persistence', e);
  }
}

function restoreFromIndexedDBIfNeeded() {
  try {
    const req = openAcademyProgressDB();
    if (!req) return;
    req.onsuccess = function () {
      try {
        const db = req.result;
        if (!db.objectStoreNames.contains('snapshots')) {
          db.close();
          return;
        }
        const tx = db.transaction('snapshots', 'readonly');
        const getReq = tx.objectStore('snapshots').get('latest');
        tx.oncomplete = tx.onerror = tx.onabort = () => db.close();
        getReq.onsuccess = function () {
          try {
            const snap = getReq.result;
            if (!snap || typeof snap !== 'object') return;
            const localEpoch = Math.max(Number(state.resetEpoch) || 0, Number(state.restoreEpoch) || 0);
            const snapEpoch = Math.max(
              Number(snap.academyState?.resetEpoch) || 0,
              Number(snap.academyState?.restoreEpoch) || 0
            );
            if (localEpoch > snapEpoch) return;
            const replaceAll = snapEpoch > localEpoch;
            let changed = false;
            if (snap.academyState && typeof snap.academyState === 'object') {
              const beforeSig = canonicalProgressSignature(state);
              appStore.setState(
                replaceAll
                  ? ensureExtendedState(sanitizeAcademyState({ ...snap.academyState }))
                  : mergeProgressStates(state, snap.academyState)
              );
              if (replaceAll || canonicalProgressSignature(state) !== beforeSig) changed = true;
            }
            if (snap.ideStatus && typeof snap.ideStatus === 'object') {
              const curIde = getIdeSolvedMap();
              const mergedIde = mergeIdeStatusMaps(replaceAll ? {} : curIde, snap.ideStatus);
              if (replaceAll || canonicalProgressSignature(mergedIde) !== canonicalProgressSignature(curIde)) {
                _persistIdeStatusPair(mergedIde);
                changed = true;
              }
            }
            if (snap.ideDrafts && typeof snap.ideDrafts === 'object') {
              const curDr = parseStringMap(localStorage.getItem(IDE_DRAFTS_KEY)) || {};
              const mergedDr = mergeIdeDraftMaps(replaceAll ? {} : curDr, snap.ideDrafts);
              if (replaceAll || canonicalProgressSignature(mergedDr) !== canonicalProgressSignature(curDr)) {
                _safeSetItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr));
                changed = true;
              }
            }
            if (
              snap.techInterviewState &&
              typeof snap.techInterviewState === 'object' &&
              mergeIncomingTechInterviewState(snap.techInterviewState, { replace: replaceAll })
            ) {
              changed = true;
            }
            if (changed) {
              syncViewStoresFromState(state);
              localSaveState(state);
              emitApplyProgressSyncUiUpdate();
            }
          } catch (err) {
            logRuntimeWarning('core/persistence', err);
          }
        };
      } catch (err) {
        logRuntimeWarning('core/persistence', err);
      }
    };
  } catch (e) {
    logRuntimeWarning('core/persistence', e);
  }
}

// Hydrate & merge across all legacy/current localStorage keys and window.name so updates never lose data

export function hydrateAndMergeAllProgressSources() {
  ensureExtendedState();
  let combined = ensureExtendedState(Object.assign({}, state));
  LEGACY_ACADEMY_KEYS.forEach((k) => {
    try {
      const parsed = safeParseJsonObj(localStorage.getItem(k));
      if (parsed) {
        const candidate = parsed.academyState && typeof parsed.academyState === 'object' ? parsed.academyState : parsed;
        combined = mergeProgressStates(combined, candidate);
      }
    } catch (e) {
      logRuntimeWarning('core/persistence', e);
    }
  });
  const wnSnap = readWindowNameBackup();
  if (wnSnap?.academyState) {
    combined = mergeProgressStates(combined, wnSnap.academyState);
  }
  appStore.setState(combined);
  ensureExtendedState();
  sanitizeAcademyState(state);
  syncViewStoresFromState(state);
  // Also merge IDE status keys + window.name ideStatus + legacy state.completedTasks
  /** @type {Record<string, string>} */
  let combinedIde = {};
  IDE_STATUS_KEYS.forEach((k) => {
    try {
      const parsed = parseStringMap(localStorage.getItem(k));
      if (parsed) combinedIde = mergeIdeStatusMaps(combinedIde, parsed);
    } catch (e) {
      logRuntimeWarning('core/persistence', e);
    }
  });
  if (wnSnap?.ideStatus) {
    combinedIde = mergeIdeStatusMaps(combinedIde, wnSnap.ideStatus);
  }
  if (Array.isArray(state.completedTasks) && state.completedTasks.length > 0) {
    /** @type {Record<string, string>} */
    const legacyTaskMap = {};
    state.completedTasks.forEach((tid) => {
      if (tid !== null && tid !== undefined) legacyTaskMap[tid] = 'mastered';
    });
    combinedIde = mergeIdeStatusMaps(combinedIde, legacyTaskMap);
  }
  if (Object.keys(combinedIde).length > 0) {
    try {
      _persistIdeStatusPair(combinedIde);
    } catch (e) {
      logRuntimeWarning('core/persistence', e);
    }
  }
  // Also merge IDE drafts and techInterviewState from window.name if present
  if (wnSnap?.ideDrafts && typeof wnSnap.ideDrafts === 'object') {
    try {
      const curDr = parseStringMap(localStorage.getItem(IDE_DRAFTS_KEY)) || {};
      const mergedDr = mergeIdeDraftMaps(curDr, wnSnap.ideDrafts);
      if (Object.keys(mergedDr).length > 0) {
        localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr));
      }
    } catch (e) {
      logRuntimeWarning('core/persistence', e);
    }
  }
  if (wnSnap?.techInterviewState && typeof wnSnap.techInterviewState === 'object') {
    try {
      mergeIncomingTechInterviewState(/** @type {Record<string, unknown>} */ (wnSnap.techInterviewState));
    } catch (e) {
      logRuntimeWarning('core/persistence', e);
    }
  }
}

function evictOlderIdeDrafts() {
  try {
    const dr = parseStringMap(localStorage.getItem(IDE_DRAFTS_KEY)) || {};
    const keys = Object.keys(dr);
    if (keys.length > 0) {
      const dropKeys = pickOldestIdeDraftKeys(keys, Math.max(1, Math.ceil(keys.length / 2)));
      dropKeys.forEach((k) => {
        delete dr[k];
      });
      localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));
      dropIdeDraftTimestamps(dropKeys);
    }
  } catch (e) {
    logRuntimeWarning('core/persistence', e);
  }
}

/** @param {import('../types.d.ts').AcademyState | null | undefined} [s] @param {boolean} [forceBackup] */
function _performSaveStateNow(s, forceBackup) {
  let target = ensureExtendedState(s || runtimeCache.saveStatePendingTarget || state);
  if (!runtimeCache.isResettingProgress) {
    try {
      const existingRaw = /** @type {Partial<import('../types.d.ts').AcademyState> | null} */ (
        safeParseJsonObj(localStorage.getItem(STORE_KEY))
      );
      if (existingRaw && typeof existingRaw === 'object') {
        const targetEpoch = Math.max(Number(target.resetEpoch) || 0, Number(target.restoreEpoch) || 0);
        const existingEpoch = Math.max(Number(existingRaw.resetEpoch) || 0, Number(existingRaw.restoreEpoch) || 0);
        const existingNewerOrSameEpoch =
          existingEpoch > targetEpoch ||
          (existingEpoch === targetEpoch && (Number(existingRaw.updatedAt) || 0) >= (Number(target.updatedAt) || 0));
        const hasHigherProgress =
          existingNewerOrSameEpoch &&
          ((existingRaw.xp || 0) > (target.xp || 0) ||
            (existingRaw.completedLessons || []).length > (target.completedLessons || []).length ||
            (existingRaw.readNotes || []).length > (target.readNotes || []).length ||
            (existingRaw.reviewedDecks || []).length > (target.reviewedDecks || []).length);
        if (hasHigherProgress) {
          target = mergeProgressStates(existingRaw, target);
          if (target !== state) Object.assign(state, target);
        }
      }
    } catch (ignore) {
      logRuntimeWarning('core/persistence', ignore);
    }
  }
  target.schemaVersion = ACADEMY_SCHEMA_VERSION;
  target.updatedAt = Date.now();
  const serialized = JSON.stringify(target);
  try {
    localStorage.setItem(STORE_KEY, serialized);
  } catch (_e) {
    try {
      evictOlderIdeDrafts();
      localStorage.setItem(STORE_KEY, JSON.stringify(target));
    } catch (e2) {
      logRuntimeWarning('core/persistence', e2);
    }
  }
  const now = Date.now();
  if (forceBackup || now - (runtimeCache.lastBackupMirrorAt || 0) >= 15000) {
    runtimeCache.lastBackupMirrorAt = now;
    _safeSetItem('py_backend_academy_v1', serialized);
    _safeSetItem('py-backend-academy-v2', serialized);
    _safeSetItem('academy_state_backup_v1', serialized);
    writeWindowNameBackup(target);
    syncToIndexedDBAsync(target);
  }
  runtimeCache.saveStatePendingTarget = null;
}

/** @param {import('../types.d.ts').AcademyState | null | undefined} [s] */
export function localSaveState(s) {
  runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
  runtimeCache.saveStatePendingTarget = s || state;
  if (runtimeCache.saveStateTimer) clearTimeout(runtimeCache.saveStateTimer);
  runtimeCache.saveStateTimer = setTimeout(function () {
    runtimeCache.saveStateTimer = null;
    _performSaveStateNow(runtimeCache.saveStatePendingTarget || state, false);
  }, 180);
}

// Sync with standalone IDE trainer localStorage ('practice-ide-status' and 'practice-ide-drafts')

export function getIdeSolvedMap() {
  try {
    const r1 = localStorage.getItem('practice-ide-status') || '';
    const r2 = localStorage.getItem('practice-ide-status-backup') || '';
    const wn = String(window.name || '');
    const ct =
      state && Array.isArray(state.completedTasks) && state.completedTasks.length ? state.completedTasks.join(',') : '';
    if (
      _ideSolvedCache.out !== null &&
      _ideSolvedCache.r1 === r1 &&
      _ideSolvedCache.r2 === r2 &&
      _ideSolvedCache.wn === wn &&
      _ideSolvedCache.ct === ct
    ) {
      return _ideSolvedCache.out;
    }
    /** @type {Record<string, string>} */
    let merged = {};
    [r1, r2].forEach((raw) => {
      const parsed = parseStringMap(raw);
      if (parsed) merged = mergeIdeStatusMaps(merged, parsed);
    });
    const wnSnap = readWindowNameBackup();
    if (wnSnap?.ideStatus) merged = mergeIdeStatusMaps(merged, wnSnap.ideStatus);
    if (state && Array.isArray(state.completedTasks)) {
      state.completedTasks.forEach((tid) => {
        if (tid !== null && tid !== undefined) merged[tid] = 'mastered';
      });
    }
    /** @type {Record<string, string>} */
    const out = {};
    Object.keys(merged).forEach((k) => {
      out[k] = merged[k] === 'mastered' || merged[k] === 'solved' ? 'solved' : merged[k];
    });
    _ideSolvedCache = { r1, r2, wn, ct, out };
    return out;
  } catch (_e) {
    return {};
  }
}

/** @param {Record<string, string> | null | undefined} [solvedMap] */
export function countSolvedIdeTasks(solvedMap) {
  const sm = solvedMap || getIdeSolvedMap();
  return IDE_TASKS.filter((t) => sm[t.id] === 'solved').length;
}

/**
 * @param {number | string} taskId
 * @param {string} [fallback]
 * @returns {string}
 */
export function getIdeDraft(taskId, fallback) {
  const safeFallback = fallback ?? '';
  try {
    const dr = parseStringMap(localStorage.getItem(IDE_DRAFTS_KEY)) || {};
    let draft = dr[taskId] !== undefined ? dr[taskId] : undefined;
    if (draft === undefined) {
      const wn = readWindowNameBackup();
      if (wn && wn.ideDrafts && wn.ideDrafts[taskId] !== undefined) draft = wn.ideDrafts[taskId];
    }
    if (typeof draft === 'string') {
      // Автоисцеление битой кодировки (mojibake U+FFFD) из устаревших черновиков localStorage
      if (draft.includes('\uFFFD')) {
        const saneLines = draft.split('\n').filter((l) => !l.includes('\uFFFD'));
        const saneCode = saneLines.join('\n').trim();
        if (!saneCode) return safeFallback;
        draft = saneCode;
      }
      const isLegacyStub =
        draft.includes('# TODO') ||
        draft.includes('# Заполните значения целевых переменных') ||
        draft.includes('# Задача #');
      const nonCommentLines = draft
        .split('\n')
        .filter((/** @type {string} */ l) => l.trim() && !l.trim().startsWith('#'));
      const isOnlyStubValues =
        nonCommentLines.length === 0 ||
        nonCommentLines.every(
          (/** @type {string} */ l) =>
            l.includes('= None') || l.trim() === 'pass' || l.startsWith('import ') || l.startsWith('from ')
        );
      if (isLegacyStub && isOnlyStubValues) {
        return safeFallback;
      }
      let cleaned = draft
        .replace(/^#\s*Задача\s*#\d+:.*$/gm, '')
        .replace(/^#\s*Заполните значения.*$/gm, '')
        .replace(/^#\s*Напишите ваше решение.*$/gm, '')
        .replace(/^#\s*TODO:.*$/gm, '')
        .replace(/\s*#\s*TODO\b/g, '');
      cleaned = cleaned.replace(/^\n+/, '');
      return cleaned;
    }
    return safeFallback;
  } catch (_e) {
    return safeFallback;
  }
}

/** @param {import('../types.d.ts').AcademyState | null | undefined} [s] */
export function saveState(s) {
  localSaveState(s);
  emitScheduleProgressSync();
}

/** @param {number | string | null | undefined} taskId @param {string} codeStr */
function localSaveIdeDraft(taskId, codeStr) {
  if (taskId === undefined || taskId === null || typeof codeStr !== 'string') return;
  /** @type {Record<string, string>} */
  let dr = {};
  try {
    dr = parseStringMap(localStorage.getItem(IDE_DRAFTS_KEY)) || {};
    dr[taskId] = codeStr;
    localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));
    touchIdeDraftTimestamp(taskId);
  } catch (_e) {
    try {
      dr = parseStringMap(localStorage.getItem(IDE_DRAFTS_KEY)) || {};
      const keys = Object.keys(dr).filter((k) => k !== String(taskId));
      const dropKeys = pickOldestIdeDraftKeys(
        keys,
        keys.length > 10 ? Math.max(1, Math.floor(keys.length / 2)) : keys.length
      );
      dropKeys.forEach((k) => {
        delete dr[k];
      });
      dr[taskId] = codeStr;
      localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));
      dropIdeDraftTimestamps(dropKeys);
      touchIdeDraftTimestamp(taskId);
    } catch (_e2) {
      try {
        dr = { [taskId]: codeStr };
        localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));
        touchIdeDraftTimestamp(taskId);
      } catch (e3) {
        logRuntimeWarning('core/persistence', e3);
      }
    }
  }
}

/** @param {number | string} taskId @param {string} codeStr */
export function saveIdeDraft(taskId, codeStr) {
  localSaveIdeDraft(taskId, codeStr);
  emitScheduleProgressSync();
}

/** @param {number | string} taskId @param {string} [codeStr] */
function localSetIdeTaskSolved(taskId, codeStr) {
  if (IDE_TASKS_BY_ID[Number(taskId)] || String(taskId).indexOf('boss-') === 0) {
    try {
      ensureExtendedState();
      if (state) {
        if (!Array.isArray(state.completedTasks)) state.completedTasks = [];
        const normTid = typeof taskId === 'number' || /^\d+$/.test(String(taskId)) ? Number(taskId) : taskId;
        if (!state.completedTasks.includes(normTid) && !state.completedTasks.includes(String(normTid))) {
          state.completedTasks.push(normTid);
          saveState(state);
        }
      }
    } catch (_se) {
      logRuntimeWarning('core/persistence', _se);
    }

    try {
      /** @type {Record<string, string>} */
      let st = {};
      IDE_STATUS_KEYS.forEach((k) => {
        const parsed = parseStringMap(localStorage.getItem(k));
        if (parsed) st = mergeIdeStatusMaps(st, parsed);
      });
      st[taskId] = 'mastered';
      _persistIdeStatusPair(st);
      writeWindowNameBackup(state, st);
      syncToIndexedDBAsync(state, st);
    } catch (_e) {
      try {
        evictOlderIdeDrafts();
        const st = parseStringMap(localStorage.getItem('practice-ide-status')) || {};
        st[taskId] = 'mastered';
        _persistIdeStatusPair(st);
      } catch (e2) {
        logRuntimeWarning('core/persistence', e2);
      }
    }
  }
  if (codeStr) {
    saveIdeDraft(taskId, codeStr);
  }
}

/** @param {number | string} taskId @param {string} [codeStr] */
export function setIdeTaskSolved(taskId, codeStr) {
  localSetIdeTaskSolved(taskId, codeStr);
  emitScheduleProgressSync();
}

export function bindCrossTabProgressSync() {
  // Cross-tab live synchronization via storage event
  window.addEventListener('storage', function (e) {
    if (!e?.key) return;
    const rawVal = typeof e.newValue === 'string' ? e.newValue : localStorage.getItem(e.key);
    if (!rawVal) return;
    try {
      if (LEGACY_ACADEMY_KEYS.includes(e.key)) {
        const inc = safeParseJsonObj(rawVal);
        if (inc) {
          const candidate = inc.academyState && typeof inc.academyState === 'object' ? inc.academyState : inc;
          const prevRoute = state?.lastRoute;
          const beforeSig = canonicalProgressSignature(state);
          appStore.setState(mergeProgressStates(state, candidate));
          if (prevRoute) state.lastRoute = prevRoute;
          writeWindowNameBackup(state);
          const afterSig = canonicalProgressSignature(state);
          const activeTag = document.activeElement?.tagName ? document.activeElement.tagName.toLowerCase() : '';
          if (beforeSig !== afterSig && activeTag !== 'textarea' && activeTag !== 'input') {
            syncViewStoresFromState(state);
            emitApplyProgressSyncUiUpdate();
          }
        }
      } else if (IDE_STATUS_KEYS.includes(e.key)) {
        const incIde = parseStringMap(rawVal);
        if (incIde) {
          const prevIde = _ideSolvedCache?.out || {};
          const mergedIde = mergeIdeStatusMaps(prevIde, incIde);
          _ideSolvedCache = { r1: null, r2: null, wn: null, ct: null, out: mergedIde };
          writeWindowNameBackup(state, mergedIde);
          const ideChanged = canonicalProgressSignature
            ? canonicalProgressSignature(prevIde) !== canonicalProgressSignature(mergedIde)
            : JSON.stringify(prevIde) !== JSON.stringify(mergedIde);
          const activeTag = document.activeElement?.tagName ? document.activeElement.tagName.toLowerCase() : '';
          if (ideChanged && activeTag !== 'textarea' && activeTag !== 'input') {
            emitApplyProgressSyncUiUpdate();
          }
        }
      } else if (e.key === IDE_DRAFTS_KEY) {
        const incDr = parseStringMap(rawVal);
        if (incDr) writeWindowNameBackup(state, null, incDr);
      }
    } catch (err) {
      logRuntimeWarning('core/persistence', err);
    }
  });
  restoreFromIndexedDBIfNeeded();
}

export function bindCrossTabIdeStorageSync() {
  window.addEventListener('storage', function (e) {
    if (e && (e.key === 'practice-ide-status' || e.key === 'practice-ide-status-backup' || e.key === IDE_DRAFTS_KEY))
      emitScheduleProgressSync();
  });
}

/** @param {boolean} [forceBackup] */
export function flushSaveState(forceBackup) {
  if (runtimeCache.saveStateTimer) {
    clearTimeout(runtimeCache.saveStateTimer);
    runtimeCache.saveStateTimer = null;
  }
  if (runtimeCache.saveStatePendingTarget || forceBackup) {
    _performSaveStateNow(runtimeCache.saveStatePendingTarget || state, forceBackup !== false);
  }
}
