import { MODULE_BOSS_TASKS } from '../../data/boss_tasks.js';
import { HR_PRACTICE_TASKS } from '../../data/hr_screening_data.js';
import { TECH_INTERVIEW_STAGES } from '../../data/tech_interview_data.js';
import { escapeHtmlStr, renderTrustedHtml } from '../core/html.js';
import { getIdeDraft, localSaveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { practiceHubState, practiceReviewState, pySkillViewState, state, techInterviewState } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { ensureTrackLoaded, resolveTrackIdForNote } from '../domain/track_loader.js';
import { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED } from '../domain/tracks.js';
import { decorateCodeBlocksWithRunBtn, resolveTechTheorySteps } from './chunking.js';
import { formatTechCardRichHTML } from './code_format.js';

export function closeTechCheatModal() {
  const el = document.getElementById('ti-cheat-backdrop');
  if (el) el.remove();
  if (runtimeCache.tiCheatEscHandler) {
    document.removeEventListener('keydown', runtimeCache.tiCheatEscHandler);
    runtimeCache.tiCheatEscHandler = null;
  }
}

export function formatWholeStepHtml(stepObj, decorateFn) {
  if (!stepObj) return '';
  const fn = decorateFn instanceof Function ? decorateFn : (h) => h;
  const bodyHtml = fn(String(stepObj.html || '')).trim();
  const titleStr = String(stepObj.title || '').trim();
  if (titleStr && !/^<h[1-5]\b/i.test(bodyHtml)) {
    return `<h3 class="ide-note-step-heading" style="margin:0 0 10px;font-size:1.04rem;font-weight:800;">${escapeHtmlStr(titleStr)}</h3>\n${bodyHtml}`;
  }
  return bodyHtml;
}

// Единый детерминированный резолвер параграфа по явному SSOT (noteId + noteStepIndex), без рантайм-эвристики
export function _resolveExactNoteStepIndex(steps, itemObj, opts) {
  const list = Array.isArray(steps) ? steps : [];
  if (list.length <= 1) return { stepIdx: 0, score: list.length ? 1 : 0, exact: true };
  const cfg = opts || {};
  if (itemObj && Number.isInteger(itemObj.noteStepIndex) && itemObj.noteStepIndex >= 0) {
    const targetNoteId = itemObj.noteId || '';
    const targetIdx = itemObj.noteStepIndex;
    const hasSourceMeta = list.some(
      (s) => s && typeof s.sourceNoteId === 'string' && Number.isInteger(s.sourceStepIndex)
    );
    if (hasSourceMeta && targetNoteId) {
      const exactPos = list.findIndex((s) => s && s.sourceNoteId === targetNoteId && s.sourceStepIndex === targetIdx);
      if (exactPos >= 0) return { stepIdx: exactPos, score: 999, exact: true };
    } else if ((!cfg.noteId || !targetNoteId || cfg.noteId === targetNoteId) && targetIdx < list.length) {
      return { stepIdx: targetIdx, score: 999, exact: true };
    }
  }
  return { stepIdx: 0, score: 0, exact: false };
}

export function selectBestNoteStepForTask(steps, taskObj, opts) {
  return _resolveExactNoteStepIndex(steps, taskObj, opts);
}

export function _resolveTaskObjectById(taskId) {
  if (taskId === null || typeof taskId === 'undefined' || taskId === '') return null;
  let tObj = null;
  if (IDE_TASKS_BY_ID) {
    tObj = IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null;
  }
  if (!tObj && Array.isArray(HR_PRACTICE_TASKS)) {
    tObj = HR_PRACTICE_TASKS.find((t) => t && String(t.id) === String(taskId)) || null;
  }
  if (!tObj && MODULE_BOSS_TASKS) {
    tObj = Object.values(MODULE_BOSS_TASKS).find((t) => t && String(t.id) === String(taskId)) || null;
  }
  return tObj;
}

export function selectBestNoteStepForCard(steps, cardObj, opts) {
  return _resolveExactNoteStepIndex(steps, cardObj, opts);
}

export function openTechCheatModal(stageId, theoryIdx, taskId) {
  const st = Array.isArray(TECH_INTERVIEW_STAGES) ? TECH_INTERVIEW_STAGES.find((s) => s && s.id === stageId) : null;
  if (!st || !Array.isArray(st.cheatsheet) || !st.cheatsheet[theoryIdx]) return;

  const tObj =
    taskId && IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null : null;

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
    st.cheatsheet.forEach((candItem, idx) => {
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
    });
    if (bestAltPick.exact || (pick.score <= 0 && bestAltPick.score > 0)) {
      chosenIdx = bestAltIdx;
      item = st.cheatsheet[chosenIdx];
      steps = bestAltSteps;
      pick = bestAltPick;
    }
  }

  const decorateFn = decorateCodeBlocksWithRunBtn ? decorateCodeBlocksWithRunBtn : (h) => h;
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

function bindFloatingModalControlsAndDrag(backdrop, panel, mem) {
  const pinBtn = panel.querySelector('[data-ti-cheat-pin]');
  const closeBtn = panel.querySelector('[data-ti-cheat-close]');
  const header = panel.querySelector('.ti-cheat-float__header');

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

  runtimeCache.tiCheatEscHandler = (ev) => {
    if (ev.key === 'Escape' && !mem.pinned) closeTechCheatModal();
  };
  document.addEventListener('keydown', runtimeCache.tiCheatEscHandler);

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;
  header.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('button')) return;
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

export function openFloatingTheoryModal(opts) {
  const cfg = opts || {};
  closeTechCheatModal();

  const mem =
    runtimeCache.tiCheatFloatState || (runtimeCache.tiCheatFloatState = { pinned: false, left: null, top: null });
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
    ? `<div class="ide-note-excerpt-pill">${escapeHtmlStr(pillText)}</div><div data-ti-cheat-view="excerpt">${cfg.excerptHtml}</div><div data-ti-cheat-view="full" class="u-hidden">${cfg.fullHtml}</div><button type="button" class="ide-note-expand-btn" data-ti-cheat-toggle-full="1"><span>${escapeHtmlStr(expandLabel)}</span><span>▾</span></button>`
    : cfg.fullHtml || '';

  renderTrustedHtml(
    panel,
    `<div class="ti-cheat-float__header" title="Потяните, чтобы переместить окно">
      <div class="ti-cheat-float__title-wrap">
        <div class="ti-cheat-float__kicker">${escapeHtmlStr(cfg.kicker || 'Конспект')}</div>
        <div class="ti-cheat-float__title">${escapeHtmlStr(cfg.title || '')}</div>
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
    <div class="ti-cheat-float__body lesson-theory">${cfg.headerExtraHtml || ''}${bodyInitialHtml}</div>`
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
      if (exEl) exEl.style.display = expanded ? 'none' : '';
      if (fullEl) fullEl.style.display = expanded ? '' : 'none';
      if (pillEl) pillEl.style.display = expanded ? 'none' : '';
      renderTrustedHtml(
        toggleFullBtn,
        expanded
          ? `<span>${escapeHtmlStr(collapseLabel)}</span><span>▴</span>`
          : `<span>${escapeHtmlStr(expandLabel)}</span><span>▾</span>`
      );
      if (expanded && cfg.focusStepSelector) {
        const el = panel.querySelector(cfg.focusStepSelector);
        if (el && el.scrollIntoView) {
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
}

function bindIdeNoteRefTabs(validNoteRefs, noteId, taskId) {
  const modalPanel = document.querySelector('#ti-cheat-backdrop .ti-cheat-float');
  if (!modalPanel) return;
  const tabButtons = modalPanel.querySelectorAll('[data-note-ref-tab]');
  const refPanels = modalPanel.querySelectorAll('[data-note-ref-panel]');
  const primaryWrapEls = modalPanel.querySelectorAll(
    '.ide-note-excerpt-pill:not(.ide-note-ref-panel .ide-note-excerpt-pill), [data-ti-cheat-view="excerpt"], [data-ti-cheat-view="full"], [data-ti-cheat-toggle-full]'
  );
  const boostBtn = modalPanel.querySelector('[data-boost-note-cards]');
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const key = btn.getAttribute('data-note-ref-tab');
      tabButtons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (key === 'primary') {
        refPanels.forEach((p) => {
          p.style.display = 'none';
        });
        const toggleBtnEl = modalPanel.querySelector('[data-ti-cheat-toggle-full]');
        const isFullExpanded = Boolean(toggleBtnEl && toggleBtnEl.getAttribute('data-expanded') === '1');
        primaryWrapEls.forEach((el) => {
          {
            const view = el.getAttribute('data-ti-cheat-view');
            if (view === 'full') el.style.display = isFullExpanded ? '' : 'none';
            else if (view === 'excerpt' || el.classList.contains('ide-note-excerpt-pill'))
              el.style.display = isFullExpanded ? 'none' : '';
            else el.style.display = '';
          }
        });
        if (boostBtn) {
          boostBtn.setAttribute('data-boost-note-cards', noteId);
          boostBtn.setAttribute('data-boost-task-id', taskId || '');
          boostBtn.removeAttribute('data-boost-note-step');
          boostBtn.disabled = false;
          boostBtn.textContent = '🃏 Поднять 3 карточки в SRS';
        }
        return;
      }
      const idx = Number(key);
      primaryWrapEls.forEach((el) => {
        el.style.display = 'none';
      });
      refPanels.forEach((p) => {
        p.style.display = Number(p.getAttribute('data-note-ref-panel')) === idx ? '' : 'none';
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

export function openIdeNoteModal(noteId, taskId) {
  const noteObj = ALL_NOTES_COMBINED[noteId] || null;
  if (!noteObj) return;
  if (noteObj._stub && globalThis.fetch) {
    const tid = resolveTrackIdForNote(noteId);
    if (tid) {
      ensureTrackLoaded(tid).then((ok) => {
        if (ok) openIdeNoteModal(noteId, taskId);
      });
      return;
    }
  }

  const isTechLesson = techInterviewState && techInterviewState.subView === 'lesson';
  if (!isTechLesson) {
    if (practiceReviewState && practiceReviewState.active) practiceReviewState.usedHelp = true;
    else if (pySkillViewState && pySkillViewState.tab === 'code') pySkillViewState.usedHelp = true;
    else if (practiceHubState) practiceHubState.usedHelp = true;
  }

  let tObj = null;
  if (taskId) {
    tObj = IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null;
    if (!tObj && Array.isArray(HR_PRACTICE_TASKS))
      tObj = HR_PRACTICE_TASKS.find((t) => String(t.id) === String(taskId)) || null;
    if (!tObj && MODULE_BOSS_TASKS)
      tObj = Object.values(MODULE_BOSS_TASKS).find((t) => t && String(t.id) === String(taskId)) || null;
  }

  const allSteps = Array.isArray(noteObj.steps) ? noteObj.steps : [];
  const stepPick = selectBestNoteStepForTask(allSteps, tObj, { noteId });
  const focusStepIdx = Math.max(
    0,
    Math.min(Math.max(0, allSteps.length - 1), tObj && stepPick && stepPick.exact ? stepPick.stepIdx || 0 : 0)
  );
  const focusedStepHtml = allSteps[focusStepIdx]
    ? formatWholeStepHtml(allSteps[focusStepIdx], decorateCodeBlocksWithRunBtn)
    : '';
  const stepsHTML = allSteps
    .map((st, idx) => {
      const isFocus = idx === focusStepIdx;
      return `<div ${isFocus ? 'id="ide-note-modal-focus-step" ' : ''}class="${isFocus ? 'ide-note-focus-step ' : ''}c-ide-step-row${idx > 0 ? ' c-ide-step-row--sep' : ''}"><div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${idx + 1} из ${allSteps.length}${isFocus ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</div><div class="lesson-theory">${formatWholeStepHtml(st, decorateCodeBlocksWithRunBtn)}</div></div>`;
    })
    .join('');

  const srsBoostBannerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.09);margin-bottom:12px;">
      <span style="font-size:0.78rem;color:var(--ink-soft);">Закрепить теорию перед попыткой?</span>
      <button type="button" class="btn btn-ghost" data-boost-note-cards="${escapeHtmlStr(noteId)}" data-boost-task-id="${taskId || ''}" style="min-height:36px;padding:4px 10px;font-size:0.78rem;font-weight:700;">🃏 Поднять 3 карточки в SRS</button>
    </div>`;

  const validNoteRefs =
    tObj && Array.isArray(tObj.noteRefs)
      ? tObj.noteRefs.filter(
          (r) =>
            r &&
            r.noteId &&
            ALL_NOTES_COMBINED[r.noteId] &&
            Array.isArray(ALL_NOTES_COMBINED[r.noteId].steps) &&
            ALL_NOTES_COMBINED[r.noteId].steps[r.stepIndex]
        )
      : [];
  let refTabsHtml = '';
  if (validNoteRefs.length > 0) {
    const tabBtns = [
      `<button type="button" class="ide-note-ref-tab is-active" data-note-ref-tab="primary">1. Основной (${escapeHtmlStr(noteId)})</button>`,
    ];
    validNoteRefs.forEach((r, idx) => {
      tabBtns.push(
        `<button type="button" class="ide-note-ref-tab" data-note-ref-tab="${idx}">${idx + 2}. ${escapeHtmlStr(r.label || ALL_NOTES_COMBINED[r.noteId].title || r.noteId)}</button>`
      );
    });
    const refPanels = validNoteRefs
      .map((r, idx) => {
        const rn = ALL_NOTES_COMBINED[r.noteId];
        return `<div class="ide-note-ref-panel u-hidden" data-note-ref-panel="${idx}"><div class="ide-note-excerpt-pill">${escapeHtmlStr(rn.title || r.noteId)} · Шаг ${r.stepIndex + 1}</div><div class="lesson-theory">${formatWholeStepHtml(rn.steps[r.stepIndex], decorateCodeBlocksWithRunBtn)}</div></div>`;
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

export function boostNoteCardsIntoSrsQueue(noteId, taskId, overrideStepIdx) {
  ensureExtendedState();
  const today = dateIsoKey();
  const nowTs = Date.now();
  const hasOverride = typeof overrideStepIdx === 'number' && Number.isInteger(overrideStepIdx) && overrideStepIdx >= 0;
  const tObj = hasOverride
    ? null
    : _resolveTaskObjectById
      ? _resolveTaskObjectById(taskId)
      : taskId && IDE_TASKS_BY_ID
        ? IDE_TASKS_BY_ID[Number(taskId)]
        : null;
  const targetNoteId =
    !hasOverride && tObj && tObj.noteId && ALL_NOTES_COMBINED[tObj.noteId] ? tObj.noteId : String(noteId || '');
  const targetStepIdx = hasOverride
    ? overrideStepIdx
    : tObj && Number.isInteger(tObj.noteStepIndex) && tObj.noteStepIndex >= 0
      ? tObj.noteStepIndex
      : -1;

  // 1. Точный отбор карточек по SSOT: сначала строго этого параграфа, затем резерв того же конспекта
  const exactStepKeys = [];
  const sameNoteKeys = [];
  if (targetNoteId && ALL_DECKS_COMBINED) {
    const deckIds = Object.keys(ALL_DECKS_COMBINED);
    for (let i = 0; i < deckIds.length; i++) {
      const fid = deckIds[i];
      const deck = ALL_DECKS_COMBINED[fid];
      if (!deck || !Array.isArray(deck.cards)) continue;
      for (let c = 0; c < deck.cards.length; c++) {
        const card = deck.cards[c];
        if (!card || card.noteId !== targetNoteId) continue;
        const ck = fid + ':' + c;
        if (targetStepIdx >= 0 && card.noteStepIndex === targetStepIdx) {
          exactStepKeys.push(ck);
        } else {
          sameNoteKeys.push(ck);
        }
      }
    }
  }

  const orderedKeys = exactStepKeys.concat(sameNoteKeys);
  if (!state.cardSrs || typeof state.cardSrs !== 'object') state.cardSrs = {};
  let boosted = 0;
  for (let i = 0; i < orderedKeys.length && boosted < 3; i++) {
    const ck = orderedKeys[i];
    const cur = state.cardSrs[ck] || {};
    if (cur.dueDate && cur.dueDate <= today && cur.lastReview !== today && Number(cur.lastGrade) === 1) continue;
    state.cardSrs[ck] = Object.assign({}, cur, {
      dueDate: today,
      lastGrade: 1,
      interval: 0,
      lastReview: null,
      reviewedAt: nowTs,
    });
    boosted++;
  }
  state.updatedAt = nowTs;
  if (globalThis.window) {
    runtimeCache.dueCardsQueueMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.srsDailyMemo = null;
    runtimeCache.stateRevision = (Number(runtimeCache.stateRevision) || 1) + 1;
  }
  localSaveState(state);
  return boosted;
}

export function _recordOpenedNoteRef(taskId, noteId, stepIdx) {
  if (!taskId || !noteId) return;
  const store = runtimeCache.ideOpenedNoteRefs || (runtimeCache.ideOpenedNoteRefs = {});
  const key = String(taskId);
  if (!store[key]) store[key] = new Set();
  store[key].add(String(noteId) + ':' + (Number.isInteger(stepIdx) ? stepIdx : 0));
}

export function _boostPeekedNoteRefsForTask(taskId, clearAfter) {
  const store = runtimeCache.ideOpenedNoteRefs;
  if (!store || !taskId) return 0;
  const key = String(taskId);
  const set = store[key];
  if (!set || !set.size) return 0;
  let total = 0;
  set.forEach((entry) => {
    {
      const idx = entry.lastIndexOf(':');
      if (idx <= 0) return;
      const nid = entry.slice(0, idx);
      const si = Number(entry.slice(idx + 1));
      try {
        total += boostNoteCardsIntoSrsQueue(nid, null, Number.isInteger(si) && si >= 0 ? si : 0);
      } catch (_e) {
        globalThis.console?.warn?.('[zen-srs]', _e);
      }
    }
  });
  if (clearAfter) delete store[key];
  return total;
}

export function _clearOpenedNoteRefsForTask(taskId) {
  if (runtimeCache.ideOpenedNoteRefs && taskId) {
    delete runtimeCache.ideOpenedNoteRefs[String(taskId)];
  }
}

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
