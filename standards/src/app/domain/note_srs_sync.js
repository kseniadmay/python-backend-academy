/**
 * Доменная синхронизация SRS конспектов с карточками и задачами Zen IDE (слой D7).
 */

import { requestRender } from '../core/app_bus.js';
import { NOTE_SRS_SCHEDULE } from '../core/constants.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { addDaysToDateKey, dateIsoKey } from '../core/time_and_streak.js';
import { buildNoteRemediationContext, findOwnerNoteForDeckId, findOwnerNoteForTask } from './note_matching.js';
import {
  _resolveCardObjectByKey,
  _resolveTaskObjectById,
  getTaskCanonicalNoteId,
  isCardLeechForNote,
  selectBestNoteStepForCard,
} from './note_resolvers.js';
import { saveCardsHubPosState } from './srs_filters.js';
import { ALL_NOTES_COMBINED, PY_SKILLS_BY_ID } from './tracks.js';

/** @param {Record<string, any> | null | undefined} curItem @param {Record<string, any> | null | undefined} curNote @param {boolean} isFullMode @param {string | null | undefined} forcedId */
export function resolveSrsNoteSessionContext(curItem, curNote, isFullMode, forcedId) {
  const noteObj = curNote || (curItem && curItem.noteObj) || {};
  const steps =
    noteObj.steps && noteObj.steps.length > 0
      ? noteObj.steps
      : [{ title: (curItem && curItem.title) || 'Конспект теории', html: '<p>Конспект готов к повторению.</p>' }];
  const noteId = (curItem && curItem.noteId) || forcedId || '';

  let remCtx = {
    /** @type {number[]} */
    focusSteps: [],
    errorRatio: 0,
    deckSize: 0,
    reason: '',
    failedTasksCount: 0,
    failedCardsCount: 0,
    partialCardsCount: 0,
  };

  const forcedCardKey = forcedId && cardsHubState && cardsHubState.forcedCardKey ? cardsHubState.forcedCardKey : null;
  if (forcedId && forcedCardKey && steps.length > 1) {
    const card = _resolveCardObjectByKey(forcedCardKey);
    if (card) {
      const pick = selectBestNoteStepForCard(steps, card, { noteId: forcedId });
      if (pick && Number.isInteger(pick.stepIdx) && (pick.exact || pick.score > 0)) {
        remCtx = {
          focusSteps: [pick.stepIdx],
          errorRatio: 0,
          deckSize: 0,
          reason: 'forced_card',
          failedTasksCount: 0,
          failedCardsCount: 0,
          partialCardsCount: 0,
        };
      }
    }
  } else if (!forcedId && noteId) {
    remCtx = buildNoteRemediationContext(noteId, noteObj);
  }

  const hasFocusTarget = Boolean(remCtx.focusSteps.length > 0 && remCtx.focusSteps.length < steps.length);
  const isFocusedNoteMode = Boolean(!isFullMode && hasFocusTarget);
  const activeStepIndices = isFocusedNoteMode
    ? remCtx.focusSteps.slice()
    : steps.map((/** @type {unknown} */ _, /** @type {number} */ idx) => idx);

  let rawSIdx = Math.min(Math.max(0, Number((cardsHubState && cardsHubState.noteStepIdx) || 0)), steps.length - 1);
  if (isFocusedNoteMode && activeStepIndices.indexOf(rawSIdx) === -1) {
    rawSIdx = activeStepIndices[0];
  }
  const activePos = Math.max(0, activeStepIndices.indexOf(rawSIdx));
  const prevStepIdx = activePos > 0 ? activeStepIndices[activePos - 1] : -1;
  const nextStepIdx = activePos + 1 < activeStepIndices.length ? activeStepIndices[activePos + 1] : -1;

  return {
    steps: steps,
    remCtx: remCtx,
    hasFocusTarget: hasFocusTarget,
    isFocusedNoteMode: isFocusedNoteMode,
    activeStepIndices: activeStepIndices,
    sIdx: rawSIdx,
    activePos: activePos,
    prevStepIdx: prevStepIdx,
    nextStepIdx: nextStepIdx,
    isLastStep: nextStepIdx < 0,
  };
}

/** @param {string} cardKey @param {number} grade */
export function syncNoteSrsFromCardRating(cardKey, grade) {
  if (!cardKey) return;
  const noteId = findOwnerNoteForDeckId(cardKey);
  if (!noteId || ALL_NOTES_COMBINED === undefined || !ALL_NOTES_COMBINED[noteId]) return;

  ensureExtendedState();
  if (!state.noteSrs || typeof state.noteSrs !== 'object') state.noteSrs = {};
  const today = dateIsoKey();
  const g = Number(grade) || 3;

  if (g >= 3) {
    const entry = state.noteSrs[noteId];
    if (!entry) return;
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.filter((k) => k !== cardKey) : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.filter((k) => k !== cardKey) : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;

    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.lastSignalAt = Date.now();

    const stillTriggered = pressure >= 2.0 || failedCards.some(isCardLeechForNote) || failedTasks.length > 0;
    if (!stillTriggered) {
      entry.errorTriggered = false;
      entry.penaltyLevel = 0;
      entry.focusSteps = [];
      const fallbackDue = addDaysToDateKey(today, Math.max(1, Number(entry.interval) || NOTE_SRS_SCHEDULE[0]));
      const prevDue = typeof entry.prevDueDate === 'string' ? entry.prevDueDate : '';
      entry.dueDate = prevDue && prevDue > today ? prevDue : fallbackDue;
      delete entry.prevDueDate;
    } else if (buildNoteRemediationContext) {
      const remAfterHeal = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
      entry.focusSteps = Array.isArray(remAfterHeal.focusSteps) ? remAfterHeal.focusSteps.slice() : [];
    }
    runtimeCache.noteSrsStatsMemo = null;
    return;
  }

  if (g === 1 || g === 2) {
    let entry = state.noteSrs[noteId];
    const futureDefaultDue = addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]);
    if (!entry) {
      entry = {
        step: 0,
        interval: NOTE_SRS_SCHEDULE[0],
        lastReview: today,
        dueDate: futureDefaultDue,
        reviewCount: 1,
        mastered: false,
        pressure: 0,
        failedCards: [],
        partialCards: [],
        failedTasks: [],
        penaltyLevel: 0,
        errorTriggered: false,
      };
      state.noteSrs[noteId] = entry;
    }

    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];

    if (g === 1) {
      if (!failedCards.includes(cardKey)) failedCards.push(cardKey);
      const pIdx = partialCards.indexOf(cardKey);
      if (pIdx >= 0) partialCards.splice(pIdx, 1);
    } else {
      if (!failedCards.includes(cardKey) && !partialCards.includes(cardKey)) {
        partialCards.push(cardKey);
      }
    }

    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.lastSignalAt = Date.now();

    const isLeech = (g === 1 && isCardLeechForNote(cardKey)) || failedCards.some(isCardLeechForNote);
    const shouldTrigger = pressure >= 2.0 || isLeech || failedTasks.length > 0;
    if (shouldTrigger) {
      if (!entry.errorTriggered && entry.dueDate && entry.dueDate > today) {
        entry.prevDueDate = entry.dueDate;
      }
      const prevPenalty = Number(entry.penaltyLevel) || 0;
      if (pressure >= 2.5 || failedTasks.length > 0) {
        if (prevPenalty < 2) {
          entry.step = 0;
          entry.interval = NOTE_SRS_SCHEDULE[0];
          entry.penaltyLevel = 2;
        }
      } else if (prevPenalty < 1) {
        const curStep = Math.min(Math.max(0, Number(entry.step) || 0), NOTE_SRS_SCHEDULE.length - 1);
        entry.step = Math.max(0, curStep - 1);
        entry.interval = NOTE_SRS_SCHEDULE[entry.step];
        entry.penaltyLevel = 1;
      }
      entry.errorTriggered = true;
      entry.dueDate = today;
      entry.mastered = false;
      if (buildNoteRemediationContext) {
        const remAfterCard = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
        entry.focusSteps = Array.isArray(remAfterCard.focusSteps) ? remAfterCard.focusSteps.slice() : [];
      }
    }
    runtimeCache.noteSrsStatsMemo = null;
    return;
  }
}

/** @param {number | string} taskId @param {Record<string, any>} [opts] */
export function syncNoteSrsFromTaskFailure(taskId, opts) {
  if (taskId === null || typeof taskId === 'undefined') return;
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = _resolveTaskObjectById(taskId);
  const skId = String(o.skillId || (tObj && tObj.skillId) || '').trim();
  const sk =
    skId && /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[skId]
      ? /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[skId]
      : null;
  let noteId = '';
  if (tObj && tObj.noteId && ALL_NOTES_COMBINED[tObj.noteId]) {
    noteId = tObj.noteId;
  }
  if (!noteId && sk) {
    noteId = findOwnerNoteForTask(taskId, sk) || '';
  }
  if (!noteId) {
    noteId = getTaskCanonicalNoteId(tObj, o.noteId || '') || '';
  }
  if (!noteId || ALL_NOTES_COMBINED === undefined || !ALL_NOTES_COMBINED[noteId]) return;

  ensureExtendedState();
  if (!state.noteSrs || typeof state.noteSrs !== 'object') state.noteSrs = {};
  const today = dateIsoKey();
  let entry = state.noteSrs[noteId];
  if (!entry) {
    entry = {
      step: 0,
      interval: NOTE_SRS_SCHEDULE[0],
      lastReview: today,
      dueDate: today,
      reviewCount: 1,
      mastered: false,
      pressure: 0,
      failedCards: [],
      partialCards: [],
      failedTasks: [],
      penaltyLevel: 0,
      errorTriggered: true,
    };
    state.noteSrs[noteId] = entry;
  }

  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
  const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
  if (!failedTasks.includes(tidStr)) failedTasks.push(tidStr);

  const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
  entry.failedCards = failedCards;
  entry.partialCards = partialCards;
  entry.failedTasks = failedTasks;
  entry.pressure = pressure;
  if (!entry.errorTriggered && entry.dueDate && entry.dueDate > today) {
    entry.prevDueDate = entry.dueDate;
  }
  entry.errorTriggered = true;
  entry.dueDate = today;
  entry.mastered = false;
  entry.lastSignalAt = Date.now();

  const prevPenalty = Number(entry.penaltyLevel) || 0;
  if (pressure >= 2.0) {
    if (prevPenalty < 2) {
      entry.step = 0;
      entry.interval = NOTE_SRS_SCHEDULE[0];
      entry.penaltyLevel = 2;
    }
  } else if (prevPenalty < 1) {
    const curStep = Math.min(Math.max(0, Number(entry.step) || 0), NOTE_SRS_SCHEDULE.length - 1);
    entry.step = Math.max(0, curStep - 1);
    entry.interval = NOTE_SRS_SCHEDULE[entry.step];
    entry.penaltyLevel = 1;
  }
  if (buildNoteRemediationContext) {
    const remAfterTask = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
    entry.focusSteps = Array.isArray(remAfterTask.focusSteps) ? remAfterTask.focusSteps.slice() : [];
  }
  runtimeCache.noteSrsStatsMemo = null;
}

/** @param {number | string} taskId @param {Record<string, any>} [opts] */
export function healNoteSrsFromTaskSuccess(taskId, opts) {
  if (taskId === null || typeof taskId === 'undefined') return;
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = _resolveTaskObjectById(taskId);
  const skId = String(o.skillId || (tObj && tObj.skillId) || '').trim();
  const sk =
    skId && /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[skId]
      ? /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[skId]
      : null;
  let noteId = '';
  if (tObj && tObj.noteId && ALL_NOTES_COMBINED[tObj.noteId]) {
    noteId = tObj.noteId;
  }
  if (!noteId && sk) {
    noteId = findOwnerNoteForTask(taskId, sk) || '';
  }
  if (!noteId) {
    noteId = getTaskCanonicalNoteId(tObj, o.noteId || '') || '';
  }
  if (!noteId || state === undefined || !state.noteSrs || !state.noteSrs[noteId]) return;

  const entry = state.noteSrs[noteId];
  const prevFailedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks : [];
  if (!prevFailedTasks.includes(tidStr)) return;

  const today = dateIsoKey();
  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
  const failedTasks = prevFailedTasks.filter((id) => String(id) !== tidStr);
  const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;

  entry.failedTasks = failedTasks;
  entry.pressure = pressure;
  entry.lastSignalAt = Date.now();

  const stillTriggered = pressure >= 2.0 || failedCards.some(isCardLeechForNote) || failedTasks.length > 0;
  if (!stillTriggered) {
    entry.errorTriggered = false;
    entry.penaltyLevel = 0;
    entry.focusSteps = [];
    const fallbackDue = addDaysToDateKey(today, Math.max(1, Number(entry.interval) || NOTE_SRS_SCHEDULE[0]));
    const prevDue = typeof entry.prevDueDate === 'string' ? entry.prevDueDate : '';
    entry.dueDate = prevDue && prevDue > today ? prevDue : fallbackDue;
    delete entry.prevDueDate;
  } else if (ALL_NOTES_COMBINED[noteId]) {
    const remAfterTaskHeal = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
    entry.focusSteps = Array.isArray(remAfterTaskHeal.focusSteps) ? remAfterTaskHeal.focusSteps.slice() : [];
  }
  runtimeCache.noteSrsStatsMemo = null;
}

export function scrollSrsNoteToTop() {
  const doScroll = function () {
    try {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
      const rootEl = document.getElementById('view-root');
      if (rootEl) rootEl.scrollTop = 0;
    } catch (_e) {
      logRuntimeWarning('domain/note_srs_sync', _e);
    }
  };
  doScroll();
  if ('requestAnimationFrame' in globalThis) requestAnimationFrame(doScroll);
}

export function advanceToNextSrsNote() {
  cardsHubState.forcedNoteId = null;
  cardsHubState.forcedCardKey = null;
  cardsHubState.noteFullMode = false;
  cardsHubState.noteStepIdx = 0;
  cardsHubState.noteChunkIdx = 0;
  cardsHubState.noteCompleted = false;
  cardsHubState._autoFocusedNoteId = null;
  cardsHubState.notePos = 0;
  saveCardsHubPosState();
  requestRender();
  scrollSrsNoteToTop();
}
