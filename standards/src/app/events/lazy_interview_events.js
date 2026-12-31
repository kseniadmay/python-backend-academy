import {
  handleHrCardsNavigationClick,
  handleHrInlineEventEditorClick,
  handleHrNoteStepSwitchClick,
  handleHrTaskControlsClick,
} from './click_hr_interview.js';
import {
  handleHrEventCrudAndLevelClick,
  handleTechInterviewCardDeckControlsClick,
  handleTechInterviewLessonRateClick,
  handleTechInterviewStageFiltersClick,
} from './click_interview.js';
import {
  handleMockDrawerAndResetClick,
  handleMockTabAndTimerClick,
  handleStarFillDemoClick,
  handleStarScenarioSelectClick,
} from './click_mock_and_ut.js';
import { handleCodeCopyAndComboClick } from './click_nav_and_diag.js';
import { handleTechInterviewTimerAndNudgeClick } from './click_path_and_audio.js';
import { handleHrNoteCompletionAndChunkClick, handleHrPathNoteNavigationClick } from './click_practice.js';
import { handleModuleBossRunAndResetClick } from './click_skill_ide.js';
import {
  handleTechInterviewChunkMoreClick,
  handleTechInterviewHintAndDueClick,
  handleTechInterviewIdeRunClick,
  handleTechInterviewLessonNavClick,
  handleTechInterviewSrsRateClick,
  handleTechInterviewSubviewClick,
  handleTechInterviewTaskPickerClick,
} from './click_tech_interview.js';

export const INTERVIEW_LAZY_CLICK_HANDLERS = [
  handleCodeCopyAndComboClick,
  handleModuleBossRunAndResetClick,
  handleHrPathNoteNavigationClick,
  handleHrNoteCompletionAndChunkClick,
  handleTechInterviewLessonRateClick,
  handleTechInterviewStageFiltersClick,
  handleTechInterviewCardDeckControlsClick,
  handleHrEventCrudAndLevelClick,
  handleMockTabAndTimerClick,
  handleMockDrawerAndResetClick,
  handleStarScenarioSelectClick,
  handleStarFillDemoClick,
  handleTechInterviewTimerAndNudgeClick,
  handleHrNoteStepSwitchClick,
  handleHrTaskControlsClick,
  handleHrInlineEventEditorClick,
  handleHrCardsNavigationClick,
  handleTechInterviewSubviewClick,
  handleTechInterviewTaskPickerClick,
  handleTechInterviewLessonNavClick,
  handleTechInterviewChunkMoreClick,
  handleTechInterviewIdeRunClick,
  handleTechInterviewHintAndDueClick,
  handleTechInterviewSrsRateClick,
];
