import { saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache, uiSession } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { addDaysToDateKey, addDaysToIsoKey, dateIsoKey } from '../core/time_and_streak.js';
import { syncNoteSrsFromCardRating } from '../views/settings_and_search.js';
import { getNoteSpacedRepetitionStats } from './note_srs.js';
import { isTaskAllowedInSrsQueue } from './practical_srs.js';
import {
  getEffectiveSrsQueueResetAt,
  getSrsDailyProgressData,
  isDeckAllowedInSrsQueue,
  syncStage1LessonsToSrs,
} from './srs.js';
import { hasDeckCardAt } from './track_loader.js';
import { ALL_DECKS_COMBINED, pluralizeRu } from './tracks.js';

export function getNextSrsStream(excludeKey) {
  const d = getSrsDailyProgressData();
  const streams = [
    {
      key: 'practice',
      href: '#/practice-review',
      count: d.practiceDueRemaining,
      done: d.practiceDoneToday,
      cta: d.practiceDoneToday > 0 ? 'Продолжить практику' : 'Начать практику',
      nextLabel: 'Перейти к практике',
    },
    {
      key: 'cards',
      href: '#/cards',
      count: d.cardsDueRemaining,
      done: d.cardsDoneToday,
      cta: d.cardsDoneToday > 0 ? 'Продолжить карточки' : 'Начать карточки',
      nextLabel: 'Перейти к карточкам',
    },
    {
      key: 'notes',
      href: '#/notes-review',
      count: d.notesDueRemaining,
      done: d.notesDoneToday,
      cta: d.notesDoneToday > 0 ? 'Продолжить конспекты' : 'Начать конспекты',
      nextLabel: 'Перейти к конспектам',
    },
  ];
  return streams.find((s) => s.key !== excludeKey && s.count > 0) || null;
}

// Прогноз ближайших повторений на завтра (и ближайшую дату, если завтра пусто)
export function getSrsTomorrowForecast() {
  ensureExtendedState();
  const today = dateIsoKey();
  const tomorrow = addDaysToIsoKey(today, 1);
  const resetAt = getEffectiveSrsQueueResetAt();

  let tmrPractice = 0;
  let tmrCards = 0;
  let tmrNotes = 0;
  let earliestDate = '';
  const dateBuckets = Object.create(null);

  function addBucket(isoDate, kind) {
    if (!isoDate || isoDate <= today) return;
    if (!earliestDate || isoDate < earliestDate) earliestDate = isoDate;
    if (!dateBuckets[isoDate]) dateBuckets[isoDate] = { practice: 0, cards: 0, notes: 0 };
    dateBuckets[isoDate][kind] += 1;
    if (isoDate === tomorrow) {
      if (kind === 'practice') tmrPractice += 1;
      else if (kind === 'cards') tmrCards += 1;
      else if (kind === 'notes') tmrNotes += 1;
    }
  }

  // Практика (включая перенесённые по дневному лимиту задачи)
  const taskSrs = state.taskSrs && typeof state.taskSrs === 'object' ? state.taskSrs : {};
  Object.keys(taskSrs).forEach((tidStr) => {
    {
      const entry = taskSrs[tidStr];
      const task = IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID[Number(tidStr)] : null;
      if (!entry || !task) return;
      if (!isTaskAllowedInSrsQueue(task, entry)) return;
      const due = String(entry.due || '');
      if (due > today) addBucket(due, 'practice');
    }
  });

  // Карточки
  const cardSrs = state.cardSrs && typeof state.cardSrs === 'object' ? state.cardSrs : {};
  Object.keys(cardSrs).forEach((ck) => {
    {
      const entry = cardSrs[ck];
      if (!entry) return;
      if (resetAt > 0 && (Number(entry.reviewedAt) || 0) < resetAt) return;
      const deckId = ck.split(':')[0];
      if (!isDeckAllowedInSrsQueue(deckId, ck)) return;
      const due = String(entry.dueDate || '');
      if (due > today) addBucket(due, 'cards');
    }
  });

  // Конспекты
  const noteStats = getNoteSpacedRepetitionStats();
  (noteStats.scheduledNotes || []).forEach((item) => {
    {
      const due = String((item && item.dueDate) || '');
      if (due > today) addBucket(due, 'notes');
    }
  });

  const tmrTotal = tmrPractice + tmrCards + tmrNotes;
  const earliestBucket = earliestDate ? dateBuckets[earliestDate] : null;
  return {
    tomorrow,
    tmrPractice,
    tmrCards,
    tmrNotes,
    tmrTotal,
    earliestDate,
    earliestBucket,
  };
}

export function _srsPlural(n, one, few, many) {
  if (pluralizeRu) return pluralizeRu(n, one, few, many);
  const abs = Math.abs(Number(n) || 0) % 100;
  const rem = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (rem === 1) return one;
  if (rem >= 2 && rem <= 4) return few;
  return many;
}

export function _formatForecastSummary(bucket) {
  if (!bucket) return '';
  const parts = [];
  if (bucket.practice > 0) parts.push(`${bucket.practice} ${_srsPlural(bucket.practice, 'задача', 'задачи', 'задач')}`);
  if (bucket.cards > 0) parts.push(`${bucket.cards} ${_srsPlural(bucket.cards, 'карточка', 'карточки', 'карточек')}`);
  if (bucket.notes > 0)
    parts.push(`${bucket.notes} ${_srsPlural(bucket.notes, 'конспект', 'конспекта', 'конспектов')}`);
  return parts.join(' · ');
}

export function isCardRescuePrimed(_cardKey) {
  return false;
}

export function resetCardsHubDeckRescueState() {
  if (cardsHubState === undefined || !cardsHubState) return;
  cardsHubState.repeatQueue = [];
  cardsHubState.isRepeatPhase = false;
  cardsHubState.inRescueStep = false;
  cardsHubState.nextMainCardIdx = null;
  cardsHubState.rescuedCardIndices = {};
}

export function computeRemNoteIntervals(cardKey) {
  ensureExtendedState();

  const entry = (state.cardSrs && state.cardSrs[cardKey]) || null;

  const reps = entry ? Number(entry.reps) || 0 : 0;

  const curI = entry ? Number(entry.interval) || 0 : 0;

  const ease = entry ? Number(entry.ease) || 2.5 : 2.5;

  const lapses = entry ? Number(entry.lapses) || 0 : 0;

  const isIntensive = Boolean(state && state.srsIntensiveMode);

  if (isIntensive) {
    // Режим «Интенсив (до скрининга)»: быстрый цикл активного повторения
    return {
      again: { days: 0, ease: Math.max(1.3, +(ease - 0.2).toFixed(2)), reps: 0, lapses: lapses + 1 },
      hard: { days: 1, ease: Math.max(1.3, +(ease - 0.15).toFixed(2)), reps: reps + 1, lapses: lapses },
      good: { days: reps >= 2 ? 2 : 1, ease: +ease.toFixed(2), reps: reps + 1, lapses: lapses },
      easy: { days: reps >= 2 ? 3 : 2, ease: Math.min(3.5, +(ease + 0.15).toFixed(2)), reps: reps + 1, lapses: lapses },
    };
  }

  // Grade 1: Не знаю (С нуля) -> интервал 1 день, сброс серии, ease -0.20

  const againDays = 1;

  // Grade 2: Трудно (С трудом) -> рост интервала с коэффициентом 1.2, ease -0.15

  let hardDays;

  if (reps === 0) hardDays = 2;
  else if (reps === 1) hardDays = 2;
  else hardDays = Math.max(curI + 1, Math.round(curI * 1.2));

  // Grade 3: Хорошо (Уверенно) -> стандартная прогрессия SuperMemo-2 / FSRS

  let goodDays;

  if (reps === 0) goodDays = 3;
  else if (reps === 1) goodDays = 3;
  else goodDays = Math.max(hardDays + 1, Math.round(curI * ease));

  // Grade 4: Легко (Назубок) -> ускоренная прогрессия с бонусом

  let easyDays;

  if (reps === 0) easyDays = 7;
  else if (reps === 1) easyDays = 7;
  else easyDays = Math.max(goodDays + 2, Math.round(curI * ease * 1.35));

  return {
    again: { days: againDays, ease: Math.max(1.3, +(ease - 0.2).toFixed(2)), reps: 0, lapses: lapses + 1 },

    hard: { days: hardDays, ease: Math.max(1.3, +(ease - 0.15).toFixed(2)), reps: reps + 1, lapses: lapses },

    good: { days: goodDays, ease: +ease.toFixed(2), reps: reps + 1, lapses: lapses },

    easy: { days: easyDays, ease: Math.min(3.5, +(ease + 0.15).toFixed(2)), reps: reps + 1, lapses: lapses },
  };
}

/**
 * Исчерпывающе умная термодинамика памяти (Cognitive Memory Thermodynamics SSOT)
 * Без хардкода и искусственной кратности 5:
 * Нагрев пропорционален логарифму стабильности памяти Эббингауза ln(1 + целевой_интервал)
 * с учетом фактора извлечения qFactor и фактора зрелости карточки maturity.
 * При «Не знаю» (g=1): 0°C (полное остывание следа памяти, Mastery Learning без штрафов).
 */
export function computeThermodynamicDegreeDelta(cardKeyOrInterval, grade, optReps, optEase) {
  const g = Number(grade) || 3;
  if (g === 1) return 0; // Полное остывание следа памяти, но 0 штрафа

  let intervalDays = 3;
  let reps = 0;
  let ease = 2.5;

  if (typeof cardKeyOrInterval === 'number') {
    intervalDays = cardKeyOrInterval;
    reps = Number(optReps) || 0;
    ease = Number(optEase) || 2.5;
  } else if (typeof cardKeyOrInterval === 'string' && cardKeyOrInterval) {
    ensureExtendedState();
    const entry = (state.cardSrs && state.cardSrs[cardKeyOrInterval]) || null;
    reps = entry ? Number(entry.reps) || 0 : 0;
    ease = entry ? Number(entry.ease) || 2.5 : 2.5;
    if (computeRemNoteIntervals) {
      const intervals = computeRemNoteIntervals(cardKeyOrInterval);
      const gradeKey = g === 2 ? 'hard' : g === 4 ? 'easy' : 'good';
      if (intervals && intervals[gradeKey]) {
        intervalDays = intervals[gradeKey].days || 3;
      }
    }
  }

  // 1. Коэффициент качества извлечения (Retrieval Quality Factor q)
  let qFactor = 1.0;
  if (g === 2)
    qFactor = 0.72; // Извлечение с трудом, когнитивный шум
  else if (g === 4) qFactor = 1.38; // Мгновенное автоматическое извлечение

  // 2. Логарифмический масштаб стабильности памяти Эббингауза: ln(1 + целевой_интервал)
  const stabilityScore = Math.log(1.0 + Math.max(1.0, Number(intervalDays) || 1.0));

  // 3. Фактор зрелости карточки (Maturity Factor): теплоемкость проверенной памяти
  const maturity = Math.min(1.45, 0.9 + 0.05 * Math.min(10, reps) + 0.1 * (ease - 2.5));

  // Масштабный коэффициент k калиброван под натуральный ряд без кратности 5:
  // Для новой карточки: 3 дн (Good) -> ~3°C, 2 дн (Hard) -> ~2°C, 7 дн (Easy) -> ~6°C
  const k = 2.4;
  const rawDeg = k * qFactor * stabilityScore * maturity;

  return Math.max(1, Math.round(rawDeg));
}

export function applyRemNoteCardRating(cardKey, grade) {
  ensureExtendedState();

  if (!state.cardSrs) state.cardSrs = {};

  const g = Number(grade) || 3;

  const intervals = computeRemNoteIntervals(cardKey);

  const gradeKey = g === 1 ? 'again' : g === 2 ? 'hard' : g === 4 ? 'easy' : 'good';

  const nextInfo = intervals[gradeKey];

  const today = dateIsoKey();

  const isIntensive = Boolean(state && state.srsIntensiveMode);
  const nextDueDate = addDaysToDateKey(today, nextInfo.days);
  const keepDueToday = isIntensive && g === 1;

  state.cardSrs[cardKey] = {
    reps: nextInfo.reps,

    interval: nextInfo.days,

    ease: nextInfo.ease,

    lapses: nextInfo.lapses,
    lastReview: keepDueToday ? null : today,

    dueDate: nextDueDate,

    lastGrade: g,

    reviewedAt: Date.now(),
  };

  if (!uiSession.rescuePrimedCards) uiSession.rescuePrimedCards = {};

  if (uiSession.rescueMaskRevealed) delete uiSession.rescueMaskRevealed[cardKey];

  delete uiSession.rescuePrimedCards[cardKey];

  // Поддерживаем совместимость с cardRatings (фиксируем актуальную оценку сессии)

  state.cardRatings[cardKey] = g;

  // Авто-синхронизация reviewedDecks: если все карточки колоды уже оценены (в т.ч. через #/cards), отмечаем колоду пройденной
  try {
    const colonIdx = String(cardKey || '').indexOf(':');
    const deckIdFromKey = colonIdx > 0 ? String(cardKey).slice(0, colonIdx) : '';
    if (deckIdFromKey && ALL_DECKS_COMBINED[deckIdFromKey]) {
      const dCards = ALL_DECKS_COMBINED[deckIdFromKey].cards || [];
      if (dCards.length > 0) {
        const allCardsRated = dCards.every((_, idx) => {
          const k = deckIdFromKey + ':' + idx;
          return Number(state.cardRatings && state.cardRatings[k]) > 0 || Boolean(state.cardSrs && state.cardSrs[k]);
        });
        if (allCardsRated) {
          if (!Array.isArray(state.reviewedDecks)) state.reviewedDecks = [];
          if (!state.reviewedDecks.includes(deckIdFromKey)) {
            state.reviewedDecks.push(deckIdFromKey);
          }
        }
      }
    }
  } catch (_deckSyncErr) {
    globalThis.console?.warn?.('[academy]', _deckSyncErr);
  }

  // Адаптивная синхронизация очереди конспектов по результатам ответа на карточку
  if (syncNoteSrsFromCardRating) {
    try {
      syncNoteSrsFromCardRating(cardKey, g);
    } catch (_e) {
      globalThis.console?.warn?.('[academy]', _e);
    }
  }

  saveState(state);
}

// Compute Spaced Repetition Queue (SRS: weak cards rated 1..2 + RemNote calendar schedule due today)

export function getSpacedRepetitionStats() {
  ensureExtendedState();

  const ratings = state.cardRatings || {};

  syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};

  const today = dateIsoKey();

  const resetAt = getEffectiveSrsQueueResetAt();

  const memoKey = (runtimeCache.stateRevision || 1) + ':' + today + ':' + resetAt;
  if (runtimeCache.srsStatsMemo && runtimeCache.srsStatsMemo.key === memoKey) {
    return runtimeCache.srsStatsMemo.val;
  }

  const weakDecks = new Set();

  const dueTodayDecks = new Set();

  let weakCardsCount = 0;

  let dueTodayCardsCount = 0;

  let masteredCardsCount = 0;

  const countedDueKeys = new Set();

  // 1. Календарные повторения по FSRS / SuperMemo-2

  Object.keys(srsMap).forEach((k) => {
    {
      const item = srsMap[k];

      if (item && item.dueDate) {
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
    }
  });

  // 2. Карточки со слабой оценкой (1..2), ещё не имеющие календарной записи в cardSrs

  Object.keys(ratings).forEach((k) => {
    {
      const r = Number(ratings[k]);

      if (r >= 1 && r <= 2) {
        weakCardsCount++;

        const srsEntry = srsMap[k];

        if (!countedDueKeys.has(k) && (!srsEntry || !srsEntry.dueDate)) {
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
    }
  });

  const reviewed = (state.reviewedDecks || []).filter((did) => ALL_DECKS_COMBINED[did]);

  const dueDecks = Array.from(new Set([...dueTodayDecks, ...weakDecks])).filter((did) => isDeckAllowedInSrsQueue(did));

  reviewed.forEach((did) => {
    if (dueDecks.length < 4 && isDeckAllowedInSrsQueue(did) && !dueDecks.includes(did)) dueDecks.push(did);
  });

  if (dueDecks.length === 0 && Object.keys(ALL_DECKS_COMBINED).length > 0) {
    dueDecks.push('Ф-001');
  }

  const srsStatsRes = {
    weakCardsCount: weakCardsCount,

    reviewedDecksCount: reviewed.length,

    dueTodayCardsCount: dueTodayCardsCount,

    dueTodayDecksCount: dueTodayDecks.size,

    masteredCardsCount: masteredCardsCount,

    dueDecks: dueDecks,
  };
  runtimeCache.srsStatsMemo = { key: memoKey, val: srsStatsRes };
  return srsStatsRes;
}

// Непрерывная физическая шкала накала памяти и прогрева горна (предвычисленный PCHIP Spline)
export const _THERMO_PCHIP_FNS = (function () {
  function createPchip(xs, ys) {
    const n = xs.length;
    const del = [];
    for (let i = 0; i < n - 1; i++) {
      del.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    }
    const d = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      if (del[i - 1] * del[i] <= 0) {
        d[i] = 0;
      } else {
        const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
        const w2 = xs[i + 1] - xs[i] + 2 * (xs[i] - xs[i - 1]);
        d[i] = (w1 + w2) / (w1 / del[i - 1] + w2 / del[i]);
      }
    }
    d[0] = ((2 * (xs[1] - xs[0]) + (xs[2] - xs[1])) * del[0] - (xs[1] - xs[0]) * del[1]) / (xs[2] - xs[0]);
    if (d[0] * del[0] <= 0) d[0] = 0;
    else if (del[0] * del[1] < 0 && Math.abs(d[0]) > Math.abs(3 * del[0])) d[0] = 3 * del[0];

    d[n - 1] =
      ((2 * (xs[n - 1] - xs[n - 2]) + (xs[n - 2] - xs[n - 3])) * del[n - 2] - (xs[n - 1] - xs[n - 2]) * del[n - 3]) /
      (xs[n - 1] - xs[n - 3]);
    if (d[n - 1] * del[n - 2] <= 0) d[n - 1] = 0;
    else if (del[n - 2] * del[n - 3] < 0 && Math.abs(d[n - 1]) > Math.abs(3 * del[n - 2])) d[n - 1] = 3 * del[n - 2];

    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      let idx = 0;
      for (let i = 0; i < n - 1; i++) {
        if (xs[i] <= x && x <= xs[i + 1]) {
          idx = i;
          break;
        }
      }
      const h = xs[idx + 1] - xs[idx];
      const t = (x - xs[idx]) / h;
      const t2 = t * t;
      const t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1;
      const h10 = t3 - 2 * t2 + t;
      const h01 = -2 * t3 + 3 * t2;
      const h11 = t3 - t2;
      return h00 * ys[idx] + h10 * h * d[idx] + h01 * ys[idx + 1] + h11 * h * d[idx + 1];
    };
  }
  const XS = [0, 25, 50, 75, 90, 100];
  return {
    c1_r: createPchip(XS, [55, 145, 220, 248, 254, 255]),
    c1_g: createPchip(XS, [65, 20, 32, 115, 215, 255]),
    c1_b: createPchip(XS, [85, 38, 28, 20, 95, 255]),
    c1_a: createPchip(XS, [0.7, 0.78, 0.85, 0.88, 0.94, 1.0]),
    c2_r: createPchip(XS, [30, 95, 180, 230, 245, 254]),
    c2_g: createPchip(XS, [40, 14, 20, 80, 160, 248]),
    c2_b: createPchip(XS, [55, 24, 18, 12, 30, 195]),
    c2_a: createPchip(XS, [0.85, 0.88, 0.9, 0.92, 0.95, 0.98]),
    c3_r: createPchip(XS, [15, 28, 55, 95, 160, 234]),
    c3_g: createPchip(XS, [20, 10, 12, 28, 65, 179]),
    c3_b: createPchip(XS, [30, 15, 12, 8, 12, 8]),
    c3_a: createPchip(XS, [0.95, 0.96, 0.96, 0.96, 0.96, 0.95]),
    br_r: createPchip(XS, [148, 244, 251, 253, 254, 255]),
    br_g: createPchip(XS, [163, 63, 113, 186, 240, 255]),
    br_b: createPchip(XS, [184, 94, 133, 116, 138, 255]),
    br_a: createPchip(XS, [0.38, 0.65, 0.78, 0.85, 0.9, 0.98]),
    gl_r: createPchip(XS, [148, 244, 239, 249, 245, 251]),
    gl_g: createPchip(XS, [163, 63, 68, 115, 158, 191]),
    gl_b: createPchip(XS, [184, 94, 68, 22, 11, 36]),
    gl_a: createPchip(XS, [0.18, 0.35, 0.45, 0.55, 0.65, 0.7]),
    temp_fn: createPchip(XS, [20, 600, 850, 1050, 1200, 1350]),
  };
})();

function buildThermodynamicVisualPayload(pct) {
  const fns = _THERMO_PCHIP_FNS;
  const sample = (rFn, gFn, bFn, aFn) => [
    Math.round(rFn(pct)),
    Math.round(gFn(pct)),
    Math.round(bFn(pct)),
    +aFn(pct).toFixed(2),
  ];
  const c1 = sample(fns.c1_r, fns.c1_g, fns.c1_b, fns.c1_a);
  const c2 = sample(fns.c2_r, fns.c2_g, fns.c2_b, fns.c2_a);
  const c3 = sample(fns.c3_r, fns.c3_g, fns.c3_b, fns.c3_a);
  const border = sample(fns.br_r, fns.br_g, fns.br_b, fns.br_a);
  const glow = sample(fns.gl_r, fns.gl_g, fns.gl_b, fns.gl_a);
  const curTemp = Math.round(fns.temp_fn(pct));
  let phaseName = 'Белое каление';
  if (pct < 25) phaseName = 'Остывшая сталь';
  else if (pct < 50) phaseName = 'Тёмно-вишнёвый жар';
  else if (pct < 75) phaseName = 'Ярко-алый горн';
  else if (pct < 90) phaseName = 'Оранжевый накал';
  else if (pct < 100) phaseName = 'Янтарно-золотой кристалл';
  const c1Str = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, ${c1[3]})`;
  const c2Str = `rgba(${c2[0]}, ${c2[1]}, ${c2[2]}, ${c2[3]})`;
  const c3Str = `rgba(${c3[0]}, ${c3[1]}, ${c3[2]}, ${c3[3]})`;
  const bgGrad = `linear-gradient(145deg, ${c1Str} 0%, ${c2Str} 50%, ${c3Str} 100%)`;
  const borderCol = `rgba(${border[0]}, ${border[1]}, ${border[2]}, ${border[3]})`;
  const topHighlightAlpha = +(0.18 + 0.77 * (pct / 100)).toFixed(2);
  const glowRadius = Math.round(8 + 14 * (pct / 100));
  const innerCoreAlpha = pct >= 75 ? +(((pct - 75) / 25) * 0.5).toFixed(2) : 0;
  const coronaAlpha = pct >= 85 ? +(((pct - 85) / 15) * 0.45).toFixed(2) : 0;
  let shadowGlow = `inset 0 1px 1.5px rgba(255, 255, 255, ${topHighlightAlpha}), 0 0 ${glowRadius}px rgba(${glow[0]}, ${glow[1]}, ${glow[2]}, ${glow[3]})`;
  if (innerCoreAlpha > 0) shadowGlow += `, inset 0 0 10px rgba(255, 255, 255, ${innerCoreAlpha})`;
  if (coronaAlpha > 0) shadowGlow += `, 0 0 ${Math.round(20 + 8 * (pct / 100))}px rgba(251, 191, 36, ${coronaAlpha})`;
  const isTriumph = pct >= 100;
  const textCol = isTriumph ? '#0f172a' : '#ffffff';
  const _textShadow = isTriumph
    ? '0 1px 0 rgba(255, 255, 255, 0.65)'
    : pct >= 90
      ? '0 1px 2px rgba(0, 0, 0, 0.75), 0 0 8px rgba(251, 191, 36, 0.65)'
      : '0 1px 2px rgba(0, 0, 0, 0.70)';
  const iconStr = pct < 25 ? '🥀' : pct < 50 ? '🌱' : pct < 75 ? '🌹' : pct < 90 ? '🌺' : '✨';
  const cssClass = isTriumph ? 'optics-dazzling-triumph' : '';
  const labelHtml = isTriumph
    ? '<span class="dazzling-gold-text">✨ 100%</span>'
    : `<span class="c-thermo-label${pct >= 90 ? ' c-thermo-label--hot' : ''}">${iconStr} ${pct}%</span>`;
  return {
    pct,
    cssClass,
    labelHtml,
    tooltipTag: `${phaseName} (${curTemp}°C)`,
    tooltipDesc: '',
    tagColor: borderCol,
    bgGrad,
    borderCol,
    shadowGlow,
    textCol,
    pillStyle: `background:${bgGrad};border-color:${borderCol};box-shadow:${shadowGlow};color:${textCol};`,
    c1Str,
    c2Str,
    c3Str,
  };
}

export function getThermodynamicCooldownData() {
  ensureExtendedState();
  const today = dateIsoKey();
  const memoKey = (runtimeCache.stateRevision || 1) + ':' + today;
  if (runtimeCache.thermoCooldownMemo && runtimeCache.thermoCooldownMemo.key === memoKey) {
    return runtimeCache.thermoCooldownMemo.val;
  }
  syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};
  const ratings = state.cardRatings || {};
  const decks = ALL_DECKS_COMBINED || {};
  let totalStudied = 0;
  let overdueCount = 0;
  const countedKeys = new Set();
  Object.keys(srsMap).forEach((k) => {
    {
      const item = srsMap[k];
      if (item && typeof item === 'object') {
        const [did, idxStr] = k.split(':');
        const cIdx = parseInt(idxStr, 10);
        if (!decks[did] || !decks[did].cards || !decks[did].cards[cIdx]) return;
        totalStudied++;
        countedKeys.add(k);
        if (item.dueDate && item.dueDate <= today) overdueCount++;
      }
    }
  });
  Object.keys(ratings).forEach((k) => {
    {
      if (countedKeys.has(k)) return;
      const r = Number(ratings[k]);
      if (r > 0) {
        const [did, idxStr] = k.split(':');
        const cIdx = parseInt(idxStr, 10);
        if (!decks[did] || !decks[did].cards || !decks[did].cards[cIdx]) return;
        totalStudied++;
        countedKeys.add(k);
        if (r >= 1 && r <= 2) overdueCount++;
      }
    }
  });
  const noteSrsStats = getNoteSpacedRepetitionStats();
  const notesDue = Number(noteSrsStats.dueCount) || 0;
  totalStudied += Number(noteSrsStats.totalStudiedNotesCount) || notesDue;
  overdueCount += notesDue;
  let pct = 100;
  if (totalStudied === 0) pct = 100;
  else if (overdueCount >= totalStudied) pct = 0;
  else pct = Math.max(0, Math.min(100, Math.round(((totalStudied - overdueCount) / totalStudied) * 100)));
  if (overdueCount > 0 && pct === 100) pct = 99;
  const thermoRes = buildThermodynamicVisualPayload(pct);
  runtimeCache.thermoCooldownMemo = { key: memoKey, val: thermoRes };
  return thermoRes;
}
