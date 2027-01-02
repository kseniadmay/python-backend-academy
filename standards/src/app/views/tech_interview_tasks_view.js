import { STAR_SCENARIOS, TECH_INTERVIEW_STAGES } from '../../data/chunks_bridge.js';
import { formatPomo } from '../core/audio.js';
import { escapeHtmlStr, html } from '../core/html.js';
import { getIdeDraft } from '../core/persistence.js';
import { ensureIdeTasksLoaded } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { mockInterviewState, sessionViewState } from '../core/store.js';
import { runSilentUiRerender } from '../core/sync.js';
import { buildTiBudgetNudgeHTML, formatTiTimerClock, isTechIdeTaskSolved } from '../domain/tech_interview_helpers.js';
import {
  ensureScheduledEventsState,
  ensureTechTaskTimerTicker,
  getAllTechInterviewTasksMeta,
  getFilteredTechInterviewTasks,
  getOrCreateTechTaskTimer,
} from '../domain/tech_interview_lessons.js';
import { loadTechInterviewState } from '../domain/tech_interview_srs.js';
import { buildThermoProgressTrackHTML, getThermodynamicProgressStyle } from '../ui/beads_and_srs_ui.js';
import { formatRichInlineText } from '../ui/code_format.js';
import { buildCanonicalExamplesHTML } from '../ui/zen_ide.js';
import {
  buildCanonicalIdeSplitHTML,
  buildSocraticHintsForTask,
  buildSocraticHintsListHTML,
  buildZenTerminalDrawerHTML,
} from '../ui/zen_ide_shell.js';
import { buildTechTurboSrsGridHTML } from './tech_interview_view.js';
/** @param {import('../types.d.ts').TechIdeTaskSplitOpts} opts */
export function buildTechIdeTaskSplitHTML(opts) {
  const ti = opts.ti || sessionViewState.techInterview || loadTechInterviewState();
  const task = opts.task;
  const stage = opts.stage || null;
  const isSolved = isTechIdeTaskSolved(task.id);
  const draftCode = getIdeDraft(task.id, task.initialCode || '');
  const isThisTaskRun = ti._ideRunTaskId === task.id;
  const runStatus = isThisTaskRun ? ti._ideRunStatus : null;
  const runOutput = isThisTaskRun ? ti._ideRunOutput || '' : '';
  const socraticHints = buildSocraticHintsForTask(task);
  const hintLvl = isThisTaskRun ? Math.min(ti._ideHintLevel || 0, socraticHints.length) : 0;
  const tiCheatStageId = opts.cheatStageId || stage?.id || '';
  const tiCheatIdx = typeof opts.cheatIdx === 'number' && opts.cheatIdx >= 0 ? opts.cheatIdx : -1;
  const hasTiCheat = !!(
    tiCheatStageId &&
    tiCheatIdx >= 0 &&
    stage &&
    Array.isArray(stage.cheatsheet) &&
    stage.cheatsheet[tiCheatIdx]
  );

  const isPassedNow = isSolved || runStatus === 'pass';
  const timerRec = getOrCreateTechTaskTimer(task, isPassedNow);
  ensureTechTaskTimerTicker();
  const budgetMin = Math.round(timerRec.budgetSec / 60);
  const isOverBudget = !timerRec.solved && timerRec.elapsedSec >= timerRec.budgetSec;
  const timerCls =
    (timerRec.solved ? ' is-solved' : isOverBudget ? ' is-over-budget' : '') +
    (timerRec.paused && !timerRec.solved ? ' is-paused' : '');
  const timerIco = timerRec.solved ? '✓' : timerRec.paused ? '▶' : '⏱';
  const timerTitle = timerRec.solved
    ? `Задача решена за ${formatTiTimerClock(timerRec.elapsedSec)}`
    : timerRec.paused
      ? 'Нажмите, чтобы продолжить таймер'
      : `Ориентир самостоятельного решения: ${budgetMin} мин. Клик – пауза.`;
  const budgetNudgeHTML =
    isOverBudget && !timerRec.nudgeDismissed
      ? buildTiBudgetNudgeHTML(task.id, timerRec.budgetSec, hintLvl < socraticHints.length, hasTiCheat)
      : '';

  const tiMiniDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus: runStatus,
    runOutput: runOutput,
    drawerTab: ti._ideDrawerTab || 'tests',
    drawerCollapsed: ti._ideConsoleCollapsed,
    tabAttr: 'data-ti-drawer-tab',
    toggleAttr: 'data-ti-console-toggle="1"',
    dataAttr: 'data-ti-drawer="1"',
    passExtraHTML: runOutput ? `<pre class="ttv-code-out">${escapeHtmlStr(runOutput)}</pre>` : '',
  });

  const hintsHTML = buildSocraticHintsListHTML(socraticHints, hintLvl, {
    mode: 'count',
    formatFn: (h) => (formatRichInlineText ? formatRichInlineText(h) : h),
  });

  const nextBtnAttr = opts.nextBtnAttr || 'data-ti-lesson-next="true"';
  const nextBtnLabel = opts.nextBtnLabel || (isPassedNow ? 'Следующая задача' : 'Пропустить');
  const rawCleanDesc = String(task.desc || '').replace(/(<p[^>]*>\s*)?<strong>\s*Задание\s*:\s*<\/strong>\s*/i, '$1');
  const cleanDescHTML = formatRichInlineText(rawCleanDesc);
  const examplesHTML = buildCanonicalExamplesHTML(task, cleanDescHTML);
  const ideSrsHTML = buildTechTurboSrsGridHTML({
    itemKey: `task:${task.id}`,
    itemType: 'task',
    taskId: task.id,
    extraClass: 'ti-srs-rate-grid--ide',
  });
  const stageTagHTML = opts.stageBadgeText
    ? `<span class="u-fs-74 u-fw-700 u-muted">${escapeHtmlStr(opts.stageBadgeText)}</span>`
    : '';
  const tiTimerToolsHTML = `
    <button type="button" class="ti-ide-timer${timerCls}" id="ti-ide-timer-btn" data-ti-timer-toggle="${task.id}" data-ti-timer-budget="${timerRec.budgetSec}" title="${escapeHtmlStr(timerTitle)}" aria-label="Таймер бюджета задачи">
      <span class="ti-ide-timer__ico" id="ti-ide-timer-ico" aria-hidden="true">${timerIco}</span>
      <span id="ti-ide-timer-elapsed">${formatTiTimerClock(timerRec.elapsedSec)}</span>
      <span class="ti-ide-timer__sep">/</span>
      <span class="ti-ide-timer__budget">${budgetMin} мин</span>
    </button>`;

  return buildCanonicalIdeSplitHTML({
    stageBadgeHTML: stageTagHTML,
    isSolved: isSolved,
    title: task.title,
    socraticHints: socraticHints,
    hintLevel: hintLvl,
    hintAttr: `data-ti-ide-hint="${task.id}"`,
    noteBtnAttr: hasTiCheat
      ? `data-ti-open-cheat-modal="${escapeHtmlStr(tiCheatStageId)}:${tiCheatIdx}" data-ti-cheat-task-id="${task.id}"`
      : '',
    noteBtnTitle: 'Открыть нужный параграф конспекта (можно двигать и закреплять)',
    descHTML: cleanDescHTML,
    examplesHTML: examplesHTML,
    leftExtraHTML: `<div id="ti-ide-budget-nudge-slot">${budgetNudgeHTML}</div>`,
    hintsHTML: hintsHTML,
    toolsExtraHTML: tiTimerToolsHTML,
    resetAttr: `data-ti-ide-reset="${task.id}"`,
    editorId: 'ti-ide-editor',
    codeDraft: draftCode,
    minHeight: 260,
    drawerHTML: tiMiniDrawerHTML,
    isPassed: isPassedNow,
    passedTopHTML: ideSrsHTML,
    runAttr: `data-ti-ide-run="${task.id}"`,
    runStatus: runStatus,
    nextAttr: nextBtnAttr,
    nextLabel: nextBtnLabel,
  });
}

export function renderTechInterviewTasksHTML() {
  const ti = sessionViewState.techInterview || loadTechInterviewState();
  const allMeta = getAllTechInterviewTasksMeta();
  const solvedCount = allMeta.filter((x) => x.solved).length;
  const todoCount = allMeta.length - solvedCount;
  const pct = allMeta.length > 0 ? Math.round((solvedCount / allMeta.length) * 100) : 0;
  const progressWidth = Math.max(8, Math.min(100, pct));
  const thermo = getThermodynamicProgressStyle(pct);
  const filter = ti.tasksFilter || 'all';
  const filtersOpen = !!ti._tasksFiltersOpen;
  const hasActiveFilter = filter !== 'all';
  const pool = getFilteredTechInterviewTasks(ti);

  const activeMeta =
    pool.find((x) => x.taskId === ti.activeTaskId) || pool.find((x) => !x.solved) || pool[0] || allMeta[0] || null;
  if (activeMeta) ti.activeTaskId = activeMeta.taskId;

  const headerBarHTML = `
    <header class="srs-unified-header-bar ttv-top-bar">
      <div class="srs-hdr-left">
        <span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Задачи техсобеса</span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">
        <div class="zen-counter-3a srs-hdr-counter" title="Решено: ${solvedCount} из ${allMeta.length} (${pct}%)">
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${solvedCount}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${allMeta.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${filtersOpen || hasActiveFilter ? 'is-active' : ''}" data-ti-tasks-toggle-filters="true" aria-expanded="${filtersOpen ? 'true' : 'false'}" title="Фильтры и выбор задачи" aria-label="Фильтры и выбор задачи">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn srs-hdr-close-static" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${buildThermoProgressTrackHTML(progressWidth, thermo.bg, { thin: true })}
    </header>
  `;

  const stageBtnsHTML = (TECH_INTERVIEW_STAGES || [])
    .map((st) => {
      const stTasks = allMeta.filter((x) => x.stageId === st.id);
      if (stTasks.length === 0) return '';
      const stDone = stTasks.filter((x) => x.solved).length;
      const cleanName = String(st.shortTitle || st.title || '')
        .replace(/^\d+\.\s*/, '')
        .trim();
      return `
      <button type="button" class="ti-tasks-drawer-stage-btn ${filter === st.id ? 'active' : ''}" data-ti-tasks-filter="${st.id}">
        <span>${String(st.stepNum).padStart(2, '0')} · ${escapeHtmlStr(cleanName)}</span>
        <span class="ttv-mono-dim">${stDone}/${stTasks.length}</span>
      </button>
    `;
    })
    .join('');

  const drawerListHTML =
    pool.length > 0
      ? pool
          .map(
            (item) => `
        <button type="button" class="ti-tasks-drawer-item ti-touch-btn ${activeMeta && activeMeta.taskId === item.taskId ? 'is-current' : ''}" data-ti-tasks-pick="${item.taskId}">
          <span class="ti-tasks-drawer-item__main">
            <span class="ti-tasks-drawer-item__title">${escapeHtmlStr(item.title)}</span>
            <span class="ti-tasks-drawer-item__sub">Этап ${item.stageNum} · ${escapeHtmlStr(item.stageShort)}</span>
          </span>
          <span class="ti-srs-kind-pill ${item.solved ? '' : 'ti-srs-kind-pill--muted'}">${item.solved ? '✓ Решена' : 'Новая'}</span>
        </button>
      `
          )
          .join('')
      : `<div class="ttv-empty-cell">По этому фильтру задач нет.</div>`;

  const filterDrawerHTML = filtersOpen
    ? `
    <div class="ti-cards-filter-drawer u-mb-14">
      <div class="ti-cards-filter-quick ttv-grid-3">
        <button type="button" class="ti-cards-filter-seg ${filter === 'all' ? 'active' : ''}" data-ti-tasks-filter="all">
          <span>Все</span><span class="ti-cards-filter-seg-cnt">${allMeta.length}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${filter === 'todo' ? 'active' : ''}" data-ti-tasks-filter="todo">
          <span>Нерешённые</span><span class="ti-cards-filter-seg-cnt">${todoCount}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${filter === 'done' ? 'active' : ''}" data-ti-tasks-filter="done">
          <span>Решённые</span><span class="ti-cards-filter-seg-cnt">${solvedCount}</span>
        </button>
      </div>
      ${stageBtnsHTML ? `<div class="ti-tasks-drawer-stages">${stageBtnsHTML}</div>` : ''}
      <div class="ti-tasks-drawer-list">${drawerListHTML}</div>
    </div>
  `
    : '';

  let bodyHTML = '';
  if (!activeMeta) {
    bodyHTML = `
      <div class="card srs-empty-glow-card u-zen-empty-compact">
        <h3 class="u-zen-title-xs">Задач по фильтру нет</h3>
        <p class="ttv-lead-md">Сбросьте фильтр, чтобы открыть все ${allMeta.length} задач техсобеса.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-tasks-filter="all">Показать все задачи</button>
      </div>
    `;
  } else if (!activeMeta.task) {
    if (!runtimeCache.ideTasksReady && !ti._ideAutoLoadAttempted) {
      ti._ideAutoLoadAttempted = true;
      ensureIdeTasksLoaded()
        .then(() => {
          runSilentUiRerender();
        })
        .catch((err) => logRuntimeWarning('views/tech_interview_view', err));
    }
    bodyHTML = `
      <div class="card srs-empty-glow-card u-zen-empty-compact">
        <h3 class="u-zen-title-xs">Загружаем базу задач Zen IDE...</h3>
        <p class="ttv-lead-sm">Если загрузка задержалась, нажмите «Повторить».</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-ide-retry="1">Повторить загрузку</button>
      </div>
    `;
  } else {
    const posInPool = Math.max(
      0,
      pool.findIndex((x) => x.taskId === activeMeta.taskId)
    );
    const hasNext = pool.length > 1;
    bodyHTML = String(
      buildTechIdeTaskSplitHTML({
        ti,
        task: activeMeta.task,
        stage: activeMeta.stage,
        cheatStageId: activeMeta.stageId,
        cheatIdx: activeMeta.theoryIdx,
        stageBadgeText: `Этап ${activeMeta.stageNum} · ${activeMeta.stageShort} · ${posInPool + 1} / ${Math.max(1, pool.length)}`,
        nextBtnAttr: 'data-ti-tasks-next="true"',
        nextBtnLabel: hasNext ? 'Следующая задача' : 'К этапам',
      })
    );
  }

  return `
    <div class="cards-hub-container cards-hub-theory ti-ide-lesson-wide ttv-container">
      ${headerBarHTML}
      ${filterDrawerHTML}
      ${bodyHTML}
    </div>
  `;
}

export function renderUnifiedStarSplitHTML() {
  const curScen = STAR_SCENARIOS.find((x) => x.id === mockInterviewState.starScenarioId) || STAR_SCENARIOS[0];
  const ev = mockInterviewState.starEval;

  const scenRailHTML = STAR_SCENARIOS.map(
    (s, idx) => `
    <button type="button" class="mock-rail-item ${s.id === curScen.id ? 'active' : ''}" data-star-scenario="${s.id}">
      <span class="mock-rail-idx">${idx + 1}</span>
      <span class="mock-rail-title">${escapeHtmlStr(s.title.split(':')[0])}</span>
    </button>
  `
  ).join('');

  const scenMobileHTML = STAR_SCENARIOS.map(
    (s) => `
    <button type="button" class="mock-subtab-btn ${s.id === curScen.id ? 'active' : ''}" data-star-scenario="${s.id}">
      <span>${escapeHtmlStr(s.title.split(':')[0])}</span>
    </button>
  `
  ).join('');

  let evalBlock = '';
  if (ev) {
    const passFlag = !!(ev.passed || ev.pass);
    if (Array.isArray(ev.checks)) {
      const rows = ev.checks.map((c) => `<div class="ttv-line-gap">${c.ok ? '✓' : '✗'} ${c.label}</div>`).join('');
      evalBlock = `
        <div class="mock-glass-box ${passFlag ? 'mock-glass-box--emerald' : 'mock-glass-box--carmine'} u-mt-14">
          <strong class="${passFlag ? 'c-star-pass' : 'c-star-fail'}">Оценка STAR-ответа: ${ev.score} из ${ev.total} критериев</strong>
          <div class="u-mt-6">${rows}</div>
        </div>`;
    } else {
      evalBlock = `
        <div class="mock-glass-box ${passFlag ? 'mock-glass-box--emerald' : 'mock-glass-box--carmine'} u-mt-14">
          <div class="u-fw-800 u-mb-6 ${passFlag ? 'c-star-pass' : 'c-star-fail'}">
            ${passFlag ? '✓ Отличный STAR-ответ (все 4 фазы раскрыты)' : '⚠️ Ответ не полон:'}
          </div>
          <div class="ttv-prose-sm">${escapeHtmlStr(ev.feedback || '')}</div>
        </div>`;
    }
  }

  return `
    <div>
      <div class="mock-mobile-strip" role="tablist" aria-label="Сценарии STAR">
        ${scenMobileHTML}
      </div>

      <div class="mock-flat-split">
        <aside class="mock-split-rail mock-split-rail--keep-mobile">
          <div class="mock-split-rail-head">
            <span>Сценарии STAR</span>
            <span class="ttv-mono-emerald">${STAR_SCENARIOS.length}</span>
          </div>
          ${scenRailHTML}

          <div class="mock-glass-box ttv-card-pad">
            <div class="ttv-label-muted">🎤 Таймер устного питча</div>
            <div class="u-row-between u-gap-8">
              <strong id="star-pitch-display" class="pitch-timer-display ttv-stat-emerald">${formatPomo(mockInterviewState.pitchSecondsLeft || 120)}</strong>
              <div class="u-flex u-gap-5">
                <button type="button" class="btn btn-ghost ttv-chip-md" data-star-pitch-toggle>${mockInterviewState.pitchRunning ? '⏸' : '▶ 02:00'}</button>
                <button type="button" class="btn btn-ghost ttv-chip-sm" data-star-pitch-reset>↺</button>
              </div>
            </div>
          </div>
        </aside>

        <div class="mock-split-main">
          <div class="u-mb-14">
            <div class="ttv-mono-kicker">Методика STAR · Situation · Task · Action · Result</div>
            <h3 class="u-zen-title-sm">${escapeHtmlStr(curScen.title)}</h3>
            <div class="mock-glass-box ttv-body-sm">
              <b>Вопрос интервьюера:</b> ${escapeHtmlStr(curScen.prompt)}
            </div>
          </div>

          <div class="star-matrix-grid">
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>S – Situation (Контекст, стек)</span><span>${String(mockInterviewState.starS || '').trim().length >= 25 ? '✓' : '≥25 симв.'}</span></label>
              <textarea id="star-s-input" class="code-editor u-textarea-sm" placeholder="Например: В сервисе заказов на FastAPI + PostgreSQL при нагрузке 300 RPS...">${escapeHtmlStr(mockInterviewState.starS)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>T – Task (Инженерная цель)</span><span>${String(mockInterviewState.starT || '').trim().length >= 20 ? '✓' : '≥20 симв.'}</span></label>
              <textarea id="star-t-input" class="code-editor u-textarea-sm" placeholder="Например: Нужно было снизить p95 латентность ниже 150 мс...">${escapeHtmlStr(mockInterviewState.starT)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>A – Action (Личный вклад: «Я…»)</span><span>${String(mockInterviewState.starA || '').trim().length >= 35 ? '✓' : 'глагол «Я»'}</span></label>
              <textarea id="star-a-input" class="code-editor ttv-input-area" placeholder="Например: Я снял план через EXPLAIN ANALYZE, добавил индекс и selectinload...">${escapeHtmlStr(mockInterviewState.starA)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>R – Result (Метрики: мс, %, RPS)</span><span>${/(\d+|%|мс|ms|сек|раз|x)/i.test(String(mockInterviewState.starR || '')) ? '✓' : 'числа/%'}</span></label>
              <textarea id="star-r-input" class="code-editor u-textarea-sm" placeholder="Например: Время ответа упало с 4000 мс до 45 мс, нагрузка на БД −65%...">${escapeHtmlStr(mockInterviewState.starR)}</textarea>
            </div>
          </div>

          <div class="ttv-actions-row">
            <button type="button" class="btn btn-primary dominant-btn ttv-btn-primary" data-star-evaluate>✓ Проверить ответ по чек-листу STAR</button>
            <button type="button" class="btn btn-ghost ttv-btn-outline" data-star-fill-demo>Заполнить эталонный пример</button>
          </div>

          ${evalBlock}
        </div>
      </div>
    </div>
  `;
}

/** @param {number | string | null | undefined} salary */
export function buildHrOfferTaxBreakdownHTML(salary) {
  const ui = runtimeCache.privateProfileData?.ui || {};
  const sal = Number(salary) || ui.defaultOfferSalary || 85000;
  const grossSalary = Math.round(sal / 0.87);
  const tkGrossTotal = Math.round(grossSalary * 1.3);
  if (ui.offerTaxMode === 'ip_npd') {
    const npdGross = Math.round(sal / 0.94);
    return html`
      <div class="u-section-eyebrow">
        📊 Налоговые режимы для ${sal.toLocaleString('ru-RU')} ₽ на руки:
      </div>
      <div class="hr-tax-grid">
        <div class="mock-glass-box mock-glass-box--cyan u-pad-9">
          <b class="c-salary-accent">НПД (Самозан.)</b>
          <div class="u-meta-xs">Налог 6%</div>
          <div class="u-card-h-sm">${npdGross.toLocaleString('ru-RU')} ₽</div>
          <div class="u-emerald u-fs-70">Взносы: 0 ₽</div>
        </div>
        <div class="mock-glass-box mock-glass-box--emerald u-pad-9">
          <b class="u-emerald u-block u-mb-2">ИП УСН 6%</b>
          <div class="u-meta-xs">B2B счёт</div>
          <div class="u-card-h-sm">${npdGross.toLocaleString('ru-RU')} ₽</div>
          <div class="u-emerald u-fs-70">Расход компании</div>
        </div>
        <div class="mock-glass-box mock-glass-box--amber u-pad-9">
          <b class="u-amber u-block u-mb-2">ТК РФ (штат)</b>
          <div class="u-meta-xs">13% + 30%</div>
          <div class="u-card-h-sm">${tkGrossTotal.toLocaleString('ru-RU')} ₽</div>
          <div class="u-amber u-fs-70">Полный ФОТ</div>
        </div>
      </div>
    `;
  }
  return html`
    <div class="u-section-eyebrow">
      📊 Пересчёт вилки для ${sal.toLocaleString('ru-RU')} ₽ на руки:
    </div>
    <div class="hr-tax-grid">
      <div class="mock-glass-box mock-glass-box--cyan u-pad-9">
        <b class="c-salary-accent">Net (на руки)</b>
        <div class="u-meta-xs">Чистая сумма</div>
        <div class="u-card-h-sm">${sal.toLocaleString('ru-RU')} ₽</div>
        <div class="u-emerald u-fs-70">Ориентир кандидата</div>
      </div>
      <div class="mock-glass-box mock-glass-box--emerald u-pad-9">
        <b class="u-emerald u-block u-mb-2">Gross (оклад)</b>
        <div class="u-meta-xs">До вычета 13%</div>
        <div class="u-card-h-sm">${grossSalary.toLocaleString('ru-RU')} ₽</div>
        <div class="u-emerald u-fs-70">Сумма в договоре</div>
      </div>
      <div class="mock-glass-box mock-glass-box--amber u-pad-9">
        <b class="u-amber u-block u-mb-2">Полный бюджет</b>
        <div class="u-meta-xs">С учётом взносов</div>
        <div class="u-card-h-sm">${tkGrossTotal.toLocaleString('ru-RU')} ₽</div>
        <div class="u-amber u-fs-70">Ориентир ФОТ</div>
      </div>
    </div>
  `;
}

export function renderEventsModalHTML() {
  const events = ensureScheduledEventsState();

  const eventsListHTML = events.map((ev) => {
    const diffMs = ev.date - Date.now();
    const diffHours = Math.max(0, Math.round(diffMs / (3600 * 1000)));
    const dateStr = new Date(ev.date).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    return html`
      <div class="c-event-row${ev.active && !ev.completed ? ' c-event-row--active' : ''}">
        <div>
          <div class="u-row u-gap-8">
            <span class="ttv-item-title">${ev.title}</span>
            <span class="c-event-type${ev.type === 'hr' ? ' c-event-type--hr' : ''}">
              ${ev.type === 'hr' ? 'HR-скрининг' : 'Тех-интервью'}
            </span>
            ${ev.active && !ev.completed ? html`<span class="ttv-amber-tag">[АКТИВНО]</span>` : ''}
            ${ev.completed ? html`<span class="ttv-emerald-tag">[ПРОЙДЕНО ✓]</span>` : ''}
          </div>
          <div class="ttv-sub-note">
            Компания: <b>${ev.company}</b> · Дата: <b>${dateStr}</b> (~${diffHours} ч.)
          </div>
        </div>

        <div class="ttv-gap-xs">
          ${!ev.active && !ev.completed ? html`<button class="btn btn-ghost ttv-amber-btn" data-set-active-event="${ev.id}">Сделать активным</button>` : ''}
          ${!ev.completed ? html`<button class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--md" data-complete-event="${ev.id}">✓ Пройдено</button>` : ''}
          <button type="button" class="btn btn-ghost ttv-danger-btn" data-delete-event="${ev.id}" title="Удалить" aria-label="Удалить событие">✕</button>
        </div>
      </div>
    `;
  });

  return html`
    <div class="modal-card ttv-modal-box">
      <div class="ttv-modal-head">
        <h3 class="ttv-modal-title">📅 Управление собеседованиями</h3>
        <button type="button" class="btn btn-ghost ttv-close-btn" data-close-events-modal aria-label="Закрыть">✕</button>
      </div>

      <div class="ttv-section-gap">
        <div class="ttv-muted-kicker">Запланированные события:</div>
        ${eventsListHTML}
      </div>

      <div class="ttv-glass-panel">
        <div class="ttv-amber-kicker">+ Добавить новое собеседование</div>

        <div class="ttv-grid-2-sm">
          <div>
            <label class="u-label-sub">Тип события:</label>
            <select class="ev-modal-input" id="new-ev-type">
              <option value="hr">HR-скрининг (Первичное)</option>
              <option value="tech">Технический скрининг (Эшелон 1)</option>
            </select>
          </div>
          <div>
            <label class="u-label-sub">Компания:</label>
            <input class="ev-modal-input" type="text" id="new-ev-company" placeholder="Например: Яндекс, Ozon...">
          </div>
        </div>

        <div class="ttv-grid-2-lg">
          <div>
            <label class="u-label-sub">Название:</label>
            <input class="ev-modal-input" type="text" id="new-ev-title" value="HR-скрининг">
          </div>
          <div>
            <label class="u-label-sub">Дедлайн:</label>
            <select class="ev-modal-input" id="new-ev-time-preset">
              <option value="48">Послезавтра (+48 часов)</option>
              <option value="24">Завтра (+24 часа)</option>
              <option value="72">Через 3 дня (+72 часа)</option>
              <option value="168">Через неделю (+7 дней)</option>
            </select>
          </div>
        </div>

        <button class="btn btn-primary ttv-btn-full" data-add-event>Сохранить событие</button>
      </div>
    </div>
  `;
}
