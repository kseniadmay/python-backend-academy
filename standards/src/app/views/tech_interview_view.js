import { STAR_SCENARIOS } from '../../data/boss_tasks.js';
import {
  TECH_INTERVIEW_CARDS,
  TECH_INTERVIEW_STAGES,
  TECH_STAGE_LESSON_PLAN,
  TECH_STAGE_TASK_IDS,
  TECH_STAGE_TASK_TOPICS,
} from '../../data/tech_interview_data.js';
import { formatPomo } from '../core/audio.js';
import { ICONS, ROUTE_ICONS, TI_TURBO_SRS_MS } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { getIdeDraft } from '../core/persistence.js';
import { ensureIdeTasksLoaded } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { mockInterviewState, techInterviewState } from '../core/store.js';
import { runSilentUiRerender } from '../core/sync.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  collectTechTurboSrsDue,
  ensureScheduledEventsState,
  ensureTechTaskTimerTicker,
  getActiveScheduledEvent,
  getAllTechInterviewTasksMeta,
  getFilteredTechInterviewTasks,
  getHrOverallSprintStats,
  getOrCreateTechTaskTimer,
  getRouteBeadsMaxWindow,
  getTechInterviewPoolCards,
  getTechInterviewStats,
  getTechLessonSteps,
  getTechStageCards,
  hasTechTheoryErrorTrigger,
  isTechIdeTaskSolved,
  isTechTheoryBaseReadOnPath,
  isTechTurboSrsLocked,
  loadTechInterviewState,
  resolveTiTurboItemType,
} from '../domain/tech_interview_srs.js';
import { pluralizeRu } from '../domain/tracks.js';
import {
  buildDockQuantaRowHTML,
  buildNoteParagraphBeadsRowHTML,
  buildPySkillCardBeadsHTML,
  buildThermoProgressTrackHTML,
  getThermodynamicProgressStyle,
} from '../ui/beads_and_srs_ui.js';
import { getTechTheorySectionChunks, resolveTechTheoryBeads } from '../ui/chunking.js';
import { formatRichInlineText, formatTechCardRichHTML } from '../ui/code_format.js';
import {
  buildCanonicalExamplesHTML,
  buildCanonicalIdeSplitHTML,
  buildSocraticHintsForTask,
  buildSocraticHintsListHTML,
  buildZenTerminalDrawerHTML,
} from '../ui/zen_ide.js';
import { render } from './router.js';

export function formatTiTurboInterval(ms) {
  const m = Math.round(ms / 60000);
  if (m < 60) return `${Math.max(1, m)} мин`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ч`;
  const d = Math.round(h / 24);
  return `${d} дн.`;
}

export function resolveTechTheoryTarget(itemType, itemId, fallbackStageId, fallbackTheoryIdx) {
  const stages = Array.isArray(TECH_INTERVIEW_STAGES) ? TECH_INTERVIEW_STAGES : [];
  if (fallbackStageId && typeof fallbackTheoryIdx === 'number' && fallbackTheoryIdx >= 0) {
    const fbStage = stages.find((s) => s && s.id === fallbackStageId);
    if (fbStage && Array.isArray(fbStage.cheatsheet) && fbStage.cheatsheet[fallbackTheoryIdx]) {
      return {
        stageId: fbStage.id,
        theoryIdx: fallbackTheoryIdx,
        theoryKey: `theory:${fbStage.id}:${fallbackTheoryIdx}`,
      };
    }
  }
  const planMap = TECH_STAGE_LESSON_PLAN ? TECH_STAGE_LESSON_PLAN : {};
  if (itemType === 'card' && itemId) {
    const cid = String(itemId);
    for (let i = 0; i < stages.length; i++) {
      const st = stages[i];
      const plan = Array.isArray(planMap[st.id]) ? planMap[st.id] : [];
      for (let idx = 0; idx < plan.length; idx++) {
        const slot = plan[idx];
        if (slot && Array.isArray(slot.cards) && slot.cards.includes(cid)) {
          if (Array.isArray(st.cheatsheet) && st.cheatsheet[idx]) {
            return { stageId: st.id, theoryIdx: idx, theoryKey: `theory:${st.id}:${idx}` };
          }
        }
      }
    }
  }
  if (itemType === 'task' && itemId !== null && typeof itemId !== 'undefined' && itemId !== '') {
    const tid = Number(itemId);
    if (!Number.isNaN(tid)) {
      for (let i = 0; i < stages.length; i++) {
        const st = stages[i];
        const plan = Array.isArray(planMap[st.id]) ? planMap[st.id] : [];
        for (let idx = 0; idx < plan.length; idx++) {
          const slot = plan[idx];
          if (slot && Array.isArray(slot.tasks) && slot.tasks.some((x) => Number(x) === tid)) {
            if (Array.isArray(st.cheatsheet) && st.cheatsheet[idx]) {
              return { stageId: st.id, theoryIdx: idx, theoryKey: `theory:${st.id}:${idx}` };
            }
          }
        }
      }
    }
  }
  return null;
}

export function resolveTechTheorySrsReview(tiState, theoryKey, action) {
  if (!tiState || !theoryKey) return null;
  tiState.srs = tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const prev = tiState.srs[theoryKey] || {};
  const now = Date.now();
  if (action === 'done') {
    tiState.srs[theoryKey] = {
      grade: 'good',
      reps: (Number(prev.reps) || 0) + 1,
      lapses: Number(prev.lapses) || 0,
      intervalMs: 0,
      nextDue: 0,
      failedCards: [],
      partialCards: [],
      failedTasks: [],
      pressure: 0,
      errorTriggered: false,
      updatedAt: now,
    };
    return tiState.srs[theoryKey];
  }
  tiState.srs[theoryKey] = {
    grade: 'again',
    reps: 0,
    lapses: (Number(prev.lapses) || 0) + 1,
    intervalMs: TI_TURBO_SRS_MS.min10,
    nextDue: now + TI_TURBO_SRS_MS.min10,
    failedCards: Array.isArray(prev.failedCards) ? prev.failedCards.slice() : [],
    partialCards: Array.isArray(prev.partialCards) ? prev.partialCards.slice() : [],
    failedTasks: Array.isArray(prev.failedTasks) ? prev.failedTasks.slice() : [],
    pressure: Math.max(1.0, Number(prev.pressure) || 1.0),
    errorTriggered: true,
    updatedAt: now,
  };
  return tiState.srs[theoryKey];
}

export function buildTechTheoryErrorReasonText(entry) {
  if (!entry || typeof entry !== 'object') return 'Разбор ошибок';
  const fc =
    (Array.isArray(entry.failedCards) ? entry.failedCards.length : 0) +
    (Array.isArray(entry.partialCards) ? entry.partialCards.length : 0);
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const parts = [];
  if (fc > 0) parts.push(`карточек: ${fc}`);
  if (ft > 0) parts.push(`задач: ${ft}`);
  return parts.length ? `Разбор ошибок · ${parts.join(', ')}` : 'Разбор ошибок';
}

export function buildTechTheoryReviewDockHTML(theoryKey) {
  return `
    <div class="srs-rating-grid card-rating-grid hr-rating-grid" id="ti-theory-review-dock" style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;width:100%;">
      <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again ti-touch-btn u-plat-12" data-ti-theory-review="again" data-ti-theory-key="${escapeHtmlStr(theoryKey)}">
        <span class="srs-btn-title">Не помню</span>
      </button>
      <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent ti-touch-btn u-plat-12" data-ti-theory-review="done" data-ti-theory-key="${escapeHtmlStr(theoryKey)}">
        <span class="srs-btn-title">✓ Понятно, закреплено</span>
      </button>
    </div>
  `;
}

export function buildTechTurboSrsGridHTML(opts) {
  const o = opts || {};
  const entry = techInterviewState && techInterviewState.srs && o.itemKey ? techInterviewState.srs[o.itemKey] : null;
  const itemType = resolveTiTurboItemType(o.itemType, o.itemKey);
  const grades = [
    { key: 'again', label: 'Не знаю', cls: 'card-rating-btn--again fc-rate-btn--again' },
    { key: 'hard', label: 'Частично', cls: 'card-rating-btn--hard fc-rate-btn--hard' },
    { key: 'good', label: 'Почти', cls: 'card-rating-btn--good fc-rate-btn--good action-accent' },
    { key: 'easy', label: 'Всё', cls: 'card-rating-btn--easy fc-rate-btn--easy' },
  ];
  const cardAttr = o.cardId ? ` data-card-id="${escapeHtmlStr(String(o.cardId))}"` : '';
  const taskAttr = o.taskId ? ` data-task-id="${escapeHtmlStr(String(o.taskId))}"` : '';
  const extraCls = o.extraClass ? ` ${o.extraClass}` : '';
  const idAttr = o.id ? ` id="${o.id}"` : '';
  const styleAttr = o.style ? ` style="${o.style}"` : '';
  const now = Date.now();
  if (isTechTurboSrsLocked(entry, now)) {
    const gradeMap = { again: 'Не знаю', hard: 'Частично', good: 'Почти', easy: 'Всё' };
    const gradeTitle = gradeMap[entry.grade] || 'Оценено';
    const remText = formatTiTurboInterval(Math.max(60000, Number(entry.nextDue) - now));
    const nextActionHTML =
      itemType !== 'task'
        ? `<button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single ti-touch-btn" data-ti-lesson-next="true" style="height:44px;border-radius:10px;font-size:0.90rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;"><span>Далее</span></button>`
        : '';
    return `<div class="ti-srs-locked-wrap${extraCls}"${idAttr}${styleAttr}><div class="ti-srs-locked-bar" role="status"><span class="ti-srs-locked-bar__status">✓ Оценено: ${escapeHtmlStr(gradeTitle)}</span><span class="ti-srs-locked-bar__due">Повтор через ${escapeHtmlStr(remText)}</span></div>${nextActionHTML}</div>`;
  }
  return `<div class="ti-srs-rate-grid${extraCls}"${idAttr}${styleAttr}>${grades
    .map((g) => {
      return `<button type="button" class="fc-rate-btn card-rating-btn ${g.cls} ti-srs-rate-btn ti-touch-btn" data-ti-srs-rate="${g.key}" data-ti-srs-key="${escapeHtmlStr(o.itemKey || '')}" data-ti-srs-type="${escapeHtmlStr(itemType)}"${cardAttr}${taskAttr}><span class="srs-btn-title">${g.label}</span></button>`;
    })
    .join('')}</div>`;
}

export function buildBentoTrainersCapsHTML(opts) {
  const cfg = opts || {};
  const codeSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
  const cardsCapHTML = `
    <button type="button" class="ti-bento-cap ti-touch-btn" ${cfg.cardsAttr || ''}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic ti-bento-cap__ic--acc">${ROUTE_ICONS.bolt}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Карточки</span>
          <span class="ti-bento-cap__sub">Все этапы и фильтры</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${escapeHtmlStr(String(cfg.cardsMeta || '0'))} ›</span>
    </button>
  `;
  const tasksCapHTML = `
    <button type="button" class="ti-bento-cap ti-touch-btn" ${cfg.tasksAttr || ''}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic">${codeSvg}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Задачи</span>
          <span class="ti-bento-cap__sub">Свободная база Zen IDE</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${escapeHtmlStr(String(cfg.tasksMeta || '0'))} ›</span>
    </button>
  `;
  const pairHTML = `
    <div class="ti-bento-wrap">
      <div class="ti-bento-hub ti-bento-hub--pair" aria-label="${escapeHtmlStr(cfg.ariaLabel || 'Свободные тренажёры')}">
        ${cardsCapHTML}
        ${tasksCapHTML}
      </div>
    </div>
  `;
  return { cardsCapHTML, tasksCapHTML, pairHTML };
}

export function buildTechInterviewBentoHubHTML(ti, tiStats) {
  const info = collectTechTurboSrsDue(ti);
  const now = info.now || Date.now();
  const totalCards = Number(tiStats && tiStats.totalCards) || 0;
  const doneCards = Number(tiStats && tiStats.doneCards) || 0;
  const totalTasks = Number(tiStats && tiStats.totalTasks) || 0;
  const doneTasks = Number(tiStats && tiStats.doneTasks) || 0;
  const cardsMeta = doneCards > 0 ? `${doneCards}/${totalCards}` : `${totalCards}`;
  const tasksMeta = doneTasks > 0 ? `${doneTasks}/${totalTasks}` : `${totalTasks}`;
  const { cardsCapHTML, tasksCapHTML, pairHTML } = buildBentoTrainersCapsHTML({
    cardsAttr: 'data-ti-open-stage-cards="all"',
    cardsMeta,
    tasksAttr: 'data-ti-open-tasks="all"',
    tasksMeta,
    ariaLabel: 'Свободные тренажёры техсобеса',
  });

  if (info.totalScheduled === 0) {
    return pairHTML;
  }

  const isDue = info.due.length > 0;
  const drawerOpen = !!ti._srsDrawerOpen;
  const kindLabels = { theory: 'Конспект', card: 'Карточка', task: 'IDE' };

  let srsCardHTML = '';
  if (isDue) {
    const cntCard = info.due.filter((x) => x.kind === 'card').length;
    const cntTask = info.due.filter((x) => x.kind === 'task').length;
    const cntTheory = info.due.filter((x) => x.kind === 'theory').length;
    const parts = [];
    if (cntCard > 0) parts.push(`${cntCard} ${pluralizeRu(cntCard, 'карточка', 'карточки', 'карточек')}`);
    if (cntTask > 0) parts.push(`${cntTask} ${pluralizeRu(cntTask, 'задача', 'задачи', 'задач')}`);
    if (cntTheory > 0)
      parts.push(`${cntTheory} ${pluralizeRu(cntTheory, 'разбор ошибок', 'разбора ошибок', 'разборов ошибок')}`);
    srsCardHTML = `
      <section class="ti-bento-srs" aria-label="Очередь повторения СРС">
        <div>
          <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${info.due.length}</span></div>
          <div class="ti-bento-srs__sub">${parts.join(' · ')}</div>
        </div>
        <div class="ti-bento-srs__foot">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta ti-touch-btn" data-ti-start-srs-stream="1">
            Повторить
          </button>
          <button type="button" class="ti-bento-srs__toggle ${drawerOpen ? 'is-open' : ''}" data-ti-toggle-srs-drawer="1" aria-expanded="${drawerOpen ? 'true' : 'false'}">
            <span>${drawerOpen ? 'Скрыть список ⌄' : `Список ${info.due.length} ›`}</span>
          </button>
        </div>
      </section>
    `;
  } else {
    const waitText = info.nextUpcoming > now ? formatTiTurboInterval(info.nextUpcoming - now) : 'скоро';
    srsCardHTML = `
      <section class="ti-bento-srs ti-bento-srs--calm" aria-label="Статус повторения СРС">
        <div>
          <div class="ti-bento-srs__title"><span class="ti-bento-srs__check" aria-hidden="true">✓</span><span>Повторение чисто</span></div>
          <div class="ti-bento-srs__sub">В графике ${info.totalScheduled} · ближайший повтор через ${waitText}</div>
        </div>
        <div class="ti-bento-srs__foot">
          <button type="button" class="ti-bento-srs__toggle ${drawerOpen ? 'is-open' : ''}" data-ti-toggle-srs-drawer="1" aria-expanded="${drawerOpen ? 'true' : 'false'}">
            <span>${drawerOpen ? 'Скрыть график ⌄' : `График ${info.upcoming.length} ›`}</span>
          </button>
        </div>
      </section>
    `;
  }

  let drawerHTML = '';
  if (drawerOpen) {
    const listItems = isDue ? info.due : info.upcoming.slice(0, 20);
    if (listItems.length > 0) {
      const drawerTitle = isDue
        ? `Очередь повторения (${info.due.length})`
        : `Запланировано в графике (${info.upcoming.length})`;
      const rowsHTML = listItems
        .map((item) => {
          const pillCls = isDue
            ? item.kind === 'theory'
              ? 'ti-srs-kind-pill ti-srs-kind-pill--err'
              : 'ti-srs-kind-pill'
            : 'ti-srs-kind-pill ti-srs-kind-pill--muted';
          const pillText = isDue
            ? item.kind === 'theory'
              ? item.reasonText || 'Разбор ошибок'
              : kindLabels[item.kind] || ''
            : `${kindLabels[item.kind] || ''} · через ${formatTiTurboInterval(Math.max(60000, item.nextDue - now))}`;
          const taskAttr = item.kind === 'task' && item.taskId !== null ? ` data-ti-task-id="${item.taskId}"` : '';
          return `
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${item.stageId}" data-ti-step-idx="${item.stepIdx}"${taskAttr}${isDue ? ' data-ti-from-srs="1"' : ''}>
            <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
            <span class="${pillCls}">${escapeHtmlStr(pillText)}</span>
          </button>
        `;
        })
        .join('');
      drawerHTML = `
        <div class="ti-bento-drawer">
          <div class="ti-bento-drawer__head">
            <span>${drawerTitle}</span>
            <button type="button" class="ti-bento-srs__toggle" data-ti-toggle-srs-drawer="1" style="padding:2px 4px;">Свернуть ✕</button>
          </div>
          <div class="ti-bento-drawer__list">${rowsHTML}</div>
        </div>
      `;
    }
  }

  return `
    <div class="ti-bento-wrap">
      <div class="ti-bento-hub" aria-label="Повторение и свободные тренажёры техсобеса">
        ${srsCardHTML}
        <div class="ti-bento-right">
          ${cardsCapHTML}
          ${tasksCapHTML}
        </div>
      </div>
      ${drawerHTML}
    </div>
  `;
}

export function renderTechInterviewSrsHTML() {
  const ti = techInterviewState || loadTechInterviewState();
  const info = collectTechTurboSrsDue(ti);
  const srsMap = ti && ti.srs && typeof ti.srs === 'object' ? ti.srs : {};
  const now = info.now || Date.now();
  const kindLabels = { theory: 'Конспект', card: 'Карточка', task: 'IDE' };

  const headerBarHTML = `
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0;background:transparent;border:none;box-shadow:none;box-sizing:border-box;">
      <div style="min-width:0;flex-shrink:0;display:flex;align-items:center;height:30px;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:7px;height:30px;line-height:30px;font-size:0.80rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.01em;box-sizing:border-box;"><span class="srs-live-status-dot"></span>Турбо SRS техсобеса</span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </header>
  `;

  const upcoming = [];
  (TECH_INTERVIEW_STAGES || []).forEach((st) => {
    const steps = getTechLessonSteps(st);
    steps.forEach((s, sIdx) => {
      let key = '',
        kind = '',
        title = '';
      if (s.type === 'theory') {
        key = `theory:${st.id}:${s.theoryIdx}`;
        kind = 'theory';
        title = s.title || 'Конспект';
      } else if (s.type === 'card' && s.card) {
        key = `card:${s.card.id}`;
        kind = 'card';
        title = String(s.card.q || 'Карточка')
          .replace(/<[^>]+>/g, '')
          .replace(/`+/g, '')
          .trim();
      } else if (s.type === 'ide_task' && s.task) {
        key = `task:${s.task.id}`;
        kind = 'task';
        title = s.task.title || 'Задача IDE';
      } else {
        return;
      }
      const entry = srsMap[key];
      if (!entry || !entry.nextDue || entry.nextDue <= now) return;
      if (kind === 'theory' && !hasTechTheoryErrorTrigger(entry)) return;
      upcoming.push({
        stageId: st.id,
        stageNum: st.stepNum,
        stepIdx: sIdx,
        kind,
        title: title,
        nextDue: entry.nextDue,
      });
    });
  });
  upcoming.sort((a, b) => a.nextDue - b.nextDue);

  let bodyHTML = '';
  if (info.due.length > 0) {
    const cntTheory = info.due.filter((x) => x.kind === 'theory').length;
    const cntCard = info.due.filter((x) => x.kind === 'card').length;
    const cntTask = info.due.filter((x) => x.kind === 'task').length;
    const parts = [];
    if (cntCard > 0) parts.push(`карточек: ${cntCard}`);
    if (cntTask > 0) parts.push(`задач: ${cntTask}`);
    if (cntTheory > 0) parts.push(`конспектов (разбор ошибок): ${cntTheory}`);
    const first = info.due[0];
    const listHTML = info.due
      .map(
        (item) => `
      <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${item.stageId}" data-ti-step-idx="${item.stepIdx}" data-ti-from-srs="1">
        <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
        <span class="ti-srs-kind-pill">${item.kind === 'theory' ? escapeHtmlStr(item.reasonText || 'Разбор ошибок') : kindLabels[item.kind] || ''}</span>
      </button>
    `
      )
      .join('');
    bodyHTML = `
      <section class="ti-srs-due-card" aria-label="Очередь повторения Турбо SRS">
        <div class="ti-srs-due-top">
          <div>
            <div class="ti-srs-due-title u-fs-96"><span class="srs-live-status-dot"></span><span>К повторению сейчас: ${info.due.length}</span></div>
            <div class="ti-srs-due-sub">${parts.join(' · ')}</div>
          </div>
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn" data-ti-start-lesson="${first.stageId}" data-ti-step-idx="${first.stepIdx}" data-ti-from-srs="1">
            Начать повторение
          </button>
        </div>
        <div class="ti-srs-due-list">${listHTML}</div>
      </section>
    `;
  } else if (info.totalScheduled > 0) {
    const waitText = info.nextUpcoming > now ? formatTiTurboInterval(info.nextUpcoming - now) : 'скоро';
    bodyHTML = `
      <div class="card srs-empty-glow-card u-zen-empty-wide">
        <h3 style="margin:0 0 8px 0;font-size:1.18rem;font-weight:800;color:var(--emerald);">На сейчас всё повторено</h3>
        <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:440px;margin-left:auto;margin-right:auto;">В графике Турбо SRS: <strong>${info.totalScheduled}</strong>. Ближайший повтор через <strong>${waitText}</strong>.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Вернуться к этапам</button>
      </div>
    `;
  } else {
    bodyHTML = `
      <div class="card srs-empty-glow-card u-zen-empty-wide">
        <h3 style="margin:0 0 8px 0;font-size:1.18rem;font-weight:800;color:var(--ink);">Очередь Турбо SRS пока пуста</h3>
        <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:460px;margin-left:auto;margin-right:auto;">Оценивайте карточки и задачи в уроках техсобеса (Не знаю / Частично / Почти / Всё) — созревшие элементы появятся здесь. Конспекты попадают в очередь автоматически только после ошибок в карточках или задачах.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Открыть этапы техсобеса</button>
      </div>
    `;
  }

  const upcomingHTML =
    upcoming.length > 0
      ? `
    <details class="ti-srs-due-card ti-srs-due-card--calm" style="margin-top:12px;padding:12px 16px;" ${info.due.length === 0 ? 'open' : ''}>
      <summary style="font-size:0.80rem;font-weight:700;color:var(--ink-soft);cursor:pointer;user-select:none;">Запланировано в графике (${upcoming.length})</summary>
      <div class="ti-srs-due-list u-mt-10">
        ${upcoming
          .slice(0, 20)
          .map(
            (item) => `
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${item.stageId}" data-ti-step-idx="${item.stepIdx}">
            <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
            <span class="ti-srs-kind-pill ti-srs-kind-pill--muted">${kindLabels[item.kind] || ''} · через ${formatTiTurboInterval(item.nextDue - now)}</span>
          </button>
        `
          )
          .join('')}
      </div>
    </details>
  `
      : '';

  return `
    <div class="ti-cards-shell ti-srs-shell">
      ${headerBarHTML}
      ${bodyHTML}
      ${upcomingHTML}
    </div>
  `;
}

export function formatDatetimeLocal(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const MM = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
}

export function renderScreeningBannerHTML() {
  const ev = getActiveScheduledEvent();
  if (!ev) return '';

  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
  const badgeTitle = ui.screeningBadgeTitle || 'ТРЕНАЖЁР СКРИНИНГА';
  const bannerDesc =
    ui.screeningBannerDesc || 'Экспресс-подготовка: Питч 120с · 74 карточки · Кейсы STAR · Условия оффера';
  const bannerCta = ui.screeningBannerCta || 'К ПОДГОТОВКЕ ➔';

  const diffMs = ev.date - Date.now();
  const diffHours = Math.max(0, Math.round(diffMs / (3600 * 1000)));
  const diffDays = Math.floor(diffHours / 24);
  const remHours = diffHours % 24;
  const timeLabel = diffDays > 0 ? `${diffDays} д. ${remHours} ч.` : `${diffHours} ч.`;

  return `
    <div class="sprint-war-room-banner u-mb-16">
      <div class="swr-content" style="position:relative;z-index:2;">
        <div class="swr-badge">
          <span class="swr-pulse-dot"></span>
          <span>${escapeHtmlStr(badgeTitle)} · ДО ИНТЕРВЬЮ: ${timeLabel}</span>
        </div>
        <h2 class="swr-title" style="margin:4px 0 6px 0;font-size:1.25rem;font-weight:800;color:var(--ink);">${escapeHtmlStr(ev.title)} (${escapeHtmlStr(ev.company)})</h2>
        <p class="swr-desc" style="margin:0;font-size:0.86rem;color:var(--ink-soft);">${escapeHtmlStr(bannerDesc)}</p>
      </div>
      <div class="swr-actions" style="position:relative;z-index:2;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary dominant-btn" data-open-hr-sprint="true" style="padding:9px 18px;font-weight:700;">${escapeHtmlStr(bannerCta)}</button>
      </div>
    </div>
  `;
}

export function buildRouteStepIconHTML(index1Based, opts) {
  opts = opts || {};
  const numStr = String(index1Based);
  if (opts.isDone) {
    return `<div class="pro-icon-done" aria-label="${escapeHtmlStr(opts.doneLabel || 'Пройдено')}">${ICONS.checkSm}</div>`;
  }
  if (opts.isActive) {
    return `<div class="pro-icon-active pro-icon-active--num" aria-label="${escapeHtmlStr(opts.activeLabel || 'Текущий шаг')} ${numStr}">${numStr}</div>`;
  }
  return `<div class="pro-icon-unlocked" aria-label="${escapeHtmlStr(opts.unlockedLabel || 'Шаг')} ${numStr}">${numStr}</div>`;
}

export function buildRouteSubtreeHTML(subitems) {
  if (!Array.isArray(subitems) || subitems.length < 1) return '';
  return `<div class="route-sub-tree">${subitems
    .map((it, idx) => {
      const isDone = it.state === 'done';
      const isNext = it.state === 'next';
      const isExam = !!it.isExam;
      const markCls = isExam
        ? `route-sub-diamond${isDone ? ' route-sub-diamond--done' : ''}`
        : `route-sub-dot route-sub-dot--${isDone ? 'done' : isNext ? 'next' : 'todo'}`;
      const markHTML = `<span class="${markCls}" style="--sub-idx:${idx};"></span>`;
      const metaCls = isExam
        ? 'route-sub-meta--exam'
        : isDone
          ? 'route-sub-meta--done'
          : isNext
            ? 'route-sub-meta--next'
            : '';
      const rowCls = [
        'route-sub-row',
        'ti-touch-btn',
        isDone ? 'route-sub-row--done' : '',
        isNext ? 'route-sub-row--next' : '',
        isExam ? 'route-sub-row--exam' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<button type="button" class="${rowCls}" ${it.attrs || ''}>
      <span class="route-sub-mark" aria-hidden="true">${markHTML}</span>
      <span class="route-sub-title">${escapeHtmlStr(it.title)}</span>
      ${it.status ? `<span class="route-sub-meta ${metaCls}">${escapeHtmlStr(it.status)}</span>` : ''}
    </button>`;
    })
    .join('')}</div>`;
}

export function buildSpectralProgressBarHTML(pct, ariaLabel) {
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
  const label = escapeHtmlStr(ariaLabel || 'Прогресс маршрута');
  return `
    <div class="ti-spectral-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${safePct}" title="${label}: ${safePct}%">
      ${safePct > 0 ? `<div class="ti-spectral-glow" style="width:${safePct}%;"></div>` : ''}
      <div class="ti-spectral-fill" style="width:${safePct}%;"></div>
    </div>
  `;
}

export function buildRouteEventLinkHTML() {
  const ev = getActiveScheduledEvent();
  const companyRaw =
    ev && ev.company
      ? String(ev.company)
          .replace(/\s*\([^)]*\)/, '')
          .trim()
      : '';
  const hasRealCompany = Boolean(companyRaw && companyRaw !== 'Целевая компания');
  const evDateNum = ev && ev.date ? Number(ev.date) : 0;
  const isEvEditing = Boolean(mockInterviewState && mockInterviewState.showEventEditor);

  let evDateText = '';
  let evLeftText = '';
  if (evDateNum && !isNaN(evDateNum)) {
    const monthsRu = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const dObj = new Date(evDateNum);
    const pad2 = (n) => String(n).padStart(2, '0');
    evDateText = `${dObj.getDate()} ${monthsRu[dObj.getMonth()]}, ${pad2(dObj.getHours())}:${pad2(dObj.getMinutes())}`;
    const diffMs = evDateNum - Date.now();
    if (diffMs > 0) {
      const diffH = Math.max(1, Math.round(diffMs / 3600000));
      const diffD = Math.floor(diffH / 24);
      const remH = diffH % 24;
      evLeftText = diffD > 0 ? (remH > 0 ? `~${diffD} д. ${remH} ч.` : `~${diffD} д.`) : `~${diffH} ч.`;
    }
  }

  if (hasRealCompany) {
    return `<button type="button" class="ti-event-link ti-touch-btn${isEvEditing ? ' is-editing' : ''}" data-toggle-inline-event-editor="true" title="Изменить компанию и дату собеседования">
      <span class="ti-event-link__cal">${ROUTE_ICONS.cal}</span>
      <span class="ti-event-link__co">${escapeHtmlStr(companyRaw)}</span>
      ${evDateText ? `<span class="ti-event-link__sep" aria-hidden="true">·</span><span class="ti-event-link__date">${escapeHtmlStr(evDateText)}</span>` : ''}
      ${evLeftText ? `<span class="ti-event-link__tag">(${escapeHtmlStr(evLeftText)})</span>` : ''}
      <span class="ti-event-link__chev" aria-hidden="true">›</span>
    </button>`;
  }
  return `<button type="button" class="ti-event-link ti-touch-btn${isEvEditing ? ' is-editing' : ''}" data-toggle-inline-event-editor="true" title="Указать компанию и дату собеседования">
    <span class="ti-event-link__cal">${ROUTE_ICONS.cal}</span>
    <span>+ Указать компанию и дату собеседования</span>
    <span class="ti-event-link__chev" aria-hidden="true">›</span>
  </button>`;
}

export function buildMockSlimHeaderHTML(overallPct, metaStat, isCanvasRoute) {
  const ev = getActiveScheduledEvent();
  const diffMs = ev ? Number(ev.date) - Date.now() : 0;
  const isUpcoming = !!(ev && !ev.completed && diffMs > 0);
  const diffHours = isUpcoming ? Math.max(1, Math.round(diffMs / (3600 * 1000))) : 0;
  const diffDays = Math.floor(diffHours / 24);
  const remHours = diffHours % 24;
  const timeLabel = diffDays > 0 ? `${diffDays} д. ${remHours} ч.` : `${diffHours} ч.`;
  const companyShort = (ev ? ev.company : 'Целевая компания').replace(/\s*\([^)]*\)/, '').trim();
  const pctNum = Math.max(0, Math.min(100, Number(overallPct) || 0));
  const thermo = getThermodynamicProgressStyle(pctNum);
  const fillW = pctNum > 0 ? Math.max(4, pctNum) : 0;
  const curTab = mockInterviewState.tab || 'hr';
  const tiActive = techInterviewState && techInterviewState.activeMode === 'tech';
  const pctDisplay = metaStat ? escapeHtmlStr(String(metaStat)) : `${pctNum}%`;

  if (isCanvasRoute) {
    const modeTitle =
      curTab === 'live'
        ? 'Live-Coding'
        : curTab === 'star'
          ? 'STAR-кейсы'
          : tiActive
            ? 'Техническое интервью'
            : 'HR-скрининг';
    let cardsChipHTML = '';
    let tiProgressMetaHTML = '';
    if (curTab === 'hr') {
      const tiSt = tiActive ? getTechInterviewStats() : null;
      const totalCardsNum = tiSt
        ? Number(tiSt.totalCards) || 0
        : Number(getHrOverallSprintStats ? getHrOverallSprintStats().totalCards : 0) || 0;
      const totalTasksNum = tiSt ? Number(tiSt.totalTasks) || 0 : 0;
      const cardsWord = pluralizeRu(totalCardsNum, 'карточка', 'карточки', 'карточек');
      const tasksWord = pluralizeRu(totalTasksNum, 'задача', 'задачи', 'задач');
      if (!tiActive && totalCardsNum > 0) {
        const cardsAttrs = 'data-hr-path-open-cards="all"';
        cardsChipHTML = `
          <div class="ti-path-header__right">
            <button type="button" class="ti-blitz-chip ti-touch-btn" ${cardsAttrs}>${ROUTE_ICONS.bolt}<span>${totalCardsNum} ${cardsWord}</span></button>
          </div>`;
      }
      if (tiSt && tiSt.totalStages > 0) {
        const stWord = pluralizeRu(tiSt.totalStages, 'этапа', 'этапов', 'этапов');
        tiProgressMetaHTML = `<span class="ti-prog-meta"><span class="ti-prog-meta--full">${tiSt.doneStages} из ${tiSt.totalStages} ${stWord}</span><span class="ti-prog-meta--short">${tiSt.doneStages} / ${tiSt.totalStages}</span></span>`;
      }
    }
    const progressHTML = tiProgressMetaHTML
      ? `<div class="ti-prog-row">${buildSpectralProgressBarHTML(pctNum, `Прогресс подготовки: ${modeTitle}`)}${tiProgressMetaHTML}</div>`
      : buildSpectralProgressBarHTML(pctNum, `Прогресс подготовки: ${modeTitle}`);
    return `
      <header class="mock-slim-header ti-path-hero-air">
        <div class="ti-path-header">
          <div class="ti-path-header__left">
            <h1 class="pro-hero-title">${modeTitle}</h1>
          </div>
          ${cardsChipHTML}
        </div>
        ${buildRouteEventLinkHTML()}
        ${progressHTML}
      </header>
    `;
  }

  return `
    <header class="mock-slim-header">
      <div class="mock-context-bar">
        <div class="mock-context-left">
          <button type="button" class="mock-context-company" data-toggle-inline-event-editor="true" title="Настроить целевое событие и дедлайн">
            <span>${escapeHtmlStr(companyShort)}</span>
            ${isUpcoming ? `<span class="mock-target-time">~${timeLabel}</span>` : ''}
            <span class="hide-on-mobile" style="opacity:0.5;">✎</span>
          </button>
          <span class="mock-context-dot" aria-hidden="true">·</span>
          <span class="mock-context-pct" title="${escapeHtmlStr(thermo.title)}">${pctDisplay}</span>
        </div>
      </div>
      ${
        tiActive
          ? `
      <div class="mock-mode-tabs" role="tablist" aria-label="Секции симулятора собеседования">
        <button type="button" role="tab" aria-selected="${curTab === 'hr' ? 'true' : 'false'}" class="mock-mode-btn ${curTab === 'hr' ? 'active' : ''}" data-mock-tab="hr">
          <span>Техсобес</span>
        </button>
        <button type="button" role="tab" aria-selected="${curTab === 'live' ? 'true' : 'false'}" class="mock-mode-btn ${curTab === 'live' ? 'active' : ''}" data-mock-tab="live">
          <span>Live-Coding</span>
        </button>
        <button type="button" role="tab" aria-selected="${curTab === 'star' ? 'true' : 'false'}" class="mock-mode-btn ${curTab === 'star' ? 'active' : ''}" data-mock-tab="star">
          <span>STAR</span>
        </button>
      </div>`
          : ''
      }
      <div class="srs-header-progress-track" title="${escapeHtmlStr(thermo.title)}">
        <div class="srs-header-progress-fill-echelon" style="width:${fillW}%;background:${thermo.bg};box-shadow:${fillW > 0 ? thermo.boxShadow : 'none'};"></div>
      </div>
    </header>
  `;
}

export function buildMockEventEditorHTML() {
  if (!mockInterviewState.showEventEditor) return '';
  const ev = getActiveScheduledEvent();
  return `
    <div class="mock-glass-box" style="margin-bottom:16px;animation:fadeIn 0.2s ease;">
      <div class="u-row-between u-mb-12">
        <span style="font-size:0.78rem;font-weight:800;color:var(--ink);text-transform:uppercase;letter-spacing:0.04em;">Целевое событие и дедлайн</span>
        <button type="button" class="btn btn-ghost" data-toggle-inline-event-editor="true" style="padding:2px 8px;font-size:0.8rem;">✕ Свернуть</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px;">
        <div>
          <label class="u-field-label">Компания:</label>
          <input type="text" id="hr-inline-company" value="${escapeHtmlStr(ev ? ev.company : 'Целевая компания')}" class="code-editor u-field-input">
        </div>
        <div>
          <label class="u-field-label">Вакансия / Позиция:</label>
          <input type="text" id="hr-inline-title" value="${escapeHtmlStr(ev ? ev.title : 'Junior Python-разработчик')}" class="code-editor u-field-input">
        </div>
        <div>
          <label class="u-field-label">Тип интервью:</label>
          <select id="hr-inline-type" class="code-editor u-field-input">
            <option value="hr" ${!ev || ev.type === 'hr' ? 'selected' : ''}>HR-скрининг (Первичное)</option>
            <option value="tech" ${ev && ev.type === 'tech' ? 'selected' : ''}>Технический скрининг (Эшелон 1)</option>
          </select>
        </div>
        <div>
          <label class="u-field-label">Дата и время:</label>
          <input type="datetime-local" id="hr-inline-datetime" value="${formatDatetimeLocal(ev ? ev.date : Date.now() + 48 * 3600 * 1000)}" class="code-editor u-field-input">
        </div>
      </div>
      <div class="u-row-between u-wrap u-gap-10">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="u-fs-74 u-muted">Пресет:</span>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="24">+24ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="48">+48ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="72">+72ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="168">+7 дней</button>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-ghost" data-toggle-inline-event-editor="true" style="padding:6px 14px;font-size:0.82rem;">Отмена</button>
          <button type="button" class="btn btn-primary dominant-btn" data-save-inline-event="true" style="padding:6px 18px;font-size:0.82rem;font-weight:700;">Сохранить</button>
        </div>
      </div>
    </div>
  `;
}

export function renderScreeningModeSwitcherHTML() {
  return '';
}

export function buildRouteUnitMetaText(notesCount, cardsCount, tasksCount) {
  const parts = [];
  const nCnt = Number(notesCount) || 0;
  const cCnt = Number(cardsCount) || 0;
  const tCnt = Number(tasksCount) || 0;
  if (nCnt > 0) {
    const nw = pluralizeRu(nCnt, 'конспект', 'конспекта', 'конспектов');
    parts.push(nCnt === 1 ? 'Конспект' : `${nCnt} ${nw}`);
  }
  if (cCnt > 0) {
    const cw = pluralizeRu(cCnt, 'карточка', 'карточки', 'карточек');
    parts.push(`${cCnt} ${cw}`);
  }
  if (tCnt > 0) {
    const tw = pluralizeRu(tCnt, 'задача', 'задачи', 'задач');
    parts.push(`${tCnt} ${tw}`);
  }
  return parts.join(' · ');
}

export function buildRouteChaptersHTML(chapters) {
  const list = Array.isArray(chapters) ? chapters : [];
  return list
    .map((ch) => {
      const boxCls = [
        'pro-chapter-box',
        'route-stage-card',
        ch.extraCls || '',
        ch.isActive ? 'pro-chapter-box--active' : '',
        ch.isDone ? 'pro-chapter-box--completed' : '',
        'is-open',
      ]
        .filter(Boolean)
        .join(' ');

      const rows = Array.isArray(ch.rows) ? ch.rows : [];
      const rowsHTML = rows
        .map((row, rIdx) => {
          const rowCls = row.isDone
            ? 'pro-lesson-row--completed'
            : row.isActive
              ? 'pro-lesson-row--active'
              : 'pro-lesson-row--unlocked';
          const iconHtml = buildRouteStepIconHTML(rIdx + 1, {
            isDone: row.isDone,
            isActive: row.isActive,
            doneLabel: row.doneLabel || 'Пройдено',
            activeLabel: row.activeLabel || 'Текущий шаг',
            unlockedLabel: row.unlockedLabel || 'Шаг',
          });
          const chipStateCls = row.isDone ? 'pro-stat-chip--done' : row.hasPartial ? 'pro-stat-chip--partial' : '';
          const rowAttrs = row.attrs || '';
          const showSubLine = Boolean(row.subtitleHTML);
          const chipTitleAttr = row.chipTitle ? ` title="${escapeHtmlStr(row.chipTitle)}"` : '';
          const hasSub = Array.isArray(row.subitems) && row.subitems.length > 0;
          const subtreeHTML = hasSub ? buildRouteSubtreeHTML(row.subitems) : '';

          return `
        <div class="route-unit-group">
          <div class="pro-lesson-row ${rowCls} ti-touch-btn" ${rowAttrs} role="button" tabindex="0">
            <div class="pro-lesson-status-icon">${iconHtml}</div>
            <div class="pro-lesson-info">
              <div class="pro-lesson-title">
                ${escapeHtmlStr(row.title)}
              </div>
              ${showSubLine ? `<div class="pro-lesson-meta-sub">${row.subtitleHTML}</div>` : ''}
            </div>
            <div class="pro-lesson-tail">
              ${row.chipText ? `<span class="pro-stat-chip ${chipStateCls}"${chipTitleAttr}>${escapeHtmlStr(row.chipText)}</span>` : ''}
            </div>
          </div>
          ${subtreeHTML}
        </div>
      `;
        })
        .join('');

      const chPctNum = ch.isDone ? 100 : Math.max(0, Math.min(100, Number(ch.pct) || 0));
      const statLabel = chPctNum > 0 ? `${chPctNum}%` : '';
      const edgeBarHTML = `<div class="route-stage-card__edge-bar" aria-hidden="true">${chPctNum > 0 ? `<div class="route-stage-card__edge-fill" style="width:${chPctNum}%;"></div>` : ''}</div>`;
      const subText = ch.subtitle || ch.goal || '';
      const eyebrowText = ch.eyebrowLabel || `Этап ${String(ch.stepNum)}`;

      return `
      <div class="${boxCls}">
        <div class="route-stage-card__header">
          <div class="route-stage-card__head">
            <span class="route-stage-card__eyebrow">${ch.isActive ? '<span class="route-stage-card__dot" aria-hidden="true"></span>' : ''}${ch.isDone ? ICONS.checkSm : ''}${escapeHtmlStr(eyebrowText)}</span>
            <span class="route-stage-card__right">
              ${statLabel ? `<span class="route-stage-card__stat">${escapeHtmlStr(statLabel)}</span>` : ''}
            </span>
          </div>
          <div class="route-stage-card__title">${escapeHtmlStr(ch.title)}</div>
          ${subText ? `<div class="route-stage-card__sub" title="${escapeHtmlStr(ch.goal || subText)}">${escapeHtmlStr(subText)}</div>` : ''}
        </div>
        ${edgeBarHTML}
        <div class="pro-lesson-list">
          ${rowsHTML}
          ${ch.extraHTML || ''}
        </div>
      </div>
    `;
    })
    .join('');
}

export function buildMockProPathHTML(cfg) {
  const chaptersHTML = buildRouteChaptersHTML(cfg && cfg.chapters);
  const footer = cfg && cfg.footer ? cfg.footer : null;

  const footerHTML = footer
    ? `
    <div class="pro-chapter-box route-stage-card ti-flat-stage--all-cards ti-touch-btn" ${footer.ctaAttrs || ''} role="button" tabindex="0">
      <div class="route-stage-card__header">
        <div class="route-stage-card__head u-mb-4">
          <span class="route-stage-card__eyebrow">Следующий шаг</span>
          <span class="route-stage-card__stat"><span>${escapeHtmlStr(footer.ctaLabel)}</span><span aria-hidden="true">›</span></span>
        </div>
        <div class="route-stage-card__title u-fs-96">${escapeHtmlStr(footer.title)}</div>
        ${footer.subtitle ? `<div class="route-stage-card__sub" title="${escapeHtmlStr(footer.subtitle)}">${escapeHtmlStr(footer.subtitle)}</div>` : ''}
      </div>
    </div>
  `
    : '';

  return `
    <div class="hr-path-zen-container">
      ${cfg.topExtraHTML || ''}
      ${chaptersHTML}
      ${footerHTML}
    </div>
  `;
}

export function splitTechStageHeading(st) {
  const rawTitle = String((st && st.title) || '').trim();
  const explicitSub = st && st.subtitle ? String(st.subtitle).trim() : '';
  const parenMatch = rawTitle.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (parenMatch) {
    const subParts = parenMatch[2]
      .split(/\s*\+\s*/)
      .map((s) => s.trim().replace(/^python-backend-academy$/i, 'Academy'))
      .filter(Boolean);
    return {
      mainTitle: parenMatch[1].trim(),
      subTitle: explicitSub || subParts.join(' · '),
    };
  }
  let cleanTitle = rawTitle;
  const domainMatch = cleanTitle.match(/^(.*?)\s+на домене\s+(.+)$/i);
  if (domainMatch) cleanTitle = domainMatch[1].trim();
  const tasksMatch = cleanTitle.match(/^(.*?)\s+в задачах\s+(.+)$/i);
  if (tasksMatch) cleanTitle = tasksMatch[1].trim();
  const forMatch = cleanTitle.match(/^(.*?)\s+для\s+(.+)$/i);
  if (forMatch) cleanTitle = forMatch[1].trim();
  return { mainTitle: cleanTitle, subTitle: explicitSub };
}

function buildTechPathStageChapter(st, idx, activeStageIdx, ti, knownMap, readNotesMap, completedMap) {
  const stCards = getTechStageCards(st.id);
  const stCardsDone = stCards.filter((c) => knownMap[c.id] === true).length;
  const isNoteDone = !!readNotesMap[st.id];
  const steps = getTechLessonSteps(st);
  const stageTasks = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
  const ideTotal = stageTasks.length;
  const ideDone = stageTasks.filter((tid) => isTechIdeTaskSolved(tid)).length;
  const isDone =
    !!completedMap[st.id] ||
    (isNoteDone && stCards.length > 0 && stCardsDone === stCards.length && (ideTotal === 0 || ideDone === ideTotal));
  const isActive = idx === activeStageIdx && !isDone;
  const heading = splitTechStageHeading(st);
  const rawSub = heading.subTitle || String(st.goal || '').trim();
  const _subClean = heading.subTitle
    ? heading.subTitle
    : rawSub.replace(/^(Уверенно писать|Связывать|Решать|Понимать|Уметь)\s+/i, '').trim();
  const subText = _subClean ? _subClean.charAt(0).toUpperCase() + _subClean.slice(1) : '';

  const topicGroups = [];
  let currentTopicGroup = null;
  steps.forEach((s, sIdx) => {
    if (s.type === 'theory') {
      currentTopicGroup = {
        theoryIdx: s.theoryIdx,
        title: s.title || `Тема ${topicGroups.length + 1}`,
        theoryStepIdx: sIdx,
        cardSteps: [],
        taskSteps: [],
      };
      topicGroups.push(currentTopicGroup);
    } else if (s.type === 'card' && currentTopicGroup) currentTopicGroup.cardSteps.push({ step: s, sIdx });
    else if (s.type === 'ide_task' && currentTopicGroup) currentTopicGroup.taskSteps.push({ step: s, sIdx });
  });

  const theoryCount = Math.max(1, topicGroups.length);
  const theoryDoneCount = isNoteDone
    ? theoryCount
    : topicGroups.filter((g) => Boolean(ti.readSteps && ti.readSteps[`${st.id}:theory:${g.theoryIdx}`])).length;
  const totalItems = theoryCount + stCards.length + ideTotal;
  const doneItems = theoryDoneCount + stCardsDone + ideDone;

  let topicActiveMarked = false;
  const rows = topicGroups.map((grp) => {
    const isTheoryDone = isNoteDone || Boolean(ti.readSteps && ti.readSteps[`${st.id}:theory:${grp.theoryIdx}`]);
    const cardsTotal = grp.cardSteps.length;
    const cardsDone = grp.cardSteps.filter((x) => knownMap[x.step.card.id] === true).length;
    const isCardsDone = cardsTotal === 0 || cardsDone === cardsTotal;
    const tasksTotal = grp.taskSteps.length;
    const tasksDone = grp.taskSteps.filter((x) => isTechIdeTaskSolved(x.step.task.id)).length;
    const topicTotalBeads = 1 + (cardsTotal > 0 ? 1 : 0) + tasksTotal;
    const topicDoneBeads = (isTheoryDone ? 1 : 0) + (cardsTotal > 0 && isCardsDone ? 1 : 0) + tasksDone;
    const isTopicDone = topicDoneBeads >= topicTotalBeads;
    const isTopicActive = isActive && !isTopicDone && !topicActiveMarked;
    if (isTopicActive) topicActiveMarked = true;

    let directAttrs = `data-ti-start-lesson="${st.id}" data-ti-step-idx="${grp.theoryStepIdx}"`;
    if (isTheoryDone) {
      const firstPendingCard = grp.cardSteps.find((x) => knownMap[x.step.card.id] !== true);
      if (firstPendingCard) directAttrs = `data-ti-start-lesson="${st.id}" data-ti-step-idx="${firstPendingCard.sIdx}"`;
      else {
        const firstPendingTask = grp.taskSteps.find((x) => !isTechIdeTaskSolved(x.step.task.id));
        if (firstPendingTask)
          directAttrs = `data-ti-start-lesson="${st.id}" data-ti-task-id="${firstPendingTask.step.task.id}"`;
      }
    }

    const topicSubitems = [
      {
        title: 'Конспект',
        status: isTheoryDone ? 'готово' : '',
        state: isTheoryDone ? 'done' : isTopicActive ? 'next' : 'todo',
        isExam: false,
        attrs: `data-ti-start-lesson="${st.id}" data-ti-step-idx="${grp.theoryStepIdx}"`,
      },
    ];
    let nextSubPicked = false;
    if (cardsTotal > 0) {
      const isNextC = isTopicActive && isTheoryDone && !isCardsDone && !nextSubPicked;
      if (isNextC) nextSubPicked = true;
      topicSubitems.push({
        title: `Карточки (${cardsTotal})`,
        status: isCardsDone ? 'готово' : cardsDone > 0 ? `${cardsDone}/${cardsTotal}` : '',
        state: isCardsDone ? 'done' : isNextC ? 'next' : 'todo',
        isExam: false,
        attrs: `data-ti-start-lesson="${st.id}" data-ti-step-idx="${grp.cardSteps[0].sIdx}"`,
      });
    }
    grp.taskSteps.forEach((x) => {
      const t = x.step.task;
      const tDone = isTechIdeTaskSolved(t.id);
      const isNextT = isTopicActive && isTheoryDone && isCardsDone && !tDone && !nextSubPicked;
      if (isNextT) nextSubPicked = true;
      topicSubitems.push({
        title: String(t.title || 'Задача')
          .replace(/^\d+\.\s*/, '')
          .trim(),
        status: tDone ? 'решена' : '',
        state: tDone ? 'done' : isNextT ? 'next' : 'todo',
        isExam: false,
        attrs: `data-ti-start-lesson="${st.id}" data-ti-task-id="${t.id}"`,
      });
    });

    const topicPct = isTopicDone ? 100 : topicTotalBeads > 0 ? Math.round((topicDoneBeads / topicTotalBeads) * 100) : 0;
    return {
      title: grp.title,
      subtitleHTML: escapeHtmlStr(buildRouteUnitMetaText(1, cardsTotal, tasksTotal)),
      chipText: topicPct > 0 ? `${topicPct}%` : '',
      isDone: isTopicDone,
      isActive: isTopicActive,
      hasPartial: topicDoneBeads > 0 && !isTopicDone,
      attrs: directAttrs,
      subitems: topicSubitems.length >= 2 ? topicSubitems : null,
    };
  });

  if (st.id === 'project_defense') {
    rows.push({
      title: 'Практика защиты (STAR)',
      subtitleHTML: escapeHtmlStr('Кейсы по проектам и сложные вопросы'),
      chipText: '',
      isDone,
      isActive: isActive && !topicActiveMarked,
      hasPartial: false,
      attrs: 'data-mock-tab="star"',
      subitems: null,
    });
  }

  return {
    stepNum: st.stepNum,
    title: heading.mainTitle,
    subtitle:
      topicGroups
        .slice(0, 3)
        .map((g) => g.title)
        .filter(Boolean)
        .join(' · ') || subText,
    goal: subText,
    pct: isDone ? 100 : totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0,
    isDone,
    isActive,
    rows,
  };
}

export function renderTechInterviewPathHTML() {
  const ti = techInterviewState || loadTechInterviewState();
  const knownMap = ti.knownCards || {};
  const readNotesMap = ti.readNotes || {};
  const completedMap = ti.completedStages || {};
  const tiStats = getTechInterviewStats();

  let activeStageIdx = -1;
  TECH_INTERVIEW_STAGES.forEach((st, idx) => {
    const stCards = getTechStageCards(st.id);
    const stCardsDone = stCards.filter((c) => knownMap[c.id] === true).length;
    const stTasks = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const stTasksDone = stTasks.length === 0 || stTasks.every((tid) => isTechIdeTaskSolved(tid));
    const isStageDone =
      !!completedMap[st.id] ||
      (!!readNotesMap[st.id] && stCards.length > 0 && stCardsDone === stCards.length && stTasksDone);
    if (!isStageDone && activeStageIdx === -1) activeStageIdx = idx;
  });
  if (activeStageIdx === -1) activeStageIdx = Math.max(0, TECH_INTERVIEW_STAGES.length - 1);

  const stageCardsHTML = TECH_INTERVIEW_STAGES.map((st, idx) =>
    buildTechPathStageChapter(st, idx, activeStageIdx, ti, knownMap, readNotesMap, completedMap)
  );
  return buildMockProPathHTML({
    topExtraHTML: `${buildMockEventEditorHTML()}${buildTechInterviewBentoHubHTML(ti, tiStats)}`,
    chapters: stageCardsHTML,
  });
}

function buildTechLessonNecklaceData(ti, stage, steps, stepIdx, activeTopicIdx, lastTopicIdx, isLastTopicInStage) {
  const knownMap = ti.knownCards || {};
  const readMap = ti.readNotes || {};
  const readStepsMap = ti.readSteps || {};
  const necklaceMeta = [];
  let activeBeadIdx = 0;
  let localTaskNum = 0;

  steps.forEach((s, idx) => {
    const itemTopicIdx = typeof s.theoryIdx === 'number' && s.theoryIdx >= 0 ? s.theoryIdx : lastTopicIdx;
    if (s.type === 'practice') {
      if (!isLastTopicInStage) return;
      const isAct = idx === stepIdx;
      if (isAct) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isAct,
        isDone: !!(ti.completedStages && ti.completedStages[stage.id]) || !!readStepsMap[`${stage.id}:practice`],
        extraCls: 'milestone',
        title: `${necklaceMeta.length + 1}. Финал этапа`,
        attrs: `data-ti-lesson-goto="${idx}"`,
      });
      return;
    }
    if (itemTopicIdx !== activeTopicIdx) return;
    if (s.type === 'theory') {
      const theorySections = resolveTechTheoryBeads(s);
      const isWholeTheoryDone = !!readMap[stage.id] || !!readStepsMap[`${stage.id}:theory:${s.theoryIdx}`];
      const secReadMap = (ti && ti.readTheorySections) || {};
      const curSecIdx =
        idx === stepIdx
          ? Math.min(Math.max(0, Number(ti.lessonSectionIdx) || 0), Math.max(0, theorySections.length - 1))
          : -1;
      theorySections.forEach((secObj, secIdx) => {
        const isAct = idx === stepIdx && secIdx === curSecIdx;
        if (isAct) activeBeadIdx = necklaceMeta.length;
        const cleanSecTitle =
          String((secObj && secObj.title) || s.title || 'Раздел ' + (secIdx + 1))
            .replace(/^К-\d+\s*[:·•-]\s*/i, '')
            .replace(/^\d+[.)\s\-·•]+\s*/, '')
            .replace(/`/g, '')
            .trim() || 'Раздел ' + (secIdx + 1);
        necklaceMeta.push({
          isActive: isAct,
          isDone: isWholeTheoryDone || Boolean(secReadMap[`${stage.id}:${s.theoryIdx}:${secIdx}`]),
          title: `${necklaceMeta.length + 1}. ${cleanSecTitle}`,
          attrs: `data-ti-lesson-goto="${idx}" data-ti-section-idx="${secIdx}"`,
        });
      });
    } else if (s.type === 'card') {
      const prevStep = idx > 0 ? steps[idx - 1] : null;
      const prevTopicIdx =
        prevStep && typeof prevStep.theoryIdx === 'number' && prevStep.theoryIdx >= 0
          ? prevStep.theoryIdx
          : lastTopicIdx;
      if (!prevStep || prevStep.type !== 'card' || prevTopicIdx !== activeTopicIdx) {
        const cluster = [];
        for (let k = idx; k < steps.length && steps[k].type === 'card'; k++) {
          const kTopicIdx =
            typeof steps[k].theoryIdx === 'number' && steps[k].theoryIdx >= 0 ? steps[k].theoryIdx : lastTopicIdx;
          if (kTopicIdx !== activeTopicIdx) break;
          cluster.push({ stItem: steps[k], sIdx: k });
        }
        const firstUnlearned = cluster.find((x) => knownMap[x.stItem.card.id] !== true);
        const isAct = cluster.some((x) => x.sIdx === stepIdx);
        if (isAct) activeBeadIdx = necklaceMeta.length;
        necklaceMeta.push({
          isActive: isAct,
          isDone: cluster.length > 0 && cluster.every((x) => knownMap[x.stItem.card.id] === true),
          extraCls: 'dot-card',
          title: `${necklaceMeta.length + 1}. ${s.deckTitle ? `Карточки: ${s.deckTitle}` : 'Карточки'} (${cluster.length})`,
          attrs: `data-ti-lesson-goto="${firstUnlearned ? firstUnlearned.sIdx : idx}"`,
        });
      }
    } else if (s.type === 'ide_task') {
      localTaskNum += 1;
      const isAct = idx === stepIdx;
      if (isAct) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isAct,
        isDone:
          isTechIdeTaskSolved(s.task.id) || (isAct && ti._ideRunTaskId === s.task.id && ti._ideRunStatus === 'pass'),
        title: `${necklaceMeta.length + 1}. Задача ${localTaskNum}: ${s.task.title}`,
        attrs: `data-ti-lesson-goto="${idx}"`,
      });
    }
  });
  return { necklaceMeta, activeBeadIdx };
}

function renderTechLessonTheoryBody(ti, stage, steps, step, stepIdx, isLight) {
  const readMap = ti.readNotes || {};
  const readStepsMap = ti.readSteps || {};
  const theorySections = resolveTechTheoryBeads(step);
  const curSecIdx = Math.min(Math.max(0, Number(ti.lessonSectionIdx) || 0), Math.max(0, theorySections.length - 1));
  ti.lessonSectionIdx = curSecIdx;
  const secMeta = getTechTheorySectionChunks(theorySections[curSecIdx], step.title);
  const sectionChunks = secMeta.chunks;
  const totalChunks = Math.max(1, sectionChunks.length);
  const curChunkIdx = Math.min(Math.max(0, Number(ti.lessonChunkIdx) || 0), totalChunks - 1);
  ti.lessonChunkIdx = curChunkIdx;
  const hasMoreChunks = curChunkIdx + 1 < totalChunks;
  const hasMoreSections = curSecIdx + 1 < theorySections.length;
  const nextStepObj = steps[stepIdx + 1] || null;
  const ctaAttr = hasMoreChunks
    ? 'data-ti-theory-chunk-more="1"'
    : hasMoreSections
      ? `data-ti-theory-next-section="${curSecIdx + 1}"`
      : 'data-ti-lesson-next="true"';
  const ctaText = hasMoreChunks
    ? 'Дальше'
    : hasMoreSections
      ? 'Следующий раздел'
      : nextStepObj && nextStepObj.type === 'theory'
        ? 'Следующая тема'
        : nextStepObj && nextStepObj.type === 'practice'
          ? 'Завершить этап'
          : 'Дальше';

  const tiChunkBeadsRowHTML = buildNoteParagraphBeadsRowHTML({
    id: 'ti-note-quanta-beads',
    items: theorySections,
    currentIdx: curSecIdx,
    jumpAttr: 'data-ti-theory-next-section',
    isDoneAt: (i) =>
      Boolean(readMap[stage.id] || readStepsMap[`${stage.id}:theory:${step.theoryIdx}`] || i < curSecIdx),
  });

  const theorySrsKey = `theory:${stage.id}:${step.theoryIdx}`;
  const theoryEntry = ti && ti.srs && ti.srs[theorySrsKey] ? ti.srs[theorySrsKey] : null;
  const isTheoryErrorReview = hasTechTheoryErrorTrigger(theoryEntry);
  const isThisTheoryDone = !!readMap[stage.id] || !!readStepsMap[`${stage.id}:theory:${step.theoryIdx}`];
  const pathBaseSync = !isThisTheoryDone && curSecIdx === 0 ? isTechTheoryBaseReadOnPath(step) : { allRead: false };
  const pathBaseBannerHTML = pathBaseSync.allRead
    ? `<div class="c-adapted-pill c-adapted-pill--mr">✓ База пройдена на Пути · адаптировано под собеседование</div>`
    : '';
  const errorReviewBannerHTML = isTheoryErrorReview
    ? `<div class="c-ti-err-pill">${escapeHtmlStr(buildTechTheoryErrorReasonText(theoryEntry))}</div>`
    : '';

  const bodyHTML = `
    <div class="ti-lesson-clean-body" style="padding:4px 0;">
      ${errorReviewBannerHTML}${pathBaseBannerHTML}
      <h2 style="margin:0 0 16px;font-size:1.36rem;font-weight:800;line-height:1.28;color:var(--ink);letter-spacing:-0.015em;">${formatRichInlineText(secMeta.title || step.title)}</h2>
      <div class="scroll-feed feed-container u-card-answer-flow" id="ti-note-feed">
        ${sectionChunks
          .slice(0, curChunkIdx + 1)
          .map(
            (chHtml, ci) =>
              `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory u-overflow-visible" data-chunk-idx="${ci}">${chHtml || ''}</div>`
          )
          .join('')}
      </div>
    </div>`;

  const ctaBtnHTML = `<button type="button" id="ti-theory-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${ctaAttr}><span>${ctaText}</span></button>`;
  const fixedDockHTML = `
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto" id="ti-theory-dock-wrap">
        ${tiChunkBeadsRowHTML}
        ${hasMoreChunks ? ctaBtnHTML : !hasMoreSections && isTheoryErrorReview ? buildTechTheoryReviewDockHTML(theorySrsKey) : ctaBtnHTML}
      </div>
    </footer>`;
  return { bodyHTML, fixedDockHTML };
}

function renderTechLessonCardBody(ti, step, isLight) {
  const card = step.card;
  const knownMap = ti.knownCards || {};
  const isFlipped = !!ti.cardFlipped;
  const formattedQ = formatTechCardRichHTML(card.q);
  const formattedAnswer = formatTechCardRichHTML(card.answer);
  const formattedTrap = formatTechCardRichHTML(card.trap);
  const statusLabel = knownMap[card.id] === true ? 'Знаю' : knownMap[card.id] === false ? 'Повторить' : 'Новая';
  const checkIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const flipIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';
  const cardClusterIdx = typeof step.clusterCardIdx === 'number' ? step.clusterCardIdx : step.cardIdx;
  const cardClusterTotal =
    typeof step.clusterCardTotal === 'number' && step.clusterCardTotal > 0 ? step.clusterCardTotal : step.cardTotal;
  const tiCardBeadsRowHTML =
    cardClusterTotal > 1
      ? buildDockQuantaRowHTML({
          id: 'ti-card-quanta-beads',
          variant: 'cards',
          ariaLabel: `Карточка ${cardClusterIdx + 1} из ${cardClusterTotal}`,
          beadsHTML: buildPySkillCardBeadsHTML(cardClusterIdx, cardClusterTotal),
        })
      : '';

  return `
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:10px auto 0;padding:0;perspective:1200px;box-sizing:border-box;">
        <div class="fc-card demo-card ti-card-rich ${isFlipped ? 'is-flipped fc-card--flipped' : ''} u-w100-700" id="ti-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-ti-flip="true">
          <div class="card-face card-front fc-card-front">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8">
                <span class="srs-card-status-badge c-card-badge c-card-badge--ok">${statusLabel}</span>
              </div>
              <span class="fc-card-counter-badge">${cardClusterIdx + 1} / ${cardClusterTotal}</span>
            </div>
            <div class="fc-card-body fc-q" style="margin:auto 0;padding:16px 0;font-size:clamp(1.08rem, 2vw, 1.28rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">${formattedQ}</div>
          </div>
          <div class="card-face card-back fc-card-back">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8"><span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span></div>
              <div class="fc-top-actions-cluster u-flex-shrink0-8">
                <span class="fc-card-counter-badge">${cardClusterIdx + 1} / ${cardClusterTotal}</span>
                <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-ti-flip="true">${flipIconSvg}<span>К вопросу</span></button>
              </div>
            </div>
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub c-fc-q-sub--sm">${formattedQ}</div>
            <div class="fc-divider c-fc-divider"></div>
            <div class="fc-a-mastery c-fc-a-mastery">${formattedAnswer}</div>
              ${card.trap ? `<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${formattedTrap}</div></div>` : ''}
            </div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock u-mt-14">
        <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
          ${tiCardBeadsRowHTML}
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn ${isFlipped ? 'srs-hidden' : ''}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
        </div>
        ${buildTechTurboSrsGridHTML({
          itemKey: `card:${card.id}`,
          itemType: 'card',
          cardId: card.id,
          id: 'ti-rating-panel',
          extraClass: isFlipped ? '' : 'srs-hidden',
          style: isFlipped ? 'display:grid !important;' : 'display:none !important;',
        })}
      </footer>
    </div>`;
}

function renderTechLessonIdeOrFinaleBody(ti, stage, steps, step, stepIdx, isLight) {
  if (step.type === 'ide_task') {
    const task = step.task;
    if (task._unavailable) {
      if (!ti._ideAutoLoadAttempted) {
        ti._ideAutoLoadAttempted = true;
        ensureIdeTasksLoaded()
          .then(() => runSilentUiRerender())
          .catch((err) => logRuntimeWarning('views/tech_interview_view', err));
      }
      const isFileProto = typeof location === 'object' && location.protocol === 'file:';
      return `
        <div class="card srs-empty-glow-card srs-zen-rest-screen" style="max-width:600px;margin:16px auto 8px;text-align:center;padding:28px 22px;border-radius:22px;">
          <div class="c-zen-pill-tag">Практика в Zen IDE</div>
          <h2 style="font-size:1.22rem;font-weight:800;color:var(--ink);margin:0 0 8px;line-height:1.35;">${escapeHtmlStr(task.title)}</h2>
          <p style="font-size:0.88rem;color:var(--ink-muted);max-width:440px;margin:0 auto 20px;line-height:1.55;">
            ${isFileProto ? 'База задач Zen IDE не загружается при открытии файла напрямую (file://). Запустите локальный HTTP-сервер из корня проекта.' : 'Не удалось загрузить условие и тесты задачи. Проверьте, что сервер отдаёт каталог data/content/tasks/.'}
          </p>
          <div style="display:flex;flex-direction:column;gap:10px;max-width:340px;margin:0 auto;">
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-ide-retry="${task.id}"><span>Повторить загрузку</span></button>
            <button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>
          </div>
        </div>`;
    }
    const nextStepObj = steps[stepIdx + 1] || null;
    const isPassedNow = isTechIdeTaskSolved(task.id) || (ti._ideRunTaskId === task.id && ti._ideRunStatus === 'pass');
    const nextPassedLabel =
      !nextStepObj || nextStepObj.type === 'practice'
        ? 'Завершить этап'
        : nextStepObj.type === 'ide_task'
          ? 'Следующая задача'
          : nextStepObj.type === 'card'
            ? 'К карточкам'
            : 'Следующая тема';
    return buildTechIdeTaskSplitHTML({
      ti,
      task,
      stage,
      cheatStageId: step.stageId || (stage && stage.id) || '',
      cheatIdx: typeof step.theoryIdx === 'number' && step.theoryIdx >= 0 ? step.theoryIdx : -1,
      nextBtnAttr: 'data-ti-lesson-next="true"',
      nextBtnLabel: isPassedNow ? nextPassedLabel : 'Пропустить',
    });
  }

  const nextStage = TECH_INTERVIEW_STAGES.find((s) => s.stepNum === stage.stepNum + 1) || null;
  const actionsHTML = step.isProjectDefense
    ? `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-mock-tab="star"><span>Перейти к практике (STAR)</span></button>${nextStage ? `<button type="button" class="btn btn-ghost ti-touch-btn" data-ti-start-lesson="${nextStage.id}" style="padding:10px 18px;border:1px solid var(--line);border-radius:10px;font-size:0.84rem;font-weight:600;">Следующий этап: ${escapeHtmlStr(nextStage.title)}</button>` : ''}`
    : nextStage
      ? `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-start-lesson="${nextStage.id}"><span>Следующий этап: ${escapeHtmlStr(nextStage.title)}</span></button><button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>`
      : `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-subview="path"><span>Вернуться на Путь</span></button>`;

  return `
    <div class="card srs-empty-glow-card srs-zen-rest-screen" style="max-width:600px;margin:16px auto 8px;text-align:center;padding:32px 22px;border-radius:24px;">
      <div class="c-zen-pill-tag">Финал этапа ${stage.stepNum}</div>
      <h2 class="u-zen-title-md">${escapeHtmlStr(step.title)}</h2>
      <p style="font-size:0.90rem;color:var(--ink-muted);max-width:420px;margin:0 auto 22px;line-height:1.55;">
        ${step.isProjectDefense ? 'Теория и карточки этапа пройдены. Закрепите защиту в STAR или переходите к следующему этапу.' : 'Теория, карточки и лайвкодинг этапа пройдены.'}
      </p>
      <div style="display:flex;flex-direction:column;gap:10px;max-width:360px;margin:0 auto;">${actionsHTML}</div>
    </div>`;
}

export function renderTechInterviewLessonHTML() {
  const ti = techInterviewState || loadTechInterviewState();
  const stage = TECH_INTERVIEW_STAGES.find((st) => st.id === ti.lessonStageId) || TECH_INTERVIEW_STAGES[0];
  const steps = getTechLessonSteps(stage);
  const stepIdx = Math.max(0, Math.min(Math.max(1, steps.length) - 1, Number(ti.lessonStepIdx) || 0));
  ti.lessonStepIdx = stepIdx;
  const step = steps[stepIdx] || steps[0];
  const isLight = isLightThemeActive();

  const lastTopicIdx = Math.max(0, (Array.isArray(stage.cheatsheet) ? stage.cheatsheet.length : 1) - 1);
  const activeTopicIdx =
    step && typeof step.theoryIdx === 'number' && step.theoryIdx >= 0 ? step.theoryIdx : lastTopicIdx;
  const { necklaceMeta, activeBeadIdx } = buildTechLessonNecklaceData(
    ti,
    stage,
    steps,
    stepIdx,
    activeTopicIdx,
    lastTopicIdx,
    activeTopicIdx === lastTopicIdx
  );

  const tiStats = getTechInterviewStats();
  const progressPct = tiStats
    ? TECH_INTERVIEW_STAGES.length > 0 && tiStats.doneStages >= TECH_INTERVIEW_STAGES.length
      ? 100
      : Math.max(0, Math.min(100, Number(tiStats.overallPct) || 0))
    : 0;
  const lessonBarBg = isLight
    ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)'
    : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';

  const isSrsStream = !!ti._fromSrsQueue;
  const srsStreamInfo = isSrsStream ? collectTechTurboSrsDue(ti) : null;
  const srsLeftCount = srsStreamInfo ? Math.max(1, srsStreamInfo.due.length) : 1;
  const srsTotalCount = Math.max(srsLeftCount, Number(ti._srsStreamTotal) || srsLeftCount);
  const srsCurNum = Math.min(srsTotalCount, Math.max(1, srsTotalCount - srsLeftCount + 1));
  const barPct = isSrsStream ? Math.max(8, Math.min(100, Math.round((srsCurNum / srsTotalCount) * 100))) : progressPct;

  const headerHTML = `
    <header class="srs-unified-header-bar u-plat-15">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">${isSrsStream ? 'Повторение техсобеса' : 'Урок техсобеса'}</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        ${isSrsStream ? `<span style="font-family:var(--font-m);font-size:0.80rem;font-weight:700;color:var(--ink-soft);padding:0 4px;" title="Шаг ${srsCurNum} из ${srsTotalCount} в очереди повторения">${srsCurNum} / ${srsTotalCount}</span>` : ''}
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (На Путь)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${buildThermoProgressTrackHTML(barPct, lessonBarBg, { echelon: true, title: isSrsStream ? `Повторение: ${srsCurNum} из ${srsTotalCount}` : `Прогресс техсобеса: ${tiStats ? tiStats.doneUnits : 0} из ${tiStats ? tiStats.totalUnits : 0} (${progressPct}%)` })}
    </header>`;

  const beadsHTML = isSrsStream ? '' : buildMockBeadsBarHTML(necklaceMeta, activeBeadIdx, getRouteBeadsMaxWindow());
  const shieldSvg =
    '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const stageCrumbName = String(stage.shortTitle || stage.title || '').replace(/^\d+\.\s*/, '');
  const deckCrumbName = splitTechStageHeading(stage).mainTitle || stageCrumbName;
  const stepKindLabel =
    step.type === 'card'
      ? step.deckTitle || deckCrumbName || 'Карточки'
      : step.type === 'ide_task'
        ? (step.task && TECH_STAGE_TASK_TOPICS[step.task.id]) || (step.task && step.task.shortTopic) || 'Задача'
        : step.type === 'practice'
          ? 'Финал этапа'
          : step.title || 'Конспект';
  const sepStyle = `color:${isLight ? 'rgba(15,23,42,0.28)' : 'rgba(255,255,255,0.22)'};font-size:0.72rem;user-select:none;`;
  const breadcrumbHTML = `
    <nav class="srs-note-breadcrumbs ti-lesson-breadcrumbs" aria-label="Путь урока" style="display:flex;align-items:center;flex-wrap:nowrap;gap:4px 6px;min-width:0;margin:8px 0 14px;padding:0;">
      <button type="button" class="srs-breadcrumb-track" data-ti-subview="path" title="К этапам (юнитам)" style="display:inline-flex;align-items:center;gap:5px;color:var(--ink);font-weight:700;font-size:0.78rem;">${shieldSvg}<span>Этап ${stage.stepNum}</span></button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <button type="button" class="srs-breadcrumb-topic" data-ti-subview="path" title="К этапам (юнитам)" style="color:var(--ink-soft);font-weight:600;font-size:0.78rem;">${escapeHtmlStr(stageCrumbName)}</button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <span class="srs-breadcrumb-skill" title="${escapeHtmlStr(step.type === 'ide_task' && step.task && step.task.title ? step.task.title : stepKindLabel)}" style="color:var(--emerald);font-weight:700;font-size:0.78rem;">${escapeHtmlStr(stepKindLabel)}</span>
    </nav>`;

  let bodyHTML = '';
  let fixedDockHTML = '';
  if (step.type === 'theory') {
    const res = renderTechLessonTheoryBody(ti, stage, steps, step, stepIdx, isLight);
    bodyHTML = res.bodyHTML;
    fixedDockHTML = res.fixedDockHTML;
  } else if (step.type === 'card') {
    bodyHTML = renderTechLessonCardBody(ti, step, isLight);
  } else {
    bodyHTML = renderTechLessonIdeOrFinaleBody(ti, stage, steps, step, stepIdx, isLight);
  }

  const isIdeWide = step.type === 'ide_task' && step.task && !step.task._unavailable;
  return `
    <div class="cards-hub-container cards-hub-theory c-ti-lesson-shell${isIdeWide ? ' ti-ide-lesson-wide c-ti-lesson-shell--wide' : ''}">
      ${headerHTML}${beadsHTML}${breadcrumbHTML}${bodyHTML}${fixedDockHTML}
    </div>`;
}

export function buildInterviewCardsTopBarHTML(opts) {
  const hidePath = !!opts.hidePath;
  return `
    <div class="hr-terms-top-bar" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
      <div class="ti-filter-scroll" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;align-items:center;min-width:0;flex:1 1 280px;">
        ${opts.catChipsHTML}
      </div>
      <div class="hr-terms-utils" style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
        <button type="button" class="btn btn-ghost c-ti-hidepath-btn ${hidePath ? 'active' : ''}" ${opts.hidePathAttr}="true" aria-pressed="${hidePath ? 'true' : 'false'}">Скрыть изученные</button>
        <button type="button" class="btn btn-ghost" ${opts.shuffleAttr}="true" title="Перемешать карточки" aria-label="Перемешать карточки" style="padding:4px 10px;min-height:32px;border-radius:999px;border:1px solid var(--line);color:var(--ink-soft);font-size:0.82rem;line-height:1;cursor:pointer;">⇄</button>
        <div class="hr-srs-status-chip" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;min-height:32px;border-radius:999px;background:var(--emerald-soft);border:1px solid var(--line);font-family:var(--font-m,monospace);font-size:0.74rem;font-weight:700;color:var(--emerald);white-space:nowrap;flex-shrink:0;">
          ${opts.knownCount} / ${opts.totalCount} · ${opts.pct}%
        </div>
      </div>
    </div>
  `;
}

function buildTechCardsHeaderAndDrawerHTML(ti, allCards, weakCards, knownCount, pct, filter, isLight) {
  const hidePath = !!ti.hidePathKnown;
  const filtersOpen = !!ti._filtersOpen;
  const hasActiveFilter = filter !== 'all' || hidePath;
  const progressWidth = Math.max(8, Math.min(100, pct));
  const thermo = getThermodynamicProgressStyle(pct);

  const headerBarHTML = `
    <header class="srs-unified-header-bar u-plat-10">
      <div class="u-plat-05"><span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Карточки техсобеса</span></div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">
        <div class="zen-counter-3a u-plat-06" title="Освоено: ${knownCount} из ${allCards.length} (${pct}%)">
          <span class="srs-emoji-kern srs-header-bolt-icon u-ink u-inline-row u-lh-1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg></span>
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${knownCount}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${allCards.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${filtersOpen || hasActiveFilter ? 'is-active' : ''}" data-ti-toggle-filters="true" aria-expanded="${filtersOpen ? 'true' : 'false'}" title="Фильтры этапов и перемешивание" aria-label="Фильтры этапов">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn u-plat-13" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${buildThermoProgressTrackHTML(progressWidth, thermo.bg, { thin: true })}
    </header>`;

  if (!filtersOpen) return { headerBarHTML, filterDrawerHTML: '' };

  const knownMap = ti.knownCards || {};
  const weakSegCls = [
    'ti-cards-filter-seg',
    'ti-cards-filter-seg--weak',
    filter === 'weak' ? 'active' : '',
    filter !== 'weak' && weakCards.length > 0 ? 'ti-cards-filter-seg--weak-has' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const stageRowsHTML = TECH_INTERVIEW_STAGES.map((st, idx) => {
    const stCards = getTechStageCards(st.id);
    const stDone = stCards.filter((c) => knownMap[c.id] === true).length;
    const stPct = stCards.length > 0 ? Math.round((stDone / stCards.length) * 100) : 0;
    const cleanName = String(st.shortTitle || st.title || '')
      .replace(/^\d+\.\s*/, '')
      .trim();
    return `
      <button type="button" class="ti-cards-filter-stage ${filter === st.id ? 'active' : ''}" data-ti-filter="${st.id}">
        <div class="ti-cards-filter-stage-head">
          <span class="ti-cards-filter-stage-left"><span class="ti-cards-filter-idx">${String(st.stepNum || idx + 1).padStart(2, '0')}</span><span class="ti-cards-filter-stage-name">${escapeHtmlStr(cleanName)}</span></span>
          <span class="ti-cards-filter-stat">${stDone}/${stCards.length}</span>
        </div>
        <div class="ti-cards-filter-track"><div class="ti-cards-filter-fill" style="width:${stPct}%;"></div></div>
      </button>`;
  }).join('');

  const filterDrawerHTML = `
    <div class="ti-cards-filter-drawer">
      <div class="ti-cards-filter-quick">
        <button type="button" class="ti-cards-filter-seg ${filter === 'all' ? 'active' : ''}" data-ti-filter="all"><span>Все этапы</span><span class="ti-cards-filter-seg-cnt">${allCards.length}</span></button>
        <button type="button" class="${weakSegCls}" data-ti-filter="weak"><span>Повторить</span><span class="ti-cards-filter-seg-cnt">${weakCards.length}</span></button>
      </div>
      <div class="ti-cards-filter-list">${stageRowsHTML}</div>
      <div class="ti-cards-filter-foot">
        <button type="button" class="ti-cards-switch-btn ${hidePath ? 'active' : ''}" data-ti-toggle-hide-path="true" aria-pressed="${hidePath ? 'true' : 'false'}">
          <span class="ti-cards-switch-track"><span class="ti-cards-switch-thumb"></span></span><span>Скрыть изученные</span>
        </button>
        <button type="button" class="ti-cards-shuffle-btn" data-ti-shuffle-cards="true" title="Перемешать карточки">⇄ Перемешать</button>
      </div>
    </div>`;
  return { headerBarHTML, filterDrawerHTML };
}

function renderTechCardsEmptyOrFinished(
  headerBarHTML,
  filterDrawerHTML,
  filter,
  allCards,
  weakCards,
  filteredCards,
  knownCount,
  isLight,
  sprintFinished
) {
  if (filter === 'weak' && weakCards.length === 0) {
    return `<div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}<div class="card srs-empty-glow-card u-zen-empty"><h3 style="margin:0 0 8px 0;font-size:1.24rem;font-weight:800;color:var(--emerald);">Карточек на повторение нет</h3><p class="u-zen-sub-soft">Все отмеченные карточки усвоены. Откройте полный пул из ${allCards.length} вопросов или вернитесь к этапам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-16" data-ti-filter="all">Показать все карточки (${allCards.length})</button></div></div>`;
  }
  if (filteredCards.length === 0) {
    return `<div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="u-zen-title-sm">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы потренировать устную подачу даже по знакомым темам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-16" data-ti-toggle-hide-path="true">Показать все карточки</button></div></div>`;
  }
  if (!sprintFinished) return null;
  const currentStage = TECH_INTERVIEW_STAGES.find((st) => st.id === filter) || null;
  const nextStage = currentStage ? TECH_INTERVIEW_STAGES.find((st) => st.stepNum === currentStage.stepNum + 1) : null;
  return `
    <div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty">
        <div class="c-zen-pill-tag c-zen-pill-tag--wrap">
          ${currentStage ? `Этап «${escapeHtmlStr(currentStage.title)}» проработан` : 'Спринт техсобеса завершён'}
        </div>
        <h2 class="u-zen-title-md">${currentStage ? `Все ${filteredCards.length} карточек этапа пройдены` : 'Колода техсобеса отработана'}</h2>
        <p class="u-zen-sub-muted-tall">Освоено: <b class="u-emerald">${knownCount} из ${allCards.length}</b> карточек. Вы можете перейти к следующему этапу или повторить колоду.</p>
        <div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;width:100%;max-width:360px;margin:0 auto;box-sizing:border-box;">
          ${nextStage ? `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-17" data-ti-filter="${nextStage.id}">К этапу ${nextStage.stepNum}: ${escapeHtmlStr(nextStage.title)}</button>` : `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-17" data-ti-subview="path">Вернуться к этапам</button>`}
          <button type="button" class="btn btn-ghost srs-notes-btn" data-ti-restart-cards="true" style="padding:10px 18px;border-radius:10px;font-size:0.84rem;font-weight:600;">Повторить колоду ещё раз ↺</button>
        </div>
      </div>
    </div>`;
}

export function renderTechInterviewCardsHTML() {
  const ti = techInterviewState || loadTechInterviewState();
  const filter = ti.selectedStageId || 'all';
  const allCards = TECH_INTERVIEW_CARDS;
  const knownMap = ti.knownCards || {};
  const weakCards = allCards.filter((c) => knownMap[c.id] === false);
  const filteredCards = getTechInterviewPoolCards(false);
  const isLight = isLightThemeActive();
  const knownCount = allCards.filter((c) => knownMap[c.id] === true).length;
  const pct = allCards.length > 0 ? Math.round((knownCount / allCards.length) * 100) : 0;

  const { headerBarHTML, filterDrawerHTML } = buildTechCardsHeaderAndDrawerHTML(
    ti,
    allCards,
    weakCards,
    knownCount,
    pct,
    filter,
    isLight
  );
  const earlyHtml = renderTechCardsEmptyOrFinished(
    headerBarHTML,
    filterDrawerHTML,
    filter,
    allCards,
    weakCards,
    filteredCards,
    knownCount,
    isLight,
    !!ti.sprintFinished
  );
  if (earlyHtml) return earlyHtml;

  let curIdx = ti.cardIndex || 0;
  if (curIdx >= filteredCards.length) curIdx = 0;
  ti.cardIndex = curIdx;
  const card = filteredCards[curIdx] || allCards[0];
  const isFlipped = !!ti.cardFlipped;
  const totalInFilter = filteredCards.length;

  const beadsBarHTML = buildMockBeadsBarHTML(
    filteredCards.map((cItem, i) => ({
      isDone: knownMap[cItem.id] === true,
      attrs: `data-ti-goto-card="${i}"`,
      title: `Карточка ${i + 1} из ${totalInFilter}: ${String(cItem.q || '')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/`/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 45)}...`,
    })),
    curIdx,
    15
  );

  const checkIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const flipIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';
  const formattedQ = formatTechCardRichHTML(card.q);
  const formattedAnswer = formatTechCardRichHTML(card.answer);
  const formattedTrap = formatTechCardRichHTML(card.trap);

  return `
    <div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}${beadsBarHTML}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-3d">
          <div class="fc-card demo-card ti-card-rich ${isFlipped ? 'is-flipped fc-card--flipped' : ''} u-w100-700" id="ti-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-ti-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8"><div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-vopros-chip">Вопрос</span></div></div>
              <div class="fc-card-body fc-q">${formattedQ}</div>
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span></div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-ti-flip="true">${flipIconSvg}<span>К вопросу</span> <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body">
                <div class="fc-q-sub">${formattedQ}</div><div class="fc-divider"></div><div class="fc-a-mastery">${formattedAnswer}</div>
                ${card.trap ? `<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${formattedTrap}</div></div>` : ''}
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="ti-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-ti-rate="repeat" data-card-id="${card.id}"><span class="srs-btn-title">Повторить</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-ti-rate="know" data-card-id="${card.id}"><span class="srs-btn-title">Знаю</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
      </div>
    </div>`;
}

export function formatTiTimerClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

export function buildTiBudgetNudgeHTML(taskId, budgetSec, hasHints, hasCheat) {
  const mins = Math.round((Number(budgetSec) || 900) / 60);
  return (
    `<div class="ti-ide-budget-nudge" data-ti-budget-nudge="${taskId}">` +
    `<span>Бюджет времени (${mins} мин) вышел — самое время взять подсказку Сократа или заглянуть в абзац конспекта.</span>` +
    `<div class="ti-ide-budget-nudge__actions">` +
    (hasHints
      ? `<button type="button" class="ti-ide-budget-nudge__btn" data-ti-nudge-hint="1">Подсказка</button>`
      : '') +
    (hasCheat ? `<button type="button" class="ti-ide-budget-nudge__btn" data-ti-nudge-note="1">Абзац</button>` : '') +
    `<button type="button" class="ti-ide-budget-nudge__close" data-ti-nudge-dismiss="${taskId}" title="Скрыть напоминание" aria-label="Скрыть напоминание">✕</button>` +
    `</div>` +
    `</div>`
  );
}

export function buildTechIdeTaskSplitHTML(opts) {
  const ti = opts.ti || techInterviewState || loadTechInterviewState();
  const task = opts.task;
  const stage = opts.stage || null;
  const isSolved = isTechIdeTaskSolved(task.id);
  const draftCode = getIdeDraft(task.id, task.initialCode || '');
  const isThisTaskRun = ti._ideRunTaskId === task.id;
  const runStatus = isThisTaskRun ? ti._ideRunStatus : null;
  const runOutput = isThisTaskRun ? ti._ideRunOutput || '' : '';
  const socraticHints = buildSocraticHintsForTask(task);
  const hintLvl = isThisTaskRun ? Math.min(ti._ideHintLevel || 0, socraticHints.length) : 0;
  const tiCheatStageId = opts.cheatStageId || (stage && stage.id) || '';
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
      : `Ориентир самостоятельного решения: ${budgetMin} мин. Клик — пауза.`;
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
    passExtraHTML: runOutput
      ? `<pre style="margin:6px 0 0;font-family:var(--font-m, monospace);font-size:0.76rem;white-space:pre-wrap;color:var(--ink-soft);">${escapeHtmlStr(runOutput)}</pre>`
      : '',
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
  const ti = techInterviewState || loadTechInterviewState();
  const isLight = isLightThemeActive();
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
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;height:28px;min-height:28px;gap:8px;margin-bottom:24px;padding:0;background:transparent;border:none;box-shadow:none;box-sizing:border-box;">
      <div class="u-plat-05">
        <span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Задачи техсобеса</span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">
        <div class="zen-counter-3a u-plat-06" title="Решено: ${solvedCount} из ${allMeta.length} (${pct}%)">
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${solvedCount}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${allMeta.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${filtersOpen || hasActiveFilter ? 'is-active' : ''}" data-ti-tasks-toggle-filters="true" aria-expanded="${filtersOpen ? 'true' : 'false'}" title="Фильтры и выбор задачи" aria-label="Фильтры и выбор задачи">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn u-plat-13" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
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
        <span style="font-family:var(--font-m);font-size:0.71rem;opacity:0.75;">${stDone}/${stTasks.length}</span>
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
      : `<div style="padding:14px 8px;text-align:center;font-size:0.82rem;color:var(--ink-muted);">По этому фильтру задач нет.</div>`;

  const filterDrawerHTML = filtersOpen
    ? `
    <div class="ti-cards-filter-drawer u-mb-14">
      <div class="ti-cards-filter-quick" style="grid-template-columns:repeat(3,minmax(0,1fr));">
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
        <p style="margin:0 0 18px;font-size:0.88rem;color:var(--ink-soft);">Сбросьте фильтр, чтобы открыть все ${allMeta.length} задач техсобеса.</p>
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
        <p style="margin:0 0 18px;font-size:0.86rem;color:var(--ink-soft);">Если загрузка задержалась, нажмите «Повторить».</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-ide-retry="1">Повторить загрузку</button>
      </div>
    `;
  } else {
    const posInPool = Math.max(
      0,
      pool.findIndex((x) => x.taskId === activeMeta.taskId)
    );
    const hasNext = pool.length > 1;
    bodyHTML = buildTechIdeTaskSplitHTML({
      ti,
      task: activeMeta.task,
      stage: activeMeta.stage,
      cheatStageId: activeMeta.stageId,
      cheatIdx: activeMeta.theoryIdx,
      stageBadgeText: `Этап ${activeMeta.stageNum} · ${activeMeta.stageShort} · ${posInPool + 1} / ${Math.max(1, pool.length)}`,
      nextBtnAttr: 'data-ti-tasks-next="true"',
      nextBtnLabel: hasNext ? 'Следующая задача' : 'К этапам',
    });
  }

  return `
    <div class="cards-hub-container cards-hub-theory ti-ide-lesson-wide" style="max-width:1140px;margin:0 auto;width:100%;padding:0;box-sizing:border-box;">
      ${headerBarHTML}
      ${filterDrawerHTML}
      ${bodyHTML}
    </div>
  `;
}

export function renderTechInterviewRoomHTML() {
  const ti = techInterviewState || loadTechInterviewState();
  const subView =
    ti.subView === 'lesson' || ti.subView === 'cards' || ti.subView === 'tasks' || ti.subView === 'srs'
      ? ti.subView
      : 'path';

  if (subView === 'lesson') {
    return `<div class="ti-room-shell">${renderTechInterviewLessonHTML()}</div>`;
  }

  if (subView === 'cards') {
    return `<div class="ti-room-shell">${renderTechInterviewCardsHTML()}</div>`;
  }

  if (subView === 'tasks') {
    return `<div class="ti-room-shell">${renderTechInterviewTasksHTML()}</div>`;
  }

  if (subView === 'srs') {
    return `<div class="ti-room-shell">${renderTechInterviewSrsHTML()}</div>`;
  }

  return `<div class="ti-room-shell">${renderTechInterviewPathHTML()}</div>`;
}

export function buildMockBeadsBarHTML(items, curIdx, maxWindow = 15, necklaceId = '') {
  const list = Array.isArray(items) ? items : [];
  let startIdx = 0;
  let endIdx = list.length;
  const isWindowed = maxWindow > 0 && list.length > maxWindow;
  if (isWindowed) {
    const half = Math.floor(maxWindow / 2);
    startIdx = Math.max(0, Math.min(list.length - maxWindow, curIdx - half));
    endIdx = Math.min(list.length, startIdx + maxWindow);
  }
  const beadsHTML = [];
  for (let idx = startIdx; idx < endIdx; idx++) {
    const it = list[idx];
    const isAct = typeof it.isActive === 'boolean' ? it.isActive : idx === curIdx;
    let cls = 'dot-jewel' + (it.extraCls ? ' ' + it.extraCls : '');
    if (it.isDone) cls += ' done bead-done rating-easy';
    else cls += ' future bead-future';
    if (isAct) cls += ' active bead-active-leading';
    if (isWindowed && !isAct && ((idx === startIdx && startIdx > 0) || (idx === endIdx - 1 && endIdx < list.length))) {
      cls += ' dot-jewel--edge';
    }
    beadsHTML.push(
      `<span class="${cls}" ${it.attrs || ''} role="button" tabindex="0" title="${escapeHtmlStr(it.title || 'Шаг ' + (idx + 1))}"></span>`
    );
  }
  const idAttr = necklaceId ? ` id="${escapeHtmlStr(necklaceId)}"` : '';
  return `
    <div class="srs-deck-beads-bar srs-beads-pure-floating" style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0 auto 14px;padding:0;background:transparent;border:none;box-shadow:none;width:100%;">
      <div${idAttr} class="srs-beads-necklace fc-beads-necklace u-stage-dots">
        ${beadsHTML.join('')}
      </div>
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
      const rows = ev.checks.map((c) => `<div style="margin:4px 0;">${c.ok ? '✓' : '✗'} ${c.label}</div>`).join('');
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
          <div style="font-size:0.86rem;line-height:1.55;color:var(--ink);">${escapeHtmlStr(ev.feedback || '')}</div>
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
            <span style="font-family:var(--font-m);color:var(--emerald);">${STAR_SCENARIOS.length}</span>
          </div>
          ${scenRailHTML}

          <div class="mock-glass-box" style="margin-top:12px;padding:11px 12px;">
            <div style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);margin-bottom:6px;">🎤 Таймер устного питча (2 мин)</div>
            <div class="u-row-between u-gap-8">
              <strong id="star-pitch-display" class="pitch-timer-display" style="font-family:var(--font-m);font-size:1.15rem;color:var(--emerald);">${formatPomo(mockInterviewState.pitchSecondsLeft || 120)}</strong>
              <div class="u-flex u-gap-5">
                <button type="button" class="btn btn-ghost" style="padding:4px 9px;font-size:0.75rem;border:1px solid var(--line);border-radius:8px;" data-star-pitch-toggle>${mockInterviewState.pitchRunning ? '⏸' : '▶ 02:00'}</button>
                <button type="button" class="btn btn-ghost" style="padding:4px 8px;font-size:0.75rem;border:1px solid var(--line);border-radius:8px;" data-star-pitch-reset>↺</button>
              </div>
            </div>
          </div>
        </aside>

        <div class="mock-split-main">
          <div class="u-mb-14">
            <div style="font-family:var(--font-m);font-size:0.73rem;font-weight:700;color:var(--emerald);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">Методика STAR · Situation · Task · Action · Result</div>
            <h3 class="u-zen-title-sm">${escapeHtmlStr(curScen.title)}</h3>
            <div class="mock-glass-box" style="font-size:0.86rem;color:var(--ink);">
              <b>Вопрос интервьюера:</b> ${escapeHtmlStr(curScen.prompt)}
            </div>
          </div>

          <div class="star-matrix-grid">
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>S — Situation (Контекст, стек)</span><span>${String(mockInterviewState.starS || '').trim().length >= 25 ? '✓' : '≥25 симв.'}</span></label>
              <textarea id="star-s-input" class="code-editor u-textarea-sm" placeholder="Например: В сервисе заказов на FastAPI + PostgreSQL при нагрузке 300 RPS...">${escapeHtmlStr(mockInterviewState.starS)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>T — Task (Инженерная цель)</span><span>${String(mockInterviewState.starT || '').trim().length >= 20 ? '✓' : '≥20 симв.'}</span></label>
              <textarea id="star-t-input" class="code-editor u-textarea-sm" placeholder="Например: Нужно было снизить p95 латентность ниже 150 мс...">${escapeHtmlStr(mockInterviewState.starT)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>A — Action (Личный вклад: «Я…»)</span><span>${String(mockInterviewState.starA || '').trim().length >= 35 ? '✓' : 'глагол «Я»'}</span></label>
              <textarea id="star-a-input" class="code-editor" style="min-height:84px;border-radius:12px;padding:10px 12px;" placeholder="Например: Я снял план через EXPLAIN ANALYZE, добавил индекс и selectinload...">${escapeHtmlStr(mockInterviewState.starA)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>R — Result (Метрики: мс, %, RPS)</span><span>${/(\d+|%|мс|ms|сек|раз|x)/i.test(String(mockInterviewState.starR || '')) ? '✓' : 'числа/%'}</span></label>
              <textarea id="star-r-input" class="code-editor u-textarea-sm" placeholder="Например: Время ответа упало с 4000 мс до 45 мс, нагрузка на БД −65%...">${escapeHtmlStr(mockInterviewState.starR)}</textarea>
            </div>
          </div>

          <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-primary dominant-btn" data-star-evaluate style="padding:10px 22px;font-weight:700;border-radius:12px;">✓ Проверить ответ по чек-листу STAR</button>
            <button type="button" class="btn btn-ghost" data-star-fill-demo style="border:1px solid var(--line);padding:10px 16px;border-radius:12px;">Заполнить эталонный пример</button>
          </div>

          ${evalBlock}
        </div>
      </div>
    </div>
  `;
}

export function buildHrOfferTaxBreakdownHTML(salary) {
  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
  const sal = Number(salary) || ui.defaultOfferSalary || 85000;
  const grossSalary = Math.round(sal / 0.87);
  const tkGrossTotal = Math.round(grossSalary * 1.3);
  if (ui.offerTaxMode === 'ip_npd') {
    const npdGross = Math.round(sal / 0.94);
    return `
      <div class="u-section-eyebrow">
        📊 Налоговые режимы для ${sal.toLocaleString('ru-RU')} ₽ на руки:
      </div>
      <div class="u-plat-14">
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
  return `
    <div class="u-section-eyebrow">
      📊 Пересчёт вилки для ${sal.toLocaleString('ru-RU')} ₽ на руки:
    </div>
    <div class="u-plat-14">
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

  const eventsListHTML = events
    .map((ev) => {
      const diffMs = ev.date - Date.now();
      const diffHours = Math.max(0, Math.round(diffMs / (3600 * 1000)));
      const dateStr = new Date(ev.date).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });

      return `
      <div class="c-event-row${ev.active && !ev.completed ? ' c-event-row--active' : ''}">
        <div>
          <div class="u-row u-gap-8">
            <span style="font-size:0.95rem;font-weight:700;color:var(--text);">${escapeHtmlStr(ev.title)}</span>
            <span class="c-event-type${ev.type === 'hr' ? ' c-event-type--hr' : ''}">
              ${ev.type === 'hr' ? 'HR-скрининг' : 'Тех-интервью'}
            </span>
            ${ev.active && !ev.completed ? '<span style="color:#f59e0b;font-size:0.75rem;font-weight:700;">[АКТИВНО]</span>' : ''}
            ${ev.completed ? '<span style="color:var(--emerald);font-size:0.75rem;font-weight:700;">[ПРОЙДЕНО ✓]</span>' : ''}
          </div>
          <div style="font-size:0.82rem;color:var(--text-sub);margin-top:4px;">
            Компания: <b>${escapeHtmlStr(ev.company)}</b> · Дата: <b>${dateStr}</b> (~${diffHours} ч.)
          </div>
        </div>

        <div style="display:flex;gap:6px;">
          ${!ev.active && !ev.completed ? `<button class="btn btn-ghost" data-set-active-event="${ev.id}" style="padding:4px 10px;font-size:0.76rem;border:1px solid rgba(245,158,11,0.40);color:#f59e0b;">Сделать активным</button>` : ''}
          ${!ev.completed ? `<button class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--md" data-complete-event="${ev.id}">✓ Пройдено</button>` : ''}
          <button class="btn btn-ghost" data-delete-event="${ev.id}" style="padding:4px 8px;font-size:0.76rem;color:#f43f5e;" title="Удалить">✕</button>
        </div>
      </div>
    `;
    })
    .join('');

  return `
    <div class="modal-card" style="max-width:580px;width:92%;background:var(--card-bg);border:1.5px solid rgba(245,158,11,0.40);border-radius:var(--r-lg);padding:24px;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.10);padding-bottom:12px;">
        <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:var(--text);">📅 Управление собеседованиями</h3>
        <button class="btn btn-ghost" data-close-events-modal style="padding:4px 10px;font-size:1.1rem;">✕</button>
      </div>

      <div style="margin-bottom:20px;">
        <div style="font-size:0.8rem;font-weight:700;color:var(--text-sub);text-transform:uppercase;margin-bottom:8px;">Запланированные события:</div>
        ${eventsListHTML}
      </div>

      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:var(--r-md);padding:16px;">
        <div style="font-size:0.82rem;font-weight:700;color:#f59e0b;text-transform:uppercase;margin-bottom:10px;">+ Добавить новое собеседование</div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
          <div>
            <label class="u-label-sub">Тип события:</label>
            <select class="u-plat-03" id="new-ev-type">
              <option value="hr">HR-скрининг (Первичное)</option>
              <option value="tech">Технический скрининг (Эшелон 1)</option>
            </select>
          </div>
          <div>
            <label class="u-label-sub">Компания:</label>
            <input class="u-plat-03" type="text" id="new-ev-company" placeholder="Например: Яндекс, Ozon...">
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          <div>
            <label class="u-label-sub">Название:</label>
            <input class="u-plat-03" type="text" id="new-ev-title" value="HR-скрининг">
          </div>
          <div>
            <label class="u-label-sub">Дедлайн:</label>
            <select class="u-plat-03" id="new-ev-time-preset">
              <option value="48">Послезавтра (+48 часов)</option>
              <option value="24">Завтра (+24 часа)</option>
              <option value="72">Через 3 дня (+72 часа)</option>
              <option value="168">Через неделю (+7 дней)</option>
            </select>
          </div>
        </div>

        <button class="btn btn-primary" data-add-event style="width:100%;padding:10px;font-weight:700;">Сохранить событие</button>
      </div>
    </div>
  `;
}
