import {
  HR_GENERAL_QUESTIONS,
  HR_KEYWORD_CARDS,
  HR_NOTES,
  HR_PRACTICE_TASKS,
  HR_QUESTIONS_TO_COMPANY,
  HR_SCREENING_PATH,
  HR_UNCOMFORTABLE_QUESTIONS,
  MOCK_CURATED_TASK_IDS,
  STAR_SCENARIOS,
  TECH_INTERVIEW_CARDS,
  TECH_INTERVIEW_STAGES,
} from '../../data/chunks_bridge.js';
import { hasRegisteredRenderer, requestRenderNav, runSilentUiRerender } from '../core/app_bus.js';
import { PRIVATE_PROFILE_SESSION_KEY } from '../core/constants.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { cardsHubState, mockInterviewState, sessionViewState, state } from '../core/store.js';
import { isDeckAllowedInSrsQueue, saveCardsHubPosState } from './srs.js';
import { ensureScheduledEventsState } from './tech_interview_lessons.js';
import { reconcileTechTheoryRevision } from './tech_interview_srs.js';
import { invalidateInterviewSyncIndex } from './tech_interview_sync.js';
import { ensureChunksLoaded, isChunkLoaded } from './track_loader.js';

/** @type {Promise<import('../types.d.ts').PrivateProfileData | null> | null} */
let _authProfileFetchPromise = null;

/** @param {import('../types.d.ts').ProfileEntityWithId[]} arr @param {Record<string, import('../types.d.ts').ProfileEntityWithId> | undefined} map */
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

/** @param {import('../types.d.ts').PrivateTechProfileData | undefined} techProfile */
function applyPrivateTechInterviewProfile(techProfile) {
  if (!techProfile || typeof techProfile !== 'object') return;
  if (techProfile.stages) {
    /** @type {Record<string, Array<{ syncNoteIds: string[] | null, steps: import('../types.d.ts').NoteStepLike[] | null }>>} */
    const baseStageCheatMeta = {};
    TECH_INTERVIEW_STAGES.forEach((st) => {
      if (st?.id && Array.isArray(st.cheatsheet)) {
        baseStageCheatMeta[st.id] = st.cheatsheet.map((/** @type {import('../types.d.ts').TechCheatItem} */ ch) => ({
          syncNoteIds: Array.isArray(ch?.syncNoteIds) ? ch.syncNoteIds.slice() : null,
          steps: Array.isArray(ch?.steps) ? ch.steps.slice() : null,
        }));
      }
    });
    mergeProfileArrayById(TECH_INTERVIEW_STAGES, techProfile.stages);
    TECH_INTERVIEW_STAGES.forEach((st) => {
      const metaList = st?.id ? baseStageCheatMeta[st.id] : null;
      if (!metaList || !Array.isArray(st.cheatsheet)) return;
      st.cheatsheet.forEach((/** @type {import('../types.d.ts').TechCheatItem} */ ch, /** @type {number} */ idx) => {
        const baseMeta = metaList[idx];
        if (!ch || !baseMeta) return;
        if (!Array.isArray(ch.syncNoteIds) && baseMeta.syncNoteIds) ch.syncNoteIds = baseMeta.syncNoteIds.slice();
        if (!Array.isArray(ch.steps) && baseMeta.steps) ch.steps = baseMeta.steps.slice();
      });
    });
  }
  if (techProfile.cards) mergeProfileArrayById(TECH_INTERVIEW_CARDS, techProfile.cards);
  if (techProfile.theoryRev) reconcileTechTheoryRevision(sessionViewState.techInterview, techProfile.theoryRev, true);
}

/** @param {import('../types.d.ts').PrivateProfileData} profile */
function applyPrivateProfile(profile) {
  if (!profile || typeof profile !== 'object') return;
  runtimeCache.privateProfileData = profile;
  /** @type {Record<string, { syncNoteIds: string[] | null, steps: import('../types.d.ts').NoteStepLike[] | null }>} */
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
  /** @type {Record<string, string[]>} */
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
  const schedEv = profile.scheduledEvent;
  if (schedEv) {
    ensureScheduledEventsState();
    const ev = Array.isArray(state.scheduledEvents)
      ? state.scheduledEvents.find((x) => x.id === (schedEv.id || 'ev-hr-main'))
      : null;
    if (ev) {
      if (ev.title === 'Python Backend Developer (Junior)' && schedEv.title) ev.title = schedEv.title;
      if (ev.company === 'Backend-команда (FastAPI / PostgreSQL)' && schedEv.company) ev.company = schedEv.company;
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
      (item) => item?.deckId && isDeckAllowedInSrsQueue(item.deckId, `${item.deckId}:${item.cardIdx}`)
    );
    if (cardsHubState.duePos >= cardsHubState.dueQueue.length) cardsHubState.duePos = 0;
    /** @type {Record<number, boolean>} */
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

function updateAuthButtonsUI() {
  const isHttp = Boolean(globalThis.location) && (location.protocol === 'http:' || location.protocol === 'https:');
  const isAuth = !!runtimeCache.authStatus?.authenticated;
  const label = isAuth ? 'Выйти из сессии' : 'Войти';
  const sec = document.getElementById('settings-auth-section');
  if (sec) sec.style.display = isHttp ? '' : 'none';
  document.querySelectorAll('[data-auth-action="toggle"]').forEach((btn) => {
    if (!isHttp) {
      btn.style.display = 'none';
      return;
    }
    const lblEl = btn.querySelector('.auth-btn-label');
    if (lblEl) {
      lblEl.textContent = label;
    } else {
      btn.textContent = label;
    }
  });
}

export async function handleAuthToggleAction() {
  if (!globalThis.location || location.protocol === 'file:') return;
  if (runtimeCache.authStatus?.authenticated) {
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
    } catch (_) {
      logRuntimeWarning('domain/auth_profile', _);
    }
    try {
      sessionStorage.removeItem(PRIVATE_PROFILE_SESSION_KEY);
    } catch (_) {
      logRuntimeWarning('domain/auth_profile', _);
    }
    runtimeCache.appliedPrivateProfileSig = '';
    runtimeCache.authStatus.authenticated = false;
    runtimeCache.privateProfileData = null;
    if (runtimeCache.authStatus.site_lock_enabled) {
      window.location.href = '/login';
    } else {
      window.location.reload();
    }
  } else {
    window.location.href = '/login';
  }
}

export function hydrateCachedPrivateProfileSync() {
  if (!globalThis.sessionStorage) return false;
  try {
    const raw = sessionStorage.getItem(PRIVATE_PROFILE_SESSION_KEY);
    if (!raw) return false;
    const prof = JSON.parse(raw);
    if (!prof || typeof prof !== 'object') return false;
    runtimeCache.appliedPrivateProfileSig = raw;
    const needed = ['tech_interview', 'hr_screening', 'boss_tasks'];
    if (needed.every((cid) => isChunkLoaded(cid))) {
      applyPrivateProfile(prof);
    } else {
      ensureChunksLoaded(needed)
        .then(() => {
          applyPrivateProfile(prof);
        })
        .catch((err) => logRuntimeWarning('domain/auth_profile:hydrate', err));
    }
    return true;
  } catch (err) {
    logRuntimeWarning('domain/auth_profile', err);
    return false;
  }
}

/** @param {boolean} [forceReload] */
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
        if (runtimeCache.authStatus) runtimeCache.authStatus.checked = true;
        updateAuthButtonsUI();
        return runtimeCache.authStatus;
      }
      const meData = await meRes.json();
      runtimeCache.authStatus = Object.assign({ checked: true }, meData);
      if (meData.authenticated !== true) {
        try {
          sessionStorage.removeItem(PRIVATE_PROFILE_SESSION_KEY);
        } catch (_) {
          logRuntimeWarning('domain/auth_profile', _);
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
            logRuntimeWarning('domain/auth_profile', _);
          }
          if (nextSig) {
            try {
              sessionStorage.setItem(PRIVATE_PROFILE_SESSION_KEY, nextSig);
            } catch (_) {
              logRuntimeWarning('domain/auth_profile', _);
            }
          }
          const profileChanged = !nextSig || nextSig !== runtimeCache.appliedPrivateProfileSig;
          if (profileChanged) {
            await ensureChunksLoaded(['tech_interview', 'hr_screening', 'boss_tasks']);
            applyPrivateProfile(profData);
            if (nextSig) runtimeCache.appliedPrivateProfileSig = nextSig;
            if (runtimeCache.initialBootRenderedOnce) {
              const _actEl = globalThis.document ? document.activeElement : null;
              const _actTag = _actEl?.tagName ? _actEl.tagName.toLowerCase() : '';
              const _inEditor =
                _actTag === 'textarea' ||
                _actTag === 'input' ||
                Boolean(_actEl?.isContentEditable) ||
                Boolean(
                  Boolean(globalThis.document) &&
                    (document.getElementById('ti-ide-editor') ||
                      document.getElementById('ti-note-feed') ||
                      document.getElementById('ti-active-card'))
                );
              if (_inEditor) {
                requestRenderNav();
              } else if (hasRegisteredRenderer()) {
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
                  requestRenderNav();
                }
              }
            }
          }
        }
      }
      updateAuthButtonsUI();
      return runtimeCache.authStatus;
    } catch (_) {
      if (runtimeCache.authStatus) runtimeCache.authStatus.checked = true;
      updateAuthButtonsUI();
      return runtimeCache.authStatus;
    } finally {
      _authProfileFetchPromise = null;
    }
  })();
  return _authProfileFetchPromise;
}
