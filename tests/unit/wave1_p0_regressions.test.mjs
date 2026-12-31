import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { cardsHubState, state } = await import('../../standards/src/app/core/store.js');
const { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED, PY_SKILLS_BY_ID } = await import(
  '../../standards/src/app/domain/tracks.js'
);
const { getSkillFreshnessStatus } = await import('../../standards/src/app/domain/tracks_echelon_meta.js');
const { getThermodynamicCooldownData } = await import('../../standards/src/app/domain/srs_thermo.js');
const { resetSrsQueueKeepHistory } = await import('../../standards/src/app/domain/srs.js');
const { getNoteSrsInfo, migrateReadNotesToNoteSrs } = await import('../../standards/src/app/domain/note_srs.js');
const { isNoteAllowedInSrsQueue } = await import('../../standards/src/app/domain/srs_filters.js');
const { sanitizeTechInterviewState } = await import('../../standards/src/app/domain/tech_interview_srs.js');
const { TECH_INTERVIEW_STAGES } = await import('../../standards/src/data/chunks_bridge.js');

describe('Волна 1: регрессионные unit-тесты P0-02..P0-06', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    state.cardSrs = {};
    state.cardRatings = {};
    state.noteSrs = {};
    state.readNotes = [];
    state.reviewedDecks = [];
    state.srsQueueResetAt = 0;
    runtimeCache.dueCardsQueueMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.noteSrsStatsMemo = null;
    runtimeCache.thermoCooldownMemo = null;
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
  });

  afterEach(() => {
    clearPendingSaveTimer(runtimeCache);
  });

  it('P0-02: getSkillFreshnessStatus читает ns.dueDate и errorTriggered', () => {
    const skillId = 'wave1-test-skill';
    PY_SKILLS_BY_ID[skillId] = { id: skillId, title: 'Тест', notes: ['К-991'], fIds: [], taskIds: [] };
    state.noteSrs['К-991'] = { dueDate: '2020-01-01', errorTriggered: true, step: 0, interval: 1 };
    const status = getSkillFreshnessStatus(skillId);
    assert.equal(status.theoryScore, 0);
    delete PY_SKILLS_BY_ID[skillId];
  });

  it('P0-03: getThermodynamicCooldownData учитывает totalRead из getNoteSpacedRepetitionStats', () => {
    for (let i = 0; i < 10; i++) {
      const kid = `К-W1-${i}`;
      ALL_NOTES_COMBINED[kid] = { id: kid, title: `Конспект ${i}`, steps: [{ title: '1', html: '<p>x</p>' }] };
      state.readNotes.push(kid);
      state.noteSrs[kid] = {
        step: 1,
        interval: 3,
        lastReview: '2026-01-01',
        dueDate: i === 0 ? '2020-01-01' : '2099-01-01',
        errorTriggered: i === 0,
        reviewedAt: Date.now(),
        lastSignalAt: Date.now(),
      };
    }
    runtimeCache.noteSrsStatsMemo = null;
    runtimeCache.thermoCooldownMemo = null;
    const thermo = getThermodynamicCooldownData();
    assert.equal(thermo.pct, 90);
    for (let i = 0; i < 10; i++) delete ALL_NOTES_COMBINED[`К-W1-${i}`];
  });

  it('P0-04: resetSrsQueueKeepHistory очищает reviewedDueIndices и поля спринта', () => {
    cardsHubState.reviewedDueIndices = { 0: true, 1: true };
    cardsHubState.sprintStep = 4;
    cardsHubState.sprintStartPos = 2;
    cardsHubState.completed = true;
    resetSrsQueueKeepHistory({ silent: true, skipRender: true });
    assert.deepEqual(cardsHubState.reviewedDueIndices, {});
    assert.equal(cardsHubState.sprintStep, 0);
    assert.equal(cardsHubState.sprintStartPos, 0);
    assert.equal(cardsHubState.completed, false);
  });

  it('P0-05: getNoteSrsInfo не мутирует state.noteSrs, а migrateReadNotesToNoteSrs переносит readNotes с reviewedAt/lastSignalAt', () => {
    const kid = 'К-W1-PURE';
    ALL_NOTES_COMBINED[kid] = { id: kid, title: 'Чистый геттер', steps: [{ title: '1', html: '<p>x</p>' }] };
    state.readNotes = [kid];
    state.srsQueueResetAt = Date.now() - 10_000;
    const info = getNoteSrsInfo(kid);
    assert.ok(info);
    assert.ok(info.reviewedAt >= state.srsQueueResetAt);
    assert.ok(info.lastSignalAt >= state.srsQueueResetAt);
    assert.equal(Object.prototype.hasOwnProperty.call(state.noteSrs, kid), false);
    assert.equal(isNoteAllowedInSrsQueue(kid), false);

    const migrated = migrateReadNotesToNoteSrs({ save: false });
    assert.equal(migrated, 1);
    assert.ok(state.noteSrs[kid].reviewedAt >= state.srsQueueResetAt);
    assert.ok(state.noteSrs[kid].lastSignalAt >= state.srsQueueResetAt);
    assert.equal(isNoteAllowedInSrsQueue(kid), true);
    assert.equal(migrateReadNotesToNoteSrs({ save: false }), 0);
    delete ALL_NOTES_COMBINED[kid];
  });

  it('P0-06: sanitizeTechInterviewState не сбрасывает фильтры до гидрации tech_interview', () => {
    if (TECH_INTERVIEW_STAGES.length === 0) {
      const cleaned = sanitizeTechInterviewState({
        selectedStageId: 'python_core',
        tasksFilter: 'algorithms',
        noteStageId: 'databases',
        lessonStageId: 'databases',
      });
      assert.equal(cleaned.selectedStageId, 'python_core');
      assert.equal(cleaned.tasksFilter, 'algorithms');
      assert.equal(cleaned.noteStageId, 'databases');
      assert.equal(cleaned.lessonStageId, 'databases');
    }
    assert.ok(ALL_DECKS_COMBINED);
  });
});
