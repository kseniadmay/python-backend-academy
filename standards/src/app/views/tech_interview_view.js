import { TECH_INTERVIEW_STAGES, TECH_STAGE_LESSON_PLAN } from '../../data/tech_interview_data.js';
import { ROUTE_ICONS, TI_TURBO_SRS_MS } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { techInterviewState } from '../core/store.js';
import {
  collectTechTurboSrsDue,
  getTechLessonSteps,
  hasTechTheoryErrorTrigger,
  isTechTurboSrsLocked,
  loadTechInterviewState,
  resolveTiTurboItemType,
} from '../domain/tech_interview_srs.js';
import { pluralizeRu } from '../domain/tracks.js';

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

export {
  buildInterviewCardsTopBarHTML,
  renderTechInterviewCardsHTML,
  renderTechInterviewLessonHTML,
} from './tech_interview_lesson_view.js';
export {
  buildMockEventEditorHTML,
  buildMockProPathHTML,
  buildMockSlimHeaderHTML,
  buildRouteChaptersHTML,
  buildRouteEventLinkHTML,
  buildRouteStepIconHTML,
  buildRouteSubtreeHTML,
  buildRouteUnitMetaText,
  buildSpectralProgressBarHTML,
  formatDatetimeLocal,
  renderScreeningBannerHTML,
  renderScreeningModeSwitcherHTML,
  renderTechInterviewPathHTML,
  splitTechStageHeading,
} from './tech_interview_path_view.js';
export {
  buildHrOfferTaxBreakdownHTML,
  buildMockBeadsBarHTML,
  buildTechIdeTaskSplitHTML,
  buildTiBudgetNudgeHTML,
  formatTiTimerClock,
  renderEventsModalHTML,
  renderTechInterviewRoomHTML,
  renderTechInterviewTasksHTML,
  renderUnifiedStarSplitHTML,
} from './tech_interview_tasks_view.js';
