import { LESSONS } from '../../data/curriculum_core.js';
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
import { getPyodide, lessonStageSequence, render } from '../views/router.js';
import { ALL_PY_SKILLS, awardXp, PY_SKILLS_BY_ID, resolveSkillOrUnit, skillHasIdeTasks } from './tracks.js';

export function _v0_ensureLessonState(id) {
  if (!lessonState || lessonState.lessonId !== id) {
    const l = LESSONS[id];
    set_lessonState({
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
    if (l.practice2) {
      lessonState.practice2Code = l.practice2.starter || '';
      lessonState.practice2HintLevel = 0;
      lessonState.practice2Status = null;
      lessonState.practice2Output = '';
      lessonState.practice2Message = '';
    }
    if (l.task2) {
      lessonState.task2Code = l.task2.starter || '';
      lessonState.task2HintLevel = 0;
      lessonState.task2Status = null;
      lessonState.task2Output = '';
      lessonState.task2Message = '';
    }
    if (l.debug) {
      lessonState.debugCode = l.debug.starter || '';
      lessonState.debugHintLevel = 0;
      lessonState.debugStatus = null;
      lessonState.debugOutput = '';
      lessonState.debugMessage = '';
    }
  }
}

export function _v0_answerLessonCheck(i) {
  if (!lessonState || lessonState.checkRevealed) return;
  lessonState.checkAnswers[lessonState.checkIdx] = i;
  lessonState.checkRevealed = true;
  render();
}

export function _v0_advanceLessonStage(next) {
  if (!lessonState) return;
  if (next === 'next-check') {
    lessonState.checkIdx++;
    lessonState.checkRevealed = false;
    render();
    return;
  }
  lessonState.stage = next;
  render();
}

export function _v0_lessonHint(stage) {
  if (!lessonState) return;
  const ta = document.getElementById('lesson-code');
  if (ta) lessonState[stage + 'Code'] = ta.value;
  const max = LESSONS[lessonState.lessonId][stage].hints.length - 1;
  lessonState[stage + 'HintLevel'] = Math.min(max, lessonState[stage + 'HintLevel'] + 1);
  render();
}

export function markLessonComplete(id) {
  if (state.completedLessons.indexOf(id) === -1) state.completedLessons.push(id);
  saveState(state);
}

export async function _v0_verifyLessonStage(stage) {
  if (!lessonState) return;
  const ta = document.getElementById('lesson-code');
  const code = ta ? ta.value : lessonState[stage + 'Code'];
  lessonState[stage + 'Code'] = code;
  lessonState[stage + 'Status'] = 'running';
  lessonState[stage + 'Output'] = '';
  render();
  const block = LESSONS[lessonState.lessonId][stage];
  let output = '',
    passed = false,
    message = '';
  let loaded = true;
  let pyodide = null;
  try {
    pyodide = await getPyodide();
  } catch (e) {
    loaded = false;
  }
  if (!loaded) {
    lessonState[stage + 'Status'] = 'error';
    lessonState[stage + 'Output'] = 'Не получилось загрузить песочницу. Проверь соединение и попробуй ещё раз.';
    render();
    return;
  }
  pyodide.setStdout({
    batched: function (s) {
      output += s + '\n';
    },
  });
  pyodide.setStderr({
    batched: function (s) {
      output += s + '\n';
    },
  });
  try {
    pyodide.runPython(code + '\n' + block.test);
    try {
      passed = !!pyodide.globals.get('__result__');
      const m = pyodide.globals.get('__message__');
      message = m ? String(m) : '';
    } catch (e) {
      passed = false;
      message = 'Не удалось прочитать результат проверки.';
    }
  } catch (err) {
    passed = false;
    message = String(err);
  }
  lessonState[stage + 'Status'] = passed ? 'pass' : 'fail';
  lessonState[stage + 'Output'] = output;
  lessonState[stage + 'Message'] = message;
  if (passed && stage === 'task') markLessonComplete(lessonState.lessonId);
  render();
}

export function _v0_verifyCommandStage(stage) {
  if (!lessonState) return;
  const ta = document.getElementById('lesson-code');
  const raw = ta ? ta.value : '';
  lessonState[stage + 'Code'] = raw;
  const block = LESSONS[lessonState.lessonId][stage];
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
  render();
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

export function ensurePySkillState(sid) {
  ensureExtendedState();
  const resolved = resolveSkillOrUnit(sid);
  const sk = resolved || PY_SKILLS_BY_ID[sid] || ALL_PY_SKILLS[0];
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
      tab: ['theory', 'cards', 'code', 'exam'].includes(saved.tab) ? saved.tab : 'theory',
      mobPracticeTab: saved.mobPracticeTab || 'spec',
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
        typeof savedDeckInfo.sessionRepeats === 'number' ? savedDeckInfo.sessionRepeats : saved.sessionRepeats || 0,
      sessionLearned:
        typeof savedDeckInfo.sessionLearned === 'number' ? savedDeckInfo.sessionLearned : saved.sessionLearned || 0,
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

export const _origEnsureLessonState = _v0_ensureLessonState;

export function ensureLessonState(id) {
  const wasDifferent = !lessonState || lessonState.lessonId !== id;
  _origEnsureLessonState(id);
  if (wasDifferent && lessonState && lessonState.lessonId === id) {
    ensureExtendedState();
    const saved = state.lessonDrafts && state.lessonDrafts[id];
    if (saved && typeof saved === 'object') {
      if (
        saved.stage &&
        ['theory', 'check', 'practice', 'task', 'practice2', 'task2', 'debug', 'done'].includes(saved.stage)
      ) {
        lessonState.stage = saved.stage;
      }
      if (typeof saved.checkIdx === 'number') lessonState.checkIdx = saved.checkIdx;
      if (Array.isArray(saved.checkAnswers)) lessonState.checkAnswers = saved.checkAnswers.slice();
      if (typeof saved.checkRevealed === 'boolean') lessonState.checkRevealed = saved.checkRevealed;
      ['practice', 'task', 'practice2', 'task2', 'debug'].forEach((st) => {
        if (typeof saved[st + 'Code'] === 'string' && saved[st + 'Code'].length > 0) {
          lessonState[st + 'Code'] = saved[st + 'Code'];
        }
        if (typeof saved[st + 'HintLevel'] === 'number') {
          lessonState[st + 'HintLevel'] = saved[st + 'HintLevel'];
        }
        if (saved[st + 'Status'] === 'pass') {
          lessonState[st + 'Status'] = 'pass';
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

export const _origAnswerLessonCheck = _v0_answerLessonCheck;

export function answerLessonCheck(i) {
  if (!lessonState || lessonState.checkRevealed) return;
  const l = lessonState ? LESSONS[lessonState.lessonId] : null;
  const checks = l && l.checks ? l.checks : [];
  const c = checks[lessonState ? lessonState.checkIdx || 0 : 0];
  const isCorrect = c ? i === c.correct : false;
  if (navigator && navigator.vibrate)
    try {
      navigator.vibrate(isCorrect ? [15] : [30, 40, 30]);
    } catch (e) {
      logRuntimeWarning('domain/lesson_engine', e);
    }
  _origAnswerLessonCheck(i);
  if (isCorrect) {
    awardXp(15);
  }
  saveLessonDraftState();
}

export const _origLessonHint = _v0_lessonHint;

export function lessonHint(stage) {
  _origLessonHint(stage);
  saveLessonDraftState();
}

export const _origAdvanceLessonStage = _v0_advanceLessonStage;

export function advanceLessonStage(next) {
  if (lessonState && lessonState.stage === 'theory' && next === 'check') {
    awardXp(10);
  }
  _origAdvanceLessonStage(next);
  saveLessonDraftState();
}

// Upgrade verifyLessonStage and verifyCommandStage to use fast Brython/Pyodide runner & award XP & mark complete on last stage

export async function verifyLessonStage(stage) {
  if (!lessonState) return;
  const ta = document.getElementById('lesson-code');
  const code = ta ? ta.value : lessonState[stage + 'Code'];
  lessonState[stage + 'Status'] = 'running';
  lessonState[stage + 'Output'] = '';
  saveLessonDraftState();
  render();
  const l = LESSONS[lessonState.lessonId];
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
  render();
}

export const _origVerifyCommandStage = _v0_verifyCommandStage;

export function verifyCommandStage(stage) {
  _origVerifyCommandStage(stage);
  if (lessonState && lessonState[stage + 'Status'] === 'pass') {
    awardXp(15);
    const seq = lessonStageSequence(LESSONS[lessonState.lessonId]);
    if (stage === 'task' || stage === seq[seq.length - 1]) {
      markLessonComplete(lessonState.lessonId);
    }
  }
  saveLessonDraftState();
}
