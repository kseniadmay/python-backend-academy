import { TECH_INTERVIEW_CARDS, TECH_INTERVIEW_STAGES } from '../../data/chunks_bridge.js';
import { playSound } from '../core/audio.js';
import { html, renderHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { mockInterviewState, state, techInterviewState } from '../core/store.js';
import { patchTiCardFlipInPlace, rerenderTiPreservingScroll } from '../core/sync.js';
import { handleAuthToggleAction } from '../domain/auth_profile.js';
import { getTechLessonSteps, getTechStageCards } from '../domain/tech_interview_helpers.js';
import {
  ensureEventsModal,
  ensureScheduledEventsState,
  syncTechLessonProgressOnAdvance,
} from '../domain/tech_interview_lessons.js';
import {
  recordTechTurboSrs,
  saveTechInterviewState,
  syncTechTheorySrsFromCardRating,
} from '../domain/tech_interview_srs.js';
import {
  getHrOfferSalary,
  getHrOfferSalaryPhrase,
  getHrPitchTemplate,
  getTechInterviewPoolCards,
  propagateInterviewKnownToPath,
} from '../domain/tech_interview_sync.js';
import { showToast } from '../ui/effects.js';
import { renderLazyEventsModalHTML as renderEventsModalHTML } from '../views/lazy_views.js';
import { render } from '../views/router.js';
/** @param {any} e */
export function handleTechInterviewLessonRateClick(e) {
  if (!techInterviewState) return false;
  const tiLessonRateBtn = e.target.closest('[data-ti-lesson-rate]');
  if (tiLessonRateBtn) {
    const rate = tiLessonRateBtn.getAttribute('data-ti-lesson-rate');
    const cardId = tiLessonRateBtn.getAttribute('data-card-id');
    const tiStageId = techInterviewState.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiStageId) || TECH_INTERVIEW_STAGES[0];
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
    const tiNoteStageId = techInterviewState.noteStageId;
    const curIdx = TECH_INTERVIEW_STAGES.findIndex((st) => st.id === tiNoteStageId);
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

/** @param {any} e */
export function handleTechInterviewStageFiltersClick(e) {
  if (!techInterviewState) return false;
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

/** @param {any} e */
export function handleTechInterviewCardDeckControlsClick(e) {
  if (!techInterviewState) return false;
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
    renderHtml(modalEl, renderEventsModalHTML());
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
    renderHtml(modalEl, renderEventsModalHTML());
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
    renderHtml(modalEl, renderEventsModalHTML());
    render();
    return true;
  }
  return false;
}

/** @param {any} e */
export function handleHrEventCrudAndLevelClick(e) {
  const delEv = e.target.closest('[data-delete-event]');
  if (delEv) {
    const evId = delEv.getAttribute('data-delete-event');
    state.scheduledEvents = (state.scheduledEvents || []).filter((x) => x.id !== evId);
    saveState(state);
    const modalEl = ensureEventsModal();
    renderHtml(modalEl, renderEventsModalHTML());
    render();
    return true;
  }

  if (e.target.closest('[data-add-event]')) {
    const typeEl = document.getElementById('new-ev-type');
    const compEl = document.getElementById('new-ev-company');
    const titleEl = document.getElementById('new-ev-title');
    const presetEl = document.getElementById('new-ev-time-preset');
    const hours = parseInt((presetEl && presetEl.value) || '48', 10) || 48;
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
      renderHtml(
        statsEl,
        html`<span>Слов: <b class="u-ink">${wc}</b></span> · <span>~<b class="u-ink">${sec}</b> сек</span>`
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

export {
  handleCardsHubCardJumpClick,
  handleCardsHubDeckCycleClick,
  handleCardsHubFlipAndTurnBackClick,
  handleCardsHubPrevCardClick,
  handleCardsHubRateCardClick,
} from './click_cards_hub.js';
export {
  handleMockDrawerAndResetClick,
  handleMockTabAndTimerClick,
  handleStarFillDemoClick,
  handleStarScenarioSelectClick,
  handleUnitTestNavButtonsClick,
  handleUnitTestStartAndExplainClick,
} from './click_mock_and_ut.js';
