import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { pySkillViewState, shellUiState, state } from '../core/store.js';
import { applyHotkeyHintsVisibility, toggleTheme } from '../core/theme.js';
import { getEchelonMeta, resolveEchelonId } from '../domain/echelons.js';
import { ALL_UNITS_COMBINED, getSkillMP, getTrackForUnit } from '../domain/tracks.js';
import { showTactileToast } from '../ui/effects.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from '../ui/modal_focus.js';
import { closeSettingsModal, openSettingsModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSettingsQuickTogglesClick(e) {
  if (e.target.closest('#settings-theme-toggle')) {
    toggleTheme();

    openSettingsModal();

    return true;
  }

  if (e.target.closest('#settings-sound-toggle')) {
    state.soundEnabled = !state.soundEnabled;

    saveState(state);

    openSettingsModal();

    return true;
  }

  if (e.target.closest('#settings-snow-toggle')) {
    window.toggleAcademySnow?.();
    openSettingsModal();
    return true;
  }

  if (e.target.closest('#settings-hotkeys-toggle') || e.target.closest('[data-toggle-hotkey-hints]')) {
    state.showHotkeyHints = !state.showHotkeyHints;

    saveState(state);

    applyHotkeyHintsVisibility();

    openSettingsModal();

    return true;
  }

  if (e.target.closest('#settings-reset-btn')) {
    closeSettingsModal();

    const rBtn = document.getElementById('reset-btn-d');

    if (rBtn) rBtn.click();

    return true;
  }

  // Echelon Program Selector Triggers & Modal Actions

  if (e.target.closest('[data-open-echelon-modal]')) {
    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if (modal && backdrop) {
      modal.style.display = 'block';

      backdrop.style.display = 'block';

      // Force repaint then add open class

      void modal.offsetWidth;

      modal.classList.add('is-open');

      backdrop.classList.add('is-open');

      activateModalFocusTrap(modal);

      if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
        try {
          navigator.vibrate(10);
        } catch (vErr) {
          logRuntimeWarning('events/click_main', vErr);
        }
      }
    }

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleEchelonModalSelectionClick(e) {
  if (e.target.closest('[data-close-echelon-modal]') || e.target.id === 'path-echelon-modal-backdrop') {
    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if (modal) {
      modal.classList.remove('is-open');
      releaseModalFocusTrap(modal);
    }

    if (backdrop) backdrop.classList.remove('is-open');

    setTimeout(() => {
      if (modal && !modal.classList.contains('is-open')) modal.style.display = 'none';

      if (backdrop && !backdrop.classList.contains('is-open')) backdrop.style.display = 'none';
    }, 240);

    return true;
  }

  const selectEchBtn = e.target.closest('[data-select-echelon]');
  if (selectEchBtn) {
    const rawVal = selectEchBtn.getAttribute('data-select-echelon');

    const targetEch = rawVal === 'all' ? 'all' : resolveEchelonId(rawVal);

    ensureExtendedState();

    state.selectedEchelon = targetEch;

    saveState(state);

    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if (modal) {
      modal.classList.remove('is-open');
      releaseModalFocusTrap(modal);
    }

    if (backdrop) backdrop.classList.remove('is-open');

    if (modal) modal.style.display = 'none';

    if (backdrop) backdrop.style.display = 'none';

    if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
      try {
        navigator.vibrate(12);
      } catch (vErr) {
        logRuntimeWarning('events/click_main', vErr);
      }
    }

    render();

    if (showTactileToast) {
      if (targetEch === 'all') {
        showTactileToast(`🌐 Выбран сквозной курс (все ${ALL_UNITS_COMBINED.length} уроков)`);
      } else {
        const em = getEchelonMeta(targetEch);

        showTactileToast(`${em.icon} Программа переключена: ${em.shortLabel}`);
      }
    }

    return true;
  }

  const zenToggleBtn = e.target.closest('[data-toggle-zen-rail]');
  if (zenToggleBtn) {
    ensureExtendedState();

    state.zenRailCollapsed = !state.zenRailCollapsed;

    saveState(state);

    if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
      try {
        navigator.vibrate(10);
      } catch (vErr) {
        logRuntimeWarning('events/click_main', vErr);
      }
    }

    render();

    if (showTactileToast) {
      showTactileToast(
        state.zenRailCollapsed ? '🧘 Дзен-режим включён: фокус на Пути' : '🎯 Радар подготовки развёрнут'
      );
    }

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleRailGotoTabClick(e) {
  // Right Rail: Direct Launch Active Step Micro-Pipeline (Theory, Cards, Zen IDE)

  const railTabStep = e.target.closest('[data-rail-goto-tab]');
  if (railTabStep) {
    const tabName = railTabStep.getAttribute('data-rail-goto-tab');

    const uid = railTabStep.getAttribute('data-rail-unit-id');

    if (uid && ALL_UNITS_COMBINED !== undefined) {
      const unitObj = ALL_UNITS_COMBINED.find((x) => x.id === uid);

      if (unitObj) {
        if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
          try {
            navigator.vibrate(10);
          } catch (vErr) {
            logRuntimeWarning('events/click_main', vErr);
          }
        }

        const trk = getTrackForUnit(uid);
        const actSk = (unitObj.skills || []).find((sk) => getSkillMP(sk.id) < 80) || unitObj.skills?.[0];
        const targetSkId = actSk ? actSk.id : '';
        if (pySkillViewState !== undefined && tabName) {
          pySkillViewState.tab = tabName;
        }

        location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;

        return true;
      }
    }
  }

  // Right Rail: Select unit from chapter segment indicator (Zero Friction Lens)

  const railSelectUnit = e.target.closest('[data-rail-select-unit]');
  if (railSelectUnit) {
    const uid = railSelectUnit.getAttribute('data-rail-select-unit');

    if (uid) {
      ensureExtendedState();

      state.railFocusedUnitId = uid;

      saveState(state);

      if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
        try {
          navigator.vibrate(8);
        } catch (vErr) {
          logRuntimeWarning('events/click_main', vErr);
        }
      }

      render();

      const targetNode = document.querySelector(`.hex-tactile-node[data-unit-id="${uid}"]`);

      if (targetNode) {
        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

        targetNode.classList.add('hex-node--active-pop');

        setTimeout(() => targetNode.classList.remove('hex-node--active-pop'), 1200);
      }

      return true;
    }
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleRailUnitLaunchClick(e) {
  // Right Rail: Direct Launch Active Lesson (Hero Single CTA & Zen Play)

  const railStartBtn = e.target.closest('[data-rail-start-active]');
  if (railStartBtn) {
    const uid = railStartBtn.getAttribute('data-rail-start-active');

    if (uid && ALL_UNITS_COMBINED !== undefined) {
      const unitObj = ALL_UNITS_COMBINED.find((x) => x.id === uid);

      if (unitObj) {
        if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
          try {
            navigator.vibrate(14);
          } catch (vErr) {
            logRuntimeWarning('events/click_main', vErr);
          }
        }

        const trk = getTrackForUnit(uid);

        const actSk = (unitObj.skills || []).find((sk) => getSkillMP(sk.id) < 80) || unitObj.skills?.[0];

        const targetSkId = actSk ? actSk.id : '';

        location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;

        return true;
      }
    }
  }

  // Right Rail: Jump to Path Node with highlight & spring camera

  const railJumpBtn = e.target.closest('[data-rail-jump-unit]');
  if (railJumpBtn && !e.target.closest('[data-rail-start-active]')) {
    const uid = railJumpBtn.getAttribute('data-rail-jump-unit');

    if (uid) {
      if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
        try {
          navigator.vibrate(10);
        } catch (vErr) {
          logRuntimeWarning('events/click_main', vErr);
        }
      }

      const targetNode = document.querySelector(`.hex-tactile-node[data-unit-id="${uid}"]`);

      if (targetNode) {
        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

        try {
          targetNode.focus();
        } catch (fErr) {
          logRuntimeWarning('events/click_main', fErr);
        }

        targetNode.classList.add('hex-node--active-pop');

        setTimeout(() => targetNode.classList.remove('hex-node--active-pop'), 1200);
      }
    }

    return true;
  }

  // Right Rail: Jump to Exam / Boss Node

  const railExamBtn = e.target.closest('[data-rail-jump-exam]');
  if (railExamBtn) {
    if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
      try {
        navigator.vibrate(12);
      } catch (vErr) {
        logRuntimeWarning('events/click_main', vErr);
      }
    }

    const examNode =
      document.querySelector('.hex-challenge-node') || document.querySelector('.hex-tactile-node:last-of-type');

    if (examNode) {
      examNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

      try {
        examNode.focus();
      } catch (fErr) {
        logRuntimeWarning('events/click_main', fErr);
      }

      examNode.classList.add('hex-node--active-pop');

      setTimeout(() => examNode.classList.remove('hex-node--active-pop'), 1200);
    }

    return true;
  }
  return false;
}

let _railHoverSyncBound = false;

function ensureRailHoverSyncBound() {
  if (_railHoverSyncBound) return;
  _railHoverSyncBound = true;
  // Right Rail: Sync hover between rail CTA and active node on path (Zero Attention Conflict)
  document.addEventListener('mouseover', function (ev) {
    const tgt = ev.target;
    const card = tgt?.closest ? tgt.closest('[data-rail-focus-card], [data-rail-start-active]') : null;
    if (card) {
      const uid = card.getAttribute('data-rail-focus-card') || card.getAttribute('data-rail-start-active');
      if (uid) {
        const node = document.querySelector('.hex-tactile-node[data-unit-id="' + uid + '"]');
        if (node) node.classList.add('hex-node--linked-hover');
      }
    }
  });
  document.addEventListener('mouseout', function (ev) {
    const tgt = ev.target;
    const card = tgt?.closest ? tgt.closest('[data-rail-focus-card], [data-rail-start-active]') : null;
    if (card) {
      const uid = card.getAttribute('data-rail-focus-card') || card.getAttribute('data-rail-start-active');
      if (uid) {
        const node = document.querySelector('.hex-tactile-node[data-unit-id="' + uid + '"]');
        if (node) node.classList.remove('hex-node--linked-hover');
      }
    }
  });
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleRailFocusAndPathModeClick(e) {
  ensureRailHoverSyncBound();

  // Path Mode Switcher ('game' | 'pro') SSOT
  const modeBtn = e.target.closest('[data-set-path-mode]');
  if (modeBtn) {
    const targetMode = modeBtn.getAttribute('data-set-path-mode');
    if (targetMode === 'game' || targetMode === 'pro') {
      ensureExtendedState();
      state.pathViewMode = targetMode;
      if (state && typeof state === 'object') {
        state.pathViewMode = targetMode;
      }
      saveState(state);

      const fromSettings =
        shellUiState.isSettingsModalOpen || !!e.target.closest('#settings-modal, .settings-modal-card');

      if (fromSettings) {
        closeSettingsModal();
        if (location.hash !== '#/path') {
          location.hash = '#/path';
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
          render();
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
        render();
      }

      const toastMsg = targetMode === 'pro' ? '💼 Включён профессиональный режим' : '🎮 Включён игровой режим Пути';
      if (showTactileToast) {
        showTactileToast(toastMsg, 'info');
      }
    }
    return true;
  }

  const nodeStyleBtn = e.target.closest('[data-set-path-node-style]');
  if (nodeStyleBtn) {
    const nodeStyle = nodeStyleBtn.getAttribute('data-set-path-node-style');

    if (nodeStyle === 'paw' || nodeStyle === 'button') {
      ensureExtendedState();

      state.pathNodeStyle = nodeStyle;

      saveState(state);

      render();

      if (shellUiState.isSettingsModalOpen) openSettingsModal();

      showTactileToast(nodeStyle === 'paw' ? '🐾 Стиль карты: лапки' : '◉ Стиль карты: кнопки');
    }

    return true;
  }
  return false;
}
