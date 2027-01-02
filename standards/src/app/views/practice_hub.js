import { requestRender } from '../core/app_bus.js';
import { ICONS } from '../core/constants.js';
import { html, safeAttr } from '../core/html.js';
import { countSolvedIdeTasks, getIdeDraft, getIdeSolvedMap } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache, uiSession } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { practiceHubState, practiceReviewState, state } from '../core/store.js';
import { getEchelonMeta, getOrderedEchelons, resolveEchelonId } from '../domain/echelons.js';
import { savePracticeHubPosState } from '../domain/lesson_engine.js';
import { collectDuePracticeTasksQueue, getPracticeSrsStats } from '../domain/practical_srs.js';
import { getNextSrsStream } from '../domain/srs_thermo.js';
import { PY_SKILLS_BY_ID } from '../domain/tracks.js';
import { getTaskEchelonId, getTaskInterviewTier } from '../domain/tracks_echelon_meta.js';
import { buildSrsHeaderBarHTML } from '../ui/beads_and_srs_ui.js';
import { renderNav } from '../ui/navigation.js';
import { _loadPracticeReviewTaskAt } from '../ui/zen_ide.js';
import { buildSocraticHintsForTask, buildUnifiedZenIdeHTML } from '../ui/zen_ide_shell.js';

/**
 * @param {import('../types.d.ts').IdeTaskObj} curTask
 * @param {import('../types.d.ts').PracticalSrsSummary} stats
 * @param {boolean} isHoldingSolvedTask
 */
function renderPracticeReviewActiveTask(curTask, stats, isHoldingSolvedTask) {
  const socraticHints = buildSocraticHintsForTask(curTask);
  const doneBeforeCur = isHoldingSolvedTask ? Math.max(0, (stats.reviewedToday || 1) - 1) : stats.reviewedToday || 0;
  const totalToday = doneBeforeCur + practiceReviewState.queue.length;
  const headerBarHTML = buildSrsHeaderBarHTML('practice', 0, 0, {
    current: doneBeforeCur,
    total: totalToday,
    remaining: practiceReviewState.queue.length,
  });
  const solvedMap = getIdeSolvedMap();
  return html`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${headerBarHTML}
      ${buildUnifiedZenIdeHTML({
        task: curTask,
        editorId: 'prac-review-editor',
        codeDraft: practiceReviewState.codeDraft,
        runStatus: practiceReviewState.runStatus,
        runOutput: practiceReviewState.runOutput,
        socraticHints,
        hintLevel: practiceReviewState.hintLevel || 0,
        isSolved: solvedMap[curTask.id] === 'solved',
        mobTab: practiceReviewState.mobileTab === 'code' ? 'code' : 'spec',
        context: 'practice_review',
        nextBtnLabel:
          practiceReviewState.idx + 1 < practiceReviewState.queue.length ? 'Следующая задача' : 'Завершить повтор',
        nextBtnAttr: 'data-prac-review-next',
        runBtnAttr: `data-prac-review-run="${curTask.id}"`,
        resetBtnAttr: `data-prac-review-reset="${curTask.id}"`,
        hintBtnAttr: 'data-prac-review-hint',
        mobTabAttr: 'data-prac-review-mob-tab',
        backBtnHTML: '',
        drawerTab: practiceReviewState.drawerTab || 'tests',
        drawerCollapsed: practiceReviewState.drawerCollapsed,
        accSliceOpen: !!practiceReviewState.accSliceOpen,
        accSocratesOpen: !!practiceReviewState.accSocratesOpen,
        failedAttempts: practiceReviewState.failedAttempts || 0,
        lastSrsResult: practiceReviewState.lastSrsResult || null,
      })}
    </div>
  `;
}

/**
 * @param {string} curDomain
 * @param {import('../types.d.ts').PracticalSrsSummary} stats
 */
function renderPracticeReviewEmpty(curDomain, stats) {
  const limitPill =
    stats.dailyLimit > 0 ? html`<span class="prac-review-pill">🎯 Лимит: <b>${stats.dailyLimit}/день</b></span>` : '';
  const allDomainAvailable = curDomain !== 'all' ? getPracticeSrsStats('all').availableToday : 0;
  const nextSrs = getNextSrsStream('practice');
  /** @type {import('../core/html.js').TrustedHtml | string} */
  let primaryCtaHTML = '';
  /** @type {import('../core/html.js').TrustedHtml | string} */
  let secondaryLinksHTML = '';
  if (allDomainAvailable > 0) {
    primaryCtaHTML = html`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${allDomainAvailable})</button>`;
    secondaryLinksHTML = html`<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`;
  } else if (nextSrs) {
    primaryCtaHTML = html`<a href="${nextSrs.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${nextSrs.nextLabel}</a>`;
    secondaryLinksHTML = html`<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`;
  } else {
    primaryCtaHTML = html`<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`;
    secondaryLinksHTML = html`<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`;
  }
  const emptyTitle =
    allDomainAvailable > 0
      ? 'В этом модуле на сегодня задач нет'
      : stats.totalDue > 0 && stats.dailyLimit > 0
        ? 'Дневной лимит на сегодня выполнен'
        : 'Очередь практики чиста';
  const emptyText =
    allDomainAvailable > 0
      ? 'Можно переключиться на «Все модули» или вернуться к плану на день.'
      : stats.totalDue > 0 && stats.dailyLimit > 0
        ? 'Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.'
        : 'Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.';
  const emptyHeaderHTML = buildSrsHeaderBarHTML('practice', 0, 0, {
    current: stats.reviewedToday || 0,
    total: (stats.reviewedToday || 0) + (stats.availableToday || 0),
    remaining: stats.availableToday || 0,
  });
  return html`
    <div class="prac-review-wrap">
      ${emptyHeaderHTML}
      <div class="prac-review-card">
        <div class="prac-review-spark" aria-hidden="true">✨</div>
        <h2 class="prac-review-card-h2">${emptyTitle}</h2>
        <p class="prac-review-card-p">${emptyText}</p>
        <div class="prac-review-pills">
          ${stats.reviewedToday > 0 ? html`<span class="prac-review-pill">✓ Сделано сегодня: <b>${stats.reviewedToday}</b></span>` : html`<span class="prac-review-pill">⚡ В очереди: <b>${stats.availableToday}</b></span>`}
          ${stats.scheduledCount > 0 ? html`<span class="prac-review-pill">📅 В расписании: <b>${stats.scheduledCount}</b></span>` : ''}
          ${limitPill}
        </div>
        ${primaryCtaHTML}
        <div class="srs-today-zen-links">${secondaryLinksHTML}</div>
      </div>
    </div>
  `;
}

export function viewPracticeReview() {
  ensureExtendedState();
  if (!runtimeCache.ideTasksReady) {
    if (!practiceReviewState._tasksLoadingTriggered) {
      practiceReviewState._tasksLoadingTriggered = true;
      ensureIdeTasksLoaded()
        .then(() => {
          practiceReviewState._tasksLoadingTriggered = false;
          runtimeCache.srsDailyMemo = null;
          renderNav();
          requestRender();
        })
        .catch(() => {
          practiceReviewState._tasksLoadingTriggered = false;
        });
    }
    const loadingHeaderHTML = buildSrsHeaderBarHTML('practice', 0, 0, { current: 0, total: 0, remaining: 0 });
    return html`
      <div class="prac-review-wrap">
        ${loadingHeaderHTML}
        <div class="prac-review-card">
          <p class="prac-review-card-p">Загружаем банк задач…</p>
        </div>
      </div>
    `;
  }
  const curDomain = practiceReviewState.domain || 'all';
  const stats = getPracticeSrsStats(curDomain);
  const curPrTask =
    practiceReviewState.active && practiceReviewState.queue ? practiceReviewState.queue[practiceReviewState.idx] : null;
  const isCurTaskSurrendered = Boolean(curPrTask && uiSession.zenSurrenderedTasks?.[String(curPrTask.id)]);
  const isHoldingSolvedTask = Boolean(
    practiceReviewState.active &&
      (practiceReviewState.runStatus === 'pass' || isCurTaskSurrendered) &&
      practiceReviewState._activeDomain === curDomain &&
      curPrTask
  );
  if (!isHoldingSolvedTask) {
    const freshQueue = collectDuePracticeTasksQueue(curDomain, false);
    if (freshQueue.length > 0) {
      const curActiveTask =
        practiceReviewState.active && practiceReviewState.queue
          ? practiceReviewState.queue[practiceReviewState.idx]
          : null;
      const needReload =
        !practiceReviewState.active ||
        practiceReviewState._activeDomain !== curDomain ||
        !curActiveTask ||
        !freshQueue.some((t) => t && t.id === curActiveTask.id);
      if (needReload) _loadPracticeReviewTaskAt(freshQueue, 0, curDomain);
    } else {
      practiceReviewState.active = false;
      practiceReviewState.queue = [];
      practiceReviewState.idx = 0;
      practiceReviewState._activeDomain = curDomain;
    }
  }
  if (practiceReviewState.active && practiceReviewState.queue.length > 0) {
    const curTask = practiceReviewState.queue[practiceReviewState.idx];
    if (curTask) return renderPracticeReviewActiveTask(curTask, stats, isHoldingSolvedTask);
  }
  return renderPracticeReviewEmpty(curDomain, stats);
}

/**
 * @param {import('../types.d.ts').IdeTaskObj} curTask
 * @param {import('../types.d.ts').IdeTaskObj[]} filtered
 * @param {Record<string, string>} solvedMap
 * @param {number} totalSolved
 */
function renderPracticeHubIdeMode(curTask, filtered, solvedMap, totalSolved) {
  const curFilteredIdx =
    filtered.length > 0
      ? Math.max(
          0,
          filtered.findIndex((t) => t.id === curTask.id)
        )
      : 0;
  const socraticHints = buildSocraticHintsForTask(curTask);
  const swiperHTML = html`
    <div class="prac-inline-swiper prh-inline-gap">
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1"${safeAttr('disabled', filtered.length <= 1)} title="Предыдущая задача">‹</button>
      <span class="prh-label-xs">${filtered.length > 0 ? `${curFilteredIdx + 1}/${filtered.length}` : '0/0'}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1"${safeAttr('disabled', filtered.length <= 1)} title="Следующая задача">›</button>
    </div>`;
  const backBtnHTML = html`<button type="button" class="btn btn-ghost prh-chip-sm" data-prac-back-catalog title="Вернуться к каталогу задач">← К каталогу</button>`;
  const zenIdeHTML = buildUnifiedZenIdeHTML({
    task: curTask,
    editorId: 'prac-code-editor',
    codeDraft: practiceHubState.codeDraft,
    runStatus: practiceHubState.runStatus,
    runOutput: practiceHubState.runOutput,
    socraticHints,
    hintLevel: practiceHubState.hintLevel || 0,
    isSolved: solvedMap[curTask.id] === 'solved',
    mobTab: practiceHubState.mobileTab === 'code' ? 'code' : 'spec',
    context: 'hub',
    nextBtnLabel: curFilteredIdx + 1 < filtered.length ? 'Следующая задача' : 'К каталогу задач',
    nextBtnAttr: `data-prac-next-task="${curTask.id}"`,
    runBtnAttr: `data-prac-run="${curTask.id}"`,
    resetBtnAttr: `data-prac-reset="${curTask.id}"`,
    hintBtnAttr: 'data-prac-hint',
    mobTabAttr: 'data-prac-mob-tab',
    swiperHTML,
    backBtnHTML,
    drawerTab: practiceHubState.drawerTab || 'tests',
    drawerCollapsed: practiceHubState.drawerCollapsed,
    failedAttempts: practiceHubState.failedAttempts || 0,
    lastSrsResult: practiceHubState.lastSrsResult || null,
    accSliceOpen: !!practiceHubState.accSliceOpen,
    accSocratesOpen: !!practiceHubState.accSocratesOpen,
  });
  return html`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap prh-container-max">
      <div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10">
          <button type="button" class="btn btn-ghost prh-btn-bold" data-prac-back-catalog>← Каталог задач (${totalSolved} / ${IDE_TASKS.length} решено)</button>
          <span class="prh-muted-text">Zen IDE тренажёр</span>
        </div>
      </div>
      ${zenIdeHTML}
    </div>`;
}

/**
 * @param {string} pracEchFilterVal
 * @param {string[]} tiers
 */
function buildPracticeHubChipsBarHTML(pracEchFilterVal, tiers) {
  const orderedEchPrac = getOrderedEchelons();
  let echelonLabel = '🎯 Все 4 эшелона';
  if (pracEchFilterVal === 'gaps') echelonLabel = '🎯 Пробелы';
  else if (pracEchFilterVal !== 'all') {
    const pm = getEchelonMeta(pracEchFilterVal);
    echelonLabel = `${pm.icon} Эшелон ${pm.tier}`;
  }
  let catLabel = '🌐 Все модули';
  if (practiceHubState.catFilter === 'python') catLabel = '🐍 Python';
  else if (practiceHubState.catFilter === 'backend') catLabel = '⚙️ Backend';
  const tierLabel =
    practiceHubState.tierFilter !== 'all' ? practiceHubState.tierFilter.replace('Уровень ', 'Ур. ') : 'Все уровни';
  let statusLabel = 'Все статусы';
  if (practiceHubState.statusFilter === 'unsolved') statusLabel = '⏳ Не решено';
  else if (practiceHubState.statusFilter === 'solved') statusLabel = '✓ Решено';
  return html`
    <div class="prac-chips-bar prac-quick-chips">
      <label class="prac-chip-select-pill prac-chip prac-chip--echelon ${practiceHubState.echelonFilter !== 'all' ? 'is-active active' : ''}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all"${safeAttr('selected', pracEchFilterVal === 'all')}>🎯 Все 4 эшелона (${IDE_TASKS.length})</option>
          ${orderedEchPrac.map((ech) => html`<option value="${ech.id}"${safeAttr('selected', pracEchFilterVal === ech.id)}>${ech.icon} Эшелон ${ech.tier} · ${ech.shortTitle}</option>`)}
          <option value="gaps"${safeAttr('selected', pracEchFilterVal === 'gaps')}>🎯 Пробелы диагностики</option>
        </select>
        <span class="prac-chip-display">${echelonLabel} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--cat ${practiceHubState.catFilter !== 'all' ? 'is-active active' : ''}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all"${safeAttr('selected', practiceHubState.catFilter === 'all')}>🌐 Все модули (401)</option>
          <option value="python"${safeAttr('selected', practiceHubState.catFilter === 'python')}>🐍 Python Core 1.1–1.9</option>
          <option value="backend"${safeAttr('selected', practiceHubState.catFilter === 'backend')}>⚙️ Backend, SQL, FastAPI, Docker</option>
        </select>
        <span class="prac-chip-display">${catLabel} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--tier ${practiceHubState.tierFilter !== 'all' ? 'is-active active' : ''}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all"${safeAttr('selected', practiceHubState.tierFilter === 'all')}>Все уровни (🥚..👑)</option>
          ${tiers.map((tr) => html`<option value="${tr}"${safeAttr('selected', practiceHubState.tierFilter === tr)}>${tr.replace('Уровень ', 'Ур. ')}</option>`)}
        </select>
        <span class="prac-chip-display">${tierLabel} ▾</span>
      </label>
      <button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${practiceHubState.searchOpen || practiceHubState.search ? 'is-active active' : ''}" data-toggle-prac-search title="Поиск задачи">🔍</button>
      <label class="prac-chip-select-pill prac-chip prac-chip--status ${practiceHubState.statusFilter !== 'all' ? 'is-active active' : ''}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all"${safeAttr('selected', practiceHubState.statusFilter === 'all')}>Все статусы</option>
          <option value="unsolved"${safeAttr('selected', practiceHubState.statusFilter === 'unsolved')}>⏳ Не решённые</option>
          <option value="solved"${safeAttr('selected', practiceHubState.statusFilter === 'solved')}>✓ Решённые</option>
        </select>
        <span class="prac-chip-display">${statusLabel} ▾</span>
      </label>
    </div>`;
}

export function viewPracticeHub() {
  const solvedMap = getIdeSolvedMap();
  const totalSolved = countSolvedIdeTasks(solvedMap);
  if (!practiceHubState.codeDraft && IDE_TASKS_BY_ID[practiceHubState.taskId]) {
    practiceHubState.codeDraft = getIdeDraft(
      practiceHubState.taskId,
      IDE_TASKS_BY_ID[practiceHubState.taskId].initialCode
    );
  }
  const gapTaskIds = new Set();
  (state.diagnosticGaps || []).forEach((sid) => {
    {
      const sk = PY_SKILLS_BY_ID[sid];
      if (sk)
        (sk.taskIds || []).forEach((tid) => {
          gapTaskIds.add(tid);
        });
    }
  });
  const tiers = [
    '🥚 Уровень 1',
    '🐣 Уровень 2',
    '🐢 Уровень 3',
    '🦊 Уровень 4',
    '🦅 Уровень 5',
    '🦁 Уровень 6',
    '👑 Уровень 7',
  ];
  const pracEchFilterVal =
    practiceHubState.echelonFilter !== 'all' && practiceHubState.echelonFilter !== 'gaps'
      ? resolveEchelonId(practiceHubState.echelonFilter)
      : practiceHubState.echelonFilter;
  const filtered = IDE_TASKS.filter((t) => {
    if (pracEchFilterVal === 'gaps') {
      if (gapTaskIds.size > 0 && !gapTaskIds.has(t.id)) return false;
      if (gapTaskIds.size === 0 && getTaskEchelonId(t.id) !== 'start') return false;
    } else if (pracEchFilterVal !== 'all') {
      if (getTaskEchelonId(t.id) !== pracEchFilterVal) return false;
    }
    if (practiceHubState.tierFilter !== 'all' && t.tier !== practiceHubState.tierFilter) return false;
    const isPyCore = (t.id >= 240 && t.id <= 381) || String(t.topic).includes('Python Core');
    if (practiceHubState.catFilter === 'python' && !isPyCore) return false;
    if (practiceHubState.catFilter === 'backend' && isPyCore) return false;
    if (practiceHubState.statusFilter === 'solved' && solvedMap[t.id] !== 'solved') return false;
    if (practiceHubState.statusFilter === 'unsolved' && solvedMap[t.id] === 'solved') return false;
    if (practiceHubState.search) {
      const q = practiceHubState.search.toLowerCase();
      if (
        !String(t.id).includes(q) &&
        !t.title.toLowerCase().includes(q) &&
        !String(t.topic || '')
          .toLowerCase()
          .includes(q)
      )
        return false;
    }
    return true;
  });
  const taskInFiltered = filtered.find((t) => t.id === practiceHubState.taskId);
  const curTask = taskInFiltered || filtered[0] || IDE_TASKS_BY_ID[practiceHubState.taskId] || IDE_TASKS[0];
  if (!taskInFiltered && filtered.length > 0 && curTask && curTask.id !== practiceHubState.taskId) {
    practiceHubState.taskId = curTask.id;
    practiceHubState.codeDraft = getIdeDraft(curTask.id, curTask.initialCode);
    practiceHubState.hintLevel = 0;
    practiceHubState.runStatus = null;
    practiceHubState.runOutput = '';
    savePracticeHubPosState();
  }
  if (practiceHubState.viewMode === 'ide') {
    return renderPracticeHubIdeMode(curTask, filtered, solvedMap, totalSolved);
  }
  const chipsBarHTML = buildPracticeHubChipsBarHTML(pracEchFilterVal, tiers);
  const searchBarHTML =
    practiceHubState.searchOpen || practiceHubState.search
      ? html`
    <div class="prac-search-bar-row">
      <input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${practiceHubState.search}">
      ${practiceHubState.search ? html`<button type="button" class="btn btn-ghost prh-btn-xs" data-clear-prac-search>✕ Очистить</button>` : ''}
    </div>`
      : '';
  const catalogCardsHTML = filtered.map((t) => {
    const solved = solvedMap[t.id] === 'solved';
    const ech = getTaskInterviewTier(t.id);
    return html`
      <div class="panel prac-task-card c-prac-card ${solved ? 'is-solved' : ''}" data-open-prac-task="${t.id}">
        <div>
          <div class="prh-card-head">
            <span class="badge prh-amber-pill">${t.tier}</span>
            ${solved ? html`<span class="state-tag state-tag--mastered prh-tag-inline">${ICONS.checkSm}<span>Решено</span></span>` : html`<span class="u-fs-72 u-muted">Эшелон ${ech}</span>`}
          </div>
          <div class="prh-card-title">#${t.id} ${t.title}</div>
          <div class="prh-card-sub">${t.topic || ''}</div>
        </div>
        <div class="prh-card-foot">
          <span class="prh-emerald-text">Решать в Zen IDE ➔</span>
        </div>
      </div>
    `;
  });
  return html`
    <div class="container">
      <div class="prac-hero-header">
        <div>
          <div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 404} задачи · 7 уровней (🥚 → 👑)</div>
          <h1>💻 Банк задач (${totalSolved} / ${IDE_TASKS.length} решено)</h1>
        </div>
      </div>
      ${chipsBarHTML}
      ${searchBarHTML}
      <div class="prac-catalog-grid prh-cards-grid">
        ${catalogCardsHTML.length > 0 ? catalogCardsHTML : html`<div class="panel prh-empty-cell">Задачи по заданным фильтрам не найдены.</div>`}
      </div>
    </div>`;
}
