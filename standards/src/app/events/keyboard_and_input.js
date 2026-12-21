/**
 * Обработчики клавиатуры, change/input/scroll, первичная загрузка SPA и делегирование UI.
 */
import { MODULE_BOSS_TASKS } from '../../data/boss_tasks.js';
import { playSound } from '../core/audio.js';
import { renderTrustedHtml } from '../core/html.js';
import { getIdeDraft, saveIdeDraft, saveState } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  bossViewState,
  cardsHubState,
  isSettingsModalOpen,
  lessonState,
  mockInterviewState,
  practiceHubState,
  practiceReviewState,
  pySkillViewState,
  state,
  techInterviewState,
} from '../core/store.js';
import { loadAuthAndPrivateProfile, runSilentUiRerender } from '../core/sync.js';
import { isLightThemeActive, toggleTheme } from '../core/theme.js';
import { saveLessonDraftState, savePracticeHubPosState } from '../domain/lesson_engine.js';
import { resetCardsHubDeckRescueState, saveCardsHubPosState } from '../domain/srs.js';
import {
  getHrOfferSalaryPhrase,
  getTechInterviewPoolCards,
  hydrateCachedPrivateProfileSync,
  saveTechInterviewState,
} from '../domain/tech_interview_srs.js';
import {
  ensureTracksLoaded,
  isTrackLoaded,
  prefetchActiveTrackInBackground,
  resolveRequiredTracksForRoute,
} from '../domain/track_loader.js';
import { closeFinaleModal, openFinaleDiplomaModal, openFinalePortalModal } from '../ui/effects.js';
import { closeMobileDrawer, renderNav } from '../ui/navigation.js';
import { checkHorizonBeacon, closeSilkSheet } from '../ui/silk_sheet.js';
import { closeIdeNoteModal } from '../ui/zen_ide.js';
import { getMockCandidateTasks, syncActiveEditorDrafts } from '../views/cards_hub.js';
import { closeEchelonTriumphModal, setDashTrackFilter } from '../views/dashboard.js';
import { currentRoute, render } from '../views/router.js';
import {
  closeQuickSearchModal,
  closeSettingsModal,
  importAndMergeBackupJsonString,
  openQuickSearchModal,
} from '../views/settings_and_search.js';
import { focusMatrixSrs, searchMatrixSkills, setMatrixHeatMode } from '../views/skill_matrix.js';
import { buildHrOfferTaxBreakdownHTML } from '../views/tech_interview_view.js';
import { animateCardFlip } from './in_place_patches.js';

function handleTechCardsKeydown(e) {
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return false;
  if (e.code === 'Space') {
    e.preventDefault();
    techInterviewState.cardFlipped = !techInterviewState.cardFlipped;
    playSound('flip');
    saveTechInterviewState(techInterviewState);
    render();
    return true;
  }
  if (['1', '2'].includes(e.key) && techInterviewState.cardFlipped) {
    e.preventDefault();
    document.querySelector(`[data-ti-rate="${e.key === '2' ? 'know' : 'repeat'}"]`)?.click();
    return true;
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    const pool = getTechInterviewPoolCards(false);
    if (techInterviewState.cardIndex < pool.length - 1) {
      techInterviewState.cardIndex++;
      techInterviewState.cardFlipped = false;
      saveTechInterviewState(techInterviewState);
      render();
    }
    return true;
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    if (techInterviewState.cardFlipped) {
      techInterviewState.cardFlipped = false;
      saveTechInterviewState(techInterviewState);
      render();
    } else if (techInterviewState.cardIndex > 0) {
      techInterviewState.cardIndex--;
      techInterviewState.cardFlipped = false;
      saveTechInterviewState(techInterviewState);
      render();
    }
    return true;
  }
  if (e.key === 'Escape' && techInterviewState.cardFlipped) {
    e.preventDefault();
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    render();
    return true;
  }
  return false;
}

function handleHrTermsKeydown(e) {
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return false;
  if (e.code === 'Space') {
    e.preventDefault();
    mockInterviewState.hrTermFlipped = !mockInterviewState.hrTermFlipped;
    playSound('flip');
    render();
    return true;
  }
  if (['1', '2'].includes(e.key) && mockInterviewState.hrTermFlipped) {
    e.preventDefault();
    document.querySelector(`[data-hr-rate="${e.key === '2' ? '3' : '1'}"]`)?.click();
    return true;
  }
  if (['h', 'H', 'р', 'Р'].includes(e.key)) {
    e.preventDefault();
    document.querySelector('.hr-top-theses-btn')?.click();
    return true;
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    mockInterviewState.hrTermIndex++;
    mockInterviewState.hrTermFlipped = false;
    render();
    return true;
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    if (mockInterviewState.hrTermFlipped) {
      mockInterviewState.hrTermFlipped = false;
      render();
    } else if (mockInterviewState.hrTermIndex > 0) {
      mockInterviewState.hrTermIndex--;
      mockInterviewState.hrTermFlipped = false;
      render();
    }
    return true;
  }
  if (e.key === 'Escape' && mockInterviewState.hrTermFlipped) {
    e.preventDefault();
    mockInterviewState.hrTermFlipped = false;
    render();
    return true;
  }
  return false;
}

function handleScreeningAndSearchKeydown(e) {
  const activeModeTab = e.target?.closest ? e.target.closest('.screening-mode-tab') : null;
  if (activeModeTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
    e.preventDefault();
    const curMode = activeModeTab.getAttribute('data-screening-mode') || 'hr';
    const nextMode = e.key === 'Home' ? 'hr' : e.key === 'End' ? 'tech' : curMode === 'hr' ? 'tech' : 'hr';
    techInterviewState.activeMode = nextMode;
    saveTechInterviewState(techInterviewState);
    render();
    document.getElementById(nextMode === 'tech' ? 'tab-mode-tech' : 'tab-mode-hr')?.focus?.();
    return;
  }
  if (mockInterviewState.tab === 'hr') {
    if (techInterviewState?.activeMode === 'tech') {
      if (techInterviewState.subView === 'cards' && handleTechCardsKeydown(e)) return;
    } else if (mockInterviewState.hrSubTab === 'tasks') {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        document.querySelector('[data-hr-task-run]')?.click();
        return;
      }
    } else if (mockInterviewState.hrSubTab === 'terms' && handleHrTermsKeydown(e)) {
      return;
    }
  }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.keyCode === 75)) {
    e.preventDefault();
    const modal = document.getElementById('sidebar-search-modal');
    if (modal?.classList.contains('is-open')) closeQuickSearchModal();
    else openQuickSearchModal();
    return;
  }
  if (e.key === 'Escape') closeQuickSearchModal();
}

function handleBackupFileChange(file, isSettings) {
  if (!file || !globalThis.FileReader) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const rawText = String(ev.target?.result || '');
    const fb = document.getElementById(isSettings ? 'settings-save-feedback' : 'handover-import-status');
    if (!isSettings) {
      const box = document.getElementById('handover-json-box');
      if (box) box.value = rawText;
    }
    try {
      importAndMergeBackupJsonString(rawText);
      if (fb) {
        if (isSettings) fb.style.opacity = '1';
        fb.style.color = isLightThemeActive() ? '#6d28d9' : '#34d399';
        fb.textContent = isSettings
          ? '✓ Бэкап успешно загружен и объединён'
          : '✓ Файл бэкапа успешно проверен и объединён с текущим прогрессом!';
        if (isSettings)
          setTimeout(() => {
            if (fb) fb.style.opacity = '0';
          }, 3500);
      }
      if (isSettings) {
        setTimeout(() => {
          closeSettingsModal();
          render();
        }, 600);
      } else {
        render();
      }
    } catch (err) {
      if (fb) {
        if (isSettings) fb.style.opacity = '1';
        fb.style.color = isSettings ? '#f87171' : '#ef4444';
        const msg = err?.message ? err.message : String(err);
        fb.textContent = isSettings ? `✕ Ошибка импорта: ${msg}` : `Ошибка чтения .json файла: ${msg}`;
      }
    }
  };
  reader.readAsText(file, 'utf-8');
}

function handleDocumentChange(e) {
  const id = e.target?.id;
  if (id === 'settings-file-input') {
    handleBackupFileChange(e.target.files?.[0], true);
    return;
  }
  if (id === 'handover-file-input') {
    handleBackupFileChange(e.target.files?.[0], false);
    return;
  }
  if (id === 'cards-echelon-filter' || id === 'cards-unit-select' || id === 'cards-deck-select') {
    if (id === 'cards-echelon-filter') cardsHubState.echelonFilter = e.target.value;
    else if (id === 'cards-unit-select') cardsHubState.unitFilter = e.target.value;
    else {
      cardsHubState.deckId = e.target.value;
      resetCardsHubDeckRescueState();
      cardsHubState.dueMode = false;
    }
    cardsHubState.cardIdx = 0;
    cardsHubState.flipped = false;
    cardsHubState.completed = false;
    saveCardsHubPosState();
    render();
    return;
  }
  const pracMap = {
    'prac-echelon-filter': 'echelonFilter',
    'prac-tier-filter': 'tierFilter',
    'prac-cat-filter': 'catFilter',
    'prac-status-filter': 'statusFilter',
  };
  if (pracMap[id]) {
    practiceHubState[pracMap[id]] = e.target.value;
    savePracticeHubPosState();
    render();
    return;
  }
  if (id === 'mock-echelon-select' || id === 'mock-task-select') {
    const ed = document.getElementById('mock-code-editor');
    if (id === 'mock-echelon-select') {
      syncActiveEditorDrafts();
      mockInterviewState.echelonFilter = e.target.value;
      const pool = getMockCandidateTasks();
      if (pool.length > 0) applyMockTaskSelection(pool[0], ed);
    } else {
      if (ed?.value && mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, ed.value);
      const tid = parseInt(e.target.value, 10);
      applyMockTaskSelection(IDE_TASKS_BY_ID[tid] || IDE_TASKS[0], ed);
    }
    render();
  }
}

function applyMockTaskSelection(taskObj, ed) {
  if (!taskObj) return;
  mockInterviewState.taskId = taskObj.id;
  mockInterviewState.codeDraft = getIdeDraft(taskObj.id, taskObj.initialCode);
  if (ed) ed.value = mockInterviewState.codeDraft;
  mockInterviewState.hintLevel = 0;
  mockInterviewState.runStatus = null;
  mockInterviewState.runOutput = '';
}

function handleDocumentInput(e) {
  const id = e.target?.id;
  if (!id) return;
  const gut = document.getElementById(`${id}-gutter`);
  if (gut) {
    const lc = Math.max(1, String(e.target.value || '').split('\n').length);
    gut.textContent = Array.from({ length: lc }, (_, i) => i + 1).join('\n');
  }
  if (id === 'hr-pitch-editor') {
    mockInterviewState.hrPitchText = e.target.value;
    state.hrPitchText = e.target.value;
    saveState(state);
    const statsEl = document.getElementById('hr-pitch-stats');
    if (statsEl) {
      const wc = e.target.value.trim() ? e.target.value.trim().split(/\s+/).length : 0;
      const sec = Math.round((wc / 120) * 60);
      renderTrustedHtml(
        statsEl,
        `<span>Слов: <b class="u-ink">${wc}</b></span> · <span>~<b class="u-ink">${sec}</b> сек</span>`
      );
    }
    return;
  }
  if (id === 'hr-salary-input') {
    const ui = runtimeCache.privateProfileData?.ui || {};
    const sal = parseInt(e.target.value, 10) || ui.defaultOfferSalary || 85000;
    mockInterviewState._hrSalaryTouched = true;
    mockInterviewState.hrOfferSalary = sal;
    const phraseEl = document.getElementById('hr-salary-phrase-text');
    if (phraseEl) phraseEl.textContent = getHrOfferSalaryPhrase(sal);
    const taxBox = document.getElementById('hr-tax-breakdown-box');
    if (taxBox) renderTrustedHtml(taxBox, buildHrOfferTaxBreakdownHTML(sal));
    return;
  }
  if (id === 'prac-search-input' || id === 'prac-docs-search-input') {
    if (id === 'prac-search-input') practiceHubState.search = e.target.value;
    else practiceHubState.docsSearch = e.target.value;
    savePracticeHubPosState();
    render();
    const inp = document.getElementById(id);
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
    return;
  }
  handleEditorDraftInput(e, id);
}

function handleEditorDraftInput(e, id) {
  if (id === 'code-input') {
    ensureExtendedState();
    state.sandboxDraft = e.target.value;
    saveState(state);
  } else if (id === 'lesson-code') {
    if (lessonState?.stage && ['practice', 'task', 'practice2', 'task2', 'debug'].includes(lessonState.stage)) {
      lessonState[`${lessonState.stage}Code`] = e.target.value;
      saveLessonDraftState();
    }
  } else if (id === 'py-skill-editor') {
    pySkillViewState.codeDraft = e.target.value;
    if (pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, e.target.value);
  } else if (id === 'prac-code-editor') {
    practiceHubState.codeDraft = e.target.value;
    if (practiceHubState.taskId) saveIdeDraft(practiceHubState.taskId, e.target.value);
  } else if (id === 'prac-review-editor') {
    practiceReviewState.codeDraft = e.target.value;
    const revT = practiceReviewState.queue?.[practiceReviewState.idx];
    if (revT) saveIdeDraft(revT.id, e.target.value);
  } else if (id === 'boss-code-editor') {
    bossViewState.codeDraft = e.target.value;
    const boss = MODULE_BOSS_TASKS[bossViewState.trackKey];
    if (boss) saveIdeDraft(boss.id, e.target.value);
  } else if (id === 'ti-ide-editor') {
    const tid = parseInt(e.target.getAttribute('data-ti-ide-task') || techInterviewState?.activeTaskId, 10);
    if (!Number.isNaN(tid)) saveIdeDraft(tid, e.target.value);
  } else if (id === 'mock-code-editor') {
    mockInterviewState.codeDraft = e.target.value;
    if (mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, e.target.value);
  } else if (['star-s-input', 'star-t-input', 'star-a-input', 'star-r-input'].includes(id)) {
    const map = { 'star-s-input': 'starS', 'star-t-input': 'starT', 'star-a-input': 'starA', 'star-r-input': 'starR' };
    mockInterviewState[map[id]] = e.target.value;
    if (mockInterviewState.starScenarioId) {
      ensureExtendedState();
      const curStar = {
        s: mockInterviewState.starS || '',
        t: mockInterviewState.starT || '',
        a: mockInterviewState.starA || '',
        r: mockInterviewState.starR || '',
      };
      mockInterviewState.starDraftsByScenario[mockInterviewState.starScenarioId] = curStar;
      state.starDrafts[mockInterviewState.starScenarioId] = curStar;
      saveState(state);
    }
  }
}

function handleEscapeShortcut(e) {
  if (cardsHubState?.flipped) {
    e.preventDefault();
    cardsHubState.flipped = false;
    saveCardsHubPosState();
    try {
      playSound('flip');
    } catch (err) {
      logRuntimeWarning('key:esc', err);
    }
    const cardEl = document.getElementById('srs-active-card');
    if (cardEl) animateCardFlip(cardEl, false);
    else render();
    return true;
  }
  if (pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped) {
    e.preventDefault();
    pySkillViewState.cardFlipped = false;
    try {
      playSound('flip');
    } catch (err) {
      logRuntimeWarning('key:esc', err);
    }
    const cardEl = document.getElementById('srs-active-card');
    if (cardEl) animateCardFlip(cardEl, false);
    else render();
    return true;
  }
  if (document.getElementById('ide-note-modal')) {
    closeIdeNoteModal();
    return true;
  }
  if (isSettingsModalOpen) {
    closeSettingsModal();
    return true;
  }
  const popover = document.getElementById('path-anchored-popover');
  const backdrop = document.getElementById('path-popover-backdrop');
  if (backdrop) backdrop.style.display = 'none';
  if (popover?.style && popover.style.display !== 'none') {
    popover.style.display = 'none';
    const returnId = popover.getAttribute('data-return-focus-unit');
    Array.from(document.querySelectorAll('.hex-3d-node'))
      .find((n) => n.getAttribute('data-unit-id') === returnId)
      ?.focus?.();
    return true;
  }
  return false;
}

function handleDigitShortcut(e, digitKey) {
  const taskRateDock = document.querySelector('.zen-rate-dock');
  if (taskRateDock) {
    const sel =
      digitKey === '1'
        ? '[data-rate-task-srs$=":again"]'
        : digitKey === '2'
          ? '[data-rate-task-srs$=":good"]'
          : '[data-rate-task-srs$=":easy"]';
    const btn = taskRateDock.querySelector(sel);
    if (btn) {
      e.preventDefault();
      btn.click();
      return true;
    }
  }
  if (
    cardsHubState?.hubTab === 'notes' &&
    (currentRoute().startsWith('/cards') || currentRoute().startsWith('/notes-review'))
  ) {
    const sel =
      digitKey === '1' ? '[data-srs-note-reset]' : digitKey === '2' ? '[data-srs-note-pass]' : '[data-srs-note-easy]';
    const btn = document.querySelector(sel);
    if (btn) {
      e.preventDefault();
      btn.click();
      return true;
    }
  }
  const isFlipped =
    Boolean(cardsHubState?.flipped) || Boolean(pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped);
  if (!isFlipped) return false;
  let rateBtn = document.querySelector(`[data-hotkey="${digitKey}"]`);
  if (!rateBtn) {
    let rateSel = `[data-py-rate-card="${digitKey}"], [data-hub-rate="${digitKey}"]`;
    if (digitKey === '1' || digitKey === '2') rateSel += ', [data-py-rate-card="hard"], [data-hub-rate="hard"]';
    else if (digitKey === '3') rateSel += ', [data-py-rate-card="good"], [data-hub-rate="good"]';
    else if (digitKey === '4') rateSel += ', [data-py-rate-card="easy"], [data-hub-rate="easy"]';
    rateBtn = document.querySelector(rateSel);
  }
  if (rateBtn) {
    e.preventDefault();
    rateBtn.click();
    return true;
  }
  return false;
}

function handleSrsNavigationShortcuts(e) {
  const isNotesRoute = Boolean(
    cardsHubState?.hubTab === 'notes' &&
      (currentRoute().startsWith('/cards') || currentRoute().startsWith('/notes-review'))
  );
  const isFlipped =
    Boolean(cardsHubState?.flipped) || Boolean(pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped);

  if (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') {
    const srsNoteCta = document.querySelector(
      '[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]'
    );
    if (srsNoteCta) {
      e.preventDefault();
      srsNoteCta.click();
      return true;
    }
    if (cardsHubState?.flipped) {
      const b = document.querySelector('[data-hub-rate="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return true;
      }
    }
    if (pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped) {
      const b = document.querySelector('[data-py-rate-card="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return true;
      }
    }
    const flipBtn = document.querySelector('[data-py-flip-card], [data-hub-flip]');
    if (flipBtn) {
      e.preventDefault();
      flipBtn.click();
      return true;
    }
    const pyNextBtn = document.querySelector('[data-chunk-more="py"], [data-py-next-step], [data-py-finish-note]');
    if (pyNextBtn) {
      e.preventDefault();
      pyNextBtn.click();
      return true;
    }
  }
  if (e.key === 'ArrowLeft') {
    if (isNotesRoute) {
      const target = document.querySelector(
        '[data-srs-note-chunk-prev]:not([disabled]), [data-srs-note-prev-step]:not([disabled])'
      );
      if (target) {
        e.preventDefault();
        target.click();
        return true;
      }
    }
    if (isFlipped) {
      const flipBack = document.querySelector('.fc-flip-back-btn, [data-hub-turn-back]');
      if (flipBack) {
        e.preventDefault();
        flipBack.click();
        return true;
      }
    }
    const prevBtn = document.querySelector('[data-py-prev-card]:not([disabled]), [data-hub-prev]:not([disabled])');
    if (prevBtn) {
      e.preventDefault();
      prevBtn.click();
      return true;
    }
  }
  if (e.key === 'ArrowRight') {
    if (isNotesRoute) {
      const nextCta = document.querySelector(
        '[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]'
      );
      if (nextCta) {
        e.preventDefault();
        nextCta.click();
        return true;
      }
    }
    if (isFlipped) {
      const easyBtn =
        document.querySelector('[data-py-rate-card="4"], [data-hub-rate="4"]') ||
        document.querySelector('[data-py-rate-card="3"], [data-hub-rate="3"]');
      if (easyBtn) {
        e.preventDefault();
        easyBtn.click();
        return true;
      }
    }
    const nextBtn = document.querySelector('[data-py-next-card]:not([disabled]), [data-hub-next]:not([disabled])');
    if (nextBtn) {
      e.preventDefault();
      nextBtn.click();
      return true;
    }
  }
  return false;
}

function handleEnterShortcut(e) {
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
    const bsNext = document.querySelector(
      '.academy-bottom-sheet [data-lesson-next], .academy-bottom-sheet [data-diag-next], .academy-bottom-sheet [data-py-step-check-next]'
    );
    if (bsNext) {
      e.preventDefault();
      bsNext.click();
      return;
    }
    const srsNoteCta = document.querySelector(
      '[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]'
    );
    if (srsNoteCta) {
      e.preventDefault();
      srsNoteCta.click();
      return;
    }
    const srsNotePass = document.querySelector('[data-srs-note-pass]');
    if (srsNotePass && cardsHubState?.hubTab === 'notes') {
      e.preventDefault();
      srsNotePass.click();
      return;
    }
    if (cardsHubState?.flipped) {
      const b = document.querySelector('[data-hub-rate="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return;
      }
    }
    if (pySkillViewState?.tab === 'cards' && pySkillViewState.cardFlipped) {
      const b = document.querySelector('[data-py-rate-card="3"]');
      if (b) {
        e.preventDefault();
        b.click();
        return;
      }
    }
    const flipBtn = document.querySelector('[data-py-flip-card], [data-hub-flip]');
    if (flipBtn) {
      e.preventDefault();
      flipBtn.click();
      return;
    }
    const pyNextBtn = document.querySelector('[data-chunk-more="py"], [data-py-next-step], [data-py-finish-note]');
    if (pyNextBtn) {
      e.preventDefault();
      pyNextBtn.click();
    }
  }
}

function handleGlobalKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const runSelectors = [
      '[data-lesson-verify]',
      '[data-lesson-verify-cmd]',
      '[data-py-run-task]',
      '[data-prac-run]',
      '[data-boss-run]',
      '[data-hr-task-run]',
      '[data-mock-run]',
      '[data-ti-ide-run]',
      '#run-btn',
      '[data-run-lab-scratchpad]',
    ];
    for (const sel of runSelectors) {
      const btn = document.querySelector(sel);
      if (btn) {
        e.preventDefault();
        btn.click();
        return;
      }
    }
  }
  const tag = (e.target?.tagName || '').toLowerCase();
  if (
    e.key === 'Tab' &&
    e.target &&
    (e.target.id === 'skill-lab-scratchpad' || e.target.classList?.contains('code-editor'))
  ) {
    e.preventDefault();
    const ta = e.target;
    const s = ta.selectionStart;
    ta.value = ta.value.substring(0, s) + '    ' + ta.value.substring(ta.selectionEnd);
    ta.selectionStart = ta.selectionEnd = s + 4;
    try {
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (err) {
      logRuntimeWarning('key:tab', err);
    }
    return;
  }
  if (tag === 'textarea' || tag === 'input' || tag === 'select') return;
  if (e.key === 'Escape' && handleEscapeShortcut(e)) return;

  const focusedPathNode = e.target?.closest ? e.target.closest('.hex-3d-node') : null;
  if (focusedPathNode && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
    const nodes = Array.from(document.querySelectorAll('.hex-3d-node'));
    const cur = nodes.indexOf(focusedPathNode);
    const next =
      e.key === 'ArrowDown'
        ? Math.min(nodes.length - 1, cur + 1)
        : e.key === 'ArrowUp'
          ? Math.max(0, cur - 1)
          : e.key === 'Home'
            ? 0
            : nodes.length - 1;
    if (next !== cur && nodes[next]) {
      e.preventDefault();
      nodes[next].focus();
      nodes[next].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
  }
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
    const activeModal = document.querySelector(
      '.modal[style*="display: block"], #bug-report-modal, #settings-modal, #path-anchored-popover:not([style*="display: none"])'
    );
    const dominantCta =
      !activeModal &&
      document.querySelector('.dashboard-container .btn-dominant-cta, .dashboard-container .cocoon-focus-cta');
    if (dominantCta) {
      e.preventDefault();
      dominantCta.click();
      return;
    }
  }
  const interactiveSel =
    '[data-direct-unit], [data-gate-track], .hex-challenge-node, .hex-3d-node, .path-popover-step, .pro-lesson-row, [data-pro-start]';
  const hitInteractive =
    (e.key === 'Enter' || e.code === 'Space') && e.target?.closest ? e.target.closest(interactiveSel) : null;
  if (hitInteractive) {
    e.preventDefault();
    const clickEv = globalThis.MouseEvent
      ? new MouseEvent('click', { bubbles: true, cancelable: true })
      : { type: 'click', bubbles: true };
    hitInteractive.dispatchEvent(clickEv);
    return;
  }
  if (['h', 'H', 'р', 'Р'].includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const rescueBtn = document.querySelector('[data-py-rescue-card], [data-hub-rescue]');
    if (rescueBtn) {
      e.preventDefault();
      rescueBtn.click();
      return;
    }
  }
  if (handleSrsNavigationShortcuts(e)) return;
  const digitMap = {
    Digit1: '1',
    Numpad1: '1',
    Digit2: '2',
    Numpad2: '2',
    Digit3: '3',
    Numpad3: '3',
    Digit4: '4',
    Numpad4: '4',
  };
  const digitKey = ['1', '2', '3', '4'].includes(e.key) ? e.key : digitMap[e.code] || '';
  if (digitKey && handleDigitShortcut(e, digitKey)) return;
  handleEnterShortcut(e);
}

function runUnifiedInitialBoot() {
  const revealApp = () => {
    try {
      if (runtimeCache.bootRevealFallback) {
        clearTimeout(runtimeCache.bootRevealFallback);
        runtimeCache.bootRevealFallback = null;
      }
      document.documentElement?.classList.remove('is-booting');
      document.documentElement?.removeAttribute('data-boot-sprint');
    } catch (err) {
      logRuntimeWarning('boot:reveal', err);
    }
  };
  hydrateCachedPrivateProfileSync();
  loadAuthAndPrivateProfile();

  let initialRendered = false;
  let renderedBeforeTasksReady = false;
  const doFirstRender = () => {
    if (initialRendered) return;
    initialRendered = true;
    runtimeCache.initialBootRenderedOnce = true;
    if (!runtimeCache.ideTasksReady) renderedBeforeTasksReady = true;
    runtimeCache.isInitialBootRender = true;
    try {
      render();
    } finally {
      runtimeCache.isInitialBootRender = false;
    }
    const scheduleReveal = () => {
      if (globalThis.requestAnimationFrame) requestAnimationFrame(() => requestAnimationFrame(revealApp));
      else revealApp();
    };
    if (document.fonts?.ready?.then) {
      Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 180))]).then(scheduleReveal, scheduleReveal);
    } else {
      scheduleReveal();
    }
    prefetchActiveTrackInBackground();
  };

  const bootRoute = currentRoute();
  const missingBootTracks = globalThis.fetch
    ? resolveRequiredTracksForRoute(bootRoute).filter((tid) => !isTrackLoaded(tid))
    : [];
  const tracksPromise = missingBootTracks.length > 0 ? ensureTracksLoaded(missingBootTracks) : Promise.resolve(true);

  if (!runtimeCache.ideTasksReady || missingBootTracks.length > 0) {
    const tasksPromise = runtimeCache.ideTasksReady ? Promise.resolve() : ensureIdeTasksLoaded();
    const _bootH = location.hash || '';
    const _needsTasksForBoot =
      _bootH.indexOf('/mock') !== -1 ||
      _bootH.indexOf('/path') !== -1 ||
      _bootH.indexOf('/practice') !== -1 ||
      _bootH.indexOf('/skill/') !== -1 ||
      _bootH.indexOf('/lesson/') !== -1;
    const bootWaitTimeout = new Promise((resolve) =>
      setTimeout(resolve, missingBootTracks.length > 0 ? 1800 : _needsTasksForBoot ? 1100 : 450)
    );
    const bootReadyPromise = Promise.all([tasksPromise, tracksPromise]);
    Promise.race([bootReadyPromise, bootWaitTimeout]).then(doFirstRender, doFirstRender);
    tasksPromise
      .then(() => {
        if (!renderedBeforeTasksReady) return;
        renderedBeforeTasksReady = false;
        const curH = location.hash || '';
        if (!document.getElementById('ti-ide-editor') && !document.getElementById('py-skill-editor')) {
          if (['/path', '#/path', '/practice', '#/practice', '/mock', '#/mock'].some((p) => curH.startsWith(p))) {
            runSilentUiRerender();
          } else {
            renderNav();
          }
        }
      })
      .catch((err) => logRuntimeWarning('boot:tasks', err));
  } else {
    doFirstRender();
  }
}

function bindUiDelegation() {
  if (runtimeCache.uiDelegationBound) return;
  runtimeCache.uiDelegationBound = true;
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t?.closest) return;
    if (t.closest('[data-ui-stop="1"]') && !t.closest('[data-ui-click]')) {
      e.stopPropagation();
      return;
    }
    const el = t.closest('[data-ui-click]');
    if (!el) return;
    const act = el.getAttribute('data-ui-click');
    const arg = el.getAttribute('data-ui-arg') || '';
    if (act === 'close-settings-modal') closeSettingsModal();
    else if (act === 'close-finale-modal') closeFinaleModal();
    else if (act === 'close-mobile-drawer') closeMobileDrawer();
    else if (act === 'close-mobile-drawer-force') closeMobileDrawer(true);
    else if (act === 'toggle-theme') toggleTheme();
    else if (act === 'reload-page') location.reload();
    else if (act === 'goto-mock') location.hash = '#/mock';
    else if (act === 'focus-matrix-srs') focusMatrixSrs();
    else if (act === 'set-matrix-heat') setMatrixHeatMode(arg);
    else if (act === 'set-dash-track-filter') setDashTrackFilter(arg);
    else if (act === 'close-echelon-triumph') closeEchelonTriumphModal();
    else if (act === 'open-finale-diploma') openFinaleDiplomaModal();
    else if (act === 'open-finale-portal') openFinalePortalModal();
  });
  document.addEventListener('input', (e) => {
    const el = e.target?.closest ? e.target.closest('[data-ui-input]') : null;
    if (el?.getAttribute('data-ui-input') === 'search-matrix-skills') {
      searchMatrixSkills(el.value);
    }
  });
}

export function init_events_keyboard_and_input_0() {
  document.addEventListener('keydown', handleScreeningAndSearchKeydown);
  document.addEventListener('change', handleDocumentChange);
  document.addEventListener('input', handleDocumentInput);
  document.addEventListener(
    'scroll',
    (e) => {
      if (e.target?.id && e.target.classList?.contains('code-editor')) {
        const gut = document.getElementById(`${e.target.id}-gutter`);
        if (gut) gut.scrollTop = e.target.scrollTop;
      }
    },
    true
  );
  document.addEventListener('keydown', handleGlobalKeydown);
  document.addEventListener('keydown', (e) => {
    if (
      e.key === 'Enter' &&
      !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName) &&
      !document.activeElement?.isContentEditable
    ) {
      const heroBtn =
        document.querySelector('#sidebar-hero-action-container .dominant-btn') ||
        document.querySelector('#sidebar-hero-action-container .card-laser');
      if (heroBtn && !document.querySelector('.modal.is-open, .search-modal-backdrop.is-open')) heroBtn.click();
    }
  });
  if (!runtimeCache.zenBeaconBound) {
    runtimeCache.zenBeaconBound = true;
    window.addEventListener('scroll', () => checkHorizonBeacon(), { passive: true });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSilkSheet();
    });
  }
  runUnifiedInitialBoot();
  bindUiDelegation();
}
