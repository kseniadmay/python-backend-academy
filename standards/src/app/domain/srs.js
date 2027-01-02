import { notifyTactileToast, requestRender } from '../core/app_bus.js';
import { performFullProgressSave, saveState } from '../core/persistence.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { getNoteSpacedRepetitionStats, getNoteSrsInfo } from './note_srs.js';
import { getPracticeSrsStats } from './practical_srs.js';
import {
  getDeckMaxReviewedAt,
  getEffectiveSrsQueueResetAt,
  isDeckAllowedInSrsQueue,
  isNoteAllowedInSrsQueue,
  saveCardsHubPosState,
  syncStage1LessonsToSrs,
} from './srs_filters.js';
import { getDeckCardCount, hasDeckCardAt } from './track_loader.js';
import { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED } from './tracks.js';

export {
  getEffectiveSrsQueueResetAt,
  isDeckAllowedInSrsQueue,
  isNoteAllowedInSrsQueue,
  saveCardsHubPosState,
  syncStage1LessonsToSrs,
};

/** @returns {void} */
export function hydrateCardsHubStateFromStore() {
  const initPos = state?.cardsHubPos && typeof state.cardsHubPos === 'object' ? state.cardsHubPos : {};
  const todayKey = dateIsoKey();
  const isSameDay = initPos.savedDate === todayKey;
  const resetAt = getEffectiveSrsQueueResetAt();

  if (typeof initPos.deckId === 'string' && ALL_DECKS_COMBINED[initPos.deckId]) {
    cardsHubState.deckId = initPos.deckId;
  } else if (!ALL_DECKS_COMBINED[cardsHubState.deckId]) {
    cardsHubState.deckId = 'Ф-001';
  }

  /** @type {import('../types.d.ts').DueQueueItem[]} */
  let savedDueQueue = [];
  if (
    isSameDay &&
    Array.isArray(initPos.dueQueue) &&
    initPos.dueQueue.length > 0 &&
    !initPos.completed &&
    (Number(initPos.updatedAt) || 0) >= resetAt
  ) {
    const seen = new Set();
    const srsMap = state?.cardSrs || {};
    savedDueQueue = initPos.dueQueue.filter((item) => {
      if (!item || typeof item.deckId !== 'string' || typeof item.cardIdx !== 'number') return false;
      if (!isDeckAllowedInSrsQueue(item.deckId, item.deckId + ':' + item.cardIdx)) return false;
      if (!hasDeckCardAt(ALL_DECKS_COMBINED[item.deckId], item.cardIdx)) return false;
      const ck = item.deckId + ':' + item.cardIdx;
      if (seen.has(ck)) return false;
      seen.add(ck);
      const srsEntry = srsMap[ck];
      if (srsEntry && srsEntry.lastReview === todayKey) return false;
      return true;
    });
  }

  const hasDrainedSavedQueue = Boolean(
    isSameDay && Array.isArray(initPos.dueQueue) && initPos.dueQueue.length > 0 && savedDueQueue.length === 0
  );

  cardsHubState.dueQueue = savedDueQueue;
  cardsHubState.duePos = 0;
  cardsHubState.completed = isSameDay ? !!initPos.completed || hasDrainedSavedQueue : false;
  cardsHubState.savedDate = todayKey;

  /** @type {Record<number, boolean>} */
  const reviewedDue = {};
  if (isSameDay && Array.isArray(savedDueQueue)) {
    savedDueQueue.forEach((item, idx) => {
      if (item && (item.reviewed === true || item.answered === true)) {
        reviewedDue[idx] = true;
      }
    });
  }
  cardsHubState.reviewedDueIndices = reviewedDue;
}

/** @param {import('../types.d.ts').SrsResetOpts | null} [opts] */
export function resetSrsQueueKeepHistory(opts) {
  const o = opts || {};
  ensureExtendedState();
  const nowTs = Date.now();
  state.srsQueueResetAt = Math.max(nowTs, (Number(state.srsQueueResetAt) || 0) + 1);
  state.srsSolvedResetAt = state.srsQueueResetAt;
  state.stage1Unit11CardsSeeded = true;
  state.stage1Unit11TasksSeeded = true;
  if (state.readingPositions && typeof state.readingPositions === 'object' && state.readingPositions.cards_hub) {
    Reflect.deleteProperty(state.readingPositions, 'cards_hub');
  }
  if (cardsHubState) {
    cardsHubState.dueQueue = [];
    cardsHubState.duePos = 0;
    cardsHubState.flipped = false;
    cardsHubState.sprintFinished = false;
    cardsHubState.sprintReviewedCount = 0;
    cardsHubState.sprintStep = 0;
    cardsHubState.sprintStartPos = 0;
    cardsHubState.completed = false;
    cardsHubState.reviewedDueIndices = {};
  }
  if (globalThis.window) {
    runtimeCache.dueCardsQueueMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.noteSrsStatsMemo = null;
    runtimeCache.srsDailyMemo = null;
    runtimeCache.stateRevision = (Number(runtimeCache.stateRevision) || 1) + 1;
  }
  saveState(state);
  if (!o.silent) {
    try {
      performFullProgressSave({ silent: true });
    } catch (e) {
      logRuntimeWarning('domain/srs', e);
    }
  }
  if (!o.skipRender) requestRender();
  if (!o.silent) {
    notifyTactileToast('✓ Очередь SRS обнулена. История ответов всех карточек сохранена.');
  }
  return state.srsQueueResetAt;
}

/** @returns {import('../types.d.ts').DueQueueItem[]} */
export function collectDueCardsQueue() {
  ensureExtendedState();
  const today = dateIsoKey();
  const p = globalThis.window ? runtimeCache.privateProfileData : null;
  const ui = p?.ui && typeof p.ui === 'object' ? p.ui : {};
  const cutoffTs = Number(p?.srsCutoffTimestamp || ui.srsCutoffTimestamp) || 0;
  const resetAt = getEffectiveSrsQueueResetAt();
  const memoKey = (runtimeCache.stateRevision || 1) + ':' + today + ':v4:' + cutoffTs + ':' + resetAt;
  if (runtimeCache.dueCardsQueueMemo && runtimeCache.dueCardsQueueMemo.key === memoKey) {
    return runtimeCache.dueCardsQueueMemo.val.slice();
  }
  syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};
  const ratings = state.cardRatings || {};
  /** @type {import('../types.d.ts').DueQueueItem[]} */
  const queue = [];
  const seen = new Set();
  Object.keys(srsMap).forEach((k) => {
    const item = srsMap[k];
    if (item?.dueDate && item.dueDate <= today) {
      if (resetAt > 0 && (Number(item.reviewedAt) || 0) < resetAt) return;
      if (item.lastReview === today) return;
      const parts = k.split(':');
      const did = parts[0];
      const cIdx = parseInt(parts[1], 10);
      if (isDeckAllowedInSrsQueue(did, k) && hasDeckCardAt(ALL_DECKS_COMBINED[did], cIdx)) {
        queue.push({ deckId: did, cardIdx: cIdx, dueDate: item.dueDate, rating: Number(ratings[k]) || 0 });
        seen.add(k);
      }
    }
  });

  // 2. Карточки со слабыми оценками (1..2), ещё не имеющие расписания в cardSrs

  Object.keys(ratings).forEach((k) => {
    {
      const r = Number(ratings[k]);

      if (r >= 1 && r <= 2 && !seen.has(k)) {
        const srsEntry = srsMap[k];

        if (resetAt > 0 && (!srsEntry || (Number(srsEntry.reviewedAt) || 0) < resetAt)) return;

        if (srsEntry?.dueDate) return;

        if (srsEntry && srsEntry.lastReview === today) return;

        const parts = k.split(':');

        const did = parts[0];

        const cIdx = parseInt(parts[1], 10);

        if (isDeckAllowedInSrsQueue(did, k) && hasDeckCardAt(ALL_DECKS_COMBINED[did], cIdx)) {
          queue.push({ deckId: did, cardIdx: cIdx, dueDate: null, rating: r });

          seen.add(k);
        }
      }
    }
  });

  // 3. Новые карточки из обновлённых уже пройденных колод (reviewedDecks), которых ещё нет в cardSrs/cardRatings

  (state.reviewedDecks || []).forEach((did) => {
    const dObj = typeof did === 'string' ? ALL_DECKS_COMBINED[did] : null;
    const totalInDeck = getDeckCardCount(dObj);
    if (!dObj || !isDeckAllowedInSrsQueue(did) || totalInDeck === 0) return;

    if (resetAt > 0 && getDeckMaxReviewedAt(did, srsMap) < resetAt) return;

    for (let cIdx = 0; cIdx < totalInDeck; cIdx++) {
      const k = did + ':' + cIdx;
      if (seen.has(k)) continue;
      if (srsMap[k] || Number(ratings[k]) > 0) continue;
      queue.push({ deckId: did, cardIdx: cIdx, dueDate: null, rating: 0, isNewInUpdatedDeck: true });
      seen.add(k);
    }
  });

  // Сортировка: сначала самые просроченные по дате, затем слабые нерасписанные карточки

  queue.sort((a, b) => {
    const aHasDate = !!a.dueDate;

    const bHasDate = !!b.dueDate;

    if (aHasDate && bHasDate && a.dueDate && b.dueDate) {
      return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
    }

    if (aHasDate && !bHasDate) return -1;

    if (!aHasDate && bHasDate) return 1;

    return (Number(a.rating) || 0) - (Number(b.rating) || 0);
  });

  runtimeCache.dueCardsQueueMemo = { key: memoKey, val: queue };

  return queue.slice();
}

/** @returns {import('../types.d.ts').NoteSrsInfoObj[]} */
export function collectDueNotesQueue() {
  if (typeof getNoteSpacedRepetitionStats !== 'function') return [];

  const stats = getNoteSpacedRepetitionStats();

  const dueQueue = (stats.dueNotes || []).filter((item) => item && isNoteAllowedInSrsQueue(item.noteId));

  const forcedId =
    cardsHubState?.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId] ? cardsHubState.forcedNoteId : null;

  if (forcedId) {
    return [
      Object.assign(
        {},
        getNoteSrsInfo(forcedId) || {
          noteId: forcedId,
          step: 0,
          interval: 1,
          nextInterval: 3,
          jumpInterval: 7,
          dueDate: dateIsoKey(),
          daysDiff: 0,
          reviewCount: 0,
          mastered: false,
          isDue: true,
        },
        {
          title: (ALL_NOTES_COMBINED[forcedId].title || forcedId).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim(),

          noteObj: ALL_NOTES_COMBINED[forcedId],
        }
      ),
    ];
  }

  return dueQueue;
}

// ================= SRS DAILY PROGRESS & RATING DOCK HELPERS =================

/** @returns {import('../types.d.ts').SrsDailyStatsObj} */
export function getSrsDailyProgressData() {
  ensureExtendedState();

  const today = dateIsoKey();
  const ideReadyFlag = runtimeCache.ideTasksReady ? '1' : '0';
  const memoKey = (runtimeCache.stateRevision || 1) + ':' + today + ':' + ideReadyFlag;
  if (runtimeCache.srsDailyMemo && runtimeCache.srsDailyMemo.key === memoKey) {
    return /** @type {import('../types.d.ts').SrsDailyStatsObj} */ (runtimeCache.srsDailyMemo.val);
  }

  // Карточки, повторённые сегодня:
  let cardsDoneToday = 0;
  if (state.cardSrs && typeof state.cardSrs === 'object') {
    Object.values(state.cardSrs).forEach((item) => {
      if (item && item.lastReview === today) cardsDoneToday++;
    });
  }

  // Конспекты, повторённые сегодня:
  let notesDoneToday = 0;
  if (state.noteSrs && typeof state.noteSrs === 'object') {
    Object.keys(state.noteSrs).forEach((noteId) => {
      {
        const item = state.noteSrs[noteId];
        if (isNoteAllowedInSrsQueue(noteId) && item && (item.lastReview === today || item.lastXpDate === today))
          notesDoneToday++;
      }
    });
  }

  // Практика (Zen IDE), повторённая и доступная сегодня:
  const pracStats = getPracticeSrsStats('all');
  const practiceDoneToday = Math.max(0, Number(pracStats.reviewedToday) || 0);
  const practiceDueRemaining = Math.max(0, Number(pracStats.availableToday) || 0);

  const cardStats = getSpacedRepetitionStats();
  const noteStats = getNoteSpacedRepetitionStats();

  const cardsDueRemaining = Math.max(0, Number(cardStats.dueTodayCardsCount) || 0);
  const notesDueRemaining = Math.max(0, Number(noteStats.dueCount) || 0);

  const totalDoneToday = practiceDoneToday + cardsDoneToday + notesDoneToday;
  const totalDueRemaining = practiceDueRemaining + cardsDueRemaining + notesDueRemaining;
  const totalTargetToday = totalDoneToday + totalDueRemaining;

  let pct = 0;
  let isComplete = false;
  if (totalDueRemaining === 0) {
    pct = 100;
    isComplete = true;
  } else if (totalTargetToday > 0) {
    pct = Math.min(99, Math.round((totalDoneToday / totalTargetToday) * 100));
    isComplete = false;
  } else {
    pct = 0;
    isComplete = false;
  }

  const resObj = {
    today,
    practiceDoneToday,
    practiceDueRemaining,
    practiceTotalDue: Math.max(0, Number(pracStats.totalDue) || 0),
    practiceNeededHelp: Math.max(0, Number(pracStats.neededHelpCount) || 0),
    practiceDailyLimit: Math.max(0, Number(pracStats.dailyLimit) || 0),
    practiceScheduledCount: Math.max(0, Number(pracStats.scheduledCount) || 0),
    cardsDoneToday,
    notesDoneToday,
    cardsDueRemaining,
    notesDueRemaining,
    totalDoneToday,
    totalDueRemaining,
    totalTargetToday,
    pct,
    isComplete,
  };
  runtimeCache.srsDailyMemo = { key: memoKey, val: resObj };
  return resObj;
}

/** @returns {import('../types.d.ts').SrsStatsObj} */
export function getSpacedRepetitionStats() {
  ensureExtendedState();
  const ratings = state.cardRatings || {};
  syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};
  const today = dateIsoKey();
  const resetAt = getEffectiveSrsQueueResetAt();
  const memoKey = (runtimeCache.stateRevision || 1) + ':' + today + ':' + resetAt;
  if (runtimeCache.srsStatsMemo && runtimeCache.srsStatsMemo.key === memoKey) {
    return /** @type {import('../types.d.ts').SrsStatsObj} */ (runtimeCache.srsStatsMemo.val);
  }

  const weakDecks = new Set();
  const dueTodayDecks = new Set();
  let weakCardsCount = 0;
  let dueTodayCardsCount = 0;
  let masteredCardsCount = 0;
  const countedDueKeys = new Set();

  Object.keys(srsMap).forEach((k) => {
    const item = srsMap[k];
    if (item?.dueDate) {
      if (item.interval >= 21) masteredCardsCount++;
      if (item.dueDate <= today) {
        if (resetAt > 0 && (Number(item.reviewedAt) || 0) < resetAt) return;
        if (item.lastReview === today) return;
        const parts = k.split(':');
        const did = parts[0];
        const cIdx = parseInt(parts[1], 10);
        if (isDeckAllowedInSrsQueue(did, k) && hasDeckCardAt(ALL_DECKS_COMBINED[did], cIdx)) {
          dueTodayCardsCount++;
          dueTodayDecks.add(did);
          countedDueKeys.add(k);
        }
      }
    }
  });

  Object.keys(ratings).forEach((k) => {
    const r = Number(ratings[k]);
    if (r >= 1 && r <= 2) {
      weakCardsCount++;
      const srsEntry = srsMap[k];
      if (!countedDueKeys.has(k) && !srsEntry?.dueDate) {
        if (resetAt > 0 && (!srsEntry || (Number(srsEntry.reviewedAt) || 0) < resetAt)) return;
        if (srsEntry && srsEntry.lastReview === today) return;
        const parts = k.split(':');
        const did = parts[0];
        const cIdx = parseInt(parts[1], 10);
        if (isDeckAllowedInSrsQueue(did, k) && hasDeckCardAt(ALL_DECKS_COMBINED[did], cIdx)) {
          dueTodayCardsCount++;
          dueTodayDecks.add(did);
          countedDueKeys.add(k);
        }
      }
    }
  });

  const reviewed = (state.reviewedDecks || []).filter((did) => ALL_DECKS_COMBINED[did]);

  // 3. Новые карточки из обновлённых уже пройденных колод (паритет с collectDueCardsQueue)
  reviewed.forEach((did) => {
    const dObj = ALL_DECKS_COMBINED[did];
    const totalInDeck = getDeckCardCount(dObj);
    if (!dObj || !isDeckAllowedInSrsQueue(did) || totalInDeck === 0) return;
    if (resetAt > 0 && getDeckMaxReviewedAt(did, srsMap) < resetAt) return;
    for (let cIdx = 0; cIdx < totalInDeck; cIdx++) {
      const k = did + ':' + cIdx;
      if (countedDueKeys.has(k) || srsMap[k] || Number(ratings[k]) > 0) continue;
      dueTodayCardsCount++;
      dueTodayDecks.add(did);
      countedDueKeys.add(k);
    }
  });

  const dueDecks = Array.from(new Set([...dueTodayDecks, ...weakDecks])).filter((did) => isDeckAllowedInSrsQueue(did));
  const dueDecksSet = new Set(dueDecks);
  reviewed.forEach((did) => {
    if (dueDecks.length < 4 && isDeckAllowedInSrsQueue(did) && !dueDecksSet.has(did)) {
      dueDecks.push(did);
      dueDecksSet.add(did);
    }
  });
  if (dueDecks.length === 0 && Object.keys(ALL_DECKS_COMBINED).length > 0) {
    dueDecks.push('Ф-001');
  }

  const srsStatsRes = {
    weakCardsCount,
    reviewedDecksCount: reviewed.length,
    dueTodayCardsCount,
    dueTodayDecksCount: dueTodayDecks.size,
    masteredCardsCount,
    dueDecks,
  };
  runtimeCache.srsStatsMemo = { key: memoKey, val: srsStatsRes };
  return srsStatsRes;
}
