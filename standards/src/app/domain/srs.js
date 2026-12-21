import { HR_NOTES } from '../../data/hr_screening_data.js';
import { SRS_QUEUE_RESET_EPOCH_TS } from '../core/constants.js';
import { performFullProgressSave, saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { showTactileToast } from '../ui/effects.js';
import { render } from '../views/router.js';
import { hasNoteErrorTrigger } from '../views/settings_and_search.js';
import { getNoteSpacedRepetitionStats, getNoteSrsInfo } from './note_srs.js';
import { getPracticeSrsStats } from './practical_srs.js';
import { getSpacedRepetitionStats } from './srs_thermo.js';
import { getDeckCardCount, hasDeckCardAt } from './track_loader.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  getDeckInterviewTier,
  getEffectiveSkillTier,
  PY_SKILLS_BY_ID,
  UNITS_BY_ID,
} from './tracks.js';

export function getEffectiveSrsQueueResetAt() {
  const stTs = state && Number(state.srsQueueResetAt) > 0 ? Number(state.srsQueueResetAt) : 0;
  return Math.max(stTs, SRS_QUEUE_RESET_EPOCH_TS);
}

export function resetSrsQueueKeepHistory(opts) {
  const o = opts || {};
  ensureExtendedState();
  const nowTs = Date.now();
  state.srsQueueResetAt = Math.max(nowTs, (Number(state.srsQueueResetAt) || 0) + 1);
  state.srsSolvedResetAt = state.srsQueueResetAt;
  state.stage1Unit11CardsSeeded = true;
  state.stage1Unit11TasksSeeded = true;
  if (state.readingPositions && typeof state.readingPositions === 'object' && state.readingPositions.cards_hub) {
    delete state.readingPositions.cards_hub;
  }
  if (cardsHubState) {
    cardsHubState.dueQueue = [];
    cardsHubState.duePos = 0;
    cardsHubState.flipped = false;
    cardsHubState.sprintFinished = false;
    cardsHubState.sprintReviewedCount = 0;
    cardsHubState.reviewedDueMap = {};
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
  if (!o.skipRender) render();
  if (!o.silent && showTactileToast) {
    showTactileToast('✓ Очередь SRS обнулена. История ответов всех карточек сохранена.');
  }
  return state.srsQueueResetAt;
}

// Фильтр очереди SRS из приватного профиля (например, эшелоны 1 и 2 всегда, остальные — только после прохождения/оценки с srsCutoffTimestamp)
export function isDeckAllowedInSrsQueue(deckId, cardKey) {
  const p = globalThis.window ? runtimeCache.privateProfileData : null;
  if (!p) return true;
  const ui = p.ui && typeof p.ui === 'object' ? p.ui : {};
  const allowed = Array.isArray(ui.srsAllowedEchelons)
    ? ui.srsAllowedEchelons
    : Array.isArray(p.srsAllowedEchelons)
      ? p.srsAllowedEchelons
      : [1, 2];
  if (!allowed.length) return true;
  if (allowed.includes(getDeckInterviewTier(deckId))) {
    return true;
  }
  const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;
  if (cutoffTs > 0 && state && state.cardSrs) {
    if (cardKey) {
      const entry = state.cardSrs[cardKey];
      return Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
    }
    const prefix = String(deckId || '') + ':';
    return Object.keys(state.cardSrs).some((k) => {
      if (!k.startsWith(prefix)) return false;
      const entry = state.cardSrs[k];
      return Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
    });
  }
  return false;
}

export function syncStage1LessonsToSrs() {
  if (state === undefined || !state) return;
  if (state.stage1Unit11CardsSeeded && state.stage1Unit11TasksSeeded) return;
  if (UNITS_BY_ID === undefined || !UNITS_BY_ID || !UNITS_BY_ID['1.1']) return;

  const u11 = UNITS_BY_ID['1.1'];
  const skills = Array.isArray(u11.skills) ? u11.skills : [];
  if (skills.length === 0) return;

  const deckIds = new Set();
  const noteIds = new Set();
  const taskSkillMap = new Map();
  skills.forEach((sk) => {
    if (!sk) return;
    (sk.fIds || []).forEach((fid) => {
      if (fid) deckIds.add(fid);
    });
    (sk.kIds || []).forEach((kid) => {
      if (kid) noteIds.add(kid);
    });
    (sk.taskIds || []).forEach((tid) => {
      if (tid !== undefined && tid !== null && !taskSkillMap.has(String(tid))) {
        taskSkillMap.set(String(tid), sk.id || '');
      }
    });
  });

  // Засеваем Юнит 1.1 только если он реально пройден в state (или явно разрешён в профиле)
  const isUnit11Completed = (() => {
    if (Array.isArray(state.passedUnitTests) && state.passedUnitTests.includes('1.1')) return true;
    const mastery = state.skillMastery && typeof state.skillMastery === 'object' ? state.skillMastery : {};
    if (skills.every((sk) => sk && (Number(mastery[sk.id]) || 0) >= 80)) return true;
    const readSet = new Set(Array.isArray(state.readNotes) ? state.readNotes : []);
    if (noteIds.size > 0 && Array.from(noteIds).every((k) => readSet.has(k))) return true;
    const revSet = new Set(Array.isArray(state.reviewedDecks) ? state.reviewedDecks : []);
    if (deckIds.size > 0 && Array.from(deckIds).every((d) => revSet.has(d))) return true;
    const p = globalThis.window ? runtimeCache.privateProfileData : null;
    const ui = p && p.ui && typeof p.ui === 'object' ? p.ui : {};
    const forced = Array.isArray(ui.srsSeedCompletedUnits)
      ? ui.srsSeedCompletedUnits
      : Array.isArray(p && p.srsSeedCompletedUnits)
        ? p.srsSeedCompletedUnits
        : null;
    if (forced && forced.includes('1.1')) return true;
    return false;
  })();
  if (!isUnit11Completed) return;

  if (!state.cardSrs || typeof state.cardSrs !== 'object') state.cardSrs = {};
  if (!state.taskSrs || typeof state.taskSrs !== 'object') state.taskSrs = {};

  const resetAt = getEffectiveSrsQueueResetAt();
  const today = dateIsoKey();
  const freshTs = Math.max(Date.now(), resetAt + 1);
  let changed = false;

  // 1. Карточки Юнита 1.1 (все колоды первого урока)
  if (!state.stage1Unit11CardsSeeded && ALL_DECKS_COMBINED && Object.keys(ALL_DECKS_COMBINED).length > 0) {
    deckIds.forEach((did) => {
      {
        const deck = ALL_DECKS_COMBINED[did];
        const totalInDeck = getDeckCardCount(deck);
        if (!deck || totalInDeck === 0) return;
        for (let idx = 0; idx < totalInDeck; idx++) {
          {
            const ck = did + ':' + idx;
            const cur = state.cardSrs[ck];
            if (!cur) {
              state.cardSrs[ck] = {
                reps: 0,
                interval: 0,
                ease: 2.5,
                lapses: 0,
                lastReview: null,
                dueDate: today,
                lastGrade: 0,
                reviewedAt: freshTs,
              };
              changed = true;
            } else if ((Number(cur.reviewedAt) || 0) < resetAt && cur.lastReview !== today) {
              state.cardSrs[ck] = Object.assign({}, cur, {
                dueDate: today,
                reviewedAt: freshTs,
              });
              changed = true;
            }
          }
        }
      }
    });
    state.stage1Unit11CardsSeeded = true;
  }

  // 2. Задачи Юнита 1.1 (все задачи первого урока — не ждём асинхронный tasks_bundle.js)
  if (!state.stage1Unit11TasksSeeded && taskSkillMap.size > 0) {
    const tasksMap = IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID : {};
    taskSkillMap.forEach((skId, tidStr) => {
      {
        const tObj = tasksMap[Number(tidStr)] || null;
        const cur = state.taskSrs[tidStr];
        if (!cur) {
          state.taskSrs[tidStr] = {
            interval: 1,
            ease: 2.5,
            reps: 0,
            lapses: 0,
            due: today,
            lastReviewed: null,
            reviewedAt: freshTs,
            lastOutcome: 'good',
            neededHelp: false,
            skillId: skId || (tObj && tObj.skillId) || '',
          };
          changed = true;
        } else if ((Number(cur.reviewedAt) || 0) < resetAt && cur.lastReviewed !== today) {
          state.taskSrs[tidStr] = Object.assign({}, cur, {
            due: today,
            reviewedAt: freshTs,
            skillId: cur.skillId || skId || (tObj && tObj.skillId) || '',
          });
          changed = true;
        }
      }
    });
    state.stage1Unit11TasksSeeded = true;
  }

  if (changed) {
    if (globalThis.window) {
      runtimeCache.dueCardsQueueMemo = null;
      runtimeCache.srsStatsMemo = null;
      runtimeCache.srsDailyMemo = null;
      runtimeCache.thermoCooldownMemo = null;
    }
    if (saveState) {
      try {
        saveState(state);
      } catch (_e) {
        logRuntimeWarning('domain/srs', _e);
      }
    }
  }
}

export function isNoteAllowedInSrsQueue(noteId) {
  const _errEntry = state.noteSrs ? state.noteSrs[noteId] : null;
  const _resetAt = getEffectiveSrsQueueResetAt();
  if (_resetAt > 0) {
    const _noteTs = _errEntry ? Math.max(Number(_errEntry.reviewedAt) || 0, Number(_errEntry.lastSignalAt) || 0) : 0;
    if (_noteTs < _resetAt) return false;
  }
  if (hasNoteErrorTrigger(_errEntry)) return true;
  if (_errEntry && _errEntry.skipNotesReview === true) return false;
  const p = globalThis.window ? runtimeCache.privateProfileData : null;
  if (!p) return true;
  const ui = p.ui && typeof p.ui === 'object' ? p.ui : {};
  const allowed = Array.isArray(ui.noteSrsAllowedEchelons)
    ? ui.noteSrsAllowedEchelons
    : Array.isArray(p.noteSrsAllowedEchelons)
      ? p.noteSrsAllowedEchelons
      : [1, 2];
  if (!allowed.length) return true;
  if (!runtimeCache.noteTierCache) runtimeCache.noteTierCache = {};
  let tier = runtimeCache.noteTierCache[noteId];
  if (typeof tier === 'undefined') {
    tier = null;
    if (Array.isArray(HR_NOTES) && HR_NOTES.some((note) => note && note.id === noteId)) {
      tier = 1;
    } else {
      const skills = new Map();
      const addSkill = (sk) => {
        if (sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId) && sk.id) skills.set(sk.id, sk);
      };
      if (PY_SKILLS_BY_ID) {
        Object.keys(PY_SKILLS_BY_ID).forEach((id) => {
          addSkill(PY_SKILLS_BY_ID[id]);
        });
      }
      if (Array.isArray(ALL_UNITS_COMBINED)) {
        ALL_UNITS_COMBINED.forEach((unit) => {
          (unit && Array.isArray(unit.skills) ? unit.skills : []).forEach(addSkill);
        });
      }
      const tiers = Array.from(skills.values()).map((sk) => getEffectiveSkillTier(sk.id));
      tier = tiers.length ? Math.min(...tiers) : null;
    }
    runtimeCache.noteTierCache[noteId] = tier;
  }
  if (tier === null) return false;
  if (allowed.includes(tier)) return true;
  const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;
  const entry = state.noteSrs ? state.noteSrs[noteId] : null;
  return cutoffTs > 0 && Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
}

export function saveCardsHubPosState() {
  ensureExtendedState();

  const today = dateIsoKey();

  const isDone = !!cardsHubState.completed;

  state.cardsHubPos = {
    hubTab: cardsHubState.hubTab === 'notes' ? 'notes' : 'cards',

    echelonFilter: cardsHubState.echelonFilter || 'all',

    unitFilter: cardsHubState.unitFilter || 'all',

    deckId: cardsHubState.deckId || 'Ф-001',

    cardIdx: cardsHubState.cardIdx || 0,

    flipped: !!cardsHubState.flipped,

    completed: isDone,

    dueMode: cardsHubState.dueMode !== false,

    duePos: isDone ? 0 : cardsHubState.duePos || 0,

    reviewedDueIndices: cardsHubState.reviewedDueIndices || {},

    reviewedCardIndices: cardsHubState.reviewedCardIndices || {},

    reviewedNoteSteps: cardsHubState.reviewedNoteSteps || {},

    dueQueue: isDone || !Array.isArray(cardsHubState.dueQueue) ? [] : cardsHubState.dueQueue,

    notePos: cardsHubState.notePos || 0,

    noteStepIdx: cardsHubState.noteStepIdx || 0,

    noteFullMode: !!cardsHubState.noteFullMode,

    forcedNoteId: cardsHubState.forcedNoteId || null,

    forcedCardKey: cardsHubState.forcedCardKey || null,

    sprintNum: cardsHubState.sprintNum || 1,

    hubDoneToday: cardsHubState.hubDoneToday || 0,

    sprintStep: cardsHubState.sprintStep || 0,

    sprintStartPos:
      typeof cardsHubState.sprintStartPos === 'number' && !isNaN(cardsHubState.sprintStartPos)
        ? cardsHubState.sprintStartPos
        : 0,

    sprintFinished: !!cardsHubState.sprintFinished,

    sprintPhase: cardsHubState.sprintPhase || null,

    savedDate: today,

    updatedAt: Date.now(),
  };

  saveState(state);
}

export function collectDueCardsQueue() {
  ensureExtendedState();
  const today = dateIsoKey();
  const p = globalThis.window ? runtimeCache.privateProfileData : null;
  const ui = p && p.ui && typeof p.ui === 'object' ? p.ui : {};
  const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;
  const resetAt = getEffectiveSrsQueueResetAt();
  const memoKey = (runtimeCache.stateRevision || 1) + ':' + today + ':v4:' + cutoffTs + ':' + resetAt;
  if (runtimeCache.dueCardsQueueMemo && runtimeCache.dueCardsQueueMemo.key === memoKey) {
    return runtimeCache.dueCardsQueueMemo.val.slice();
  }
  syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};
  const ratings = state.cardRatings || {};
  const queue = [];
  const seen = new Set();
  Object.keys(srsMap).forEach((k) => {
    const item = srsMap[k];
    if (item && item.dueDate && item.dueDate <= today) {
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

        if (srsEntry && srsEntry.dueDate) return;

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

    if (resetAt > 0) {
      const deckPrefix = did + ':';
      const hasFreshReview = Object.keys(srsMap).some(
        (k) => k.startsWith(deckPrefix) && (Number(srsMap[k] && srsMap[k].reviewedAt) || 0) >= resetAt
      );
      if (!hasFreshReview) return;
    }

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

    if (aHasDate && bHasDate) return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;

    if (aHasDate && !bHasDate) return -1;

    if (!aHasDate && bHasDate) return 1;

    return (a.rating || 0) - (b.rating || 0);
  });

  runtimeCache.dueCardsQueueMemo = { key: memoKey, val: queue };

  return queue.slice();
}

export function collectDueNotesQueue() {
  if (typeof getNoteSpacedRepetitionStats !== 'function') return [];

  const stats = getNoteSpacedRepetitionStats();

  const dueQueue = (stats.dueNotes || []).filter((item) => item && isNoteAllowedInSrsQueue(item.noteId));

  const forcedId =
    cardsHubState && cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]
      ? cardsHubState.forcedNoteId
      : null;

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

export function getSrsDailyProgressData() {
  ensureExtendedState();

  const today = dateIsoKey();
  const ideReadyFlag = runtimeCache.ideTasksReady ? '1' : '0';
  const memoKey = (runtimeCache.stateRevision || 1) + ':' + today + ':' + ideReadyFlag;
  if (runtimeCache.srsDailyMemo && runtimeCache.srsDailyMemo.key === memoKey) {
    return runtimeCache.srsDailyMemo.val;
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

// Единый приоритет потоков интервалки: Практика -> Карточки -> Конспекты

export {
  _formatForecastSummary,
  _srsPlural,
  _THERMO_PCHIP_FNS,
  applyRemNoteCardRating,
  computeRemNoteIntervals,
  computeThermodynamicDegreeDelta,
  getNextSrsStream,
  getSpacedRepetitionStats,
  getSrsTomorrowForecast,
  getThermodynamicCooldownData,
  isCardRescuePrimed,
  resetCardsHubDeckRescueState,
} from './srs_thermo.js';
