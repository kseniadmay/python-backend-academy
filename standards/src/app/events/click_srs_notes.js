import { playSound } from '../core/audio.js';
import { html, renderHtml, trustedNoteHtml } from '../core/html.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { cardsHubState, pySkillViewState, state } from '../core/store.js';
import { getDayCutoffHour, setDayCutoffHour } from '../core/time_and_streak.js';
import { saveReadingPosition } from '../domain/lesson_engine.js';
import { _resolveCardObjectByKey, selectBestNoteStepForCard } from '../domain/note_resolvers.js';
import { applyNoteReview, computeNoteThermodynamicDelta } from '../domain/note_srs.js';
import { advanceToNextSrsNote, resolveSrsNoteSessionContext, scrollSrsNoteToTop } from '../domain/note_srs_sync.js';
import { collectDueNotesQueue, saveCardsHubPosState } from '../domain/srs.js';
import { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED } from '../domain/tracks.js';
import { awardXp, triggerSrsDegreeToast } from '../domain/tracks_gamification.js';
import { buildSrsNoteChunkBeadsHTML } from '../ui/beads_and_srs_ui.js';
import { decorateCodeBlocksWithRunBtn, getStepChunks } from '../ui/chunking.js';
import { showTactileToast, triggerSparksBurst } from '../ui/effects.js';
import { releaseModalFocusTrap } from '../ui/modal_focus.js';
import { closeMobileDrawer } from '../ui/navigation_chrome.js';
import { closeSettingsModal, openSettingsModal, updateCutoffInSettingsModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';
import { followNoteChunkScroll } from './in_place_patches.js';
/** @param {any} e */
export function handleSrsNoteSelectClick(e) {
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

/** @param {any} e */
export function handleSrsExitForceNoteClick(e) {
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

/** @param {any} e */
export function handleSrsNoteChunkMoreClick(e) {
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

    const chunkXpKey = `srs-note:${curItem.noteId || forcedId || 'note'}:${sIdx}:${nextCIdx}`;
    if (!state.unlockedChunks) state.unlockedChunks = {};
    if (!state.unlockedChunks[chunkXpKey]) {
      state.unlockedChunks[chunkXpKey] = true;
      try {
        awardXp(10);
      } catch (err) {
        globalThis.console?.warn?.('[academy]', err);
      }
    }
    try {
      playSound('tick');
    } catch (err) {
      globalThis.console?.warn?.('[academy]', err);
    }

    cardsHubState.noteChunkIdx = nextCIdx;
    saveCardsHubPosState();

    const feedContainer = document.getElementById('srs-note-feed');
    if (feedContainer && nextCIdx < chunks.length) {
      const decorateFn = decorateCodeBlocksWithRunBtn;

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
      renderHtml(newEl, trustedNoteHtml(decorateFn(chunks[nextCIdx] || '')));
      feedContainer.appendChild(newEl);

      const srsBeadsEl = document.getElementById('srs-note-quanta-beads');
      if (srsBeadsEl) {
        renderHtml(srsBeadsEl, buildSrsNoteChunkBeadsHTML(nextCIdx, chunks.length));
        srsBeadsEl.setAttribute('aria-label', `Часть ${nextCIdx + 1} из ${chunks.length}`);
      }

      const hasMore = nextCIdx + 1 < chunks.length;
      if (!hasMore) {
        srsChunkMoreBtn.removeAttribute('data-srs-note-chunk-more');
        if (srsCtx.nextStepIdx >= 0) {
          srsChunkMoreBtn.setAttribute('data-srs-note-next-step', srsCtx.nextStepIdx);
          renderHtml(
            srsChunkMoreBtn,
            html`<span>${srsCtx.isFocusedNoteMode ? 'К следующему параграфу' : 'Следующий шаг'}</span>`
          );
        } else {
          srsChunkMoreBtn.setAttribute('data-srs-note-finish', '1');
          renderHtml(srsChunkMoreBtn, html`<span>Дальше</span>`);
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
    const finishStepKey = `${nId}:${cardsHubState.noteStepIdx || 0}`;
    const alreadyReviewedStep = Boolean(cardsHubState.reviewedNoteSteps[finishStepKey]);
    cardsHubState.reviewedNoteSteps[finishStepKey] = true;

    cardsHubState.noteCompleted = true;

    if (!alreadyReviewedStep) {
      try {
        awardXp(15);
      } catch (err) {
        globalThis.console?.warn?.('[academy]', err);
      }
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

/** @param {any} e */
export function handleSrsNoteChunkPrevClick(e) {
  const srsChunkPrevBtn = e.target.closest('[data-srs-note-chunk-prev]');
  if (srsChunkPrevBtn) {
    if (cardsHubState.noteCompleted) {
      cardsHubState.noteCompleted = false;
    } else if (Number(cardsHubState.noteChunkIdx) > 0) {
      cardsHubState.noteChunkIdx = Number(cardsHubState.noteChunkIdx) - 1;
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
    const nextStepKey = `${nId}:${cardsHubState.noteStepIdx || 0}`;
    const alreadyRewardedStep = Boolean(cardsHubState.reviewedNoteSteps[nextStepKey]);
    cardsHubState.reviewedNoteSteps[nextStepKey] = true;

    if (!alreadyRewardedStep) {
      try {
        awardXp(10);
      } catch (err) {
        globalThis.console?.warn?.('[academy]', err);
      }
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

/** @param {any} e */
export function handleSrsNoteReviewRatingClick(e) {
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

/** @param {any} e */
export function handleHubRescueAndOpenDeckClick(e) {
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
    if (sm) {
      releaseModalFocusTrap(sm);
      sm.remove();
    }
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
