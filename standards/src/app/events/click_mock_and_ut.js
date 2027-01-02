import { STAR_SCENARIOS } from '../../data/chunks_bridge.js';
import { PY_MASTERY } from '../../data/tracks_bridge.js';
import { getIdeDraft, saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { mockInterviewState, sessionViewState, shellUiState, state } from '../core/store.js';
import { syncActiveEditorDrafts } from '../domain/editor_drafts.js';
import { saveUnitTestDraftState } from '../domain/lesson_engine.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import { getHrPitchTemplate } from '../domain/tech_interview_sync.js';
import { ALL_UNIT_TESTS_COMBINED, getTrackForUnit } from '../domain/tracks.js';
import { awardXp } from '../domain/tracks_gamification.js';
import { renderNav } from '../ui/navigation.js';
import {
  evaluateStarResponse,
  getMockCandidateTasks,
  resetMockTimer,
  resetStarPitchTimer,
  toggleMockTimer,
  toggleStarPitchTimer,
} from '../views/cards_hub_modes.js';
import { openSettingsModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';
import { executeIdeTaskRun } from './ide_run_helper.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleMockTabAndTimerClick(e) {
  if (e.target.closest('[data-paste-pitch-template]')) {
    const tpl = getHrPitchTemplate(false);
    mockInterviewState.hrPitchText = tpl;
    state.hrPitchText = tpl;
    saveState(state);
    const ed = document.getElementById('hr-pitch-editor');
    if (ed) ed.value = tpl;
    render();
    return true;
  }

  const mTab = e.target.closest('[data-mock-tab]');
  if (mTab) {
    syncActiveEditorDrafts();

    mockInterviewState.tab = mTab.getAttribute('data-mock-tab') || '';

    render();

    return true;
  }

  if (e.target.closest('[data-mock-timer-toggle]')) {
    toggleMockTimer();
    return true;
  }

  if (e.target.closest('[data-mock-timer-reset]')) {
    resetMockTimer();
    return true;
  }

  if (e.target.closest('[data-star-pitch-toggle]')) {
    toggleStarPitchTimer();
    return true;
  }

  if (e.target.closest('[data-star-pitch-reset]')) {
    resetStarPitchTimer();
    return true;
  }

  if (e.target.closest('[data-mock-random-task]')) {
    const pool = getMockCandidateTasks();

    const rTask = pool[Math.floor(Math.random() * pool.length)] || IDE_TASKS[0];

    mockInterviewState.taskId = rTask.id;

    mockInterviewState.codeDraft = getIdeDraft(rTask.id, rTask.initialCode);

    const ed = document.getElementById('mock-code-editor');

    if (ed) ed.value = mockInterviewState.codeDraft;

    mockInterviewState.hintLevel = 0;

    mockInterviewState.runStatus = null;

    mockInterviewState.runOutput = '';

    render();

    return true;
  }

  if (e.target.closest('[data-mock-hint]')) {
    const ed = document.getElementById('mock-code-editor');

    if (ed?.value) mockInterviewState.codeDraft = ed.value;

    mockInterviewState.hintLevel = Math.min(4, mockInterviewState.hintLevel + 1);

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleMockDrawerAndResetClick(e) {
  const mReset = e.target.closest('[data-mock-reset]');
  if (mReset) {
    const tid = parseInt(mReset.getAttribute('data-mock-reset') || '', 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if (tObj) {
      const initCode = tObj.initialCode || '';
      mockInterviewState.codeDraft = initCode;

      saveIdeDraft(tid, initCode);

      const ed = document.getElementById('mock-code-editor');

      if (ed) ed.value = initCode;

      mockInterviewState.hintLevel = 0;

      mockInterviewState.runStatus = null;

      render();
    }

    return true;
  }

  const mockDrawerTabBtn = e.target.closest('[data-mock-drawer-tab]');
  if (mockDrawerTabBtn) {
    mockInterviewState.liveDrawerTab = mockDrawerTabBtn.getAttribute('data-mock-drawer-tab') || 'tests';
    mockInterviewState.liveDrawerCollapsed = false;
    render();
    return true;
  }

  const mockDrawerTogBtn = e.target.closest('[data-mock-drawer-toggle]');
  if (mockDrawerTogBtn) {
    const curCol =
      mockInterviewState.liveDrawerCollapsed === undefined || mockInterviewState.liveDrawerCollapsed === null
        ? !mockInterviewState.runStatus
        : !!mockInterviewState.liveDrawerCollapsed;
    mockInterviewState.liveDrawerCollapsed = !curCol;
    render();
    return true;
  }

  const mRun = e.target.closest('[data-mock-run]');
  if (mRun) {
    const tid = parseInt(mRun.getAttribute('data-mock-run') || '', 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('mock-code-editor');

    const code = ed && typeof ed.value === 'string' ? ed.value : mockInterviewState.codeDraft;

    mockInterviewState.codeDraft = code;

    saveIdeDraft(tid, code);

    executeIdeTaskRun({
      runnerKey: 'mock',
      taskObj: tObj,
      code,
      logScope: 'events/click_mock_and_ut',
      onStart: () => {
        mockInterviewState.runStatus = 'running';
        mockInterviewState.liveDrawerTab = 'tests';
        mockInterviewState.liveDrawerCollapsed = false;
        render();
      },
      isStillActive: () => Number(mockInterviewState.taskId) === tid || mockInterviewState.runStatus === 'running',
      onResult: (res) => {
        mockInterviewState.runStatus = res.passed ? 'pass' : 'fail';
        mockInterviewState.runOutput = res.output;
        if (res.passed) {
          const alreadySolved = Array.isArray(state.completedTasks)
            ? state.completedTasks.includes(tid) || state.completedTasks.includes(String(tid))
            : false;
          mockInterviewState.hintLevel = 0; // Scaffold Fading
          recordTaskSrsReview(tid, { failedAttempts: 0, usedHelp: false });
          setIdeTaskSolved(tid, code);
          if (!alreadySolved) {
            state.mockCompletedCount = (state.mockCompletedCount || 0) + 1;
            awardXp(40);
            saveState(state);
          }
          renderNav();
        }
        render();
      },
      onError: () => {
        mockInterviewState.runStatus = 'fail';
        mockInterviewState.runOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
        render();
      },
    });

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleStarScenarioSelectClick(e) {
  const stScen = e.target.closest('[data-star-scenario]');
  if (stScen) {
    syncActiveEditorDrafts();

    const prevId = mockInterviewState.starScenarioId;

    if (prevId) {
      const prevStar = {
        s: mockInterviewState.starS,

        t: mockInterviewState.starT,

        a: mockInterviewState.starA,

        r: mockInterviewState.starR,
      };

      mockInterviewState.starDraftsByScenario[prevId] = prevStar;

      state.starDrafts[prevId] = prevStar;
    }

    const nextId = stScen.getAttribute('data-star-scenario') || '';

    mockInterviewState.starScenarioId = nextId;

    const saved = mockInterviewState.starDraftsByScenario[nextId] ||
      state.starDrafts[nextId] || { s: '', t: '', a: '', r: '' };

    mockInterviewState.starS = saved.s;

    mockInterviewState.starT = saved.t;

    mockInterviewState.starA = saved.a;

    mockInterviewState.starR = saved.r;

    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if (sEl) sEl.value = saved.s;

    if (tEl) tEl.value = saved.t;

    if (aEl) aEl.value = saved.a;

    if (rEl) rEl.value = saved.r;

    mockInterviewState.starEval = null;

    saveState(state);

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleStarFillDemoClick(e) {
  if (e.target.closest('[data-star-fill-demo]')) {
    const curScen = STAR_SCENARIOS.find((x) => x.id === mockInterviewState.starScenarioId) || STAR_SCENARIOS[0];

    const demo = curScen.demo || STAR_SCENARIOS[0].demo;

    mockInterviewState.starS = demo.s;

    mockInterviewState.starT = demo.t;

    mockInterviewState.starA = demo.a;

    mockInterviewState.starR = demo.r;

    const demoStar = { s: demo.s, t: demo.t, a: demo.a, r: demo.r };

    mockInterviewState.starDraftsByScenario[curScen.id] = demoStar;

    state.starDrafts[curScen.id] = demoStar;

    saveState(state);

    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if (sEl) sEl.value = demo.s;

    if (tEl) tEl.value = demo.t;

    if (aEl) aEl.value = demo.a;

    if (rEl) rEl.value = demo.r;

    mockInterviewState.starEval = evaluateStarResponse(
      mockInterviewState.starS,
      mockInterviewState.starT,
      mockInterviewState.starA,
      mockInterviewState.starR
    );

    render();

    return true;
  }

  if (e.target.closest('[data-star-evaluate]')) {
    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if (sEl?.value) mockInterviewState.starS = sEl.value;

    if (tEl?.value) mockInterviewState.starT = tEl.value;

    if (aEl?.value) mockInterviewState.starA = aEl.value;

    if (rEl?.value) mockInterviewState.starR = rEl.value;

    if (mockInterviewState.starScenarioId) {
      const curStar = {
        s: mockInterviewState.starS,
        t: mockInterviewState.starT,
        a: mockInterviewState.starA,
        r: mockInterviewState.starR,
      };

      mockInterviewState.starDraftsByScenario[mockInterviewState.starScenarioId] = curStar;

      state.starDrafts[mockInterviewState.starScenarioId] = curStar;
    }

    const ev = evaluateStarResponse(
      mockInterviewState.starS,
      mockInterviewState.starT,
      mockInterviewState.starA,
      mockInterviewState.starR
    );

    mockInterviewState.starEval = ev;

    if (ev.passed) {
      state.mockCompletedCount = (state.mockCompletedCount || 0) + 1;

      awardXp(30);
    }

    saveState(state);

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleUnitTestStartAndExplainClick(e) {
  // Unit Test start modal actions («Готовы начать тест?»)

  if (e.target.closest('[data-ut-start]') && sessionViewState.unitTest) {
    sessionViewState.unitTest.started = true;

    render();

    return true;
  }

  if (e.target.closest('[data-ut-always-skip]')) {
    ensureExtendedState();

    state.utSkipStartModal = true;

    saveState(state);

    if (sessionViewState.unitTest) sessionViewState.unitTest.started = true;

    render();

    return true;
  }

  if (e.target.closest('[data-ut-toggle-explain]')) {
    ensureExtendedState();

    state.utShowExplanations = !state.utShowExplanations;

    saveState(state);

    if (shellUiState.isSettingsModalOpen) openSettingsModal();

    render();

    return true;
  }

  if (e.target.closest('[data-ut-toggle-skipmodal]')) {
    ensureExtendedState();

    state.utSkipStartModal = !state.utSkipStartModal;

    saveState(state);

    if (shellUiState.isSettingsModalOpen) openSettingsModal();

    render();

    return true;
  }

  // Unit Test actions (двухфазный выбор: подумать -> подтвердить)

  const utAns = e.target.closest('[data-ut-ans]');
  if (utAns && sessionViewState.unitTest && !sessionViewState.unitTest.revealed) {
    sessionViewState.unitTest.pending = parseInt(utAns.getAttribute('data-ut-ans') || '', 10);

    render();

    return true;
  }

  if (
    e.target.closest('[data-ut-confirm]') &&
    sessionViewState.unitTest &&
    typeof sessionViewState.unitTest.pending === 'number'
  ) {
    sessionViewState.unitTest.answers[sessionViewState.unitTest.idx] = sessionViewState.unitTest.pending;

    sessionViewState.unitTest.revealed = true;

    saveUnitTestDraftState();

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleUnitTestNavButtonsClick(e) {
  const curUt = sessionViewState.unitTest;
  if (e.target.closest('[data-ut-prev]') && curUt && curUt.idx > 0) {
    curUt.idx--;
    curUt.pending = null;
    curUt.revealed = curUt.answers[curUt.idx] !== undefined;
    saveUnitTestDraftState();
    render();
    return true;
  }

  if (e.target.closest('[data-ut-next]') && curUt) {
    const tr = getTrackForUnit(curUt.unitId, curUt.trackKey);
    const isCourse = curUt.unitId === 'course';
    /** @type {import('../types.d.ts').UnitTestQuestionObj[]} */
    let baseQuestions = [];
    if (isCourse) {
      Object.values(tr.data.unitTests).forEach((ut) => {
        baseQuestions = baseQuestions.concat(ut.questions.slice(0, 2));
      });
    } else {
      baseQuestions = (
        ALL_UNIT_TESTS_COMBINED[curUt.unitId] ||
        tr.data.unitTests[curUt.unitId] ||
        PY_MASTERY.unitTests['1.1']
      ).questions;
    }
    const questions =
      curUt.isDeltaRetest && Array.isArray(curUt.retryIndices) && curUt.retryIndices.length > 0
        ? curUt.retryIndices.map((idx) => baseQuestions[idx]).filter(Boolean)
        : baseQuestions;
    const qLen = questions.length;
    if (curUt.idx + 1 < qLen) {
      curUt.idx++;
      curUt.pending = null;
      curUt.revealed = false;
      saveUnitTestDraftState();
    } else {
      curUt.pending = null;
      curUt.finished = true;
      const score = questions.filter((q, i) => curUt.answers[i] === q.correct).length;
      if (qLen > 0 && score / qLen >= 0.75) {
        awardXp(50);
        if (isCourse) {
          tr.data.units.forEach((u) => {
            if (!state.passedUnitTests.includes(u.id)) state.passedUnitTests.push(u.id);
          });
        } else if (!state.passedUnitTests.includes(curUt.unitId)) {
          state.passedUnitTests.push(curUt.unitId);
        }
        saveState(state);
      }
      saveUnitTestDraftState();
    }
    render();
    return true;
  }

  const utDelta = e.target.closest('[data-ut-delta-retry]');
  if (utDelta && curUt) {
    const uid = utDelta.getAttribute('data-ut-delta-retry') || '';
    const tr = getTrackForUnit(uid, curUt.trackKey);
    const isCourse = uid === 'course';
    /** @type {import('../types.d.ts').UnitTestQuestionObj[]} */
    let baseQuestions = [];
    if (isCourse) {
      Object.values(tr.data.unitTests).forEach((ut) => {
        baseQuestions = baseQuestions.concat(ut.questions.slice(0, 2));
      });
    } else {
      baseQuestions = (ALL_UNIT_TESTS_COMBINED[uid] || tr.data.unitTests[uid] || PY_MASTERY.unitTests['1.1']).questions;
    }
    const prevPool =
      curUt.isDeltaRetest && Array.isArray(curUt.retryIndices) ? curUt.retryIndices : baseQuestions.map((_, i) => i);
    /** @type {number[]} */
    const nextRetryIndices = [];
    prevPool.forEach((origIdx, pos) => {
      const q = baseQuestions[origIdx];
      if (q && curUt.answers[pos] !== q.correct) nextRetryIndices.push(origIdx);
    });
    const tKey = curUt.trackKey || 'python';
    sessionViewState.unitTest = {
      stateKey: tKey + ':' + uid,
      unitId: uid,
      trackKey: tKey,
      idx: 0,
      answers: [],
      pending: null,
      started: true,
      revealed: false,
      finished: false,
      isDeltaRetest: nextRetryIndices.length > 0,
      retryIndices: nextRetryIndices,
    };
    saveUnitTestDraftState();
    render();
    return true;
  }

  const utRest = e.target.closest('[data-ut-restart]');
  if (utRest) {
    const uid = utRest.getAttribute('data-ut-restart') || '';
    const tKey = curUt?.trackKey || 'python';
    sessionViewState.unitTest = {
      stateKey: tKey + ':' + uid,
      unitId: uid,
      trackKey: tKey,
      idx: 0,
      answers: [],
      pending: null,
      started: true,
      revealed: false,
      finished: false,
      isDeltaRetest: false,
      retryIndices: [],
    };
    saveUnitTestDraftState();
    render();
    return true;
  }
  return false;
}
