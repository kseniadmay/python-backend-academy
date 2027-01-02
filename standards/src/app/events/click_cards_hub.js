import { playSound } from '../core/audio.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { collectDueCardsQueue, getSpacedRepetitionStats, saveCardsHubPosState } from '../domain/srs.js';
import {
  applyRemNoteCardRating,
  computeThermodynamicDegreeDelta,
  resetCardsHubDeckRescueState,
} from '../domain/srs_thermo.js';
import { ALL_DECKS_COMBINED } from '../domain/tracks.js';
import { awardXp, triggerSrsDegreeToast, triggerTactileHaptic } from '../domain/tracks_gamification.js';
import { triggerSparksBurst } from '../ui/effects.js';
import { render } from '../views/router.js';
import { animateCardFlip, patchSrsActiveCardInPlace } from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleCardsHubCardJumpClick(e) {
  // Global Flashcards Hub actions

  const hGotoCard = e.target.closest('[data-hub-goto-card]');
  if (hGotoCard) {
    const targetCard = parseInt(hGotoCard.getAttribute('data-hub-goto-card') || '', 10) || 0;
    cardsHubState.cardIdx = targetCard;
    cardsHubState.inRescueStep = false;
    cardsHubState.nextMainCardIdx = null;
    cardsHubState.sprintStep = targetCard % 15;

    cardsHubState.flipped = false;

    saveCardsHubPosState();

    if (!cardsHubState.completed && patchSrsActiveCardInPlace(false)) {
      return true;
    }

    render();

    return true;
  }

  const hGotoDue = e.target.closest('[data-hub-goto-due]');
  if (hGotoDue) {
    const targetDue = parseInt(hGotoDue.getAttribute('data-hub-goto-due') || '', 10) || 0;
    if (targetDue < 0) return true;
    cardsHubState.duePos = targetDue;

    cardsHubState.flipped = false;

    saveCardsHubPosState();

    if (!cardsHubState.completed && patchSrsActiveCardInPlace(true)) {
      return true;
    }

    render();

    return true;
  }

  const exitDueBtn = e.target.closest('[data-hub-exit-due]');
  if (exitDueBtn) {
    cardsHubState.dueMode = false;

    cardsHubState.completed = false;

    cardsHubState.dueQueue = [];

    cardsHubState.duePos = 0;

    cardsHubState.reviewedDueIndices = {};

    cardsHubState.reviewedCardIndices = {};

    cardsHubState.sprintStartPos = 0;

    cardsHubState.flipped = false;

    saveCardsHubPosState();

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleCardsHubPrevCardClick(e) {
  if (e.target.closest('[data-hub-prev]')) {
    if (cardsHubState.flipped) {
      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if (!cardsHubState.completed && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))) {
        return true;
      }

      render();

      return true;
    }

    if (cardsHubState.dueMode) {
      if (cardsHubState.duePos > 0) {
        cardsHubState.duePos--;

        cardsHubState.flipped = false;

        saveCardsHubPosState();

        render();
      }

      return true;
    }

    if (cardsHubState.cardIdx > 0) {
      cardsHubState.cardIdx--;
      cardsHubState.sprintStep = cardsHubState.cardIdx % 15;

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if (!cardsHubState.completed && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))) {
        return true;
      }

      render();
    }

    return true;
  }

  if (e.target.closest('[data-action="show-hint"], [data-hub-rescue]')) {
    const hRescue = e.target.closest('[data-action="show-hint"], [data-hub-rescue]');

    const curKey =
      hRescue?.getAttribute('data-hub-rescue') ||
      (cardsHubState.dueMode
        ? cardsHubState.dueQueue?.[cardsHubState.duePos]
          ? cardsHubState.dueQueue[cardsHubState.duePos].deckId +
            ':' +
            cardsHubState.dueQueue[cardsHubState.duePos].cardIdx
          : ''
        : cardsHubState.deckId + ':' + (cardsHubState.cardIdx || 0));

    if (curKey) {
      if (cardsHubState.rescueCardKey === curKey) {
        Reflect.deleteProperty(cardsHubState, 'rescueCardKey');
      } else {
        cardsHubState.rescueCardKey = curKey;
      }

      render();

      return true;
    }
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleCardsHubFlipAndTurnBackClick(e) {
  if (e.target.closest('[data-hub-flip], [data-action="flip-card"]')) {
    if (e.isTrusted && Date.now() < (uiSession.cardRateFlipGuardUntil || 0)) {
      return true;
    }
    if (
      e.target.closest(
        '[data-hub-rescue], [data-py-rescue-card], [data-reveal-rescue-mask], .active-rescue-box, [data-srs-force-note], .srs-card-theory-anchor'
      )
    ) {
      return true;
    }
    const hubTurnBackBtn = e.target.closest('.fc-flip-back-btn, [data-hub-turn-back]');
    const isTurnBack = !!hubTurnBackBtn;
    if (hubTurnBackBtn?.blur) {
      try {
        hubTurnBackBtn.blur();
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
    }
    if (isTurnBack) {
      cardsHubState.flipped = false;
    } else {
      if (cardsHubState.flipped && !e.target.closest('#btn-show-answer, [data-py-flip-card]')) {
        return true;
      }
      cardsHubState.flipped = true;
    }
    saveCardsHubPosState();
    try {
      playSound('flip');
    } catch (_e) {
      logRuntimeWarning('events/click_main', _e);
    }
    try {
      triggerTactileHaptic(10);
    } catch (_e) {
      logRuntimeWarning('events/click_main', _e);
    }

    const cardEl = document.getElementById('srs-active-card');

    if (cardEl) {
      animateCardFlip(cardEl, cardsHubState.flipped);
    } else {
      render();
    }
    return true;
  }

  if (e.target.closest('[data-hub-next]')) {
    const d = ALL_DECKS_COMBINED[cardsHubState.deckId] || { cards: [] };

    if (cardsHubState.cardIdx + 1 < (d.cards || []).length) {
      cardsHubState.cardIdx++;
      cardsHubState.sprintStep = cardsHubState.cardIdx % 15;

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if (!cardsHubState.completed && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))) {
        return true;
      }

      render();
    }

    return true;
  }
  return false;
}

/**
 * @param {import('../types.d.ts').SparksAnchor} anchor
 * @param {number} grade
 * @param {import('../types.d.ts').SparksAnchor} evt
 * @param {number} deg
 */
function scheduleHubRateEffects(anchor, grade, evt, deg) {
  const run = () => {
    try {
      triggerSparksBurst(anchor, grade, evt);
    } catch (err) {
      logRuntimeWarning('srs:sparks', err);
    }
    try {
      triggerSrsDegreeToast(anchor, grade, evt, deg);
    } catch (err) {
      logRuntimeWarning('srs:toast', err);
    }
  };
  if ('requestAnimationFrame' in globalThis) requestAnimationFrame(run);
  else setTimeout(run, 0);
}

/**
 * @param {Element} hRate
 * @param {number} r
 * @param {number} rSound
 * @param {import('../types.d.ts').DelegatedClickEvent} e
 */
function handleDueStreamCardRate(hRate, r, rSound, e) {
  const q = cardsHubState.dueQueue || [];
  const curItem = q[cardsHubState.duePos];
  const wasAlreadyReviewedInSprint = Boolean(
    curItem?.reviewed === true || curItem?.answered === true || cardsHubState.reviewedDueIndices?.[cardsHubState.duePos]
  );

  if (curItem) {
    curItem.reviewed = true;
    curItem.answered = true;
    cardsHubState.reviewedDueIndices = cardsHubState.reviewedDueIndices || {};
    cardsHubState.reviewedDueIndices[cardsHubState.duePos] = true;
    const ck = `${curItem.deckId}:${curItem.cardIdx}`;
    const earnedDegrees = computeThermodynamicDegreeDelta(ck, r);
    applyRemNoteCardRating(ck, r);
    hRate._skipSparksInAward = true;
    scheduleHubRateEffects(hRate, rSound, e ? { clientX: e.clientX, clientY: e.clientY } : null, earnedDegrees);
    if (earnedDegrees > 0) awardXp(earnedDegrees, hRate);

    if (state?.srsIntensiveMode && r === 1) {
      const insertIdx = Math.min(q.length, cardsHubState.duePos + 4);
      q.splice(insertIdx, 0, {
        deckId: curItem.deckId,
        cardIdx: curItem.cardIdx,
        dueDate: dateIsoKey(),
        rating: 1,
        _requeueCount: (Number(curItem._requeueCount) || 0) + 1,
      });
      /** @type {Record<number, boolean>} */
      const shifted = {};
      Object.keys(cardsHubState.reviewedDueIndices).forEach((k) => {
        const n = parseInt(k, 10);
        if (!Number.isNaN(n) && cardsHubState.reviewedDueIndices[n]) shifted[n >= insertIdx ? n + 1 : n] = true;
      });
      cardsHubState.reviewedDueIndices = shifted;
    }
  }

  if (!wasAlreadyReviewedInSprint) {
    cardsHubState.hubDoneToday = (Number(cardsHubState.hubDoneToday) || 0) + 1;
    cardsHubState.sprintStep = (Number(cardsHubState.sprintStep) || 0) + 1;
  }
  const isSprintFinish = cardsHubState.sprintStep >= 15;
  const curWinStart =
    typeof cardsHubState.sprintStartPos === 'number' && !Number.isNaN(cardsHubState.sprintStartPos)
      ? cardsHubState.sprintStartPos
      : Math.max(
          0,
          cardsHubState.duePos -
            Math.max(0, (Number(cardsHubState.sprintStep) || 0) - (wasAlreadyReviewedInSprint ? 0 : 1))
        );

  let nextDuePos = cardsHubState.duePos + 1;
  if (!isSprintFinish && nextDuePos >= Math.min(q.length, curWinStart + 15)) {
    const winFrom = Math.max(0, curWinStart);
    const winTo = Math.min(q.length, curWinStart + 15);
    for (let wi = winFrom; wi < winTo; wi++) {
      const wIt = q[wi];
      const wDone = Boolean(wIt?.reviewed === true || wIt?.answered === true || cardsHubState.reviewedDueIndices?.[wi]);
      if (!wDone) {
        nextDuePos = wi;
        break;
      }
    }
  }

  const sprintBonus = Math.max(12, Math.min(24, Math.round(15 * 0.85 + (cardsHubState.sprintNum || 1) * 0.5)));
  const sprintPhase = (state?.srsSprintFinishMode || 'zen') === 'zen' ? 'zen' : 'triumph';
  if (nextDuePos < q.length) {
    cardsHubState.duePos = nextDuePos;
    cardsHubState.flipped = false;
    if (isSprintFinish) {
      cardsHubState.sprintFinished = true;
      cardsHubState.sprintNum = (Number(cardsHubState.sprintNum) || 1) + 1;
      cardsHubState.sprintStep = 0;
      cardsHubState.sprintStartPos = cardsHubState.duePos;
      cardsHubState.sprintPhase = sprintPhase;
      awardXp(sprintBonus);
    }
  } else {
    awardXp(sprintBonus);
    const remainingDue = collectDueCardsQueue();
    if (remainingDue.length > 0) {
      cardsHubState.completed = false;
      cardsHubState.dueQueue = remainingDue;
      cardsHubState.duePos = 0;
      cardsHubState.reviewedDueIndices = {};
      cardsHubState.flipped = false;
      if (isSprintFinish) {
        cardsHubState.sprintFinished = true;
        cardsHubState.sprintNum = (Number(cardsHubState.sprintNum) || 1) + 1;
        cardsHubState.sprintStep = 0;
        cardsHubState.sprintStartPos = 0;
        cardsHubState.sprintPhase = sprintPhase;
      } else {
        cardsHubState.sprintFinished = false;
        cardsHubState.sprintStartPos = -Math.max(0, Math.min(14, Number(cardsHubState.sprintStep) || 0));
      }
    } else {
      Object.assign(cardsHubState, {
        completed: true,
        dueQueue: [],
        duePos: 0,
        reviewedDueIndices: {},
        reviewedCardIndices: {},
        flipped: false,
        sprintFinished: false,
        sprintStep: 0,
        sprintStartPos: 0,
      });
    }
  }

  saveCardsHubPosState();
  if (
    !isSprintFinish &&
    !cardsHubState.completed &&
    (cardsHubState.dueQueue || []).length > 0 &&
    patchSrsActiveCardInPlace(true)
  ) {
    return;
  }
  render();
}

/**
 * @param {Element} hRate
 * @param {number} r
 * @param {number} rSound
 * @param {import('../types.d.ts').DelegatedClickEvent} e
 */
function handleFreeDeckCardRate(hRate, r, rSound, e) {
  /** @type {string | null} */
  let ckFree = null;
  let earnedXpFree = 0;
  if (cardsHubState.deckId) {
    cardsHubState.reviewedCardIndices = cardsHubState.reviewedCardIndices || {};
    cardsHubState.reviewedCardIndices[cardsHubState.cardIdx || 0] = true;
    ckFree = `${cardsHubState.deckId}:${cardsHubState.cardIdx || 0}`;
    earnedXpFree = computeThermodynamicDegreeDelta(ckFree, r);
    applyRemNoteCardRating(ckFree, r);
  }
  hRate._skipSparksInAward = true;
  scheduleHubRateEffects(hRate, rSound, e ? { clientX: e.clientX, clientY: e.clientY } : null, earnedXpFree);
  if (earnedXpFree > 0) awardXp(earnedXpFree, hRate);

  const d = ALL_DECKS_COMBINED[cardsHubState.deckId] || { cards: [] };
  const totalCards = (d.cards || []).length;
  const curFreeIdx = cardsHubState.cardIdx || 0;
  const wasRescueStep = Boolean(cardsHubState.inRescueStep);
  if (!Array.isArray(cardsHubState.repeatQueue)) cardsHubState.repeatQueue = [];
  if (!cardsHubState.rescuedCardIndices || typeof cardsHubState.rescuedCardIndices !== 'object') {
    cardsHubState.rescuedCardIndices = {};
  }
  for (let i = 0; i < cardsHubState.repeatQueue.length; i++) {
    const entry = cardsHubState.repeatQueue[i];
    if (entry && typeof entry === 'object') entry.dueAfterSteps = Math.max(0, (Number(entry.dueAfterSteps) || 0) - 1);
    else cardsHubState.repeatQueue[i] = { cardIdx: Number(entry) || 0, dueAfterSteps: 0 };
  }
  const nextMainIdx = wasRescueStep
    ? typeof cardsHubState.nextMainCardIdx === 'number'
      ? cardsHubState.nextMainCardIdx
      : totalCards
    : curFreeIdx + 1;
  const hasCardsAhead = nextMainIdx < totalCards || cardsHubState.repeatQueue.length > 0;
  if (
    r === 1 &&
    (Boolean(state?.srsIntensiveMode) || (!cardsHubState.rescuedCardIndices[curFreeIdx] && hasCardsAhead))
  ) {
    cardsHubState.rescuedCardIndices[curFreeIdx] = true;
    cardsHubState.repeatQueue.push({ cardIdx: curFreeIdx, dueAfterSteps: hasCardsAhead ? 3 : 0 });
  }
  cardsHubState.hubDoneToday = (Number(cardsHubState.hubDoneToday) || 0) + 1;
  cardsHubState.sprintStep = (Number(cardsHubState.sprintStep) || 0) + 1;
  const isSprintFinish = cardsHubState.sprintStep >= 15;
  let finishedDeckNow = false;
  const readyRescueIdx = cardsHubState.repeatQueue.findIndex((item) => item && (Number(item.dueAfterSteps) || 0) <= 0);
  if (readyRescueIdx >= 0) {
    const rescuedItem = cardsHubState.repeatQueue.splice(readyRescueIdx, 1)[0];
    Object.assign(cardsHubState, {
      inRescueStep: true,
      nextMainCardIdx: nextMainIdx,
      cardIdx: rescuedItem.cardIdx,
      flipped: false,
    });
  } else if (nextMainIdx < totalCards) {
    Object.assign(cardsHubState, { inRescueStep: false, nextMainCardIdx: null, cardIdx: nextMainIdx, flipped: false });
  } else if (cardsHubState.repeatQueue.length > 0) {
    const tail = cardsHubState.repeatQueue.shift();
    Object.assign(cardsHubState, {
      isRepeatPhase: true,
      inRescueStep: true,
      nextMainCardIdx: totalCards,
      cardIdx: tail && typeof tail === 'object' ? tail.cardIdx : Number(tail) || 0,
      flipped: false,
    });
  } else {
    finishedDeckNow = true;
  }

  if (finishedDeckNow) {
    if (!state.reviewedDecks.includes(cardsHubState.deckId)) state.reviewedDecks.push(cardsHubState.deckId);
    cardsHubState.completed = true;
    cardsHubState.flipped = false;
    resetCardsHubDeckRescueState();
    cardsHubState.sprintFinished = false;
  } else if (isSprintFinish) {
    cardsHubState.sprintFinished = true;
    cardsHubState.sprintNum = (Number(cardsHubState.sprintNum) || 1) + 1;
    cardsHubState.sprintStep = 0;
    cardsHubState.sprintPhase = (state?.srsSprintFinishMode || 'zen') === 'zen' ? 'zen' : 'triumph';
    awardXp(25);
  }
  saveCardsHubPosState();
  if (!isSprintFinish && !finishedDeckNow && !cardsHubState.completed && patchSrsActiveCardInPlace(false)) return;
  render();
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleCardsHubRateCardClick(e) {
  const hRate = e.target.closest('[data-hub-rate]');
  if (!hRate) return false;
  uiSession.cardRateFlipGuardUntil = Date.now() + 35;
  const rawRate = hRate.getAttribute('data-hub-rate') || '';
  const parsed = parseInt(rawRate, 10);
  const r = !Number.isNaN(parsed) ? parsed : rawRate === 'hard' ? 2 : rawRate === 'easy' ? 4 : 3;
  try {
    playSound('rate', r);
  } catch (err) {
    logRuntimeWarning('srs:sound', err);
  }
  try {
    triggerTactileHaptic(r === 4 ? 22 : r === 3 ? 15 : r === 2 ? 10 : 6);
  } catch (err) {
    logRuntimeWarning('srs:haptic', err);
  }
  ensureExtendedState();
  const isRealDueActive = Boolean(
    cardsHubState.dueMode &&
      cardsHubState.dueQueue?.length > 0 &&
      !cardsHubState.completed &&
      cardsHubState.duePos < cardsHubState.dueQueue.length
  );
  if (isRealDueActive) handleDueStreamCardRate(hRate, r, r, e);
  else handleFreeDeckCardRate(hRate, r, r, e);
  return true;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleCardsHubDeckCycleClick(e) {
  if (e.target.closest('[data-hub-restart-deck]')) {
    cardsHubState.completed = false;

    cardsHubState.cardIdx = 0;

    cardsHubState.flipped = false;

    resetCardsHubDeckRescueState();

    saveCardsHubPosState();

    render();

    return true;
  }

  const nextDeckBtn = e.target.closest('[data-hub-next-deck]');
  if (nextDeckBtn) {
    const nd = nextDeckBtn.getAttribute('data-hub-next-deck');

    if (nd && ALL_DECKS_COMBINED[nd]) {
      cardsHubState.deckId = nd;

      cardsHubState.completed = false;

      cardsHubState.cardIdx = 0;

      cardsHubState.flipped = false;

      resetCardsHubDeckRescueState();

      saveCardsHubPosState();

      render();
    }

    return true;
  }

  const revDueBtn = e.target.closest('[data-hub-review-due]');
  if (revDueBtn) {
    const srsStats = getSpacedRepetitionStats();

    const dueQueue = collectDueCardsQueue();

    if (dueQueue.length > 0) {
      cardsHubState.dueMode = true;

      cardsHubState.dueQueue = dueQueue;

      cardsHubState.duePos = 0;

      cardsHubState.reviewedDueIndices = {};

      cardsHubState.reviewedCardIndices = {};

      cardsHubState.flipped = false;

      cardsHubState.completed = false;

      saveCardsHubPosState();

      render();

      return true;
    } else if (srsStats?.dueDecks && srsStats.dueDecks.length > 0) {
      cardsHubState.dueMode = false;

      cardsHubState.deckId = srsStats.dueDecks[0];

      cardsHubState.completed = false;

      cardsHubState.cardIdx = 0;

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if (!cardsHubState.completed && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))) {
        return true;
      }

      render();

      return true;
    }

    return true;
  }
  return false;
}
