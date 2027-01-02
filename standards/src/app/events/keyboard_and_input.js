/**
 * Обработчики клавиатуры, change/input/scroll, первичная загрузка SPA и делегирование UI.
 */
import { MODULE_BOSS_TASKS } from '../../data/chunks_bridge.js';
import { currentRoute } from '../core/app_bus.js';
import { playSound } from '../core/audio.js';
import { html, renderHtml } from '../core/html.js';
import { getIdeDraft, saveIdeDraft, saveState } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  bossViewState,
  cardsHubState,
  mockInterviewState,
  practiceHubState,
  practiceReviewState,
  pySkillViewState,
  sessionViewState,
  state,
} from '../core/store.js';
import { runSilentUiRerender } from '../core/sync.js';
import { isLightThemeActive, toggleTheme } from '../core/theme.js';
import { hydrateCachedPrivateProfileSync, loadAuthAndPrivateProfile } from '../domain/auth_profile.js';
import { syncActiveEditorDrafts } from '../domain/editor_drafts.js';
import { saveLessonDraftState, savePracticeHubPosState } from '../domain/lesson_engine.js';
import { saveCardsHubPosState } from '../domain/srs.js';
import { resetCardsHubDeckRescueState } from '../domain/srs_thermo.js';
import { saveTechInterviewState } from '../domain/tech_interview_srs.js';
import {
  ensureTracksLoaded,
  isTrackLoaded,
  prefetchActiveTrackInBackground,
  resolveRequiredTracksForRoute,
} from '../domain/track_loader.js';
import { closeFinaleModal, openFinaleDiplomaModal, openFinalePortalModal } from '../ui/effects.js';
import { renderNav } from '../ui/navigation.js';
import { closeMobileDrawer } from '../ui/navigation_chrome.js';
import { closeEchelonTriumphModal, setDashTrackFilter } from '../views/dashboard.js';
import {
  closeQuickSearchModal,
  closeSettingsModal,
  importAndMergeBackupJsonString,
  openQuickSearchModal,
} from '../views/lazy_modals.js';
import {
  renderLazyHrOfferTaxBreakdownHTML as buildHrOfferTaxBreakdownHTML,
  callLazyCheckHorizonBeacon,
  callLazyCloseSilkSheet,
  callLazyGetHrOfferSalaryPhrase,
  callLazyGetMockCandidateTasks,
  callLazyGetTechInterviewPoolCards,
  callLazyMatrixAction,
  ensureViewBundlesLoaded,
  isViewBundleLoaded,
  resolveRequiredViewBundlesForRoute,
} from '../views/lazy_views.js';
import { render } from '../views/router.js';
import { handleGlobalKeydown, hasOpenModal } from './keyboard_shortcuts.js';

/** @param {KeyboardEvent} e */
function handleTechCardsKeydown(e) {
  if (!sessionViewState.techInterview) return false;
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return false;
  if (e.code === 'Space') {
    e.preventDefault();
    sessionViewState.techInterview.cardFlipped = !sessionViewState.techInterview.cardFlipped;
    playSound('flip');
    saveTechInterviewState(sessionViewState.techInterview);
    render();
    return true;
  }
  if (['1', '2'].includes(e.key) && sessionViewState.techInterview.cardFlipped) {
    e.preventDefault();
    document.querySelector(`[data-ti-rate="${e.key === '2' ? 'know' : 'repeat'}"]`)?.click();
    return true;
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    const pool = callLazyGetTechInterviewPoolCards(false);
    if (sessionViewState.techInterview.cardIndex < pool.length - 1) {
      sessionViewState.techInterview.cardIndex++;
      sessionViewState.techInterview.cardFlipped = false;
      saveTechInterviewState(sessionViewState.techInterview);
      render();
    }
    return true;
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    if (sessionViewState.techInterview.cardFlipped) {
      sessionViewState.techInterview.cardFlipped = false;
      saveTechInterviewState(sessionViewState.techInterview);
      render();
    } else if (sessionViewState.techInterview.cardIndex > 0) {
      sessionViewState.techInterview.cardIndex--;
      sessionViewState.techInterview.cardFlipped = false;
      saveTechInterviewState(sessionViewState.techInterview);
      render();
    }
    return true;
  }
  if (e.key === 'Escape' && sessionViewState.techInterview.cardFlipped) {
    e.preventDefault();
    sessionViewState.techInterview.cardFlipped = false;
    saveTechInterviewState(sessionViewState.techInterview);
    render();
    return true;
  }
  return false;
}

/** @param {KeyboardEvent} e */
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

/** @param {KeyboardEvent} e */
function handleScreeningAndSearchKeydown(e) {
  const activeModeTab = e.target?.closest ? e.target.closest('.screening-mode-tab') : null;
  if (activeModeTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
    e.preventDefault();
    const curMode = activeModeTab.getAttribute('data-screening-mode') || 'hr';
    const nextMode = e.key === 'Home' ? 'hr' : e.key === 'End' ? 'tech' : curMode === 'hr' ? 'tech' : 'hr';
    if (sessionViewState.techInterview) {
      sessionViewState.techInterview.activeMode = nextMode;
      saveTechInterviewState(sessionViewState.techInterview);
    }
    render();
    document.getElementById(nextMode === 'tech' ? 'tab-mode-tech' : 'tab-mode-hr')?.focus?.();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.keyCode === 75)) {
    e.preventDefault();
    const modal = document.getElementById('sidebar-search-modal');
    if (modal?.classList.contains('is-open')) closeQuickSearchModal();
    else openQuickSearchModal();
    return;
  }
  if (e.key === 'Escape') {
    const searchModal = document.getElementById('sidebar-search-modal');
    if (searchModal?.classList.contains('is-open')) {
      closeQuickSearchModal();
      return;
    }
  }
  if (hasOpenModal()) return;
  if (mockInterviewState.tab === 'hr') {
    if (sessionViewState.techInterview?.activeMode === 'tech') {
      if (sessionViewState.techInterview.subView === 'cards' && handleTechCardsKeydown(e)) return;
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
}

/**
 * @param {File | null | undefined} file
 * @param {boolean} isSettings
 */
function handleBackupFileChange(file, isSettings) {
  if (!file || !globalThis.FileReader) return;
  const reader = new FileReader();
  reader.onload = async (ev) => {
    const rawText = String(ev.target?.result || '');
    const fb = document.getElementById(isSettings ? 'settings-save-feedback' : 'handover-import-status');
    if (!isSettings) {
      const box = document.getElementById('handover-json-box');
      if (box) box.value = rawText;
    }
    try {
      await importAndMergeBackupJsonString(rawText);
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
        const msg = err instanceof Error ? err.message : String(err);
        fb.textContent = isSettings ? `✕ Ошибка импорта: ${msg}` : `Ошибка чтения .json файла: ${msg}`;
      }
    }
  };
  reader.readAsText(file, 'utf-8');
}

/** @param {Event} e */
function handleDocumentChange(e) {
  const tgt = /** @type {import('../types.d.ts').DelegatedEventTarget | null} */ (e.target);
  const id = tgt?.id || '';
  if (id === 'settings-file-input') {
    handleBackupFileChange(tgt?.files?.[0], true);
    return;
  }
  if (id === 'handover-file-input') {
    handleBackupFileChange(tgt?.files?.[0], false);
    return;
  }
  const val = tgt?.value ?? '';
  if (id === 'cards-echelon-filter' || id === 'cards-unit-select' || id === 'cards-deck-select') {
    if (id === 'cards-echelon-filter') cardsHubState.echelonFilter = val;
    else if (id === 'cards-unit-select') cardsHubState.unitFilter = val;
    else {
      cardsHubState.deckId = val;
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
  /** @type {Record<string, string>} */
  const pracMap = {
    'prac-echelon-filter': 'echelonFilter',
    'prac-tier-filter': 'tierFilter',
    'prac-cat-filter': 'catFilter',
    'prac-status-filter': 'statusFilter',
  };
  if (pracMap[id]) {
    practiceHubState[pracMap[id]] = val;
    savePracticeHubPosState();
    render();
    return;
  }
  if (id === 'mock-echelon-select' || id === 'mock-task-select') {
    const ed = document.getElementById('mock-code-editor');
    if (id === 'mock-echelon-select') {
      syncActiveEditorDrafts();
      mockInterviewState.echelonFilter = val;
      const pool = callLazyGetMockCandidateTasks();
      if (pool.length > 0) applyMockTaskSelection(pool[0], ed);
    } else {
      if (ed?.value && mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, ed.value);
      const tid = parseInt(val, 10);
      applyMockTaskSelection(IDE_TASKS_BY_ID[tid] || IDE_TASKS[0], ed);
    }
    render();
  }
}

/**
 * @param {import('../types.d.ts').IdeTaskObj | null | undefined} taskObj
 * @param {HTMLElement | null} ed
 */
function applyMockTaskSelection(taskObj, ed) {
  if (!taskObj) return;
  mockInterviewState.taskId = taskObj.id;
  mockInterviewState.codeDraft = getIdeDraft(taskObj.id, taskObj.initialCode);
  if (ed) ed.value = mockInterviewState.codeDraft;
  mockInterviewState.hintLevel = 0;
  mockInterviewState.runStatus = null;
  mockInterviewState.runOutput = '';
}

/** @param {Event} e */
function handleDocumentInput(e) {
  const tgt = /** @type {import('../types.d.ts').DelegatedEventTarget | null} */ (e.target);
  const id = tgt?.id;
  if (!id || !tgt) return;
  const val = tgt.value ?? '';
  const gut = document.getElementById(`${id}-gutter`);
  if (gut) {
    const lc = Math.max(1, String(val).split('\n').length);
    gut.textContent = Array.from({ length: lc }, (_, i) => i + 1).join('\n');
  }
  if (id === 'hr-pitch-editor') {
    mockInterviewState.hrPitchText = val;
    state.hrPitchText = val;
    saveState(state);
    const statsEl = document.getElementById('hr-pitch-stats');
    if (statsEl) {
      const wc = val.trim() ? val.trim().split(/\s+/).length : 0;
      const sec = Math.round((wc / 120) * 60);
      renderHtml(
        statsEl,
        html`<span>Слов: <b class="u-ink">${wc}</b></span> · <span>~<b class="u-ink">${sec}</b> сек</span>`
      );
    }
    return;
  }
  if (id === 'hr-salary-input') {
    const ui = runtimeCache.privateProfileData?.ui || {};
    const sal = parseInt(val, 10) || ui.defaultOfferSalary || 85000;
    mockInterviewState._hrSalaryTouched = true;
    mockInterviewState.hrOfferSalary = sal;
    const phraseEl = document.getElementById('hr-salary-phrase-text');
    if (phraseEl) phraseEl.textContent = callLazyGetHrOfferSalaryPhrase(sal);
    const taxBox = document.getElementById('hr-tax-breakdown-box');
    if (taxBox) renderHtml(taxBox, buildHrOfferTaxBreakdownHTML(sal));
    return;
  }
  if (id === 'prac-search-input' || id === 'prac-docs-search-input') {
    if (id === 'prac-search-input') practiceHubState.search = val;
    else practiceHubState.docsSearch = val;
    savePracticeHubPosState();
    render();
    const inp = document.getElementById(id);
    if (inp) {
      inp.focus();
      const valLen = (inp.value || '').length;
      inp.setSelectionRange?.(valLen, valLen);
    }
    return;
  }
  handleEditorDraftInput(e, id);
}

/**
 * @param {Event} e
 * @param {string} id
 */
function handleEditorDraftInput(e, id) {
  const tgt = /** @type {import('../types.d.ts').DelegatedEventTarget | null} */ (e.target);
  if (!tgt) return;
  const val = tgt.value ?? '';
  if (id === 'code-input') {
    ensureExtendedState();
    state.sandboxDraft = val;
    saveState(state);
  } else if (id === 'lesson-code') {
    if (
      sessionViewState.lesson?.stage &&
      ['practice', 'task', 'practice2', 'task2', 'debug'].includes(sessionViewState.lesson.stage)
    ) {
      sessionViewState.lesson[`${sessionViewState.lesson.stage}Code`] = val;
      saveLessonDraftState();
    }
  } else if (id === 'py-skill-editor') {
    pySkillViewState.codeDraft = val;
    if (pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, val);
  } else if (id === 'prac-code-editor') {
    practiceHubState.codeDraft = val;
    if (practiceHubState.taskId) saveIdeDraft(practiceHubState.taskId, val);
  } else if (id === 'prac-review-editor') {
    practiceReviewState.codeDraft = val;
    const revT = practiceReviewState.queue?.[practiceReviewState.idx];
    if (revT) saveIdeDraft(revT.id, val);
  } else if (id === 'boss-code-editor') {
    bossViewState.codeDraft = val;
    const boss = bossViewState.trackKey ? MODULE_BOSS_TASKS[bossViewState.trackKey] : null;
    if (boss) saveIdeDraft(boss.id, val);
  } else if (id === 'ti-ide-editor') {
    const tid = parseInt(
      tgt.getAttribute('data-ti-ide-task') || String(sessionViewState.techInterview?.activeTaskId ?? ''),
      10
    );
    if (!Number.isNaN(tid)) saveIdeDraft(tid, val);
  } else if (id === 'mock-code-editor') {
    mockInterviewState.codeDraft = val;
    if (mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, val);
  } else if (id === 'hr-task-editor') {
    const tid = tgt.getAttribute('data-hr-task-id') || tgt.getAttribute('data-task-id');
    if (tid) saveIdeDraft(tid, val);
  } else if (id === 'hr-q-editor') {
    const qId = tgt.getAttribute('data-q-id');
    if (qId) {
      ensureExtendedState();
      state.hrQDrafts = state.hrQDrafts || {};
      state.hrQDrafts[qId] = val;
      saveState(state);
    }
  } else if (['star-s-input', 'star-t-input', 'star-a-input', 'star-r-input'].includes(id)) {
    /** @type {Record<string, string>} */
    const map = { 'star-s-input': 'starS', 'star-t-input': 'starT', 'star-a-input': 'starA', 'star-r-input': 'starR' };
    mockInterviewState[map[id]] = val;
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
    if (globalThis.__bootRevealFallback) {
      clearTimeout(globalThis.__bootRevealFallback);
      globalThis.__bootRevealFallback = null;
    }
    const scheduleReveal = () => {
      if ('requestAnimationFrame' in globalThis) requestAnimationFrame(revealApp);
      else revealApp();
    };
    scheduleReveal();
    prefetchActiveTrackInBackground();
  };

  const bootRoute = currentRoute();
  const missingBootTracks =
    'fetch' in globalThis ? resolveRequiredTracksForRoute(bootRoute).filter((tid) => !isTrackLoaded(tid)) : [];
  const missingBootBundles = resolveRequiredViewBundlesForRoute(bootRoute).filter((bid) => !isViewBundleLoaded(bid));
  const tracksPromise = missingBootTracks.length > 0 ? ensureTracksLoaded(missingBootTracks) : Promise.resolve(true);
  const bundlesPromise =
    missingBootBundles.length > 0 ? ensureViewBundlesLoaded(missingBootBundles) : Promise.resolve(true);

  if (!runtimeCache.ideTasksReady || missingBootTracks.length > 0 || missingBootBundles.length > 0) {
    const tasksPromise = runtimeCache.ideTasksReady ? Promise.resolve() : ensureIdeTasksLoaded();
    const _bootH = location.hash || '';
    const _needsTasksForBoot =
      _bootH.indexOf('/mock') !== -1 ||
      _bootH.indexOf('/path') !== -1 ||
      _bootH.indexOf('/practice') !== -1 ||
      _bootH.indexOf('/skill/') !== -1 ||
      _bootH.indexOf('/lesson/') !== -1;
    if (!_needsTasksForBoot && missingBootTracks.length === 0 && missingBootBundles.length === 0) {
      doFirstRender();
    } else {
      const bootWaitTimeout = new Promise((resolve) =>
        setTimeout(
          resolve,
          missingBootTracks.length > 0 || missingBootBundles.length > 0 ? 1800 : _needsTasksForBoot ? 1100 : 450
        )
      );
      const bootReadyPromise = Promise.all([tasksPromise, tracksPromise, bundlesPromise]);
      Promise.race([bootReadyPromise, bootWaitTimeout]).then(doFirstRender, doFirstRender);
    }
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
    else if (act === 'focus-matrix-srs') callLazyMatrixAction('focusMatrixSrs');
    else if (act === 'set-matrix-heat') callLazyMatrixAction('setMatrixHeatMode', arg);
    else if (act === 'set-dash-track-filter') setDashTrackFilter(arg);
    else if (act === 'close-echelon-triumph') closeEchelonTriumphModal();
    else if (act === 'open-finale-diploma') openFinaleDiplomaModal();
    else if (act === 'open-finale-portal') openFinalePortalModal();
  });
  document.addEventListener('input', (e) => {
    const el = e.target?.closest ? e.target.closest('[data-ui-input]') : null;
    if (el?.getAttribute('data-ui-input') === 'search-matrix-skills') {
      callLazyMatrixAction('searchMatrixSkills', el.value || '');
    }
  });
}

export function bindGlobalKeyboardAndInputEvents() {
  document.addEventListener('keydown', handleScreeningAndSearchKeydown);
  document.addEventListener('change', handleDocumentChange);
  document.addEventListener('input', handleDocumentInput);
  document.addEventListener(
    'scroll',
    (e) => {
      if (e.target?.id && e.target.classList?.contains('code-editor')) {
        const gut = document.getElementById(`${e.target.id}-gutter`);
        if (gut) gut.scrollTop = e.target.scrollTop || 0;
      }
    },
    true
  );
  document.addEventListener('keydown', handleGlobalKeydown);
  document.addEventListener('keydown', (e) => {
    if (
      e.key !== 'Enter' ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      hasOpenModal() ||
      currentRoute() !== '/'
    ) {
      return;
    }
    const activeEl = document.activeElement;
    const activeTag = activeEl?.tagName || '';
    if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A', 'SUMMARY'].includes(activeTag) || activeEl?.isContentEditable) {
      return;
    }
    if (activeEl?.closest?.('button, a, summary, [role="button"], [role="dialog"]')) {
      return;
    }
    const heroBtn =
      document.querySelector('.dash-card .dominant-btn') ||
      document.querySelector('#sidebar-hero-action-container .dominant-btn') ||
      document.querySelector('#sidebar-hero-action-container .card-laser');
    if (heroBtn) heroBtn.click();
  });
  if (!runtimeCache.zenBeaconBound) {
    runtimeCache.zenBeaconBound = true;
    window.addEventListener('scroll', () => callLazyCheckHorizonBeacon(), { passive: true });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') callLazyCloseSilkSheet();
    });
  }
  runUnifiedInitialBoot();
  bindUiDelegation();
}
