import {
  getTechInterviewStateSnapshot,
  hasRegisteredRenderer,
  mergeIncomingTechInterviewState,
  notifyTactileToast,
  registerProgressSyncHooks,
  requestRender,
  requestRenderNav,
  runSilentUiRerender,
} from './app_bus.js';
import {
  IDE_DRAFTS_KEY,
  PROGRESS_SYNC_DEVICE_KEY,
  PROGRESS_SYNC_ENDPOINT,
  PROGRESS_SYNC_INTERVAL_MS,
  PROGRESS_SYNC_KEEPALIVE_MAX_BYTES,
  PROGRESS_SYNC_REVISION_KEY,
  PROGRESS_SYNC_TIMEOUT_MS,
  PROGRESS_SYNC_TOKEN_KEY,
  resolveSafeSyncEndpoint,
} from './constants.js';
import {
  flushSaveState,
  getIdeSolvedMap,
  localSaveState,
  syncToIndexedDBAsync,
  writeWindowNameBackup,
} from './persistence.js';
import { restoreSnippetOutputs } from './py_runtime.js';
import { runtimeCache } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import {
  canonicalProgressSignature,
  mergeIdeDraftMaps,
  mergeIdeStatusMaps,
  mergeProgressStates,
  safeParseJsonObj,
} from './state_merge.js';
import { appStore, state, syncViewStoresFromState } from './store.js';

export { canonicalProgressSignature, runSilentUiRerender };

/** @type {ReturnType<typeof setTimeout> | null} */
let progressSyncTimer = null;

/** @type {ReturnType<typeof setInterval> | null} */
let progressSyncIntervalId = null;

let progressSyncInFlight = false;

let progressSyncDirty = false;

let progressSyncLastSignature = '';

let progressSyncPromptOpen = false;

let progressSyncAuthPrompted = false;

function progressSyncClientId() {
  try {
    let id = localStorage.getItem(PROGRESS_SYNC_DEVICE_KEY);

    if (!id) {
      id =
        'device-' +
        (window.crypto && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36));
      localStorage.setItem(PROGRESS_SYNC_DEVICE_KEY, id);
    }

    return id;
  } catch (_e) {
    return 'device-' + Math.random().toString(36).slice(2);
  }
}

/** @param {boolean} [skipFlush] */
function progressSyncBundle(skipFlush) {
  if (!skipFlush) flushSaveState(false);

  return {
    academyState: state,

    ideStatus: getIdeSolvedMap(),

    ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {},

    techInterviewState: getTechInterviewStateSnapshot() || {},
  };
}

export function rerenderTiPreservingScroll() {
  const activeEl = globalThis.document ? document.activeElement : null;
  const ed = globalThis.document ? document.getElementById('ti-ide-editor') : null;
  const edState = ed
    ? {
        focused: activeEl === ed,
        selStart: ed.selectionStart,
        selEnd: ed.selectionEnd,
        scrollTop: ed.scrollTop,
        scrollLeft: ed.scrollLeft,
      }
    : null;
  runSilentUiRerender();
  if (edState) {
    const nextEd = document.getElementById('ti-ide-editor');
    if (nextEd) {
      try {
        nextEd.scrollTop = edState.scrollTop;
        nextEd.scrollLeft = edState.scrollLeft;
        if (edState.focused) {
          nextEd.focus({ preventScroll: true });
          if (typeof edState.selStart === 'number' && typeof edState.selEnd === 'number') {
            nextEd.setSelectionRange?.(edState.selStart, edState.selEnd);
          }
        }
      } catch (_e) {
        logRuntimeWarning('core/sync', _e);
      }
    }
  }
}

/** @param {boolean} isFlipped */
export function patchTiCardFlipInPlace(isFlipped) {
  const cardEl = globalThis.document ? document.getElementById('ti-active-card') : null;
  if (!cardEl) return false;
  cardEl.classList.toggle('is-flipped', !!isFlipped);
  cardEl.classList.toggle('fc-card--flipped', !!isFlipped);
  cardEl.setAttribute('data-flipped', isFlipped ? 'true' : 'false');
  const showBtn = document.getElementById('ti-btn-show-answer');
  if (showBtn) {
    showBtn.classList.toggle('srs-hidden', !!isFlipped);
    showBtn.style.removeProperty('display');
  }
  const ratingPanel = document.getElementById('ti-rating-panel');
  if (ratingPanel) {
    ratingPanel.classList.toggle('srs-hidden', !isFlipped);
    ratingPanel.style.removeProperty('display');
  }
  return true;
}

export function renderTiTopInstant() {
  const rootEl = document.documentElement;
  try {
    if (rootEl) rootEl.classList.add('is-silent-rerender');
  } catch (_e) {
    logRuntimeWarning('core/sync', _e);
  }
  try {
    requestRender();
    if (globalThis.window && 'scrollTo' in window) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  } finally {
    const clearSilent = function () {
      try {
        if (rootEl) rootEl.classList.remove('is-silent-rerender');
      } catch (_e) {
        logRuntimeWarning('core/sync', _e);
      }
    };
    if ('requestAnimationFrame' in globalThis) {
      requestAnimationFrame(function () {
        requestAnimationFrame(clearSilent);
      });
    } else {
      setTimeout(clearSilent, 32);
    }
  }
}

export function applyProgressSyncUiUpdate() {
  const h = location.hash || '';
  const activeEl = globalThis.document ? document.activeElement : null;
  const activeTag = activeEl?.tagName ? activeEl.tagName.toLowerCase() : '';
  const isTypingInEditor = activeTag === 'textarea' || activeTag === 'input' || Boolean(activeEl?.isContentEditable);
  const isActiveStudyScreen = Boolean(
    isTypingInEditor ||
      h.includes('/skill/') ||
      h.includes('/lesson/') ||
      h.includes('/cards') ||
      h.includes('/notes-review') ||
      document.getElementById('srs-note-feed') ||
      document.getElementById('lesson-theory-text') ||
      document.getElementById('py-theory-text') ||
      document.getElementById('srs-active-card') ||
      document.getElementById('ti-ide-editor') ||
      document.getElementById('ti-note-feed') ||
      document.getElementById('ti-active-card') ||
      document.getElementById('py-skill-editor') ||
      document.getElementById('mock-code-editor')
  );
  if (isActiveStudyScreen) {
    requestRenderNav();
    restoreSnippetOutputs();
  } else if (hasRegisteredRenderer()) {
    runSilentUiRerender();
  }
}

/**
 * @param {{
 *   academyState?: import('../types.d.ts').AcademyState | null,
 *   ideStatus?: Record<string, string> | null,
 *   ideDrafts?: Record<string, string> | null,
 *   techInterviewState?: Record<string, unknown> | null,
 * } | null | undefined} bundle
 */
function progressSyncMergeBundle(bundle) {
  if (!bundle || typeof bundle !== 'object') return false;

  let changed = false;
  const localEpoch = Math.max(Number(state.resetEpoch) || 0, Number(state.restoreEpoch) || 0);
  const incEpoch = Math.max(
    Number(bundle.academyState?.resetEpoch) || 0,
    Number(bundle.academyState?.restoreEpoch) || 0
  );
  const replaceAll = incEpoch > localEpoch;

  if (bundle.academyState && typeof bundle.academyState === 'object') {
    const beforeSig = canonicalProgressSignature(state);

    appStore.setState(mergeProgressStates(state, bundle.academyState));
    if (replaceAll || beforeSig !== canonicalProgressSignature(state)) {
      syncViewStoresFromState(state);
      changed = true;
    }
  }

  if (bundle.ideStatus && typeof bundle.ideStatus === 'object') {
    const current = getIdeSolvedMap();

    const merged = replaceAll
      ? mergeIdeStatusMaps({}, bundle.ideStatus)
      : mergeIdeStatusMaps(current, bundle.ideStatus);

    if (replaceAll || canonicalProgressSignature(current) !== canonicalProgressSignature(merged)) {
      changed = true;
      try {
        localStorage.setItem('practice-ide-status', JSON.stringify(merged));
        localStorage.setItem('practice-ide-status-backup', JSON.stringify(merged));
      } catch (e) {
        logRuntimeWarning('core/sync', e);
      }
    }
  }

  if (bundle.ideDrafts && typeof bundle.ideDrafts === 'object') {
    const current = /** @type {Record<string, string>} */ (
      safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {}
    );

    const merged = replaceAll ? mergeIdeDraftMaps({}, bundle.ideDrafts) : mergeIdeDraftMaps(current, bundle.ideDrafts);

    if (replaceAll || canonicalProgressSignature(current) !== canonicalProgressSignature(merged)) {
      changed = true;
      try {
        localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(merged));
      } catch (e) {
        logRuntimeWarning('core/sync', e);
      }
    }
  }

  if (bundle.techInterviewState && typeof bundle.techInterviewState === 'object') {
    if (mergeIncomingTechInterviewState(bundle.techInterviewState, { replace: replaceAll })) {
      changed = true;
    }
  }

  if (changed) {
    localSaveState(state);
    writeWindowNameBackup(state);
    try {
      syncToIndexedDBAsync(state);
    } catch (e) {
      logRuntimeWarning('core/sync', e);
    }
  }

  return changed;
}

/** @param {number | string} revision */
function progressSyncSaveRevision(revision) {
  try {
    localStorage.setItem(PROGRESS_SYNC_REVISION_KEY, String(Number(revision) || 0));
  } catch (e) {
    logRuntimeWarning('core/sync', e);
  }
}

/**
 * Вычисляет размер строки в байтах UTF-8 для проверки лимита `keepalive`.
 * @param {string} str
 * @returns {number}
 */
function utf8ByteLength(str) {
  if ('TextEncoder' in globalThis) {
    return new TextEncoder().encode(str).length;
  }
  if ('Blob' in globalThis) {
    return new Blob([str]).size;
  }
  return str.length * 3;
}

/**
 * @param {string} method
 * @param {Record<string, unknown>} [payload]
 */
export async function progressSyncRequest(method, payload) {
  const token = localStorage.getItem(PROGRESS_SYNC_TOKEN_KEY) || '';
  const endpoint = resolveSafeSyncEndpoint(
    globalThis.window?.ACADEMY_SYNC_ENDPOINT || PROGRESS_SYNC_ENDPOINT,
    globalThis.location?.origin
  );

  /** @type {Record<string, string>} */
  const headers = {};
  if (method === 'POST') headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;

  const controller = 'AbortController' in globalThis ? new AbortController() : null;
  const timeoutId = controller
    ? setTimeout(() => {
        controller.abort();
      }, PROGRESS_SYNC_TIMEOUT_MS)
    : null;

  let response;
  try {
    response = await fetch(endpoint, {
      method,
      headers,
      cache: 'no-cache',
      body: method === 'POST' ? JSON.stringify(payload) : undefined,
      signal: controller ? controller.signal : undefined,
    });
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  const contentType = (response.headers?.get?.('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');
  /**
   * @type {{
   *   error?: string,
   *   updatedAt?: number,
   *   bundle?: {
   *     academyState?: import('../types.d.ts').AcademyState | null,
   *     ideStatus?: Record<string, string> | null,
   *     ideDrafts?: Record<string, string> | null,
   *     techInterviewState?: Record<string, unknown> | null,
   *   } | null,
   * }}
   */
  let data = {};
  if (isJson) {
    data = await response.json();
  } else {
    try {
      await response.text();
    } catch (_e) {
      logRuntimeWarning('core/sync', _e);
    }
    if (response.ok || response.status === 409) {
      const ctErr = /** @type {Error & { status?: number }} */ (new Error('invalid-content-type'));
      ctErr.status = response.status;
      throw ctErr;
    }
  }

  if (!response.ok && response.status !== 409) {
    const error = /** @type {Error & { status?: number }} */ (new Error(data.error || 'HTTP ' + response.status));
    error.status = response.status;
    throw error;
  }

  return { data, status: response.status };
}

async function runProgressSync() {
  if (progressSyncInFlight || location.protocol === 'file:') return;

  flushSaveState(false);

  progressSyncInFlight = true;

  progressSyncDirty = false;

  try {
    const remote = await progressSyncRequest('GET');

    const revision = Number(remote.data.updatedAt) || 0;

    const knownRevision = Number(localStorage.getItem(PROGRESS_SYNC_REVISION_KEY)) || 0;

    if (remote.data.bundle && revision > knownRevision) {
      if (progressSyncMergeBundle(remote.data.bundle)) applyProgressSyncUiUpdate();

      progressSyncSaveRevision(revision);
    }

    const bundle = progressSyncBundle();

    const signature = canonicalProgressSignature(bundle);

    if (remote.data.bundle && revision > 0 && canonicalProgressSignature(remote.data.bundle) === signature) {
      progressSyncLastSignature = signature;
    }

    if (signature !== progressSyncLastSignature || progressSyncDirty || !revision) {
      const pushed = await progressSyncRequest('POST', {
        bundle,

        baseUpdatedAt: Number(localStorage.getItem(PROGRESS_SYNC_REVISION_KEY)) || revision,

        clientId: progressSyncClientId(),

        device: /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
      });

      if (pushed.status === 409) {
        if (progressSyncMergeBundle(pushed.data.bundle)) applyProgressSyncUiUpdate();

        progressSyncSaveRevision(Number(pushed.data.updatedAt) || 0);

        runtimeCache.sync409Count = (runtimeCache.sync409Count || 0) + 1;
        if (runtimeCache.sync409Count <= 2) progressSyncDirty = true;
      } else {
        runtimeCache.sync409Count = 0;

        progressSyncSaveRevision(Number(pushed.data.updatedAt) || 0);

        if (pushed.data.bundle && progressSyncMergeBundle(pushed.data.bundle)) {
          applyProgressSyncUiUpdate();
        }

        progressSyncLastSignature = canonicalProgressSignature(progressSyncBundle());
      }
    }
  } catch (e) {
    if (
      e &&
      typeof e === 'object' &&
      'status' in e &&
      e.status === 401 &&
      !progressSyncPromptOpen &&
      !progressSyncAuthPrompted
    ) {
      progressSyncPromptOpen = true;
      progressSyncAuthPrompted = true;
      try {
        notifyTactileToast('Требуется код синхронизации – введите его в Настройках');
      } catch (ignore) {
        logRuntimeWarning('core/sync', ignore);
      } finally {
        progressSyncPromptOpen = false;
      }
    }

    // Network may be unavailable while the local multi-layer backup remains active.
  } finally {
    progressSyncInFlight = false;

    if (progressSyncDirty) setTimeout(runProgressSync, 250);
  }
}

export function scheduleProgressSync() {
  progressSyncDirty = true;
  runtimeCache.sync409Count = 0;

  if (progressSyncTimer) clearTimeout(progressSyncTimer);

  progressSyncTimer = setTimeout(runProgressSync, 3500);
}

export function bindSaveStateLifecycleFlush() {
  if (!runtimeCache.saveStateLifecycleBound) {
    runtimeCache.saveStateLifecycleBound = true;
    window.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushSaveState(true);
    });
    window.addEventListener('pagehide', function () {
      flushSaveState(true);
    });
    window.addEventListener('beforeunload', function () {
      flushSaveState(true);
    });
  }
}

export function bindWindowProgressSyncTriggers() {
  if (runtimeCache.progressSyncTriggersBound) return;
  runtimeCache.progressSyncTriggersBound = true;

  window.addEventListener('focus', runProgressSync);

  window.addEventListener('online', runProgressSync);

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') runProgressSync();
  });

  window.addEventListener('pagehide', function () {
    if (location.protocol === 'file:') return;

    try {
      flushSaveState(true);

      const body = JSON.stringify({
        bundle: progressSyncBundle(true),
        baseUpdatedAt: Number(localStorage.getItem(PROGRESS_SYNC_REVISION_KEY)) || 0,
        clientId: progressSyncClientId(),
        device: 'pagehide',
      });

      if (utf8ByteLength(body) > PROGRESS_SYNC_KEEPALIVE_MAX_BYTES) return;

      const endpoint = resolveSafeSyncEndpoint(
        globalThis.window?.ACADEMY_SYNC_ENDPOINT || PROGRESS_SYNC_ENDPOINT,
        globalThis.location?.origin
      );
      const token = localStorage.getItem(PROGRESS_SYNC_TOKEN_KEY) || '';

      /** @type {Record<string, string>} */
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = 'Bearer ' + token;

      fetch(endpoint, {
        method: 'POST',
        headers,
        body,
        keepalive: true,
      }).catch((err) => logRuntimeWarning('core/sync', err));
    } catch (e) {
      globalThis.console?.warn?.('[academy]', e);
    }
  });

  if (progressSyncIntervalId) clearInterval(progressSyncIntervalId);
  progressSyncIntervalId = setInterval(runProgressSync, PROGRESS_SYNC_INTERVAL_MS);

  setTimeout(runProgressSync, 1200);
}

registerProgressSyncHooks({ scheduleProgressSync, applyProgressSyncUiUpdate });
