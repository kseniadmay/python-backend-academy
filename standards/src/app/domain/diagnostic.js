import { ADVANCED_QUESTIONS, CORE_QUESTIONS } from '../../data/curriculum_core.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { diagState, set_diagState, state } from '../core/store.js';
import { render } from '../views/router.js';
import { toggleMastered } from './echelons.js';
import { getSkillMP, PY_SKILLS_BY_ID, setSkillMP } from './tracks.js';

export function _v0_startDiag() {
  set_diagState({ stage: 'core', idx: 0, coreAnswers: [], advAnswers: [], revealed: false });
  render();
}

export function _v0_selectDiagAnswer(i) {
  if (!diagState || diagState.revealed) return;
  const arr = diagState.stage === 'advanced' ? diagState.advAnswers : diagState.coreAnswers;
  arr[diagState.idx] = i;
  diagState.revealed = true;
  render();
}

export function _v0_nextDiagQuestion() {
  if (!diagState) return;
  diagState.idx++;
  diagState.revealed = false;
  if (diagState.stage === 'core' && diagState.idx >= CORE_QUESTIONS.length) {
    diagState.stage = 'offer';
    diagState.idx = 0;
  } else if (diagState.stage === 'advanced' && diagState.idx >= ADVANCED_QUESTIONS.length) {
    diagState.stage = 'results';
    toggleMastered('diag', true);
  }
  render();
}

export function _v0_goAdvancedDiag() {
  if (!diagState) return;
  diagState.stage = 'advanced';
  diagState.idx = 0;
  diagState.revealed = false;
  render();
}

export function _v0_skipAdvancedDiag() {
  if (!diagState) return;
  diagState.stage = 'results';
  toggleMastered('diag', true);
  render();
}

export function _v0_restartDiag() {
  set_diagState({ stage: 'core', idx: 0, coreAnswers: [], advAnswers: [], revealed: false });
  render();
}

export function diagCategories() {
  const defs = [
    { id: 'py-basics', title: 'Python-основы', list: CORE_QUESTIONS, answers: diagState.coreAnswers, optional: false },
    { id: 'git', title: 'Git', list: CORE_QUESTIONS, answers: diagState.coreAnswers, optional: false },
    { id: 'sql', title: 'SQL', list: CORE_QUESTIONS, answers: diagState.coreAnswers, optional: false },
    { id: 'http', title: 'HTTP', list: CORE_QUESTIONS, answers: diagState.coreAnswers, optional: false },
    {
      id: 'oop',
      title: 'ООП (продвинутый блок)',
      list: ADVANCED_QUESTIONS,
      answers: diagState.advAnswers,
      optional: true,
    },
    {
      id: 'algo',
      title: 'Алгоритмы (продвинутый блок)',
      list: ADVANCED_QUESTIONS,
      answers: diagState.advAnswers,
      optional: true,
    },
  ];
  return defs
    .map(function (c) {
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
  if (diagState) {
    CORE_QUESTIONS.forEach((q, idx) => {
      {
        const ans = diagState.coreAnswers ? diagState.coreAnswers[idx] : undefined;
        if (ans === undefined || ans === null) return;
        total++;
        if (ans === q.correct) {
          score++;
          (q.skillIds || []).forEach((sid) => {
            passedSkills.add(sid);
          });
        } else {
          (q.skillIds || []).forEach((sid) => {
            missedSkills.add(sid);
          });
        }
      }
    });
    ADVANCED_QUESTIONS.forEach((q, idx) => {
      {
        const ans = diagState.advAnswers ? diagState.advAnswers[idx] : undefined;
        if (ans === undefined || ans === null) return;
        total++;
        if (ans === q.correct) {
          score++;
          (q.skillIds || []).forEach((sid) => {
            passedSkills.add(sid);
          });
        } else {
          (q.skillIds || []).forEach((sid) => {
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
  const nextGaps = [];
  missedSkills.forEach((sid) => {
    if (PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100 && !nextGaps.includes(sid)) {
      nextGaps.push(sid);
    }
  });
  // Keep previous unresolved gaps unless they were just passed in this calibration
  (state.diagnosticGaps || []).forEach((sid) => {
    if (!passedSkills.has(sid) && PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100 && !nextGaps.includes(sid)) {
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
  if (!diagState) {
    state.diagDraft = null;
  } else {
    state.diagDraft = {
      stage: diagState.stage || 'core',
      idx: typeof diagState.idx === 'number' ? diagState.idx : 0,
      coreAnswers: Array.isArray(diagState.coreAnswers) ? diagState.coreAnswers.slice() : [],
      advAnswers: Array.isArray(diagState.advAnswers) ? diagState.advAnswers.slice() : [],
      revealed: !!diagState.revealed,
      updatedAt: Date.now(),
    };
  }
  saveState(state);
}

export const _origStartDiag = _v0_startDiag;

export function startDiag() {
  _origStartDiag();
  saveDiagDraftState();
}

export function selectDiagAnswer(i) {
  if (!diagState || diagState.revealed) return;
  const arr = diagState.stage === 'advanced' ? diagState.advAnswers : diagState.coreAnswers;
  arr[diagState.idx] = i;
  diagState.selectedOption = i;
  saveDiagDraftState();
  render();
}

export function confirmDiagAnswer() {
  if (!diagState || diagState.revealed) return;
  const pool =
    diagState.stage === 'advanced'
      ? typeof DIAGNOSTIC_ADV_POOL !== 'undefined'
        ? DIAGNOSTIC_ADV_POOL
        : []
      : typeof DIAGNOSTIC_CORE_POOL !== 'undefined'
        ? DIAGNOSTIC_CORE_POOL
        : [];
  const q = pool[diagState.idx];
  const ansArr = diagState.stage === 'advanced' ? diagState.advAnswers : diagState.coreAnswers;
  const chosen = ansArr && typeof ansArr[diagState.idx] === 'number' ? ansArr[diagState.idx] : undefined;
  const isCorrect = q ? chosen === q.correct : false;
  if (navigator && navigator.vibrate)
    try {
      navigator.vibrate(isCorrect ? [15] : [30, 40, 30]);
    } catch (e) {
      logRuntimeWarning('domain/diagnostic', e);
    }
  diagState.revealed = true;
  saveDiagDraftState();
  render();
}

export function prevDiagQuestion() {
  if (!diagState || diagState.idx <= 0) return;
  diagState.idx--;
  diagState.revealed = false;
  saveDiagDraftState();
  render();
}

export const _origGoAdvancedDiag = _v0_goAdvancedDiag;

export function goAdvancedDiag() {
  _origGoAdvancedDiag();
  saveDiagDraftState();
}

export const _origRestartDiag = _v0_restartDiag;

export function restartDiag() {
  _origRestartDiag();
  saveDiagDraftState();
}

export function nextDiagQuestion() {
  if (!diagState) return;
  diagState.idx++;
  diagState.revealed = false;
  if (diagState.stage === 'core' && diagState.idx >= CORE_QUESTIONS.length) {
    applyDiagnosticCalibration();
    diagState.stage = 'offer';
    diagState.idx = 0;
  } else if (diagState.stage === 'advanced' && diagState.idx >= ADVANCED_QUESTIONS.length) {
    applyDiagnosticCalibration();
    diagState.stage = 'results';
    toggleMastered('diag', true);
  }
  saveDiagDraftState();
  render();
}

export function skipAdvancedDiag() {
  if (!diagState) return;
  applyDiagnosticCalibration();
  diagState.stage = 'results';
  toggleMastered('diag', true);
  saveDiagDraftState();
  render();
}
