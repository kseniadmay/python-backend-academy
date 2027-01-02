import {
  HR_NOTES,
  HR_SCREENING_PATH,
  isLazyChunkHydrated,
  TECH_INTERVIEW_STAGES,
  TECH_INTERVIEW_STORE_KEY,
  TECH_STAGE_LESSON_PLAN,
} from '../../data/chunks_bridge.js';
import { emitScheduleProgressSync, registerTechInterviewStateHooks } from '../core/app_bus.js';
import { NOTE_SRS_SCHEDULE, TECH_INTERVIEW_THEORY_REV, TI_TURBO_SRS_MS } from '../core/constants.js';
import { saveState } from '../core/persistence.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState, sanitizeAcademyKey } from '../core/state_sanitize.js';
import { sessionViewState, state } from '../core/store.js';
import { addDaysToDateKey, dateIsoKey } from '../core/time_and_streak.js';
import { _boostPeekedNoteRefsForTask, _clearOpenedNoteRefsForTask } from './note_resolvers.js';
import { resolveTechTheoryTarget } from './tech_interview_helpers.js';
import { ALL_NOTES_COMBINED } from './tracks.js';
import { awardXp } from './tracks_gamification.js';

/** @param {import('../types.d.ts').TechCheatItem | null | undefined} item */
export function isTechTheoryBaseReadOnPath(item) {
  const ids = item && Array.isArray(item.syncNoteIds) ? item.syncNoteIds.filter(Boolean) : [];
  if (!ids.length || state === undefined || !state || !Array.isArray(state.readNotes)) {
    return { allRead: false, doneCount: 0, totalCount: ids.length };
  }
  const norm = ids.map((k) => (sanitizeAcademyKey ? sanitizeAcademyKey(k, 'К-') : String(k).trim()));
  const readSet = new Set(state.readNotes);
  const doneCount = norm.filter((/** @type {string} */ k) => readSet.has(k)).length;
  return { allRead: doneCount === norm.length, doneCount, totalCount: norm.length };
}

/**
 * @param {string[] | null | undefined} syncIds
 * @param {string=} sourceTag
 */
function syncInterviewNoteIdsToAcademy(syncIds, sourceTag) {
  if (state === undefined || !state) return { anyNewNote: false, stateMutated: false };
  ensureExtendedState();
  state.readNotes = Array.isArray(state.readNotes) ? state.readNotes : [];
  state.completedNoteSteps =
    state.completedNoteSteps && typeof state.completedNoteSteps === 'object' ? state.completedNoteSteps : {};
  state.noteSrs = state.noteSrs && typeof state.noteSrs === 'object' ? state.noteSrs : {};

  const ids = Array.isArray(syncIds) ? syncIds : [];
  const today = dateIsoKey();
  const baseInterval = Array.isArray(NOTE_SRS_SCHEDULE) && NOTE_SRS_SCHEDULE[0] ? NOTE_SRS_SCHEDULE[0] : 1;
  const nextDue = addDaysToDateKey(today, baseInterval);
  const notesPool = ALL_NOTES_COMBINED ? ALL_NOTES_COMBINED : {};

  let anyNewNote = false;
  let stateMutated = false;

  ids.forEach((rawKid) => {
    const kId = sanitizeAcademyKey(rawKid, 'К-');
    if (!kId) return;
    if (!state.readNotes.includes(kId)) {
      state.readNotes.push(kId);
      anyNewNote = true;
      stateMutated = true;
    }
    const noteObj = notesPool[kId];
    const stepsLen = noteObj && Array.isArray(noteObj.steps) && noteObj.steps.length > 0 ? noteObj.steps.length : 1;
    for (let si = 0; si < stepsLen; si++) {
      const stepKey = `${kId}:${si}`;
      if (!state.completedNoteSteps[stepKey]) {
        state.completedNoteSteps[stepKey] = true;
        stateMutated = true;
      }
    }
    if (!state.noteSrs[kId]) {
      state.noteSrs[kId] = {
        step: 0,
        interval: baseInterval,
        lastReview: today,
        dueDate: nextDue,
        reviewCount: 1,
        mastered: false,
        reviewedAt: Date.now(),
        lastSignalAt: Date.now(),
        stepsCountAtRead: stepsLen,
        syncedFrom: sourceTag || 'tech_interview',
        skipNotesReview: true,
      };
      stateMutated = true;
    }
  });

  return { anyNewNote, stateMutated };
}

/** @param {import('../types.d.ts').TechInterviewState | null | undefined} tiState @param {import('../types.d.ts').TechInterviewStageObj | null | undefined} stObj @param {number} theoryIdx @param {import('../types.d.ts').TechCheatItem | null | undefined} item */
export function propagateTechNoteReadToAcademy(tiState, stObj, theoryIdx, item) {
  if (!stObj || !item) return false;
  if (state === undefined || !state) return false;
  if (tiState) {
    tiState.xpAwardedTheory =
      tiState.xpAwardedTheory && typeof tiState.xpAwardedTheory === 'object' ? tiState.xpAwardedTheory : {};
  }

  const syncRes = syncInterviewNoteIdsToAcademy(item.syncNoteIds, 'tech_interview');
  const anyNewNote = syncRes.anyNewNote;
  let stateMutated = syncRes.stateMutated;

  const theoryKey = `${stObj.id}:theory:${theoryIdx}`;
  const alreadyRewarded = Boolean(tiState?.xpAwardedTheory?.[theoryKey]);
  if (!alreadyRewarded) {
    if (tiState) tiState.xpAwardedTheory[theoryKey] = true;
    if (awardXp) {
      awardXp(15);
      stateMutated = true;
    }
  }

  if (stateMutated) {
    runtimeCache.noteSrsStatsMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.srsDailyMemo = null;
    saveState(state);
  }
  return anyNewNote || !alreadyRewarded;
}

/** @param {import('../types.d.ts').NoteObj & { syncNoteIds?: string[] | null } | null | undefined} noteObj */
export function propagateHrNoteReadToAcademy(noteObj) {
  if (!noteObj?.id) return false;
  if (state === undefined || !state) return false;
  ensureExtendedState();
  state.hrReadNotes = state.hrReadNotes && typeof state.hrReadNotes === 'object' ? state.hrReadNotes : {};
  state.hrXpAwardedNotes =
    state.hrXpAwardedNotes && typeof state.hrXpAwardedNotes === 'object' ? state.hrXpAwardedNotes : {};

  let stateMutated = false;
  if (!state.hrReadNotes[noteObj.id]) {
    state.hrReadNotes[noteObj.id] = true;
    stateMutated = true;
  }

  const syncRes = syncInterviewNoteIdsToAcademy(noteObj.syncNoteIds, 'hr_screening');
  if (syncRes.stateMutated) stateMutated = true;

  const alreadyRewarded = Boolean(state.hrXpAwardedNotes[noteObj.id]);
  if (!alreadyRewarded) {
    state.hrXpAwardedNotes[noteObj.id] = true;
    if (awardXp) {
      awardXp(15);
      stateMutated = true;
    }
  }

  if (stateMutated) {
    runtimeCache.noteSrsStatsMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.srsDailyMemo = null;
    saveState(state);
  }
  return syncRes.anyNewNote || !alreadyRewarded;
}

/** @returns {import('../types.d.ts').HrNoteObj[]} */
export function getHrNotesOrderedList() {
  if (HR_NOTES === undefined || !Array.isArray(HR_NOTES)) return [];
  const byId = new Map();
  HR_NOTES.forEach((n) => {
    if (n?.id) byId.set(n.id, n);
  });
  /** @type {import('../types.d.ts').HrNoteObj[]} */
  const ordered = [];
  const seen = new Set();
  if (Array.isArray(HR_SCREENING_PATH)) {
    HR_SCREENING_PATH.forEach((st) => {
      (Array.isArray(st?.noteIds) ? st.noteIds : []).forEach((/** @type {string} */ nid) => {
        if (byId.has(nid) && !seen.has(nid)) {
          ordered.push(byId.get(nid));
          seen.add(nid);
        }
      });
    });
  }
  HR_NOTES.forEach((n) => {
    if (n?.id && !seen.has(n.id)) {
      ordered.push(n);
      seen.add(n.id);
    }
  });
  return ordered;
}

/** @returns {import('../types.d.ts').TechInterviewState} */
export function getDefaultTechInterviewState() {
  return {
    activeMode: 'hr',
    subView: 'path',
    selectedStageId: 'all',
    tasksFilter: 'all',
    activeTaskId: null,
    noteStageId: 'project_defense',
    lessonStageId: 'project_defense',
    lessonStepIdx: 0,
    lessonSectionIdx: 0,
    lessonChunkIdx: 0,
    theoryRev: TECH_INTERVIEW_THEORY_REV,
    readNotes: {},
    readSteps: {},
    readTheorySections: {},
    xpAwardedTheory: {},
    completedStages: {},
    knownCards: {},
    cardRatings: {},
    srs: {},
    cardIndex: 0,
    cardFlipped: false,
    sprintFinished: false,
    cardOrder: null,
    cardOrderFilter: null,
    hidePathKnown: false,
    cardOrderHidePath: false,
    updatedAt: 0,
  };
}

/** @param {unknown} raw @returns {import('../types.d.ts').TechInterviewState} */
export function sanitizeTechInterviewState(raw) {
  const def = getDefaultTechInterviewState();
  const hasRaw = !!(raw && typeof raw === 'object' && !Array.isArray(raw));
  const rawObj = hasRaw ? /** @type {Record<string, unknown>} */ (raw) : null;
  /** @type {import('../types.d.ts').TechInterviewState} */
  const s = rawObj ? Object.assign({}, def, rawObj) : def;
  s.activeMode = s.activeMode === 'tech' ? 'tech' : 'hr';
  s.subView =
    s.subView === 'cards' || s.subView === 'tasks' || s.subView === 'lesson' || s.subView === 'srs'
      ? s.subView
      : s.subView === 'notes'
        ? 'lesson'
        : 'path';
  const tiHydrated = isLazyChunkHydrated('tech_interview') && TECH_INTERVIEW_STAGES.length > 0;
  s.activeTaskId =
    s.activeTaskId !== null && s.activeTaskId !== undefined && !Number.isNaN(parseInt(String(s.activeTaskId), 10))
      ? parseInt(String(s.activeTaskId), 10)
      : null;
  if (tiHydrated) {
    const validStageIds = ['all', 'weak'].concat(TECH_INTERVIEW_STAGES.map((st) => st.id));
    if (!validStageIds.includes(s.selectedStageId)) s.selectedStageId = 'all';
    const validTasksFilters = ['all', 'todo', 'done'].concat(TECH_INTERVIEW_STAGES.map((st) => st.id));
    if (!validTasksFilters.includes(s.tasksFilter)) s.tasksFilter = 'all';
    const stageOnlyIds = TECH_INTERVIEW_STAGES.map((st) => st.id);
    if (!stageOnlyIds.includes(s.noteStageId)) s.noteStageId = stageOnlyIds[0] || 'project_defense';
    if (!stageOnlyIds.includes(s.lessonStageId)) s.lessonStageId = stageOnlyIds[0] || 'project_defense';
  } else {
    if (typeof s.selectedStageId !== 'string' || !s.selectedStageId.trim()) s.selectedStageId = 'all';
    if (typeof s.tasksFilter !== 'string' || !s.tasksFilter.trim()) s.tasksFilter = 'all';
    if (typeof s.noteStageId !== 'string' || !s.noteStageId.trim()) s.noteStageId = 'project_defense';
    if (typeof s.lessonStageId !== 'string' || !s.lessonStageId.trim()) s.lessonStageId = 'project_defense';
  }
  s.lessonStepIdx = Math.max(0, parseInt(String(s.lessonStepIdx), 10) || 0);
  s.lessonSectionIdx = Math.max(0, parseInt(String(s.lessonSectionIdx), 10) || 0);
  s.lessonChunkIdx = Math.max(0, parseInt(String(s.lessonChunkIdx), 10) || 0);
  const rawHasRev = Boolean(rawObj && Object.hasOwn(rawObj, 'theoryRev'));
  s.theoryRev = rawHasRev
    ? Math.max(0, parseInt(String(rawObj?.theoryRev), 10) || 0)
    : hasRaw
      ? 0
      : TECH_INTERVIEW_THEORY_REV;
  s.readNotes =
    s.readNotes && typeof s.readNotes === 'object' && !Array.isArray(s.readNotes) ? Object.assign({}, s.readNotes) : {};
  s.readSteps =
    s.readSteps && typeof s.readSteps === 'object' && !Array.isArray(s.readSteps) ? Object.assign({}, s.readSteps) : {};
  s.readTheorySections =
    s.readTheorySections && typeof s.readTheorySections === 'object' && !Array.isArray(s.readTheorySections)
      ? Object.assign({}, s.readTheorySections)
      : {};
  s.xpAwardedTheory =
    s.xpAwardedTheory && typeof s.xpAwardedTheory === 'object' && !Array.isArray(s.xpAwardedTheory)
      ? Object.assign({}, s.xpAwardedTheory)
      : {};
  s.completedStages =
    s.completedStages && typeof s.completedStages === 'object' && !Array.isArray(s.completedStages)
      ? Object.assign({}, s.completedStages)
      : {};
  s.knownCards =
    s.knownCards && typeof s.knownCards === 'object' && !Array.isArray(s.knownCards)
      ? Object.assign({}, s.knownCards)
      : {};
  s.cardRatings =
    s.cardRatings && typeof s.cardRatings === 'object' && !Array.isArray(s.cardRatings)
      ? Object.assign({}, s.cardRatings)
      : {};
  s.srs = s.srs && typeof s.srs === 'object' && !Array.isArray(s.srs) ? Object.assign({}, s.srs) : {};
  s.cardIndex = Math.max(0, parseInt(String(s.cardIndex), 10) || 0);
  s.cardFlipped = !!s.cardFlipped;
  s.sprintFinished = !!s.sprintFinished;
  s.cardOrder = Array.isArray(s.cardOrder) ? s.cardOrder.slice() : null;
  s.cardOrderFilter = typeof s.cardOrderFilter === 'string' ? s.cardOrderFilter : null;
  s.hidePathKnown = !!s.hidePathKnown;
  s.cardOrderHidePath = !!s.cardOrderHidePath;
  s.updatedAt = Number(s.updatedAt) || 0;
  return s;
}

/** @param {import('../types.d.ts').TechInterviewState | null | undefined} tiState @param {number} targetRev @param {boolean=} persist */
export function reconcileTechTheoryRevision(tiState, targetRev, persist) {
  if (!tiState || typeof tiState !== 'object') return false;
  const minRev = Math.max(TECH_INTERVIEW_THEORY_REV, parseInt(String(targetRev), 10) || 0);
  const curRev = Math.max(0, parseInt(String(tiState.theoryRev), 10) || 0);
  if (curRev >= minRev) return false;

  // Сбрасываем только отметки прочитанности обновлённых конспектов техсобеса,
  // сохраняя изученные карточки, задачи IDE, SRS карточек/задач и xpAwardedTheory.
  tiState.readNotes = {};
  tiState.readTheorySections = {};
  tiState.completedStages = {};
  /** @type {Record<string, boolean>} */
  const nextReadSteps = {};
  Object.keys(tiState.readSteps || {}).forEach((k) => {
    if (tiState.readSteps[k] && !String(k).includes(':theory:')) {
      nextReadSteps[k] = true;
    }
  });
  tiState.readSteps = nextReadSteps;
  if (tiState.srs && typeof tiState.srs === 'object') {
    Object.keys(tiState.srs).forEach((k) => {
      if (String(k).startsWith('theory:')) {
        delete tiState.srs[k];
      }
    });
  }
  tiState.lessonSectionIdx = 0;
  tiState.lessonChunkIdx = 0;
  tiState.theoryRev = minRev;
  if (persist) {
    saveTechInterviewState(tiState);
  }
  return true;
}

export function loadTechInterviewState() {
  try {
    const raw = localStorage.getItem(TECH_INTERVIEW_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const st = sanitizeTechInterviewState(parsed);
      if (reconcileTechTheoryRevision(st, TECH_INTERVIEW_THEORY_REV, false)) {
        try {
          localStorage.setItem(TECH_INTERVIEW_STORE_KEY, JSON.stringify(st));
        } catch (_e2) {
          logRuntimeWarning('domain/tech_interview_srs', _e2);
        }
      }
      return st;
    }
  } catch (_e) {
    logRuntimeWarning('domain/tech_interview_srs', _e);
  }
  return getDefaultTechInterviewState();
}

/**
 * @param {import('../types.d.ts').TechInterviewState | Record<string, unknown> | null=} nextState
 * @param {boolean=} skipSync
 */
export function saveTechInterviewState(nextState, skipSync) {
  const target = sanitizeTechInterviewState(nextState || sessionViewState.techInterview);
  target.updatedAt = Date.now();
  sessionViewState.techInterview = target;
  try {
    localStorage.setItem(TECH_INTERVIEW_STORE_KEY, JSON.stringify(target));
  } catch (_e) {
    logRuntimeWarning('domain/tech_interview_srs', _e);
  }
  if (!skipSync) emitScheduleProgressSync();
  return target;
}

/**
 * @param {string=} itemType
 * @param {string=} itemKey
 */
export function resolveTiTurboItemType(itemType, itemKey) {
  if (itemType === 'task' || itemType === 'card' || itemType === 'theory') return itemType;
  const k = String(itemKey || '');
  if (k.startsWith('task:')) return 'task';
  if (k.startsWith('theory:')) return 'theory';
  return 'card';
}

/**
 * @param {number} now
 * @param {number} intervalMs
 */
function computeTiTurboNextDue(now, intervalMs) {
  if (intervalMs < TI_TURBO_SRS_MS.d1) return now + intervalMs;
  const days = Math.max(1, Math.round(intervalMs / TI_TURBO_SRS_MS.d1));
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** @param {import('../types.d.ts').TechTurboSrsEntry | null | undefined} entry @param {string} grade @param {string} itemType */
function computeTiTurboNext(entry, grade, itemType) {
  const isTask = itemType === 'task';
  const reps = entry ? Number(entry.reps) || 0 : 0;
  const prevMs = entry ? Number(entry.intervalMs) || 0 : 0;
  const goodLadder = [TI_TURBO_SRS_MS.d1, TI_TURBO_SRS_MS.d3, TI_TURBO_SRS_MS.d6, TI_TURBO_SRS_MS.d12];

  if (grade === 'again') {
    return {
      intervalMs: isTask ? TI_TURBO_SRS_MS.d1 : TI_TURBO_SRS_MS.min10,
      reps: 0,
    };
  }

  if (grade === 'hard') {
    if (isTask) {
      if (reps <= 0) return { intervalMs: TI_TURBO_SRS_MS.d1, reps: 1 };
      const idx = Math.max(0, Math.min(goodLadder.length - 2, reps - 1));
      return { intervalMs: goodLadder[idx], reps: idx + 1 };
    }
    if (reps <= 0) return { intervalMs: TI_TURBO_SRS_MS.h4, reps: 0 };
    const idx = Math.max(0, Math.min(goodLadder.length - 2, reps - 1));
    return { intervalMs: goodLadder[idx], reps: idx + 1 };
  }

  if (grade === 'easy') {
    const easyLadder = isTask
      ? [TI_TURBO_SRS_MS.d3, TI_TURBO_SRS_MS.d7, TI_TURBO_SRS_MS.d14]
      : [TI_TURBO_SRS_MS.d2, TI_TURBO_SRS_MS.d5, TI_TURBO_SRS_MS.d12];
    const idx = Math.min(reps, easyLadder.length - 1);
    return { intervalMs: easyLadder[idx], reps: Math.min(goodLadder.length, reps + 1) };
  }

  // good: 1 -> 3 -> 6 -> 12 дн. (cards/cheatsheets & IDE tasks)
  let idx = Math.min(reps, goodLadder.length - 1);
  if (reps > 0) {
    while (idx < goodLadder.length - 1 && goodLadder[idx] <= prevMs) {
      idx += 1;
    }
  }
  return { intervalMs: goodLadder[idx], reps: Math.min(goodLadder.length, idx + 1) };
}

/**
 * @param {import('../types.d.ts').TechTurboSrsEntry | null | undefined} entry
 * @param {number=} now
 */
export function isTechTurboSrsLocked(entry, now) {
  const ts = typeof now === 'number' && now > 0 ? now : Date.now();
  return Boolean(entry && Number(entry.nextDue) > ts);
}
/** @param {import('../types.d.ts').TechInterviewState | null | undefined} tiState @param {string} itemKey @param {string} grade @param {string=} itemType @returns {import('../types.d.ts').TechTurboSrsEntry | null} */
export function recordTechTurboSrs(tiState, itemKey, grade, itemType) {
  if (!tiState || !itemKey) return null;
  tiState.srs = tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const prev = tiState.srs[itemKey] || null;
  const now = Date.now();
  if (isTechTurboSrsLocked(prev, now)) {
    return Object.assign({}, prev, { _locked: true });
  }
  const resolvedType = resolveTiTurboItemType(itemType, itemKey);
  const nextPlan = computeTiTurboNext(prev, grade, resolvedType);
  const nextEntry = {
    grade,
    reps: nextPlan.reps,
    lapses: (prev ? Number(prev.lapses) || 0 : 0) + (grade === 'again' ? 1 : 0),
    intervalMs: nextPlan.intervalMs,
    nextDue: computeTiTurboNextDue(now, nextPlan.intervalMs),
    updatedAt: now,
  };
  tiState.srs[itemKey] = nextEntry;
  if (resolvedType === 'task') {
    const turboTaskId = String(itemKey).replace(/^task:/, '');
    if (turboTaskId) {
      if (grade === 'again' || grade === 'hard') {
        try {
          _boostPeekedNoteRefsForTask(turboTaskId, true);
        } catch (_e) {
          logRuntimeWarning('domain/tech_interview_srs', _e);
        }
      } else {
        try {
          _clearOpenedNoteRefsForTask(turboTaskId);
        } catch (_e) {
          logRuntimeWarning('domain/tech_interview_srs', _e);
        }
      }
    }
  }
  return nextEntry;
}

/** @param {import('../types.d.ts').TechTurboSrsEntry | null | undefined} entry */
export function hasTechTheoryErrorTrigger(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const fc = Array.isArray(entry.failedCards) ? entry.failedCards.length : 0;
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const pr = Number(entry.pressure) || 0;
  return Boolean(entry.errorTriggered || fc > 0 || ft > 0 || pr >= 1.0);
}

/**
 * @param {import('../types.d.ts').TechInterviewState | null | undefined} tiState
 * @param {string} cardId
 * @param {string} grade
 * @param {string=} fallbackStageId
 * @param {number=} fallbackTheoryIdx
 */
export function syncTechTheorySrsFromCardRating(tiState, cardId, grade, fallbackStageId, fallbackTheoryIdx) {
  if (!tiState || !cardId) return null;
  const target = resolveTechTheoryTarget('card', cardId, fallbackStageId, fallbackTheoryIdx);
  if (!target) return null;
  tiState.srs = tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const key = target.theoryKey;
  const cid = String(cardId);
  const now = Date.now();

  // Самоисцеление при «Хорошо» / «Легко»
  if (grade === 'good' || grade === 'easy') {
    const entry = tiState.srs[key];
    if (!entry) return { triggered: false, newlyTriggered: false, healed: false, theoryKey: key };
    const failedCards = Array.isArray(entry.failedCards)
      ? entry.failedCards.filter((/** @type {string} */ k) => k !== cid)
      : [];
    const partialCards = Array.isArray(entry.partialCards)
      ? entry.partialCards.filter((/** @type {string} */ k) => k !== cid)
      : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.updatedAt = now;
    const stillTriggered = failedCards.length > 0 || failedTasks.length > 0 || pressure >= 1.0;
    if (!stillTriggered) {
      entry.errorTriggered = false;
      entry.nextDue = 0;
    }
    return { triggered: !!entry.errorTriggered, newlyTriggered: false, healed: !stillTriggered, theoryKey: key };
  }

  // Ошибка («Снова») или затруднение («Трудно»)
  if (grade === 'again' || grade === 'hard') {
    let entry = tiState.srs[key];
    if (!entry || typeof entry !== 'object') {
      entry = {
        grade: grade,
        reps: 0,
        lapses: 0,
        intervalMs: TI_TURBO_SRS_MS.min10,
        nextDue: 0,
        failedCards: [],
        partialCards: [],
        failedTasks: [],
        pressure: 0,
        errorTriggered: false,
        updatedAt: now,
      };
      tiState.srs[key] = entry;
    }
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    if (grade === 'again') {
      if (!failedCards.includes(cid)) failedCards.push(cid);
      const pIdx = partialCards.indexOf(cid);
      if (pIdx >= 0) partialCards.splice(pIdx, 1);
    } else {
      if (!failedCards.includes(cid) && !partialCards.includes(cid)) partialCards.push(cid);
    }
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.updatedAt = now;

    const planMap = /** @type {Record<string, import('../types.d.ts').TechStageLessonSlot[]>} */ (
      TECH_STAGE_LESSON_PLAN
    );
    const plan = planMap && Array.isArray(planMap[target.stageId]) ? planMap[target.stageId] : [];
    const slot = plan[target.theoryIdx] || null;
    const slotCardsCount = slot && Array.isArray(slot.cards) ? slot.cards.length : 0;
    const cardEntry = tiState.srs['card:' + cid] || null;
    const isLeech = Boolean(cardEntry && (Number(cardEntry.lapses) || 0) >= 2);
    const shouldTrigger =
      failedCards.length > 0 ||
      pressure >= 1.0 ||
      (grade === 'hard' && slotCardsCount <= 1) ||
      isLeech ||
      failedTasks.length > 0;
    if (shouldTrigger) {
      const wasTriggered = !!entry.errorTriggered;
      entry.errorTriggered = true;
      entry.nextDue = now;
      entry.grade = grade;
      return { triggered: true, newlyTriggered: !wasTriggered, healed: false, theoryKey: key };
    }
    return { triggered: false, newlyTriggered: false, healed: false, theoryKey: key };
  }
  return null;
}

/**
 * @param {unknown} incoming
 * @param {{ replace?: boolean }=} opts
 */
function _mergeOrReplaceTechInterviewIncoming(incoming, opts) {
  if (!incoming || typeof incoming !== 'object') return false;
  const cur = loadTechInterviewState();
  const prevSig = JSON.stringify(Object.assign({}, cur, { updatedAt: 0 }));
  const next = opts?.replace ? sanitizeTechInterviewState(incoming) : _mergeTechInterviewBase(cur, incoming);
  const nextSig = JSON.stringify(Object.assign({}, next, { updatedAt: 0 }));
  if (!opts?.replace && prevSig === nextSig) return false;
  saveTechInterviewState(next, true);
  return true;
}

/** @param {unknown} baseRaw @param {unknown} incRaw */
function _mergeTechInterviewBase(baseRaw, incRaw) {
  const a = sanitizeTechInterviewState(baseRaw);
  const b = sanitizeTechInterviewState(incRaw);
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  /** @type {import('../types.d.ts').TechInterviewState} */
  const merged = Object.assign({}, bNewer ? b : a);
  const maxRev = Math.max(a.theoryRev || 0, b.theoryRev || 0, TECH_INTERVIEW_THEORY_REV);
  const useA = (a.theoryRev || 0) === maxRev;
  const useB = (b.theoryRev || 0) === maxRev;
  merged.theoryRev = maxRev;
  /** @type {Array<'completedStages' | 'readNotes' | 'readTheorySections'>} */
  const fields = ['completedStages', 'readNotes', 'readTheorySections'];
  fields.forEach((field) => {
    /** @type {Record<string, boolean>} */
    const out = {};
    if (useA)
      Object.keys(a[field] || {}).forEach((k) => {
        if (a[field][k]) out[k] = true;
      });
    if (useB)
      Object.keys(b[field] || {}).forEach((k) => {
        if (b[field][k]) out[k] = true;
      });
    merged[field] = out;
  });
  merged.readSteps = {};
  Object.keys(a.readSteps || {}).forEach((k) => {
    if (a.readSteps[k] && (useA || !String(k).includes(':theory:'))) merged.readSteps[k] = true;
  });
  Object.keys(b.readSteps || {}).forEach((k) => {
    if (b.readSteps[k] && (useB || !String(k).includes(':theory:'))) merged.readSteps[k] = true;
  });
  merged.xpAwardedTheory = Object.assign({}, a.xpAwardedTheory || {}, b.xpAwardedTheory || {});
  merged.srs = {};
  Object.keys(a.srs || {}).forEach((k) => {
    if (useA || !String(k).startsWith('theory:')) merged.srs[k] = a.srs[k];
  });
  Object.keys(b.srs || {}).forEach((k) => {
    if (useB || !String(k).startsWith('theory:')) merged.srs[k] = b.srs[k];
  });
  merged.knownCards = Object.assign({}, a.knownCards || {}, b.knownCards || {});
  merged.cardRatings = Object.assign({}, a.cardRatings || {}, b.cardRatings || {});
  merged.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0) || Date.now();
  return sanitizeTechInterviewState(merged);
}

function _resetTechInterviewStore() {
  try {
    localStorage.removeItem(TECH_INTERVIEW_STORE_KEY);
  } catch (_e) {
    logRuntimeWarning('domain/tech_interview_srs', _e);
  }
  sessionViewState.techInterview = getDefaultTechInterviewState();
}

export function initTechInterviewState() {
  sessionViewState.techInterview = loadTechInterviewState();
  return sessionViewState.techInterview;
}

registerTechInterviewStateHooks({
  getSnapshot: loadTechInterviewState,
  mergeIncoming: _mergeOrReplaceTechInterviewIncoming,
  reset: _resetTechInterviewStore,
});
