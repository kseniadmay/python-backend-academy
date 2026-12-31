import { ADVANCED_QUESTIONS, CORE_QUESTIONS } from '../../data/chunks_bridge.js';
import { requestRender } from '../core/app_bus.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { sessionViewState, state } from '../core/store.js';
import { toggleMastered } from './echelons.js';
import { getSkillMP, PY_SKILLS_BY_ID, setSkillMP } from './tracks.js';

export function diagCategories() {
  const coreAnswers = sessionViewState.diag ? sessionViewState.diag.coreAnswers : [];
  const advAnswers = sessionViewState.diag ? sessionViewState.diag.advAnswers : [];
  const defs = [
    { id: 'py-basics', title: 'Python-основы', list: CORE_QUESTIONS, answers: coreAnswers, optional: false },
    { id: 'git', title: 'Git', list: CORE_QUESTIONS, answers: coreAnswers, optional: false },
    { id: 'sql', title: 'SQL', list: CORE_QUESTIONS, answers: coreAnswers, optional: false },
    { id: 'http', title: 'HTTP', list: CORE_QUESTIONS, answers: coreAnswers, optional: false },
    {
      id: 'oop',
      title: 'ООП (продвинутый блок)',
      list: ADVANCED_QUESTIONS,
      answers: advAnswers,
      optional: true,
    },
    {
      id: 'algo',
      title: 'Алгоритмы (продвинутый блок)',
      list: ADVANCED_QUESTIONS,
      answers: advAnswers,
      optional: true,
    },
  ];
  return defs
    .map(function (c) {
      /** @type {number[]} */
      const idxs = [];
      c.list.forEach(function (q, i) {
        if (q.cat === c.id) idxs.push(i);
      });
      const total = idxs.length;
      const attempted = c.answers.length > 0;
      const score = idxs.filter(function (i) {
        return c.answers[i] === c.list[i].correct;
      }).length;
      return {
        id: c.id,
        title: c.title,
        total: total,
        score: score,
        perfect: total > 0 && score === total,
        optional: c.optional,
        attempted: attempted,
      };
    })
    .filter(function (c) {
      return !c.optional || c.attempted;
    });
}

export function applyDiagnosticCalibration() {
  ensureExtendedState();
  const passedSkills = new Set();
  const missedSkills = new Set();
  let score = 0;
  let total = 0;
  const ds = sessionViewState.diag;
  if (ds) {
    CORE_QUESTIONS.forEach((q, idx) => {
      {
        const ans = ds.coreAnswers ? ds.coreAnswers[idx] : undefined;
        if (ans === undefined || ans === null) return;
        total++;
        if (ans === q.correct) {
          score++;
          (q.skillIds || []).forEach((/** @type {string} */ sid) => {
            passedSkills.add(sid);
          });
        } else {
          (q.skillIds || []).forEach((/** @type {string} */ sid) => {
            missedSkills.add(sid);
          });
        }
      }
    });
    ADVANCED_QUESTIONS.forEach((q, idx) => {
      {
        const ans = ds.advAnswers ? ds.advAnswers[idx] : undefined;
        if (ans === undefined || ans === null) return;
        total++;
        if (ans === q.correct) {
          score++;
          (q.skillIds || []).forEach((/** @type {string} */ sid) => {
            passedSkills.add(sid);
          });
        } else {
          (q.skillIds || []).forEach((/** @type {string} */ sid) => {
            missedSkills.add(sid);
          });
        }
      }
    });
  }
  // If a skill was missed in any question of this diagnostic, revoke any prior 50 MP diagnostic auto-credit
  missedSkills.forEach((sid) => {
    if (state.skillMastery && state.skillMastery[sid] === 50) {
      delete state.skillMastery[sid];
    }
  });
  // If a skill was passed and not missed in any question of this diagnostic, auto-credit it to 50 MP
  passedSkills.forEach((sid) => {
    if (!missedSkills.has(sid)) {
      setSkillMP(sid, 50);
    }
  });
  /** @type {string[]} */
  const nextGaps = [];
  missedSkills.forEach((sid) => {
    if (/** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[sid] && getSkillMP(sid) < 100 && !nextGaps.includes(sid)) {
      nextGaps.push(sid);
    }
  });
  // Keep previous unresolved gaps unless they were just passed in this calibration
  (state.diagnosticGaps || []).forEach((sid) => {
    if (
      !passedSkills.has(sid) &&
      /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[sid] &&
      getSkillMP(sid) < 100 &&
      !nextGaps.includes(sid)
    ) {
      nextGaps.push(sid);
    }
  });
  state.diagnosticGaps = nextGaps;
  if (total > 0) {
    state.diagCompleted = true;
    state.diagScore = score;
    state.diagTotal = total;
  }
  saveState(state);
  return {
    score: score,
    total: total,
    passedSkills: Array.from(passedSkills).filter((sid) => !missedSkills.has(sid)),
    missedSkills: Array.from(missedSkills),
    gaps: state.diagnosticGaps,
  };
}

export function saveDiagDraftState() {
  ensureExtendedState();
  if (!sessionViewState.diag) {
    state.diagDraft = null;
  } else {
    state.diagDraft = {
      stage: sessionViewState.diag.stage || 'core',
      idx: typeof sessionViewState.diag.idx === 'number' ? sessionViewState.diag.idx : 0,
      coreAnswers: Array.isArray(sessionViewState.diag.coreAnswers) ? sessionViewState.diag.coreAnswers.slice() : [],
      advAnswers: Array.isArray(sessionViewState.diag.advAnswers) ? sessionViewState.diag.advAnswers.slice() : [],
      revealed: !!sessionViewState.diag.revealed,
      updatedAt: Date.now(),
    };
  }
  saveState(state);
}

export function startDiag() {
  sessionViewState.diag = { stage: 'core', idx: 0, coreAnswers: [], advAnswers: [], revealed: false };
  requestRender();
  saveDiagDraftState();
}

/** @param {number} i */
export function selectDiagAnswer(i) {
  if (!sessionViewState.diag || sessionViewState.diag.revealed) return;
  const arr =
    sessionViewState.diag.stage === 'advanced' ? sessionViewState.diag.advAnswers : sessionViewState.diag.coreAnswers;
  arr[sessionViewState.diag.idx] = i;
  sessionViewState.diag.selectedOption = i;
  saveDiagDraftState();
  requestRender();
}

export function confirmDiagAnswer() {
  if (!sessionViewState.diag || sessionViewState.diag.revealed) return;
  const pool = sessionViewState.diag.stage === 'advanced' ? ADVANCED_QUESTIONS : CORE_QUESTIONS;
  const q = pool[sessionViewState.diag.idx];
  const ansArr =
    sessionViewState.diag.stage === 'advanced' ? sessionViewState.diag.advAnswers : sessionViewState.diag.coreAnswers;
  const chosen =
    ansArr && typeof ansArr[sessionViewState.diag.idx] === 'number' ? ansArr[sessionViewState.diag.idx] : undefined;
  const isCorrect = q ? chosen === q.correct : false;
  if (navigator?.vibrate)
    try {
      navigator.vibrate(isCorrect ? [15] : [30, 40, 30]);
    } catch (e) {
      logRuntimeWarning('domain/diagnostic', e);
    }
  sessionViewState.diag.revealed = true;
  saveDiagDraftState();
  requestRender();
}

export function prevDiagQuestion() {
  if (!sessionViewState.diag || sessionViewState.diag.idx <= 0) return;
  sessionViewState.diag.idx--;
  sessionViewState.diag.revealed = false;
  saveDiagDraftState();
  requestRender();
}

export function goAdvancedDiag() {
  if (sessionViewState.diag) {
    sessionViewState.diag.stage = 'advanced';
    sessionViewState.diag.idx = 0;
    sessionViewState.diag.revealed = false;
    requestRender();
  }
  saveDiagDraftState();
}

export function restartDiag() {
  sessionViewState.diag = { stage: 'core', idx: 0, coreAnswers: [], advAnswers: [], revealed: false };
  requestRender();
  saveDiagDraftState();
}

export function nextDiagQuestion() {
  if (!sessionViewState.diag) return;
  if (sessionViewState.diag.stage === 'core' && CORE_QUESTIONS.length === 0) return;
  if (sessionViewState.diag.stage === 'advanced' && ADVANCED_QUESTIONS.length === 0) return;
  sessionViewState.diag.idx++;
  sessionViewState.diag.revealed = false;
  if (sessionViewState.diag.stage === 'core' && sessionViewState.diag.idx >= CORE_QUESTIONS.length) {
    applyDiagnosticCalibration();
    sessionViewState.diag.stage = 'offer';
    sessionViewState.diag.idx = 0;
  } else if (sessionViewState.diag.stage === 'advanced' && sessionViewState.diag.idx >= ADVANCED_QUESTIONS.length) {
    applyDiagnosticCalibration();
    sessionViewState.diag.stage = 'results';
    toggleMastered('diag', true);
  }
  saveDiagDraftState();
  requestRender();
}

export function skipAdvancedDiag() {
  if (!sessionViewState.diag || CORE_QUESTIONS.length === 0) return;
  applyDiagnosticCalibration();
  sessionViewState.diag.stage = 'results';
  toggleMastered('diag', true);
  saveDiagDraftState();
  requestRender();
}
