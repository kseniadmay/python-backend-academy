/**
 * Единый публичный мост для внешнего окружения, тестов и скриптов (<= 15 window.*).
 * Слой верхнего уровня (рядом с index.js): легально агрегирует экспорты всех слоёв.
 */

import { SRS_QUEUE_RESET_EPOCH_TS } from './core/constants.js';
import { IDE_TASKS_BY_ID } from './core/py_runtime.js';
import { runtimeCache, uiSession } from './core/runtime_cache.js';
import { mergeProgressStates } from './core/state_merge.js';
import { sanitizeAcademyState } from './core/state_sanitize.js';
import { cardsHubState, set_state, state } from './core/store.js';
import { dateIsoKey } from './core/time_and_streak.js';
import {
  ECHELONS_BY_ID,
  getEchelonDisplayNum,
  getEchelonProgress,
  getEchelonUnits,
  getEchelonUnitsAndChapters,
  getOrderedEchelonIds,
  getOrderedEchelons,
  resolveEchelonId,
} from './domain/echelons.js';
import {
  _resolveCardObjectByKey,
  boostNoteCardsIntoSrsQueue,
  selectBestNoteStepForCard,
} from './domain/note_resolvers.js';
import { applyNoteReview, buildNoteRemediationContext, findOwnerNoteForDeckId } from './domain/note_srs.js';
import {
  healNoteSrsFromTaskSuccess,
  resolveSrsNoteSessionContext,
  syncNoteSrsFromCardRating,
  syncNoteSrsFromTaskFailure,
} from './domain/note_srs_sync.js';
import {
  collectDueCardsQueue,
  getEffectiveSrsQueueResetAt,
  getSpacedRepetitionStats,
  resetSrsQueueKeepHistory,
} from './domain/srs.js';
import {
  ensureAllChunksLoaded,
  ensureAllTracksLoaded,
  ensureChunkLoaded,
  ensureChunksLoaded,
  ensureTrackLoaded,
  ensureTracksLoaded,
  isChunkLoaded,
  isTrackLoaded,
} from './domain/track_loader.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  getTrackForUnit,
  PY_SKILLS_BY_ID,
  skillHasIdeTasks,
} from './domain/tracks.js';
import {
  patchPySkillCardInPlace,
  patchPySkillTheoryStepInPlace,
  patchSrsActiveCardInPlace,
} from './events/in_place_patches.js';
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
import { closeQuickSearchModal, openQuickSearchModal, openSettingsModal } from './views/lazy_modals.js';
import {
  renderLazyPathSerpentine as viewPathSerpentine,
  renderLazyProPath as viewProPath,
  renderLazyPythonSkill as viewPythonSkill,
} from './views/lazy_views.js';
import { viewNotesSrsHub } from './views/notes_srs_hub.js';
import { render } from './views/router.js';
export function installPublicBridge() {
  if (!globalThis.window) return;
  Object.assign(window, {
    SRS_QUEUE_RESET_EPOCH_TS,
    ECHELONS_BY_ID,
    ALL_UNITS_COMBINED,
    ALL_NOTES_COMBINED,
    ALL_DECKS_COMBINED,
    IDE_TASKS_BY_ID,
    PY_SKILLS_BY_ID,
    cardsHubState,
    uiSession,
    dateIsoKey,
    sanitizeAcademyState,
    mergeProgressStates,
    skillHasIdeTasks,
    getEchelonUnits,
    getEchelonUnitsAndChapters,
    getEchelonProgress,
    getOrderedEchelonIds,
    getOrderedEchelons,
    getTrackForUnit,
    getEchelonDisplayNum,
    resolveEchelonId,
    collectDueCardsQueue,
    getSpacedRepetitionStats,
    getEffectiveSrsQueueResetAt,
    resetSrsQueueKeepHistory,
    applyNoteReview,
    buildNoteRemediationContext,
    findOwnerNoteForDeckId,
    boostNoteCardsIntoSrsQueue,
    _resolveCardObjectByKey,
    buildActiveRescueScaffoldHTML,
    selectBestNoteStepForCard,
    syncNoteSrsFromCardRating,
    syncNoteSrsFromTaskFailure,
    healNoteSrsFromTaskSuccess,
    resolveSrsNoteSessionContext,
    viewNotesSrsHub,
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
    buildFcProgressHeaderHTML,
    viewPathSerpentine,
    viewProPath,
    viewPythonSkill,
    openSettingsModal,
    openQuickSearchModal,
    closeQuickSearchModal,
    ensureTrackLoaded,
    ensureTracksLoaded,
    ensureAllTracksLoaded,
    isTrackLoaded,
    ensureChunkLoaded,
    ensureChunksLoaded,
    ensureAllChunksLoaded,
    isChunkLoaded,
    render,
    renderApp: render,
    patchPySkillTheoryStepInPlace,
    patchPySkillCardInPlace,
    patchSrsActiveCardInPlace,
    openSilkSheet,
    openChapterSheet,
    closeSilkSheet,
    handleSilkActionClick,
    checkHorizonBeacon,
  });

  Object.defineProperties(window, {
    state: {
      configurable: true,
      get: () => state,
      set: (v) => set_state(v),
    },
    __desktopSidebarNeedsSync: {
      configurable: true,
      get: () => runtimeCache.desktopSidebarNeedsSync,
      set: (v) => {
        runtimeCache.desktopSidebarNeedsSync = v;
      },
    },
    __dueCardsQueueMemo: {
      configurable: true,
      get: () => runtimeCache.dueCardsQueueMemo,
      set: (v) => {
        runtimeCache.dueCardsQueueMemo = v;
      },
    },
    __srsStatsMemo: {
      configurable: true,
      get: () => runtimeCache.srsStatsMemo,
      set: (v) => {
        runtimeCache.srsStatsMemo = v;
      },
    },
    __cardOwnerNoteCache: {
      configurable: true,
      get: () => runtimeCache.cardOwnerNoteCache,
      set: (v) => {
        runtimeCache.cardOwnerNoteCache = v;
      },
    },
  });
}
