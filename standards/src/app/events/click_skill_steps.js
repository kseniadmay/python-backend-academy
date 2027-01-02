import { playSound } from '../core/audio.js';
import { saveIdeDraft, saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { lessonMicroState, pySkillViewState, sessionViewState, state } from '../core/store.js';
import { ensurePySkillState, saveLessonDraftState, saveReadingPosition } from '../domain/lesson_engine.js';
import { getTrackForSkill } from '../domain/tracks.js';
import { awardXp } from '../domain/tracks_gamification.js';
import { showTactileToast } from '../ui/effects.js';
import { closeSilkSheet } from '../ui/silk_sheet.js';
import { render } from '../views/router.js';
import { patchPySkillTheoryStepInPlace } from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleLessonMicroStepControlClick(e) {
  // Lesson micro-steps

  const lj = e.target.closest('[data-lstep-jump]');
  if (lj) {
    const nextIdx = parseInt(lj.getAttribute('data-lstep-jump') || '', 10);

    ensureExtendedState();

    if (!state.completedLessonSteps) state.completedLessonSteps = {};

    const curLid =
      lessonMicroState.lessonId || (sessionViewState.lesson ? sessionViewState.lesson.lessonId : 'unknown');

    const stepKey = `${curLid}:${nextIdx}`;

    if (nextIdx > lessonMicroState.stepIdx && !state.completedLessonSteps[stepKey]) {
      state.completedLessonSteps[stepKey] = true;

      awardXp(10);
    }

    lessonMicroState.stepIdx = nextIdx;

    lessonMicroState.chunkIdx = 0;

    saveLessonDraftState();

    render();

    return true;
  }

  if (e.target.closest('[data-lstep-toggle-full]')) {
    lessonMicroState.fullMode = !lessonMicroState.fullMode;

    saveLessonDraftState();

    render();

    return true;
  }

  // Mastery Matrix & Skill actions (Python, Web, Backend, Algorithms, Databases, Architecture, Infrastructure)

  const drt = e.target.closest('.dash-result-tile');
  if (drt) {
    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleHeatmapAndSkillOpenClick(e) {
  const hc = e.target.closest('[data-heat-day]');
  if (hc) {
    const hDay = hc.getAttribute('data-heat-day');

    const hXp = parseInt(hc.getAttribute('data-heat-xp') || '', 10) || 0;

    const isToday = hc.getAttribute('data-heat-today') === '1';

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    if (showTactileToast) {
      if (isToday) {
        if (hXp >= (state.dailyGoal || 50)) {
          showTactileToast(`🎉 Сегодня: ${hXp} XP! Дневная цель выполнена на 100%!`);
        } else if (hXp > 0) {
          showTactileToast(`⚡ Сегодня: ${hXp} из ${state.dailyGoal || 50} XP. Ещё один спринт до цели!`);
        } else {
          showTactileToast(`🔥 Сегодня пока 0 XP. Нажми «Начать спринт», чтобы зажечь огонёк!`);
        }
      } else {
        if (hXp >= (state.dailyGoal || 50)) {
          showTactileToast(`✓ ${hDay}: ${hXp} XP · Цель дня закрыта!`);
        } else if (hXp > 0) {
          showTactileToast(`⚡ ${hDay}: ${hXp} XP активности.`);
        } else {
          showTactileToast(`❄️ ${hDay}: день отдыха.`);
        }
      }
    }

    return true;
  }

  const pos = e.target.closest('[data-py-open-skill]');
  if (pos) {
    closeSilkSheet();

    const sid = pos.getAttribute('data-py-open-skill') || '';

    const tr = getTrackForSkill(sid);

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    location.hash = '#' + tr.routePrefix + '/skill/' + sid;

    return true;
  }

  const pjn = e.target.closest('[data-py-jump-note]');
  if (pjn) {
    const parts = (pjn.getAttribute('data-py-jump-note') || '').split(':');

    const tr = getTrackForSkill(parts[0]);

    ensurePySkillState(parts[0]);

    pySkillViewState.tab = 'theory';

    pySkillViewState.kId = parts[1];

    pySkillViewState.stepIdx = 0;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    location.hash = '#' + tr.routePrefix + '/skill/' + parts[0];

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillTabAndNoteSelectClick(e) {
  const pt = e.target.closest('[data-py-tab]');
  if (pt) {
    const ed = document.getElementById('py-skill-editor');

    if (ed?.value) {
      pySkillViewState.codeDraft = ed.value;

      if (pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, ed.value);
    }

    pySkillViewState.sprintCelebration = null;

    pySkillViewState.tab = pt.getAttribute('data-py-tab') || 'theory';

    saveReadingPosition();

    render();

    return true;
  }

  const pse = e.target.closest('[data-py-select-exam]');
  if (pse) {
    const unitId = pse.getAttribute('data-py-select-exam');

    const tr = getTrackForSkill(pySkillViewState.sid || '1.1.1');

    location.hash = '#' + tr.routePrefix + '/unittest/' + unitId;

    return true;
  }

  const psk = e.target.closest('[data-py-select-k]');
  if (psk) {
    const nextKId = psk.getAttribute('data-py-select-k');
    const explicitStepAttr = psk.getAttribute('data-py-select-step');
    const parsedStepIdx = explicitStepAttr !== null ? parseInt(explicitStepAttr, 10) : 0;
    const sameNoteTheory = pySkillViewState.tab === 'theory' && pySkillViewState.kId === nextKId;

    pySkillViewState.tab = 'theory';

    pySkillViewState.kId = nextKId;

    pySkillViewState.stepIdx = !Number.isNaN(parsedStepIdx) && parsedStepIdx >= 0 ? parsedStepIdx : 0;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.stepCheckRevealed = false;

    pySkillViewState.stepCheckChosen = null;

    pySkillViewState.stepPhaseCheck = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    if (sameNoteTheory && patchPySkillTheoryStepInPlace()) return true;

    render();

    return true;
  }

  const pst = e.target.closest('[data-py-step]');
  if (pst) {
    pySkillViewState.stepIdx = parseInt(pst.getAttribute('data-py-step') || '', 10);

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.stepCheckRevealed = false;

    pySkillViewState.stepCheckChosen = null;

    pySkillViewState.stepPhaseCheck = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    if (patchPySkillTheoryStepInPlace()) return true;

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillNextStepAndCardJumpClick(e) {
  const pns = e.target.closest('[data-py-next-step]');
  if (pns) {
    const nextStepIdx = parseInt(pns.getAttribute('data-py-next-step') || '', 10);

    ensureExtendedState();

    if (!state.completedNoteSteps) state.completedNoteSteps = {};

    const activeK = pySkillViewState.kId || 'unknown';

    const prevStepIdx = Math.max(0, Number(pySkillViewState.stepIdx) || 0);

    const stepKey = `${activeK}:${prevStepIdx}`;

    if (!state.completedNoteSteps[stepKey]) {
      state.completedNoteSteps[stepKey] = true;

      awardXp(10);
    }

    pySkillViewState.stepIdx = nextStepIdx;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.sprintCelebration = null;

    saveState(state);

    saveReadingPosition();

    if (patchPySkillTheoryStepInPlace()) return true;

    render();
    return true;
  }

  const pjc = e.target.closest('[data-py-jump-card]');
  if (pjc) {
    const targetIdx = parseInt(pjc.getAttribute('data-py-jump-card') || '', 10);
    if (!Number.isNaN(targetIdx)) {
      pySkillViewState.sessionPos = targetIdx;
      pySkillViewState.cardIdx = targetIdx;
      pySkillViewState.cardFlipped = false;
      saveReadingPosition();
      render();
      return true;
    }
  }

  const pjs = e.target.closest('[data-py-jump-step]');
  if (pjs) {
    const targetIdx = parseInt(pjs.getAttribute('data-py-jump-step') || '', 10);

    if (!Number.isNaN(targetIdx)) {
      pySkillViewState.stepIdx = targetIdx;

      pySkillViewState.chunkIdx = 0;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      if (patchPySkillTheoryStepInPlace()) return true;

      render();
    }

    return true;
  }

  if (e.target.closest('[data-py-toggle-fullnote]')) {
    pySkillViewState.fullNoteMode = !pySkillViewState.fullNoteMode;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    render();

    return true;
  }
  return false;
}
