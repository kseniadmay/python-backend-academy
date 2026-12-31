import { handleTapChipAndChunkRevealClick } from './click_backup_and_filters.js';
import {
  handleCardsHubCardJumpClick,
  handleCardsHubDeckCycleClick,
  handleCardsHubFlipAndTurnBackClick,
  handleCardsHubPrevCardClick,
  handleCardsHubRateCardClick,
} from './click_cards_hub.js';
import {
  handleCodeCopyAndComboClick,
  handleSrsRestartActionClick,
  handleSrsToggleFinishClick,
} from './click_nav_and_diag.js';
import { handleTheoryAudioControlsClick } from './click_path_and_audio.js';
import { handleDirectUnitOpenClick } from './click_srs_and_misc.js';
import {
  handleHubRescueAndOpenDeckClick,
  handleSrsExitForceNoteClick,
  handleSrsNoteChunkMoreClick,
  handleSrsNoteChunkPrevClick,
  handleSrsNoteReviewRatingClick,
  handleSrsNoteSelectClick,
} from './click_srs_notes.js';

export const SRS_LAZY_CLICK_HANDLERS = [
  handleSrsRestartActionClick,
  handleCodeCopyAndComboClick,
  handleSrsToggleFinishClick,
  handleSrsNoteSelectClick,
  handleSrsExitForceNoteClick,
  handleSrsNoteChunkMoreClick,
  handleSrsNoteChunkPrevClick,
  handleSrsNoteReviewRatingClick,
  handleHubRescueAndOpenDeckClick,
  handleTapChipAndChunkRevealClick,
  handleCardsHubCardJumpClick,
  handleCardsHubPrevCardClick,
  handleCardsHubFlipAndTurnBackClick,
  handleCardsHubRateCardClick,
  handleCardsHubDeckCycleClick,
  handleDirectUnitOpenClick,
  handleTheoryAudioControlsClick,
];
