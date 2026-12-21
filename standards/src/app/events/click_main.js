import { registerRouteBundleLoadedHook } from '../core/app_bus.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import {
  handleBackupDownloadClick,
  handleBugModalCloseClick,
  handleBugReportSaveClick,
  handleBugReportsExportClick,
  handleEchelonCycleAndProJumpClick,
  handleHeatmapAndSkillOpenClick,
  handleLessonMicroStepControlClick,
  handleLockedNoticeAndHandoverClick,
  handlePreResetRestoreClick,
  handleSkillNextStepAndCardJumpClick,
  handleSkillTabAndNoteSelectClick,
  handleTapChipAndChunkRevealClick,
  handleTheoryChunkMoreClick,
  handleTheoryChunkPrevClick,
  handleTrackTierAndPartFilterClick,
} from './click_chunks.js';
import {
  handleCardsHubCardJumpClick,
  handleCardsHubDeckCycleClick,
  handleCardsHubFlipAndTurnBackClick,
  handleCardsHubPrevCardClick,
  handleCardsHubRateCardClick,
  handleHrEventCrudAndLevelClick,
  handleMockDrawerAndResetClick,
  handleMockTabAndTimerClick,
  handleStarFillDemoClick,
  handleStarScenarioSelectClick,
  handleTechInterviewCardDeckControlsClick,
  handleTechInterviewLessonRateClick,
  handleTechInterviewStageFiltersClick,
  handleUnitTestNavButtonsClick,
  handleUnitTestStartAndExplainClick,
} from './click_interview.js';
import {
  handleCodeCopyAndComboClick,
  handleEchelonModalSelectionClick,
  handleHubRescueAndOpenDeckClick,
  handleNavLinkClick,
  handleRailFocusAndPathModeClick,
  handleRailGotoTabClick,
  handleRailUnitLaunchClick,
  handleSettingsQuickTogglesClick,
  handleSrsExitForceNoteClick,
  handleSrsNoteChunkMoreClick,
  handleSrsNoteChunkPrevClick,
  handleSrsNoteReviewRatingClick,
  handleSrsNoteSelectClick,
  handleSrsRestartActionClick,
  handleSrsToggleFinishClick,
} from './click_nav_and_diag.js';
import {
  handleHrNoteCompletionAndChunkClick,
  handleHrPathNoteNavigationClick,
  handleLabCodeResetClick,
  handleLabScratchpadRunClick,
} from './click_practice.js';
import {
  handleEditorTokenInsertClick,
  handleModuleBossRunAndResetClick,
  handleSkillCardLoopToggleClick,
  handleSkillDeckRestartClick,
  handleSkillDeckSelectClick,
  handleSkillExamAndProblemSheetClick,
  handleSkillFinishCardsClick,
  handleSkillFinishNoteClick,
  handleSkillFlipCardClick,
  handleSkillNextCardClick,
  handleSkillNextDeckClick,
  handleSkillPracticeTaskSelectClick,
  handleSkillRateCardClick,
  handleSkillRunAndResetTaskClick,
  handleZenDrawerAndPracticeOpenClick,
} from './click_skill.js';
import {
  handleDirectUnitOpenClick,
  handleGateTrackSelectClick,
  handlePathChapterAndNodeClick,
  handlePathJumpBeaconClick,
  handlePracticeHintAndResetClick,
  handlePracticeMobileTabAndExplainClick,
  handlePracticeReviewRunAndNextClick,
  handlePracticeSearchToggleClick,
  handlePracticeStepSelectClick,
  handleTaskSrsRatingClick,
  handleTechInterviewTimerAndNudgeClick,
  handleTheoryAudioControlsClick,
} from './click_srs_and_misc.js';

const CLICK_HANDLERS = [
  handleNavLinkClick,
  handleSrsRestartActionClick,
  handleCodeCopyAndComboClick,
  handleSrsToggleFinishClick,
  handleSrsNoteSelectClick,
  handleSrsExitForceNoteClick,
  handleSrsNoteChunkMoreClick,
  handleSrsNoteChunkPrevClick,
  handleSrsNoteReviewRatingClick,
  handleHubRescueAndOpenDeckClick,
  handleSettingsQuickTogglesClick,
  handleEchelonModalSelectionClick,
  handleRailGotoTabClick,
  handleRailUnitLaunchClick,
  handleRailFocusAndPathModeClick,
  handleEchelonCycleAndProJumpClick,
  handleBugModalCloseClick,
  handleBugReportSaveClick,
  handleBugReportsExportClick,
  handleTheoryChunkMoreClick,
  handleTheoryChunkPrevClick,
  handleTapChipAndChunkRevealClick,
  handleTrackTierAndPartFilterClick,
  handleLockedNoticeAndHandoverClick,
  handleBackupDownloadClick,
  handlePreResetRestoreClick,
  handleLessonMicroStepControlClick,
  handleHeatmapAndSkillOpenClick,
  handleSkillTabAndNoteSelectClick,
  handleSkillNextStepAndCardJumpClick,
  handleSkillFinishNoteClick,
  handleSkillDeckSelectClick,
  handleSkillNextCardClick,
  handleSkillFlipCardClick,
  handleSkillCardLoopToggleClick,
  handleSkillDeckRestartClick,
  handleSkillFinishCardsClick,
  handleSkillRateCardClick,
  handleSkillPracticeTaskSelectClick,
  handleSkillRunAndResetTaskClick,
  handleZenDrawerAndPracticeOpenClick,
  handleSkillExamAndProblemSheetClick,
  handleSkillNextDeckClick,
  handleModuleBossRunAndResetClick,
  handleEditorTokenInsertClick,
  handleLabScratchpadRunClick,
  handleLabCodeResetClick,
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
  handleUnitTestStartAndExplainClick,
  handleUnitTestNavButtonsClick,
  handleCardsHubCardJumpClick,
  handleCardsHubPrevCardClick,
  handleCardsHubFlipAndTurnBackClick,
  handleCardsHubRateCardClick,
  handleCardsHubDeckCycleClick,
  handlePracticeHintAndResetClick,
  handlePracticeSearchToggleClick,
  handlePracticeStepSelectClick,
  handlePracticeMobileTabAndExplainClick,
  handleGateTrackSelectClick,
  handleDirectUnitOpenClick,
  handlePathChapterAndNodeClick,
  handlePathJumpBeaconClick,
  handleTheoryAudioControlsClick,
  handleTechInterviewTimerAndNudgeClick,
  handleTaskSrsRatingClick,
  handlePracticeReviewRunAndNextClick,
];

/** @type {Array<(e: MouseEvent) => boolean | Promise<boolean>> | null} */
let _lazyInterviewHandlers = null;
/** @type {Promise<Array<(e: MouseEvent) => boolean | Promise<boolean>>> | null} */
let _lazyInterviewHandlersPromise = null;

export function preloadLazyInterviewClickHandlersSync(handlers) {
  if (Array.isArray(handlers)) _lazyInterviewHandlers = handlers;
}

function ensureLazyInterviewClickHandlers() {
  if (_lazyInterviewHandlers) return Promise.resolve(_lazyInterviewHandlers);
  if (_lazyInterviewHandlersPromise) return _lazyInterviewHandlersPromise;
  _lazyInterviewHandlersPromise = import('./lazy_interview_events.js')
    .then((mod) => {
      _lazyInterviewHandlers = mod.INTERVIEW_LAZY_CLICK_HANDLERS || [];
      return _lazyInterviewHandlers;
    })
    .catch((err) => {
      logRuntimeWarning('events/click_main:lazyInterview', err);
      return [];
    })
    .finally(() => {
      _lazyInterviewHandlersPromise = null;
    });
  return _lazyInterviewHandlersPromise;
}

registerRouteBundleLoadedHook((bundleId) => {
  if (bundleId === 'interview') return ensureLazyInterviewClickHandlers();
  return undefined;
});

export function bindMainDelegatedClickDispatcher() {
  document.addEventListener('click', async function (e) {
    if (!e || !e.target) return;
    for (let i = 0; i < CLICK_HANDLERS.length; i++) {
      if (await CLICK_HANDLERS[i](e)) return;
    }
    if (_lazyInterviewHandlers) {
      for (let i = 0; i < _lazyInterviewHandlers.length; i++) {
        if (await _lazyInterviewHandlers[i](e)) return;
      }
    }
  });
}
