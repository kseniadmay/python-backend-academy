/**
 * Синхронная предрегистрация ленивых модулей для автономного --standalone IIFE и Node VM-тестов.
 * Не включается в тонкий App Shell (index.js).
 */
import { preloadLazyRouteClickHandlersSync } from './events/click_main.js';
import {
  patchPySkillCardInPlace,
  patchPySkillTheoryStepInPlace,
  patchSrsActiveCardInPlace,
} from './events/in_place_patches.js';
import { INTERVIEW_LAZY_CLICK_HANDLERS } from './events/lazy_interview_events.js';
import { LEARNING_LAZY_CLICK_HANDLERS } from './events/lazy_learning_events.js';
import { SECONDARY_LAZY_CLICK_HANDLERS } from './events/lazy_secondary_events.js';
import { SRS_LAZY_CLICK_HANDLERS } from './events/lazy_srs_events.js';
import { registerPublicBridgeExtras } from './public_bridge.js';
import { buildFcProgressHeaderHTML } from './ui/beads_and_srs_ui.js';
import { buildActiveRescueScaffoldHTML } from './ui/card_answer_format.js';
import {
  decorateCodeBlocksWithRunBtn,
  extractConsoleOutputs,
  getStepChunks,
  normalizeCodeSnippets,
  renderConsoleOutputHtml,
  splitLongCodeSnippets,
  splitLongParagraphs,
  splitStepHtmlIntoChunks,
} from './ui/chunking.js';
import { highlightPythonTokens, highlightSyntax } from './ui/code_format.js';
import {
  checkHorizonBeacon,
  closeSilkSheet,
  handleSilkActionClick,
  openChapterSheet,
  openSilkSheet,
} from './ui/silk_sheet.js';
import * as interviewSuite from './views/lazy_interview_suite.js';
import * as learningSuite from './views/lazy_learning_views.js';
import { preloadLazyModalsSync } from './views/lazy_modals.js';
import * as modalsSuite from './views/lazy_modals_suite.js';
import * as secondarySuite from './views/lazy_secondary_views.js';
import * as srsSuite from './views/lazy_srs_views.js';
import { preloadLazyViewBundlesSync } from './views/lazy_views.js';
import { viewNotesSrsHub } from './views/notes_srs_hub.js';

preloadLazyViewBundlesSync({
  interview: interviewSuite,
  secondary: secondarySuite,
  learning: learningSuite,
  srs: srsSuite,
});
preloadLazyModalsSync(modalsSuite);
preloadLazyRouteClickHandlersSync({
  interview: INTERVIEW_LAZY_CLICK_HANDLERS,
  learning: LEARNING_LAZY_CLICK_HANDLERS,
  srs: SRS_LAZY_CLICK_HANDLERS,
  secondary: SECONDARY_LAZY_CLICK_HANDLERS,
});
registerPublicBridgeExtras({
  viewNotesSrsHub,
  openSilkSheet,
  openChapterSheet,
  closeSilkSheet,
  handleSilkActionClick,
  checkHorizonBeacon,
  patchPySkillTheoryStepInPlace,
  patchPySkillCardInPlace,
  patchSrsActiveCardInPlace,
  buildFcProgressHeaderHTML,
  buildActiveRescueScaffoldHTML,
  highlightPythonTokens,
  highlightSyntax,
  normalizeCodeSnippets,
  extractConsoleOutputs,
  renderConsoleOutputHtml,
  splitLongParagraphs,
  splitLongCodeSnippets,
  decorateCodeBlocksWithRunBtn,
  splitStepHtmlIntoChunks,
  getStepChunks,
});
