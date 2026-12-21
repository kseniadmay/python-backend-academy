import { renderNav } from '../ui/navigation.js';
import { render } from '../views/router.js';
import {
  IDE_DRAFTS_KEY,
  PROGRESS_SYNC_DEVICE_KEY,
  PROGRESS_SYNC_ENDPOINT,
  PROGRESS_SYNC_INTERVAL_MS,
  PROGRESS_SYNC_REVISION_KEY,
  PROGRESS_SYNC_TOKEN_KEY,
} from './constants.js';
import { flushSaveState, getIdeSolvedMap, localSaveState, writeWindowNameBackup } from './persistence.js';
import { restoreSnippetOutputs } from './py_runtime.js';
import { runtimeCache } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { mergeIdeDraftMaps, mergeIdeStatusMaps, mergeProgressStates, safeParseJsonObj } from './state_sanitize.js';
import { set_state, state } from './store.js';

export let progressSyncTimer = null;

export let progressSyncInFlight = false;

export let progressSyncDirty = false;

export let progressSyncLastSignature = '';

export let progressSyncPromptOpen = false;

export let progressSyncAuthPrompted = false;

export function progressSyncClientId() {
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

export function progressSyncBundle() {
  flushSaveState(false);

  return {
    academyState: state,

    ideStatus: getIdeSolvedMap(),

    ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {},
  };
}

export function canonicalProgressSignature(val) {
  const isMainState = val === state;
  const curRev = runtimeCache.stateRevision || 1;
  if (
    isMainState &&
    runtimeCache.stateCanonSigMemo &&
    runtimeCache.stateCanonSigMemo.rev === curRev &&
    runtimeCache.stateCanonSigMemo.ref === val
  ) {
    return runtimeCache.stateCanonSigMemo.sig;
  }
  const SKIP_KEYS = { updatedAt: true, lastRoute: true };
  function normalize(node) {
    if (node === null || node === undefined) return node;
    if (Array.isArray(node)) return node.map(normalize);
    if (typeof node === 'object') {
      const out = {};
      Object.keys(node)
        .sort()
        .forEach((k) => {
          if (SKIP_KEYS[k]) return;
          const v = node[k];
          if (v !== undefined) out[k] = normalize(v);
        });
      return out;
    }
    return node;
  }
  try {
    const sig = JSON.stringify(normalize(val));
    if (isMainState) {
      runtimeCache.stateCanonSigMemo = { rev: curRev, ref: val, sig: sig };
    }
    return sig;
  } catch (_e) {
    return '';
  }
}

export function runSilentUiRerender() {
  if (typeof render !== 'function') return;
  const rootEl = document.documentElement;
  const prevScrollY = globalThis.window && typeof window.scrollY === 'number' ? window.scrollY : 0;
  try {
    if (rootEl) rootEl.classList.add('is-silent-rerender');
  } catch (_e) {
    logRuntimeWarning('core/sync', _e);
  }
  try {
    render();
    if (prevScrollY > 0 && globalThis.window && globalThis.window?.scrollTo) {
      window.scrollTo({ top: prevScrollY, behavior: 'instant' });
    }
  } finally {
    const clearSilent = function () {
      try {
        if (rootEl) rootEl.classList.remove('is-silent-rerender');
      } catch (_e) {
        logRuntimeWarning('core/sync', _e);
      }
    };
    if (globalThis.requestAnimationFrame) {
      requestAnimationFrame(function () {
        requestAnimationFrame(clearSilent);
      });
    } else {
      setTimeout(clearSilent, 32);
    }
  }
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
            nextEd.setSelectionRange(edState.selStart, edState.selEnd);
          }
        }
      } catch (_e) {
        logRuntimeWarning('core/sync', _e);
      }
    }
  }
}

export function patchTiCardFlipInPlace(isFlipped) {
  const cardEl = globalThis.document ? document.getElementById('ti-active-card') : null;
  if (!cardEl) return false;
  cardEl.classList.toggle('is-flipped', !!isFlipped);
  cardEl.classList.toggle('fc-card--flipped', !!isFlipped);
  cardEl.setAttribute('data-flipped', isFlipped ? 'true' : 'false');
  const showBtn = document.getElementById('ti-btn-show-answer');
  if (showBtn) {
    showBtn.classList.toggle('srs-hidden', !!isFlipped);
    showBtn.style.setProperty('display', isFlipped ? 'none' : 'flex', 'important');
  }
  const ratingPanel = document.getElementById('ti-rating-panel');
  if (ratingPanel) {
    ratingPanel.classList.toggle('srs-hidden', !isFlipped);
    ratingPanel.style.setProperty('display', isFlipped ? 'grid' : 'none', 'important');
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
    render();
    if (globalThis.window && globalThis.window?.scrollTo) {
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
    if (globalThis.requestAnimationFrame) {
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
  const activeTag = activeEl && activeEl.tagName ? activeEl.tagName.toLowerCase() : '';
  const isTypingInEditor =
    activeTag === 'textarea' || activeTag === 'input' || Boolean(activeEl && activeEl.isContentEditable);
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
    renderNav();
    restoreSnippetOutputs();
  } else if (render) {
    runSilentUiRerender();
  }
}

export function progressSyncMergeBundle(bundle) {
  if (!bundle || typeof bundle !== 'object') return false;

  let changed = false;

  if (bundle.academyState && typeof bundle.academyState === 'object') {
    const beforeSig = canonicalProgressSignature(state);

    set_state(mergeProgressStates(state, bundle.academyState));
    if (beforeSig !== canonicalProgressSignature(state)) changed = true;
  }

  if (bundle.ideStatus && typeof bundle.ideStatus === 'object') {
    const current = getIdeSolvedMap();

    const merged = mergeIdeStatusMaps(current, bundle.ideStatus);

    if (canonicalProgressSignature(current) !== canonicalProgressSignature(merged)) {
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
    const current = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    const merged = mergeIdeDraftMaps(current, bundle.ideDrafts);

    if (canonicalProgressSignature(current) !== canonicalProgressSignature(merged)) {
      changed = true;
      try {
        localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(merged));
      } catch (e) {
        logRuntimeWarning('core/sync', e);
      }
    }
  }

  if (changed) {
    localSaveState(state);
    writeWindowNameBackup(state);
  }

  return changed;
}

export function progressSyncSaveRevision(revision) {
  try {
    localStorage.setItem(PROGRESS_SYNC_REVISION_KEY, String(Number(revision) || 0));
  } catch (e) {
    logRuntimeWarning('core/sync', e);
  }
}

export async function progressSyncRequest(method, payload) {
  const token = localStorage.getItem(PROGRESS_SYNC_TOKEN_KEY) || '';

  const response = await fetch(PROGRESS_SYNC_ENDPOINT, {
    method,

    headers: Object.assign(
      method === 'POST' ? { 'Content-Type': 'application/json' } : {},
      token ? { Authorization: 'Bearer ' + token } : {}
    ),

    cache: 'no-cache',

    body: method === 'POST' ? JSON.stringify(payload) : undefined,
  });

  const data = await response.json();

  if (!response.ok && response.status !== 409) {
    const error = new Error(data.error || 'HTTP ' + response.status);
    error.status = response.status;
    throw error;
  }

  return { data, status: response.status };
}

export async function runProgressSync() {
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

        progressSyncSaveRevision(pushed.data.updatedAt);

        runtimeCache.sync409Count = (runtimeCache.sync409Count || 0) + 1;
        if (runtimeCache.sync409Count <= 2) progressSyncDirty = true;
      } else {
        runtimeCache.sync409Count = 0;

        progressSyncSaveRevision(pushed.data.updatedAt);

        if (pushed.data.bundle && progressSyncMergeBundle(pushed.data.bundle)) {
          applyProgressSyncUiUpdate();
        }

        progressSyncLastSignature = canonicalProgressSignature(progressSyncBundle());
      }
    }
  } catch (e) {
    if (e && e.status === 401 && !progressSyncPromptOpen && !progressSyncAuthPrompted) {
      progressSyncPromptOpen = true;

      progressSyncAuthPrompted = true;

      try {
        const code = window.prompt('Введите код синхронизации с сервером (одинаковый на ПК и телефоне):');

        if (code && code.trim()) {
          localStorage.setItem(PROGRESS_SYNC_TOKEN_KEY, code.trim());
          progressSyncDirty = true;
        }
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
        bundle: progressSyncBundle(),
        baseUpdatedAt: Number(localStorage.getItem(PROGRESS_SYNC_REVISION_KEY)) || 0,
        clientId: progressSyncClientId(),
        device: 'pagehide',
      });

      const token = localStorage.getItem(PROGRESS_SYNC_TOKEN_KEY) || '';

      fetch(PROGRESS_SYNC_ENDPOINT, {
        method: 'POST',
        headers: Object.assign(
          { 'Content-Type': 'application/json' },
          token ? { Authorization: 'Bearer ' + token } : {}
        ),
        body,
        keepalive: true,
      }).catch((err) => logRuntimeWarning('core/sync', err));
    } catch (e) {
      globalThis.console?.warn?.('[academy]', e);
    }
  });

  progressSyncTimer = setInterval(runProgressSync, PROGRESS_SYNC_INTERVAL_MS);

  setTimeout(runProgressSync, 1200);
}

export { _authProfileFetchPromise, applyPrivateProfile, loadAuthAndPrivateProfile } from './auth_profile.js';
