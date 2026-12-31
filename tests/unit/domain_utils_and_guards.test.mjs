import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { sessionViewState, state } = await import('../../standards/src/app/core/store.js');
const { nextDiagQuestion, skipAdvancedDiag } = await import('../../standards/src/app/domain/diagnostic.js');
const { ensureLessonState } = await import('../../standards/src/app/domain/lesson_engine.js');
const { healNoteSrsFromTaskSuccess, syncNoteSrsFromTaskFailure } = await import(
  '../../standards/src/app/domain/note_srs_sync.js'
);
const { getAllowedEchelonsForKind } = await import('../../standards/src/app/domain/srs_filters.js');
const { ALL_NOTES_COMBINED, PY_SKILLS_BY_ID } = await import('../../standards/src/app/domain/tracks.js');
const { cleanNoteTitle, cleanStepTitle, cleanUnitTitle, pluralizeRu } = await import(
  '../../standards/src/app/domain/tracks_utils.js'
);

describe('Доменные движки (diagnostic, lesson_engine, note_srs_sync) и утилиты', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    state.mastered = [];
    state.noteSrs = {};
    state.completedLessons = [];
    sessionViewState.diag = null;
    sessionViewState.lesson = null;
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
  });

  afterEach(() => {
    clearPendingSaveTimer(runtimeCache);
    delete ALL_NOTES_COMBINED.__TEST_SYNC_NOTE__;
    delete PY_SKILLS_BY_ID.__TEST_SYNC_SKILL__;
  });

  it('nextDiagQuestion и skipAdvancedDiag не завершают диагностику ложно при пустом пуле вопросов', () => {
    sessionViewState.diag = { stage: 'core', idx: 0, coreAnswers: [], advAnswers: [], revealed: false };
    nextDiagQuestion();
    skipAdvancedDiag();
    assert.equal(state.mastered.includes('diag'), false);
    assert.equal(sessionViewState.diag?.stage, 'core');
  });

  it('ensureLessonState безопасно выходит при отсутствующем LESSONS[id]', () => {
    assert.doesNotThrow(() => ensureLessonState('__MISSING_LESSON_ID__'));
    assert.equal(sessionViewState.lesson, null);
  });

  it('syncNoteSrsFromTaskFailure эскалирует penaltyLevel, а healNoteSrsFromTaskSuccess снимает errorTriggered', () => {
    const noteId = '__TEST_SYNC_NOTE__';
    const skId = '__TEST_SYNC_SKILL__';
    ALL_NOTES_COMBINED[noteId] = {
      id: noteId,
      title: 'Тестовый конспект',
      steps: [{ title: 'Шаг 1', html: '<p>Тест</p>' }],
    };
    PY_SKILLS_BY_ID[skId] = {
      id: skId,
      title: 'Тестовый навык',
      kIds: [noteId],
      fIds: [],
      taskIds: [88001, 88002],
    };

    syncNoteSrsFromTaskFailure(88001, { skillId: skId, noteId });
    assert.equal(state.noteSrs[noteId]?.errorTriggered, true);
    assert.equal(state.noteSrs[noteId]?.penaltyLevel, 1);

    syncNoteSrsFromTaskFailure(88002, { skillId: skId, noteId });
    assert.equal(state.noteSrs[noteId]?.penaltyLevel, 2);

    healNoteSrsFromTaskSuccess(88001, { skillId: skId, noteId });
    assert.equal(state.noteSrs[noteId]?.errorTriggered, true);

    healNoteSrsFromTaskSuccess(88002, { skillId: skId, noteId });
    assert.equal(state.noteSrs[noteId]?.errorTriggered, false);
    assert.equal(state.noteSrs[noteId]?.penaltyLevel, 0);
  });

  it('getAllowedEchelonsForKind корректно выбирает профильные эшелоны и фолбэки', () => {
    const profile = {
      srsAllowedEchelons: [1],
      noteSrsAllowedEchelons: [1, 2, 3],
      ui: {
        practiceSrsAllowedEchelons: [2, 3],
      },
    };
    assert.deepEqual(getAllowedEchelonsForKind('cards', profile), [1]);
    assert.deepEqual(getAllowedEchelonsForKind('notes', profile), [1, 2, 3]);
    assert.deepEqual(getAllowedEchelonsForKind('practice', profile), [2, 3]);
    assert.deepEqual(getAllowedEchelonsForKind('practice', { ui: { noteSrsAllowedEchelons: [1, 2] } }), [1, 2]);
    assert.deepEqual(getAllowedEchelonsForKind('cards', null), []);
  });

  it('tracks_utils: cleanUnitTitle, cleanNoteTitle, cleanStepTitle и pluralizeRu', () => {
    assert.equal(cleanUnitTitle('1.1', 'Юнит 1.1: Базовый синтаксис'), 'Базовый синтаксис');
    assert.equal(cleanNoteTitle('К-012 · Списки и срезы'), 'Списки и срезы');
    assert.equal(cleanStepTitle('Часть II – Память CPython: ссылки'), 'Память CPython');
    assert.equal(pluralizeRu(1, 'урок', 'урока', 'уроков'), 'урок');
    assert.equal(pluralizeRu(3, 'урок', 'урока', 'уроков'), 'урока');
    assert.equal(pluralizeRu(5, 'урок', 'урока', 'уроков'), 'уроков');
    assert.equal(pluralizeRu(12, 'урок', 'урока', 'уроков'), 'уроков');
  });
});
