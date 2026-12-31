import { LESSONS } from '../../data/chunks_bridge.js';
import { registerBeforeSaveHook, requestRender } from '../core/app_bus.js';
import { getIdeDraft, saveState } from '../core/persistence.js';
import { getFastPythonRunner, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  lessonMicroState,
  lessonState,
  practiceHubState,
  pySkillViewState,
  set_lessonMicroState,
  set_lessonState,
  set_pySkillViewState,
  state,
  unitTestState,
} from '../core/store.js';
import { ALL_PY_SKILLS, PY_SKILLS_BY_ID, resolveSkillOrUnit, skillHasIdeTasks } from './tracks.js';
import { awardXp } from './tracks_gamification.js';

/** @param {Record<string, any>} l */
export function lessonStageSequence(l) {
  const seq = ['practice', 'task'];
  if (l.practice2) seq.push('practice2');
  if (l.task2) seq.push('task2');
  if (l.debug) seq.push('debug');
  return seq;
}

/** @param {string} id */
function initBaseLessonState(id) {
  if (!lessonState || lessonState.lessonId !== id) {
    const l = /** @type {Record<string, any>} */ (LESSONS)[id];
    const nextState = set_lessonState({
      lessonId: id,
      stage: 'theory',
      checkIdx: 0,
      checkAnswers: [],
      checkRevealed: false,
      practiceCode: l.practice.starter || '',
      practiceHintLevel: 0,
      practiceStatus: null,
      practiceOutput: '',
      practiceMessage: '',
      taskCode: l.task.starter || '',
      taskHintLevel: 0,
      taskStatus: null,
      taskOutput: '',
      taskMessage: '',
    });
    if (nextState && l.practice2) {
      nextState.practice2Code = l.practice2.starter || '';
      nextState.practice2HintLevel = 0;
      nextState.practice2Status = null;
      nextState.practice2Output = '';
      nextState.practice2Message = '';
    }
    if (nextState && l.task2) {
      nextState.task2Code = l.task2.starter || '';
      nextState.task2HintLevel = 0;
      nextState.task2Status = null;
      nextState.task2Output = '';
      nextState.task2Message = '';
    }
    if (nextState && l.debug) {
      nextState.debugCode = l.debug.starter || '';
      nextState.debugHintLevel = 0;
      nextState.debugStatus = null;
      nextState.debugOutput = '';
      nextState.debugMessage = '';
    }
  }
}

/** @param {string} id */
export function markLessonComplete(id) {
  if (state.completedLessons.indexOf(id) === -1) state.completedLessons.push(id);
  saveState(state);
}

/** @param {string} stage */
function evaluateCommandStage(stage) {
  if (!lessonState) return;
  const ta = document.getElementById('lesson-code');
  const raw = ta && typeof ta.value === 'string' ? ta.value : '';
  lessonState[stage + 'Code'] = raw;
  const block = /** @type {Record<string, any>} */ (LESSONS)[lessonState.lessonId][stage];
  const lines = raw
    .split('\n')
    .map(function (s) {
      return s.trim().replace(/\s+/g, ' ');
    })
    .filter(function (s) {
      return s.length > 0;
    });
  const expected = block.expected;
  let passed = lines.length === expected.length;
  let message = '';
  if (passed) {
    for (let i = 0; i < expected.length; i++) {
      if (!expected[i].re.test(lines[i])) {
        passed = false;
        message = 'Строка ' + (i + 1) + ' не похожа на нужную команду.';
        break;
      }
    }
  } else {
    message = 'Ожидалось строк: ' + expected.length + ', введено: ' + lines.length + '.';
  }
  lessonState[stage + 'Status'] = passed ? 'pass' : 'fail';
  lessonState[stage + 'Message'] = message;
  if (passed && stage === 'task') markLessonComplete(lessonState.lessonId);
  requestRender();
}

export function saveReadingPosition() {
  ensureExtendedState();
  if (!pySkillViewState || !pySkillViewState.sid) return;
  const curPos =
    typeof pySkillViewState.sessionPos === 'number'
      ? pySkillViewState.sessionPos
      : typeof pySkillViewState.cardIdx === 'number'
        ? pySkillViewState.cardIdx
        : 0;
  const prevSaved = (state.readingPositions && state.readingPositions[pySkillViewState.sid]) || {};
  const prevDeckPositions = prevSaved.deckPositions || {};
  const updatedDeckPositions = Object.assign({}, prevDeckPositions);
  if (pySkillViewState.fId) {
    updatedDeckPositions[pySkillViewState.fId] = {
      sessionPos: curPos,
      cardIdx: curPos,
      sessionRepeats: pySkillViewState.sessionRepeats || 0,
      sessionLearned: pySkillViewState.sessionLearned || 0,
      sessionDone: !!pySkillViewState.sessionDone,
    };
  }
  state.readingPositions[pySkillViewState.sid] = {
    tab: pySkillViewState.tab || 'theory',
    mobPracticeTab: pySkillViewState.mobPracticeTab || 'spec',
    kId: pySkillViewState.kId,
    stepIdx: pySkillViewState.stepIdx || 0,
    chunkIdx: pySkillViewState.chunkIdx || 0,
    fullNoteMode: !!pySkillViewState.fullNoteMode,
    fId: pySkillViewState.fId,
    cardIdx: curPos,
    sessionPos: curPos,
    sessionRepeats: pySkillViewState.sessionRepeats || 0,
    sessionLearned: pySkillViewState.sessionLearned || 0,
    sessionDone: !!pySkillViewState.sessionDone,
    deckPositions: updatedDeckPositions,
    taskId: pySkillViewState.taskId,
    updatedAt: Date.now(),
  };
  saveState(state);
}

/** @param {string | null | undefined} sid */
export function ensurePySkillState(sid) {
  ensureExtendedState();
  const resolved = sid ? resolveSkillOrUnit(sid) : null;
  const sk = resolved || (sid ? /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[sid] : null) || ALL_PY_SKILLS[0];
  if (pySkillViewState.sid !== sk.id) {
    const saved = (state.readingPositions && state.readingPositions[sk.id]) || {};
    const firstK = saved.kId && sk.kIds.includes(saved.kId) ? saved.kId : sk.kIds[0] || null;
    const firstF = saved.fId && sk.fIds.includes(saved.fId) ? saved.fId : sk.fIds[0] || null;
    const firstT = skillHasIdeTasks(sk)
      ? saved.taskId && sk.taskIds && sk.taskIds.includes(saved.taskId)
        ? saved.taskId
        : (sk.taskIds && sk.taskIds[0]) || 240
      : null;
    const tObj = IDE_TASKS_BY_ID[firstT];
    const oldDrafts = pySkillViewState && pySkillViewState.labDrafts ? pySkillViewState.labDrafts : {};
    const savedDeckInfo = (saved.deckPositions && saved.deckPositions[firstF]) || {};
    const savedCardPos =
      typeof savedDeckInfo.sessionPos === 'number'
        ? savedDeckInfo.sessionPos
        : typeof saved.sessionPos === 'number'
          ? saved.sessionPos
          : typeof saved.cardIdx === 'number'
            ? saved.cardIdx
            : 0;
    const savedDone = typeof savedDeckInfo.sessionDone === 'boolean' ? savedDeckInfo.sessionDone : !!saved.sessionDone;
    set_pySkillViewState({
      sid: sk.id,
      tab: saved.tab && ['theory', 'cards', 'code', 'exam'].includes(saved.tab) ? saved.tab : 'theory',
      mobPracticeTab: typeof saved.mobPracticeTab === 'string' ? saved.mobPracticeTab : 'spec',
      kId: firstK,
      stepIdx: typeof saved.stepIdx === 'number' ? saved.stepIdx : 0,
      chunkIdx: typeof saved.chunkIdx === 'number' ? saved.chunkIdx : 0,
      fullNoteMode: !!saved.fullNoteMode,
      sprintCelebration: null,
      fId: firstF,
      cardIdx: savedCardPos,
      sessionPos: savedCardPos,
      sessionFid: firstF,
      sessionQueue: null,
      sessionQueueOriginalLen: 0,
      sessionRepeats:
        typeof savedDeckInfo.sessionRepeats === 'number'
          ? savedDeckInfo.sessionRepeats
          : Number(saved.sessionRepeats) || 0,
      sessionLearned:
        typeof savedDeckInfo.sessionLearned === 'number'
          ? savedDeckInfo.sessionLearned
          : Number(saved.sessionLearned) || 0,
      sessionDone: savedDone,
      cardFlipped: false,
      taskId: firstT,
      codeDraft: tObj ? getIdeDraft(firstT, tObj.initialCode) : '',
      hintLevel: 0,
      runStatus: null,
      runOutput: '',
      labDrafts: oldDrafts,
    });
  }
  return sk;
}

export function saveUnitTestDraftState() {
  ensureExtendedState();
  if (!unitTestState || !unitTestState.stateKey) return;
  state.unitTestDrafts[unitTestState.stateKey] = {
    stateKey: unitTestState.stateKey,
    unitId: unitTestState.unitId,
    trackKey: unitTestState.trackKey,
    idx: unitTestState.idx || 0,
    answers: Array.isArray(unitTestState.answers) ? unitTestState.answers.slice() : [],
    revealed: !!unitTestState.revealed,
    finished: !!unitTestState.finished,
    updatedAt: Date.now(),
  };
  saveState(state);
}

export function savePracticeHubPosState() {
  ensureExtendedState();
  state.practiceHubPos = {
    echelonFilter: practiceHubState.echelonFilter || 'all',
    tierFilter: practiceHubState.tierFilter || 'all',
    catFilter: practiceHubState.catFilter || 'all',
    statusFilter: practiceHubState.statusFilter || 'all',
    search: practiceHubState.search || '',
    taskId: practiceHubState.taskId || 240,
    hintLevel: practiceHubState.hintLevel || 0,
    updatedAt: Date.now(),
  };
  saveState(state);
}

export function saveLessonDraftState() {
  ensureExtendedState();
  if (!lessonState || !lessonState.lessonId) return;
  const lid = lessonState.lessonId;
  const ta = document.getElementById('lesson-code');
  if (
    ta &&
    typeof ta.value === 'string' &&
    lessonState.stage &&
    ['practice', 'task', 'practice2', 'task2', 'debug'].includes(lessonState.stage)
  ) {
    lessonState[lessonState.stage + 'Code'] = ta.value;
  }
  const prev = (state.lessonDrafts && state.lessonDrafts[lid]) || {};
  state.lessonDrafts[lid] = Object.assign({}, prev, {
    stage: lessonState.stage || 'theory',
    checkIdx: lessonState.checkIdx || 0,
    checkAnswers: Array.isArray(lessonState.checkAnswers) ? lessonState.checkAnswers.slice() : [],
    checkRevealed: !!lessonState.checkRevealed,
    practiceCode: lessonState.practiceCode,
    practiceHintLevel: lessonState.practiceHintLevel || 0,
    practiceStatus: lessonState.practiceStatus || null,
    taskCode: lessonState.taskCode,
    taskHintLevel: lessonState.taskHintLevel || 0,
    taskStatus: lessonState.taskStatus || null,
    practice2Code: lessonState.practice2Code,
    practice2HintLevel: lessonState.practice2HintLevel || 0,
    practice2Status: lessonState.practice2Status || null,
    task2Code: lessonState.task2Code,
    task2HintLevel: lessonState.task2HintLevel || 0,
    task2Status: lessonState.task2Status || null,
    debugCode: lessonState.debugCode,
    debugHintLevel: lessonState.debugHintLevel || 0,
    debugStatus: lessonState.debugStatus || null,
    stepIdx: lessonMicroState && lessonMicroState.lessonId === lid ? lessonMicroState.stepIdx || 0 : prev.stepIdx || 0,
    chunkIdx:
      lessonMicroState && lessonMicroState.lessonId === lid ? lessonMicroState.chunkIdx || 0 : prev.chunkIdx || 0,
    fullMode: lessonMicroState && lessonMicroState.lessonId === lid ? !!lessonMicroState.fullMode : !!prev.fullMode,
    updatedAt: Date.now(),
  });
  saveState(state);
}

/** @param {string} id */
export function ensureLessonState(id) {
  const wasDifferent = !lessonState || lessonState.lessonId !== id;
  initBaseLessonState(id);
  const ls = lessonState;
  if (wasDifferent && ls && ls.lessonId === id) {
    ensureExtendedState();
    const saved = state.lessonDrafts && state.lessonDrafts[id];
    if (saved && typeof saved === 'object') {
      if (
        saved.stage &&
        ['theory', 'check', 'practice', 'task', 'practice2', 'task2', 'debug', 'done'].includes(saved.stage)
      ) {
        ls.stage = saved.stage;
      }
      if (typeof saved.checkIdx === 'number') ls.checkIdx = saved.checkIdx;
      if (Array.isArray(saved.checkAnswers)) ls.checkAnswers = saved.checkAnswers.slice();
      if (typeof saved.checkRevealed === 'boolean') ls.checkRevealed = saved.checkRevealed;
      ['practice', 'task', 'practice2', 'task2', 'debug'].forEach((st) => {
        if (typeof saved[st + 'Code'] === 'string' && saved[st + 'Code'].length > 0) {
          ls[st + 'Code'] = saved[st + 'Code'];
        }
        if (typeof saved[st + 'HintLevel'] === 'number') {
          ls[st + 'HintLevel'] = saved[st + 'HintLevel'];
        }
        if (saved[st + 'Status'] === 'pass') {
          ls[st + 'Status'] = 'pass';
        }
      });
      set_lessonMicroState({
        lessonId: id,
        stepIdx: typeof saved.stepIdx === 'number' ? saved.stepIdx : 0,
        chunkIdx: typeof saved.chunkIdx === 'number' ? saved.chunkIdx : 0,
        fullMode: !!saved.fullMode,
      });
    } else {
      set_lessonMicroState({ lessonId: id, stepIdx: 0, chunkIdx: 0, fullMode: false });
    }
  }
}

/** @param {number} i */
export function answerLessonCheck(i) {
  if (!lessonState || lessonState.checkRevealed) return;
  const l = lessonState ? /** @type {Record<string, any>} */ (LESSONS)[lessonState.lessonId] : null;
  const checks = l && l.checks ? l.checks : [];
  const c = checks[lessonState ? lessonState.checkIdx || 0 : 0];
  const isCorrect = c ? i === c.correct : false;
  if (navigator && navigator.vibrate)
    try {
      navigator.vibrate(isCorrect ? [15] : [30, 40, 30]);
    } catch (e) {
      logRuntimeWarning('domain/lesson_engine', e);
    }
  lessonState.checkAnswers[lessonState.checkIdx] = i;
  lessonState.checkRevealed = true;
  requestRender();
  if (isCorrect) {
    awardXp(15);
  }
  saveLessonDraftState();
}

registerBeforeSaveHook(saveLessonDraftState);
registerBeforeSaveHook(saveReadingPosition);
registerBeforeSaveHook(saveUnitTestDraftState);
registerBeforeSaveHook(savePracticeHubPosState);

/** @param {string} stage */
export function lessonHint(stage) {
  if (lessonState) {
    const ta = document.getElementById('lesson-code');
    if (ta) lessonState[stage + 'Code'] = ta.value;
    const max = /** @type {Record<string, any>} */ (LESSONS)[lessonState.lessonId][stage].hints.length - 1;
    lessonState[stage + 'HintLevel'] = Math.min(max, (Number(lessonState[stage + 'HintLevel']) || 0) + 1);
    requestRender();
  }
  saveLessonDraftState();
}

registerBeforeSaveHook(saveLessonDraftState);
registerBeforeSaveHook(saveReadingPosition);
registerBeforeSaveHook(saveUnitTestDraftState);
registerBeforeSaveHook(savePracticeHubPosState);

/** @param {string} next */
export function advanceLessonStage(next) {
  if (lessonState && lessonState.stage === 'theory' && next === 'check') {
    awardXp(10);
  }
  if (lessonState) {
    if (next === 'next-check') {
      lessonState.checkIdx++;
      lessonState.checkRevealed = false;
    } else {
      lessonState.stage = next;
    }
    requestRender();
  }
  saveLessonDraftState();
}

registerBeforeSaveHook(saveLessonDraftState);
registerBeforeSaveHook(saveReadingPosition);
registerBeforeSaveHook(saveUnitTestDraftState);
registerBeforeSaveHook(savePracticeHubPosState);

// Upgrade verifyLessonStage and verifyCommandStage to use fast Brython/Pyodide runner & award XP & mark complete on last stage

/** @param {string} stage */
export async function verifyLessonStage(stage) {
  if (!lessonState) return;
  const ta = document.getElementById('lesson-code');
  const code = ta ? ta.value : lessonState[stage + 'Code'];
  lessonState[stage + 'Status'] = 'running';
  lessonState[stage + 'Output'] = '';
  saveLessonDraftState();
  requestRender();
  const l = /** @type {Record<string, any>} */ (LESSONS)[lessonState.lessonId];
  const block = l[stage];
  let output = '',
    passed = false,
    message = '';
  try {
    const usePyodideSqlite =
      /\bsqlite3\b/.test(String(code || '')) || /\bsqlite3\b/.test(String((block && block.test) || ''));
    const runner = await getFastPythonRunner({ forcePyodide: usePyodideSqlite });
    runner.setStdout({
      batched: function (s) {
        output += s + '\n';
      },
    });
    runner.setStderr({
      batched: function (s) {
        output += s + '\n';
      },
    });
    runner.runPython(code + '\n' + block.test);
    passed = !!runner.globals.get('__result__');
    const m = runner.globals.get('__message__');
    message = m ? String(m) : '';
  } catch (err) {
    passed = false;
    message = String(err);
  }
  lessonState[stage + 'Status'] = passed ? 'pass' : 'fail';
  lessonState[stage + 'Output'] = output.trim();
  lessonState[stage + 'Message'] = message;
  const seq = lessonStageSequence(l);
  if (passed) {
    awardXp(20);
    if (stage === 'task' || stage === seq[seq.length - 1]) {
      markLessonComplete(lessonState.lessonId);
    }
  }
  saveLessonDraftState();
  requestRender();
}

/** @param {string} stage */
export function verifyCommandStage(stage) {
  evaluateCommandStage(stage);
  if (lessonState && lessonState[stage + 'Status'] === 'pass') {
    awardXp(15);
    const seq = lessonStageSequence(/** @type {Record<string, any>} */ (LESSONS)[lessonState.lessonId]);
    if (stage === 'task' || stage === seq[seq.length - 1]) {
      markLessonComplete(lessonState.lessonId);
    }
  }
  saveLessonDraftState();
}

registerBeforeSaveHook(saveLessonDraftState);
registerBeforeSaveHook(saveReadingPosition);
registerBeforeSaveHook(saveUnitTestDraftState);
registerBeforeSaveHook(savePracticeHubPosState);
