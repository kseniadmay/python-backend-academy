import { STAR_SCENARIOS } from '../../data/boss_tasks.js';
import { TECH_INTERVIEW_CARDS, TECH_INTERVIEW_STAGES } from '../../data/tech_interview_data.js';
import { PY_MASTERY } from '../../data/tracks_bridge.js';
import { playSound } from '../core/audio.js';
import { renderTrustedHtml } from '../core/html.js';
import { getIdeDraft, saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID, runIdeTaskVerification } from '../core/py_runtime.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  cardsHubState,
  isSettingsModalOpen,
  mockInterviewState,
  set_unitTestState,
  state,
  techInterviewState,
  unitTestState,
} from '../core/store.js';
import { patchTiCardFlipInPlace, rerenderTiPreservingScroll } from '../core/sync.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { saveUnitTestDraftState } from '../domain/lesson_engine.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import {
  applyRemNoteCardRating,
  collectDueCardsQueue,
  computeThermodynamicDegreeDelta,
  getSpacedRepetitionStats,
  resetCardsHubDeckRescueState,
  saveCardsHubPosState,
} from '../domain/srs.js';
import {
  ensureEventsModal,
  ensureScheduledEventsState,
  getHrOfferSalary,
  getHrOfferSalaryPhrase,
  getHrPitchTemplate,
  getTechInterviewPoolCards,
  getTechLessonSteps,
  getTechStageCards,
  handleAuthToggleAction,
  propagateInterviewKnownToPath,
  recordTechTurboSrs,
  saveTechInterviewState,
  syncTechLessonProgressOnAdvance,
  syncTechTheorySrsFromCardRating,
} from '../domain/tech_interview_srs.js';
import {
  ALL_DECKS_COMBINED,
  ALL_UNIT_TESTS_COMBINED,
  awardXp,
  getTrackForUnit,
  triggerSrsDegreeToast,
  triggerTactileHaptic,
} from '../domain/tracks.js';
import { showToast, triggerSparksBurst } from '../ui/effects.js';
import { renderNav } from '../ui/navigation.js';
import {
  evaluateStarResponse,
  getMockCandidateTasks,
  resetMockTimer,
  resetStarPitchTimer,
  syncActiveEditorDrafts,
  toggleMockTimer,
  toggleStarPitchTimer,
} from '../views/cards_hub.js';
import { render } from '../views/router.js';
import { openSettingsModal } from '../views/settings_and_search.js';
import { renderEventsModalHTML } from '../views/tech_interview_view.js';
import { animateCardFlip, patchSrsActiveCardInPlace } from './in_place_patches.js';

export function handleClickGroup61(e) {
  const tiLessonRateBtn = e.target.closest('[data-ti-lesson-rate]');
  if (tiLessonRateBtn) {
    const rate = tiLessonRateBtn.getAttribute('data-ti-lesson-rate');
    const cardId = tiLessonRateBtn.getAttribute('data-card-id');
    const stObj =
      TECH_INTERVIEW_STAGES.find((s) => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const curStep = steps[curIdx] || null;
    if (cardId) {
      const isKnow = rate === 'know';
      techInterviewState.knownCards = techInterviewState.knownCards || {};
      techInterviewState.knownCards[cardId] = isKnow;
      recordTechTurboSrs(techInterviewState, `card:${cardId}`, isKnow ? 'good' : 'again', 'card');
      syncTechTheorySrsFromCardRating(
        techInterviewState,
        cardId,
        isKnow ? 'good' : 'again',
        (curStep && curStep.stageId) || (stObj && stObj.id) || '',
        curStep && typeof curStep.theoryIdx === 'number' ? curStep.theoryIdx : -1
      );
    }
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    playSound(rate === 'know' ? 'success' : 'tick');
    render();
    return true;
  }

  const tiOpenNoteBtn = e.target.closest('[data-ti-open-note]');
  if (tiOpenNoteBtn) {
    const stId = tiOpenNoteBtn.getAttribute('data-ti-open-note');
    techInterviewState.subView = 'notes';
    if (stId) techInterviewState.noteStageId = stId;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    render();
    return true;
  }

  const tiNoteStepBtn = e.target.closest('[data-ti-note-step-idx]');
  if (tiNoteStepBtn) {
    const idx = parseInt(tiNoteStepBtn.getAttribute('data-ti-note-step-idx'), 10);
    if (!isNaN(idx) && TECH_INTERVIEW_STAGES[idx]) {
      techInterviewState.subView = 'notes';
      techInterviewState.noteStageId = TECH_INTERVIEW_STAGES[idx].id;
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      render();
    }
    return true;
  }

  if (e.target.closest('[data-ti-prev-note]')) {
    const curIdx = TECH_INTERVIEW_STAGES.findIndex((st) => st.id === techInterviewState.noteStageId);
    if (curIdx > 0) {
      techInterviewState.noteStageId = TECH_INTERVIEW_STAGES[curIdx - 1].id;
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      render();
    }
    return true;
  }

  const tiToggleNoteDoneBtn = e.target.closest('[data-ti-toggle-note-done]');
  if (tiToggleNoteDoneBtn) {
    const stId = tiToggleNoteDoneBtn.getAttribute('data-ti-toggle-note-done');
    techInterviewState.readNotes = techInterviewState.readNotes || {};
    techInterviewState.readNotes[stId] = !techInterviewState.readNotes[stId];
    saveTechInterviewState(techInterviewState);
    playSound(techInterviewState.readNotes[stId] ? 'success' : 'tick');
    render();
    return true;
  }

  const tiToggleDoneBtn = e.target.closest('[data-ti-toggle-stage-done]');
  if (tiToggleDoneBtn) {
    const stId = tiToggleDoneBtn.getAttribute('data-ti-toggle-stage-done');
    techInterviewState.completedStages = techInterviewState.completedStages || {};
    techInterviewState.completedStages[stId] = !techInterviewState.completedStages[stId];
    saveTechInterviewState(techInterviewState);
    playSound(techInterviewState.completedStages[stId] ? 'success' : 'tick');
    rerenderTiPreservingScroll();
    return true;
  }
  return false;
}

export function handleClickGroup62(e) {
  const tiOpenStageCardsBtn = e.target.closest('[data-ti-open-stage-cards]');
  if (tiOpenStageCardsBtn) {
    const stId = tiOpenStageCardsBtn.getAttribute('data-ti-open-stage-cards') || 'all';
    const rawCardIdx = tiOpenStageCardsBtn.getAttribute('data-ti-card-idx');
    const hasCardIdx = rawCardIdx !== null && rawCardIdx !== '' && !isNaN(Number(rawCardIdx));
    techInterviewState.subView = 'cards';
    techInterviewState.selectedStageId = stId;
    if (hasCardIdx && stId !== 'all') {
      const stageCards = getTechStageCards(stId);
      const targetIdx = Math.max(0, Math.min(stageCards.length - 1, Number(rawCardIdx)));
      techInterviewState.cardOrder = stageCards.map((c) => c.id);
      techInterviewState.cardIndex = targetIdx;
    } else {
      techInterviewState.cardOrder = null;
      techInterviewState.cardIndex = 0;
    }
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    render();
    return true;
  }

  if (e.target.closest('[data-ti-toggle-hide-path]')) {
    techInterviewState.hidePathKnown = !techInterviewState.hidePathKnown;
    techInterviewState.cardOrder = null;
    techInterviewState.cardIndex = 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  if (e.target.closest('[data-ti-toggle-filters]')) {
    techInterviewState._filtersOpen = !techInterviewState._filtersOpen;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  const tiFilterBtn = e.target.closest('[data-ti-filter]');
  if (tiFilterBtn) {
    const prevScrollEl = document.querySelector('.ti-filter-scroll');
    const savedScrollLeft = prevScrollEl ? prevScrollEl.scrollLeft : 0;
    const targetStageId = tiFilterBtn.getAttribute('data-ti-filter') || 'all';
    techInterviewState.selectedStageId = targetStageId;
    techInterviewState.cardOrder = null;
    techInterviewState.cardIndex = 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    render();
    const nextScrollEl = document.querySelector('.ti-filter-scroll');
    if (nextScrollEl) {
      nextScrollEl.scrollLeft = savedScrollLeft;
      const activeChip = nextScrollEl.querySelector(`[data-ti-filter="${targetStageId}"]`);
      if (activeChip && activeChip?.scrollIntoView) {
        try {
          activeChip.scrollIntoView({ inline: 'nearest', block: 'nearest' });
        } catch (_e) {
          logRuntimeWarning('events/click_main', _e);
        }
      }
    }
    return true;
  }

  if (e.target.closest('[data-ti-flip]')) {
    techInterviewState.cardFlipped = !techInterviewState.cardFlipped;
    saveTechInterviewState(techInterviewState);
    playSound('flip');
    if (!patchTiCardFlipInPlace(techInterviewState.cardFlipped)) {
      rerenderTiPreservingScroll();
    }
    return true;
  }

  if (e.target.closest('[data-ti-prev]')) {
    if (techInterviewState.cardIndex > 0) techInterviewState.cardIndex--;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    render();
    return true;
  }

  if (e.target.closest('[data-ti-next]')) {
    const pool = getTechInterviewPoolCards(false);
    if (techInterviewState.cardIndex < pool.length - 1) techInterviewState.cardIndex++;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    render();
    return true;
  }
  return false;
}

export function handleClickGroup63(e) {
  const tiGotoCardBtn = e.target.closest('[data-ti-goto-card]');
  if (tiGotoCardBtn) {
    techInterviewState.cardIndex = parseInt(tiGotoCardBtn.getAttribute('data-ti-goto-card'), 10) || 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    render();
    return true;
  }

  if (e.target.closest('[data-ti-restart-cards]') || e.target.closest('[data-ti-shuffle-cards]')) {
    getTechInterviewPoolCards(true);
    techInterviewState.cardIndex = 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    render();
    return true;
  }

  const tiRateBtn = e.target.closest('[data-ti-rate]');
  if (tiRateBtn) {
    const cardId = tiRateBtn.getAttribute('data-card-id');
    const rateKind = tiRateBtn.getAttribute('data-ti-rate');
    const isKnown = rateKind === 'know';
    techInterviewState.knownCards = techInterviewState.knownCards || {};
    techInterviewState.cardRatings = techInterviewState.cardRatings || {};
    techInterviewState.knownCards[cardId] = isKnown;
    techInterviewState.cardRatings[cardId] = isKnown ? 3 : 1;
    if (cardId) {
      recordTechTurboSrs(techInterviewState, `card:${cardId}`, isKnown ? 'good' : 'again', 'card');
      const syncRes = syncTechTheorySrsFromCardRating(techInterviewState, cardId, isKnown ? 'good' : 'again');
      if (syncRes && syncRes.newlyTriggered) {
        showToast('Конспект по этой теме добавлен в SRS на разбор ошибок', 'info');
      }
    }
    if (isKnown) {
      const tiCard = TECH_INTERVIEW_CARDS !== undefined ? TECH_INTERVIEW_CARDS.find((c) => c.id === cardId) : null;
      if (tiCard) propagateInterviewKnownToPath(tiCard);
    }
    playSound('rate', isKnown ? 3 : 1);
    const pool = getTechInterviewPoolCards(false);
    if (techInterviewState.cardIndex >= pool.length - 1) {
      techInterviewState.sprintFinished = true;
      playSound('success');
    } else {
      techInterviewState.cardIndex++;
      techInterviewState.cardFlipped = false;
    }
    saveTechInterviewState(techInterviewState);
    render();
    return true;
  }

  if (e.target.closest('[data-open-events-modal]')) {
    const modalEl = ensureEventsModal();
    renderTrustedHtml(modalEl, renderEventsModalHTML());
    modalEl.style.display = 'flex';
    return true;
  }

  if (e.target.closest('[data-close-events-modal]')) {
    const modalEl = ensureEventsModal();
    modalEl.style.display = 'none';
    return true;
  }

  const setActEv = e.target.closest('[data-set-active-event]');
  if (setActEv) {
    const evId = setActEv.getAttribute('data-set-active-event');
    const events = ensureScheduledEventsState();
    events.forEach((x) => {
      x.active = x.id === evId;
    });
    saveState(state);
    const modalEl = ensureEventsModal();
    renderTrustedHtml(modalEl, renderEventsModalHTML());
    render();
    return true;
  }

  const compEv = e.target.closest('[data-complete-event]');
  if (compEv) {
    const evId = compEv.getAttribute('data-complete-event');
    const events = ensureScheduledEventsState();
    const target = events.find((x) => x.id === evId);
    if (target) {
      target.completed = true;
      target.active = false;
    }
    saveState(state);
    const modalEl = ensureEventsModal();
    renderTrustedHtml(modalEl, renderEventsModalHTML());
    render();
    return true;
  }
  return false;
}

export function handleClickGroup64(e) {
  const delEv = e.target.closest('[data-delete-event]');
  if (delEv) {
    const evId = delEv.getAttribute('data-delete-event');
    state.scheduledEvents = (state.scheduledEvents || []).filter((x) => x.id !== evId);
    saveState(state);
    const modalEl = ensureEventsModal();
    renderTrustedHtml(modalEl, renderEventsModalHTML());
    render();
    return true;
  }

  if (e.target.closest('[data-add-event]')) {
    const typeEl = document.getElementById('new-ev-type');
    const compEl = document.getElementById('new-ev-company');
    const titleEl = document.getElementById('new-ev-title');
    const presetEl = document.getElementById('new-ev-time-preset');
    const hours = parseInt(presetEl ? presetEl.value : '48', 10) || 48;
    const newEv = {
      id: 'ev-' + Date.now(),
      title: titleEl && titleEl.value ? titleEl.value.trim() : 'HR-скрининг',
      company: compEl && compEl.value ? compEl.value.trim() : 'IT-компания',
      type: typeEl && typeEl.value ? typeEl.value : 'hr',
      date: Date.now() + hours * 3600 * 1000,
      active: true,
      completed: false,
    };
    const events = ensureScheduledEventsState();
    events.forEach((x) => {
      x.active = false;
    });
    events.unshift(newEv);
    saveState(state);
    const modalEl = ensureEventsModal();
    modalEl.style.display = 'none';
    render();
    return true;
  }

  const hrLvlBtn = e.target.closest('[data-hr-lvl]');
  if (hrLvlBtn) {
    mockInterviewState._hrSalaryTouched = true;
    mockInterviewState.hrOfferLvl = hrLvlBtn.getAttribute('data-hr-lvl');
    if (mockInterviewState.hrOfferLvl === 'junior') mockInterviewState.hrOfferSalary = 75000;
    else if (mockInterviewState.hrOfferLvl === 'junior_plus') mockInterviewState.hrOfferSalary = 95000;
    else if (mockInterviewState.hrOfferLvl === 'middle') mockInterviewState.hrOfferSalary = 125000;
    render();
    return true;
  }

  if (e.target.closest('[data-hr-filter-pitch]')) {
    mockInterviewState.hrSubTab = 'terms';
    mockInterviewState.hrTermFilter = 'pitch';
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    render();
    return true;
  }

  if (e.target.closest('[data-auth-action="toggle"]')) {
    handleAuthToggleAction();
    return true;
  }

  const personaBtn = e.target.closest('[data-hr-pitch-persona]');
  if (personaBtn) {
    const pType = personaBtn.getAttribute('data-hr-pitch-persona');
    const ed = document.getElementById('hr-pitch-editor');
    const newText = getHrPitchTemplate(pType === 'masc');
    mockInterviewState.hrPitchText = newText;
    state.hrPitchText = newText;
    saveState(state);
    if (ed) ed.value = newText;
    const statsEl = document.getElementById('hr-pitch-stats');
    if (statsEl) {
      const wc = newText.trim().split(/\s+/).length;
      const sec = Math.round((wc / 120) * 60);
      renderTrustedHtml(
        statsEl,
        `<span>Слов: <b class="u-ink">${wc}</b></span> · <span>~<b class="u-ink">${sec}</b> сек</span>`
      );
    }
    render();
    return true;
  }

  if (e.target.closest('[data-copy-salary-phrase]')) {
    const salary = getHrOfferSalary();
    const phrase = getHrOfferSalaryPhrase(salary);
    navigator.clipboard
      .writeText(phrase)
      .then(() => {
        const btn = e.target.closest('[data-copy-salary-phrase]');
        if (btn) {
          const oldText = btn.textContent;
          btn.textContent = '✓ Скопировано в буфер!';
          setTimeout(() => {
            btn.textContent = oldText;
          }, 2000);
        }
      })
      .catch((err) => logRuntimeWarning('events/click_interview', err));
    return true;
  }
  return false;
}

export function handleClickGroup65(e) {
  if (e.target.closest('[data-paste-pitch-template]')) {
    const tpl = getHrPitchTemplate(false);
    mockInterviewState.hrPitchText = tpl;
    state.hrPitchText = tpl;
    saveState(state);
    const ed = document.getElementById('hr-pitch-editor');
    if (ed) ed.value = tpl;
    render();
    return true;
  }

  const mTab = e.target.closest('[data-mock-tab]');
  if (mTab) {
    syncActiveEditorDrafts();

    mockInterviewState.tab = mTab.getAttribute('data-mock-tab');

    render();

    return true;
  }

  if (e.target.closest('[data-mock-timer-toggle]')) {
    toggleMockTimer();
    return true;
  }

  if (e.target.closest('[data-mock-timer-reset]')) {
    resetMockTimer();
    return true;
  }

  if (e.target.closest('[data-star-pitch-toggle]')) {
    toggleStarPitchTimer();
    return true;
  }

  if (e.target.closest('[data-star-pitch-reset]')) {
    resetStarPitchTimer();
    return true;
  }

  if (e.target.closest('[data-mock-random-task]')) {
    const pool = getMockCandidateTasks();

    const rTask = pool[Math.floor(Math.random() * pool.length)] || IDE_TASKS[0];

    mockInterviewState.taskId = rTask.id;

    mockInterviewState.codeDraft = getIdeDraft(rTask.id, rTask.initialCode);

    const ed = document.getElementById('mock-code-editor');

    if (ed) ed.value = mockInterviewState.codeDraft;

    mockInterviewState.hintLevel = 0;

    mockInterviewState.runStatus = null;

    mockInterviewState.runOutput = '';

    render();

    return true;
  }

  if (e.target.closest('[data-mock-hint]')) {
    const ed = document.getElementById('mock-code-editor');

    if (ed && ed.value) mockInterviewState.codeDraft = ed.value;

    mockInterviewState.hintLevel = Math.min(4, mockInterviewState.hintLevel + 1);

    render();

    return true;
  }
  return false;
}

export async function handleClickGroup66(e) {
  const mReset = e.target.closest('[data-mock-reset]');
  if (mReset) {
    const tid = parseInt(mReset.getAttribute('data-mock-reset'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if (tObj) {
      mockInterviewState.codeDraft = tObj.initialCode;

      saveIdeDraft(tid, tObj.initialCode);

      const ed = document.getElementById('mock-code-editor');

      if (ed) ed.value = tObj.initialCode;

      mockInterviewState.hintLevel = 0;

      mockInterviewState.runStatus = null;

      render();
    }

    return true;
  }

  const mockDrawerTabBtn = e.target.closest('[data-mock-drawer-tab]');
  if (mockDrawerTabBtn) {
    mockInterviewState.liveDrawerTab = mockDrawerTabBtn.getAttribute('data-mock-drawer-tab') || 'tests';
    mockInterviewState.liveDrawerCollapsed = false;
    render();
    return true;
  }

  const mockDrawerTogBtn = e.target.closest('[data-mock-drawer-toggle]');
  if (mockDrawerTogBtn) {
    const curCol =
      mockInterviewState.liveDrawerCollapsed === undefined || mockInterviewState.liveDrawerCollapsed === null
        ? !mockInterviewState.runStatus
        : !!mockInterviewState.liveDrawerCollapsed;
    mockInterviewState.liveDrawerCollapsed = !curCol;
    render();
    return true;
  }

  const mRun = e.target.closest('[data-mock-run]');
  if (mRun) {
    const tid = parseInt(mRun.getAttribute('data-mock-run'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('mock-code-editor');

    const code = ed && ed.value ? ed.value : mockInterviewState.codeDraft;

    mockInterviewState.codeDraft = code;

    saveIdeDraft(tid, code);

    mockInterviewState.runStatus = 'running';
    mockInterviewState.liveDrawerTab = 'tests';
    mockInterviewState.liveDrawerCollapsed = false;

    render();

    const res = await runIdeTaskVerification(tObj, code);

    mockInterviewState.runStatus = res.passed ? 'pass' : 'fail';

    mockInterviewState.runOutput = res.output;

    if (res.passed) {
      mockInterviewState.hintLevel = 0; // Scaffold Fading

      recordTaskSrsReview(tid, { failedAttempts: 0, usedHelp: false });

      setIdeTaskSolved(tid, code);

      state.mockCompletedCount = (state.mockCompletedCount || 0) + 1;

      awardXp(40);

      saveState(state);

      renderNav();
    }

    render();

    return true;
  }
  return false;
}

export function handleClickGroup67(e) {
  const stScen = e.target.closest('[data-star-scenario]');
  if (stScen) {
    syncActiveEditorDrafts();

    const prevId = mockInterviewState.starScenarioId;

    if (prevId) {
      const prevStar = {
        s: mockInterviewState.starS,

        t: mockInterviewState.starT,

        a: mockInterviewState.starA,

        r: mockInterviewState.starR,
      };

      mockInterviewState.starDraftsByScenario[prevId] = prevStar;

      state.starDrafts[prevId] = prevStar;
    }

    const nextId = stScen.getAttribute('data-star-scenario');

    mockInterviewState.starScenarioId = nextId;

    const saved = mockInterviewState.starDraftsByScenario[nextId] ||
      state.starDrafts[nextId] || { s: '', t: '', a: '', r: '' };

    mockInterviewState.starS = saved.s;

    mockInterviewState.starT = saved.t;

    mockInterviewState.starA = saved.a;

    mockInterviewState.starR = saved.r;

    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if (sEl) sEl.value = saved.s;

    if (tEl) tEl.value = saved.t;

    if (aEl) aEl.value = saved.a;

    if (rEl) rEl.value = saved.r;

    mockInterviewState.starEval = null;

    saveState(state);

    render();

    return true;
  }
  return false;
}

export function handleClickGroup68(e) {
  if (e.target.closest('[data-star-fill-demo]')) {
    const curScen = STAR_SCENARIOS.find((x) => x.id === mockInterviewState.starScenarioId) || STAR_SCENARIOS[0];

    const demo = curScen.demo || STAR_SCENARIOS[0].demo;

    mockInterviewState.starS = demo.s;

    mockInterviewState.starT = demo.t;

    mockInterviewState.starA = demo.a;

    mockInterviewState.starR = demo.r;

    const demoStar = { s: demo.s, t: demo.t, a: demo.a, r: demo.r };

    mockInterviewState.starDraftsByScenario[curScen.id] = demoStar;

    state.starDrafts[curScen.id] = demoStar;

    saveState(state);

    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if (sEl) sEl.value = demo.s;

    if (tEl) tEl.value = demo.t;

    if (aEl) aEl.value = demo.a;

    if (rEl) rEl.value = demo.r;

    mockInterviewState.starEval = evaluateStarResponse(
      mockInterviewState.starS,
      mockInterviewState.starT,
      mockInterviewState.starA,
      mockInterviewState.starR
    );

    render();

    return true;
  }

  if (e.target.closest('[data-star-evaluate]')) {
    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if (sEl && sEl.value) mockInterviewState.starS = sEl.value;

    if (tEl && tEl.value) mockInterviewState.starT = tEl.value;

    if (aEl && aEl.value) mockInterviewState.starA = aEl.value;

    if (rEl && rEl.value) mockInterviewState.starR = rEl.value;

    if (mockInterviewState.starScenarioId) {
      const curStar = {
        s: mockInterviewState.starS,
        t: mockInterviewState.starT,
        a: mockInterviewState.starA,
        r: mockInterviewState.starR,
      };

      mockInterviewState.starDraftsByScenario[mockInterviewState.starScenarioId] = curStar;

      state.starDrafts[mockInterviewState.starScenarioId] = curStar;
    }

    const ev = evaluateStarResponse(
      mockInterviewState.starS,
      mockInterviewState.starT,
      mockInterviewState.starA,
      mockInterviewState.starR
    );

    mockInterviewState.starEval = ev;

    if (ev.passed) {
      state.mockCompletedCount = (state.mockCompletedCount || 0) + 1;

      awardXp(30);
    }

    saveState(state);

    render();

    return true;
  }
  return false;
}

export function handleClickGroup69(e) {
  // Unit Test start modal actions («Готовы начать тест?»)

  if (e.target.closest('[data-ut-start]') && unitTestState) {
    unitTestState.started = true;

    render();

    return true;
  }

  if (e.target.closest('[data-ut-always-skip]')) {
    ensureExtendedState();

    state.utSkipStartModal = true;

    saveState(state);

    if (unitTestState) unitTestState.started = true;

    render();

    return true;
  }

  if (e.target.closest('[data-ut-toggle-explain]')) {
    ensureExtendedState();

    state.utShowExplanations = !state.utShowExplanations;

    saveState(state);

    if (isSettingsModalOpen) openSettingsModal();

    render();

    return true;
  }

  if (e.target.closest('[data-ut-toggle-skipmodal]')) {
    ensureExtendedState();

    state.utSkipStartModal = !state.utSkipStartModal;

    saveState(state);

    if (isSettingsModalOpen) openSettingsModal();

    render();

    return true;
  }

  // Unit Test actions (двухфазный выбор: подумать -> подтвердить)

  const utAns = e.target.closest('[data-ut-ans]');
  if (utAns && unitTestState && !unitTestState.revealed) {
    unitTestState.pending = parseInt(utAns.getAttribute('data-ut-ans'), 10);

    render();

    return true;
  }

  if (e.target.closest('[data-ut-confirm]') && unitTestState && typeof unitTestState.pending === 'number') {
    unitTestState.answers[unitTestState.idx] = unitTestState.pending;

    unitTestState.revealed = true;

    saveUnitTestDraftState();

    render();

    return true;
  }
  return false;
}

export function handleClickGroup70(e) {
  if (e.target.closest('[data-ut-prev]') && unitTestState && unitTestState.idx > 0) {
    unitTestState.idx--;

    unitTestState.revealed = unitTestState.answers[unitTestState.idx] !== undefined;

    saveUnitTestDraftState();

    render();

    return true;
  }

  if (e.target.closest('[data-ut-next]') && unitTestState) {
    const tr = getTrackForUnit(unitTestState.unitId, unitTestState.trackKey);

    const isCourse = unitTestState.unitId === 'course';

    let qLen = 0;

    let questions = [];

    if (isCourse) {
      Object.values(tr.data.unitTests).forEach((ut) => {
        questions = questions.concat(ut.questions.slice(0, 2));
      });

      qLen = questions.length;
    } else {
      questions = (
        ALL_UNIT_TESTS_COMBINED[unitTestState.unitId] ||
        tr.data.unitTests[unitTestState.unitId] ||
        PY_MASTERY.unitTests['1.1']
      ).questions;

      qLen = questions.length;
    }

    if (unitTestState.idx + 1 < qLen) {
      unitTestState.idx++;

      unitTestState.revealed = false;

      saveUnitTestDraftState();
    } else {
      unitTestState.finished = true;

      const score = questions.filter((q, i) => unitTestState.answers[i] === q.correct).length;

      if (score / qLen >= 0.75) {
        awardXp(50);

        if (isCourse) {
          tr.data.units.forEach((u) => {
            if (!state.passedUnitTests.includes(u.id)) state.passedUnitTests.push(u.id);
          });
        } else {
          if (!state.passedUnitTests.includes(unitTestState.unitId)) state.passedUnitTests.push(unitTestState.unitId);
        }

        saveState(state);
      }

      saveUnitTestDraftState();
    }

    render();

    return true;
  }

  const utRest = e.target.closest('[data-ut-restart]');
  if (utRest) {
    const uid = utRest.getAttribute('data-ut-restart');

    const tKey = (unitTestState && unitTestState.trackKey) || 'python';

    set_unitTestState({
      stateKey: tKey + ':' + uid,
      unitId: uid,
      trackKey: tKey,
      idx: 0,
      answers: [],
      revealed: false,
      finished: false,
    });

    saveUnitTestDraftState();

    render();

    return true;
  }
  return false;
}

export function handleClickGroup71(e) {
  // Global Flashcards Hub actions

  const hGotoCard = e.target.closest('[data-hub-goto-card]');
  if (hGotoCard) {
    const targetCard = parseInt(hGotoCard.getAttribute('data-hub-goto-card'), 10) || 0;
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
    const targetDue = parseInt(hGotoDue.getAttribute('data-hub-goto-due'), 10) || 0;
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

export function handleClickGroup72(e) {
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
      hRescue.getAttribute('data-hub-rescue') ||
      (cardsHubState.dueMode
        ? cardsHubState.dueQueue && cardsHubState.dueQueue[cardsHubState.duePos]
          ? cardsHubState.dueQueue[cardsHubState.duePos].deckId +
            ':' +
            cardsHubState.dueQueue[cardsHubState.duePos].cardIdx
          : ''
        : cardsHubState.deckId + ':' + (cardsHubState.cardIdx || 0));

    if (curKey) {
      if (cardsHubState.rescueCardKey === curKey) {
        delete cardsHubState.rescueCardKey;
      } else {
        cardsHubState.rescueCardKey = curKey;
      }

      render();

      return true;
    }
  }
  return false;
}

export function handleClickGroup73(e) {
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
    if (hubTurnBackBtn && hubTurnBackBtn?.blur) {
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
  if (globalThis.requestAnimationFrame) requestAnimationFrame(run);
  else setTimeout(run, 0);
}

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
    applyRemNoteCardRating(ck, r);
    const earnedDegrees = computeThermodynamicDegreeDelta(ck, r);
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
      const shifted = {};
      Object.keys(cardsHubState.reviewedDueIndices).forEach((k) => {
        const n = parseInt(k, 10);
        if (!Number.isNaN(n) && cardsHubState.reviewedDueIndices[k]) shifted[n >= insertIdx ? n + 1 : n] = true;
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

function handleFreeDeckCardRate(hRate, r, rSound, e) {
  let ckFree = null;
  if (cardsHubState.deckId) {
    cardsHubState.reviewedCardIndices = cardsHubState.reviewedCardIndices || {};
    cardsHubState.reviewedCardIndices[cardsHubState.cardIdx || 0] = true;
    ckFree = `${cardsHubState.deckId}:${cardsHubState.cardIdx || 0}`;
    applyRemNoteCardRating(ckFree, r);
  }
  const earnedXpFree = computeThermodynamicDegreeDelta(ckFree, r);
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

export function handleClickGroup74(e) {
  const hRate = e.target.closest('[data-hub-rate]');
  if (!hRate) return false;
  uiSession.cardRateFlipGuardUntil = Date.now() + 35;
  const rawRate = hRate.getAttribute('data-hub-rate');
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

export function handleClickGroup75(e) {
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
    } else if (srsStats && srsStats.dueDecks && srsStats.dueDecks.length > 0) {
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
