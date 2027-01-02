import { LESSONS } from '../../data/chunks_bridge.js';
import { registerBeforeSaveHook, requestRender } from '../core/app_bus.js';
import { getIdeDraft, saveState } from '../core/persistence.js';
import { getFastPythonRunner, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { lessonMicroState, practiceHubState, pySkillViewState, sessionViewState, state } from '../core/store.js';
import { ALL_PY_SKILLS, PY_SKILLS_BY_ID, resolveSkillOrUnit, skillHasIdeTasks } from './tracks.js';
import { awardXp } from './tracks_gamification.js';

/** @param {import('../types.d.ts').InteractiveLessonObj} l */
export function lessonStageSequence(l) {
  const seq = ['practice', 'task'];
  if (l.practice2) seq.push('practice2');
  if (l.task2) seq.push('task2');
  if (l.debug) seq.push('debug');
  return seq;
}

/** @param {string} id */
function initBaseLessonState(id) {
  if (!sessionViewState.lesson || sessionViewState.lesson.lessonId !== id) {
    const l = /** @type {Record<string, import('../types.d.ts').InteractiveLessonObj>} */ (LESSONS)[id];
    if (!l) {
      sessionViewState.lesson = null;
      return;
    }
    /** @type {import('../types.d.ts').LessonState} */
    const nextState = {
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
    };
    sessionViewState.lesson = nextState;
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
function markLessonComplete(id) {
  if (state.completedLessons.indexOf(id) === -1) state.completedLessons.push(id);
  saveState(state);
}

/** @param {string} stage */
function evaluateCommandStage(stage) {
  if (!sessionViewState.lesson) return;
  const ta = document.getElementById('lesson-code');
  const raw = ta && typeof ta.value === 'string' ? ta.value : '';
  sessionViewState.lesson[stage + 'Code'] = raw;
  const lessonObj = /** @type {Record<string, import('../types.d.ts').InteractiveLessonObj>} */ (LESSONS)[
    sessionViewState.lesson.lessonId
  ];
  const block = /** @type {import('../types.d.ts').LessonStageBlock | undefined} */ (lessonObj?.[stage]);
  const lines = raw
    .split('\n')
    .map(function (s) {
      return s.trim().replace(/\s+/g, ' ');
    })
    .filter(function (s) {
      return s.length > 0;
    });
  const expected = block?.expected || [];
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
  sessionViewState.lesson[stage + 'Status'] = passed ? 'pass' : 'fail';
  sessionViewState.lesson[stage + 'Message'] = message;
  if (passed && stage === 'task') markLessonComplete(sessionViewState.lesson.lessonId);
  requestRender();
}

export function saveReadingPosition() {
  ensureExtendedState();
  if (!pySkillViewState?.sid) return;
  const curPos =
    typeof pySkillViewState.sessionPos === 'number'
      ? pySkillViewState.sessionPos
      : typeof pySkillViewState.cardIdx === 'number'
        ? pySkillViewState.cardIdx
        : 0;
  const prevSaved = state.readingPositions?.[pySkillViewState.sid] || {};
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
  const sk = resolved || (sid ? PY_SKILLS_BY_ID[sid] : null) || ALL_PY_SKILLS[0];
  if (pySkillViewState.sid !== sk.id) {
    const saved = state.readingPositions?.[sk.id] || {};
    const skKids = Array.isArray(sk.kIds) ? sk.kIds : [];
    const skFids = Array.isArray(sk.fIds) ? sk.fIds : [];
    const firstK = saved.kId && skKids.includes(saved.kId) ? saved.kId : skKids[0] || null;
    const firstF = saved.fId && skFids.includes(saved.fId) ? saved.fId : skFids[0] || null;
    const firstT = skillHasIdeTasks(sk)
      ? saved.taskId && sk.taskIds?.includes(saved.taskId)
        ? saved.taskId
        : sk.taskIds?.[0] || 240
      : null;
    const tObj = firstT !== null ? IDE_TASKS_BY_ID[firstT] : null;
    const oldDrafts = pySkillViewState?.labDrafts ? pySkillViewState.labDrafts : {};
    const savedDeckInfo = firstF ? saved.deckPositions?.[firstF] || {} : {};
    const savedCardPos =
      typeof savedDeckInfo.sessionPos === 'number'
        ? savedDeckInfo.sessionPos
        : typeof saved.sessionPos === 'number'
          ? saved.sessionPos
          : typeof saved.cardIdx === 'number'
            ? saved.cardIdx
            : 0;
    const savedDone = typeof savedDeckInfo.sessionDone === 'boolean' ? savedDeckInfo.sessionDone : !!saved.sessionDone;
    Object.assign(pySkillViewState, {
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
      codeDraft: tObj && firstT !== null ? getIdeDraft(firstT, tObj.initialCode) : '',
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
  if (!sessionViewState.unitTest?.stateKey) return;
  state.unitTestDrafts[sessionViewState.unitTest.stateKey] = {
    stateKey: sessionViewState.unitTest.stateKey,
    unitId: sessionViewState.unitTest.unitId,
    trackKey: sessionViewState.unitTest.trackKey,
    idx: sessionViewState.unitTest.idx || 0,
    answers: Array.isArray(sessionViewState.unitTest.answers) ? sessionViewState.unitTest.answers.slice() : [],
    revealed: !!sessionViewState.unitTest.revealed,
    finished: !!sessionViewState.unitTest.finished,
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
  if (!sessionViewState.lesson?.lessonId) return;
  const lid = sessionViewState.lesson.lessonId;
  const ta = document.getElementById('lesson-code');
  if (
    ta &&
    typeof ta.value === 'string' &&
    sessionViewState.lesson.stage &&
    ['practice', 'task', 'practice2', 'task2', 'debug'].includes(sessionViewState.lesson.stage)
  ) {
    sessionViewState.lesson[sessionViewState.lesson.stage + 'Code'] = ta.value;
  }
  const prev = state.lessonDrafts?.[lid] || {};
  state.lessonDrafts[lid] = Object.assign({}, prev, {
    stage: sessionViewState.lesson.stage || 'theory',
    checkIdx: sessionViewState.lesson.checkIdx || 0,
    checkAnswers: Array.isArray(sessionViewState.lesson.checkAnswers)
      ? sessionViewState.lesson.checkAnswers.slice()
      : [],
    checkRevealed: !!sessionViewState.lesson.checkRevealed,
    practiceCode: sessionViewState.lesson.practiceCode,
    practiceHintLevel: sessionViewState.lesson.practiceHintLevel || 0,
    practiceStatus: sessionViewState.lesson.practiceStatus || null,
    taskCode: sessionViewState.lesson.taskCode,
    taskHintLevel: sessionViewState.lesson.taskHintLevel || 0,
    taskStatus: sessionViewState.lesson.taskStatus || null,
    practice2Code: sessionViewState.lesson.practice2Code,
    practice2HintLevel: sessionViewState.lesson.practice2HintLevel || 0,
    practice2Status: sessionViewState.lesson.practice2Status || null,
    task2Code: sessionViewState.lesson.task2Code,
    task2HintLevel: sessionViewState.lesson.task2HintLevel || 0,
    task2Status: sessionViewState.lesson.task2Status || null,
    debugCode: sessionViewState.lesson.debugCode,
    debugHintLevel: sessionViewState.lesson.debugHintLevel || 0,
    debugStatus: sessionViewState.lesson.debugStatus || null,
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
  const wasDifferent = !sessionViewState.lesson || sessionViewState.lesson.lessonId !== id;
  initBaseLessonState(id);
  const ls = sessionViewState.lesson;
  if (wasDifferent && ls && ls.lessonId === id) {
    ensureExtendedState();
    const saved = state.lessonDrafts?.[id];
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
      Object.assign(lessonMicroState, {
        lessonId: id,
        stepIdx: typeof saved.stepIdx === 'number' ? saved.stepIdx : 0,
        chunkIdx: typeof saved.chunkIdx === 'number' ? saved.chunkIdx : 0,
        fullMode: !!saved.fullMode,
      });
    } else {
      Object.assign(lessonMicroState, { lessonId: id, stepIdx: 0, chunkIdx: 0, fullMode: false });
    }
  }
}

/** @param {number} i */
export function answerLessonCheck(i) {
  if (!sessionViewState.lesson || sessionViewState.lesson.checkRevealed) return;
  const l = sessionViewState.lesson
    ? /** @type {Record<string, import('../types.d.ts').InteractiveLessonObj>} */ (LESSONS)[
        sessionViewState.lesson.lessonId
      ]
    : null;
  const checks = l?.checks ? l.checks : [];
  const c = checks[sessionViewState.lesson ? sessionViewState.lesson.checkIdx || 0 : 0];
  const isCorrect = c ? i === c.correct : false;
  if (navigator?.vibrate)
    try {
      navigator.vibrate(isCorrect ? [15] : [30, 40, 30]);
    } catch (e) {
      logRuntimeWarning('domain/lesson_engine', e);
    }
  sessionViewState.lesson.checkAnswers[sessionViewState.lesson.checkIdx] = i;
  sessionViewState.lesson.checkRevealed = true;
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
  if (sessionViewState.lesson) {
    const ta = document.getElementById('lesson-code');
    if (ta) sessionViewState.lesson[stage + 'Code'] = ta.value;
    const lObj = /** @type {Record<string, import('../types.d.ts').InteractiveLessonObj>} */ (LESSONS)[
      sessionViewState.lesson.lessonId
    ];
    const stBlock = /** @type {import('../types.d.ts').LessonStageBlock | undefined} */ (lObj?.[stage]);
    const max = (stBlock?.hints?.length || 1) - 1;
    sessionViewState.lesson[stage + 'HintLevel'] = Math.min(
      max,
      (Number(sessionViewState.lesson[stage + 'HintLevel']) || 0) + 1
    );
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
  if (sessionViewState.lesson && sessionViewState.lesson.stage === 'theory' && next === 'check') {
    awardXp(10);
  }
  if (sessionViewState.lesson) {
    if (next === 'next-check') {
      sessionViewState.lesson.checkIdx++;
      sessionViewState.lesson.checkRevealed = false;
    } else {
      sessionViewState.lesson.stage = next;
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
  if (!sessionViewState.lesson) return;
  const ta = document.getElementById('lesson-code');
  const code = ta ? ta.value : sessionViewState.lesson[stage + 'Code'];
  sessionViewState.lesson[stage + 'Status'] = 'running';
  sessionViewState.lesson[stage + 'Output'] = '';
  saveLessonDraftState();
  requestRender();
  const l = /** @type {Record<string, import('../types.d.ts').InteractiveLessonObj>} */ (LESSONS)[
    sessionViewState.lesson.lessonId
  ];
  const block = /** @type {import('../types.d.ts').LessonStageBlock | undefined} */ (l?.[stage]);
  let output = '',
    passed = false,
    message = '';
  try {
    const usePyodideSqlite = /\bsqlite3\b/.test(String(code || '')) || /\bsqlite3\b/.test(String(block?.test || ''));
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
    runner.runPython(code + '\n' + (block?.test || ''));
    passed = !!runner.globals.get('__result__');
    const m = runner.globals.get('__message__');
    message = m ? String(m) : '';
  } catch (err) {
    passed = false;
    message = String(err);
  }
  sessionViewState.lesson[stage + 'Status'] = passed ? 'pass' : 'fail';
  sessionViewState.lesson[stage + 'Output'] = output.trim();
  sessionViewState.lesson[stage + 'Message'] = message;
  const seq = lessonStageSequence(l);
  if (passed) {
    awardXp(20);
    if (stage === 'task' || stage === seq[seq.length - 1]) {
      markLessonComplete(sessionViewState.lesson.lessonId);
    }
  }
  saveLessonDraftState();
  requestRender();
}

/** @param {string} stage */
export function verifyCommandStage(stage) {
  evaluateCommandStage(stage);
  if (sessionViewState.lesson && sessionViewState.lesson[stage + 'Status'] === 'pass') {
    awardXp(15);
    const seq = lessonStageSequence(
      /** @type {Record<string, import('../types.d.ts').InteractiveLessonObj>} */ (LESSONS)[
        sessionViewState.lesson.lessonId
      ]
    );
    if (stage === 'task' || stage === seq[seq.length - 1]) {
      markLessonComplete(sessionViewState.lesson.lessonId);
    }
  }
  saveLessonDraftState();
}

registerBeforeSaveHook(saveLessonDraftState);
registerBeforeSaveHook(saveReadingPosition);
registerBeforeSaveHook(saveUnitTestDraftState);
registerBeforeSaveHook(savePracticeHubPosState);
