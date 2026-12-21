import { MOCK_CURATED_TASK_IDS, STAR_SCENARIOS } from '../../data/boss_tasks.js';
import {
  HR_GENERAL_QUESTIONS,
  HR_KEYWORD_CARDS,
  HR_NOTES,
  HR_PRACTICE_TASKS,
  HR_QUESTIONS_TO_COMPANY,
  HR_SCREENING_PATH,
  HR_UNCOMFORTABLE_QUESTIONS,
} from '../../data/hr_screening_data.js';
import { TECH_INTERVIEW_CARDS, TECH_INTERVIEW_STAGES } from '../../data/tech_interview_data.js';
import { isDeckAllowedInSrsQueue, saveCardsHubPosState } from '../domain/srs.js';
import {
  ensureScheduledEventsState,
  invalidateInterviewSyncIndex,
  reconcileTechTheoryRevision,
  updateAuthButtonsUI,
} from '../domain/tech_interview_srs.js';
import { renderNav } from '../ui/navigation.js';
import { render } from '../views/router.js';
import {
  IDE_DRAFTS_KEY,
  PRIVATE_PROFILE_SESSION_KEY,
  PROGRESS_SYNC_DEVICE_KEY,
  PROGRESS_SYNC_ENDPOINT,
  PROGRESS_SYNC_INTERVAL_MS,
  PROGRESS_SYNC_REVISION_KEY,
  PROGRESS_SYNC_TOKEN_KEY,
} from './constants.js';
import { flushSaveState, getIdeSolvedMap, localSaveState, saveState, writeWindowNameBackup } from './persistence.js';
import { restoreSnippetOutputs } from './py_runtime.js';
import { runtimeCache } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { mergeIdeDraftMaps, mergeIdeStatusMaps, mergeProgressStates, safeParseJsonObj } from './state_sanitize.js';
import { cardsHubState, mockInterviewState, set_state, state, techInterviewState } from './store.js';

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
  } catch (e) {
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
  } catch (e) {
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

export let _authProfileFetchPromise = null;

function mergeProfileArrayById(arr, map) {
  if (!Array.isArray(arr) || !map || typeof map !== 'object') return;
  const existingIds = new Set();
  arr.forEach((item) => {
    if (!item?.id) return;
    existingIds.add(item.id);
    if (map[item.id] && typeof map[item.id] === 'object') {
      const baseSyncKeys = Array.isArray(item.syncCardKeys) ? item.syncCardKeys.slice() : null;
      Object.assign(item, map[item.id]);
      if (!Array.isArray(map[item.id].syncCardKeys) && baseSyncKeys) item.syncCardKeys = baseSyncKeys;
    }
  });
  Object.keys(map).forEach((id) => {
    if (!existingIds.has(id) && map[id] && typeof map[id] === 'object') arr.push({ id, ...map[id] });
  });
}

function applyPrivateTechInterviewProfile(techProfile) {
  if (!techProfile || typeof techProfile !== 'object') return;
  if (techProfile.stages) {
    const baseStageCheatMeta = {};
    TECH_INTERVIEW_STAGES.forEach((st) => {
      if (st?.id && Array.isArray(st.cheatsheet)) {
        baseStageCheatMeta[st.id] = st.cheatsheet.map((ch) => ({
          syncNoteIds: Array.isArray(ch?.syncNoteIds) ? ch.syncNoteIds.slice() : null,
          steps: Array.isArray(ch?.steps) ? ch.steps.slice() : null,
        }));
      }
    });
    mergeProfileArrayById(TECH_INTERVIEW_STAGES, techProfile.stages);
    TECH_INTERVIEW_STAGES.forEach((st) => {
      const metaList = st?.id ? baseStageCheatMeta[st.id] : null;
      if (!metaList || !Array.isArray(st.cheatsheet)) return;
      st.cheatsheet.forEach((ch, idx) => {
        const baseMeta = metaList[idx];
        if (!ch || !baseMeta) return;
        if (!Array.isArray(ch.syncNoteIds) && baseMeta.syncNoteIds) ch.syncNoteIds = baseMeta.syncNoteIds.slice();
        if (!Array.isArray(ch.steps) && baseMeta.steps) ch.steps = baseMeta.steps.slice();
      });
    });
  }
  if (techProfile.cards) mergeProfileArrayById(TECH_INTERVIEW_CARDS, techProfile.cards);
  if (techProfile.theoryRev) reconcileTechTheoryRevision(techInterviewState, techProfile.theoryRev, true);
}

export function applyPrivateProfile(profile) {
  if (!profile || typeof profile !== 'object') return;
  runtimeCache.privateProfileData = profile;
  const baseHrNoteMeta = {};
  HR_NOTES.forEach((n) => {
    if (n?.id)
      baseHrNoteMeta[n.id] = {
        syncNoteIds: Array.isArray(n.syncNoteIds) ? n.syncNoteIds.slice() : null,
        steps: Array.isArray(n.steps) ? n.steps.slice() : null,
      };
  });
  mergeProfileArrayById(HR_NOTES, profile.notes);
  HR_NOTES.forEach((n) => {
    const bm = n?.id ? baseHrNoteMeta[n.id] : null;
    if (!n || !bm) return;
    if (!Array.isArray(n.syncNoteIds) && bm.syncNoteIds) n.syncNoteIds = bm.syncNoteIds.slice();
    if ((!Array.isArray(n.steps) || !n.steps.length) && bm.steps) n.steps = bm.steps.slice();
  });
  mergeProfileArrayById(HR_PRACTICE_TASKS, profile.tasks);
  mergeProfileArrayById(HR_GENERAL_QUESTIONS, profile.questions);
  mergeProfileArrayById(HR_KEYWORD_CARDS, profile.cards);
  mergeProfileArrayById(HR_UNCOMFORTABLE_QUESTIONS, profile.uncomfortableQuestions);
  mergeProfileArrayById(HR_QUESTIONS_TO_COMPANY, profile.questionsToCompany);
  const baseHrPathNoteIds = {};
  HR_SCREENING_PATH.forEach((st) => {
    if (st?.id && Array.isArray(st.noteIds)) baseHrPathNoteIds[st.id] = st.noteIds.slice();
  });
  mergeProfileArrayById(HR_SCREENING_PATH, profile.screeningPath);
  HR_SCREENING_PATH.forEach((st) => {
    const baseIds = st?.id ? baseHrPathNoteIds[st.id] : null;
    if (!st || !baseIds) return;
    const curIds = Array.isArray(st.noteIds) ? st.noteIds : [];
    if (curIds.length < baseIds.length) st.noteIds = Array.from(new Set([...baseIds, ...curIds]));
  });
  mergeProfileArrayById(STAR_SCENARIOS, profile.starScenarios);
  applyPrivateTechInterviewProfile(profile.techInterview);
  if (Array.isArray(profile.curatedTaskIds) && profile.curatedTaskIds.length) {
    MOCK_CURATED_TASK_IDS.splice(0, MOCK_CURATED_TASK_IDS.length, ...profile.curatedTaskIds);
  }
  if (profile.ui && !mockInterviewState._hrSalaryTouched) {
    if (profile.ui.defaultOfferLvl) mockInterviewState.hrOfferLvl = profile.ui.defaultOfferLvl;
    if (profile.ui.defaultOfferSalary) mockInterviewState.hrOfferSalary = profile.ui.defaultOfferSalary;
  }
  if (profile.scheduledEvent) {
    ensureScheduledEventsState();
    const ev = Array.isArray(state.scheduledEvents)
      ? state.scheduledEvents.find((x) => x.id === (profile.scheduledEvent.id || 'ev-hr-main'))
      : null;
    if (ev) {
      if (ev.title === 'Python Backend Developer (Junior)' && profile.scheduledEvent.title)
        ev.title = profile.scheduledEvent.title;
      if (ev.company === 'Backend-команда (FastAPI / PostgreSQL)' && profile.scheduledEvent.company)
        ev.company = profile.scheduledEvent.company;
    }
  }
  invalidateInterviewSyncIndex();
  Object.assign(runtimeCache, {
    srsStatsMemo: null,
    srsDailyMemo: null,
    deckTierCache: null,
    noteSrsStatsMemo: null,
    noteTierCache: null,
    dueCardsQueueMemo: null,
    thermoCooldownMemo: null,
  });
  if (Array.isArray(cardsHubState?.dueQueue) && cardsHubState.dueQueue.length > 0) {
    cardsHubState.dueQueue = cardsHubState.dueQueue.filter(
      (item) => item && isDeckAllowedInSrsQueue(item.deckId, `${item.deckId}:${item.cardIdx}`)
    );
    if (cardsHubState.duePos >= cardsHubState.dueQueue.length) cardsHubState.duePos = 0;
    const rebuiltReviewed = {};
    cardsHubState.dueQueue.forEach((it, idx) => {
      if (it && (it.reviewed === true || it.answered === true)) rebuiltReviewed[idx] = true;
    });
    cardsHubState.reviewedDueIndices = rebuiltReviewed;
    cardsHubState.sprintStartPos =
      (cardsHubState.duePos || 0) - Math.max(0, Math.min(14, Number(cardsHubState.sprintStep) || 0));
    saveCardsHubPosState();
  }
}

export async function loadAuthAndPrivateProfile(forceReload) {
  if (!globalThis.location || location.protocol === 'file:' || typeof fetch !== 'function') {
    return runtimeCache.authStatus;
  }
  if (_authProfileFetchPromise && !forceReload) {
    return _authProfileFetchPromise;
  }
  _authProfileFetchPromise = (async () => {
    try {
      const meRes = await fetch('/api/v1/auth/me', { credentials: 'same-origin', cache: 'no-store' });
      if (!meRes.ok) {
        runtimeCache.authStatus.checked = true;
        updateAuthButtonsUI();
        return runtimeCache.authStatus;
      }
      const meData = await meRes.json();
      runtimeCache.authStatus = Object.assign({ checked: true }, meData);
      if (meData.authenticated !== true) {
        try {
          sessionStorage.removeItem(PRIVATE_PROFILE_SESSION_KEY);
        } catch (_) {
          logRuntimeWarning('core/sync', _);
        }
      }
      if (
        meData.authenticated === true &&
        (!runtimeCache.privateProfileData || forceReload || !runtimeCache.privateProfileFetchedFromNet)
      ) {
        const profRes = await fetch('/api/v1/private/profile', { credentials: 'same-origin', cache: 'no-store' });
        if (profRes.ok) {
          const profData = await profRes.json();
          runtimeCache.privateProfileFetchedFromNet = true;
          let nextSig = '';
          try {
            nextSig = JSON.stringify(profData);
          } catch (_) {
            logRuntimeWarning('core/sync', _);
          }
          if (nextSig) {
            try {
              sessionStorage.setItem(PRIVATE_PROFILE_SESSION_KEY, nextSig);
            } catch (_) {
              logRuntimeWarning('core/sync', _);
            }
          }
          const profileChanged = !nextSig || nextSig !== runtimeCache.appliedPrivateProfileSig;
          if (profileChanged) {
            applyPrivateProfile(profData);
            if (nextSig) runtimeCache.appliedPrivateProfileSig = nextSig;
            if (runtimeCache.initialBootRenderedOnce) {
              const _actEl = globalThis.document ? document.activeElement : null;
              const _actTag = _actEl && _actEl.tagName ? _actEl.tagName.toLowerCase() : '';
              const _inEditor =
                _actTag === 'textarea' ||
                _actTag === 'input' ||
                Boolean(_actEl && _actEl.isContentEditable) ||
                Boolean(
                  Boolean(globalThis.document) &&
                    (document.getElementById('ti-ide-editor') ||
                      document.getElementById('ti-note-feed') ||
                      document.getElementById('ti-active-card'))
                );
              if (_inEditor) {
                renderNav();
              } else if (render) {
                const h = (globalThis.location ? location.hash : '') || '#/';
                if (
                  h === '#/' ||
                  h === '' ||
                  h === '#dashboard' ||
                  h === '#/dashboard' ||
                  h === '#map' ||
                  h === '#/map' ||
                  h.startsWith('#srs') ||
                  h.startsWith('#/srs') ||
                  h.startsWith('#interval') ||
                  h.startsWith('#/interval') ||
                  h.startsWith('#cards') ||
                  h.startsWith('#/cards') ||
                  h.startsWith('#notes-review') ||
                  h.startsWith('#/notes-review') ||
                  h.startsWith('#practice-review') ||
                  h.startsWith('#/practice-review') ||
                  h.startsWith('#mock') ||
                  h.startsWith('#/mock') ||
                  h.startsWith('#interview-sim') ||
                  h.startsWith('#/interview-sim') ||
                  h.startsWith('#hr') ||
                  h.startsWith('#/hr') ||
                  h.startsWith('#path') ||
                  h.startsWith('#/path')
                ) {
                  runSilentUiRerender();
                } else {
                  renderNav();
                }
              }
            }
          }
        }
      }
      updateAuthButtonsUI();
      return runtimeCache.authStatus;
    } catch (_) {
      runtimeCache.authStatus.checked = true;
      updateAuthButtonsUI();
      return runtimeCache.authStatus;
    } finally {
      _authProfileFetchPromise = null;
    }
  })();
  return _authProfileFetchPromise;
}

export function init_core_sync_0() {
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

export function init_core_sync_1() {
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
