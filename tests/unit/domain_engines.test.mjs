import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { state } = await import('../../standards/src/app/core/store.js');
const { dateIsoKey } = await import('../../standards/src/app/core/time_and_streak.js');
const { recordTaskSrsReview } = await import('../../standards/src/app/domain/practical_srs.js');
const {
  getDefaultTechInterviewState,
  initTechInterviewState,
  loadTechInterviewState,
  saveTechInterviewState,
} = await import('../../standards/src/app/domain/tech_interview_srs.js');

describe('domain/practical_srs.js — метрики интервального повторения задач', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    state.taskSrs = {};
    state.completedTasks = [];
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
  });

  afterEach(() => {
    clearPendingSaveTimer(runtimeCache);
  });

  it('recordTaskSrsReview корректно обрабатывает again / hard / good / easy и usedHelp', () => {
    const rAgain = recordTaskSrsReview(1001, { usedHelp: true });
    assert.ok(rAgain);
    assert.equal(rAgain.lastOutcome, 'again');
    assert.equal(rAgain.neededHelp, true);
    assert.equal(rAgain.lapses, 1);
    assert.equal(rAgain.interval, 1);
    assert.equal(rAgain.ease, 2.3);

    const rEasy = recordTaskSrsReview(1002, { failedAttempts: 0 });
    assert.ok(rEasy);
    assert.equal(rEasy.lastOutcome, 'easy');
    assert.equal(rEasy.neededHelp, false);
    assert.equal(rEasy.reps, 1);
    assert.equal(rEasy.interval, 7);
    assert.equal(rEasy.ease, 2.6);

    const rGood = recordTaskSrsReview(1003, { failedAttempts: 1 });
    assert.ok(rGood);
    assert.equal(rGood.lastOutcome, 'good');
    assert.equal(rGood.interval, 3);
    assert.equal(rGood.ease, 2.5);

    const rHard = recordTaskSrsReview(1004, { failedAttempts: 2 });
    assert.ok(rHard);
    assert.equal(rHard.lastOutcome, 'hard');
    assert.equal(rHard.interval, 2);
    assert.equal(rHard.ease, 2.35);
  });

  it('повторная явная оценка в тот же день сохраняет базовый ease без дрейфа', () => {
    const today = dateIsoKey();
    state.taskSrs['1005'] = {
      taskId: 1005,
      interval: 10,
      ease: 2.2,
      reps: 3,
      lapses: 0,
      lastOutcome: 'good',
      lastReviewed: today,
      dueDate: today,
      dayBaseInterval: 4,
      dayBaseEase: 2.2,
      dayBaseReps: 2,
      dayBaseLapses: 0,
    };

    const reRated = recordTaskSrsReview(1005, { outcome: 'easy', explicitRating: true });
    assert.ok(reRated);
    assert.equal(reRated.lastOutcome, 'easy');
    assert.equal(reRated.ease, 2.3);
    assert.equal(reRated.reps, 3);
    assert.equal(reRated.interval, Math.max(7, Math.round(4 * 2.2 * 1.35)));
  });
});

describe('domain/tech_interview_srs.js — инициализация и round-trip хранилища', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  it('getDefaultTechInterviewState, saveTechInterviewState и loadTechInterviewState сохраняют прогресс', () => {
    const def = getDefaultTechInterviewState();
    assert.equal(typeof def, 'object');
    def.readNotes['note-1'] = true;
    def.knownCards['card-1'] = true;
    saveTechInterviewState(def, true);

    const loaded = loadTechInterviewState();
    assert.equal(loaded.readNotes['note-1'], true);
    assert.equal(loaded.knownCards['card-1'], true);

    const inited = initTechInterviewState();
    assert.equal(inited.readNotes['note-1'], true);
  });
});
