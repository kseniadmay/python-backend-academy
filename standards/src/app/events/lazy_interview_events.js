import {
  handleHrCardsNavigationClick,
  handleHrInlineEventEditorClick,
  handleHrNoteStepSwitchClick,
  handleHrTaskControlsClick,
} from './click_hr_interview.js';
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
