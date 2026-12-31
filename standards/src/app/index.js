/**
 * Главная точка входа SPA Python Backend Academy (ES Modules + esbuild).
 */

import {
  bindCrossTabIdeStorageSync,
  bindCrossTabProgressSync,
  hydrateAndMergeAllProgressSources,
} from './core/persistence.js';
import { installGlobalErrorHandlers } from './core/safe_runtime.js';
import { hydrateStoreFromStorage } from './core/store.js';
import { bindSaveStateLifecycleFlush, bindWindowProgressSyncTriggers } from './core/sync.js';
import { applyInitialThemeAndHotkeys, bindDesktopProgressResetButton } from './core/theme.js';
import { initStaticUnitEchelonMeta, registerHrMasteryTrack } from './domain/echelons.js';
import { migrateReadNotesToNoteSrs } from './domain/note_srs.js';
import { hydrateCardsHubStateFromStore } from './domain/srs.js';
import { bindTechInterviewBeadsResize, initAuthStatusDefaults } from './domain/tech_interview_lessons.js';
import { initTechInterviewState } from './domain/tech_interview_srs.js';
import { registerExtraLessonsData } from './domain/tracks.js';
import {
  bindCoreClickAndThemeControls,
  bindLanguageToggleClicks,
  bindZenSurrenderClickHandler,
  initDynamicEchelonLabels,
  initGesturesAndServiceWorker,
  initSessionRevisionAndStreak,
  initSnippetOutputsSession,
} from './events/boot.js';
import { bindMainDelegatedClickDispatcher } from './events/click_main.js';
import {
  appendExtendedDiagnosticQuestions,
  bindDashboardAccordionAndModals,
  bindModalBackdropCloseHandlers,
  initDashboardTrackFilterDefault,
} from './events/click_modals.js';
import { bindGlobalKeyboardAndInputEvents } from './events/keyboard_and_input.js';
import { installPublicBridge } from './public_bridge.js';
import { mountAmbientChromeAndSidebarShell } from './ui/navigation_chrome.js';

globalThis.__ACADEMY_APP_BOOTED__ = true;
installGlobalErrorHandlers();
hydrateStoreFromStorage();
hydrateAndMergeAllProgressSources();
migrateReadNotesToNoteSrs();
initTechInterviewState();
installPublicBridge();
bindLanguageToggleClicks();
applyInitialThemeAndHotkeys();
bindCoreClickAndThemeControls();
bindDesktopProgressResetButton();
registerExtraLessonsData();
hydrateCardsHubStateFromStore();
initSessionRevisionAndStreak();
bindSaveStateLifecycleFlush();
bindCrossTabProgressSync();
bindCrossTabIdeStorageSync();
bindWindowProgressSyncTriggers();
registerHrMasteryTrack();
initStaticUnitEchelonMeta();
initDynamicEchelonLabels();
initSnippetOutputsSession();
bindZenSurrenderClickHandler();
initAuthStatusDefaults();
bindTechInterviewBeadsResize();
appendExtendedDiagnosticQuestions();
initDashboardTrackFilterDefault();
bindDashboardAccordionAndModals();
bindGlobalKeyboardAndInputEvents();
mountAmbientChromeAndSidebarShell();
bindMainDelegatedClickDispatcher();
initGesturesAndServiceWorker();
bindModalBackdropCloseHandlers();
