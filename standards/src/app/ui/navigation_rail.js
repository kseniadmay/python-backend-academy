import { escapeHtmlStr } from '../core/html.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey, getEffectiveDate } from '../core/time_and_streak.js';
import {
  getDefaultActiveEchelonId,
  getEchelonMeta,
  getEchelonUnitsAndChapters,
  isUnitCompleted,
  resolveEchelonId,
} from '../domain/echelons.js';
import { ALL_UNITS_COMBINED, getSkillMP } from '../domain/tracks.js';
import { cleanUnitTitle } from '../domain/tracks_utils.js';

/**
 * @param {number | null | undefined} activeChapterNum
 * @param {string | number | null | undefined=} selectedEchelonOverride
 */
function resolveRightRailContext(activeChapterNum, selectedEchelonOverride) {
  const curEchNum =
    selectedEchelonOverride !== undefined
      ? selectedEchelonOverride
      : (state && state.selectedEchelon) || getDefaultActiveEchelonId();
  const curEchId = curEchNum === 'all' ? 'all' : resolveEchelonId(curEchNum);
  const { units: echUnits, chapters: echChapters } = getEchelonUnitsAndChapters(curEchId, ALL_UNITS_COMBINED);
  const curTierNum = curEchId === 'all' ? getDefaultActiveEchelonId() : curEchId;
  if (!echUnits || echUnits.length === 0) {
    return { empty: true, curTierNum };
  }
  const curChap = (echChapters && echChapters.find((c) => (c.chapterNum || c.num) === activeChapterNum)) ||
    (echChapters && echChapters[0]) || { num: 1, chapterNum: 1, title: 'Python Core', units: echUnits };
  const chapUnits = (curChap && curChap.units) || echUnits || [];

  /** @type {import('../types.d.ts').UnitObj | null} */
  let activeUnit = null;
  if (state && state.railFocusedUnitId) {
    activeUnit =
      chapUnits.find((u) => u.id === state.railFocusedUnitId) ||
      echUnits.find((u) => u.id === state.railFocusedUnitId) ||
      null;
  }
  if (!activeUnit) activeUnit = chapUnits.find((u) => !isUnitCompleted(u)) || chapUnits[0] || null;
  let activeIdx = activeUnit ? chapUnits.indexOf(activeUnit) : 0;
  if (activeIdx < 0) activeIdx = 0;

  const isCompleted = activeUnit ? isUnitCompleted(activeUnit) : false;
  const rawUnitTitle = activeUnit ? cleanUnitTitle(activeUnit.id, activeUnit.title) : 'Базовый синтаксис';
  const actSk =
    activeUnit && activeUnit.skills && activeUnit.skills.length
      ? activeUnit.skills.find((sk) => getSkillMP(sk.id) < 80) || activeUnit.skills[0]
      : null;
  const activeFocusHeadline = (actSk ? actSk.title : rawUnitTitle).replace(/\s*\([^)]*\)\s*$/, '').trim();
  const activeInsight =
    actSk && actSk.practiceDesc
      ? actSk.practiceDesc
      : activeUnit && activeUnit.desc
        ? activeUnit.desc
        : 'Интерактивная практика и ключевые вопросы скрининга';

  /** @type {string[]} */
  const conceptTags = [];
  if (actSk && actSk.title) {
    const parenMatch = actSk.title.match(/\(([^)]+)\)/);
    if (parenMatch) {
      parenMatch[1].split(',').forEach((item) => {
        const cleanT = item.trim().replace(/^#+/, '');
        if (cleanT && cleanT.length < 16 && !conceptTags.includes(cleanT)) conceptTags.push(cleanT);
      });
    }
  }
  if (conceptTags.length < 3 && activeUnit && activeUnit.skills) {
    activeUnit.skills.forEach((s) => {
      const w0 = s.title.split(' ')[0].replace(/[^a-zA-Z0-9_\u0400-\u04FF]/g, '');
      if (w0 && w0.length > 2 && !conceptTags.includes(w0) && conceptTags.length < 4) conceptTags.push(w0);
    });
  }
  if (!conceptTags.length) conceptTags.push('list', 'tuple', 'slice [::-1]');

  const completedInChap = chapUnits.filter(isUnitCompleted).length;
  const totalInChap = chapUnits.length;
  return {
    empty: false,
    echUnits,
    curChap,
    chapUnits,
    activeUnit,
    activeIdx,
    isCompleted,
    examUnlocked: totalInChap > 0 && chapUnits.every(isUnitCompleted),
    completedInChap,
    totalInChap,
    remainingInChap: totalInChap - completedInChap,
    chNum: curChap.chapterNum || curChap.num || 1,
    activeFocusHeadline,
    activeInsight,
    conceptTags,
  };
}

/** @param {any} ctx */
function renderRightRailZenBar(ctx) {
  return `
    <aside class="focus-right-rail focus-right-rail--zen path-right-rail path-right-rail--zen" aria-label="Панель фокуса (свёрнута)">
      <div class="focus-rail-zen-bar">
        <button type="button" class="focus-rail-zen-action" data-toggle-zen-rail="1" title="Развернуть радар подготовки" aria-label="Развернуть радар">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="4"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="14 9 17 12 14 15"/>
          </svg>
        </button>
        <button type="button" class="focus-rail-zen-play" data-rail-start-active="${escapeHtmlStr(ctx.activeUnit ? ctx.activeUnit.id : '')}" title="${ctx.isCompleted ? 'Повторить' : 'Начать'}: ${escapeHtmlStr(ctx.activeFocusHeadline)}" aria-label="${ctx.isCompleted ? 'Повторить' : 'Начать'} шаг">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="6 4 18 12 6 20 6 4"/></svg>
        </button>
        <div class="focus-rail-zen-divider"></div>
        <div class="focus-rail-zen-metric" title="Пройдено в главе: ${ctx.completedInChap}/${ctx.totalInChap}">
          <span class="focus-rail-zen-metric-label">Гл. ${ctx.chNum}</span>
          <span class="focus-rail-zen-metric-val">${ctx.completedInChap}/${ctx.totalInChap}</span>
        </div>
      </div>
    </aside>`;
}

/** @param {any} ctx */
function renderRightRailFocusMonolith(ctx) {
  const unitIdAttr = escapeHtmlStr(ctx.activeUnit ? ctx.activeUnit.id : '');
  const ctaBtnText = ctx.isCompleted ? 'ПОВТОРИТЬ' : 'НАЧАТЬ УРОК';
  const ctaIcon = ctx.isCompleted
    ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`
    : `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;
  return `
    <div class="focus-rail-focus-monolith" data-rail-focus-card="${unitIdAttr}">
      <div class="focus-rail-eyebrow">
        <span class="focus-rail-pulse-dot${ctx.isCompleted ? ' c-rail-pulse-dot--done' : ''}"></span>
        <span>${ctx.isCompleted ? 'Пройден' : 'В фокусе'} · Урок ${ctx.activeIdx + 1} из ${ctx.totalInChap}</span>
      </div>
      <div class="focus-rail-focus-title">${escapeHtmlStr(ctx.activeFocusHeadline)}</div>
      <p class="focus-rail-focus-insight">${escapeHtmlStr(ctx.activeInsight)}</p>
      <div class="focus-rail-pipeline">
        <div class="focus-rail-pipe-step" data-rail-goto-tab="theory" data-rail-unit-id="${unitIdAttr}" title="Открыть атомарную теорию кванта (~45 сек)">
          <span class="focus-rail-pipe-icon"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></span>
          <span class="focus-rail-pipe-name">Суть</span><span class="focus-rail-pipe-sub">~45 сек</span>
        </div>
        <div class="focus-rail-pipe-step" data-rail-goto-tab="cards" data-rail-unit-id="${unitIdAttr}" title="Перейти к 5 карточкам интервального повторения">
          <span class="focus-rail-pipe-icon"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 3H4a2 2 0 0 0-2 2v10"/></svg></span>
          <span class="focus-rail-pipe-name">Карточки</span><span class="focus-rail-pipe-sub">5 понятий</span>
        </div>
        <div class="focus-rail-pipe-step" data-rail-goto-tab="practice" data-rail-unit-id="${unitIdAttr}" title="Открыть интерактивную практику и Zen IDE">
          <span class="focus-rail-pipe-icon"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></span>
          <span class="focus-rail-pipe-name">Zen IDE</span><span class="focus-rail-pipe-sub">Практика</span>
        </div>
      </div>
      <button type="button" class="focus-rail-cta-btn" data-rail-start-active="${unitIdAttr}" title="${ctaBtnText}: ${escapeHtmlStr(ctx.activeFocusHeadline)}">
        <span>${ctaBtnText}</span>${ctaIcon}
      </button>
    </div>`;
}

/** @param {any} ctx */
function renderRightRailHorizonSection(ctx) {
  let examBadgeText = 'Финал главы 🏆';
  if (ctx.examUnlocked) examBadgeText = 'Сдать зачёт 🔥';
  else if (ctx.remainingInChap > 1) examBadgeText = `через ${ctx.remainingInChap} уроков`;
  else if (ctx.remainingInChap === 1) examBadgeText = 'следующий шаг 🔥';

  const segmentItems = [];
  for (let i = 0; i < ctx.totalInChap; i++) {
    const uAtI = ctx.chapUnits[i];
    const uDone = uAtI && isUnitCompleted(uAtI);
    let cls = 'focus-rail-segment';
    if (uDone) cls += ' is-completed';
    else if (i === ctx.activeIdx) cls += ' is-active';
    const uTitle = uAtI ? cleanUnitTitle(uAtI.id, uAtI.title) : `Урок ${i + 1}`;
    segmentItems.push(
      `<button type="button" class="${cls}" data-rail-select-unit="${escapeHtmlStr(uAtI ? uAtI.id : '')}" title="Урок ${i + 1}: ${escapeHtmlStr(uTitle)}" aria-label="Урок ${i + 1}: ${escapeHtmlStr(uTitle)}"></button>`
    );
  }

  return `
    <div class="focus-rail-hud-section">
      <div class="focus-rail-horizon-head">
        <span class="focus-rail-horizon-title">Прогресс главы</span>
        <span class="focus-rail-horizon-counter">${ctx.completedInChap} из ${ctx.totalInChap} уроков</span>
      </div>
      <div class="focus-rail-segments">${segmentItems.join('')}</div>
      <div class="focus-rail-stream-head"><span>Ключевые концепты скрининга</span></div>
      <div class="focus-rail-tag-cloud">
        ${ctx.conceptTags.map((/** @type {string} */ t) => `<span class="focus-rail-concept-chip" title="Концепт скрининга: ${escapeHtmlStr(t)}"><span class="focus-rail-concept-dot"></span>${escapeHtmlStr(t)}</span>`).join('')}
      </div>
      <div class="focus-rail-stream u-mt-6">
        <div class="focus-rail-stream-item is-exam ${ctx.examUnlocked ? 'focus-rail-stream-item--clickable' : ''}" data-rail-jump-exam="${ctx.chNum}" title="${ctx.examUnlocked ? 'Сдать рубежный зачёт главы' : 'Рубежный зачёт (откроется после завершения всех уроков главы)'}">
          <div class="focus-rail-stream-left">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="nrail-flame-icon" aria-hidden="true">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/>
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
            </svg>
            <span class="focus-rail-stream-label">Рубежный зачёт</span>
          </div>
          <span class="focus-rail-stream-badge ${ctx.examUnlocked ? 'focus-rail-stream-badge--amber' : 'focus-rail-stream-badge--distance'}">${examBadgeText}</span>
        </div>
      </div>
    </div>`;
}

/**
 * @param {number | null | undefined} _totalCompletedUnits
 * @param {string} streakText
 * @param {number | null | undefined} activeChapterNum
 * @param {string | number | null | undefined=} selectedEchelonOverride
 */
export function renderSprintRightRail(_totalCompletedUnits, streakText, activeChapterNum, selectedEchelonOverride) {
  ensureExtendedState();
  const ctx = resolveRightRailContext(activeChapterNum, selectedEchelonOverride);
  if (ctx.empty) {
    const devMeta = getEchelonMeta(ctx.curTierNum);
    const nextAvailMeta = getEchelonMeta(getDefaultActiveEchelonId());
    return `
      <aside class="path-right-rail" aria-label="Панель фокуса (в разработке)">
        <div class="panel nrail-card-shell">
          <div class="u-row u-gap-8 u-mb-8">
            <span class="nrail-card-emoji">${escapeHtmlStr(devMeta.icon)}</span>
            <div class="nrail-card-title">Эшелон ${escapeHtmlStr(devMeta.tier)} · ${escapeHtmlStr(devMeta.title)}</div>
          </div>
          <p class="meta nrail-card-desc">Уроки этого раздела скоро появятся (4 темы по самопрезентации и переговорам). Вы можете перейти к практическим эшелонам.</p>
          <button type="button" class="btn btn-primary nrail-full-btn" data-select-echelon="${escapeHtmlStr(nextAvailMeta.id)}">Перейти: ${escapeHtmlStr(nextAvailMeta.shortTitle)} ➔</button>
        </div>
      </aside>`;
  }
  if (state && state.zenRailCollapsed) return renderRightRailZenBar(ctx);

  const userStreak = (state && state.streak) || 1;
  const userXp = (state && state.dailyXp) || (state && state.xp) || 35;
  const cleanChapTitle = ((ctx.curChap && ctx.curChap.title) || 'Python Core').replace(
    /^(?:Глава|Гл\.)\s*\d+\s*[:·-]?\s*/i,
    ''
  );
  const isLight = isLightThemeActive();

  return `
    <aside class="focus-right-rail path-right-rail" aria-label="Панель фокуса и прогресса">
      <span class="u-hidden" aria-hidden="true">${(ctx.echUnits || []).length} тем</span>
      <span class="u-hidden" aria-hidden="true">✨ Первые 5 карточек откроются сразу после сдачи Урока 1.</span>
      <svg width="0" height="0" class="nrail-sr-hidden" aria-hidden="true">
        <defs>
          <linearGradient id="railFlameGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ef4444"/></linearGradient>
          <linearGradient id="railZapGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${isLight ? '#7c3aed' : '#34d399'}"/><stop offset="100%" stop-color="${isLight ? '#d97706' : '#06b6d4'}"/></linearGradient>
        </defs>
      </svg>
      <div class="focus-rail-hud">
        <div class="focus-rail-hud-header">
          <div class="focus-rail-hud-badge">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="nrail-emerald-icon" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
            <span class="focus-rail-chapter-meta">Гл. ${ctx.chNum} · ${escapeHtmlStr(cleanChapTitle)}</span>
          </div>
          <button type="button" class="focus-rail-zen-toggle" data-toggle-zen-rail="1" title="Дзен-режим: свернуть панель для чистого фокуса на Пути" aria-label="Свернуть радар">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="15" y1="3" x2="15" y2="21"/><polyline points="10 9 7 12 10 15"/></svg>
            <span>Дзен</span>
          </button>
        </div>
        <div class="focus-rail-hud-body">
          <div class="focus-rail-stats-capsule">
            <div class="focus-rail-capsule-item" title="Ударный темп дней подряд">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="url(#railFlameGrad)" stroke="none" aria-hidden="true" class="nrail-amber-glow"><path d="M12 2c-.5 2.5-2.5 4.5-4 6.5C6.5 10.5 5 13 5 16a7 7 0 0 0 14 0c0-4-3-7.5-5-9.5-.5 2-2 3.5-3 4.5 0-3 1-6.5 1-9z"/></svg>
              <div><span class="focus-rail-capsule-val is-streak">${userStreak}</span> <span class="focus-rail-capsule-label">${escapeHtmlStr(streakText)}</span></div>
            </div>
            <div class="focus-rail-capsule-sep"></div>
            <div class="focus-rail-capsule-item" title="Накопленный баланс энергии кванта">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="url(#railZapGrad)" stroke="none" aria-hidden="true" class="c-rail-zap-svg"><polygon points="13 2 4 14 10 14 9 22 20 10 14 10 15 2"/></svg>
              <div><span class="focus-rail-capsule-val is-xp">${userXp}</span> <span class="focus-rail-capsule-label">XP</span></div>
            </div>
          </div>
          ${renderRightRailFocusMonolith(ctx)}
          ${renderRightRailHorizonSection(ctx)}
        </div>
      </div>
      <div class="u-hidden" aria-hidden="true"><span>Набрано: <strong>${userXp} XP</strong></span></div>
    </aside>`;
}

// Build 7-day heatmap data

export function buildSevenDayHeatmapHTML() {
  const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  const now = getEffectiveDate();

  const jsDay = now.getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday

  const currentDayOfWeekIdx = (jsDay + 6) % 7; // Monday = 0, ..., Sunday = 6

  // Monday of the current week

  const monday = new Date(now);

  monday.setDate(now.getDate() - currentDayOfWeekIdx);

  const dailyGoal = state.dailyGoal || 50;

  const streak = state.streak || 0;

  let html = '';

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);

    d.setDate(monday.getDate() + i);

    const k = dateIsoKey(d);

    const xp = (state.dailyXpByDate && state.dailyXpByDate[k]) || 0;

    const isToday = i === currentDayOfWeekIdx;

    const isPast = i < currentDayOfWeekIdx;

    const reachedGoal = xp >= dailyGoal;

    const hasXp = xp > 0;

    let cls = 'heat-cell';

    let valText = '';

    let dotCls = 'idle';

    let hint = `${dayNames[i]} (${k}): ${xp} XP`;

    if (isToday) {
      if (reachedGoal) {
        cls = 'heat-cell high today-goal';

        valText = '<span class="today-glow-flame">🔥</span> ' + xp;

        dotCls = 'done';

        hint += ' (сегодня: норма выполнена! 🔥)';
      } else if (hasXp) {
        cls = 'heat-cell today-start-badge today-active';

        valText = '<span class="today-glow-flame">🔥</span> ' + xp;

        dotCls = 'done';

        hint += ' (сегодня)';
      } else {
        if (streak > 0) {
          cls = 'heat-cell heat-cell--today-pending';

          valText = '<span class="today-pending-spark nrail-amber-badge">⚡</span>';

          dotCls = 'today-pending-dot';

          hint += ` (сегодня · сделайте шаг для продления серии до ${streak + 1} дн. · цель ${dailyGoal} XP)`;
        } else {
          cls = 'heat-cell heat-cell--today-pending today-start-badge';

          valText = '<span class="today-glow-flame nrail-dimmed">🔥</span>';

          dotCls = 'today-pending-dot';

          hint += ` (сегодня · сделайте первый шаг · цель ${dailyGoal} XP)`;
        }
      }
    } else if (isPast) {
      if (reachedGoal) {
        cls = 'heat-cell high';

        valText = '✓ ' + xp;

        dotCls = 'done';

        hint += ' (норма выполнена)';
      } else if (hasXp) {
        cls = 'heat-cell active in-streak';

        valText = String(xp);

        dotCls = 'done';

        hint += ' (активность учтена)';
      } else if (streak >= 2 && currentDayOfWeekIdx - i <= streak) {
        cls = 'heat-cell in-streak-saved';

        valText = '🔥';

        dotCls = 'done';

        hint = `${dayNames[i]}: Учтено в серии (${state.streak} дн.)`;
      } else {
        cls = 'heat-cell rest-day';

        valText = '';

        dotCls = 'rest';

        hint += ' (день отдыха)';
      }
    } else {
      cls = 'heat-cell rest-day future-day';

      valText = '';

      dotCls = 'future';

      hint += ' (предстоит)';
    }

    const safeHint = escapeHtmlStr(hint);
    html += `<div class="${cls}" role="button" tabindex="0" data-heat-day="${escapeHtmlStr(k)}" data-heat-xp="${xp}" data-heat-today="${isToday ? '1' : '0'}" title="${safeHint}" aria-label="${safeHint}"><span>${escapeHtmlStr(dayNames[i])}</span><b>${valText}</b><span class="heat-dot ${dotCls}"></span></div>`;
  }

  return `<div class="heat-row">${html}</div>`;
}

// 1. Single Source of Truth for Dominant Hero Action Card (Сайдбар + Дашборд)
