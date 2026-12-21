import { MODULE_BOSS_TASKS } from '../../data/boss_tasks.js';
import { playSound } from '../core/audio.js';
import { getIdeDraft, saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import { IDE_TASKS_BY_ID, runIdeTaskVerification } from '../core/py_runtime.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { bossViewState, practiceHubState, practiceReviewState, pySkillViewState, state } from '../core/store.js';
import { savePracticeHubPosState, saveReadingPosition } from '../domain/lesson_engine.js';
import { getMatchingDecksForNote, getMatchingTasksForNote, registerNoteInitialRead } from '../domain/note_srs.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import { applyRemNoteCardRating, computeThermodynamicDegreeDelta } from '../domain/srs.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  awardXp,
  getSkillBeadsPlan,
  getTrackForSkill,
  MASTERY_TRACKS,
  PY_SKILLS_BY_ID,
  setSkillMP,
  triggerSrsDegreeToast,
  triggerTactileHaptic,
} from '../domain/tracks.js';
import { triggerSparksBurst } from '../ui/effects.js';
import { renderNav } from '../ui/navigation.js';
import { syncActiveEditorDrafts } from '../views/cards_hub.js';
import { findOwnerNoteForDeck } from '../views/python_mastery.js';
import { currentRoute, render } from '../views/router.js';
import { updateThermodynamicPills } from '../views/settings_and_search.js';
import {
  advancePracticeHubNextTask,
  advancePySkillFromTask,
  animateCardFlip,
  patchPySkillCardInPlace,
} from './in_place_patches.js';

export function handleClickGroup31(e) {
  const pfn = e.target.closest('[data-py-finish-note]');
  if (pfn) {
    const kid = pfn.getAttribute('data-py-finish-note');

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
    const sk = PY_SKILLS_BY_ID[pySkillViewState.sid];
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

    const curDeckPos =
      (state.readingPositions &&
        state.readingPositions[pySkillViewState.sid] &&
        state.readingPositions[pySkillViewState.sid].deckPositions &&
        pySkillViewState.fId &&
        state.readingPositions[pySkillViewState.sid].deckPositions[pySkillViewState.fId]) ||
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

export function handleClickGroup32(e) {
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

    if (
      state.readingPositions &&
      state.readingPositions[pySkillViewState.sid] &&
      state.readingPositions[pySkillViewState.sid].deckPositions
    ) {
      delete state.readingPositions[pySkillViewState.sid].deckPositions[targetFid];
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

export function handleClickGroup33(e) {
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
        // Ещё не изучена — помечаем как «Сложно» чтобы появилась в dueQueue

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

      const fidCards = (skipFid && ALL_DECKS_COMBINED[skipFid] && ALL_DECKS_COMBINED[skipFid].cards) || [];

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

      const deck = ALL_DECKS_COMBINED[fid] || { cards: [] };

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

export function handleClickGroup34(e) {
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
    if (pyTurnBackBtn && pyTurnBackBtn?.blur) {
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

export function handleClickGroup35(e) {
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
        const rateVal = cardLoopBtn.getAttribute('data-rate') ? parseInt(cardLoopBtn.getAttribute('data-rate'), 10) : 1;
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
        const rateVal = cardLoopBtn.getAttribute('data-rate') ? parseInt(cardLoopBtn.getAttribute('data-rate'), 10) : 3;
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

export function handleClickGroup36(e) {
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

    if (
      state.readingPositions &&
      state.readingPositions[pySkillViewState.sid] &&
      state.readingPositions[pySkillViewState.sid].deckPositions &&
      pySkillViewState.fId
    ) {
      delete state.readingPositions[pySkillViewState.sid].deckPositions[pySkillViewState.fId];
    }

    saveReadingPosition();

    render();

    return true;
  }
  return false;
}

export function handleClickGroup37(e) {
  // Кнопка перехода с экрана завершения карточек: к следующей теме или в IDE-практику

  const finishCardsBtn = e.target.closest('[data-py-finish-cards-btn]');
  if (finishCardsBtn) {
    pySkillViewState.sprintCelebration = null;

    pySkillViewState.cardFlipped = false;

    const fid = pySkillViewState.fId;

    const sk = PY_SKILLS_BY_ID[pySkillViewState.sid];

    const kIds = (sk && sk.kIds) || [];

    const fIds = (sk && sk.fIds) || [];

    const curFidx = fIds.indexOf(fid);

    const curKidx = kIds.indexOf(pySkillViewState.kId);

    const topicIdx = curFidx >= 0 ? curFidx : Math.max(0, curKidx);

    if (curFidx >= 0 && curFidx + 1 < fIds.length) {
      // Переход к следующей связанной колоде текущего навыка

      const nextFid = fIds[curFidx + 1];

      pySkillViewState.tab = 'cards';

      pySkillViewState.fId = nextFid;

      pySkillViewState.sessionFid = null;

      pySkillViewState.sessionQueue = null;

      pySkillViewState.sessionPos = 0;

      pySkillViewState.cardIdx = 0;

      pySkillViewState.sessionRepeats = 0;

      pySkillViewState.sessionLearned = 0;

      pySkillViewState.sessionDone = false;
    } else if (topicIdx + 1 < kIds.length) {
      // Переход к следующему конспекту (Следующая тема)

      const nextKid = kIds[topicIdx + 1];

      pySkillViewState.tab = 'theory';

      pySkillViewState.kId = nextKid;

      pySkillViewState.stepIdx = 0;

      pySkillViewState.chunkIdx = 0;

      pySkillViewState.sessionFid = null;

      pySkillViewState.sessionDone = false;
    } else {
      // Все темы и карточки освоены — переход к практике в IDE

      pySkillViewState.tab = 'code';

      if (sk && Array.isArray(sk.taskIds) && sk.taskIds.length > 0) {
        pySkillViewState.taskId = sk.taskIds[0];
      }
    }

    saveReadingPosition();

    render();

    return true;
  }
  return false;
}

export function handleClickGroup38(e) {
  // Обработка 4 кнопок интервального повторения SRS в уроке

  const prc = e.target.closest('[data-py-rate-card]');
  if (prc) {
    uiSession.cardRateFlipGuardUntil = Date.now() + 35;

    pySkillViewState.sprintCelebration = null;

    try {
      triggerTactileHaptic(14);
    } catch (_e) {
      logRuntimeWarning('events/click_main', _e);
    }

    const rawRate = prc.getAttribute('data-py-rate-card');

    let rating = parseInt(rawRate, 10);

    if (isNaN(rating)) {
      if (rawRate === 'hard') rating = 2;
      else if (rawRate === 'good') rating = 3;
      else if (rawRate === 'easy') rating = 4;
      else rating = 3;
    }

    // Искры летят в разные стороны только при нажатии кнопки Сходу (4)

    const fid = pySkillViewState.fId;

    const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];

    const qPos = pySkillViewState.sessionPos || 0;

    const cIdx = curQueue[qPos] !== undefined ? curQueue[qPos] : pySkillViewState.cardIdx || 0;

    const ck = fid ? fid + ':' + cIdx : null;

    ensureExtendedState();

    let wasStudied = false;

    if (fid) {
      wasStudied = state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0;

      if (applyRemNoteCardRating) {
        applyRemNoteCardRating(ck, rating);
      } else {
        state.cardRatings[ck] = rating || 0;
      }
    }

    // Исчерпывающе умная термодинамика памяти (логарифм стабильности без хардкода)
    const earnedDegrees = computeThermodynamicDegreeDelta(ck, rating);

    prc._skipSparksInAward = true;
    const _pySparksAnchor = prc;
    const _pySparksGrade = rating;
    const _pySparksEvt = e ? { clientX: e.clientX, clientY: e.clientY } : null;
    const _pySparksDeg = earnedDegrees;
    const _schedulePyEffects = () => {
      try {
        triggerSparksBurst(_pySparksAnchor, _pySparksGrade, _pySparksEvt);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      try {
        triggerSrsDegreeToast(_pySparksAnchor, _pySparksGrade, _pySparksEvt, _pySparksDeg);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
    };
    if (globalThis.requestAnimationFrame) requestAnimationFrame(_schedulePyEffects);
    else setTimeout(_schedulePyEffects, 0);

    if (!wasStudied && earnedDegrees > 0) {
      awardXp(earnedDegrees, prc);
    }

    if (rating === 1) {
      // «Один спасательный круг»: максимум 1 возврат за сессию через 2–3 карточки с раскрытой зацепкой.
      // При повторном «Не знаю» или на последней карточке — без зацикливания, перенос в SRS на завтра.
      if (!pySkillViewState.sessionRescuedMap || typeof pySkillViewState.sessionRescuedMap !== 'object') {
        pySkillViewState.sessionRescuedMap = {};
      }
      if (!pySkillViewState.sessionRescuedMap[cIdx]) {
        pySkillViewState.sessionRescuedMap[cIdx] = true;
        const remainingAfter = curQueue.length - (qPos + 1);
        if (remainingAfter > 0) {
          const offset = Math.min(remainingAfter, 3);
          curQueue.splice(qPos + 1 + offset, 0, cIdx);
        }
        pySkillViewState.sessionRepeats = (pySkillViewState.sessionRepeats || 0) + 1;
      }
    } else {
      pySkillViewState.sessionLearned = (pySkillViewState.sessionLearned || 0) + 1;
    }

    pySkillViewState.sessionPos = qPos + 1;

    const nextQPos = pySkillViewState.sessionPos;

    const fidCards = (fid && ALL_DECKS_COMBINED[fid] && ALL_DECKS_COMBINED[fid].cards) || [];

    const nextCIdx =
      curQueue[nextQPos] !== undefined ? curQueue[nextQPos] : Math.min(nextQPos, Math.max(0, fidCards.length - 1));

    pySkillViewState.cardIdx = nextCIdx;

    pySkillViewState.cardFlipped = false;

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

export function handleClickGroup39(e) {
  // Skill Code Practice Mobile Tab switcher

  const ppt = e.target.closest('[data-py-practice-tab]');
  if (ppt) {
    const ed = document.getElementById('py-skill-editor');

    if (ed && ed.value && pySkillViewState.taskId) {
      saveIdeDraft(pySkillViewState.taskId, ed.value);

      pySkillViewState.codeDraft = ed.value;
    }

    pySkillViewState.mobPracticeTab = ppt.getAttribute('data-py-practice-tab');

    saveReadingPosition();

    render();

    return true;
  }

  // Skill Code Practice actions

  const pstask = e.target.closest('[data-py-select-task]');
  if (pstask) {
    pySkillViewState.tab = 'code';

    pySkillViewState.sprintCelebration = null;

    const ed = document.getElementById('py-skill-editor');

    if (ed && ed.value && pySkillViewState.taskId) {
      saveIdeDraft(pySkillViewState.taskId, ed.value);
    }

    const tid = parseInt(pstask.getAttribute('data-py-select-task'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    pySkillViewState.taskId = tid;

    pySkillViewState.codeDraft = tObj ? getIdeDraft(tid, tObj.initialCode) : '';

    if (ed) ed.value = pySkillViewState.codeDraft;

    pySkillViewState.hintLevel = 0;

    pySkillViewState.runStatus = null;

    pySkillViewState.runOutput = '';

    saveReadingPosition();

    render();

    return true;
  }

  if (e.target.closest('[data-py-task-hint]')) {
    const ed = document.getElementById('py-skill-editor');

    if (ed && ed.value) pySkillViewState.codeDraft = ed.value;

    pySkillViewState.hintLevel = Math.min(4, pySkillViewState.hintLevel + 1);

    render();

    return true;
  }
  return false;
}

export async function handleClickGroup40(e) {
  const prst = e.target.closest('[data-py-reset-task]');
  if (prst) {
    const tid = parseInt(prst.getAttribute('data-py-reset-task'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if (tObj) {
      pySkillViewState.codeDraft = tObj.initialCode;

      saveIdeDraft(tid, tObj.initialCode);

      const ed = document.getElementById('py-skill-editor');

      if (ed) ed.value = tObj.initialCode;

      pySkillViewState.hintLevel = 0;

      pySkillViewState.runStatus = null;

      render();
    }

    return true;
  }

  const prun = e.target.closest('[data-py-run-task]');
  if (prun) {
    const tid = parseInt(prun.getAttribute('data-py-run-task'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('py-skill-editor');

    const code = ed && ed.value ? ed.value : pySkillViewState.codeDraft;

    pySkillViewState.codeDraft = code;

    saveIdeDraft(tid, code);

    pySkillViewState.runStatus = 'running';

    render();

    const res = await runIdeTaskVerification(tObj, code);

    pySkillViewState.runStatus = res.passed ? 'pass' : 'fail';

    pySkillViewState.runOutput = res.output;

    if (res.passed) {
      const usedHelpFlag = !!(pySkillViewState.usedHelp || (pySkillViewState.hintLevel || 0) >= 2);
      const srsEntry = recordTaskSrsReview(tid, {
        failedAttempts: pySkillViewState.failedAttempts || 0,
        usedHelp: usedHelpFlag,
        skillId: pySkillViewState.sid,
      });
      pySkillViewState.lastSrsResult = srsEntry;
      pySkillViewState.failedAttempts = 0;
      pySkillViewState.usedHelp = false;
      pySkillViewState.hintLevel = 0; // Scaffold Fading: reset support level on success

      setIdeTaskSolved(tid, code);

      awardXp(25);

      if (pySkillViewState.sid) setSkillMP(pySkillViewState.sid, 80);
    } else {
      pySkillViewState.failedAttempts = (pySkillViewState.failedAttempts || 0) + 1;
      pySkillViewState.lastSrsResult = null;
    }

    renderNav();
    render();

    return true;
  }

  // Zen IDE Accordion toggler
  const zAcc = e.target.closest('[data-zen-toggle-acc]');
  if (zAcc) {
    const which = zAcc.getAttribute('data-zen-toggle-acc');
    const isSprint = pySkillViewState && pySkillViewState.tab === 'code';
    const targetState = isSprint ? pySkillViewState : practiceHubState;
    if (which === 'slice') {
      targetState.accSliceOpen = !targetState.accSliceOpen;
    } else if (which === 'socrates') {
      targetState.accSocratesOpen = !targetState.accSocratesOpen;
    }
    render();
    return true;
  }
  return false;
}

export function handleClickGroup41(e) {
  // Zen IDE Drawer tabs (Урок курса, Хаб практики, Повтор практики)
  const zTab = e.target.closest('[data-zen-drawer-tab]');
  if (zTab) {
    const tabName = zTab.getAttribute('data-zen-drawer-tab');
    const isPracRev = currentRoute() === '/practice-review' && practiceReviewState && practiceReviewState.active;
    const isSprint = !isPracRev && pySkillViewState && pySkillViewState.tab === 'code';
    const targetState = isPracRev ? practiceReviewState : isSprint ? pySkillViewState : practiceHubState;
    targetState.drawerTab = tabName;
    targetState.drawerCollapsed = false;
    render();
    return true;
  }

  // Zen IDE Drawer toggle
  const zTog = e.target.closest('[data-zen-toggle-drawer]');
  if (zTog) {
    const isPracRev = currentRoute() === '/practice-review' && practiceReviewState && practiceReviewState.active;
    const isSprint = !isPracRev && pySkillViewState && pySkillViewState.tab === 'code';
    const targetState = isPracRev ? practiceReviewState : isSprint ? pySkillViewState : practiceHubState;
    const isCurrentlyCollapsed =
      targetState.drawerCollapsed === undefined || targetState.drawerCollapsed === null
        ? !targetState.runStatus
        : !!targetState.drawerCollapsed;
    targetState.drawerCollapsed = !isCurrentlyCollapsed;
    render();
    return true;
  }

  // Open Task in Zen IDE from Catalog
  const zOpenTask = e.target.closest('[data-open-prac-task]');
  if (zOpenTask) {
    const tid = parseInt(zOpenTask.getAttribute('data-open-prac-task'), 10);
    const curTask = IDE_TASKS_BY_ID[tid];
    if (curTask) {
      practiceHubState.taskId = tid;
      practiceHubState.codeDraft = getIdeDraft(tid, curTask.initialCode);
      practiceHubState.hintLevel = 0;
      practiceHubState.runStatus = null;
      practiceHubState.runOutput = '';
      practiceHubState.viewMode = 'ide';
      savePracticeHubPosState();
      render();
    }
    return true;
  }

  // Back to Catalog from Zen IDE
  const zBackCat = e.target.closest('[data-prac-back-catalog]');
  if (zBackCat) {
    practiceHubState.viewMode = 'catalog';
    savePracticeHubPosState();
    render();
    return true;
  }

  // Practice Hub Next Task
  const zPracNext = e.target.closest('[data-prac-next-task]');
  if (zPracNext) {
    advancePracticeHubNextTask();
    return true;
  }

  const pntask = e.target.closest('[data-py-next-task-btn]');
  if (pntask) {
    advancePySkillFromTask(pntask.getAttribute('data-py-next-task-btn'));
    return true;
  }

  // Переход к следующему конспекту кванта (Конспект 2)
  const toNextNoteBtn = e.target.closest('[data-py-to-next-note]');
  if (toNextNoteBtn) {
    if (pySkillViewState.tab === 'theory' && pySkillViewState.kId) {
      ensureExtendedState();
      if (!state.readNotes.includes(pySkillViewState.kId)) {
        state.readNotes.push(pySkillViewState.kId);
      }
      registerNoteInitialRead(pySkillViewState.kId);
      saveState(state);
    }
    const nextKid = toNextNoteBtn.getAttribute('data-py-to-next-note');
    pySkillViewState.tab = 'theory';
    pySkillViewState.kId = nextKid;
    pySkillViewState.stepIdx = 0;
    pySkillViewState.chunkIdx = 0;
    pySkillViewState.sprintCelebration = null;
    saveReadingPosition();
    render();
    return true;
  }
  return false;
}

export function handleClickGroup42(e) {
  // Переход к рубежному зачёту темы
  const toExamBtn = e.target.closest('[data-py-to-exam]');
  if (toExamBtn) {
    if (pySkillViewState.tab === 'theory' && pySkillViewState.kId) {
      ensureExtendedState();
      if (!state.readNotes.includes(pySkillViewState.kId)) {
        state.readNotes.push(pySkillViewState.kId);
      }
      registerNoteInitialRead(pySkillViewState.kId);
      saveState(state);
    }
    const unitId = toExamBtn.getAttribute('data-py-to-exam') || '';
    const tr = getTrackForSkill(pySkillViewState.sid || '1.1.1');
    pySkillViewState.tab = 'exam';
    pySkillViewState.sprintCelebration = null;
    saveReadingPosition();
    if (unitId) {
      const targetHash = '#' + tr.routePrefix + '/unittest/' + unitId;
      if (location.hash === targetHash) render();
      else location.hash = targetHash;
    } else {
      render();
    }
    return true;
  }

  // Мобильный Bottom Sheet условия задачи (Sticky Problem Anchor)
  if (e.target.closest('[data-open-zen-problem-sheet]')) {
    const sheet = document.getElementById('zen-problem-sheet');
    if (sheet) sheet.classList.add('is-open');
    return true;
  }

  if (e.target.closest('[data-close-zen-problem-sheet]') && !e.target.closest('.zen-problem-sheet')) {
    const sheet = document.getElementById('zen-problem-sheet');
    if (sheet) sheet.classList.remove('is-open');
    return true;
  }

  if (e.target.closest('.zen-problem-sheet-close')) {
    const sheet = document.getElementById('zen-problem-sheet');
    if (sheet) sheet.classList.remove('is-open');
    return true;
  }

  // Открытие шторки-шпаргалки к текущему конспекту
  const openCheatsheetBtn = e.target.closest('[data-zen-open-cheatsheet]');
  if (openCheatsheetBtn) {
    pySkillViewState.drawerTab = 'cheatsheet';
    pySkillViewState.drawerCollapsed = false;
    render();
    return true;
  }
  return false;
}

export function handleClickGroup43(e) {
  // Универсальный обработчик data-py-next-deck (экран завершения колоды карточек)
  const pyNextDeckBtn = e.target.closest('[data-py-next-deck]');
  if (pyNextDeckBtn) {
    const fid = pySkillViewState.fId;
    const sk = PY_SKILLS_BY_ID[pySkillViewState.sid];
    const ownerKid = findOwnerNoteForDeck
      ? findOwnerNoteForDeck(fid, sk) || pySkillViewState.kId
      : pySkillViewState.kId;
    const noteDecks = getMatchingDecksForNote(ownerKid, sk);
    const curDIdx = noteDecks.indexOf(fid);

    if (curDIdx >= 0 && curDIdx + 1 < noteDecks.length) {
      const nextFid = noteDecks[curDIdx + 1];
      pySkillViewState.tab = 'cards';
      pySkillViewState.fId = nextFid;
      pySkillViewState.sessionFid = null;
      pySkillViewState.sessionQueue = null;
      pySkillViewState.sessionPos = 0;
      pySkillViewState.cardIdx = 0;
      pySkillViewState.sessionDone = false;
      pySkillViewState.cardFlipped = false;
      saveReadingPosition();
      render();
      return true;
    } else {
      // Карточки конспекта завершены ➔ Задачи конспекта!
      const noteTasks = getMatchingTasksForNote(ownerKid, sk);
      if (noteTasks.length > 0) {
        const firstTid = noteTasks[0];
        const nextTObj = IDE_TASKS_BY_ID[firstTid];
        pySkillViewState.tab = 'code';
        pySkillViewState.taskId = firstTid;
        pySkillViewState.codeDraft = nextTObj ? getIdeDraft(firstTid, nextTObj.initialCode) : '';
        pySkillViewState.hintLevel = 0;
        pySkillViewState.runStatus = null;
        pySkillViewState.runOutput = '';
        saveReadingPosition();
        render();
        return true;
      } else {
        const kIds = (sk && sk.kIds) || [];
        const curKidx = kIds.indexOf(ownerKid);
        if (curKidx >= 0 && curKidx + 1 < kIds.length) {
          const nextKid = kIds[curKidx + 1];
          pySkillViewState.tab = 'theory';
          pySkillViewState.kId = nextKid;
          pySkillViewState.stepIdx = 0;
          pySkillViewState.chunkIdx = 0;
          saveReadingPosition();
          render();
          return true;
        } else {
          pySkillViewState.tab = 'exam';
          saveReadingPosition();
          render();
          return true;
        }
      }
    }
  }

  // Module Boss Challenge actions

  if (e.target.closest('[data-boss-hint]')) {
    const ed = document.getElementById('boss-code-editor');

    if (ed && ed.value) bossViewState.codeDraft = ed.value;

    bossViewState.hintLevel = Math.min(4, bossViewState.hintLevel + 1);

    render();

    return true;
  }
  return false;
}

export async function handleClickGroup44(e) {
  const bReset = e.target.closest('[data-boss-reset]');
  if (bReset) {
    const tk = bReset.getAttribute('data-boss-reset');

    const boss = MODULE_BOSS_TASKS[tk];

    if (boss) {
      bossViewState.codeDraft = boss.initialCode;

      saveIdeDraft(boss.id, boss.initialCode);

      const ed = document.getElementById('boss-code-editor');

      if (ed) ed.value = boss.initialCode;

      bossViewState.hintLevel = 0;

      bossViewState.runStatus = null;

      render();
    }

    return true;
  }

  const bRun = e.target.closest('[data-boss-run]');
  if (bRun) {
    const tk = bRun.getAttribute('data-boss-run');

    const boss = MODULE_BOSS_TASKS[tk];

    const tr = MASTERY_TRACKS[tk] || MASTERY_TRACKS.python;

    const ed = document.getElementById('boss-code-editor');

    const code = ed && ed.value ? ed.value : bossViewState.codeDraft;

    bossViewState.codeDraft = code;

    saveIdeDraft(boss.id, code);

    bossViewState.runStatus = 'running';

    render();

    const res = await runIdeTaskVerification(boss, code);

    bossViewState.runStatus = res.passed ? 'pass' : 'fail';

    bossViewState.runOutput = res.output;

    if (res.passed) {
      bossViewState.hintLevel = 0; // Scaffold Fading

      setIdeTaskSolved(boss.id, code);

      if (!state.passedBosses.includes(tk)) state.passedBosses.push(tk);

      tr.data.units.forEach((u) => {
        if (!state.passedUnitTests.includes(u.id)) state.passedUnitTests.push(u.id);
      });

      awardXp(100);

      saveState(state);
    }

    render();

    return true;
  }
  return false;
}

export function handleClickGroup45(e) {
  // Sticky Python Accessory Bar token insertion & Consolidation Lab scratchpad runner

  const tokBtn = e.target.closest('[data-insert-token]');
  if (tokBtn) {
    const token = tokBtn.getAttribute('data-insert-token') || '';

    const targetId = tokBtn.getAttribute('data-target-editor') || '';

    const ta = targetId ? document.getElementById(targetId) : document.querySelector('textarea.code-editor');

    if (ta) {
      const start = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length;

      const end = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : ta.value.length;

      const before = ta.value.slice(0, start);

      const after = ta.value.slice(end);

      const isPair = token === '()' || token === '[]' || token === '{}';

      const hasSelection = start !== end;

      let nextPos;

      if (isPair && hasSelection) {
        const selected = ta.value.slice(start, end);

        ta.value = before + token[0] + selected + token[1] + after;

        nextPos = start + 1 + selected.length + 1;
      } else {
        ta.value = before + token + after;

        nextPos = start + (isPair ? 1 : token.length);
      }

      try {
        ta.focus();

        ta.setSelectionRange(nextPos, nextPos);
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      const gutter = document.getElementById(ta.id + '-gutter');

      if (gutter) {
        const lc = Math.max(1, ta.value.split('\n').length);

        const nums = [];

        for (let i = 1; i <= lc; i++) nums.push(i);

        gutter.textContent = nums.join('\n');
      }

      try {
        if (globalThis.Event && ta?.dispatchEvent) {
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      syncActiveEditorDrafts();
    }

    return true;
  }
  return false;
}
