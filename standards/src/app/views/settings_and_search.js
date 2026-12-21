import { playSound } from '../core/audio.js';
import { escapeHtmlStr, renderTrustedHtml } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  cardsHubState,
  diagState,
  practiceHubState,
  pySkillViewState,
  set_isSettingsModalOpen,
  state,
  unitTestState,
} from '../core/store.js';
import {
  formatEffectiveDateHuman,
  formatTimeUntilCutoff,
  getCutoffDescription,
  getDayCutoffHour,
  setDayCutoffHour,
} from '../core/time_and_streak.js';
import { getPracticeDailyLimit } from '../domain/practical_srs.js';
import { getThermodynamicCooldownData, resetSrsQueueKeepHistory } from '../domain/srs.js';
import { MASTERY_TRACKS, todayXp } from '../domain/tracks.js';
import { showTactileToast } from '../ui/effects.js';
import { closeMobileDrawer } from '../ui/navigation.js';
import { currentRoute, render } from './router.js';

export function renderQuizModal(unitId, trackKey) {
  unitId = unitId || '1.1';

  trackKey = trackKey || 'python';

  const tr = MASTERY_TRACKS[trackKey] ? MASTERY_TRACKS[trackKey] : { routePrefix: '/python' };

  const targetHash = '#' + (tr.routePrefix ? tr.routePrefix.replace(/^#/, '') : 'python') + '/unittest/' + unitId;

  if (unitTestState) {
    unitTestState.unitId = unitId;

    unitTestState.trackKey = trackKey;

    unitTestState.started = false;

    unitTestState.idx = 0;

    unitTestState.selected = null;
  }

  if (location.hash === targetHash) {
    render();
  } else {
    location.hash = targetHash;
  }
}

// ==================== DRY SINGLE ENGINE: DASHBOARD & SIDEBAR FOCUS ====================

export function formatDurationHuman(totalMins) {
  const mins = Math.max(1, Math.round(Number(totalMins) || 0));
  if (mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}

// 2. Single Source of Truth for Thermodynamic Cooldown Progress (Глобальное здоровье памяти)

// Функция мгновенного обновления термодинамических плашек накала памяти
export function updateThermodynamicPills() {
  if (typeof getThermodynamicCooldownData !== 'function') return;
  const cdData = getThermodynamicCooldownData();
  ['sidebar', 'drawer'].forEach((pfx) => {
    const cdLabel = document.getElementById(`${pfx}-cooldown-label`);
    const cdPill = document.getElementById(`${pfx}-cooldown-pill`);
    if (cdLabel && cdPill) {
      const nextClass = cdData.cssClass
        ? `cooldown-pill sidebar-deck-cell ${cdData.cssClass}`
        : 'cooldown-pill sidebar-deck-cell';
      const nextTipHtml =
        `<div class="tooltip-tag" style="color:${cdData.tagColor};">${cdData.tooltipTag}</div>` +
        (cdData.tooltipDesc ? `<div class="tooltip-body">${cdData.tooltipDesc}</div>` : '');
      const styleKey = `${nextClass}|${cdData.bgGrad}|${cdData.borderCol}|${cdData.shadowGlow}|${cdData.textCol}`;
      if (cdPill.__lastThermoStyleKey !== styleKey) {
        cdPill.__lastThermoStyleKey = styleKey;
        cdPill.className = nextClass;
        cdPill.style.background = cdData.bgGrad;
        cdPill.style.borderColor = cdData.borderCol;
        cdPill.style.boxShadow = cdData.shadowGlow;
        cdPill.style.color = cdData.textCol;
        cdPill.style.opacity = '1';
        cdPill.style.cursor = 'default';
      }
      if (cdLabel.__lastHtml !== cdData.labelHtml) {
        cdLabel.__lastHtml = cdData.labelHtml;
        renderTrustedHtml(cdLabel, cdData.labelHtml);
      }

      let tipEl = cdPill.querySelector('.glass-hud-tooltip');
      if (!tipEl) {
        tipEl = document.createElement('div');
        tipEl.className = 'glass-hud-tooltip';
        cdPill.appendChild(tipEl);
      }
      if (tipEl.__lastHtml !== nextTipHtml) {
        tipEl.__lastHtml = nextTipHtml;
        renderTrustedHtml(tipEl, nextTipHtml);
      }
    }
  });

  // Автоматическая синхронизация текущего уровня прогрева горна за сутки
  try {
    ensureExtendedState();
    const dayVal = todayXp();
    document.querySelectorAll('.sprint-xp-pill').forEach(function (el) {
      renderTrustedHtml(el, `🔥 +${dayVal}°C<span class="sprint-xp-subtext"> за сутки</span>`);
      el.title = `Прогрев горна за сутки: ${dayVal}°C`;
    });
  } catch (_e) {
    logRuntimeWarning('views/settings_and_search', _e);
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
  } else if ((route === '/diagnostic' || route === '/topic/diag') && diagState) {
    extra = ` | diagStage=${diagState.stage} qIdx=${(diagState.idx || 0) + 1}`;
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
      ? `<p class="meta">Пока нет сохранённых заметок об ошибках.</p>`
      : state.bugReports
          .slice()
          .reverse()
          .map(
            (b, _idx) =>
              `<div class="panel" style="padding:10px 12px;margin-bottom:8px;">

          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.75rem;" class="meta">

            <span><b>${escapeHtmlStr(b.context || '')}</b></span>

            <span>${escapeHtmlStr(b.createdAt || '')}</span>

          </div>

          <div style="margin-top:4px;font-size:.88rem;white-space:pre-wrap;">${escapeHtmlStr(b.text || '')}</div>

        </div>`
          )
          .join('');

  const mdExport = state.bugReports.map((b, i) => `${i + 1}. [${b.context}] (${b.createdAt}): ${b.text}`).join('\n');

  const modal = document.createElement('div');

  modal.id = 'bug-report-modal';

  modal.className = 'modal-backdrop';

  renderTrustedHtml(
    modal,
    `

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🐞 Журнал замечаний и багов (${state.bugReports.length})</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-bug-modal>✕ Закрыть</button>

      </div>

      <p class="meta u-mb-8">Текущий экран зафиксирован автоматически: <code>${escapeHtmlStr(ctxStr)}</code></p>

      <textarea id="bug-report-input" class="code-editor" style="min-height:88px;font-family:var(--font-b);" placeholder="Опиши ошибку, опечатку или неудобство на этом экране…"></textarea>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px;">

        <button class="btn btn-primary" data-save-bug-report>💾 Сохранить замечание</button>

        ${state.bugReports.length > 0 ? `<button class="btn btn-clay" data-copy-bug-reports>📋 Скопировать все (${state.bugReports.length})</button>` : ''}

        ${state.bugReports.length > 0 ? `<button class="btn btn-ghost" data-download-bug-reports>⬇️ Скачать .json</button>` : ''}

      </div>

      <textarea id="bug-reports-export-box" class="sr-only" readonly>${escapeHtmlStr(mdExport)}</textarea>

      <div style="max-height:240px;overflow-y:auto;">${listHtml}</div>

    </div>`
  );

  document.body.appendChild(modal);
}

function buildSettingsNavAndPathSectionHTML(isGame, isPro, pathNodeStyle) {
  return `
    <div class="settings-section">
      <div class="settings-section-title">🧭 Разделы платформы</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:8px;margin-top:10px;">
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
      <p class="meta" style="margin-bottom:12px;font-size:0.82rem;">Выберите предпочтительный стиль отображения программы обучения:</p>
      <div class="settings-mode-grid">
        <button type="button" class="settings-mode-card ${isGame ? 'active' : ''}" data-set-path-mode="game">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">🎮</span><span class="settings-mode-name">Игровой режим</span>
            ${isGame ? '<span class="settings-mode-badge">Активен</span>' : ''}
          </div>
          <div class="settings-mode-desc">Извилистая игровой путь с анимированными узлами и карточками юнитов.</div>
        </button>
        <button type="button" class="settings-mode-card ${isPro ? 'active' : ''}" data-set-path-mode="pro">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">💼</span><span class="settings-mode-name">Профессиональный</span>
            ${isPro ? '<span class="settings-mode-badge">Активен</span>' : ''}
          </div>
          <div class="settings-mode-desc">Структурированный список уроков по главам с верхней Hero-карточкой фокуса и бейджами «Теория + Практика».</div>
        </button>
      </div>
      <div class="path-node-style-picker" role="group" aria-label="Форма узлов игрового Пути">
        <div class="path-node-style-label">Форма узлов</div>
        <button type="button" class="path-node-style-btn ${pathNodeStyle === 'paw' ? 'active' : ''}" data-set-path-node-style="paw" aria-pressed="${pathNodeStyle === 'paw'}">🐾 Лапки</button>
        <button type="button" class="path-node-style-btn ${pathNodeStyle === 'button' ? 'active' : ''}" data-set-path-node-style="button" aria-pressed="${pathNodeStyle === 'button'}">◉ Кнопки</button>
      </div>
    </div>`;
}

function buildSettingsUiAndSrsSectionHTML() {
  const isZenFinish = (state.srsSprintFinishMode || 'zen') === 'zen';
  return `
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🎨 Интерфейс и звук</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-theme-toggle">🌓 Тема: ${document.documentElement.getAttribute('data-theme') === 'light' ? 'Пергамент (Светлая)' : 'Обсидиан (Тёмная)'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-lang-toggle">🌐 Язык: ${state.lang === 'en' ? 'English (EN)' : 'Русский (RU)'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-sound-toggle">${state.soundEnabled ? '🔊 Звук: Включён' : '🔇 Звук: Выключен'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-snow-toggle">${window.isAcademySnowEnabled && window.isAcademySnowEnabled() ? '❄️ Снег: Включён' : '❄️ Снег: Выключен'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-action="toggle-srs-finish-mode" title="Переключить режим завершения спринта (Дзен-пауза для глаз)">${isZenFinish ? '🧘 Дзен-пауза: Вкл' : '🧘 Дзен-пауза: Выкл'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" id="settings-hotkeys-toggle" data-toggle-hotkey-hints title="Отображать подсказки горячих клавиш на карточках">${state.showHotkeyHints ? '⌨️ Подсказки клавиш: Вкл' : '⌨️ Подсказки клавиш: Выкл'}</button>
      </div>
      <p class="meta" style="margin:8px 0 0;font-size:0.78rem;color:var(--ink-muted);">Подсказки горячих клавиш (<kbd>Пробел</kbd>, <kbd>Esc</kbd>, <kbd>1</kbd>–<kbd>4</kbd>) на кнопках карточек. Сами клавиши активны всегда.</p>
    </div>
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🃏 Интервальное повторение (SRS)</div>
      <div class="sidebar-srs-settings" style="margin-top:10px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <div class="u-row-title"><span>🧘</span> <span>Дзен-пауза при завершении спринта</span></div>
          <div class="u-row-sub">Передышка и осмысление после повторения карточек</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${isZenFinish ? ' c-toggle-chip--emerald' : ''}" data-action="toggle-srs-finish-mode">${isZenFinish ? 'ВКЛ' : 'ВЫКЛ'}</button>
      </div>
      <div class="sidebar-srs-settings" style="margin-top:8px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <div class="u-row-title"><span>⚡</span> <span>Режим «Интенсив» (до скрининга)</span></div>
          <div class="u-row-sub">«Не знаю» возвращает карточку через 2–3 шага, короткие интервалы (0/1/1–2/2–3 дн)</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${state.srsIntensiveMode ? ' c-toggle-chip--amber' : ''}" data-action="toggle-srs-intensive-mode">${state.srsIntensiveMode ? 'ВКЛ' : 'ВЫКЛ'}</button>
      </div>
    </div>`;
}

function buildSettingsCutoffSectionHTML(cutoff) {
  const presets = [
    { h: 0, label: '00:00 (Полночь)' },
    { h: 2, label: '02:00' },
    { h: 4, label: '04:00 (Anki)' },
    { h: 5, label: '05:00' },
    { h: 6, label: '06:00 (Утро)' },
  ];
  const cutoffStr = `${String(cutoff).padStart(2, '0')}:00`;
  return `
    <div class="settings-section u-mt-20">
      <div class="settings-section-title u-row-between">
        <span style="display:flex;align-items:center;gap:6px;"><span>🌙</span> <span>Окончание суток (смена учебного дня)</span></span>
        <span class="settings-cutoff-badge" id="settings-cutoff-badge" style="font-size:0.80rem;font-weight:800;color:#f59e0b;font-family:var(--font-m);background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.30);padding:3px 9px;border-radius:999px;">${cutoffStr}</span>
      </div>
      <p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);line-height:1.45;">
        Час смены суток для ударного режима (стрика), суточного опыта и очереди повторений. Занятия до этого часа засчитываются в зачёт предыдущего дня — это защищает стрик от сгорания при ночной учёбе.
      </p>
      <div class="settings-cutoff-controller" style="display:flex;flex-direction:column;gap:12px;padding:14px 16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--line);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="-1" title="Уменьшить на 1 час">−</button>
            <div style="display:flex;flex-direction:column;">
              <span id="settings-cutoff-display" style="font-size:1.25rem;font-weight:900;color:var(--ink);font-family:var(--font-m);letter-spacing:0.02em;line-height:1.2;">${cutoffStr}</span>
              <span id="settings-cutoff-desc" style="font-size:0.74rem;color:var(--ink-muted);font-weight:600;margin-top:2px;">${getCutoffDescription(cutoff)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="1" title="Увеличить на 1 час">+</button>
        </div>
        <div class="u-row u-gap-10">
          <span class="u-mono-xs u-muted u-shrink-0">00:00</span>
          <input type="range" id="settings-cutoff-slider" min="0" max="23" step="1" value="${cutoff}" style="flex:1;accent-color:#f59e0b;cursor:pointer;height:6px;border-radius:999px;">
          <span class="u-mono-xs u-muted u-shrink-0">23:00</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;" role="group" aria-label="Быстрый выбор времени смены суток">
          ${presets
            .map(
              (p) =>
                `<button type="button" class="btn btn-ghost cutoff-preset-chip c-cutoff-chip ${cutoff === p.h ? 'active' : ''}" data-set-cutoff="${p.h}">${p.label}</button>`
            )
            .join('')}
        </div>
        <div id="settings-cutoff-status-info" style="margin-top:4px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);font-size:0.76rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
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
  const isAuth = Boolean(runtimeCache.authStatus && runtimeCache.authStatus.authenticated);
  return `
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🧪 Рубежные тесты</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-explain>${state.utShowExplanations ? '📝 Разбор после ответа: Вкл' : '📝 Разбор после ответа: Выкл'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-skipmodal>${state.utSkipStartModal ? '⏭️ Открывать тест без модалки: Вкл' : '⏭️ Открывать тест без модалки: Выкл'}</button>
      </div>
      <p class="meta" style="margin:10px 0 0;font-size:0.78rem;">Стартовая модалка — окно «Готовы начать тест?» перед рубежным тестом. Дублирует тихую ссылку под её кнопками.</p>
    </div>
    <div class="settings-section" style="margin-top:18px;border-top:1px solid var(--line);padding-top:16px;">
      <div class="settings-section-title">⏱️ Дневной лимит практического SRS</div>
      <p class="meta" style="margin:4px 0 10px;font-size:0.80rem;color:var(--ink-muted);">Ограничивает количество остывших задач на повторение в день в разделе «Интервалка → Практика».</p>
      <div class="settings-limit-grid" role="group" aria-label="Дневной лимит практического SRS">
        ${limitOpts.map((opt) => `<button type="button" class="settings-limit-btn ${curLim === opt.val ? 'active' : ''}" data-set-practice-limit="${opt.val}">${opt.label}</button>`).join('')}
      </div>
    </div>
    <div class="settings-section u-divider-top">
      <div class="settings-section-title u-row-between">
        <span>💾 Управление данными и сохранение</span>
        <span id="settings-save-feedback" style="font-size:0.78rem;font-weight:700;color:var(--emerald);opacity:0;transition:opacity 0.25s ease;">✓ Прогресс сохранён</span>
      </div>
      <p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);">Мгновенная фиксация прогресса в памяти браузера и скачивание резервной копии .json:</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="btn btn-primary c-quick-save-btn" id="btn-settings-quick-save" data-action="quick-save-backup"><span>💾</span> <span>Сохраниться</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" id="btn-settings-quick-upload" data-action="quick-upload-backup"><span>📂</span> <span>Загрузить бэкап</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-handover><span>🔄</span> <span>Перенос контекста</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-bug-modal><span>🐞</span> <span>Журнал замечаний</span></button>
        <input type="file" id="settings-file-input" accept=".json,application/json" class="u-hidden">
      </div>
    </div>
    ${
      isHttp
        ? `<div class="settings-section" id="settings-auth-section" style="margin-top:20px;border-top:1px solid var(--line);padding-top:16px;">
        <div class="settings-section-title">🔐 Сессия</div>
        <p class="meta u-caption-sm">${isAuth ? 'Завершить текущую сессию доступа на этом устройстве.' : 'Войти для доступа к личному профилю и синхронизации.'}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost" id="settings-auth-toggle" data-auth-action="toggle" style="font-size:0.84rem;padding:9px 14px;border-radius:12px;display:inline-flex;align-items:center;gap:8px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span class="auth-btn-label">${isAuth ? 'Выйти из сессии' : 'Войти'}</span>
          </button>
        </div>
      </div>`
        : ''
    }
    <div class="settings-section" style="margin-top:20px;border-top:1px solid rgba(239, 68, 68, 0.25);padding-top:16px;">
      <div class="settings-section-title" style="color:#f87171;display:flex;align-items:center;gap:6px;"><span>🚨 Опасная зона</span></div>
      <p class="meta u-caption-sm">Сброс обнулит пройденные микро-шаги, карточки и решения. Резервная копия будет сохранена автоматически.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" id="settings-reset-srs-queue-btn" style="font-size:0.85rem;color:#fbbf24;border-color:rgba(245,158,11,0.34);background:rgba(245,158,11,0.08);">🔄 Обнулить очередь SRS (сохранить историю)</button>
        <button type="button" class="btn btn-ghost" id="settings-reset-btn" style="font-size:0.85rem;color:#f87171;border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.06);">⚠️ Сбросить прогресс</button>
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
  set_isSettingsModalOpen(true);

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

  renderTrustedHtml(
    modal,
    `<div class="modal-card settings-modal-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <h2 style="margin:0;font-size:1.35rem;display:flex;align-items:center;gap:10px;"><span>⚙️</span> Настройки платформы</h2>
        <button class="btn btn-ghost u-pad-sm" data-close-settings-modal aria-label="Закрыть">✕ Закрыть</button>
      </div>
      ${buildSettingsNavAndPathSectionHTML(isGame, isPro, pathNodeStyle)}
      ${buildSettingsUiAndSrsSectionHTML()}
      ${buildSettingsCutoffSectionHTML(cutoff)}
      ${buildSettingsDataAndDangerSectionHTML()}
    </div>`
  );

  document.body.appendChild(modal);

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
      const h = parseInt(e.target.value, 10);
      if (!isNaN(h)) {
        setDayCutoffHour(h);
        updateCutoffInSettingsModal(h, false);
      }
    });
    cutoffSlider.addEventListener('change', (e) => {
      const h = parseInt(e.target.value, 10);
      if (!isNaN(h)) {
        showTactileToast('✓ Окончание суток: ' + String(h).padStart(2, '0') + ':00');
        playSound('click');
      }
    });
  }
}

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
  if (slider && updateSlider !== false) slider.value = hour;

  // Update preset chips
  document.querySelectorAll('[data-set-cutoff]').forEach((btn) => {
    const btnH = parseInt(btn.getAttribute('data-set-cutoff'), 10);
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
    renderTrustedHtml(
      statusEl,
      `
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
  render();
}

export function closeSettingsModal() {
  set_isSettingsModalOpen(false);

  const m = document.getElementById('settings-modal');

  if (m) m.remove();

  render();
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

  renderTrustedHtml(
    modal,
    `

    <div class="modal-card streak-modal-card c-streak-modal">

      <div style="font-size:3.2rem;margin-bottom:10px;line-height:1;filter:drop-shadow(0 0 16px rgba(245,158,11,0.65));">🔥</div>

      <h3 style="margin:0 0 8px;font-size:1.3rem;font-weight:800;color:var(--ink);">Ударный режим: ${streakDays} ${streakPlural} подряд</h3>

      <p style="font-size:0.85rem;color:var(--ink-muted);line-height:1.5;margin:0 0 18px;">

        Занимайтесь каждый день хотя бы по 2 минуты (1 микро-шаг), чтобы сохранять прогресс и приумножать стрик!

      </p>

      <div style="padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);margin-bottom:12px;font-size:0.80rem;color:#fbbf24;font-weight:700;">

        ⚡ Опыт за сутки: ${todayXp()} XP (Цель: ${state.dailyGoal || 50} XP)

      </div>

      <div style="margin-bottom:20px;font-size:0.75rem;color:var(--ink-muted);display:flex;align-items:center;justify-content:center;gap:6px;">
        <span>🌙 Окончание суток: <strong class="u-ink">${String(getDayCutoffHour()).padStart(2, '0')}:00</strong></span>
        <span>·</span>
        <button type="button" data-open-settings-from-streak style="background:none;border:none;padding:0;color:#f59e0b;font-weight:700;font-size:0.75rem;cursor:pointer;text-decoration:underline;">
          настроить
        </button>
      </div>

      <button type="button" class="btn btn-primary" data-close-streak-modal style="width:100%;padding:11px 16px;border-radius:12px;font-weight:700;font-size:0.9rem;background:linear-gradient(135deg, #f59e0b 0%, #d97706 100%);border:none;color:#000;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,0.35);">

        Продолжить ➔

      </button>

    </div>

  `
  );

  document.body.appendChild(modal);

  const closeBtn = modal.querySelector('[data-close-streak-modal]');

  const closeModal = () => {
    modal.remove();
  };

  if (closeBtn) closeBtn.onclick = closeModal;

  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
}

export {
  advanceToNextSrsNote,
  computeNoteThermodynamicDelta,
  findLinkedSkillAndDeckForNote,
  findOwnerSkillForNoteId,
  hasNoteErrorTrigger,
  healNoteSrsFromTaskSuccess,
  isCardLeechForNote,
  resolveSrsNoteSessionContext,
  scrollSrsNoteToTop,
  syncNoteSrsFromCardRating,
  syncNoteSrsFromTaskFailure,
  viewDocsHub,
} from './note_srs_sync.js';
export {
  buildHandoverMarkdown,
  closeQuickSearchModal,
  ensureQuickSearchModal,
  importAndMergeBackupJsonString,
  openHandoverModal,
  openQuickSearchModal,
} from './quick_search_and_handover.js';
