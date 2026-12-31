import { playSound } from '../core/audio.js';
import { saveState } from '../core/persistence.js';
import { copySnippetCode } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { confirmDiagAnswer, prevDiagQuestion } from '../domain/diagnostic.js';
import { collectDueCardsQueue, saveCardsHubPosState, syncStage1LessonsToSrs } from '../domain/srs.js';
import { resetInterviewToPathRoot } from '../domain/tech_interview_sync.js';
import { ALL_DECKS_COMBINED } from '../domain/tracks.js';
import { closeMobileDrawer } from '../ui/navigation_chrome.js';
import { openSettingsModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';
/** @param {any} e */
export function handleNavLinkClick(e) {
  // Навигация по боковой панели сайдбара (десктоп .navlink)

  const navLinkEl = e.target.closest('.navlink, .drawer-nav-link, .nav-sub-item');
  if (navLinkEl) {
    const targetRoute = navLinkEl.getAttribute('data-route') || navLinkEl.getAttribute('href')?.replace(/^#/, '');

    if (targetRoute) {
      if (targetRoute === '/cards') {
        if (cardsHubState) {
          cardsHubState.hubTab = 'cards';

          cardsHubState.flipped = false;

          // Если очередь была помечена завершенной, проверяем наличие свежих карточек
          if (cardsHubState.completed) {
            const freshDue = collectDueCardsQueue();

            if (freshDue.length > 0) {
              cardsHubState.completed = false;

              cardsHubState.duePos = 0;

              cardsHubState.reviewedDueIndices = {};

              cardsHubState.reviewedCardIndices = {};

              cardsHubState.sprintFinished = false;

              cardsHubState.dueQueue = freshDue;
            } else {
              cardsHubState.dueQueue = [];
            }
          }

          saveCardsHubPosState();
        }
      } else if (targetRoute === '/srs') {
        if (cardsHubState) {
          cardsHubState.forcedNoteId = null;
          cardsHubState.forcedCardKey = null;
        }
      } else if (targetRoute === '/notes-review') {
        if (cardsHubState) {
          cardsHubState.hubTab = 'notes';
          cardsHubState.forcedNoteId = null;
          cardsHubState.forcedCardKey = null;

          saveCardsHubPosState();
        }
      } else if (
        targetRoute === '/mock' ||
        targetRoute === '/mock/hr' ||
        targetRoute === '/mock/tech' ||
        navLinkEl.hasAttribute('data-screening-mode')
      ) {
        const explicitMode =
          navLinkEl.getAttribute('data-screening-mode') ||
          (targetRoute === '/mock/tech' ? 'tech' : targetRoute === '/mock/hr' ? 'hr' : null);
        resetInterviewToPathRoot(explicitMode);
      }

      try {
        playSound('tick');
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      try {
        closeMobileDrawer(true);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }

      const targetHash = '#' + targetRoute;

      if (location.hash !== targetHash) {
        location.hash = targetHash;

        render();
      } else {
        render();
      }

      e.preventDefault();

      return true;
    }
  }
  return false;
}

/** @param {any} e */
export function handleSrsRestartActionClick(e) {
  // Кнопка повторного запуска тренировки карточек

  const srsRestartBtn = e.target.closest('[data-action="restart-cards-practice"]');
  if (srsRestartBtn) {
    if (cardsHubState) {
      cardsHubState.completed = false;

      cardsHubState.duePos = 0;

      cardsHubState.reviewedDueIndices = {};

      cardsHubState.reviewedCardIndices = {};

      cardsHubState.sprintFinished = false;

      cardsHubState.sprintStep = 0;

      cardsHubState.flipped = false;

      let freshQueue = collectDueCardsQueue();

      if (freshQueue.length === 0) {
        // Если суточная очередь уже закрыта, собираем карточки, повторённые сегодня (для дополнительной тренировки)

        const todayKey = dateIsoKey();

        syncStage1LessonsToSrs();
        const srsMap = state.cardSrs || {};

        const ratings = state.cardRatings || {};

        /** @type {any[]} */
        const repeatTodayQueue = [];

        Object.keys(srsMap).forEach((k) => {
          const item = srsMap[k];

          if (item && item.lastReview === todayKey) {
            const parts = k.split(':');

            const did = parts[0];

            const cIdx = parseInt(parts[1], 10);

            if (ALL_DECKS_COMBINED[did] && ALL_DECKS_COMBINED[did].cards && ALL_DECKS_COMBINED[did].cards[cIdx]) {
              repeatTodayQueue.push({
                deckId: did,
                cardIdx: cIdx,
                dueDate: item.dueDate,
                rating: Number(ratings[k]) || 0,
              });
            }
          }
        });

        freshQueue = repeatTodayQueue;
      }

      cardsHubState.dueQueue = freshQueue;

      saveCardsHubPosState();
    }

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    render();

    return true;
  }

  // Клик по кнопке внутри бейджа в сайдбаре (.dominant-btn)
  const heroLaser = e.target.closest('.card-laser .dominant-btn, #sidebar-hero-action-container .dominant-btn');
  if (heroLaser) {
    const href = heroLaser.getAttribute('href');
    if (href && href.startsWith('#')) {
      if (location.hash === href) {
        e.preventDefault();
        render();
        return true;
      }
    }
  }

  // Клик по Single Dominant CTA фокус-карточки (.cocoon-focus-cta)
  const focusDominantCta = e.target.closest('.cocoon-focus-cta');
  if (focusDominantCta) {
    const href = focusDominantCta.getAttribute('href');
    if (href && href.startsWith('#')) {
      if (location.hash === href) {
        e.preventDefault();
        render();
        return true;
      }
    }
  }
  return false;
}

/** @param {any} e */
export function handleCodeCopyAndComboClick(e) {
  const copyBtn = e.target.closest('[data-copy-code]');
  if (copyBtn) {
    e.preventDefault();
    e.stopPropagation();
    copySnippetCode(copyBtn);
    return true;
  }

  // Комбо-Spotlight для длинных блоков кода: локальное переключение без перерисовки экрана
  const comboOpenBtn = e.target.closest('[data-code-combo-open]');
  if (comboOpenBtn) {
    e.preventDefault();
    e.stopPropagation();
    const wrap = comboOpenBtn.closest('.code-combo-wrap');
    if (wrap) {
      const coreP = wrap.querySelector('.code-combo-panel--core');
      const spotP = wrap.querySelector('.code-combo-panel--spot');
      if (coreP) coreP.classList.add('is-hidden');
      if (spotP) spotP.classList.remove('is-hidden');
    }
    return true;
  }

  const comboCloseBtn = e.target.closest('[data-code-combo-close]');
  if (comboCloseBtn) {
    e.preventDefault();
    e.stopPropagation();
    const wrap = comboCloseBtn.closest('.code-combo-wrap');
    if (wrap) {
      const coreP = wrap.querySelector('.code-combo-panel--core');
      const spotP = wrap.querySelector('.code-combo-panel--spot');
      if (spotP) spotP.classList.add('is-hidden');
      if (coreP) coreP.classList.remove('is-hidden');
    }
    return true;
  }

  const spotStepBtn = e.target.closest('[data-spot-step]');
  const spotNavBtn = e.target.closest('[data-spot-nav]');
  if (spotStepBtn || spotNavBtn) {
    e.preventDefault();
    e.stopPropagation();
    const wrap = (spotStepBtn || spotNavBtn).closest('.code-combo-wrap');
    if (wrap) {
      const pills = Array.from(wrap.querySelectorAll('.code-combo-panel--spot [data-spot-step]'));
      let targetKey = spotStepBtn ? spotStepBtn.getAttribute('data-spot-step') : null;
      if (spotNavBtn && pills.length > 0) {
        const curKey = wrap.getAttribute('data-spot-active') || '0';
        const curIdx = Math.max(
          0,
          pills.findIndex((p) => p.getAttribute('data-spot-step') === curKey)
        );
        const delta = parseInt(spotNavBtn.getAttribute('data-spot-nav') || '1', 10) || 1;
        const nextIdx = (curIdx + delta + pills.length) % pills.length;
        targetKey = pills[nextIdx].getAttribute('data-spot-step');
      }
      if (targetKey !== null) {
        wrap.setAttribute('data-spot-active', targetKey);
        let activeNote = '';
        pills.forEach((p) => {
          const isAct = p.getAttribute('data-spot-step') === targetKey;
          p.classList.toggle('is-active', isAct);
          if (isAct) activeNote = p.getAttribute('data-spot-note') || '';
        });
        const isAll = targetKey === 'all';
        wrap.querySelectorAll('.code-combo-panel--spot .code-line').forEach((/** @type {any} */ ln) => {
          if (isAll) {
            ln.classList.remove('is-dim', 'is-focus');
          } else {
            const match = ln.getAttribute('data-spot-g') === targetKey;
            ln.classList.toggle('is-focus', match);
            ln.classList.toggle('is-dim', !match);
          }
        });
        const noteEl = wrap.querySelector('[data-spot-note-text]');
        if (noteEl && activeNote) noteEl.textContent = activeNote;
      }
    }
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

  const srsToggleIntensiveBtn = e.target.closest('[data-action="toggle-srs-intensive-mode"]');
  if (srsToggleIntensiveBtn) {
    ensureExtendedState();
    state.srsIntensiveMode = !state.srsIntensiveMode;
    saveState(state);
    if (document.getElementById('settings-modal')) {
      openSettingsModal();
    }
    render();
    return true;
  }
  return false;
}

/** @param {any} e */
export function handleSrsToggleFinishClick(e) {
  const srsToggleFinishBtn = e.target.closest('[data-action="toggle-srs-finish-mode"]');
  if (srsToggleFinishBtn) {
    ensureExtendedState();

    state.srsSprintFinishMode = (state.srsSprintFinishMode || 'zen') === 'zen' ? 'triumph' : 'zen';

    saveState(state);

    if (document.getElementById('settings-modal')) {
      openSettingsModal();
    }

    render();

    return true;
  }

  const srsSkipZenBtn = e.target.closest('[data-action="skip-srs-zen-pause"]');
  if (srsSkipZenBtn) {
    cardsHubState.sprintPhase = 'triumph';

    render();

    return true;
  }

  const srsNextSprintBtn = e.target.closest('[data-action="start-next-srs-sprint"]');
  if (srsNextSprintBtn) {
    cardsHubState.sprintFinished = false;

    cardsHubState.sprintPhase = null;

    cardsHubState.sprintStep = 0;

    cardsHubState.sprintStartPos = cardsHubState.duePos || 0;

    saveCardsHubPosState();

    render();

    return true;
  }

  const srsSwitchTabBtn = e.target.closest('[data-srs-switch-tab]');
  if (srsSwitchTabBtn) {
    const targetTab = srsSwitchTabBtn.getAttribute('data-srs-switch-tab') === 'notes' ? 'notes' : 'cards';

    cardsHubState.hubTab = targetTab;

    cardsHubState.rescueCardKey = null;

    if (targetTab === 'notes') {
      cardsHubState.notePos = 0;

      cardsHubState.noteStepIdx = 0;

      cardsHubState.noteChunkIdx = 0;

      cardsHubState.noteCompleted = false;

      cardsHubState.noteFullMode = false;

      cardsHubState._autoFocusedNoteId = null;
    }

    saveCardsHubPosState();

    try {
      playSound('tick');
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    const targetHash = targetTab === 'notes' ? '#/notes-review' : '#/cards';
    if (location.hash === targetHash) {
      render();
    } else {
      location.hash = targetHash;
    }

    return true;
  }
  return false;
}

export {
  handleEchelonModalSelectionClick,
  handleRailFocusAndPathModeClick,
  handleRailGotoTabClick,
  handleRailUnitLaunchClick,
  handleSettingsQuickTogglesClick,
} from './click_rail_and_path.js';
export {
  handleHubRescueAndOpenDeckClick,
  handleSrsExitForceNoteClick,
  handleSrsNoteChunkMoreClick,
  handleSrsNoteChunkPrevClick,
  handleSrsNoteReviewRatingClick,
  handleSrsNoteSelectClick,
} from './click_srs_notes.js';
