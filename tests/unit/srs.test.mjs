import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { cardsHubState, state } = await import('../../standards/src/app/core/store.js');
const { dateIsoKey, addDaysToDateKey } = await import('../../standards/src/app/core/time_and_streak.js');
const { ALL_DECKS_COMBINED } = await import('../../standards/src/app/domain/tracks.js');
const { collectDueCardsQueue, resetSrsQueueKeepHistory } = await import('../../standards/src/app/domain/srs.js');
const {
  applyRemNoteCardRating,
  computeRemNoteIntervals,
  computeThermodynamicDegreeDelta,
  getThermodynamicCooldownData,
} = await import('../../standards/src/app/domain/srs_thermo.js');

describe('domain/srs.js и domain/srs_thermo.js — интервалы, сброс очереди и термодинамика', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    ALL_DECKS_COMBINED['Ф-001'] = {
      id: 'Ф-001',
      title: 'Тестовая колода',
      cards: [
        { q: 'Вопрос 1?', a: 'Ответ 1' },
        { q: 'Вопрос 2?', a: 'Ответ 2' },
      ],
    };
    state.cardSrs = {};
    state.cardRatings = {};
    state.noteSrs = {};
    state.readNotes = [];
    state.reviewedDecks = [];
    state.srsIntensiveMode = false;
    state.srsQueueResetAt = 0;
    runtimeCache.dueCardsQueueMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.thermoCooldownMemo = null;
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
  });

  afterEach(() => {
    clearPendingSaveTimer(runtimeCache);
  });

  it('computeRemNoteIntervals рассчитывает стандартную прогрессию и режим Интенсив', () => {
    const fresh = computeRemNoteIntervals('Ф-001:0');
    assert.equal(fresh.again.days, 1);
    assert.equal(fresh.hard.days, 2);
    assert.equal(fresh.good.days, 3);
    assert.equal(fresh.easy.days, 7);
    assert.equal(fresh.again.lapses, 1);
    assert.ok(fresh.again.ease < 2.5);
    assert.ok(fresh.easy.ease > 2.5);

    state.cardSrs['Ф-001:0'] = { reps: 3, interval: 10, ease: 2.5, lapses: 0 };
    const mature = computeRemNoteIntervals('Ф-001:0');
    assert.equal(mature.hard.days, 12);
    assert.equal(mature.good.days, 25);
    assert.ok(mature.easy.days > mature.good.days);

    state.srsIntensiveMode = true;
    const intensive = computeRemNoteIntervals('Ф-001:0');
    assert.equal(intensive.again.days, 0);
    assert.equal(intensive.hard.days, 1);
    assert.equal(intensive.good.days, 2);
    assert.equal(intensive.easy.days, 3);
  });

  it('computeThermodynamicDegreeDelta возвращает 0 для grade=1 и монотонно растёт по оценке', () => {
    assert.equal(computeThermodynamicDegreeDelta('Ф-001:0', 1), 0);
    const dHard = computeThermodynamicDegreeDelta('Ф-001:0', 2);
    const dGood = computeThermodynamicDegreeDelta('Ф-001:0', 3);
    const dEasy = computeThermodynamicDegreeDelta('Ф-001:0', 4);
    assert.ok(dHard >= 1);
    assert.ok(dGood > dHard);
    assert.ok(dEasy > dGood);
  });

  it('applyRemNoteCardRating обновляет cardSrs, cardRatings и reviewedDecks', () => {
    applyRemNoteCardRating('Ф-001:0', 3);
    assert.equal(state.cardRatings['Ф-001:0'], 3);
    assert.equal(state.cardSrs['Ф-001:0'].interval, 3);
    assert.equal(state.cardSrs['Ф-001:0'].reps, 1);
    assert.equal(state.reviewedDecks.includes('Ф-001'), false);

    applyRemNoteCardRating('Ф-001:1', 4);
    assert.equal(state.cardSrs['Ф-001:1'].interval, 7);
    assert.equal(state.reviewedDecks.includes('Ф-001'), true);
  });

  it('resetSrsQueueKeepHistory обнуляет очередь просрочек, но сохраняет историю ответов', () => {
    const today = dateIsoKey();
    const yesterday = addDaysToDateKey(today, -1);
    const pastTs = Date.now() - 60_000;
    state.srsQueueResetAt = pastTs - 10_000;
    state.cardSrs['Ф-001:0'] = {
      reps: 2,
      interval: 3,
      ease: 2.5,
      lapses: 0,
      lastReview: yesterday,
      dueDate: yesterday,
      lastGrade: 3,
      reviewedAt: pastTs,
    };
    state.cardRatings['Ф-001:0'] = 3;

    const beforeQueue = collectDueCardsQueue();
    assert.equal(beforeQueue.length, 1);
    assert.equal(beforeQueue[0].deckId, 'Ф-001');

    const resetTs = resetSrsQueueKeepHistory({ silent: true, skipRender: true });
    assert.ok(resetTs > pastTs);
    assert.equal(cardsHubState.dueQueue.length, 0);
    // История сохранена
    assert.equal(state.cardRatings['Ф-001:0'], 3);
    assert.equal(state.cardSrs['Ф-001:0'].reps, 2);
    // Но старая запись больше не попадает в due-очередь
    const afterQueue = collectDueCardsQueue();
    assert.equal(afterQueue.length, 0);
  });

  it('getThermodynamicCooldownData даёт 100% без просрочек и снижает процент при просрочках', () => {
    const today = dateIsoKey();
    const tomorrow = addDaysToDateKey(today, 1);
    const yesterday = addDaysToDateKey(today, -1);

    const idle = getThermodynamicCooldownData();
    assert.equal(idle.pct, 100);
    assert.equal(idle.cssClass, 'optics-dazzling-triumph');

    const freshTs = Date.now();
    state.cardSrs = {
      'Ф-001:0': { dueDate: tomorrow, interval: 3, reps: 1, reviewedAt: freshTs },
      'Ф-001:1': { dueDate: yesterday, interval: 1, reps: 1, reviewedAt: freshTs },
    };
    runtimeCache.thermoCooldownMemo = null;
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;

    const half = getThermodynamicCooldownData();
    assert.equal(half.pct, 50);
    assert.equal(half.cssClass, '');
  });
});
