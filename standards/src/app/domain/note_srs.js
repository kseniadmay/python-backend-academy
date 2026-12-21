import { CANONICAL_NOTE_DECKS_MAP, CANONICAL_NOTE_TASKS_MAP } from '../../data/canonical_maps.js';
import { playSound } from '../core/audio.js';
import { NOTE_SRS_SCHEDULE } from '../core/constants.js';
import { saveState } from '../core/persistence.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { pySkillViewState, state } from '../core/store.js';
import { addDaysToDateKey, dateIsoKey } from '../core/time_and_streak.js';
import { _resolveCardObjectByKey } from '../ui/code_format.js';
import { _resolveTaskObjectById, selectBestNoteStepForCard, selectBestNoteStepForTask } from '../ui/zen_ide.js';
import { getCleanSkillFids, getCleanSkillTids } from '../views/python_mastery.js';
import {
  computeNoteThermodynamicDelta,
  findLinkedSkillAndDeckForNote,
  hasNoteErrorTrigger,
  isCardLeechForNote,
} from '../views/settings_and_search.js';
import { isMastered } from './echelons.js';
import { getEffectiveSrsQueueResetAt, isNoteAllowedInSrsQueue } from './srs.js';
import { getDeckCardCount } from './track_loader.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  awardXp,
  getSkillBeadsPlan,
  PY_SKILLS_BY_ID,
  skillHasIdeTasks,
} from './tracks.js';

// =========================================================================

// CANONICAL_NOTE_DECKS_MAP: Эталонное семантическое связывание конспектов и колод

// =========================================================================

export function isDeckCompleted(fid) {
  if (!fid || typeof fid !== 'string') return false;
  const rpc = globalThis.window ? runtimeCache.renderPassCache : null;
  if (rpc && Object.prototype.hasOwnProperty.call(rpc.decksDone, fid)) {
    return rpc.decksDone[fid];
  }
  ensureExtendedState();
  let res = false;
  if (state && Array.isArray(state.reviewedDecks) && state.reviewedDecks.includes(fid)) {
    res = true;
  } else if (ALL_DECKS_COMBINED[fid]) {
    const totalCards = getDeckCardCount(ALL_DECKS_COMBINED[fid]);
    if (totalCards > 0) {
      let allRated = true;
      for (let idx = 0; idx < totalCards; idx++) {
        const ck = fid + ':' + idx;
        const rated =
          Number(state && state.cardRatings && state.cardRatings[ck]) > 0 ||
          Boolean(state && state.cardSrs && state.cardSrs[ck]);
        if (!rated) {
          allRated = false;
          break;
        }
      }
      if (allRated) res = true;
    }
  }
  if (rpc) rpc.decksDone[fid] = res;
  return res;
}

export function getMatchingDecksForNote(kId, sk) {
  if (!sk) return [];
  const fIds = getCleanSkillFids(sk);
  if (CANONICAL_NOTE_DECKS_MAP[kId]) {
    return CANONICAL_NOTE_DECKS_MAP[kId].filter((fid) => fIds.includes(fid));
  }
  return [];
}

export function getMatchingTasksForNote(kId, sk) {
  if (!sk) return [];
  if (!skillHasIdeTasks(sk)) return [];
  const tIds = getCleanSkillTids(sk);
  const noteTasks = [];
  const seen = new Set();
  const pushUnique = (tid) => {
    const key = String(tid);
    if (!seen.has(key)) {
      seen.add(key);
      noteTasks.push(tid);
    }
  };
  if (Array.isArray(IDE_TASKS)) {
    for (let i = 0; i < IDE_TASKS.length; i++) {
      const t = IDE_TASKS[i];
      if (t && t.noteId === kId) {
        pushUnique(t.id);
      }
    }
  }
  if (noteTasks.length === 0 && CANONICAL_NOTE_TASKS_MAP[kId]) {
    CANONICAL_NOTE_TASKS_MAP[kId].filter((tid) => tIds.some((id) => String(id) === String(tid))).forEach(pushUnique);
  }
  return noteTasks;
}

export function findOwnerNoteForTask(tid, sk) {
  if (!sk || !sk.kIds) return null;
  if (getSkillBeadsPlan) {
    const plan = getSkillBeadsPlan(sk);
    const hit = plan.find((c) => c.taskIds.some((t) => String(t) === String(tid)));
    if (hit) return hit.kId;
  }
  for (let i = 0; i < sk.kIds.length; i++) {
    const kId = sk.kIds[i];
    const tasks = getMatchingTasksForNote(kId, sk);
    if (tasks.some((t) => String(t) === String(tid))) return kId;
  }
  return sk.kIds[0] || null;
}

export function findOwnerNoteForDeckId(deckIdOrKey) {
  if (!deckIdOrKey) return null;
  const keyStr = String(deckIdOrKey).trim();
  const hasCardIdx = keyStr.indexOf(':') > 0;
  const rawId = keyStr.split(':')[0].trim();
  const baseId = rawId.includes('@') ? rawId : rawId.split('@')[0];

  // 1. Если колода открыта в контексте навыка pySkillViewState (внутри урока #/skill/...)
  if (
    pySkillViewState &&
    pySkillViewState.kId &&
    typeof pySkillViewState.sid !== 'undefined' &&
    globalThis.location?.hash &&
    location.hash.includes('/skill/')
  ) {
    const curSk = PY_SKILLS_BY_ID !== undefined ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null;
    if (curSk && Array.isArray(curSk.fIds) && (curSk.fIds.includes(rawId) || curSk.fIds.includes(baseId))) {
      if (hasCardIdx && ALL_NOTES_COMBINED !== undefined) {
        const cObjSkill = _resolveCardObjectByKey(keyStr);
        if (cObjSkill && cObjSkill.noteId && ALL_NOTES_COMBINED[cObjSkill.noteId]) {
          return cObjSkill.noteId;
        }
      }
      return pySkillViewState.kId;
    }
  }

  // 1.2. Прямой SSOT-маппинг из данных самой карточки (card.noteId)
  if (hasCardIdx && ALL_NOTES_COMBINED !== undefined) {
    if (!runtimeCache.cardOwnerNoteCache) runtimeCache.cardOwnerNoteCache = {};
    if (runtimeCache.cardOwnerNoteCache[keyStr]) return runtimeCache.cardOwnerNoteCache[keyStr];
    const directCard = _resolveCardObjectByKey(keyStr);
    if (directCard && typeof directCard.noteId === 'string' && ALL_NOTES_COMBINED[directCard.noteId]) {
      runtimeCache.cardOwnerNoteCache[keyStr] = directCard.noteId;
      return directCard.noteId;
    }
  }

  // 2. Ищем по всем юнитам и навыкам всех треков
  if (ALL_UNITS_COMBINED !== undefined) {
    for (let i = 0; i < ALL_UNITS_COMBINED.length; i++) {
      const u = ALL_UNITS_COMBINED[i];
      if (!u || !Array.isArray(u.skills)) continue;
      for (let j = 0; j < u.skills.length; j++) {
        const sk = u.skills[j];
        if (!sk || !Array.isArray(sk.fIds)) continue;
        if (sk.fIds.includes(rawId) || sk.fIds.includes(baseId)) {
          if (Array.isArray(sk.kIds)) {
            for (let k = 0; k < sk.kIds.length; k++) {
              const kid = sk.kIds[k];
              const matched = getMatchingDecksForNote(kid, sk);
              if (Array.isArray(matched) && (matched.includes(rawId) || matched.includes(baseId))) {
                return kid;
              }
            }
            if (sk.kIds.length > 0) return sk.kIds[0];
          }
        }
      }
    }
  }

  // 3. Fallback: прямой поиск по CANONICAL_NOTE_DECKS_MAP
  if (CANONICAL_NOTE_DECKS_MAP !== undefined) {
    for (const kid in CANONICAL_NOTE_DECKS_MAP) {
      const decks = CANONICAL_NOTE_DECKS_MAP[kid];
      if (Array.isArray(decks)) {
        if (decks.includes(rawId) || decks.includes(baseId)) {
          return kid;
        }
        if ((rawId === 'Ф-229' || baseId === 'Ф-229') && decks.includes('Ф-005')) return kid;
        if ((rawId === 'Ф-231' || baseId === 'Ф-231') && decks.includes('Ф-006')) return kid;
      }
    }
  }

  return null;
}

export function buildNoteRemediationContext(noteId, noteObj) {
  const empty = {
    focusSteps: [],
    errorRatio: 0,
    deckSize: 0,
    reason: '',
    failedTasksCount: 0,
    failedCardsCount: 0,
    partialCardsCount: 0,
  };
  if (!noteId || state === undefined || !state.noteSrs) return empty;
  const entry = state.noteSrs[noteId];
  if (!entry || typeof entry !== 'object') return empty;

  const steps = noteObj && Array.isArray(noteObj.steps) ? noteObj.steps : [];
  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards : [];
  const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks : [];
  const savedFocus = Array.isArray(entry.focusSteps)
    ? Array.from(new Set(entry.focusSteps.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < steps.length)))
    : [];

  if (failedCards.length === 0 && partialCards.length === 0 && failedTasks.length === 0 && savedFocus.length === 0) {
    return empty;
  }

  let deckSize = 0;
  try {
    const linked = findLinkedSkillAndDeckForNote(noteId);
    if (linked && linked.deckId && ALL_DECKS_COMBINED[linked.deckId]) {
      deckSize = (ALL_DECKS_COMBINED[linked.deckId].cards || []).length;
    }
  } catch (_e) {
    logRuntimeWarning('domain/note_srs', _e);
  }
  const errorRatio =
    deckSize > 0
      ? Math.min(1, (failedCards.length + partialCards.length * 0.5) / deckSize)
      : failedTasks.length > 0
        ? 1
        : savedFocus.length > 0
          ? 0.5
          : 0;

  let reason = '';
  if (failedTasks.length > 0 && (failedCards.length > 0 || partialCards.length > 0)) {
    reason = 'mixed';
  } else if (failedTasks.length > 0) {
    reason = 'task';
  } else if (failedCards.length > 0 || partialCards.length > 0) {
    reason = 'card';
  } else if (savedFocus.length > 0) {
    reason = 'saved';
  }

  if (steps.length <= 1) {
    return {
      focusSteps: steps.length === 1 ? [0] : [],
      errorRatio: errorRatio,
      deckSize: deckSize,
      reason: reason,
      failedTasksCount: failedTasks.length,
      failedCardsCount: failedCards.length,
      partialCardsCount: partialCards.length,
    };
  }

  const stepWeights = new Map();
  const hardStepsSet = new Set();
  const addVote = (idx, weight, isHard) => {
    if (!Number.isInteger(idx) || idx < 0 || idx >= steps.length) return;
    stepWeights.set(idx, (stepWeights.get(idx) || 0) + weight);
    if (isHard) hardStepsSet.add(idx);
  };

  failedTasks.forEach((tid) => {
    {
      const tObj = _resolveTaskObjectById(tid);
      if (!tObj) return;
      if (selectBestNoteStepForTask) {
        const pick = selectBestNoteStepForTask(steps, tObj, { noteId });
        if (pick && Number.isInteger(pick.stepIdx) && pick.exact) {
          addVote(pick.stepIdx, 5.0, true);
        }
      }
    }
  });

  failedCards.forEach((cardKey) => {
    {
      const card = _resolveCardObjectByKey(cardKey);
      if (!card) return;
      const isLeech = isCardLeechForNote(cardKey);
      if (selectBestNoteStepForCard) {
        const pick = selectBestNoteStepForCard(steps, card, { noteId });
        if (pick && Number.isInteger(pick.stepIdx) && pick.exact) {
          addVote(pick.stepIdx, isLeech ? 3.5 : 2.5, true);
        }
      }
    }
  });

  partialCards.forEach((cardKey) => {
    {
      const card = _resolveCardObjectByKey(cardKey);
      if (!card) return;
      if (selectBestNoteStepForCard) {
        const pick = selectBestNoteStepForCard(steps, card, { noteId });
        if (pick && Number.isInteger(pick.stepIdx) && pick.exact) {
          addVote(pick.stepIdx, 1.5, false);
        }
      }
    }
  });

  if (stepWeights.size === 0 && savedFocus.length > 0) {
    savedFocus.forEach((idx) => {
      addVote(idx, 2.0, true);
    });
  }

  let focusSteps = [];
  if (hardStepsSet.size > 0) {
    // Включаем все уникальные параграфы по реальным ошибкам (задачи + карточки) без отбрасывания слабых по весу
    const combined = new Set(hardStepsSet);
    // Подмешиваем partialCards, если суммарно остаёмся в точечном режиме (< steps.length)
    Array.from(stepWeights.entries())
      .filter((p) => !combined.has(p[0]))
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .forEach((p) => {
        if (combined.size + 1 < steps.length) combined.add(p[0]);
      });
    focusSteps = Array.from(combined).sort((a, b) => a - b);
  } else if (stepWeights.size > 0) {
    focusSteps = Array.from(stepWeights.keys()).sort((a, b) => a - b);
  }

  return {
    focusSteps: focusSteps,
    errorRatio: errorRatio,
    deckSize: deckSize,
    reason: reason,
    failedTasksCount: failedTasks.length,
    failedCardsCount: failedCards.length,
    partialCardsCount: partialCards.length,
  };
}

// Фиксированный график повторения конспектов в днях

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

  const curStepsCount =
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

  if (!state.noteSrs[noteId]) {
    state.noteSrs[noteId] = {
      step: 0,

      interval: NOTE_SRS_SCHEDULE[0],

      lastReview: today,

      dueDate: addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]),

      reviewCount: 1,

      mastered: false,

      stepsCountAtRead: curStepsCount,
    };

    saveState(state);
  } else {
    let mutated = false;
    if (state.noteSrs[noteId].skipNotesReview) {
      delete state.noteSrs[noteId].skipNotesReview;
      state.noteSrs[noteId].lastReview = today;
      state.noteSrs[noteId].dueDate = addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]);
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
    lastSignalAt: Date.now(),
    stepsCountAtRead: noteObjForRem && Array.isArray(noteObjForRem.steps) ? noteObjForRem.steps.length : 0,
  };
  runtimeCache.noteSrsStatsMemo = null;
  if (!state.readNotes.includes(noteId)) state.readNotes.push(noteId);
  saveState(state);
}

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

          <button type="button" class="btn btn-clay" data-srs-note-pass="${noteId}" style="padding:3px 10px;font-size:0.72rem;border-radius:8px;font-weight:700;">✓ Закрепить</button>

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
