import { currentRoute, requestRender } from '../core/app_bus.js';
import { playSound } from '../core/audio.js';
import { html, joinHtml, renderHtml } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  cardsHubState,
  practiceHubState,
  pySkillViewState,
  sessionViewState,
  shellUiState,
  state,
} from '../core/store.js';
import {
  formatEffectiveDateHuman,
  formatTimeUntilCutoff,
  getCutoffDescription,
  getDayCutoffHour,
  setDayCutoffHour,
} from '../core/time_and_streak.js';
import { getPracticeDailyLimit } from '../domain/practical_srs.js';
import { resetSrsQueueKeepHistory } from '../domain/srs.js';
import { MASTERY_TRACKS } from '../domain/tracks.js';
import { todayXp } from '../domain/tracks_gamification.js';
import { showTactileToast } from '../ui/effects.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from '../ui/modal_focus.js';
import { closeMobileDrawer } from '../ui/navigation_chrome.js';

/**
 * @param {string} rawUnitId
 * @param {string} rawTrackKey
 */
export function renderQuizModal(rawUnitId, rawTrackKey) {
  const unitId = rawUnitId || '1.1';

  const trackKey = rawTrackKey || 'python';

  const tr = MASTERY_TRACKS[trackKey] ? MASTERY_TRACKS[trackKey] : { routePrefix: '/python' };

  const targetHash = '#' + (tr.routePrefix ? tr.routePrefix.replace(/^#/, '') : 'python') + '/unittest/' + unitId;

  if (sessionViewState.unitTest) {
    sessionViewState.unitTest.unitId = unitId;

    sessionViewState.unitTest.trackKey = trackKey;

    sessionViewState.unitTest.started = false;

    sessionViewState.unitTest.idx = 0;

    sessionViewState.unitTest.selected = null;
  }

  if (location.hash === targetHash) {
    requestRender();
  } else {
    location.hash = targetHash;
  }
}

// Floating Bug Report Logger ("🐞 Сообщить о баге")

export function getCurrentBugContextString() {
  const route = currentRoute();

  let extra = '';

  if (route.indexOf('/skill/') !== -1 && pySkillViewState) {
    extra = ` | skill=${pySkillViewState.sid} tab=${pySkillViewState.tab} note=${pySkillViewState.kId || ''} step=${(pySkillViewState.stepIdx || 0) + 1} chunk=${(pySkillViewState.chunkIdx || 0) + 1} deck=${pySkillViewState.fId || ''} card=${(pySkillViewState.cardIdx || 0) + 1} task=${pySkillViewState.taskId || ''}`;
  } else if (route === '/cards' && cardsHubState) {
    extra = ` | deck=${cardsHubState.deckId || ''} card=${(cardsHubState.cardIdx || 0) + 1}`;
  } else if (route === '/practice' && practiceHubState) {
    extra = ` | task=${practiceHubState.taskId || ''}`;
  } else if ((route === '/diagnostic' || route === '/topic/diag') && sessionViewState.diag) {
    extra = ` | diagStage=${sessionViewState.diag.stage} qIdx=${(sessionViewState.diag.idx || 0) + 1}`;
  }

  return `#${route}${extra}`;
}

export function openBugReportModal() {
  ensureExtendedState();

  if (!Array.isArray(state.bugReports)) state.bugReports = [];

  const existing = document.getElementById('bug-report-modal');

  if (existing) existing.remove();

  const ctxStr = getCurrentBugContextString();

  const listHtml =
    state.bugReports.length === 0
      ? html`<p class="meta">Пока нет сохранённых заметок об ошибках.</p>`
      : joinHtml(
          state.bugReports
            .slice()
            .reverse()
            .map(
              (b, _idx) =>
                html`<div class="panel cfg-item-pad">

          <div class="meta cfg-meta-split">

            <span><b>${b.context || ''}</b></span>

            <span>${b.createdAt || ''}</span>

          </div>

          <div class="cfg-pre-body">${b.text || ''}</div>

        </div>`
            )
        );

  const mdExport = state.bugReports.map((b, i) => `${i + 1}. [${b.context}] (${b.createdAt}): ${b.text}`).join('\n');

  const modal = document.createElement('div');

  modal.id = 'bug-report-modal';

  modal.className = 'modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Журнал замечаний и багов');

  renderHtml(
    modal,
    html`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🐞 Журнал замечаний и багов (${state.bugReports.length})</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-bug-modal>✕ Закрыть</button>

      </div>

      <p class="meta u-mb-8">Текущий экран зафиксирован автоматически: <code>${ctxStr}</code></p>

      <textarea id="bug-report-input" class="code-editor cfg-textarea-md" placeholder="Опиши ошибку, опечатку или неудобство на этом экране…"></textarea>

      <div class="cfg-toolbar-row">

        <button class="btn btn-primary" data-save-bug-report>💾 Сохранить замечание</button>

        ${state.bugReports.length > 0 ? html`<button class="btn btn-clay" data-copy-bug-reports>📋 Скопировать все (${state.bugReports.length})</button>` : ''}

        ${state.bugReports.length > 0 ? html`<button class="btn btn-ghost" data-download-bug-reports>⬇️ Скачать .json</button>` : ''}

      </div>

      <textarea id="bug-reports-export-box" class="sr-only" readonly>${mdExport}</textarea>

      <div class="cfg-scroll-box">${listHtml}</div>

    </div>`
  );

  document.body.appendChild(modal);
  activateModalFocusTrap(modal, {
    initialFocusEl: /** @type {HTMLElement | null} */ (modal.querySelector('#bug-report-input')),
  });
}

/**
 * @param {boolean} isGame
 * @param {boolean} isPro
 * @param {string} pathNodeStyle
 */
function buildSettingsNavAndPathSectionHTML(isGame, isPro, pathNodeStyle) {
  return html`
    <div class="settings-section">
      <div class="settings-section-title">🧭 Разделы платформы</div>
      <div class="cfg-stats-grid">
        <a href="#/" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🏠 Дашборд</a>
        <a href="#/path" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🗺️ Путь</a>
        <a href="#/map" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📚 Карта модулей</a>
        <a href="#/practice" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💻 Практика IDE</a>
        <a href="#/cards" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🃏 Карточки</a>
        <a href="#/mock" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💼 Собеседование</a>
        <a href="#/docs" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📖 Справочник</a>
        <a href="#/sandbox" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🧪 Песочница</a>
      </div>
    </div>
    <div class="settings-section">
      <div class="settings-section-title">🎓 Режим экрана «Путь»</div>
      <p class="meta cfg-field-gap">Выберите предпочтительный стиль отображения программы обучения:</p>
      <div class="settings-mode-grid">
        <button type="button" class="settings-mode-card ${isGame ? 'active' : ''}" data-set-path-mode="game">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">🎮</span><span class="settings-mode-name">Игровой режим</span>
            ${isGame ? html`<span class="settings-mode-badge">Активен</span>` : ''}
          </div>
          <div class="settings-mode-desc">Извилистая игровой путь с анимированными узлами и карточками юнитов.</div>
        </button>
        <button type="button" class="settings-mode-card ${isPro ? 'active' : ''}" data-set-path-mode="pro">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">💼</span><span class="settings-mode-name">Профессиональный</span>
            ${isPro ? html`<span class="settings-mode-badge">Активен</span>` : ''}
          </div>
          <div class="settings-mode-desc">Структурированный список уроков по главам с верхней Hero-карточкой фокуса и бейджами «Теория + Практика».</div>
        </button>
      </div>
      <div class="path-node-style-picker" role="group" aria-label="Форма узлов игрового Пути">
        <div class="path-node-style-label">Форма узлов</div>
        <button type="button" class="path-node-style-btn ${pathNodeStyle === 'paw' ? 'active' : ''} s-cfg-40" data-set-path-node-style="paw" aria-pressed="${pathNodeStyle === 'paw'}">🐾 Лапки</button>
        <button type="button" class="path-node-style-btn ${pathNodeStyle === 'button' ? 'active' : ''} s-cfg-39" data-set-path-node-style="button" aria-pressed="${pathNodeStyle === 'button'}">◉ Кнопки</button>
      </div>
    </div>`;
}

function buildSettingsUiAndSrsSectionHTML() {
  const isZenFinish = (state.srsSprintFinishMode || 'zen') === 'zen';
  return html`
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🎨 Интерфейс и звук</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-theme-toggle">🌓 Тема: ${document.documentElement.getAttribute('data-theme') === 'light' ? 'Пергамент (Светлая)' : 'Обсидиан (Тёмная)'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-sound-toggle">${state.soundEnabled ? '🔊 Звук: Включён' : '🔇 Звук: Выключен'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-snow-toggle">${window.isAcademySnowEnabled?.() ? '❄️ Снег: Включён' : '❄️ Снег: Выключен'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" id="settings-hotkeys-toggle" data-toggle-hotkey-hints title="Отображать подсказки горячих клавиш на карточках">${state.showHotkeyHints ? '⌨️ Подсказки клавиш: Вкл' : '⌨️ Подсказки клавиш: Выкл'}</button>
      </div>
      <p class="meta cfg-hint-muted">Подсказки горячих клавиш (<kbd>Пробел</kbd>, <kbd>Esc</kbd>, <kbd>1</kbd>–<kbd>4</kbd>) на кнопках карточек. Сами клавиши активны всегда.</p>
    </div>
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🃏 Интервальное повторение (SRS)</div>
      <div class="sidebar-srs-settings cfg-row-card-md">
        <div>
          <div class="u-row-title"><span>🧘</span> <span>Дзен-пауза при завершении спринта</span></div>
          <div class="u-row-sub">Передышка и осмысление после повторения карточек</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${isZenFinish ? ' c-toggle-chip--emerald' : ''}" data-action="toggle-srs-finish-mode">${isZenFinish ? 'ВКЛ' : 'ВЫКЛ'}</button>
      </div>
      <div class="sidebar-srs-settings cfg-row-card-sm">
        <div>
          <div class="u-row-title"><span>⚡</span> <span>Режим «Интенсив» (до скрининга)</span></div>
          <div class="u-row-sub">«Не знаю» возвращает карточку через 2–3 шага, короткие интервалы (0/1/1–2/2–3 дн)</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${state.srsIntensiveMode ? ' c-toggle-chip--amber' : ''}" data-action="toggle-srs-intensive-mode">${state.srsIntensiveMode ? 'ВКЛ' : 'ВЫКЛ'}</button>
      </div>
    </div>`;
}

/** @param {number} cutoff */
function buildSettingsCutoffSectionHTML(cutoff) {
  const presets = [
    { h: 0, label: '00:00 (Полночь)' },
    { h: 2, label: '02:00' },
    { h: 4, label: '04:00 (Anki)' },
    { h: 5, label: '05:00' },
    { h: 6, label: '06:00 (Утро)' },
  ];
  const cutoffStr = `${String(cutoff).padStart(2, '0')}:00`;
  return html`
    <div class="settings-section u-mt-20">
      <div class="settings-section-title u-row-between">
        <span class="cfg-inline-sm"><span>🌙</span> <span>Окончание суток (смена учебного дня)</span></span>
        <span class="settings-cutoff-badge cfg-amber-pill" id="settings-cutoff-badge">${cutoffStr}</span>
      </div>
      <p class="meta cfg-note-prose">
        Час смены суток для ударного режима (стрика), суточного опыта и очереди повторений. Занятия до этого часа засчитываются в зачёт предыдущего дня – это защищает стрик от сгорания при ночной учёбе.
      </p>
      <div class="settings-cutoff-controller cfg-surface-card">
        <div class="cfg-split-row">
          <div class="cfg-inline-lg">
            <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="-1" title="Уменьшить на 1 час">−</button>
            <div class="cfg-col">
              <span id="settings-cutoff-display" class="cfg-stat-mono">${cutoffStr}</span>
              <span id="settings-cutoff-desc" class="cfg-caption-muted">${getCutoffDescription(cutoff)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="1" title="Увеличить на 1 час">+</button>
        </div>
        <div class="u-row u-gap-10">
          <span class="u-mono-xs u-muted u-shrink-0">00:00</span>
          <input type="range" id="settings-cutoff-slider" min="0" max="23" step="1" value="${cutoff}" class="cfg-range-amber">
          <span class="u-mono-xs u-muted u-shrink-0">23:00</span>
        </div>
        <div class="cfg-chips-row" role="group" aria-label="Быстрый выбор времени смены суток">
          ${presets.map(
            (p) =>
              html`<button type="button" class="btn btn-ghost cutoff-preset-chip c-cutoff-chip ${cutoff === p.h ? 'active' : ''}" data-set-cutoff="${p.h}">${p.label}</button>`
          )}
        </div>
        <div id="settings-cutoff-status-info" class="cfg-soft-bar">
          <span class="u-muted">🗓 Учебный день: <strong class="u-ink">${formatEffectiveDateHuman()}</strong></span>
          <span class="u-emerald u-fw-700">⏳ До смены дня: ${formatTimeUntilCutoff(cutoff)}</span>
        </div>
      </div>
    </div>`;
}

function buildSettingsDataAndDangerSectionHTML() {
  const curLim = getPracticeDailyLimit();
  const limitOpts = [
    { val: 0, label: 'Без лимита' },
    { val: 3, label: '3 задачи' },
    { val: 5, label: '5 задач' },
    { val: 10, label: '10 задач' },
  ];
  const isHttp = Boolean(globalThis.location) && (location.protocol === 'http:' || location.protocol === 'https:');
  const isAuth = Boolean(runtimeCache.authStatus?.authenticated);
  return html`
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🧪 Рубежные тесты</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-explain>${state.utShowExplanations ? '📝 Разбор после ответа: Вкл' : '📝 Разбор после ответа: Выкл'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-skipmodal>${state.utSkipStartModal ? '⏭️ Открывать тест без модалки: Вкл' : '⏭️ Открывать тест без модалки: Выкл'}</button>
      </div>
      <p class="meta cfg-hint-sm">Стартовая модалка – окно «Готовы начать тест?» перед рубежным тестом. Дублирует тихую ссылку под её кнопками.</p>
    </div>
    <div class="settings-section cfg-divider-md">
      <div class="settings-section-title">⏱️ Дневной лимит практического SRS</div>
      <p class="meta cfg-note-md">Ограничивает количество остывших задач на повторение в день в разделе «Интервалка → Практика».</p>
      <div class="settings-limit-grid" role="group" aria-label="Дневной лимит практического SRS">
        ${limitOpts.map((opt) => html`<button type="button" class="settings-limit-btn ${curLim === opt.val ? 'active' : ''}" data-set-practice-limit="${opt.val}">${opt.label}</button>`)}
      </div>
    </div>
    <div class="settings-section u-divider-top">
      <div class="settings-section-title u-row-between">
        <span>💾 Управление данными и сохранение</span>
        <span id="settings-save-feedback" class="cfg-saved-badge">✓ Прогресс сохранён</span>
      </div>
      <p class="meta cfg-note-lg">Мгновенная фиксация прогресса в памяти браузера и скачивание резервной копии .json:</p>
      <div class="cfg-actions-row">
        <button type="button" class="btn btn-primary c-quick-save-btn" id="btn-settings-quick-save" data-action="quick-save-backup"><span>💾</span> <span>Сохраниться</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" id="btn-settings-quick-upload" data-action="quick-upload-backup"><span>📂</span> <span>Загрузить бэкап</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-handover><span>🔄</span> <span>Перенос контекста</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-bug-modal><span>🐞</span> <span>Журнал замечаний</span></button>
        <input type="file" id="settings-file-input" accept=".json,application/json" class="u-hidden">
      </div>
    </div>
    ${
      isHttp
        ? html`<div class="settings-section cfg-divider-lg" id="settings-auth-section">
        <div class="settings-section-title">🔐 Сессия</div>
        <p class="meta u-caption-sm">${isAuth ? 'Завершить текущую сессию доступа на этом устройстве.' : 'Войти для доступа к личному профилю и синхронизации.'}</p>
        <div class="cfg-row-md">
          <button type="button" class="btn btn-ghost cfg-action-btn" id="settings-auth-toggle" data-auth-action="toggle">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span class="auth-btn-label">${isAuth ? 'Выйти из сессии' : 'Войти'}</span>
          </button>
        </div>
      </div>`
        : ''
    }
    <div class="settings-section cfg-danger-divider">
      <div class="settings-section-title cfg-danger-label"><span>🚨 Опасная зона</span></div>
      <p class="meta u-caption-sm">Сброс обнулит пройденные микро-шаги, карточки и решения. Резервная копия будет сохранена автоматически.</p>
      <div class="cfg-row-lg">
        <button type="button" class="btn btn-ghost cfg-alert-amber" id="settings-reset-srs-queue-btn">🔄 Обнулить очередь SRS (сохранить историю)</button>
        <button type="button" class="btn btn-ghost cfg-alert-danger" id="settings-reset-btn">⚠️ Сбросить прогресс</button>
      </div>
    </div>`;
}

export function openSettingsModal() {
  try {
    closeMobileDrawer(true);
  } catch (_e) {
    logRuntimeWarning('views/settings_and_search', _e);
  }
  ensureExtendedState();
  shellUiState.isSettingsModalOpen = true;

  const existing = document.getElementById('settings-modal');
  if (existing) existing.remove();

  const isGame = state.pathViewMode !== 'pro';
  const isPro = state.pathViewMode === 'pro';
  const pathNodeStyle = state.pathNodeStyle === 'button' ? 'button' : 'paw';
  const cutoff = getDayCutoffHour();

  const modal = document.createElement('div');
  modal.id = 'settings-modal';
  modal.className = 'modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  renderHtml(
    modal,
    html`<div class="modal-card settings-modal-card">
      <div class="cfg-head-row">
        <h2 class="cfg-page-title"><span>⚙️</span> Настройки платформы</h2>
        <button class="btn btn-ghost u-pad-sm" data-close-settings-modal aria-label="Закрыть">✕ Закрыть</button>
      </div>
      ${buildSettingsNavAndPathSectionHTML(isGame, isPro, pathNodeStyle)}
      ${buildSettingsUiAndSrsSectionHTML()}
      ${buildSettingsCutoffSectionHTML(cutoff)}
      ${buildSettingsDataAndDangerSectionHTML()}
    </div>`
  );

  document.body.appendChild(modal);
  activateModalFocusTrap(modal);

  const resetSrsQueueBtn = modal.querySelector('#settings-reset-srs-queue-btn');
  if (resetSrsQueueBtn) {
    resetSrsQueueBtn.addEventListener('click', () => {
      resetSrsQueueKeepHistory();
      playSound('click');
    });
  }
  const cutoffSlider = modal.querySelector('#settings-cutoff-slider');
  if (cutoffSlider) {
    cutoffSlider.addEventListener('input', (e) => {
      const h = parseInt(/** @type {HTMLInputElement | null} */ (e.target)?.value || '', 10);
      if (!Number.isNaN(h)) {
        setDayCutoffHour(h);
        updateCutoffInSettingsModal(h, false);
      }
    });
    cutoffSlider.addEventListener('change', (e) => {
      const h = parseInt(/** @type {HTMLInputElement | null} */ (e.target)?.value || '', 10);
      if (!Number.isNaN(h)) {
        showTactileToast('✓ Окончание суток: ' + String(h).padStart(2, '0') + ':00');
        playSound('click');
      }
    });
  }
}

/**
 * @param {number | string} h
 * @param {boolean} [updateSlider]
 */
export function updateCutoffInSettingsModal(h, updateSlider) {
  const hour = Math.max(0, Math.min(23, Math.floor(Number(h) || 0)));
  const hourStr = String(hour).padStart(2, '0') + ':00';

  const badge = document.getElementById('settings-cutoff-badge');
  if (badge) badge.textContent = hourStr;

  const display = document.getElementById('settings-cutoff-display');
  if (display) display.textContent = hourStr;

  const desc = document.getElementById('settings-cutoff-desc');
  if (desc) desc.textContent = getCutoffDescription(hour);

  const slider = document.getElementById('settings-cutoff-slider');
  if (slider && updateSlider !== false) slider.value = String(hour);

  // Update preset chips
  document.querySelectorAll('[data-set-cutoff]').forEach((btn) => {
    const btnH = parseInt(btn.getAttribute('data-set-cutoff') || '', 10);
    if (btnH === hour) {
      btn.classList.add('active');
      btn.style.borderColor = '#f59e0b';
      btn.style.color = '#f59e0b';
    } else {
      btn.classList.remove('active');
      btn.style.borderColor = '';
      btn.style.color = '';
    }
  });

  // Update status info
  const statusEl = document.getElementById('settings-cutoff-status-info');
  if (statusEl) {
    renderHtml(
      statusEl,
      html`
      <span class="u-muted">
        🗓 Учебный день: <strong class="u-ink">${formatEffectiveDateHuman()}</strong>
      </span>
      <span class="u-emerald u-fw-700">
        ⏳ До смены дня: ${formatTimeUntilCutoff(hour)}
      </span>
    `
    );
  }

  // Update underlying views (Dashboard, Heatmap, etc.)
  requestRender();
}

export function closeSettingsModal() {
  shellUiState.isSettingsModalOpen = false;

  const m = document.getElementById('settings-modal');

  if (m) {
    releaseModalFocusTrap(m);
    m.remove();
  }

  requestRender();
}

export function openStreakModal() {
  const existing = document.getElementById('streak-modal');

  if (existing) existing.remove();

  const streakDays = state.streak || 0;

  const streakPlural =
    streakDays % 10 === 1 && streakDays % 100 !== 11
      ? 'день'
      : streakDays % 10 >= 2 && streakDays % 10 <= 4 && (streakDays % 100 < 10 || streakDays % 100 >= 20)
        ? 'дня'
        : 'дней';

  const modal = document.createElement('div');

  modal.id = 'streak-modal';

  modal.className = 'modal-backdrop';

  modal.setAttribute('role', 'dialog');

  modal.setAttribute('aria-modal', 'true');

  renderHtml(
    modal,
    html`

    <div class="modal-card streak-modal-card c-streak-modal">

      <div class="cfg-hero-glow">🔥</div>

      <h3 class="cfg-modal-title">Ударный режим: ${streakDays} ${streakPlural} подряд</h3>

      <p class="cfg-muted-lead">

        Занимайтесь каждый день хотя бы по 2 минуты (1 микро-шаг), чтобы сохранять прогресс и приумножать стрик!

      </p>

      <div class="cfg-amber-banner">

        ⚡ Опыт за сутки: ${todayXp()} XP (Цель: ${state.dailyGoal || 50} XP)

      </div>

      <div class="cfg-center-note">
        <span>🌙 Окончание суток: <strong class="u-ink">${String(getDayCutoffHour()).padStart(2, '0')}:00</strong></span>
        <span>·</span>
        <button type="button" data-open-settings-from-streak class="cfg-link-btn">
          настроить
        </button>
      </div>

      <button type="button" class="btn btn-primary cfg-amber-cta" data-close-streak-modal>

        Продолжить ➔

      </button>

    </div>

  `
  );

  document.body.appendChild(modal);
  activateModalFocusTrap(modal);

  const closeBtn = modal.querySelector('[data-close-streak-modal]');

  const closeModal = () => {
    releaseModalFocusTrap(modal);
    modal.remove();
  };

  if (closeBtn) /** @type {HTMLElement} */ (closeBtn).onclick = closeModal;

  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
}
