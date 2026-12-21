import {
  HR_KEYWORD_CARDS,
  HR_NOTES,
  HR_PITCH_TEMPLATE,
  HR_PITCH_TEMPLATE_MALE,
  HR_PRACTICE_TASKS,
  HR_SCREENING_PATH,
} from '../../data/hr_screening_data.js';
import {
  TECH_INTERVIEW_CARDS,
  TECH_INTERVIEW_STAGES,
  TECH_INTERVIEW_STORE_KEY,
  TECH_STAGE_LESSON_PLAN,
  TECH_STAGE_TASK_IDS,
  TECH_STAGE_TASK_TITLES,
} from '../../data/tech_interview_data.js';
import { playSound } from '../core/audio.js';
import {
  NOTE_SRS_SCHEDULE,
  PRIVATE_PROFILE_SESSION_KEY,
  TECH_INTERVIEW_THEORY_REV,
  TI_TURBO_SRS_MS,
} from '../core/constants.js';
import { renderTrustedHtml } from '../core/html.js';
import { getIdeSolvedMap, saveState } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState, sanitizeAcademyKey, sanitizeCardKey } from '../core/state_sanitize.js';
import { mockInterviewState, set_techInterviewState, state, techInterviewState } from '../core/store.js';
import { applyPrivateProfile, renderTiTopInstant } from '../core/sync.js';
import { addDaysToDateKey, dateIsoKey, todayStr } from '../core/time_and_streak.js';
import { showToast } from '../ui/effects.js';
import { _boostPeekedNoteRefsForTask, _clearOpenedNoteRefsForTask } from '../ui/zen_ide.js';
import { render } from '../views/router.js';
import {
  buildTechTheoryErrorReasonText,
  buildTiBudgetNudgeHTML,
  formatTiTimerClock,
  resolveTechTheoryTarget,
} from '../views/tech_interview_view.js';
import { ALL_NOTES_COMBINED, awardXp } from './tracks.js';

export function isTechTheoryBaseReadOnPath(item) {
  const ids = item && Array.isArray(item.syncNoteIds) ? item.syncNoteIds.filter(Boolean) : [];
  if (!ids.length || state === undefined || !state || !Array.isArray(state.readNotes)) {
    return { allRead: false, doneCount: 0, totalCount: ids.length };
  }
  const norm = ids.map((k) => (sanitizeAcademyKey ? sanitizeAcademyKey(k, 'К-') : String(k).trim()));
  const readSet = new Set(state.readNotes);
  const doneCount = norm.filter((k) => readSet.has(k)).length;
  return { allRead: doneCount === norm.length, doneCount, totalCount: norm.length };
}

export function syncInterviewNoteIdsToAcademy(syncIds, sourceTag) {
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
        stepsCountAtRead: stepsLen,
        syncedFrom: sourceTag || 'tech_interview',
        skipNotesReview: true,
      };
      stateMutated = true;
    }
  });

  return { anyNewNote, stateMutated };
}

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
  const alreadyRewarded = Boolean(tiState && tiState.xpAwardedTheory && tiState.xpAwardedTheory[theoryKey]);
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

export function propagateHrNoteReadToAcademy(noteObj) {
  if (!noteObj || !noteObj.id) return false;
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

export function getHrNotesOrderedList() {
  if (HR_NOTES === undefined || !Array.isArray(HR_NOTES)) return [];
  const byId = new Map();
  HR_NOTES.forEach((n) => {
    if (n && n.id) byId.set(n.id, n);
  });
  const ordered = [];
  const seen = new Set();
  if (Array.isArray(HR_SCREENING_PATH)) {
    HR_SCREENING_PATH.forEach((st) => {
      (Array.isArray(st && st.noteIds) ? st.noteIds : []).forEach((nid) => {
        if (byId.has(nid) && !seen.has(nid)) {
          ordered.push(byId.get(nid));
          seen.add(nid);
        }
      });
    });
  }
  HR_NOTES.forEach((n) => {
    if (n && n.id && !seen.has(n.id)) {
      ordered.push(n);
      seen.add(n.id);
    }
  });
  return ordered;
}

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

export function sanitizeTechInterviewState(raw) {
  const def = getDefaultTechInterviewState();
  const hasRaw = !!(raw && typeof raw === 'object' && !Array.isArray(raw));
  const s = hasRaw ? Object.assign({}, def, raw) : def;
  s.activeMode = s.activeMode === 'tech' ? 'tech' : 'hr';
  s.subView =
    s.subView === 'cards' || s.subView === 'tasks' || s.subView === 'lesson' || s.subView === 'srs'
      ? s.subView
      : s.subView === 'notes'
        ? 'lesson'
        : 'path';
  const validStageIds = ['all', 'weak'].concat(TECH_INTERVIEW_STAGES.map((st) => st.id));
  if (!validStageIds.includes(s.selectedStageId)) s.selectedStageId = 'all';
  const validTasksFilters = ['all', 'todo', 'done'].concat(TECH_INTERVIEW_STAGES.map((st) => st.id));
  if (!validTasksFilters.includes(s.tasksFilter)) s.tasksFilter = 'all';
  s.activeTaskId =
    s.activeTaskId !== null && s.activeTaskId !== undefined && !isNaN(parseInt(s.activeTaskId, 10))
      ? parseInt(s.activeTaskId, 10)
      : null;
  const stageOnlyIds = TECH_INTERVIEW_STAGES.map((st) => st.id);
  if (!stageOnlyIds.includes(s.noteStageId)) s.noteStageId = stageOnlyIds[0] || 'project_defense';
  if (!stageOnlyIds.includes(s.lessonStageId)) s.lessonStageId = stageOnlyIds[0] || 'project_defense';
  s.lessonStepIdx = Math.max(0, parseInt(s.lessonStepIdx, 10) || 0);
  s.lessonSectionIdx = Math.max(0, parseInt(s.lessonSectionIdx, 10) || 0);
  s.lessonChunkIdx = Math.max(0, parseInt(s.lessonChunkIdx, 10) || 0);
  const rawHasRev = hasRaw && Object.prototype.hasOwnProperty.call(raw, 'theoryRev');
  s.theoryRev = rawHasRev ? Math.max(0, parseInt(raw.theoryRev, 10) || 0) : hasRaw ? 0 : TECH_INTERVIEW_THEORY_REV;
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
  s.cardIndex = Math.max(0, parseInt(s.cardIndex, 10) || 0);
  s.cardFlipped = !!s.cardFlipped;
  s.sprintFinished = !!s.sprintFinished;
  s.cardOrder = Array.isArray(s.cardOrder) ? s.cardOrder.slice() : null;
  s.cardOrderFilter = typeof s.cardOrderFilter === 'string' ? s.cardOrderFilter : null;
  s.hidePathKnown = !!s.hidePathKnown;
  s.cardOrderHidePath = !!s.cardOrderHidePath;
  s.updatedAt = Number(s.updatedAt) || 0;
  return s;
}

export function reconcileTechTheoryRevision(tiState, targetRev, persist) {
  if (!tiState || typeof tiState !== 'object') return false;
  const minRev = Math.max(TECH_INTERVIEW_THEORY_REV, parseInt(targetRev, 10) || 0);
  const curRev = Math.max(0, parseInt(tiState.theoryRev, 10) || 0);
  if (curRev >= minRev) return false;

  // Сбрасываем только отметки прочитанности обновлённых конспектов техсобеса,
  // сохраняя изученные карточки, задачи IDE, SRS карточек/задач и xpAwardedTheory.
  tiState.readNotes = {};
  tiState.readTheorySections = {};
  tiState.completedStages = {};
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

export function saveTechInterviewState(nextState) {
  const target = sanitizeTechInterviewState(nextState || techInterviewState);
  target.updatedAt = Date.now();
  set_techInterviewState(target);
  try {
    localStorage.setItem(TECH_INTERVIEW_STORE_KEY, JSON.stringify(target));
  } catch (_e) {
    logRuntimeWarning('domain/tech_interview_srs', _e);
  }
  return target;
}

export function resolveTiTurboItemType(itemType, itemKey) {
  if (itemType === 'task' || itemType === 'card' || itemType === 'theory') return itemType;
  const k = String(itemKey || '');
  if (k.startsWith('task:')) return 'task';
  if (k.startsWith('theory:')) return 'theory';
  return 'card';
}

export function computeTiTurboNextDue(now, intervalMs) {
  if (intervalMs < TI_TURBO_SRS_MS.d1) return now + intervalMs;
  const days = Math.max(1, Math.round(intervalMs / TI_TURBO_SRS_MS.d1));
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

export function computeTiTurboNext(entry, grade, itemType) {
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

  // good: 1d -> 3d -> 6d -> 12d (cards/cheatsheets & IDE tasks)
  let idx = Math.min(reps, goodLadder.length - 1);
  if (reps > 0) {
    while (idx < goodLadder.length - 1 && goodLadder[idx] <= prevMs) {
      idx += 1;
    }
  }
  return { intervalMs: goodLadder[idx], reps: Math.min(goodLadder.length, idx + 1) };
}

export function isTechTurboSrsLocked(entry, now) {
  const ts = typeof now === 'number' && now > 0 ? now : Date.now();
  return Boolean(entry && Number(entry.nextDue) > ts);
}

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

export function hasTechTheoryErrorTrigger(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const fc = Array.isArray(entry.failedCards) ? entry.failedCards.length : 0;
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const pr = Number(entry.pressure) || 0;
  return Boolean(entry.errorTriggered || fc > 0 || ft > 0 || pr >= 1.0);
}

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
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.filter((k) => k !== cid) : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.filter((k) => k !== cid) : [];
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

    const plan =
      TECH_STAGE_LESSON_PLAN && Array.isArray(TECH_STAGE_LESSON_PLAN[target.stageId])
        ? TECH_STAGE_LESSON_PLAN[target.stageId]
        : [];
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

export function syncTechTheorySrsFromTaskEvent(tiState, taskId, outcome, fallbackStageId, fallbackTheoryIdx) {
  if (!tiState || taskId === null || typeof taskId === 'undefined' || taskId === '') return null;
  const target = resolveTechTheoryTarget('task', taskId, fallbackStageId, fallbackTheoryIdx);
  if (!target) return null;
  tiState.srs = tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const key = target.theoryKey;
  const tidStr = String(taskId);
  const now = Date.now();

  if (outcome === 'good' || outcome === 'easy') {
    const entry = tiState.srs[key];
    if (!entry) return { triggered: false, newlyTriggered: false, healed: false, theoryKey: key };
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.filter((k) => k !== tidStr) : [];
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

  if (outcome === 'again' || outcome === 'hard' || outcome === 'fail') {
    let entry = tiState.srs[key];
    if (!entry || typeof entry !== 'object') {
      entry = {
        grade: outcome === 'fail' ? 'again' : outcome,
        reps: 0,
        lapses: 0,
        intervalMs: TI_TURBO_SRS_MS.min10,
        nextDue: now,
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
    if (!failedTasks.includes(tidStr)) failedTasks.push(tidStr);
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    const wasTriggered = !!entry.errorTriggered;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.errorTriggered = true;
    entry.nextDue = now;
    entry.grade = outcome === 'fail' ? 'again' : outcome;
    entry.updatedAt = now;
    return { triggered: true, newlyTriggered: !wasTriggered, healed: false, theoryKey: key };
  }
  return null;
}

export function collectTechTurboSrsDue(tiState) {
  const srsMap = tiState && tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const now = Date.now();
  const due = [];
  const upcoming = [];
  let totalScheduled = 0;
  let nextUpcoming = 0;

  (TECH_INTERVIEW_STAGES || []).forEach((st) => {
    const steps = getTechLessonSteps(st);
    steps.forEach((s, sIdx) => {
      let key = '';
      let kind = '';
      let title = '';
      let taskId = null;
      if (s.type === 'theory') {
        key = `theory:${st.id}:${s.theoryIdx}`;
        kind = 'theory';
        title = s.title || 'Конспект';
      } else if (s.type === 'card' && s.card) {
        key = `card:${s.card.id}`;
        kind = 'card';
        title = String(s.card.q || 'Карточка')
          .replace(/<[^>]+>/g, '')
          .replace(/`+/g, '')
          .trim();
      } else if (s.type === 'ide_task' && s.task) {
        key = `task:${s.task.id}`;
        kind = 'task';
        taskId = Number(s.task.id);
        title = s.task.title || 'Задача IDE';
      } else {
        return;
      }
      const entry = srsMap[key];
      if (!entry || !entry.nextDue) return;
      if (kind === 'theory' && !hasTechTheoryErrorTrigger(entry)) return;
      totalScheduled += 1;
      const payload = {
        stageId: st.id,
        stageNum: st.stepNum,
        stepIdx: sIdx,
        kind,
        key,
        taskId,
        title: title,
        nextDue: entry.nextDue,
        reasonText: kind === 'theory' ? buildTechTheoryErrorReasonText(entry) : '',
      };
      if (entry.nextDue <= now) {
        due.push(payload);
      } else {
        upcoming.push(payload);
        if (!nextUpcoming || entry.nextDue < nextUpcoming) {
          nextUpcoming = entry.nextDue;
        }
      }
    });
  });

  due.sort((a, b) => a.nextDue - b.nextDue);
  upcoming.sort((a, b) => a.nextDue - b.nextDue);
  return { due, upcoming, totalScheduled, nextUpcoming, now };
}

export function advanceTechSrsStream(tiState) {
  const ti = tiState || techInterviewState || loadTechInterviewState();
  const info = collectTechTurboSrsDue(ti);
  if (!info.due.length) {
    ti._fromSrsQueue = false;
    ti._srsStreamTotal = 0;
    ti._srsStreamDone = 0;
    ti.subView = 'path';
    ti.lessonSectionIdx = 0;
    ti.lessonChunkIdx = 0;
    ti.cardFlipped = false;
    saveTechInterviewState(ti);
    showToast('Вся очередь повторения пройдена', 'success');
    playSound('success');
    renderTiTopInstant();
    return;
  }
  const nextItem = info.due[0];
  const openNext = () => {
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === nextItem.stageId) || TECH_INTERVIEW_STAGES[0];
    let targetIdx = nextItem.stepIdx;
    if (nextItem.kind === 'task' && nextItem.taskId !== null) {
      const stepsNow = getTechLessonSteps(stObj);
      const foundIdx = stepsNow.findIndex(
        (s) => s.type === 'ide_task' && s.task && Number(s.task.id) === nextItem.taskId
      );
      if (foundIdx >= 0) targetIdx = foundIdx;
    }
    ti.subView = 'lesson';
    ti.lessonStageId = nextItem.stageId;
    ti.lessonStepIdx = Math.max(0, targetIdx);
    ti.lessonSectionIdx = 0;
    ti.lessonChunkIdx = 0;
    ti.cardFlipped = false;
    ti._fromSrsQueue = true;
    saveTechInterviewState(ti);
    renderTiTopInstant();
  };
  if (
    nextItem.kind === 'task' &&
    nextItem.taskId !== null &&
    (!runtimeCache.ideTasksReady || !IDE_TASKS_BY_ID || !IDE_TASKS_BY_ID[nextItem.taskId])
  ) {
    ensureIdeTasksLoaded().then(openNext).catch(openNext);
  } else {
    openNext();
  }
}

export function mergeTechInterviewStates(baseRaw, incomingRaw) {
  const a = sanitizeTechInterviewState(baseRaw);
  const b = sanitizeTechInterviewState(incomingRaw);
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  const merged = Object.assign({}, bNewer ? b : a);
  const maxRev = Math.max(a.theoryRev || 0, b.theoryRev || 0, TECH_INTERVIEW_THEORY_REV);
  const useATheory = (a.theoryRev || 0) === maxRev;
  const useBTheory = (b.theoryRev || 0) === maxRev;
  merged.theoryRev = maxRev;

  merged.completedStages = {};
  if (useATheory) {
    Object.keys(a.completedStages || {}).forEach((k) => {
      if (a.completedStages[k]) merged.completedStages[k] = true;
    });
  }
  if (useBTheory) {
    Object.keys(b.completedStages || {}).forEach((k) => {
      if (b.completedStages[k]) merged.completedStages[k] = true;
    });
  }

  merged.readNotes = {};
  if (useATheory) {
    Object.keys(a.readNotes || {}).forEach((k) => {
      if (a.readNotes[k]) merged.readNotes[k] = true;
    });
  }
  if (useBTheory) {
    Object.keys(b.readNotes || {}).forEach((k) => {
      if (b.readNotes[k]) merged.readNotes[k] = true;
    });
  }

  merged.readTheorySections = {};
  if (useATheory) {
    Object.keys(a.readTheorySections || {}).forEach((k) => {
      if (a.readTheorySections[k]) merged.readTheorySections[k] = true;
    });
  }
  if (useBTheory) {
    Object.keys(b.readTheorySections || {}).forEach((k) => {
      if (b.readTheorySections[k]) merged.readTheorySections[k] = true;
    });
  }

  merged.readSteps = {};
  Object.keys(a.readSteps || {}).forEach((k) => {
    if (!a.readSteps[k]) return;
    if (String(k).includes(':theory:') && !useATheory) return;
    merged.readSteps[k] = true;
  });
  Object.keys(b.readSteps || {}).forEach((k) => {
    if (!b.readSteps[k]) return;
    if (String(k).includes(':theory:') && !useBTheory) return;
    merged.readSteps[k] = true;
  });

  merged.xpAwardedTheory = Object.assign({}, a.xpAwardedTheory || {});
  Object.keys(b.xpAwardedTheory || {}).forEach((k) => {
    if (b.xpAwardedTheory[k]) merged.xpAwardedTheory[k] = true;
  });

  merged.srs = {};
  Object.keys(a.srs || {}).forEach((k) => {
    if (String(k).startsWith('theory:') && !useATheory) return;
    merged.srs[k] = a.srs[k];
  });
  Object.keys(b.srs || {}).forEach((k) => {
    if (String(k).startsWith('theory:') && !useBTheory) return;
    merged.srs[k] = b.srs[k];
  });

  merged.knownCards = Object.assign({}, a.knownCards || {}, b.knownCards || {});
  Object.keys(a.knownCards || {}).forEach((k) => {
    if (a.knownCards[k] === true && !(b.knownCards && b.knownCards[k] === true && bNewer)) {
      if (!(b.knownCards && Object.prototype.hasOwnProperty.call(b.knownCards, k) && bNewer)) {
        merged.knownCards[k] = true;
      }
    }
  });
  merged.cardRatings = Object.assign({}, a.cardRatings || {}, b.cardRatings || {});
  merged.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0) || Date.now();
  return sanitizeTechInterviewState(merged);
}

export function resetInterviewToPathRoot(nextMode) {
  const tiSt = techInterviewState ? techInterviewState : loadTechInterviewState();
  if (tiSt) {
    if (nextMode === 'tech' || nextMode === 'hr') {
      tiSt.activeMode = nextMode;
    }
    tiSt.subView = 'path';
    tiSt.sprintFinished = false;
    saveTechInterviewState(tiSt);
  }
  if (mockInterviewState) {
    mockInterviewState.tab = 'hr';
    mockInterviewState.hrSubTab = 'path';
  }
}

export function getHrStageCardCats(st) {
  return st && Array.isArray(st.cardCats) && st.cardCats.length ? st.cardCats : st && st.cardCat ? [st.cardCat] : [];
}

export function getHrStageCards(st) {
  if (st && Array.isArray(st.cardIds) && st.cardIds.length) {
    return HR_KEYWORD_CARDS.filter((c) => st.cardIds.includes(c.id));
  }
  const cats = getHrStageCardCats(st);
  return HR_KEYWORD_CARDS.filter((c) => cats.includes(c.cat));
}

export function getHrStageFilterKey(st) {
  return getHrStageCardCats(st).join(',');
}

export function getTechStageCards(stageId) {
  return TECH_INTERVIEW_CARDS.filter((c) => c.stageId === stageId);
}

export function getTechInterviewStats() {
  const ti = techInterviewState || loadTechInterviewState();
  const knownMap = ti.knownCards || {};
  const readNotesMap = ti.readNotes || {};
  const completedStagesMap = ti.completedStages || {};
  const totalCards = TECH_INTERVIEW_CARDS.length;
  const doneCards = TECH_INTERVIEW_CARDS.filter((c) => knownMap[c.id] === true).length;
  const weakCount = TECH_INTERVIEW_CARDS.filter((c) => knownMap[c.id] === false).length;
  const totalNotes = TECH_INTERVIEW_STAGES.length;
  const doneNotes = TECH_INTERVIEW_STAGES.filter((st) => !!readNotesMap[st.id]).length;
  const totalStages = TECH_INTERVIEW_STAGES.length;
  const doneStages = TECH_INTERVIEW_STAGES.filter((st) => {
    if (completedStagesMap[st.id]) return true;
    const stCards = getTechStageCards(st.id);
    const stTasks = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const stTasksDone =
      stTasks.length === 0 || stTasks.every((tid) => (isTechIdeTaskSolved ? isTechIdeTaskSolved(tid) : false));
    return !!readNotesMap[st.id] && stCards.length > 0 && stCards.every((c) => knownMap[c.id] === true) && stTasksDone;
  }).length;
  let totalTasks = 0;
  let doneTasks = 0;
  let nextTaskStageId = '';
  let nextTaskId = null;
  if (TECH_STAGE_TASK_IDS) {
    TECH_INTERVIEW_STAGES.forEach((st) => {
      const ids = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
      ids.forEach((tid) => {
        totalTasks += 1;
        const solved = isTechIdeTaskSolved(tid);
        if (solved) {
          doneTasks += 1;
        } else if (nextTaskId === null) {
          nextTaskStageId = st.id;
          nextTaskId = tid;
        }
      });
    });
    if (nextTaskId === null) {
      for (let i = 0; i < TECH_INTERVIEW_STAGES.length; i++) {
        const ids = Array.isArray(TECH_STAGE_TASK_IDS[TECH_INTERVIEW_STAGES[i].id])
          ? TECH_STAGE_TASK_IDS[TECH_INTERVIEW_STAGES[i].id]
          : [];
        if (ids.length > 0) {
          nextTaskStageId = TECH_INTERVIEW_STAGES[i].id;
          nextTaskId = ids[0];
          break;
        }
      }
    }
  }
  const totalUnits = totalCards + totalNotes + totalTasks;
  const doneUnits = doneCards + doneNotes + doneTasks;
  const unitsPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
  const stagesPct = totalStages > 0 ? Math.round((doneStages / totalStages) * 100) : 0;
  const overallPct = Math.max(unitsPct, stagesPct);
  return {
    knownMap,
    readNotesMap,
    completedStagesMap,
    totalCards,
    doneCards,
    weakCount,
    totalNotes,
    doneNotes,
    totalTasks,
    doneTasks,
    nextTaskStageId,
    nextTaskId,
    totalStages,
    doneStages,
    totalUnits,
    doneUnits,
    overallPct,
  };
}

export function getTechInterviewPoolCards(forceReshuffle) {
  const ti = techInterviewState || loadTechInterviewState();
  const filter = ti.selectedStageId || 'all';
  const knownMap = ti.knownCards || {};
  let baseCards = TECH_INTERVIEW_CARDS;
  if (filter === 'weak') {
    baseCards = TECH_INTERVIEW_CARDS.filter((c) => knownMap[c.id] === false);
  } else if (filter !== 'all') {
    baseCards = TECH_INTERVIEW_CARDS.filter((c) => c.stageId === filter);
  }
  const hidePath = !!ti.hidePathKnown;
  if (hidePath) {
    baseCards = baseCards.filter((c) => !isCardKnownViaPath(c));
  }
  const baseIds = baseCards.map((c) => c.id);
  const needRebuild =
    forceReshuffle ||
    ti.cardOrderFilter !== filter ||
    !!ti.cardOrderHidePath !== hidePath ||
    !Array.isArray(ti.cardOrder) ||
    ti.cardOrder.length !== baseIds.length ||
    baseIds.some((id) => !ti.cardOrder.includes(id));
  if (needRebuild) {
    const nextOrder = forceReshuffle ? baseIds.slice() : baseIds.slice();
    if (forceReshuffle) {
      for (let i = nextOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = nextOrder[i];
        nextOrder[i] = nextOrder[j];
        nextOrder[j] = tmp;
      }
    }
    ti.cardOrder = nextOrder;
    ti.cardOrderFilter = filter;
    ti.cardOrderHidePath = hidePath;
    saveTechInterviewState(ti);
  }
  const byId = {};
  baseCards.forEach((c) => {
    byId[c.id] = c;
  });
  return ti.cardOrder.map((id) => byId[id]).filter(Boolean);
}

export let _interviewSyncIndex = null;

export function invalidateInterviewSyncIndex() {
  _interviewSyncIndex = null;
}

export function _normalizeSyncCardKey(cardKey) {
  if (typeof cardKey !== 'string' || !cardKey) return '';
  return sanitizeCardKey(cardKey);
}

export function isPathCardKnown(cardKey) {
  const k = _normalizeSyncCardKey(cardKey);
  if (!k || state === undefined || !state) return false;
  const ratings = state.cardRatings;
  if (ratings && typeof ratings === 'object' && Number(ratings[k]) >= 3) return true;
  const srs = state.cardSrs;
  if (srs && typeof srs === 'object' && srs[k] && Number(srs[k].lastGrade) >= 3) return true;
  return false;
}

export function isCardKnownViaPath(card) {
  if (!card || !Array.isArray(card.syncCardKeys) || card.syncCardKeys.length === 0) return false;
  return card.syncCardKeys.some((k) => isPathCardKnown(k));
}

export function _getInterviewSyncIndex() {
  if (_interviewSyncIndex) return _interviewSyncIndex;
  const idx = Object.create(null);
  const addList = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach((card) => {
      if (!card || !card.id || !Array.isArray(card.syncCardKeys)) return;
      card.syncCardKeys.forEach((rawKey) => {
        const k = _normalizeSyncCardKey(rawKey);
        if (!k) return;
        if (!idx[k]) idx[k] = [];
        if (!idx[k].includes(card.id)) idx[k].push(card.id);
      });
    });
  };
  if (HR_KEYWORD_CARDS !== undefined) addList(HR_KEYWORD_CARDS);
  if (TECH_INTERVIEW_CARDS !== undefined) addList(TECH_INTERVIEW_CARDS);
  _interviewSyncIndex = idx;
  return idx;
}

export function getPathCardInterviewSync(cardKey) {
  const k = _normalizeSyncCardKey(cardKey);
  if (!k) return false;
  const idx = _getInterviewSyncIndex();
  const linkedIds = idx[k];
  if (!Array.isArray(linkedIds) || linkedIds.length === 0) return false;
  const hrKnown = state && state.hrKnownTerms && typeof state.hrKnownTerms === 'object' ? state.hrKnownTerms : null;
  const tiKnown =
    techInterviewState && techInterviewState.knownCards && typeof techInterviewState.knownCards === 'object'
      ? techInterviewState.knownCards
      : null;
  return linkedIds.some((id) => Boolean((hrKnown && hrKnown[id] === true) || (tiKnown && tiKnown[id] === true)));
}

export function propagateInterviewKnownToPath(card) {
  if (!card || !Array.isArray(card.syncCardKeys) || card.syncCardKeys.length === 0) return false;
  if (state === undefined || !state) return false;
  ensureExtendedState();
  state.cardRatings = state.cardRatings || {};
  state.cardSrs = state.cardSrs || {};
  const todayStr = dateIsoKey();
  const dueStr = addDaysToDateKey(todayStr, 3);
  let changed = false;
  card.syncCardKeys.forEach((rawKey) => {
    const k = _normalizeSyncCardKey(rawKey);
    if (!k) return;
    const alreadyKnown =
      Number(state.cardRatings[k]) >= 3 || (state.cardSrs[k] && Number(state.cardSrs[k].lastGrade) >= 3);
    if (alreadyKnown) return;
    state.cardRatings[k] = 3;
    state.cardSrs[k] = {
      reps: 1,
      interval: 3,
      ease: 2.5,
      lapses: 0,
      lastReview: todayStr,
      dueDate: dueStr,
      lastGrade: 3,
      reviewedAt: Date.now(),
      syncedFrom: 'interview',
    };
    changed = true;
  });
  if (changed) saveState(state);
  return changed;
}

export function getHrPitchTemplate(isMale) {
  const p = runtimeCache.privateProfileData;
  if (isMale) {
    return p && p.pitchTemplateMale ? p.pitchTemplateMale : HR_PITCH_TEMPLATE_MALE;
  }
  return p && p.pitchTemplate ? p.pitchTemplate : HR_PITCH_TEMPLATE;
}

export function getHrOfferSalary() {
  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
  return mockInterviewState.hrOfferSalary || ui.defaultOfferSalary || 85000;
}

export function getHrOfferSalaryPhrase(salary) {
  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
  const s = (salary !== undefined ? salary : getHrOfferSalary()).toLocaleString('ru-RU');
  if (ui.offerSalaryPhrasePrefix) {
    return `${ui.offerSalaryPhrasePrefix} ${s} ${ui.offerSalaryPhraseSuffix || ''}`.trim();
  }
  return `Я ориентируюсь на вилку от ${s} рублей на руки на испытательный срок, с возможностью пересмотра по результатам его прохождения.`;
}

export function updateAuthButtonsUI() {
  const isHttp = Boolean(globalThis.location) && (location.protocol === 'http:' || location.protocol === 'https:');
  const isAuth = !!(runtimeCache.authStatus && runtimeCache.authStatus.authenticated);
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

export function hydrateCachedPrivateProfileSync() {
  if (!globalThis.sessionStorage) return false;
  try {
    const raw = sessionStorage.getItem(PRIVATE_PROFILE_SESSION_KEY);
    if (!raw) return false;
    if (runtimeCache.appliedPrivateProfileSig === raw) return true;
    const profData = JSON.parse(raw);
    if (!profData || typeof profData !== 'object') return false;
    applyPrivateProfile(profData);
    runtimeCache.appliedPrivateProfileSig = raw;
    return true;
  } catch (_) {
    return false;
  }
}

export async function handleAuthToggleAction() {
  if (!globalThis.location || location.protocol === 'file:') return;
  if (runtimeCache.authStatus && runtimeCache.authStatus.authenticated) {
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
    } catch (_) {
      logRuntimeWarning('domain/tech_interview_srs', _);
    }
    try {
      sessionStorage.removeItem(PRIVATE_PROFILE_SESSION_KEY);
    } catch (_) {
      logRuntimeWarning('domain/tech_interview_srs', _);
    }
    runtimeCache.appliedPrivateProfileSig = null;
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

export function ensureScheduledEventsState() {
  if (!state.scheduledEvents || !Array.isArray(state.scheduledEvents) || state.scheduledEvents.length === 0) {
    const privEv = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.scheduledEvent) || {};
    state.scheduledEvents = [
      {
        id: privEv.id || 'ev-hr-main',
        title: privEv.title || 'Python Backend Developer (Junior)',
        company: privEv.company || 'Backend-команда (FastAPI / PostgreSQL)',
        type: privEv.type || 'hr',
        date: Date.now() + 48 * 3600 * 1000,
        active: true,
        completed: false,
      },
    ];
  }
  return state.scheduledEvents;
}

export function getActiveScheduledEvent() {
  const events = ensureScheduledEventsState();
  return events.find((x) => x.active && !x.completed) || events[0];
}

export function getHrOverallSprintStats() {
  const readMap = (state && state.hrReadNotes) || {};
  const knownMap = (state && state.hrKnownTerms) || {};
  const solvedMap = (state && state.hrSolvedTasks) || {};
  const totalNotes = HR_NOTES.length;
  const doneNotes = HR_NOTES.filter((n) => readMap[n.id]).length;
  const totalCards = HR_KEYWORD_CARDS.length;
  const doneCards = HR_KEYWORD_CARDS.filter((c) => knownMap[c.id] === true).length;
  const totalTasks = HR_PRACTICE_TASKS.length;
  const doneTasks = HR_PRACTICE_TASKS.filter((t) => solvedMap[t.id]).length;
  const totalUnits = totalNotes + totalCards + totalTasks;
  const doneUnits = doneNotes + doneCards + doneTasks;
  const overallPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
  return {
    readMap,
    knownMap,
    solvedMap,
    totalNotes,
    doneNotes,
    totalCards,
    doneCards,
    totalTasks,
    doneTasks,
    totalUnits,
    doneUnits,
    overallPct,
  };
}

export function getRouteBeadsMaxWindow() {
  return 0;
}

export function isTechIdeTaskSolved(tid) {
  if (getIdeSolvedMap) {
    const sm = getIdeSolvedMap();
    if (sm && (sm[tid] === 'solved' || sm[String(tid)] === 'solved')) return true;
  }
  if (state) {
    if (
      Array.isArray(state.completedTasks) &&
      (state.completedTasks.includes(tid) ||
        state.completedTasks.includes(Number(tid)) ||
        state.completedTasks.includes(String(tid)))
    )
      return true;
    if (state.ideSolved && state.ideSolved[tid]) return true;
    if (state.solvedTasks && state.solvedTasks[tid]) return true;
  }
  return false;
}

export function getTechStageTasks(stageId) {
  const ids = TECH_STAGE_TASK_IDS[stageId] || [];
  return ids.map((id, idx) => {
    if (IDE_TASKS_BY_ID && IDE_TASKS_BY_ID[id]) {
      return IDE_TASKS_BY_ID[id];
    }
    const fallbackTitle = TECH_STAGE_TASK_TITLES[id] ? TECH_STAGE_TASK_TITLES[id] : `Задача ${idx + 1}`;
    return { id, title: fallbackTitle, topic: '', desc: '', initialCode: '', _unavailable: true };
  });
}

export function getTechLessonSteps(stage) {
  if (!stage) return [];
  const steps = [];
  const cheats = stage.cheatsheet || [];
  const theoryTotal = cheats.length;
  const stCards = getTechStageCards(stage.id);
  const stTasks = getTechStageTasks(stage.id);
  const cardsById = {};
  stCards.forEach((c) => {
    if (c && c.id) cardsById[c.id] = c;
  });
  const tasksById = {};
  stTasks.forEach((t) => {
    if (t && t.id !== undefined) tasksById[Number(t.id)] = t;
  });

  const plan = TECH_STAGE_LESSON_PLAN[stage.id] || [];
  const usedCards = new Set();
  const usedTasks = new Set();
  let cardCursor = 0;
  let taskCursor = 0;

  cheats.forEach((item, idx) => {
    steps.push({
      type: 'theory',
      theoryIdx: idx,
      theoryTotal,
      title: item.title,
      detail: item.detail,
      steps: Array.isArray(item.steps) ? item.steps : null,
      syncNoteIds: Array.isArray(item.syncNoteIds) ? item.syncNoteIds : null,
    });
    const slot = plan[idx] || null;
    if (slot && Array.isArray(slot.cards)) {
      const slotValidCards = [];
      slot.cards.forEach((cid) => {
        if (cardsById[cid] && !usedCards.has(cid)) {
          usedCards.add(cid);
          slotValidCards.push(cardsById[cid]);
        }
      });
      slotValidCards.forEach((cardObj, cIdx) => {
        steps.push({
          type: 'card',
          cardIdx: cardCursor++,
          cardTotal: stCards.length,
          clusterCardIdx: cIdx,
          clusterCardTotal: slotValidCards.length,
          card: cardObj,
          deckTitle: item.title,
          stageId: stage.id,
          theoryIdx: idx,
        });
      });
    }
    if (slot && Array.isArray(slot.tasks)) {
      slot.tasks.forEach((rawTid) => {
        const tid = Number(rawTid);
        if (tasksById[tid] && !usedTasks.has(tid)) {
          usedTasks.add(tid);
          steps.push({
            type: 'ide_task',
            taskIdx: taskCursor++,
            taskTotal: stTasks.length,
            task: tasksById[tid],
            stageId: stage.id,
            theoryIdx: idx,
          });
        }
      });
    }
  });

  // Fallback: если в профиле появились новые карточки или задачи вне плана, не теряем их
  const extraCards = [];
  stCards.forEach((card) => {
    if (card && card.id && !usedCards.has(card.id)) {
      usedCards.add(card.id);
      extraCards.push(card);
    }
  });
  extraCards.forEach((card, cIdx) => {
    steps.push({
      type: 'card',
      cardIdx: cardCursor++,
      cardTotal: stCards.length,
      clusterCardIdx: cIdx,
      clusterCardTotal: extraCards.length,
      card,
      stageId: stage.id,
      theoryIdx: -1,
    });
  });
  stTasks.forEach((task) => {
    const tid = Number(task && task.id);
    if (task && !Number.isNaN(tid) && !usedTasks.has(tid)) {
      usedTasks.add(tid);
      steps.push({
        type: 'ide_task',
        taskIdx: taskCursor++,
        taskTotal: stTasks.length,
        task,
        stageId: stage.id,
        theoryIdx: -1,
      });
    }
  });

  steps.push({
    type: 'practice',
    isProjectDefense: stage.id === 'project_defense',
    title: stage.id === 'project_defense' ? 'Практика: STAR и защита проектов' : 'Этап завершён',
  });
  return steps;
}

export function getTechLessonResumeStepIdx(stage, ti) {
  const steps = getTechLessonSteps(stage);
  const readMap = (ti && ti.readNotes) || {};
  const readStepsMap = (ti && ti.readSteps) || {};
  const knownMap = (ti && ti.knownCards) || {};
  const firstPending = steps.findIndex((s) => {
    if (s.type === 'theory') return !readMap[stage.id] && !readStepsMap[`${stage.id}:theory:${s.theoryIdx}`];
    if (s.type === 'card') return knownMap[s.card.id] !== true;
    if (s.type === 'ide_task') return !isTechIdeTaskSolved(s.task.id);
    return false;
  });
  return firstPending !== -1 ? firstPending : Math.max(0, steps.length - 1);
}

export function syncTechLessonProgressOnAdvance(tiState, stObj, steps, curIdx, nextIdx) {
  if (!tiState || !stObj || !Array.isArray(steps)) return;
  const curStep = steps[curIdx];
  tiState.readSteps = tiState.readSteps || {};
  if (curStep) {
    if (curStep.type === 'theory') {
      tiState.readSteps[`${stObj.id}:theory:${curStep.theoryIdx}`] = true;
      if (propagateTechNoteReadToAcademy) {
        const cheatItem =
          stObj && Array.isArray(stObj.cheatsheet) && stObj.cheatsheet[curStep.theoryIdx]
            ? stObj.cheatsheet[curStep.theoryIdx]
            : curStep;
        propagateTechNoteReadToAcademy(tiState, stObj, curStep.theoryIdx, cheatItem);
      }
    }
    const allNotesRead = steps.every((s) => {
      if (s.type === 'theory') return Boolean(tiState.readSteps[`${stObj.id}:theory:${s.theoryIdx}`]);
      return true;
    });
    if (allNotesRead) {
      tiState.readNotes = tiState.readNotes || {};
      tiState.readNotes[stObj.id] = true;
    }
  }
  const destStep = steps[nextIdx];
  if (destStep && destStep.type === 'practice') {
    tiState.readSteps[`${stObj.id}:practice`] = true;
    const knownMap = tiState.knownCards || {};
    const stCards = getTechStageCards(stObj.id);
    const stTasks = Array.isArray(TECH_STAGE_TASK_IDS[stObj.id]) ? TECH_STAGE_TASK_IDS[stObj.id] : [];
    const allCardsDone = stCards.length === 0 || stCards.every((c) => knownMap[c.id] === true);
    const allTasksDone = stTasks.length === 0 || stTasks.every((tid) => isTechIdeTaskSolved(tid));
    if (tiState.readNotes && tiState.readNotes[stObj.id] && allCardsDone && allTasksDone) {
      tiState.completedStages = tiState.completedStages || {};
      tiState.completedStages[stObj.id] = true;
    }
  }
}

export function getTechTaskTimeBudgetSec(task) {
  if (!task) return 600;
  const sol = String(task.solution || task.code || '');
  const initCode = String(task.initialCode || '');
  const src = sol || initCode;
  const codeLines = src
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('--'));
  const lineCount = codeLines.length;
  const defCount = (src.match(/\bdef\s+/g) || []).length;
  const hasClass = /\bclass\s+[A-Za-z_]/.test(src);

  // Золотая калибровка для подготовки к техсобесу (5 / 10 / 15 мин):
  // 15 мин — крупные классы/сервисы (>=19 значимых строк или >=3 методов)
  if (lineCount >= 19 || defCount >= 3 || (hasClass && defCount >= 3)) return 900;
  // 5 мин — короткие SQL-запросы и одиночные функции (до 8 строк без классов)
  if (lineCount > 0 && lineCount <= 8 && !hasClass && defCount <= 1) return 300;
  // 10 мин — типовые средние задачи (9–18 строк, схемы, зависимости, тесты)
  return 600;
}

export function getOrCreateTechTaskTimer(task, isSolved) {
  const store = runtimeCache.tiTaskTimers || (runtimeCache.tiTaskTimers = {});
  const key = String(task && task.id);
  const budgetSec = getTechTaskTimeBudgetSec(task);
  if (!store[key]) {
    store[key] = {
      elapsedSec: 0,
      budgetSec,
      paused: false,
      solved: Boolean(isSolved),
      nudgeDismissed: false,
    };
  } else {
    store[key].budgetSec = budgetSec;
    if (isSolved) store[key].solved = true;
  }
  return store[key];
}

export function ensureTechTaskTimerTicker() {
  if (runtimeCache.tiTaskTimerInterval) return;
  runtimeCache.tiTaskTimerInterval = setInterval(function () {
    if (!globalThis.document || document.visibilityState === 'hidden') return;
    const btn = document.getElementById('ti-ide-timer-btn');
    if (!btn) return;
    const tid = btn.getAttribute('data-ti-timer-toggle');
    if (!tid) return;
    const store = runtimeCache.tiTaskTimers || (runtimeCache.tiTaskTimers = {});
    const rec = store[String(tid)];
    if (!rec || rec.paused || rec.solved) return;
    rec.elapsedSec += 1;
    const elSpan = document.getElementById('ti-ide-timer-elapsed');
    if (elSpan) elSpan.textContent = formatTiTimerClock(rec.elapsedSec);
    if (rec.elapsedSec >= rec.budgetSec) {
      if (!btn.classList.contains('is-over-budget')) {
        btn.classList.add('is-over-budget');
      }
      if (!rec.nudgeDismissed) {
        const slot = document.getElementById('ti-ide-budget-nudge-slot');
        if (slot && !slot.firstElementChild) {
          const hasH = Boolean(document.querySelector('[data-ti-ide-hint]:not([disabled])'));
          const hasC = Boolean(document.querySelector('[data-ti-open-cheat-modal]'));
          renderTrustedHtml(slot, buildTiBudgetNudgeHTML(tid, rec.budgetSec, hasH, hasC));
        }
      }
    }
  }, 1000);
}

export function getAllTechInterviewTasksMeta() {
  const list = [];
  if (TECH_STAGE_TASK_IDS === undefined || !TECH_STAGE_TASK_IDS) return list;
  (TECH_INTERVIEW_STAGES || []).forEach((st) => {
    const ids = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const steps = getTechLessonSteps(st);
    const cleanStage = String(st.shortTitle || st.title || '')
      .replace(/^\d+\.\s*/, '')
      .trim();
    ids.forEach((tid) => {
      const numId = Number(tid);
      const tObj = IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID[numId] : null;
      const stepMatch = steps.find((s) => s.type === 'ide_task' && s.task && Number(s.task.id) === numId) || null;
      const title =
        (tObj && tObj.title) || (TECH_STAGE_TASK_TITLES[numId] ? TECH_STAGE_TASK_TITLES[numId] : `Задача #${numId}`);
      list.push({
        taskId: numId,
        stage: st,
        stageId: st.id,
        stageNum: st.stepNum,
        stageShort: cleanStage,
        title,
        task: tObj || null,
        solved: isTechIdeTaskSolved(numId),
        theoryIdx: stepMatch && typeof stepMatch.theoryIdx === 'number' ? stepMatch.theoryIdx : -1,
      });
    });
  });
  return list;
}

export function getFilteredTechInterviewTasks(tiState) {
  const ti = tiState || techInterviewState || loadTechInterviewState();
  const filter = ti.tasksFilter || 'all';
  const all = getAllTechInterviewTasksMeta();
  if (filter === 'todo') return all.filter((x) => !x.solved);
  if (filter === 'done') return all.filter((x) => x.solved);
  if (filter !== 'all') return all.filter((x) => x.stageId === filter);
  return all;
}

export function getHrNoteFinalActionMeta(curNote, orderedNotes, curIdx) {
  const curStage =
    HR_SCREENING_PATH !== undefined
      ? HR_SCREENING_PATH.find((st) => st.noteIds && st.noteIds.includes(curNote.id))
      : null;
  const isLastNoteInStage = Boolean(
    curStage && curStage.noteIds && curStage.noteIds[curStage.noteIds.length - 1] === curNote.id
  );
  const stCards = curStage ? getHrStageCards(curStage) : [];
  if (isLastNoteInStage && stCards.length > 0) {
    return {
      attrName: 'data-hr-finish-to-cards',
      attrVal: getHrStageFilterKey(curStage),
      label: `К карточкам (${stCards.length})`,
    };
  }
  if (curIdx < orderedNotes.length - 1) {
    return {
      attrName: 'data-hr-next-note',
      attrVal: 'true',
      label: 'Следующий конспект',
    };
  }
  return {
    attrName: 'data-hr-finish-to-cards',
    attrVal: 'all',
    label: 'К карточкам',
  };
}

export function getHrTermPoolCards(forceReshuffle) {
  const filter = mockInterviewState.hrTermFilter || 'all';
  const allCards = HR_KEYWORD_CARDS || [];
  const knownMap = state.hrKnownTerms || {};
  const ratingsMap = state.hrTermRatings || {};
  const weakCards = allCards.filter((c) => knownMap[c.id] === false || (ratingsMap[c.id] && ratingsMap[c.id] <= 2));
  const activeCats = filter && filter !== 'all' && filter !== 'weak' ? filter.split(',') : [];
  let baseCards = allCards;
  if (filter === 'weak') {
    baseCards = weakCards;
  } else if (activeCats.length > 0) {
    baseCards = allCards.filter((c) => activeCats.includes(c.cat));
  }
  const hidePath = !!mockInterviewState.hrHidePathKnown;
  if (hidePath) {
    baseCards = baseCards.filter((c) => !isCardKnownViaPath(c));
  }
  const baseIds = baseCards.map((c) => c.id);
  const needRebuild =
    forceReshuffle ||
    mockInterviewState.hrTermOrderFilter !== filter ||
    !!mockInterviewState.hrTermHidePathOrder !== hidePath ||
    !Array.isArray(mockInterviewState.hrTermOrder) ||
    mockInterviewState.hrTermOrder.length !== baseIds.length ||
    baseIds.some((id) => !mockInterviewState.hrTermOrder.includes(id));
  if (needRebuild) {
    const shuffled = baseIds.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }
    mockInterviewState.hrTermOrder = shuffled;
    mockInterviewState.hrTermOrderFilter = filter;
    mockInterviewState.hrTermHidePathOrder = hidePath;
  }
  const byId = {};
  baseCards.forEach((c) => {
    byId[c.id] = c;
  });
  return mockInterviewState.hrTermOrder.map((id) => byId[id]).filter(Boolean);
}

export function ensureEventsModal() {
  let el = document.getElementById('events-modal-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'events-modal-overlay';
    el.className = 'modal-overlay';
    el.style.display = 'none';
    document.body.appendChild(el);
  }
  return el;
}

export function init_domain_tech_interview_srs_0() {
  runtimeCache.authStatus = runtimeCache.authStatus || {
    checked: false,
    authenticated: false,
    site_lock_enabled: false,
    has_private_profile: false,
  };

  runtimeCache.privateProfileData = runtimeCache.privateProfileData || null;
}

export function init_domain_tech_interview_srs_1() {
  if (globalThis.window && !runtimeCache.tiBeadsResizeBound && globalThis.window?.addEventListener) {
    runtimeCache.tiBeadsResizeBound = true;
    let _lastTiMobBeads = window.innerWidth <= 640;
    window.addEventListener(
      'resize',
      () => {
        const nowMob = window.innerWidth <= 640;
        if (nowMob !== _lastTiMobBeads) {
          _lastTiMobBeads = nowMob;
          const isTiLesson =
            techInterviewState && techInterviewState.activeMode === 'tech' && techInterviewState.subView === 'lesson';
          const isSkillLesson = Boolean(document.getElementById('radar-dots-necklace'));
          if (isTiLesson || isSkillLesson) {
            render();
          }
        }
      },
      { passive: true }
    );
  }
}
