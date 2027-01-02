import { playSound } from '../core/audio.js';
import { getIdeDraft, saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { pySkillViewState, state } from '../core/store.js';
import { saveReadingPosition } from '../domain/lesson_engine.js';
import { getSkillBeadsPlan } from '../domain/note_matching.js';
import { getMatchingDecksForNote, getMatchingTasksForNote, registerNoteInitialRead } from '../domain/note_srs.js';
import { applyRemNoteCardRating } from '../domain/srs_thermo.js';
import { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED, PY_SKILLS_BY_ID, setSkillMP } from '../domain/tracks.js';
import { awardXp, triggerTactileHaptic } from '../domain/tracks_gamification.js';
import { updateThermodynamicPills } from '../ui/srs_header_ui.js';
import { render } from '../views/router.js';
import { animateCardFlip, patchPySkillCardInPlace } from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillFinishNoteClick(e) {
  const pfn = e.target.closest('[data-py-finish-note]');
  if (pfn) {
    const kid = pfn.getAttribute('data-py-finish-note') || '';

    ensureExtendedState();

    const wasAlreadyRead = state.readNotes.includes(kid);

    if (kid && !wasAlreadyRead) {
      state.readNotes.push(kid);

      awardXp(15);
    }

    // Помечаем все шаги завершённого конспекта пройденными
    if (kid) {
      if (!state.completedNoteSteps) state.completedNoteSteps = {};
      const finishedNoteObj = ALL_NOTES_COMBINED[kid] || null;
      const finishedStepsLen =
        finishedNoteObj && Array.isArray(finishedNoteObj.steps) ? finishedNoteObj.steps.length : 1;
      for (let si = 0; si < finishedStepsLen; si++) {
        state.completedNoteSteps[`${kid}:${si}`] = true;
      }
    }

    registerNoteInitialRead(kid);

    saveState(state);

    // Прямой переход по единому плану бусин: Конспект ➔ Карточки ➔ Практика ➔ Следующий конспект ➔ Зачёт
    const sk = pySkillViewState.sid ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null;
    const plan = sk ? getSkillBeadsPlan(sk) : [];
    const cluster = plan.find((c) => c.kId === kid);
    const targetDecks = cluster ? cluster.deckIds : getMatchingDecksForNote(kid, sk);
    const noteTasks = cluster ? cluster.taskIds : getMatchingTasksForNote(kid, sk);

    if (targetDecks.length > 0) {
      pySkillViewState.tab = 'cards';
      pySkillViewState.fId = targetDecks[0];
    } else if (noteTasks.length > 0) {
      const firstTid = noteTasks[0];
      const nextTObj = IDE_TASKS_BY_ID[firstTid];
      pySkillViewState.tab = 'code';
      pySkillViewState.taskId = firstTid;
      pySkillViewState.codeDraft = nextTObj ? getIdeDraft(firstTid, nextTObj.initialCode) : '';
      pySkillViewState.hintLevel = 0;
      pySkillViewState.runStatus = null;
      pySkillViewState.runOutput = '';
      pySkillViewState.sprintCelebration = null;
      saveReadingPosition();
      render();
      return true;
    } else {
      const kIds = sk && Array.isArray(sk.kIds) ? sk.kIds : [];
      const curKidx = kIds.indexOf(kid);
      if (curKidx >= 0 && curKidx + 1 < kIds.length) {
        pySkillViewState.tab = 'theory';
        pySkillViewState.kId = kIds[curKidx + 1];
        pySkillViewState.stepIdx = 0;
        pySkillViewState.chunkIdx = 0;
      } else {
        pySkillViewState.tab = 'exam';
      }
      pySkillViewState.sprintCelebration = null;
      saveReadingPosition();
      render();
      return true;
    }

    pySkillViewState.sessionFid = null;

    pySkillViewState.sessionQueue = null;

    const sid = pySkillViewState.sid;
    const curDeckPos =
      (sid &&
        state.readingPositions?.[sid]?.deckPositions &&
        pySkillViewState.fId &&
        state.readingPositions[sid].deckPositions[pySkillViewState.fId]) ||
      null;

    if (curDeckPos && typeof curDeckPos.sessionPos === 'number' && !curDeckPos.sessionDone) {
      pySkillViewState.sessionPos = curDeckPos.sessionPos;

      pySkillViewState.cardIdx = curDeckPos.sessionPos;

      pySkillViewState.sessionRepeats = curDeckPos.sessionRepeats || 0;

      pySkillViewState.sessionLearned = curDeckPos.sessionLearned || 0;

      pySkillViewState.sessionDone = false;
    } else {
      pySkillViewState.sessionPos = 0;

      pySkillViewState.cardIdx = 0;

      pySkillViewState.sessionRepeats = 0;

      pySkillViewState.sessionLearned = 0;

      pySkillViewState.sessionDone = false;
    }

    pySkillViewState.cardFlipped = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillDeckSelectClick(e) {
  // (Comprehension check handlers completely removed in favor of direct thematic cards transition)

  // Skill Flashcards actions

  const psf = e.target.closest('[data-py-select-f]');
  if (psf) {
    const targetFid = psf.getAttribute('data-py-select-f');

    pySkillViewState.tab = 'cards';

    pySkillViewState.fId = targetFid;

    pySkillViewState.cardFlipped = false;

    pySkillViewState.sprintCelebration = null;

    // Zero-Friction Replay: Всегда сбрасываем состояние сессии при ручном клике на бусину в ожерелье,
    // чтобы карточки моментально открывались с 1-й для комфортного повторения
    pySkillViewState.sessionFid = targetFid;

    pySkillViewState.sessionQueue = null;

    pySkillViewState.sessionRescuedMap = {};

    pySkillViewState.sessionPos = 0;

    pySkillViewState.cardIdx = 0;

    pySkillViewState.sessionDone = false;

    pySkillViewState.sessionRepeats = 0;

    pySkillViewState.sessionLearned = 0;

    const sidForDel = pySkillViewState.sid;
    if (targetFid && sidForDel && state.readingPositions?.[sidForDel]?.deckPositions) {
      delete state.readingPositions[sidForDel].deckPositions[targetFid];
    }

    saveReadingPosition();

    render();

    return true;
  }

  if (e.target.closest('[data-py-prev-card]')) {
    if (pySkillViewState.cardFlipped) {
      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      render();

      return true;
    }

    if (typeof pySkillViewState.sessionPos === 'number' && pySkillViewState.sessionPos > 0) {
      pySkillViewState.sessionPos--;

      pySkillViewState.cardIdx = pySkillViewState.sessionPos;

      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      render();
    } else if (pySkillViewState.cardIdx > 0) {
      pySkillViewState.cardIdx--;

      pySkillViewState.sessionPos = pySkillViewState.cardIdx;

      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      render();
    }

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillNextCardClick(e) {
  if (e.target.closest('[data-py-next-card]')) {
    const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];

    const qPos = pySkillViewState.sessionPos || 0;

    // Фикс: регистрировать пропущенную карточку в SRS с рейтингом «Сложно» (2),

    // чтобы она попала в очередь повторений и не была потеряна

    const skipCIdx = curQueue[qPos] !== undefined ? curQueue[qPos] : pySkillViewState.cardIdx || 0;

    const skipFid = pySkillViewState.fId;

    if (skipFid) {
      const ck = skipFid + ':' + skipCIdx;

      ensureExtendedState();

      const wasStudied = state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0;

      if (!wasStudied) {
        // Ещё не изучена – помечаем как «Сложно» чтобы появилась в dueQueue

        if (applyRemNoteCardRating) {
          applyRemNoteCardRating(ck, 2);
        } else {
          state.cardRatings[ck] = 2;
        }
      }
    }

    if (qPos + 1 < curQueue.length) {
      pySkillViewState.sessionPos = qPos + 1;

      const nextQPos = pySkillViewState.sessionPos;

      const fidCards = (skipFid && ALL_DECKS_COMBINED[skipFid]?.cards) || [];

      const nextCIdx =
        curQueue[nextQPos] !== undefined ? curQueue[nextQPos] : Math.min(nextQPos, Math.max(0, fidCards.length - 1));

      pySkillViewState.cardIdx = nextCIdx;

      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      if (patchPySkillCardInPlace()) return true;

      render();
    } else {
      const fid = pySkillViewState.fId;

      const deck = (fid && ALL_DECKS_COMBINED[fid]) || { cards: [] };

      if (pySkillViewState.cardIdx + 1 < (deck.cards || []).length) {
        pySkillViewState.cardIdx++;

        pySkillViewState.sessionPos = pySkillViewState.cardIdx;

        pySkillViewState.cardFlipped = false;

        pySkillViewState.sprintCelebration = null;

        saveReadingPosition();

        if (patchPySkillCardInPlace()) return true;

        render();
      }
    }

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillFlipCardClick(e) {
  if (e.target.closest('[data-py-flip-card]')) {
    if (e.isTrusted && Date.now() < (uiSession.cardRateFlipGuardUntil || 0)) {
      return true;
    }
    if (
      e.target.closest(
        '[data-py-rescue-card], [data-hub-rescue], [data-reveal-rescue-mask], .active-rescue-box, [data-srs-force-note], .srs-card-note-link-btn, .srs-card-top-note-btn'
      )
    ) {
      return true;
    }
    const pyTurnBackBtn = e.target.closest('.fc-flip-back-btn');
    const isPyTurnBack = !!pyTurnBackBtn;
    if (pyTurnBackBtn?.blur) {
      try {
        pyTurnBackBtn.blur();
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
    }
    if (pySkillViewState.cardFlipped && !isPyTurnBack && !e.target.closest('[data-py-flip-card].btn-cta-dominant')) {
      return true;
    }
    const willFlip = isPyTurnBack ? false : !pySkillViewState.cardFlipped;
    pySkillViewState.cardFlipped = willFlip;
    pySkillViewState.sprintCelebration = null;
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
      animateCardFlip(cardEl, willFlip);
    } else {
      render();
    }
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillCardLoopToggleClick(e) {
  // Внутрисессионная сортировка первичных карточек (Intra-Session Loop)

  const cardLoopBtn = e.target.closest('[data-py-card-loop]');
  if (cardLoopBtn) {
    pySkillViewState.sprintCelebration = null;

    const action = cardLoopBtn.getAttribute('data-py-card-loop');

    const fid = pySkillViewState.fId;

    const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];

    const qPos = pySkillViewState.sessionPos || 0;

    const cIdx = curQueue[qPos] !== undefined ? curQueue[qPos] : pySkillViewState.cardIdx || 0;

    if (action === 'repeat') {
      // Single-Pass: карточка оценивается и сразу уходит в SRS на повторение, без зацикливания внутри урока
      pySkillViewState.sessionRepeats = (pySkillViewState.sessionRepeats || 0) + 1;
      ensureExtendedState();
      if (fid) {
        const ck = fid + ':' + cIdx;
        const rateVal = cardLoopBtn.getAttribute('data-rate')
          ? parseInt(cardLoopBtn.getAttribute('data-rate') || '', 10)
          : 1;
        if (applyRemNoteCardRating) {
          applyRemNoteCardRating(ck, rateVal);
        } else {
          state.cardRatings[ck] = rateVal;
        }
      }
      pySkillViewState.sessionPos = qPos + 1;
      pySkillViewState.cardIdx = pySkillViewState.sessionPos;
      pySkillViewState.cardFlipped = false;
    } else if (action === 'pass') {
      // Single-Pass: карточка первично освоена и регистрируется в базе интервального повторения SRS
      pySkillViewState.sessionLearned = (pySkillViewState.sessionLearned || 0) + 1;
      ensureExtendedState();
      if (fid) {
        const ck = fid + ':' + cIdx;
        const rateVal = cardLoopBtn.getAttribute('data-rate')
          ? parseInt(cardLoopBtn.getAttribute('data-rate') || '', 10)
          : 3;
        const wasStudied = state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0;
        if (applyRemNoteCardRating) {
          applyRemNoteCardRating(ck, rateVal);
        } else {
          state.cardRatings[ck] = Math.max(Number(state.cardRatings[ck]) || 0, rateVal);
        }
        if (!wasStudied) awardXp(5);
      }
      pySkillViewState.sessionPos = qPos + 1;
      pySkillViewState.cardIdx = pySkillViewState.sessionPos;
      pySkillViewState.cardFlipped = false;
    }

    if (pySkillViewState.sessionPos >= curQueue.length) {
      // Вся пачка карточек успешно закреплена!

      pySkillViewState.sessionDone = true;

      awardXp(15);

      if (fid && !state.reviewedDecks.includes(fid)) state.reviewedDecks.push(fid);

      if (pySkillViewState.sid) setSkillMP(pySkillViewState.sid, 50);
    }

    saveReadingPosition();

    updateThermodynamicPills();

    if (!pySkillViewState.sessionDone && patchPySkillCardInPlace()) {
      return true;
    }

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillDeckRestartClick(e) {
  // Кнопка перезапуска карточек темы из экрана хэндовера

  const restartDeckBtn = e.target.closest('[data-py-restart-deck]');
  if (restartDeckBtn) {
    pySkillViewState.sprintCelebration = null;

    pySkillViewState.sessionFid = null;

    pySkillViewState.sessionQueue = null;

    pySkillViewState.sessionRescuedMap = {};

    pySkillViewState.sessionPos = 0;

    pySkillViewState.cardIdx = 0;

    pySkillViewState.sessionDone = false;

    pySkillViewState.sessionRepeats = 0;

    pySkillViewState.sessionLearned = 0;

    pySkillViewState.cardFlipped = false;

    const sidForRestart = pySkillViewState.sid;
    if (sidForRestart && state.readingPositions?.[sidForRestart]?.deckPositions && pySkillViewState.fId) {
      delete state.readingPositions[sidForRestart].deckPositions[pySkillViewState.fId];
    }

    saveReadingPosition();

    render();

    return true;
  }
  return false;
}

export {
  handleSkillFinishCardsClick,
  handleSkillNextDeckClick,
  handleSkillRateCardClick,
} from './click_skill_cards.js';
export {
  handleEditorTokenInsertClick,
  handleModuleBossRunAndResetClick,
  handleSkillExamAndProblemSheetClick,
  handleSkillPracticeTaskSelectClick,
  handleSkillRunAndResetTaskClick,
  handleZenDrawerAndPracticeOpenClick,
} from './click_skill_ide.js';
