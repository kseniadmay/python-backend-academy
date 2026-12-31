import { TECH_INTERVIEW_STAGES, TECH_STAGE_TASK_IDS } from '../../data/chunks_bridge.js';
import { ICONS, ROUTE_ICONS } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, techInterviewState } from '../core/store.js';
import {
  formatDatetimeLocal,
  getTechLessonSteps,
  getTechStageCards,
  isTechIdeTaskSolved,
} from '../domain/tech_interview_helpers.js';
import { getActiveScheduledEvent, getHrOverallSprintStats } from '../domain/tech_interview_lessons.js';
import { loadTechInterviewState } from '../domain/tech_interview_srs.js';
import { getTechInterviewStats } from '../domain/tech_interview_sync.js';
import { pluralizeRu } from '../domain/tracks_utils.js';
import { getThermodynamicProgressStyle } from '../ui/beads_and_srs_ui.js';
import { uiProgressFill } from '../ui/primitives.js';
import { buildTechInterviewBentoHubHTML } from './tech_interview_view.js';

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
      <div class="swr-content tpv-raised">
        <div class="swr-badge">
          <span class="swr-pulse-dot"></span>
          <span>${escapeHtmlStr(badgeTitle)} · ДО ИНТЕРВЬЮ: ${timeLabel}</span>
        </div>
        <h2 class="swr-title tpv-hero-title">${escapeHtmlStr(ev.title)} (${escapeHtmlStr(ev.company)})</h2>
        <p class="swr-desc tpv-soft-desc">${escapeHtmlStr(bannerDesc)}</p>
      </div>
      <div class="swr-actions tpv-raised-row">
        <button class="btn btn-primary dominant-btn tpv-cta-bold" data-open-hr-sprint="true">${escapeHtmlStr(bannerCta)}</button>
      </div>
    </div>
  `;
}

/**
 * @param {number} index1Based
 * @param {any} [opts]
 */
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

/** @param {any[]} subitems */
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

/**
 * @param {number} pct
 * @param {string} [ariaLabel]
 */
export function buildSpectralProgressBarHTML(pct, ariaLabel) {
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
  const label = escapeHtmlStr(ariaLabel || 'Прогресс маршрута');
  return `
    <div class="ti-spectral-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${safePct}" title="${label}: ${safePct}%">
      ${safePct > 0 ? `${uiProgressFill('ti-spectral-glow', safePct)}` : ''}
      ${uiProgressFill('ti-spectral-fill', safePct)}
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
    /** @param {number} n */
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

/**
 * @param {number} overallPct
 * @param {string} [metaStat]
 * @param {boolean} [isCanvasRoute]
 */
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
      const cardsWord = pluralizeRu(totalCardsNum, 'карточка', 'карточки', 'карточек');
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
            <span class="hide-on-mobile tpv-dimmed">✎</span>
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
    <div class="mock-glass-box tpv-fade-block">
      <div class="u-row-between u-mb-12">
        <span class="tpv-group-label">Целевое событие и дедлайн</span>
        <button type="button" class="btn btn-ghost tpv-tag-xs" data-toggle-inline-event-editor="true">✕ Свернуть</button>
      </div>
      <div class="tpv-cards-grid">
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
        <div class="tpv-chips-row">
          <span class="u-fs-74 u-muted">Пресет:</span>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="24">+24ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="48">+48ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="72">+72ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="168">+7 дней</button>
        </div>
        <div class="tpv-gap-row">
          <button type="button" class="btn btn-ghost tpv-cta-sm" data-toggle-inline-event-editor="true">Отмена</button>
          <button type="button" class="btn btn-primary dominant-btn tpv-cta-wide" data-save-inline-event="true">Сохранить</button>
        </div>
      </div>
    </div>
  `;
}

export function renderScreeningModeSwitcherHTML() {
  return '';
}

/**
 * @param {number} notesCount
 * @param {number} cardsCount
 * @param {number} tasksCount
 */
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

/** @param {any[]} chapters */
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
        .map((/** @type {any} */ row, /** @type {number} */ rIdx) => {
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
      const edgeBarHTML = `<div class="route-stage-card__edge-bar" aria-hidden="true">${chPctNum > 0 ? `${uiProgressFill('route-stage-card__edge-fill', chPctNum)}` : ''}</div>`;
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

/** @param {any} cfg */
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

/** @param {any} st */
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

/**
 * @param {any} st
 * @param {number} idx
 * @param {number} activeStageIdx
 * @param {any} ti
 * @param {Record<string, any>} knownMap
 * @param {Record<string, any>} readNotesMap
 * @param {Record<string, any>} completedMap
 */
function buildTechPathStageChapter(st, idx, activeStageIdx, ti, knownMap, readNotesMap, completedMap) {
  const stCards = getTechStageCards(st.id);
  const stCardsDone = stCards.filter((c) => knownMap[c.id] === true).length;
  const isNoteDone = !!readNotesMap[st.id];
  const steps = getTechLessonSteps(st);
  const stageTasks = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
  const ideTotal = stageTasks.length;
  const ideDone = stageTasks.filter((/** @type {any} */ tid) => isTechIdeTaskSolved(tid)).length;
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

  /** @type {Array<{ theoryIdx: number, title: string, theoryStepIdx: number, cardSteps: Array<{ step: any, sIdx: number }>, taskSteps: Array<{ step: any, sIdx: number }> }>} */
  const topicGroups = [];
  /** @type {{ theoryIdx: number, title: string, theoryStepIdx: number, cardSteps: Array<{ step: any, sIdx: number }>, taskSteps: Array<{ step: any, sIdx: number }> } | null} */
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
    const stTasksDone = stTasks.length === 0 || stTasks.every((/** @type {any} */ tid) => isTechIdeTaskSolved(tid));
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
