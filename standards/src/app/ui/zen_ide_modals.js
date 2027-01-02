import { HR_PRACTICE_TASKS, MODULE_BOSS_TASKS, TECH_INTERVIEW_STAGES } from '../../data/chunks_bridge.js';
import { escapeHtmlStr, html, renderHtml, trustedNoteHtml } from '../core/html.js';
import { getIdeDraft } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { practiceHubState, practiceReviewState, pySkillViewState, sessionViewState } from '../core/store.js';
import { _recordOpenedNoteRef, selectBestNoteStepForTask } from '../domain/note_resolvers.js';
import { ensureTrackLoaded, resolveTrackIdForNote } from '../domain/track_loader.js';
import { ALL_NOTES_COMBINED } from '../domain/tracks.js';
import { formatTechCardRichHTML } from './card_answer_format.js';
import { decorateCodeBlocksWithRunBtn, resolveTechTheorySteps } from './chunking.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from './modal_focus.js';

export function closeTechCheatModal() {
  const el = document.getElementById('ti-cheat-backdrop');
  if (el) {
    const innerPanel = el.querySelector('.ti-cheat-float');
    releaseModalFocusTrap(innerPanel || el);
    el.remove();
  }
  if (runtimeCache.tiCheatEscHandler) {
    document.removeEventListener('keydown', runtimeCache.tiCheatEscHandler);
    runtimeCache.tiCheatEscHandler = null;
  }
}

/**
 * @param {import('../types.d.ts').NoteStepLike | null | undefined} stepObj
 * @param {((h: string) => string)=} decorateFn
 */
export function formatWholeStepHtml(stepObj, decorateFn) {
  if (!stepObj) return '';
  const fn = decorateFn instanceof Function ? decorateFn : (/** @type {string} */ h) => h;
  const bodyHtml = fn(String(stepObj.html || '')).trim();
  const titleStr = String(stepObj.title || '').trim();
  if (titleStr && !/^<h[1-5]\b/i.test(bodyHtml)) {
    return `<h3 class="ide-note-step-heading zen-modal-heading">${escapeHtmlStr(titleStr)}</h3>\n${bodyHtml}`;
  }
  return bodyHtml;
}

/**
 * @param {string} stageId
 * @param {number} theoryIdx
 * @param {number | string | null | undefined} taskId
 */
export function openTechCheatModal(stageId, theoryIdx, taskId) {
  const st = Array.isArray(TECH_INTERVIEW_STAGES) ? TECH_INTERVIEW_STAGES.find((s) => s && s.id === stageId) : null;
  if (!st || !Array.isArray(st.cheatsheet) || !st.cheatsheet[theoryIdx]) return;

  const tObj =
    taskId && IDE_TASKS_BY_ID
      ? IDE_TASKS_BY_ID[Number(taskId)] ||
        /** @type {Record<string, import('../types.d.ts').IdeTaskObj | undefined>} */ (IDE_TASKS_BY_ID)[
          String(taskId)
        ] ||
        null
      : null;

  /** @param {import('../types.d.ts').TechTheoryItemLike} cItem */
  const getSteps = (cItem) => {
    const resolvedSteps = resolveTechTheorySteps(cItem);
    if (Array.isArray(resolvedSteps) && resolvedSteps.length > 0) {
      return resolvedSteps.filter((s) => s && (s.html || s.title));
    }
    const fallbackHtml = formatTechCardRichHTML(cItem.detail || '');
    return [{ title: cItem.title || '', html: fallbackHtml }];
  };

  let chosenIdx = theoryIdx;
  let item = st.cheatsheet[chosenIdx];
  let steps = getSteps(item);
  let pick = selectBestNoteStepForTask(steps, tObj);

  if (tObj && !pick.exact && st.cheatsheet.length > 1) {
    let bestAltIdx = chosenIdx;
    let bestAltSteps = steps;
    let bestAltPick = pick;
    st.cheatsheet.forEach(
      (/** @type {import('../types.d.ts').TechTheoryItemLike} */ candItem, /** @type {number} */ idx) => {
        {
          if (idx === theoryIdx || !candItem) return;
          const candSteps = getSteps(candItem);
          const candPick = selectBestNoteStepForTask(candSteps, tObj);
          if (
            (candPick.exact && !bestAltPick.exact) ||
            (candPick.exact === bestAltPick.exact && candPick.score > bestAltPick.score)
          ) {
            bestAltIdx = idx;
            bestAltSteps = candSteps;
            bestAltPick = candPick;
          }
        }
      }
    );
    if (bestAltPick.exact || (pick.score <= 0 && bestAltPick.score > 0)) {
      chosenIdx = bestAltIdx;
      item = st.cheatsheet[chosenIdx];
      steps = bestAltSteps;
      pick = bestAltPick;
    }
  }

  const decorateFn = decorateCodeBlocksWithRunBtn;
  const focusStepIdx = Math.max(0, Math.min(steps.length - 1, pick.stepIdx || 0));
  const focusedStepHtml = formatWholeStepHtml(steps[focusStepIdx], decorateFn);
  const fullStepsHtml =
    steps.length > 1
      ? steps
          .map((s, idx) => {
            const isFocus = idx === focusStepIdx;
            return `
          <div ${isFocus ? 'id="ide-note-modal-focus-step" ' : ''}class="${isFocus ? 'ide-note-focus-step ' : ''}c-ide-step-row${idx > 0 ? ' c-ide-step-row--sep' : ''}">
            <div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${idx + 1} из ${steps.length}${isFocus ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</div>
            <div class="lesson-theory">${formatWholeStepHtml(s, decorateFn)}</div>
          </div>
        `;
          })
          .join('')
      : focusedStepHtml;

  openFloatingTheoryModal({
    kicker:
      steps.length > 1
        ? `${st.shortTitle || st.title || 'Техсобес'} · параграф ${chosenIdx + 1} · шаг ${focusStepIdx + 1} из ${steps.length}`
        : `${st.shortTitle || st.title || 'Техсобес'} · параграф ${chosenIdx + 1}`,
    title: item.title || 'Конспект параграфа',
    excerptHtml: focusedStepHtml,
    fullHtml: fullStepsHtml,
    hasMore: steps.length > 1,
    excerptPillText: 'Нужный параграф для решения',
    expandLabel: 'Показать весь конспект',
    collapseLabel: 'Свернуть до нужного параграфа',
    focusStepSelector: '#ide-note-modal-focus-step',
  });
}

/**
 * @param {HTMLElement} backdrop
 * @param {HTMLElement} panel
 * @param {{ pinned: boolean, left: number | null, top: number | null }} mem
 */
function bindFloatingModalControlsAndDrag(backdrop, panel, mem) {
  const pinBtn = /** @type {HTMLButtonElement} */ (panel.querySelector('[data-ti-cheat-pin]'));
  const closeBtn = /** @type {HTMLButtonElement} */ (panel.querySelector('[data-ti-cheat-close]'));
  const header = /** @type {HTMLElement} */ (panel.querySelector('.ti-cheat-float__header'));

  pinBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    mem.pinned = !mem.pinned;
    backdrop.classList.toggle('is-pinned', mem.pinned);
    panel.classList.toggle('is-pinned', mem.pinned);
    pinBtn.classList.toggle('is-active', mem.pinned);
    const pinTitle = mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора';
    pinBtn.title = pinTitle;
    pinBtn.setAttribute('aria-label', pinTitle);
    pinBtn.setAttribute('aria-pressed', mem.pinned ? 'true' : 'false');
  });
  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    closeTechCheatModal();
  });
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop && !mem.pinned) closeTechCheatModal();
  });

  runtimeCache.tiCheatEscHandler = (/** @type {KeyboardEvent} */ ev) => {
    if (ev.key === 'Escape' && !mem.pinned) closeTechCheatModal();
  };
  document.addEventListener('keydown', runtimeCache.tiCheatEscHandler);

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;
  header.addEventListener('pointerdown', (ev) => {
    if (/** @type {Element | null} */ (ev.target)?.closest('button')) return;
    dragging = true;
    const r = panel.getBoundingClientRect();
    startX = ev.clientX;
    startY = ev.clientY;
    origLeft = r.left;
    origTop = r.top;
    if (header.setPointerCapture) header.setPointerCapture(ev.pointerId);
  });
  header.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const w = panel.offsetWidth || 320;
    const maxL = Math.max(8, (window.innerWidth || 1280) - Math.min(w, 120));
    const maxT = Math.max(8, (window.innerHeight || 800) - 56);
    const nextL = Math.max(8 - w + 120, Math.min(maxL, origLeft + (ev.clientX - startX)));
    const nextT = Math.max(8, Math.min(maxT, origTop + (ev.clientY - startY)));
    panel.style.left = nextL + 'px';
    panel.style.top = nextT + 'px';
    mem.left = nextL;
    mem.top = nextT;
  });
  const stopDrag = () => {
    dragging = false;
  };
  header.addEventListener('pointerup', stopDrag);
  header.addEventListener('pointercancel', stopDrag);
}

/** @param {import('../types.d.ts').FloatingTheoryModalOpts} opts */
export function openFloatingTheoryModal(opts) {
  const cfg = opts || {};
  closeTechCheatModal();

  if (!runtimeCache.tiCheatFloatState) runtimeCache.tiCheatFloatState = { pinned: false, left: null, top: null };
  const mem = runtimeCache.tiCheatFloatState;
  const showExcerptFirst = Boolean(cfg.hasMore && cfg.excerptHtml);

  const backdrop = document.createElement('div');
  backdrop.id = 'ti-cheat-backdrop';
  backdrop.className = 'ti-cheat-backdrop' + (mem.pinned ? ' is-pinned' : '');

  const panel = document.createElement('div');
  panel.className = 'ti-cheat-float' + (mem.pinned ? ' is-pinned' : '');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', cfg.title || 'Конспект параграфа');

  const pillText = cfg.excerptPillText || 'Нужный параграф для решения';
  const expandLabel = cfg.expandLabel || 'Показать весь конспект';
  const collapseLabel = cfg.collapseLabel || 'Свернуть до нужного параграфа';
  const bodyInitialHtml = showExcerptFirst
    ? html`<div class="ide-note-excerpt-pill">${pillText}</div><div data-ti-cheat-view="excerpt">${trustedNoteHtml(cfg.excerptHtml)}</div><div data-ti-cheat-view="full" class="u-hidden">${trustedNoteHtml(cfg.fullHtml)}</div><button type="button" class="ide-note-expand-btn" data-ti-cheat-toggle-full="1"><span>${expandLabel}</span><span>▾</span></button>`
    : trustedNoteHtml(cfg.fullHtml || '');

  renderHtml(
    panel,
    html`<div class="ti-cheat-float__header" title="Потяните, чтобы переместить окно">
      <div class="ti-cheat-float__title-wrap">
        <div class="ti-cheat-float__kicker">${cfg.kicker || 'Конспект'}</div>
        <div class="ti-cheat-float__title">${cfg.title || ''}</div>
      </div>
      <div class="ti-cheat-float__actions">
        <button type="button" class="ti-ide-icon-chip ${mem.pinned ? 'is-active' : ''}" data-ti-cheat-pin="1" title="${mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора'}" aria-label="${mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора'}" aria-pressed="${mem.pinned ? 'true' : 'false'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
        </button>
        <button type="button" class="ti-ide-icon-chip" data-ti-cheat-close="1" title="Закрыть" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    </div>
    <div class="ti-cheat-float__body lesson-theory">${cfg.headerExtraHtml ? trustedNoteHtml(cfg.headerExtraHtml) : ''}${bodyInitialHtml}</div>`
  );

  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);

  const toggleFullBtn = panel.querySelector('[data-ti-cheat-toggle-full]');
  if (toggleFullBtn) {
    let expanded = false;
    toggleFullBtn.setAttribute('data-expanded', '0');
    toggleFullBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      expanded = !expanded;
      toggleFullBtn.setAttribute('data-expanded', expanded ? '1' : '0');
      const exEl = panel.querySelector('[data-ti-cheat-view="excerpt"]');
      const fullEl = panel.querySelector('[data-ti-cheat-view="full"]');
      const pillEl = panel.querySelector('.ide-note-excerpt-pill');
      if (exEl) exEl.classList.toggle('u-hidden', expanded);
      if (fullEl) fullEl.classList.toggle('u-hidden', !expanded);
      if (pillEl) pillEl.classList.toggle('u-hidden', expanded);
      renderHtml(
        toggleFullBtn,
        expanded ? html`<span>${collapseLabel}</span><span>▴</span>` : html`<span>${expandLabel}</span><span>▾</span>`
      );
      if (expanded && cfg.focusStepSelector) {
        const el = panel.querySelector(cfg.focusStepSelector);
        if (el?.scrollIntoView) {
          try {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (_e) {
            logRuntimeWarning('ui/zen_ide', _e);
          }
        }
      }
    });
  }

  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const rect = panel.getBoundingClientRect();
  panel.style.left =
    (typeof mem.left === 'number'
      ? Math.max(8, Math.min(vw - rect.width - 8, mem.left))
      : Math.max(12, Math.round(vw - rect.width - 24))) + 'px';
  panel.style.top =
    (typeof mem.top === 'number'
      ? Math.max(8, Math.min(vh - 80, mem.top))
      : Math.max(16, Math.round((vh - rect.height) * 0.18))) + 'px';

  bindFloatingModalControlsAndDrag(backdrop, panel, mem);
  activateModalFocusTrap(panel);
}

/**
 * @param {Array<{ noteId: string, stepIndex: number, label?: string }>} validNoteRefs
 * @param {string} noteId
 * @param {number | string | null | undefined} taskId
 */
function bindIdeNoteRefTabs(validNoteRefs, noteId, taskId) {
  const modalPanel = document.querySelector('#ti-cheat-backdrop .ti-cheat-float');
  if (!modalPanel) return;
  const tabButtons = modalPanel.querySelectorAll('[data-note-ref-tab]');
  const refPanels = modalPanel.querySelectorAll('[data-note-ref-panel]');
  const primaryWrapEls = modalPanel.querySelectorAll(
    '.ide-note-excerpt-pill:not(.ide-note-ref-panel .ide-note-excerpt-pill), [data-ti-cheat-view="excerpt"], [data-ti-cheat-view="full"], [data-ti-cheat-toggle-full]'
  );
  const boostBtn = /** @type {HTMLButtonElement | null} */ (modalPanel.querySelector('[data-boost-note-cards]'));
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const key = btn.getAttribute('data-note-ref-tab');
      tabButtons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (key === 'primary') {
        refPanels.forEach((p) => {
          p.classList.add('u-hidden');
        });
        const toggleBtnEl = modalPanel.querySelector('[data-ti-cheat-toggle-full]');
        const isFullExpanded = Boolean(toggleBtnEl && toggleBtnEl.getAttribute('data-expanded') === '1');
        primaryWrapEls.forEach((el) => {
          const view = el.getAttribute('data-ti-cheat-view');
          if (view === 'full') el.classList.toggle('u-hidden', !isFullExpanded);
          else if (view === 'excerpt' || el.classList.contains('ide-note-excerpt-pill'))
            el.classList.toggle('u-hidden', isFullExpanded);
          else el.classList.remove('u-hidden');
        });
        if (boostBtn) {
          boostBtn.setAttribute('data-boost-note-cards', noteId);
          boostBtn.setAttribute('data-boost-task-id', String(taskId || ''));
          boostBtn.removeAttribute('data-boost-note-step');
          boostBtn.disabled = false;
          boostBtn.textContent = '🃏 Поднять 3 карточки в SRS';
        }
        return;
      }
      const idx = Number(key);
      primaryWrapEls.forEach((el) => {
        el.classList.add('u-hidden');
      });
      refPanels.forEach((p) => {
        p.classList.toggle('u-hidden', Number(p.getAttribute('data-note-ref-panel')) !== idx);
      });
      const ref = validNoteRefs[idx];
      if (ref) {
        _recordOpenedNoteRef(taskId, ref.noteId, ref.stepIndex);
        if (boostBtn) {
          boostBtn.setAttribute('data-boost-note-cards', ref.noteId);
          boostBtn.setAttribute('data-boost-task-id', '');
          boostBtn.setAttribute(
            'data-boost-note-step',
            String(Number.isInteger(ref.stepIndex) && ref.stepIndex >= 0 ? ref.stepIndex : 0)
          );
          boostBtn.disabled = false;
          boostBtn.textContent = '🃏 Поднять 3 карточки в SRS';
        }
      }
    });
  });
}

/**
 * @param {string} noteId
 * @param {number | string | null | undefined} taskId
 */
export function openIdeNoteModal(noteId, taskId) {
  const noteObj = ALL_NOTES_COMBINED[noteId] || null;
  if (!noteObj) return;
  if (noteObj._stub && 'fetch' in globalThis) {
    const tid = resolveTrackIdForNote(noteId);
    if (tid) {
      ensureTrackLoaded(tid).then((ok) => {
        if (ok) openIdeNoteModal(noteId, taskId);
      });
      return;
    }
  }

  const isTechLesson = sessionViewState.techInterview && sessionViewState.techInterview.subView === 'lesson';
  if (!isTechLesson) {
    if (practiceReviewState?.active) practiceReviewState.usedHelp = true;
    else if (pySkillViewState && pySkillViewState.tab === 'code') pySkillViewState.usedHelp = true;
    else if (practiceHubState) practiceHubState.usedHelp = true;
  }

  /** @type {import('../types.d.ts').IdeTaskObj | null} */
  let tObj = null;
  if (taskId) {
    tObj =
      IDE_TASKS_BY_ID[Number(taskId)] ||
      /** @type {Record<string, import('../types.d.ts').IdeTaskObj | undefined>} */ (IDE_TASKS_BY_ID)[String(taskId)] ||
      null;
    if (!tObj && Array.isArray(HR_PRACTICE_TASKS))
      tObj = HR_PRACTICE_TASKS.find((t) => String(t.id) === String(taskId)) || null;
    if (!tObj && MODULE_BOSS_TASKS)
      tObj = Object.values(MODULE_BOSS_TASKS).find((t) => t && String(t.id) === String(taskId)) || null;
  }

  const allSteps = Array.isArray(noteObj.steps) ? noteObj.steps : [];
  const stepPick = selectBestNoteStepForTask(allSteps, tObj, { noteId });
  const focusStepIdx = Math.max(
    0,
    Math.min(Math.max(0, allSteps.length - 1), tObj && stepPick?.exact ? stepPick.stepIdx || 0 : 0)
  );
  const focusedStepHtml = allSteps[focusStepIdx]
    ? formatWholeStepHtml(allSteps[focusStepIdx], decorateCodeBlocksWithRunBtn)
    : '';
  const stepsHTML = allSteps
    .map((/** @type {import('../types.d.ts').NoteStepLike} */ st, /** @type {number} */ idx) => {
      const isFocus = idx === focusStepIdx;
      return `<div ${isFocus ? 'id="ide-note-modal-focus-step" ' : ''}class="${isFocus ? 'ide-note-focus-step ' : ''}c-ide-step-row${idx > 0 ? ' c-ide-step-row--sep' : ''}"><div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${idx + 1} из ${allSteps.length}${isFocus ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</div><div class="lesson-theory">${formatWholeStepHtml(st, decorateCodeBlocksWithRunBtn)}</div></div>`;
    })
    .join('');

  const srsBoostBannerHTML = `
    <div class="zen-modal-toolbar">
      <span class="zen-modal-hint">Закрепить теорию перед попыткой?</span>
      <button type="button" class="btn btn-ghost zen-modal-mini-btn" data-boost-note-cards="${escapeHtmlStr(noteId)}" data-boost-task-id="${escapeHtmlStr(String(taskId || ''))}">🃏 Поднять 3 карточки в SRS</button>
    </div>`;

  const validNoteRefs =
    tObj && Array.isArray(tObj.noteRefs)
      ? tObj.noteRefs.filter(
          (r) =>
            r?.noteId &&
            ALL_NOTES_COMBINED[r.noteId] &&
            Array.isArray(ALL_NOTES_COMBINED[r.noteId].steps) &&
            /** @type {import('../types.d.ts').NoteStepLike[]} */ (ALL_NOTES_COMBINED[r.noteId].steps)[r.stepIndex]
        )
      : [];
  let refTabsHtml = '';
  if (validNoteRefs.length > 0) {
    const tabBtns = [
      `<button type="button" class="ide-note-ref-tab is-active" data-note-ref-tab="primary">1. Основной конспект</button>`,
    ];
    validNoteRefs.forEach((r, idx) => {
      tabBtns.push(
        `<button type="button" class="ide-note-ref-tab" data-note-ref-tab="${idx}">${idx + 2}. ${escapeHtmlStr(r.label || ALL_NOTES_COMBINED[r.noteId].title || r.noteId)}</button>`
      );
    });
    const refPanels = validNoteRefs
      .map((r, idx) => {
        const rn = ALL_NOTES_COMBINED[r.noteId];
        return `<div class="ide-note-ref-panel u-hidden" data-note-ref-panel="${idx}"><div class="ide-note-excerpt-pill">${escapeHtmlStr(rn.title || r.noteId)} · Шаг ${r.stepIndex + 1}</div><div class="lesson-theory">${formatWholeStepHtml(/** @type {import('../types.d.ts').NoteStepLike[]} */ (rn.steps)[r.stepIndex], decorateCodeBlocksWithRunBtn)}</div></div>`;
      })
      .join('');
    refTabsHtml = `<div class="ide-note-ref-tabs" role="tablist">${tabBtns.join('')}</div>${refPanels}`;
  }

  openFloatingTheoryModal({
    kicker:
      allSteps.length > 1 ? `Конспект темы · Параграф ${focusStepIdx + 1} из ${allSteps.length}` : 'Конспект темы',
    title: noteObj.title || 'Конспект',
    excerptHtml: focusedStepHtml,
    fullHtml: stepsHTML,
    hasMore: allSteps.length > 1,
    excerptPillText: 'Нужный параграф для решения',
    expandLabel: 'Показать весь конспект',
    collapseLabel: 'Свернуть до нужного параграфа',
    headerExtraHtml: refTabsHtml + srsBoostBannerHTML,
    focusStepSelector: '#ide-note-modal-focus-step',
  });
  if (validNoteRefs.length > 0) bindIdeNoteRefTabs(validNoteRefs, noteId, taskId);
}

export function closeIdeNoteModal() {
  closeTechCheatModal();
  const m = document.getElementById('ide-note-modal');
  if (m) m.remove();
}

/**
 * @param {import('../types.d.ts').IdeTaskObj[]} queue
 * @param {number} idx
 * @param {string=} domain
 */
export function _loadPracticeReviewTaskAt(queue, idx, domain) {
  const list = Array.isArray(queue) ? queue : [];
  const t = list[idx];
  if (!t) {
    practiceReviewState.active = false;
    practiceReviewState.queue = [];
    practiceReviewState.idx = 0;
    practiceReviewState._activeDomain = domain || practiceReviewState.domain || 'all';
    return false;
  }
  practiceReviewState.queue = list;
  practiceReviewState.idx = idx;
  practiceReviewState.active = true;
  practiceReviewState._activeDomain = domain || practiceReviewState.domain || 'all';
  practiceReviewState.codeDraft = getIdeDraft(t.id, t.initialCode);
  practiceReviewState.runStatus = null;
  practiceReviewState.runOutput = '';
  practiceReviewState.hintLevel = 0;
  practiceReviewState.failedAttempts = 0;
  practiceReviewState.usedHelp = false;
  practiceReviewState.lastSrsResult = null;
  return true;
}

// Единый DRY-конструктор встроенного лотка «Тесты + Терминал» для всех Zen IDE экранов
