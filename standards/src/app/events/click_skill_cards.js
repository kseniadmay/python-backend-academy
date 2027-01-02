import { getIdeDraft } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { bossViewState, pySkillViewState, state } from '../core/store.js';
import { saveReadingPosition } from '../domain/lesson_engine.js';
import { findOwnerNoteForDeck } from '../domain/note_matching.js';
import { getMatchingDecksForNote, getMatchingTasksForNote } from '../domain/note_srs.js';
import { applyRemNoteCardRating, computeThermodynamicDegreeDelta } from '../domain/srs_thermo.js';
import { ALL_DECKS_COMBINED, PY_SKILLS_BY_ID, setSkillMP } from '../domain/tracks.js';
import { awardXp, triggerSrsDegreeToast, triggerTactileHaptic } from '../domain/tracks_gamification.js';
import { triggerSparksBurst } from '../ui/effects.js';
import { updateThermodynamicPills } from '../ui/srs_header_ui.js';
import { render } from '../views/router.js';
import { patchPySkillCardInPlace } from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillFinishCardsClick(e) {
  // Кнопка перехода с экрана завершения карточек: к следующей теме или в IDE-практику

  const finishCardsBtn = e.target.closest('[data-py-finish-cards-btn]');
  if (finishCardsBtn) {
    pySkillViewState.sprintCelebration = null;

    pySkillViewState.cardFlipped = false;

    const fid = pySkillViewState.fId;

    const sk = pySkillViewState.sid ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null;

    const kIds = sk?.kIds || [];

    const fIds = sk?.fIds || [];

    const curFidx = fid ? fIds.indexOf(fid) : -1;

    const curKidx = pySkillViewState.kId ? kIds.indexOf(pySkillViewState.kId) : -1;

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
      // Все темы и карточки освоены – переход к практике в IDE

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

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillRateCardClick(e) {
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

    const rawRate = prc.getAttribute('data-py-rate-card') || '';

    let rating = parseInt(rawRate, 10);

    if (Number.isNaN(rating)) {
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

    if (ck) {
      wasStudied = state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0;

      if (applyRemNoteCardRating) {
        applyRemNoteCardRating(ck, rating);
      } else {
        state.cardRatings[ck] = rating || 0;
      }
    }

    // Исчерпывающе умная термодинамика памяти (логарифм стабильности без хардкода)
    const earnedDegrees = computeThermodynamicDegreeDelta(ck || '', rating);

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
    if ('requestAnimationFrame' in globalThis) requestAnimationFrame(_schedulePyEffects);
    else setTimeout(_schedulePyEffects, 0);

    if (!wasStudied && earnedDegrees > 0) {
      awardXp(earnedDegrees, prc);
    }

    if (rating === 1) {
      // «Один спасательный круг»: максимум 1 возврат за сессию через 2–3 карточки с раскрытой зацепкой.
      // При повторном «Не знаю» или на последней карточке – без зацикливания, перенос в SRS на завтра.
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

    const fidCards = (fid && ALL_DECKS_COMBINED[fid]?.cards) || [];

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

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillNextDeckClick(e) {
  // Универсальный обработчик data-py-next-deck (экран завершения колоды карточек)
  const pyNextDeckBtn = e.target.closest('[data-py-next-deck]');
  if (pyNextDeckBtn) {
    const fid = pySkillViewState.fId;
    const sk = pySkillViewState.sid ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null;
    const ownerKid =
      (findOwnerNoteForDeck ? findOwnerNoteForDeck(fid, sk) || pySkillViewState.kId : pySkillViewState.kId) || '';
    const noteDecks = getMatchingDecksForNote(ownerKid, sk);
    const curDIdx = fid ? noteDecks.indexOf(fid) : -1;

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
        const kIds = sk?.kIds || [];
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

    if (ed?.value) bossViewState.codeDraft = ed.value;

    bossViewState.hintLevel = Math.min(4, bossViewState.hintLevel + 1);

    render();

    return true;
  }
  return false;
}
