import { playSound } from '../core/audio.js';
import { NOTE_SRS_SCHEDULE } from '../core/constants.js';
import { saveState } from '../core/persistence.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { addDaysToDateKey, dateIsoKey } from '../core/time_and_streak.js';
import { buildNoteRemediationContext } from './note_matching.js';
import { hasNoteErrorTrigger } from './note_resolvers.js';
import { getEffectiveSrsQueueResetAt, isNoteAllowedInSrsQueue } from './srs_filters.js';
import { ALL_NOTES_COMBINED } from './tracks.js';
import { awardXp } from './tracks_gamification.js';

/** @param {string} noteId @param {string | number} modeOrSuccess @returns {number} */
export function computeNoteThermodynamicDelta(noteId, modeOrSuccess) {
  if (modeOrSuccess === 'reset' || modeOrSuccess === 1) return 0;

  const current = getNoteSrsInfo(noteId);
  const step = current ? Number(current.step) || 0 : 0;
  const isEasy = modeOrSuccess === 'easy' || modeOrSuccess === 4;
  const sched = NOTE_SRS_SCHEDULE !== undefined ? NOTE_SRS_SCHEDULE : [1, 3, 7, 21, 30];
  const targetStep = isEasy ? Math.min(sched.length - 1, step + 2) : Math.min(sched.length - 1, step + 1);
  const intervalDays = sched[targetStep] || 3;

  const qFactor = isEasy ? 1.38 : 1.0;
  const stabilityScore = Math.log(1.0 + Math.max(1.0, intervalDays));
  const reviewCount = current ? Number(current.reviewCount) || 1 : 1;
  const maturity = Math.min(1.4, 0.95 + 0.05 * Math.min(6, reviewCount));
  const k = 4.8;
  const rawDeg = k * qFactor * stabilityScore * maturity;

  return Math.max(2, Math.round(rawDeg));
}

/** @param {string} noteId @returns {Record<string, any> | null} */
export function getNoteSrsInfo(noteId) {
  ensureExtendedState();

  if (!state.noteSrs) state.noteSrs = {};

  const today = dateIsoKey();

  let entry = state.noteSrs[noteId];

  if (!entry) {
    const isRead = Array.isArray(state.readNotes) && state.readNotes.includes(noteId);

    if (isRead) {
      entry = {
        step: 0,

        interval: NOTE_SRS_SCHEDULE[0],

        lastReview: today,

        dueDate: addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]),

        reviewCount: 1,

        mastered: false,
      };

      state.noteSrs[noteId] = entry;

      saveState(state);
    } else {
      return null;
    }
  }

  const curStep = Math.min(Math.max(0, entry.step || 0), NOTE_SRS_SCHEDULE.length - 1);

  const curInterval = entry.interval || NOTE_SRS_SCHEDULE[curStep];

  const penaltyLevel = Number(entry.penaltyLevel) || 0;

  const nextStep = penaltyLevel > 0 ? curStep : Math.min(curStep + 1, NOTE_SRS_SCHEDULE.length - 1);

  const nextInterval = NOTE_SRS_SCHEDULE[nextStep];

  const jumpStep =
    penaltyLevel > 0
      ? Math.min(curStep + 1, NOTE_SRS_SCHEDULE.length - 1)
      : Math.min(curStep + 2, NOTE_SRS_SCHEDULE.length - 1);

  const jumpInterval = NOTE_SRS_SCHEDULE[jumpStep];

  const _curStepsCount =
    ALL_NOTES_COMBINED[noteId] && Array.isArray(ALL_NOTES_COMBINED[noteId].steps)
      ? ALL_NOTES_COMBINED[noteId].steps.length
      : 0;
  const triggeredByError = hasNoteErrorTrigger(entry);
  const isDue = triggeredByError && (entry.dueDate || today) <= today;

  const daysDiff = Math.round(
    (new Date((entry.dueDate || today) + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return {
    noteId: noteId,

    step: curStep,

    interval: curInterval,

    nextInterval: nextInterval,

    jumpInterval: jumpInterval,

    lastReview: entry.lastReview || today,

    dueDate: entry.dueDate || today,

    reviewCount: entry.reviewCount || 1,

    mastered: !!entry.mastered || (curStep === NOTE_SRS_SCHEDULE.length - 1 && !isDue),

    isDue: isDue,

    daysDiff: daysDiff,

    pressure: Number(entry.pressure) || 0,

    penaltyLevel: penaltyLevel,

    failedCards: Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [],

    failedTasks: Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [],

    triggeredByError: triggeredByError,
  };
}

/** @param {string} noteId @returns {void} */
export function registerNoteInitialRead(noteId) {
  ensureExtendedState();

  if (!state.readNotes) state.readNotes = [];

  if (!state.readNotes.includes(noteId)) state.readNotes.push(noteId);

  if (!state.noteSrs) state.noteSrs = {};

  const today = dateIsoKey();

  const curStepsCount =
    ALL_NOTES_COMBINED[noteId] && Array.isArray(ALL_NOTES_COMBINED[noteId].steps)
      ? ALL_NOTES_COMBINED[noteId].steps.length
      : 0;

  const nowTs = Date.now();
  if (!state.noteSrs[noteId]) {
    state.noteSrs[noteId] = {
      step: 0,

      interval: NOTE_SRS_SCHEDULE[0],

      lastReview: today,

      dueDate: addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]),

      reviewCount: 1,

      mastered: false,

      reviewedAt: nowTs,

      lastSignalAt: nowTs,

      stepsCountAtRead: curStepsCount,
    };

    saveState(state);
  } else {
    let mutated = false;
    if (state.noteSrs[noteId].skipNotesReview) {
      delete state.noteSrs[noteId].skipNotesReview;
      state.noteSrs[noteId].lastReview = today;
      state.noteSrs[noteId].dueDate = addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]);
      state.noteSrs[noteId].reviewedAt = nowTs;
      state.noteSrs[noteId].lastSignalAt = nowTs;
      mutated = true;
    }
    if (!Number(state.noteSrs[noteId].reviewedAt) && !Number(state.noteSrs[noteId].lastSignalAt)) {
      state.noteSrs[noteId].reviewedAt = nowTs;
      state.noteSrs[noteId].lastSignalAt = nowTs;
      mutated = true;
    }
    if (curStepsCount > 0 && !state.noteSrs[noteId].stepsCountAtRead) {
      state.noteSrs[noteId].stepsCountAtRead = curStepsCount;
      mutated = true;
    }
    if (mutated) saveState(state);
  }
}

function resolveNoteReviewStepAndFeedback(noteId, modeOrSuccess, current, prevPenalty, alreadyRewardedToday, anchorEl) {
  let newStep = current.step;
  let isMastered = false;
  let interval = NOTE_SRS_SCHEDULE[0];
  if (modeOrSuccess === 'easy') {
    const easyDelta = prevPenalty > 0 ? 1 : 2;
    if (newStep + easyDelta < NOTE_SRS_SCHEDULE.length) {
      newStep += easyDelta;
    } else {
      newStep = NOTE_SRS_SCHEDULE.length - 1;
      isMastered = true;
    }
    interval = NOTE_SRS_SCHEDULE[newStep];
    if (!alreadyRewardedToday) awardXp(computeNoteThermodynamicDelta(noteId, 'easy'), anchorEl);
    try {
      if (navigator.vibrate) navigator.vibrate([30, 50, 30]);
      playSound('complete');
    } catch (e) {
      logRuntimeWarning('domain/note_srs', e);
    }
  } else if (modeOrSuccess === true || modeOrSuccess === 'pass') {
    if (prevPenalty > 0) {
      newStep = Math.min(Math.max(0, newStep), NOTE_SRS_SCHEDULE.length - 1);
    } else if (newStep < NOTE_SRS_SCHEDULE.length - 1) {
      newStep++;
    } else {
      isMastered = true;
    }
    interval = NOTE_SRS_SCHEDULE[newStep];
    if (!alreadyRewardedToday) awardXp(computeNoteThermodynamicDelta(noteId, 'pass'), anchorEl);
    try {
      if (navigator.vibrate) navigator.vibrate(25);
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('domain/note_srs', e);
    }
  } else {
    newStep = 0;
    interval = NOTE_SRS_SCHEDULE[0];
    try {
      if (navigator.vibrate) navigator.vibrate(40);
      playSound('rate', 1);
    } catch (e) {
      logRuntimeWarning('domain/note_srs', e);
    }
  }
  return { newStep, interval, isMastered };
}

/** @param {string} noteId @param {string | number | boolean} modeOrSuccess @param {Element | null} [anchorEl] */
export function applyNoteReview(noteId, modeOrSuccess, anchorEl) {
  ensureExtendedState();
  if (!state.noteSrs) state.noteSrs = {};
  const today = dateIsoKey();
  const prevEntry = state.noteSrs[noteId] || {};
  const noteObjForRem = ALL_NOTES_COMBINED && ALL_NOTES_COMBINED[noteId] ? ALL_NOTES_COMBINED[noteId] : null;
  const remBeforeReview = noteObjForRem ? buildNoteRemediationContext(noteId, noteObjForRem) : { focusSteps: [] };
  const preservedFocusSteps =
    Array.isArray(remBeforeReview.focusSteps) && remBeforeReview.focusSteps.length > 0
      ? remBeforeReview.focusSteps.slice()
      : Array.isArray(prevEntry.focusSteps)
        ? prevEntry.focusSteps.slice()
        : [];
  const current = getNoteSrsInfo(noteId) || { step: 0, interval: 1, reviewCount: 1 };
  const newCount = (current.reviewCount || 1) + 1;
  const alreadyRewardedToday = prevEntry.lastXpDate === today;
  const prevPenalty = Number(prevEntry.penaltyLevel) || 0;
  const { newStep, interval, isMastered } = resolveNoteReviewStepAndFeedback(
    noteId,
    modeOrSuccess,
    current,
    prevPenalty,
    alreadyRewardedToday,
    anchorEl
  );
  const nextDue = addDaysToDateKey(today, interval);
  const isSuccessMode = modeOrSuccess === true || modeOrSuccess === 'pass' || modeOrSuccess === 'easy';
  state.noteSrs[noteId] = {
    step: newStep,
    interval,
    lastReview: today,
    lastXpDate: isSuccessMode ? today : prevEntry.lastXpDate || null,
    dueDate: nextDue,
    reviewCount: newCount,
    mastered: isMastered,
    pressure: isSuccessMode ? 0 : Number(prevEntry.pressure) || 1,
    failedCards: isSuccessMode ? [] : Array.isArray(prevEntry.failedCards) ? prevEntry.failedCards.slice() : [],
    partialCards: isSuccessMode ? [] : Array.isArray(prevEntry.partialCards) ? prevEntry.partialCards.slice() : [],
    failedTasks: isSuccessMode ? [] : Array.isArray(prevEntry.failedTasks) ? prevEntry.failedTasks.slice() : [],
    focusSteps: isSuccessMode ? [] : preservedFocusSteps,
    penaltyLevel: isSuccessMode ? 0 : 1,
    errorTriggered: !isSuccessMode,
    reviewedAt: Date.now(),
    lastSignalAt: Date.now(),
    stepsCountAtRead: noteObjForRem && Array.isArray(noteObjForRem.steps) ? noteObjForRem.steps.length : 0,
  };
  runtimeCache.noteSrsStatsMemo = null;
  if (!state.readNotes.includes(noteId)) state.readNotes.push(noteId);
  saveState(state);
}

/** @returns {Record<string, any>} */
export function getNoteSpacedRepetitionStats() {
  ensureExtendedState();

  const todayMemo = dateIsoKey();
  const resetAtNoteMemo = getEffectiveSrsQueueResetAt();
  const memoKey = (runtimeCache.stateRevision || 1) + ':' + todayMemo + ':' + resetAtNoteMemo;
  if (runtimeCache.noteSrsStatsMemo && runtimeCache.noteSrsStatsMemo.key === memoKey) {
    return runtimeCache.noteSrsStatsMemo.val;
  }

  const readList = (state.readNotes || []).filter((k) => ALL_NOTES_COMBINED[k]);
  const readSet = new Set(readList);
  const candidateSet = new Set(readList);
  if (state.noteSrs && typeof state.noteSrs === 'object') {
    Object.keys(state.noteSrs).forEach((k) => {
      if (ALL_NOTES_COMBINED[k] && hasNoteErrorTrigger(state.noteSrs[k])) {
        candidateSet.add(k);
      }
    });
  }

  const dueNotes = [];

  const scheduledNotes = [];

  const masteredNotes = [];

  candidateSet.forEach((kId) => {
    {
      const info = getNoteSrsInfo(kId);

      if (!info || !isNoteAllowedInSrsQueue(kId)) return;

      const nObj = ALL_NOTES_COMBINED[kId] || {};

      const cleanT = (nObj.title || kId).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();

      const item = Object.assign({}, info, { title: cleanT, noteObj: nObj });

      if (item.isDue) {
        dueNotes.push(item);
      } else if (readSet.has(kId)) {
        if (item.mastered) {
          masteredNotes.push(item);
        } else {
          scheduledNotes.push(item);
        }
      }
    }
  });

  dueNotes.sort((a, b) => {
    const ctxA = buildNoteRemediationContext(a.noteId, a.noteObj);
    const ctxB = buildNoteRemediationContext(b.noteId, b.noteObj);
    const rA = Number(ctxA.errorRatio) || 0;
    const rB = Number(ctxB.errorRatio) || 0;
    if (Math.abs(rB - rA) > 0.001) return rB - rA;
    const pA = Number(a.pressure) || 0;
    const pB = Number(b.pressure) || 0;
    if (pB !== pA) return pB - pA;
    return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
  });

  scheduledNotes.sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));

  const noteStatsRes = {
    totalRead: readList.length,

    dueCount: dueNotes.length,

    dueNotes: dueNotes,

    scheduledCount: scheduledNotes.length,

    scheduledNotes: scheduledNotes,

    masteredCount: masteredNotes.length,

    masteredNotes: masteredNotes,
  };
  runtimeCache.noteSrsStatsMemo = { key: memoKey, val: noteStatsRes };
  return noteStatsRes;
}

/** @param {string} noteId @returns {string} */
export function getNoteSrsBadgeHTML(noteId) {
  const info = getNoteSrsInfo(noteId);

  if (!info) {
    const initialLadder = NOTE_SRS_SCHEDULE.map((days) => `<span class="note-srs-step-dot">${days}д</span>`).join(
      '<span class="note-srs-arrow">➔</span>'
    );

    return `

      <div class="note-srs-status-badge note-srs-fresh" title="После завершения конспект автоматически встанет на график повторения 1/3/7/21/30 дней">

        <span class="u-plat-04"><span class="note-srs-badge-icon">🌱</span><span class="note-srs-badge-text">График памяти Эббингауза (встанет на учёт после прочтения)</span></span>

        <div class="note-srs-ladder">${initialLadder}</div>

      </div>`;
  }

  const ladderHTML = NOTE_SRS_SCHEDULE.map((days, idx) => {
    let cls = 'note-srs-step-dot';

    if (idx < info.step) cls += ' done';
    else if (idx === info.step) cls += info.isDue ? ' active-due' : ' active';

    return `<span class="${cls}" title="Ступень ${idx + 1}: через ${days} дн">${days}д</span>`;
  }).join('<span class="note-srs-arrow">➔</span>');

  if (info.isDue) {
    return `

      <div class="note-srs-status-badge note-srs-due" title="По графику 1/3/7/21/30 конспект подошёл к повторению сегодня">

        <span class="u-plat-04"><span class="note-srs-badge-icon">🔥</span><span class="note-srs-badge-text">Пора повторить сегодня (Ступень ${info.step + 1}: ${info.interval} дн)</span></span>

        <div class="u-inline-row u-gap-8 u-wrap">

          <div class="note-srs-ladder">${ladderHTML}</div>

          <button type="button" class="btn btn-clay s-note-1" data-srs-note-pass="${noteId}">✓ Закрепить</button>

        </div>

      </div>`;
  }

  if (info.mastered) {
    return `

      <div class="note-srs-status-badge note-srs-mastered" title="Конспект усвоен на 30+ дней">

        <span class="u-plat-04"><span class="note-srs-badge-icon">👑</span><span class="note-srs-badge-text">Закреплено в памяти (${info.interval} дн · след.: ${info.dueDate})</span></span>

        <div class="note-srs-ladder">${ladderHTML}</div>

      </div>`;
  }

  return `

    <div class="note-srs-status-badge note-srs-scheduled" title="Следующее повторение: ${info.dueDate}">

      <span class="u-plat-04"><span class="note-srs-badge-icon">📅</span><span class="note-srs-badge-text">Повторение через ${Math.max(1, info.daysDiff)} дн (${info.dueDate})</span></span>

      <div class="note-srs-ladder">${ladderHTML}</div>

    </div>`;
}

export {
  buildNoteRemediationContext,
  findOwnerNoteForDeckId,
  findOwnerNoteForTask,
  getMatchingDecksForNote,
  getMatchingTasksForNote,
  isDeckCompleted,
} from './note_matching.js';
