import { playSound, SoundFx } from '../core/audio.js';
import { renderTrustedHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { copySnippetCode } from '../core/py_runtime.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, isSettingsModalOpen, pySkillViewState, state } from '../core/store.js';
import { applyHotkeyHintsVisibility, toggleTheme } from '../core/theme.js';
import { dateIsoKey, getDayCutoffHour, setDayCutoffHour } from '../core/time_and_streak.js';
import { confirmDiagAnswer, prevDiagQuestion } from '../domain/diagnostic.js';
import { getEchelonMeta, resolveEchelonId } from '../domain/echelons.js';
import { saveReadingPosition } from '../domain/lesson_engine.js';
import { applyNoteReview } from '../domain/note_srs.js';
import {
  collectDueCardsQueue,
  collectDueNotesQueue,
  saveCardsHubPosState,
  syncStage1LessonsToSrs,
} from '../domain/srs.js';
import { resetInterviewToPathRoot } from '../domain/tech_interview_srs.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  awardXp,
  getSkillMP,
  getTrackForUnit,
  triggerSrsDegreeToast,
} from '../domain/tracks.js';
import { buildSrsNoteChunkBeadsHTML } from '../ui/beads_and_srs_ui.js';
import { decorateCodeBlocksWithRunBtn, getStepChunks } from '../ui/chunking.js';
import { _resolveCardObjectByKey } from '../ui/code_format.js';
import { showTactileToast, triggerSparksBurst } from '../ui/effects.js';
import { closeMobileDrawer } from '../ui/navigation.js';
import { selectBestNoteStepForCard } from '../ui/zen_ide.js';
import { render } from '../views/router.js';
import {
  advanceToNextSrsNote,
  closeSettingsModal,
  computeNoteThermodynamicDelta,
  openSettingsModal,
  resolveSrsNoteSessionContext,
  scrollSrsNoteToTop,
  updateCutoffInSettingsModal,
} from '../views/settings_and_search.js';
import { followNoteChunkScroll } from './in_place_patches.js';

export function handleClickGroup1(e) {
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

export function handleClickGroup2(e) {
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

export function handleClickGroup3(e) {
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
        wrap.querySelectorAll('.code-combo-panel--spot .code-line').forEach((ln) => {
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

export function handleClickGroup4(e) {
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

    if (location.hash.indexOf('#/cards') !== 0 && location.hash !== '#/notes-review') {
      location.hash = targetTab === 'notes' ? '#/cards?tab=notes' : '#/cards';
    }

    render();

    return true;
  }
  return false;
}

export function handleClickGroup5(e) {
  const srsGotoNoteBtn = e.target.closest('[data-srs-goto-note]');
  if (srsGotoNoteBtn) {
    cardsHubState.notePos = parseInt(srsGotoNoteBtn.getAttribute('data-srs-goto-note'), 10) || 0;

    cardsHubState.noteStepIdx = 0;

    cardsHubState.noteChunkIdx = 0;

    cardsHubState.noteCompleted = false;

    cardsHubState.noteFullMode = false;

    cardsHubState._autoFocusedNoteId = null;

    saveCardsHubPosState();

    render();

    return true;
  }

  const srsForceNoteBtn = e.target.closest('[data-srs-force-note]');
  if (srsForceNoteBtn) {
    const fnId = srsForceNoteBtn.getAttribute('data-srs-force-note');
    const fcKey = srsForceNoteBtn.getAttribute('data-srs-force-card') || '';

    if (fnId && ALL_NOTES_COMBINED[fnId]) {
      let targetStepIdx = 0;
      const targetNoteObj = ALL_NOTES_COMBINED[fnId];
      if (fcKey && targetNoteObj && Array.isArray(targetNoteObj.steps) && targetNoteObj.steps.length > 1) {
        const cardObj = _resolveCardObjectByKey(fcKey);
        if (cardObj) {
          const pick = selectBestNoteStepForCard(targetNoteObj.steps, cardObj, { noteId: fnId });
          if (pick && Number.isInteger(pick.stepIdx) && (pick.exact || pick.score > 0)) {
            targetStepIdx = pick.stepIdx;
          }
        }
      }

      // Если кликнули внутри урока темы (любого трека #/<track>/skill/...)
      if (location.hash && location.hash.includes('/skill/') && pySkillViewState !== undefined) {
        pySkillViewState.tab = 'theory';

        pySkillViewState.kId = fnId;

        pySkillViewState.stepIdx = targetStepIdx;

        pySkillViewState.chunkIdx = 0;

        pySkillViewState.sprintCelebration = null;

        saveReadingPosition();

        render();

        return true;
      }

      // Переход из глобального хаба интервального повторения (#/cards или #/notes-review)
      cardsHubState.hubTab = 'notes';

      cardsHubState.forcedNoteId = fnId;

      cardsHubState.forcedCardKey = fcKey || null;

      cardsHubState.noteFullMode = false;

      cardsHubState._autoFocusedNoteId = null;

      cardsHubState.noteStepIdx = targetStepIdx;

      cardsHubState.noteChunkIdx = 0;

      cardsHubState.noteCompleted = false;

      saveCardsHubPosState();

      if (location.hash !== '#/notes-review' && location.hash !== '#/cards?tab=notes') {
        location.hash = '#/notes-review';
      } else {
        render();
      }

      scrollSrsNoteToTop();
    }

    return true;
  }
  return false;
}

export function handleClickGroup6(e) {
  if (e.target.closest('[data-srs-exit-force-note]')) {
    cardsHubState.forcedNoteId = null;

    cardsHubState.forcedCardKey = null;

    cardsHubState.noteFullMode = false;

    cardsHubState._autoFocusedNoteId = null;

    cardsHubState.hubTab = 'cards';

    cardsHubState.noteStepIdx = 0;

    cardsHubState.noteChunkIdx = 0;

    cardsHubState.noteCompleted = false;

    saveCardsHubPosState();

    if (location.hash !== '#/cards') {
      location.hash = '#/cards';
    } else {
      render();
    }

    return true;
  }
  return false;
}

export function handleClickGroup7(e) {
  // Пошаговое раскрытие квантов-шагов конспекта со звуком и анимацией

  const srsChunkMoreBtn = e.target.closest('[data-srs-note-chunk-more]');
  if (srsChunkMoreBtn) {
    const forcedId =
      cardsHubState && cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]
        ? cardsHubState.forcedNoteId
        : null;
    const curPos = cardsHubState.notePos || 0;
    const curQ = collectDueNotesQueue();
    const curItem = forcedId ? { noteId: forcedId, noteObj: ALL_NOTES_COMBINED[forcedId] } : curQ[curPos] || {};
    const curNote = curItem.noteObj || ALL_NOTES_COMBINED[curItem.noteId] || {};
    const srsCtx = resolveSrsNoteSessionContext(curItem, curNote, !!cardsHubState.noteFullMode, forcedId);

    const steps = srsCtx.steps;
    const sIdx = srsCtx.sIdx;
    const curStep = steps[sIdx] || { html: '' };
    const cleanStepTitle = (curStep.title || 'Шаг ' + (sIdx + 1))
      .replace(/^К-\d+\s*[:·•-]/i, '')
      .replace(/[✦✧★]/g, '')
      .trim();
    const pureStepTitle = cleanStepTitle.replace(/^\d+[.)\s\-·•]+\s*/, '').trim();
    const chunks = getStepChunks(curStep, pureStepTitle);
    const nextCIdx = (Number(cardsHubState.noteChunkIdx) || 0) + 1;

    try {
      awardXp(10);
    } catch (err) {
      globalThis.console?.warn?.('[academy]', err);
    }
    try {
      playSound('tick');
    } catch (err) {
      globalThis.console?.warn?.('[academy]', err);
    }

    cardsHubState.noteChunkIdx = nextCIdx;
    saveCardsHubPosState();

    const feedContainer = document.getElementById('srs-note-feed') || document.getElementById('srs-note-text');
    if (feedContainer && nextCIdx < chunks.length) {
      const decorateFn = decorateCodeBlocksWithRunBtn ? decorateCodeBlocksWithRunBtn : (h) => h;

      // Снимаем класс анимации со старых квантов (сохраняя их на экране без роллбэков)
      feedContainer.querySelectorAll('.feed-chunk-new').forEach(function (el) {
        el.classList.remove('feed-chunk-new');
        el.classList.add('feed-chunk-prev');
      });

      // Добавляем новый кусочек текста СНИЗУ к текущей подтеме
      const newEl = document.createElement('div');
      newEl.className = 'feed-chunk feed-chunk-new lesson-theory';
      newEl.setAttribute('data-chunk-idx', String(nextCIdx));
      newEl.style.overflow = 'visible';
      renderTrustedHtml(newEl, decorateFn(chunks[nextCIdx] || ''));
      feedContainer.appendChild(newEl);

      const srsBeadsEl = document.getElementById('srs-note-quanta-beads');
      if (srsBeadsEl) {
        renderTrustedHtml(srsBeadsEl, buildSrsNoteChunkBeadsHTML(nextCIdx, chunks.length));
        srsBeadsEl.setAttribute('aria-label', `Часть ${nextCIdx + 1} из ${chunks.length}`);
      }

      const hasMore = nextCIdx + 1 < chunks.length;
      if (!hasMore) {
        srsChunkMoreBtn.removeAttribute('data-srs-note-chunk-more');
        if (srsCtx.nextStepIdx >= 0) {
          srsChunkMoreBtn.setAttribute('data-srs-note-next-step', srsCtx.nextStepIdx);
          renderTrustedHtml(
            srsChunkMoreBtn,
            `<span>${srsCtx.isFocusedNoteMode ? 'К следующему параграфу' : 'Следующий шаг'}</span>`
          );
        } else {
          srsChunkMoreBtn.setAttribute('data-srs-note-finish', '1');
          renderTrustedHtml(srsChunkMoreBtn, `<span>Дальше</span>`);
        }
      }

      const backBtn = document.querySelector('[data-srs-note-chunk-prev]');
      if (backBtn) {
        backBtn.style.display = 'inline-flex';
        backBtn.style.visibility = 'visible';
        backBtn.style.opacity = '1';
        backBtn.style.pointerEvents = 'auto';
        backBtn.removeAttribute('disabled');
        backBtn.removeAttribute('aria-hidden');
      }

      followNoteChunkScroll(newEl);

      return true;
    }

    render();
    return true;
  }

  const srsNoteFinishBtn = e.target.closest('[data-srs-note-finish]');
  if (srsNoteFinishBtn) {
    const curNotePos = cardsHubState.notePos || 0;
    const curNoteQ = collectDueNotesQueue();
    const curNoteItem = curNoteQ[curNotePos] || {};
    const nId = curNoteItem.noteId || cardsHubState.forcedNoteId || 'note';
    if (!cardsHubState.reviewedNoteSteps) cardsHubState.reviewedNoteSteps = {};
    cardsHubState.reviewedNoteSteps[`${nId}:${cardsHubState.noteStepIdx || 0}`] = true;

    cardsHubState.noteCompleted = true;

    try {
      awardXp(15);
    } catch (err) {
      globalThis.console?.warn?.('[academy]', err);
    }

    try {
      playSound('fanfare');
    } catch (err) {
      globalThis.console?.warn?.('[academy]', err);
    }

    saveCardsHubPosState();

    render();

    return true;
  }
  return false;
}

export function handleClickGroup8(e) {
  const srsChunkPrevBtn = e.target.closest('[data-srs-note-chunk-prev]');
  if (srsChunkPrevBtn) {
    if (cardsHubState.noteCompleted) {
      cardsHubState.noteCompleted = false;
    } else if (Number(cardsHubState.noteChunkIdx) > 0) {
      cardsHubState.noteChunkIdx -= 1;
    } else {
      const forcedId =
        cardsHubState && cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]
          ? cardsHubState.forcedNoteId
          : null;
      const curPos = cardsHubState.notePos || 0;
      const curQ = collectDueNotesQueue();
      const curItem = forcedId ? { noteId: forcedId, noteObj: ALL_NOTES_COMBINED[forcedId] } : curQ[curPos] || {};
      const curNote = curItem.noteObj || ALL_NOTES_COMBINED[curItem.noteId] || {};
      const srsCtx = resolveSrsNoteSessionContext(curItem, curNote, !!cardsHubState.noteFullMode, forcedId);

      if (srsCtx.prevStepIdx >= 0) {
        cardsHubState.noteStepIdx = srsCtx.prevStepIdx;
        const steps = srsCtx.steps;
        const prevStep = steps[cardsHubState.noteStepIdx];
        const prevClean = ((prevStep && prevStep.title) || '')
          .replace(/^К-\d+\s*[:·•-]/i, '')
          .replace(/[✦✧★]/g, '')
          .trim();
        const prevPure = prevClean.replace(/^\d+[.)\s\-·•]+\s*/, '').trim();
        const prevChunks = prevStep ? getStepChunks(prevStep, prevPure) : [];

        cardsHubState.noteChunkIdx = Math.max(0, prevChunks.length - 1);
      }
    }

    cardsHubState.noteCompleted = false;

    saveCardsHubPosState();

    try {
      playSound('tick');
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    render();

    return true;
  }

  const srsNoteNextStepBtn = e.target.closest('[data-srs-note-next-step]');
  if (srsNoteNextStepBtn) {
    const nextIdx = parseInt(srsNoteNextStepBtn.getAttribute('data-srs-note-next-step'), 10) || 0;

    const forcedId =
      cardsHubState && cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]
        ? cardsHubState.forcedNoteId
        : null;
    const curNotePos = cardsHubState.notePos || 0;
    const curNoteQ = collectDueNotesQueue();
    const curNoteItem = forcedId
      ? { noteId: forcedId, noteObj: ALL_NOTES_COMBINED[forcedId] }
      : curNoteQ[curNotePos] || {};
    const nId = curNoteItem.noteId || forcedId || 'note';
    if (!cardsHubState.reviewedNoteSteps) cardsHubState.reviewedNoteSteps = {};
    cardsHubState.reviewedNoteSteps[`${nId}:${cardsHubState.noteStepIdx || 0}`] = true;

    try {
      awardXp(10);
    } catch (err) {
      globalThis.console?.warn?.('[academy]', err);
    }
    try {
      playSound('tick');
    } catch (err) {
      globalThis.console?.warn?.('[academy]', err);
    }

    cardsHubState.noteStepIdx = nextIdx;
    cardsHubState.noteChunkIdx = 0;
    cardsHubState.noteCompleted = false;

    saveCardsHubPosState();
    render();
    scrollSrsNoteToTop();
    return true;
  }

  const srsNoteStepBtn = e.target.closest('[data-srs-note-step]');
  if (srsNoteStepBtn) {
    cardsHubState.noteStepIdx = Math.max(0, parseInt(srsNoteStepBtn.getAttribute('data-srs-note-step'), 10) || 0);

    cardsHubState.noteChunkIdx = 0;

    cardsHubState.noteCompleted = false;

    cardsHubState.noteFullMode = false;

    saveCardsHubPosState();

    render();

    scrollSrsNoteToTop();

    return true;
  }
  return false;
}

export function handleClickGroup9(e) {
  if (e.target.closest('[data-srs-note-toggle-full]')) {
    cardsHubState.noteFullMode = !cardsHubState.noteFullMode;

    saveCardsHubPosState();

    render();

    return true;
  }

  const srsNotePassBtn = e.target.closest('[data-srs-note-pass]');
  if (srsNotePassBtn) {
    const nid = srsNotePassBtn.getAttribute('data-srs-note-pass');

    if (nid) {
      const earnedDeg = computeNoteThermodynamicDelta(nid, 'pass');
      try {
        triggerSparksBurst(srsNotePassBtn, 3, e);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      try {
        triggerSrsDegreeToast(srsNotePassBtn, 3, e, earnedDeg);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      applyNoteReview(nid, 'pass', srsNotePassBtn);
      advanceToNextSrsNote();
    }

    return true;
  }

  const srsNoteEasyBtn = e.target.closest('[data-srs-note-easy]');
  if (srsNoteEasyBtn) {
    const nid = srsNoteEasyBtn.getAttribute('data-srs-note-easy');

    if (nid) {
      const earnedDeg = computeNoteThermodynamicDelta(nid, 'easy');
      try {
        triggerSparksBurst(srsNoteEasyBtn, 4, e);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      try {
        triggerSrsDegreeToast(srsNoteEasyBtn, 4, e, earnedDeg);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      applyNoteReview(nid, 'easy', srsNoteEasyBtn);
      advanceToNextSrsNote();
    }

    return true;
  }

  const srsNoteResetBtn = e.target.closest('[data-srs-note-reset]');
  if (srsNoteResetBtn) {
    const nid = srsNoteResetBtn.getAttribute('data-srs-note-reset');

    if (nid) {
      try {
        triggerSparksBurst(srsNoteResetBtn, 1, e);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      applyNoteReview(nid, 'reset', srsNoteResetBtn);
      advanceToNextSrsNote();
    }

    return true;
  }

  const revealMaskBtn = e.target.closest('[data-reveal-rescue-mask]');
  if (revealMaskBtn) {
    e.stopPropagation();

    const ck = revealMaskBtn.getAttribute('data-reveal-rescue-mask');

    if (ck) {
      if (!uiSession.rescueMaskRevealed) uiSession.rescueMaskRevealed = Object.create(null);

      uiSession.rescueMaskRevealed[ck] = true;

      try {
        playSound('tick');
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      render();
    }

    return true;
  }

  const pyRescueBtn = e.target.closest('[data-py-rescue-card]');
  if (pyRescueBtn) {
    e.stopPropagation();

    const ck = pyRescueBtn.getAttribute('data-py-rescue-card');

    pySkillViewState.rescueCardKey = pySkillViewState.rescueCardKey === ck ? null : ck;

    try {
      playSound('tick');
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    render();

    return true;
  }
  return false;
}

export function handleClickGroup10(e) {
  const hubRescueBtn = e.target.closest('[data-hub-rescue]');
  if (hubRescueBtn) {
    e.stopPropagation();

    const ck = hubRescueBtn.getAttribute('data-hub-rescue');

    cardsHubState.rescueCardKey = cardsHubState.rescueCardKey === ck ? null : ck;

    try {
      playSound('tick');
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    render();

    return true;
  }

  const srsDeckBtn = e.target.closest('[data-srs-open-deck]');
  if (srsDeckBtn) {
    const did = srsDeckBtn.getAttribute('data-srs-open-deck');

    if (did && ALL_DECKS_COMBINED[did]) {
      cardsHubState.hubTab = 'cards';

      cardsHubState.deckId = did;

      cardsHubState.cardIdx = 0;

      cardsHubState.dueMode = false;

      cardsHubState.completed = false;

      cardsHubState.flipped = false;

      cardsHubState.rescueCardKey = null;

      saveCardsHubPosState();

      try {
        playSound('flip');
      } catch (e) {
        logRuntimeWarning('events/click_main', e);
      }

      location.hash = '#/cards';

      render();

      return true;
    }
  }

  if (e.target.closest('[data-open-settings-modal]')) {
    try {
      closeMobileDrawer(true);
    } catch (_e) {
      logRuntimeWarning('events/click_main', _e);
    }
    openSettingsModal();
    return true;
  }

  if (e.target.closest('[data-close-settings-modal]') || e.target.id === 'settings-modal') {
    closeSettingsModal();
    return true;
  }

  if (e.target.closest('[data-open-settings-from-streak]')) {
    const sm = document.getElementById('streak-modal');
    if (sm) sm.remove();
    openSettingsModal();
    return true;
  }

  const setCutoffBtn = e.target.closest('[data-set-cutoff]');
  if (setCutoffBtn) {
    const h = parseInt(setCutoffBtn.getAttribute('data-set-cutoff'), 10);
    if (!isNaN(h)) {
      setDayCutoffHour(h);
      updateCutoffInSettingsModal(h, true);
      if (showTactileToast) {
        showTactileToast('✓ Окончание суток: ' + String(h).padStart(2, '0') + ':00');
      }
      playSound('click');
    }
    return true;
  }

  const adjCutoffBtn = e.target.closest('[data-action="adjust-cutoff"]');
  if (adjCutoffBtn) {
    const delta = parseInt(adjCutoffBtn.getAttribute('data-delta'), 10) || 0;
    const cur = getDayCutoffHour();
    const next = (cur + delta + 24) % 24;
    setDayCutoffHour(next);
    updateCutoffInSettingsModal(next, true);
    if (showTactileToast) {
      showTactileToast('✓ Окончание суток: ' + String(next).padStart(2, '0') + ':00');
    }
    playSound('click');
    return true;
  }
  return false;
}

export function handleClickGroup11(e) {
  if (e.target.closest('#settings-theme-toggle')) {
    toggleTheme();

    openSettingsModal();

    return true;
  }

  if (e.target.closest('#settings-sound-toggle')) {
    state.soundEnabled = !state.soundEnabled;

    saveState(state);

    openSettingsModal();

    return true;
  }

  if (e.target.closest('#settings-snow-toggle')) {
    if (globalThis.window?.toggleAcademySnow) {
      window.toggleAcademySnow();
    }
    openSettingsModal();
    return true;
  }

  if (e.target.closest('#settings-hotkeys-toggle') || e.target.closest('[data-toggle-hotkey-hints]')) {
    state.showHotkeyHints = !state.showHotkeyHints;

    saveState(state);

    applyHotkeyHintsVisibility();

    openSettingsModal();

    return true;
  }

  if (e.target.closest('#settings-reset-btn')) {
    closeSettingsModal();

    const rBtn = document.getElementById('reset-btn-d');

    if (rBtn) rBtn.click();

    return true;
  }

  // Echelon Program Selector Triggers & Modal Actions

  if (e.target.closest('[data-open-echelon-modal]')) {
    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if (modal && backdrop) {
      modal.style.display = 'block';

      backdrop.style.display = 'block';

      // Force repaint then add open class

      void modal.offsetWidth;

      modal.classList.add('is-open');

      backdrop.classList.add('is-open');

      if (globalThis.navigator?.vibrate) {
        try {
          navigator.vibrate(10);
        } catch (vErr) {
          logRuntimeWarning('events/click_main', vErr);
        }
      }
    }

    return true;
  }
  return false;
}

export function handleClickGroup12(e) {
  if (e.target.closest('[data-close-echelon-modal]') || e.target.id === 'path-echelon-modal-backdrop') {
    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if (modal) modal.classList.remove('is-open');

    if (backdrop) backdrop.classList.remove('is-open');

    setTimeout(() => {
      if (modal && !modal.classList.contains('is-open')) modal.style.display = 'none';

      if (backdrop && !backdrop.classList.contains('is-open')) backdrop.style.display = 'none';
    }, 240);

    return true;
  }

  const selectEchBtn = e.target.closest('[data-select-echelon]');
  if (selectEchBtn) {
    const rawVal = selectEchBtn.getAttribute('data-select-echelon');

    const targetEch = rawVal === 'all' ? 'all' : resolveEchelonId(rawVal);

    ensureExtendedState();

    state.selectedEchelon = targetEch;

    saveState(state);

    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if (modal) modal.classList.remove('is-open');

    if (backdrop) backdrop.classList.remove('is-open');

    if (modal) modal.style.display = 'none';

    if (backdrop) backdrop.style.display = 'none';

    if (globalThis.navigator?.vibrate) {
      try {
        navigator.vibrate(12);
      } catch (vErr) {
        logRuntimeWarning('events/click_main', vErr);
      }
    }

    render();

    if (showTactileToast) {
      if (targetEch === 'all') {
        showTactileToast(`🌐 Выбран сквозной курс (все ${ALL_UNITS_COMBINED.length} уроков)`);
      } else {
        const em = getEchelonMeta(targetEch);

        showTactileToast(`${em.icon} Программа переключена: ${em.shortLabel}`);
      }
    }

    return true;
  }

  const zenToggleBtn = e.target.closest('[data-toggle-zen-rail]');
  if (zenToggleBtn) {
    ensureExtendedState();

    state.zenRailCollapsed = !state.zenRailCollapsed;

    saveState(state);

    if (globalThis.navigator?.vibrate) {
      try {
        navigator.vibrate(10);
      } catch (vErr) {
        logRuntimeWarning('events/click_main', vErr);
      }
    }

    render();

    if (showTactileToast) {
      showTactileToast(
        state.zenRailCollapsed ? '🧘 Дзен-режим включён: фокус на Пути' : '🎯 Радар подготовки развёрнут'
      );
    }

    return true;
  }
  return false;
}

export function handleClickGroup13(e) {
  // Right Rail: Direct Launch Active Step Micro-Pipeline (Theory, Cards, Zen IDE)

  const railTabStep = e.target.closest('[data-rail-goto-tab]');
  if (railTabStep) {
    const tabName = railTabStep.getAttribute('data-rail-goto-tab');

    const uid = railTabStep.getAttribute('data-rail-unit-id');

    if (uid && ALL_UNITS_COMBINED !== undefined) {
      const unitObj = ALL_UNITS_COMBINED.find((x) => x.id === uid);

      if (unitObj) {
        if (globalThis.navigator?.vibrate) {
          try {
            navigator.vibrate(10);
          } catch (vErr) {
            logRuntimeWarning('events/click_main', vErr);
          }
        }

        const trk = getTrackForUnit(uid);

        const actSk =
          (unitObj.skills || []).find((sk) => getSkillMP(sk.id) < 80) || (unitObj.skills && unitObj.skills[0]);

        const targetSkId = actSk ? actSk.id : '';

        if (pySkillViewState !== undefined) {
          pySkillViewState.tab = tabName;
        }

        location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;

        return true;
      }
    }
  }

  // Right Rail: Select unit from chapter segment indicator (Zero Friction Lens)

  const railSelectUnit = e.target.closest('[data-rail-select-unit]');
  if (railSelectUnit) {
    const uid = railSelectUnit.getAttribute('data-rail-select-unit');

    if (uid) {
      ensureExtendedState();

      state.railFocusedUnitId = uid;

      saveState(state);

      if (globalThis.navigator?.vibrate) {
        try {
          navigator.vibrate(8);
        } catch (vErr) {
          logRuntimeWarning('events/click_main', vErr);
        }
      }

      render();

      const targetNode = document.querySelector(`.hex-3d-node[data-unit-id="${uid}"]`);

      if (targetNode) {
        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

        targetNode.classList.add('hex-node--active-pop');

        setTimeout(() => targetNode.classList.remove('hex-node--active-pop'), 1200);
      }

      return true;
    }
  }
  return false;
}

export function handleClickGroup14(e) {
  // Right Rail: Direct Launch Active Lesson (Hero Single CTA & Zen Play)

  const railStartBtn = e.target.closest('[data-rail-start-active]');
  if (railStartBtn) {
    const uid = railStartBtn.getAttribute('data-rail-start-active');

    if (uid && ALL_UNITS_COMBINED !== undefined) {
      const unitObj = ALL_UNITS_COMBINED.find((x) => x.id === uid);

      if (unitObj) {
        if (globalThis.navigator?.vibrate) {
          try {
            navigator.vibrate(14);
          } catch (vErr) {
            logRuntimeWarning('events/click_main', vErr);
          }
        }

        const trk = getTrackForUnit(uid);

        const actSk =
          (unitObj.skills || []).find((sk) => getSkillMP(sk.id) < 80) || (unitObj.skills && unitObj.skills[0]);

        const targetSkId = actSk ? actSk.id : '';

        location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;

        return true;
      }
    }
  }

  // Right Rail: Jump to Path Node with highlight & spring camera

  const railJumpBtn = e.target.closest('[data-rail-jump-unit]');
  if (railJumpBtn && !e.target.closest('[data-rail-start-active]')) {
    const uid = railJumpBtn.getAttribute('data-rail-jump-unit');

    if (uid) {
      if (globalThis.navigator?.vibrate) {
        try {
          navigator.vibrate(10);
        } catch (vErr) {
          logRuntimeWarning('events/click_main', vErr);
        }
      }

      const targetNode = document.querySelector(`.hex-3d-node[data-unit-id="${uid}"]`);

      if (targetNode) {
        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

        try {
          targetNode.focus();
        } catch (fErr) {
          logRuntimeWarning('events/click_main', fErr);
        }

        targetNode.classList.add('hex-node--active-pop');

        setTimeout(() => targetNode.classList.remove('hex-node--active-pop'), 1200);
      }
    }

    return true;
  }

  // Right Rail: Jump to Exam / Boss Node

  const railExamBtn = e.target.closest('[data-rail-jump-exam]');
  if (railExamBtn) {
    if (globalThis.navigator?.vibrate) {
      try {
        navigator.vibrate(12);
      } catch (vErr) {
        logRuntimeWarning('events/click_main', vErr);
      }
    }

    const examNode =
      document.querySelector('.hex-challenge-node') || document.querySelector('.hex-3d-node:last-of-type');

    if (examNode) {
      examNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

      try {
        examNode.focus();
      } catch (fErr) {
        logRuntimeWarning('events/click_main', fErr);
      }

      examNode.classList.add('hex-node--active-pop');

      setTimeout(() => examNode.classList.remove('hex-node--active-pop'), 1200);
    }

    return true;
  }
  return false;
}

export function handleClickGroup15(e) {
  // Right Rail: Sync hover between rail CTA and active node on path (Zero Attention Conflict)

  document.addEventListener('mouseover', function (e) {
    const card = e.target.closest('[data-rail-focus-card], [data-rail-start-active]');

    if (card) {
      const uid = card.getAttribute('data-rail-focus-card') || card.getAttribute('data-rail-start-active');

      if (uid) {
        const node = document.querySelector('.hex-3d-node[data-unit-id="' + uid + '"]');

        if (node) node.classList.add('hex-node--linked-hover');
      }
    }
  });

  document.addEventListener('mouseout', function (e) {
    const card = e.target.closest('[data-rail-focus-card], [data-rail-start-active]');

    if (card) {
      const uid = card.getAttribute('data-rail-focus-card') || card.getAttribute('data-rail-start-active');

      if (uid) {
        const node = document.querySelector('.hex-3d-node[data-unit-id="' + uid + '"]');

        if (node) node.classList.remove('hex-node--linked-hover');
      }
    }
  });

  // Path Mode Switcher ('game' | 'pro') SSOT
  const modeBtn = e.target.closest('[data-set-path-mode]');
  if (modeBtn) {
    const targetMode = modeBtn.getAttribute('data-set-path-mode');
    if (targetMode === 'game' || targetMode === 'pro') {
      ensureExtendedState();
      state.pathViewMode = targetMode;
      if (state && typeof state === 'object') {
        state.pathViewMode = targetMode;
      }
      saveState(state);

      const fromSettings = isSettingsModalOpen || !!e.target.closest('#settings-modal, .settings-modal-card');

      if (fromSettings) {
        closeSettingsModal();
        if (location.hash !== '#/path') {
          location.hash = '#/path';
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
          render();
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
        render();
      }

      const toastMsg = targetMode === 'pro' ? '💼 Включён профессиональный режим' : '🎮 Включён игровой режим Пути';
      if (showTactileToast) {
        showTactileToast(toastMsg, 'info');
      }
    }
    return true;
  }

  const nodeStyleBtn = e.target.closest('[data-set-path-node-style]');
  if (nodeStyleBtn) {
    const nodeStyle = nodeStyleBtn.getAttribute('data-set-path-node-style');

    if (nodeStyle === 'paw' || nodeStyle === 'button') {
      ensureExtendedState();

      state.pathNodeStyle = nodeStyle;

      saveState(state);

      render();

      if (isSettingsModalOpen) openSettingsModal();

      showTactileToast(nodeStyle === 'paw' ? '🐾 Стиль карты: лапки' : '◉ Стиль карты: кнопки');
    }

    return true;
  }
  return false;
}
