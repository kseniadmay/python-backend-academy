import {
  confirmDiagAnswer,
  goAdvancedDiag,
  nextDiagQuestion,
  prevDiagQuestion,
  restartDiag,
  selectDiagAnswer,
  skipAdvancedDiag,
  startDiag,
} from '../domain/diagnostic.js';
import { toggleMastered } from '../domain/echelons.js';
import {
  advanceLessonStage,
  answerLessonCheck,
  lessonHint,
  verifyCommandStage,
  verifyLessonStage,
} from '../domain/lesson_engine.js';
import { render } from '../views/router.js';
import { handleTapChipAndChunkRevealClick } from './click_backup_and_filters.js';
import {
  handleEchelonCycleAndProJumpClick,
  handleHeatmapAndSkillOpenClick,
  handleLessonMicroStepControlClick,
  handleTheoryChunkMoreClick,
  handleTheoryChunkPrevClick,
} from './click_chunks.js';
import { handleUnitTestNavButtonsClick, handleUnitTestStartAndExplainClick } from './click_mock_and_ut.js';
import { handleCodeCopyAndComboClick, handleSrsRestartActionClick } from './click_nav_and_diag.js';
import {
  handlePathChapterAndNodeClick,
  handlePathJumpBeaconClick,
  handlePracticeReviewRunAndNextClick,
  handleTaskSrsRatingClick,
} from './click_path_and_audio.js';
import { handleEchelonModalSelectionClick } from './click_rail_and_path.js';
import { handleEditorTokenInsertClick, handleZenDrawerAndPracticeOpenClick } from './click_skill_ide.js';
import {
  handleDirectUnitOpenClick,
  handleGateTrackSelectClick,
  handlePracticeHintAndResetClick,
  handlePracticeMobileTabAndExplainClick,
  handlePracticeSearchToggleClick,
  handlePracticeStepSelectClick,
} from './click_srs_and_misc.js';

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleDiagnosticAndLessonClicks(e) {
  if (e.target.closest('[data-diag-start]')) {
    startDiag();
    return true;
  }
  const da = e.target.closest('[data-diag-answer]');
  if (da) {
    selectDiagAnswer(parseInt(da.getAttribute('data-diag-answer') || '', 10));
    return true;
  }
  if (e.target.closest('[data-diag-next]')) {
    nextDiagQuestion();
    return true;
  }
  if (e.target.closest('[data-diag-confirm]')) {
    confirmDiagAnswer();
    return true;
  }
  if (e.target.closest('[data-diag-prev]')) {
    prevDiagQuestion();
    return true;
  }
  if (e.target.closest('[data-diag-goadv]')) {
    goAdvancedDiag();
    return true;
  }
  if (e.target.closest('[data-diag-skipadv]')) {
    skipAdvancedDiag();
    return true;
  }
  if (e.target.closest('[data-diag-restart]')) {
    restartDiag();
    return true;
  }
  const dm = e.target.closest('[data-diag-mark]');
  if (dm) {
    const dmVal = dm.getAttribute('data-diag-mark');
    if (dmVal) toggleMastered(dmVal, true);
    render();
    return true;
  }
  const ln = e.target.closest('[data-lesson-next]');
  if (ln) {
    const lnVal = ln.getAttribute('data-lesson-next');
    if (lnVal) advanceLessonStage(lnVal);
    return true;
  }
  const lc = e.target.closest('[data-lesson-check]');
  if (lc) {
    answerLessonCheck(parseInt(lc.getAttribute('data-lesson-check') || '', 10));
    return true;
  }
  const lh = e.target.closest('[data-lesson-hint]');
  if (lh) {
    const lhVal = lh.getAttribute('data-lesson-hint');
    if (lhVal) lessonHint(lhVal);
    return true;
  }
  const lv = e.target.closest('[data-lesson-verify]');
  if (lv) {
    const lvVal = lv.getAttribute('data-lesson-verify');
    if (lvVal) verifyLessonStage(lvVal);
    return true;
  }
  const lvc = e.target.closest('[data-lesson-verify-cmd]');
  if (lvc) {
    const lvcVal = lvc.getAttribute('data-lesson-verify-cmd');
    if (lvcVal) verifyCommandStage(lvcVal);
    return true;
  }
  return false;
}

export const SECONDARY_LAZY_CLICK_HANDLERS = [
  handleDiagnosticAndLessonClicks,
  handleSrsRestartActionClick,
  handleCodeCopyAndComboClick,
  handleEchelonModalSelectionClick,
  handleEchelonCycleAndProJumpClick,
  handleTheoryChunkMoreClick,
  handleTheoryChunkPrevClick,
  handleTapChipAndChunkRevealClick,
  handleLessonMicroStepControlClick,
  handleHeatmapAndSkillOpenClick,
  handleZenDrawerAndPracticeOpenClick,
  handleEditorTokenInsertClick,
  handleUnitTestStartAndExplainClick,
  handleUnitTestNavButtonsClick,
  handlePracticeHintAndResetClick,
  handlePracticeSearchToggleClick,
  handlePracticeStepSelectClick,
  handlePracticeMobileTabAndExplainClick,
  handleGateTrackSelectClick,
  handleDirectUnitOpenClick,
  handlePathChapterAndNodeClick,
  handlePathJumpBeaconClick,
  handleTaskSrsRatingClick,
  handlePracticeReviewRunAndNextClick,
];
