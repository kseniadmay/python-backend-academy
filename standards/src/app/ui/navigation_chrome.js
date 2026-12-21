import { renderTrustedHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { _drawerSavedScrollY, set__drawerSavedScrollY, state } from '../core/store.js';
import { applyThemeIcon } from '../core/theme.js';
import { currentRoute } from '../views/router.js';
import { buildUnifiedSidebarFootHTML, renderDominantHeroCard, renderUnifiedNavLinks } from './navigation.js';

export function openMobileDrawer() {
  const existing = document.getElementById('mobile-drawer-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'mobile-drawer-modal';
  modal.className = 'mobile-side-drawer-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  const curRoute =
    currentRoute !== undefined ? currentRoute : globalThis.location?.hash ? location.hash.replace('#', '') : '/';
  const mCount = state && Array.isArray(state.mastered) ? state.mastered.length : 0;
  let _level = 'Старт';
  if (mCount >= 80) _level = 'Middle';
  else if (mCount >= 50) _level = 'Junior+';
  else if (mCount >= 25) _level = 'Junior 2';
  else if (mCount >= 10) _level = 'Junior 1';

  renderTrustedHtml(
    modal,
    `
    <div class="mobile-side-drawer-panel">
      <!-- Header with Clickable Logo & Level Badge -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--line);">
        <div style="display:flex;align-items:center;gap:10px;cursor:default;user-select:none;">
          <svg class="brand-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="6" cy="6" r="2.2" fill="currentColor"/>
            <circle cx="18" cy="6" r="2.2" fill="currentColor"/>
            <circle cx="12" cy="18" r="2.2" fill="currentColor"/>
            <path d="M7.8 7.6 10.5 16M16.2 7.6 13.5 16M8.3 6h7.4" stroke="currentColor" stroke-width="2"/>
          </svg>
          <div>
            <div style="font-family:var(--font-d);font-size:1.12rem;font-weight:800;color:var(--ink);line-height:1.15;">Academy</div>
            <div style="font-size:0.78rem;color:var(--ink-muted);font-weight:500;">Python Backend</div>
          </div>
        </div>
        <div class="u-row u-gap-8">
          <button class="btn btn-ghost mobile-drawer-close-btn" style="padding:0;border-radius:10px;width:34px;height:34px;min-width:34px;min-height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:1px solid transparent;background:transparent;color:var(--ink-soft);transition:all 0.15s;" data-ui-click="close-mobile-drawer" aria-label="Закрыть меню" title="Закрыть меню">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:17px;height:17px;" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <!-- Single Dominant CTA: Hero-Action Card for Mobile -->
      ${renderDominantHeroCard(true)}

      <!-- Unified Nav Groups (Top, Тренажёры, Инструменты) -->
      ${renderUnifiedNavLinks(true, curRoute)}

      <div style="flex:1 1 auto;min-height:4px;"></div>

      <!-- Unified Footer HUD -->
      <div class="sidebar-foot" style="margin-top:auto;display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
        ${buildUnifiedSidebarFootHTML(true)}
      </div>
    </div>
  `
  );

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeMobileDrawer();
  });

  // Закрытие мобильного drawer свайпом влево
  const drawerPanelEl = modal.querySelector('.mobile-side-drawer-panel');
  if (drawerPanelEl) {
    let swipeStartX = 0,
      swipeStartY = 0;
    drawerPanelEl.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches && e.touches.length === 1) {
          swipeStartX = e.touches[0].clientX;
          swipeStartY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );
    drawerPanelEl.addEventListener(
      'touchend',
      function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - swipeStartX;
        const dy = e.changedTouches[0].clientY - swipeStartY;
        if (dx < -55 && Math.abs(dy) < 60) closeMobileDrawer();
      },
      { passive: true }
    );
  }

  // Запрет прокрутки фона при касании и свайпах
  modal.addEventListener(
    'touchmove',
    function (e) {
      const panel = modal.querySelector('.mobile-side-drawer-panel');
      if (!panel || e.target === modal || panel === e.target) {
        e.preventDefault();
        return;
      }
      if (panel.scrollHeight <= panel.clientHeight) {
        e.preventDefault();
        return;
      }
    },
    { passive: false }
  );

  // Запрет прокрутки фона колесиком мыши / тачпадом над бэкдропом
  modal.addEventListener(
    'wheel',
    function (e) {
      const panel = modal.querySelector('.mobile-side-drawer-panel');
      if (!panel || e.target === modal) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Надёжный Scroll Lock фона с запоминанием позиции
  set__drawerSavedScrollY(window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0);
  document.body.style.position = 'fixed';
  document.body.style.top = `-${_drawerSavedScrollY}px`;
  document.body.style.width = '100%';
  document.body.style.overflow = 'hidden';
  document.body.classList.add('mobile-drawer-open');
  document.documentElement.classList.add('mobile-drawer-open');

  document.body.appendChild(modal);
  applyThemeIcon();
  requestAnimationFrame(() => modal.classList.add('is-open'));
}

export function closeMobileDrawer(immediate) {
  const savedY = _drawerSavedScrollY || 0;
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';
  document.body.style.overflow = '';
  document.body.classList.remove('mobile-drawer-open');
  document.documentElement.classList.remove('mobile-drawer-open');
  window.scrollTo(0, savedY);

  const m = document.getElementById('mobile-drawer-modal');
  if (!m) return;
  if (immediate) {
    if (m && m.parentNode) m.remove();
    return;
  }
  if (m.classList.contains('is-closing')) return;
  m.classList.add('is-closing');
  setTimeout(() => {
    if (m && m.parentNode) m.remove();
  }, 190);
}

/* ================= SIDEBAR LEVEL BADGE & QUICK SEARCH ================= */

export function updateSidebarLevelBadge() {
  const badge = document.getElementById('sidebar-level-badge');
  if (!badge) return;
  const count = state && Array.isArray(state.mastered) ? state.mastered.length : 0;
  let level = 'Старт';
  if (count >= 80) {
    level = 'Middle';
  } else if (count >= 50) {
    level = 'Junior+';
  } else if (count >= 20) {
    level = 'Junior 2';
  } else if (count >= 3) {
    level = 'Junior 1';
  }
  badge.textContent = level;
}

export function mountAmbientChromeAndSidebarShell() {
  // Inject Ambient Background Orbs (.ambient-orb--burgundy & .ambient-orb--emerald), Onest Font, Bug Logger FAB, Global Pomodoro Pill & Sidebar Footer Quick Start

  (function initCocoonAtmosphereAndSidebar() {
    try {
      if (!localStorage.getItem('academy-obsidian-v2')) {
        localStorage.setItem('academy-obsidian-v2', '1');

        state.theme = 'dark';

        saveState(state);

        document.documentElement.setAttribute('data-theme', 'dark');
      } else if (!state.theme) {
        state.theme = 'dark';

        document.documentElement.setAttribute('data-theme', 'dark');
      }

      if (
        document.body &&
        !document.getElementById('ambient-orb-burgundy') &&
        !document.getElementById('ambient-orb-emerald') &&
        !document.querySelector('.ambient-orb')
      ) {
        const orb1 = document.createElement('div');

        orb1.id = 'ambient-orb-burgundy';

        orb1.className = 'ambient-orb ambient-orb--burgundy';

        document.body.insertBefore(orb1, document.body.firstChild);

        const orb2 = document.createElement('div');

        orb2.id = 'ambient-orb-emerald';

        orb2.className = 'ambient-orb ambient-orb--emerald';

        document.body.insertBefore(orb2, document.body.firstChild);
      }
    } catch (e) {
      logRuntimeWarning('ui/navigation', e);
    }

    const foot = document.querySelector('.sidebar-foot');

    if (!foot) return;

    // Clean Unified HUD: update streak & attach pop animation
    const streakNumSidebar = document.getElementById('streak-num-sidebar');
    if (streakNumSidebar) {
      streakNumSidebar.textContent = state.streak ? state.streak : 0;
    }
    const streakCell = document.getElementById('sidebar-streak-cell');
    if (streakCell && !streakCell.__popBound) {
      streakCell.__popBound = true;
      streakCell.addEventListener('click', function () {
        streakCell.classList.add('streak-pop');
        setTimeout(function () {
          streakCell.classList.remove('streak-pop');
        }, 450);
      });
    }

    // Настройки объединены в нижний ряд иконок сайдбара (.sidebar-settings-btn)

    const topbar = document.querySelector('.topbar');

    if (topbar && !topbar.querySelector('[data-open-settings-modal]')) {
      const topSettingsBtn = document.createElement('button');

      topSettingsBtn.className = 'icon-btn';

      topSettingsBtn.setAttribute('data-open-settings-modal', '');

      topSettingsBtn.setAttribute('title', 'Настройки');

      topSettingsBtn.setAttribute('aria-label', 'Настройки');

      renderTrustedHtml(topSettingsBtn, '⚙️');

      const rightContainer = topbar.querySelector('div[style*="display:flex"]');

      if (rightContainer) {
        rightContainer.insertBefore(topSettingsBtn, rightContainer.firstChild);

        // Removed duplicate top bug button per user request 13
      }
    }

    // Плавающая кнопка баг-репорта полностью отключена согласно DESIGN.md
    try {
      ['bug-report-btn', 'bug-fab-btn-floating', 'bug-report-btn-m', 'bug-report-btn-d'].forEach(function (bid) {
        const staleBtn = document.getElementById(bid);
        if (staleBtn) staleBtn.remove();
      });
    } catch (_e) {
      logRuntimeWarning('ui/navigation', _e);
    }
    // Реакция Sticky Problem Anchor на скролл за пределы условия и фокус экранной клавиатуры в Zen IDE
    if (!runtimeCache.zenAnchorFocusBound) {
      runtimeCache.zenAnchorFocusBound = true;
      const syncZenAnchorVisibility = function () {
        const anchor = document.getElementById('zen-sticky-anchor');
        if (!anchor) return;
        const descEl = document.querySelector('.zen-ide-stage .zen-task-desc');
        if (!descEl) {
          anchor.classList.remove('is-visible');
          return;
        }
        const rect = descEl.getBoundingClientRect();
        anchor.classList.toggle('is-visible', rect.bottom < 48);
      };
      window.addEventListener('scroll', syncZenAnchorVisibility, { passive: true });
      document.addEventListener('focusin', function (e) {
        const ed =
          e.target && e.target.closest
            ? e.target.closest('#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror')
            : null;
        const anchor = document.getElementById('zen-sticky-anchor');
        if (ed && anchor) anchor.classList.add('is-editor-focused');
      });
      document.addEventListener('focusout', function (e) {
        const ed =
          e.target && e.target.closest
            ? e.target.closest('#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror')
            : null;
        if (ed) {
          setTimeout(function () {
            const act = document.activeElement;
            const stillIn =
              act && act.closest && act.closest('#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror');
            const anchor = document.getElementById('zen-sticky-anchor');
            if (!stillIn && anchor) anchor.classList.remove('is-editor-focused');
          }, 80);
        }
      });
    }
  })();
}
