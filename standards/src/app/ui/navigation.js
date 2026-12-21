import { PY_MASTERY } from '../../data/tracks_bridge.js';
import { ICONS, NAV_ITEMS, UNIFIED_NAV_SECTIONS } from '../core/constants.js';
import { escapeHtmlStr, html, renderTrustedHtml } from '../core/html.js';
import { getIdeSolvedMap, saveState } from '../core/persistence.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  _drawerSavedScrollY,
  cardsHubState,
  pomoState,
  set__drawerSavedScrollY,
  state,
  techInterviewState,
} from '../core/store.js';
import { applyThemeIcon, isLightThemeActive } from '../core/theme.js';
import { dateIsoKey, getEffectiveDate } from '../core/time_and_streak.js';
import {
  getEchelonMeta,
  getEchelonProgress,
  getEchelonUnitsAndChapters,
  isUnitCompleted,
  resolveEchelonId,
} from '../domain/echelons.js';
import { getNoteSpacedRepetitionStats, isDeckCompleted } from '../domain/note_srs.js';
import { getPracticeSrsStats } from '../domain/practical_srs.js';
import {
  collectDueCardsQueue,
  getSpacedRepetitionStats,
  getSrsDailyProgressData,
  getThermodynamicCooldownData,
} from '../domain/srs.js';
import { getActiveScheduledEvent, loadTechInterviewState } from '../domain/tech_interview_srs.js';
import {
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  cleanUnitTitle,
  getDefaultActiveEchelonId,
  getOrderedEchelons,
  getSkillMP,
  getTrackForSkill,
  PY_SKILLS_BY_ID,
  skillHasIdeTasks,
  todayXp,
} from '../domain/tracks.js';
import { getCleanSkillFids } from '../views/python_mastery.js';
import { currentRoute } from '../views/router.js';
import { formatDurationHuman, updateThermodynamicPills } from '../views/settings_and_search.js';

export function _v0_renderNav() {
  renderTrustedHtml(
    document.getElementById('nav-desktop'),
    NAV_ITEMS.map(
      (it) => `<a href="#${it.route}" class="navlink" data-route="${it.route}">${ICONS[it.icon]}${it.label}</a>`
    ).join('')
  );

  document.querySelectorAll('.tabbar').forEach((tb) => {
    renderTrustedHtml(
      tb,
      NAV_ITEMS.map((it) => {
        const lbl = it.route === '/sandbox' ? 'Практика' : it.route === '/' ? 'Дашборд' : 'Карта';

        return `<a href="#${it.route}" class="tabbar__item" data-route="${it.route}">${ICONS[it.icon]}<span>${lbl}</span></a>`;
      }).join('')
    );
  });
}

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

  let activeUnit = null;
  if (state && state.railFocusedUnitId) {
    activeUnit =
      chapUnits.find((u) => u.id === state.railFocusedUnitId) || echUnits.find((u) => u.id === state.railFocusedUnitId);
  }
  if (!activeUnit) activeUnit = chapUnits.find((u) => !isUnitCompleted(u)) || chapUnits[0];
  let activeIdx = chapUnits.indexOf(activeUnit);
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

function renderRightRailZenBar(ctx) {
  return `
    <aside class="coddy-right-rail coddy-right-rail--zen path-right-rail path-right-rail--zen" aria-label="Панель фокуса (свёрнута)">
      <div class="coddy-rail-zen-bar">
        <button type="button" class="coddy-rail-zen-action" data-toggle-zen-rail="1" title="Развернуть радар подготовки" aria-label="Развернуть радар">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="4"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="14 9 17 12 14 15"/>
          </svg>
        </button>
        <button type="button" class="coddy-rail-zen-play" data-rail-start-active="${ctx.activeUnit ? ctx.activeUnit.id : ''}" title="${ctx.isCompleted ? 'Повторить' : 'Начать'}: ${escapeHtmlStr(ctx.activeFocusHeadline)}" aria-label="${ctx.isCompleted ? 'Повторить' : 'Начать'} шаг">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="6 4 18 12 6 20 6 4"/></svg>
        </button>
        <div class="coddy-rail-zen-divider"></div>
        <div class="coddy-rail-zen-metric" title="Пройдено в главе: ${ctx.completedInChap}/${ctx.totalInChap}">
          <span class="coddy-rail-zen-metric-label">Гл. ${ctx.chNum}</span>
          <span class="coddy-rail-zen-metric-val">${ctx.completedInChap}/${ctx.totalInChap}</span>
        </div>
      </div>
    </aside>`;
}

function renderRightRailFocusMonolith(ctx) {
  const unitIdAttr = ctx.activeUnit ? ctx.activeUnit.id : '';
  const ctaBtnText = ctx.isCompleted ? 'ПОВТОРИТЬ (1 МИН)' : 'НАЧАТЬ УРОК (2 МИН)';
  const ctaIcon = ctx.isCompleted
    ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`
    : `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;
  return `
    <div class="coddy-rail-focus-monolith" data-rail-focus-card="${unitIdAttr}">
      <div class="coddy-rail-eyebrow">
        <span class="coddy-rail-pulse-dot${ctx.isCompleted ? ' c-rail-pulse-dot--done' : ''}"></span>
        <span>${ctx.isCompleted ? 'Пройден' : 'В фокусе'} · Урок ${ctx.activeIdx + 1} из ${ctx.totalInChap}</span>
      </div>
      <div class="coddy-rail-focus-title">${escapeHtmlStr(ctx.activeFocusHeadline)}</div>
      <p class="coddy-rail-focus-insight">${escapeHtmlStr(ctx.activeInsight)}</p>
      <div class="coddy-rail-pipeline">
        <div class="coddy-rail-pipe-step" data-rail-goto-tab="theory" data-rail-unit-id="${unitIdAttr}" title="Открыть атомарную теорию кванта (~45 сек)">
          <span class="coddy-rail-pipe-icon"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></span>
          <span class="coddy-rail-pipe-name">Суть</span><span class="coddy-rail-pipe-sub">~45 сек</span>
        </div>
        <div class="coddy-rail-pipe-step" data-rail-goto-tab="cards" data-rail-unit-id="${unitIdAttr}" title="Перейти к 5 карточкам интервального повторения">
          <span class="coddy-rail-pipe-icon"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 3H4a2 2 0 0 0-2 2v10"/></svg></span>
          <span class="coddy-rail-pipe-name">Карточки</span><span class="coddy-rail-pipe-sub">5 понятий</span>
        </div>
        <div class="coddy-rail-pipe-step" data-rail-goto-tab="practice" data-rail-unit-id="${unitIdAttr}" title="Открыть интерактивную практику и Zen IDE">
          <span class="coddy-rail-pipe-icon"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></span>
          <span class="coddy-rail-pipe-name">Zen IDE</span><span class="coddy-rail-pipe-sub">Практика</span>
        </div>
      </div>
      <button type="button" class="coddy-rail-cta-btn" data-rail-start-active="${unitIdAttr}" title="${ctaBtnText}: ${escapeHtmlStr(ctx.activeFocusHeadline)}">
        <span>${ctaBtnText}</span>${ctaIcon}
      </button>
    </div>`;
}

function renderRightRailHorizonSection(ctx) {
  let examBadgeText = 'Финал главы 🏆';
  if (ctx.examUnlocked) examBadgeText = 'Сдать зачёт 🔥';
  else if (ctx.remainingInChap > 1) examBadgeText = `через ${ctx.remainingInChap} уроков`;
  else if (ctx.remainingInChap === 1) examBadgeText = 'следующий шаг 🔥';

  const segmentItems = [];
  for (let i = 0; i < ctx.totalInChap; i++) {
    const uAtI = ctx.chapUnits[i];
    const uDone = uAtI && isUnitCompleted(uAtI);
    let cls = 'coddy-rail-segment';
    if (uDone) cls += ' is-completed';
    else if (i === ctx.activeIdx) cls += ' is-active';
    const uTitle = uAtI ? cleanUnitTitle(uAtI.id, uAtI.title) : `Урок ${i + 1}`;
    segmentItems.push(
      `<button type="button" class="${cls}" data-rail-select-unit="${uAtI ? uAtI.id : ''}" title="Урок ${i + 1}: ${escapeHtmlStr(uTitle)}" aria-label="Урок ${i + 1}: ${escapeHtmlStr(uTitle)}"></button>`
    );
  }

  return `
    <div class="coddy-rail-hud-section">
      <div class="coddy-rail-horizon-head">
        <span class="coddy-rail-horizon-title">Прогресс главы</span>
        <span class="coddy-rail-horizon-counter">${ctx.completedInChap} из ${ctx.totalInChap} уроков</span>
      </div>
      <div class="coddy-rail-segments">${segmentItems.join('')}</div>
      <div class="coddy-rail-stream-head"><span>Ключевые концепты скрининга</span></div>
      <div class="coddy-rail-tag-cloud">
        ${ctx.conceptTags.map((t) => `<span class="coddy-rail-concept-chip" title="Концепт скрининга: ${escapeHtmlStr(t)}"><span class="coddy-rail-concept-dot"></span>${escapeHtmlStr(t)}</span>`).join('')}
      </div>
      <div class="coddy-rail-stream u-mt-6">
        <div class="coddy-rail-stream-item is-exam ${ctx.examUnlocked ? 'coddy-rail-stream-item--clickable' : ''}" data-rail-jump-exam="${ctx.chNum}" title="${ctx.examUnlocked ? 'Сдать рубежный зачёт главы' : 'Рубежный зачёт (откроется после завершения всех уроков главы)'}">
          <div class="coddy-rail-stream-left">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f59e0b;flex-shrink:0;filter:drop-shadow(0 0 5px rgba(245,158,11,0.55));" aria-hidden="true">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/>
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
            </svg>
            <span class="coddy-rail-stream-label">Рубежный зачёт</span>
          </div>
          <span class="coddy-rail-stream-badge ${ctx.examUnlocked ? 'coddy-rail-stream-badge--amber' : 'coddy-rail-stream-badge--distance'}">${examBadgeText}</span>
        </div>
      </div>
    </div>`;
}

export function renderSprintRightRail(totalCompletedUnits, streakText, activeChapterNum, selectedEchelonOverride) {
  ensureExtendedState();
  const ctx = resolveRightRailContext(activeChapterNum, selectedEchelonOverride);
  if (ctx.empty) {
    const devMeta = getEchelonMeta(ctx.curTierNum);
    const nextAvailMeta = getEchelonMeta(getDefaultActiveEchelonId());
    return `
      <aside class="path-right-rail" aria-label="Панель фокуса (в разработке)">
        <div class="panel" style="padding:18px;border-radius:20px;">
          <div class="u-row u-gap-8 u-mb-8">
            <span style="font-size:1.35rem;">${devMeta.icon}</span>
            <div style="font-weight:800;font-size:0.95rem;color:var(--ink);">Эшелон ${devMeta.tier} · ${escapeHtmlStr(devMeta.title)}</div>
          </div>
          <p class="meta" style="font-size:0.8rem;line-height:1.45;margin:0 0 14px;">Уроки этого раздела скоро появятся (4 темы по самопрезентации и переговорам). Вы можете перейти к практическим эшелонам.</p>
          <button type="button" class="btn btn-primary" data-select-echelon="${nextAvailMeta.id}" style="width:100%;font-size:0.82rem;padding:9px 12px;">Перейти: ${escapeHtmlStr(nextAvailMeta.shortTitle)} ➔</button>
        </div>
      </aside>`;
  }
  if (state && state.zenRailCollapsed) return renderRightRailZenBar(ctx);

  const userStreak = (state && state.streak) || 1;
  const userXp = (state && state.dailyXp) || (state && state.xp) || 35;
  const cleanChapTitle = (ctx.curChap.title || 'Python Core').replace(/^(?:Глава|Гл\.)\s*\d+\s*[:·-]?\s*/i, '');
  const isLight = isLightThemeActive();

  return `
    <aside class="coddy-right-rail path-right-rail" aria-label="Панель фокуса и прогресса">
      <span class="u-hidden" aria-hidden="true">${ctx.echUnits.length} тем</span>
      <span class="u-hidden" aria-hidden="true">✨ Первые 5 карточек откроются сразу после сдачи Урока 1.</span>
      <svg width="0" height="0" style="position:absolute;visibility:hidden;" aria-hidden="true">
        <defs>
          <linearGradient id="railFlameGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ef4444"/></linearGradient>
          <linearGradient id="railZapGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${isLight ? '#7c3aed' : '#34d399'}"/><stop offset="100%" stop-color="${isLight ? '#d97706' : '#06b6d4'}"/></linearGradient>
        </defs>
      </svg>
      <div class="coddy-rail-hud">
        <div class="coddy-rail-hud-header">
          <div class="coddy-rail-hud-badge">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--emerald);flex-shrink:0;" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
            <span class="coddy-rail-chapter-meta">Гл. ${ctx.chNum} · ${escapeHtmlStr(cleanChapTitle)}</span>
          </div>
          <button type="button" class="coddy-rail-zen-toggle" data-toggle-zen-rail="1" title="Дзен-режим: свернуть панель для чистого фокуса на Пути" aria-label="Свернуть радар">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="15" y1="3" x2="15" y2="21"/><polyline points="10 9 7 12 10 15"/></svg>
            <span>Дзен</span>
          </button>
        </div>
        <div class="coddy-rail-hud-body">
          <div class="coddy-rail-stats-capsule">
            <div class="coddy-rail-capsule-item" title="Ударный темп дней подряд">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="url(#railFlameGrad)" stroke="none" aria-hidden="true" style="filter:drop-shadow(0 0 6px rgba(245,158,11,0.5));"><path d="M12 2c-.5 2.5-2.5 4.5-4 6.5C6.5 10.5 5 13 5 16a7 7 0 0 0 14 0c0-4-3-7.5-5-9.5-.5 2-2 3.5-3 4.5 0-3 1-6.5 1-9z"/></svg>
              <div><span class="coddy-rail-capsule-val is-streak">${userStreak}</span> <span class="coddy-rail-capsule-label">${streakText}</span></div>
            </div>
            <div class="coddy-rail-capsule-sep"></div>
            <div class="coddy-rail-capsule-item" title="Накопленный баланс энергии кванта">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="url(#railZapGrad)" stroke="none" aria-hidden="true" class="c-rail-zap-svg"><polygon points="13 2 4 14 10 14 9 22 20 10 14 10 15 2"/></svg>
              <div><span class="coddy-rail-capsule-val is-xp">${userXp}</span> <span class="coddy-rail-capsule-label">XP</span></div>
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

          valText =
            '<span class="today-pending-spark" style="display:inline-flex;align-items:center;justify-content:center;color:var(--amber);font-size:0.75rem;">⚡</span>';

          dotCls = 'today-pending-dot';

          hint += ` (сегодня · сделайте шаг для продления серии до ${streak + 1} дн. · цель ${dailyGoal} XP)`;
        } else {
          cls = 'heat-cell heat-cell--today-pending today-start-badge';

          valText = '<span class="today-glow-flame" style="opacity:0.55;">🔥</span>';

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

    html += `<div class="${cls}" role="button" tabindex="0" data-heat-day="${k}" data-heat-xp="${xp}" data-heat-today="${isToday ? '1' : '0'}" title="${hint}" aria-label="${hint}"><span>${dayNames[i]}</span><b>${valText}</b><span class="heat-dot ${dotCls}"></span></div>`;
  }

  return `<div class="heat-row">${html}</div>`;
}

// 1. Single Source of Truth for Dominant Hero Action Card (Сайдбар + Дашборд)
function resolveHeroFocusSkillAndEchelon() {
  const openGaps = (state.diagnosticGaps || []).filter((sid) => PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100);
  let focusTargetSk = openGaps.length > 0 ? PY_SKILLS_BY_ID[openGaps[0]] : null;

  const orderedProgs = getOrderedEchelons().map((e) => getEchelonProgress(e.id));
  const nonEmpty = orderedProgs.filter(
    (p) => p && !p.isInDevelopment && Array.isArray(p.skills) && p.skills.length > 0
  );
  const activeEchProg = nonEmpty.find((p) => p.pct < 100) || nonEmpty[nonEmpty.length - 1] || orderedProgs[0] || null;
  if (!focusTargetSk) {
    for (let i = 0; i < nonEmpty.length; i++) {
      const cand = nonEmpty[i].skills.find(
        (s) => (!state.mastered || !state.mastered.includes(s.id)) && getSkillMP(s.id) < 100
      );
      if (cand) {
        focusTargetSk = cand;
        break;
      }
    }
  }
  if (!focusTargetSk && Array.isArray(ALL_PY_SKILLS)) {
    focusTargetSk =
      ALL_PY_SKILLS.find((s) => !state.mastered || !state.mastered.includes(s.id)) || ALL_PY_SKILLS[0] || null;
  }
  return { focusTargetSk, activeEchProg };
}

function buildHeroStageStatus(focusTargetSk, activeUnitId, dashSolvedMap, isNewbie, lessonDirectRoute) {
  const focusHasIdeTasks = focusTargetSk ? skillHasIdeTasks(focusTargetSk) : true;
  const focusKIds = focusTargetSk && focusTargetSk.kIds && focusTargetSk.kIds.length ? focusTargetSk.kIds : [];
  const focusFIds = focusTargetSk ? getCleanSkillFids(focusTargetSk) : [];
  const focusTIds =
    focusHasIdeTasks && focusTargetSk && focusTargetSk.taskIds && focusTargetSk.taskIds.length
      ? focusTargetSk.taskIds
      : [];

  const doneK = focusKIds.filter((k) => state.readNotes && state.readNotes.includes(k)).length;
  const doneF = focusFIds.filter((f) => isDeckCompleted(f)).length;
  const doneT = focusTIds.filter((t) => dashSolvedMap[t] === 'solved' || dashSolvedMap[String(t)] === 'solved').length;
  const isUnitExamPassed = Boolean(
    (state.passedUnitTests && state.passedUnitTests.includes(activeUnitId)) ||
      (state.unitTests && state.unitTests[activeUnitId])
  );

  const isTheoryDone = focusKIds.length > 0 && doneK >= focusKIds.length;
  const isCardsDone = focusFIds.length === 0 || doneF >= focusFIds.length;
  const isPracticeDone = !focusHasIdeTasks || focusTIds.length === 0 || doneT >= focusTIds.length;

  let activeStageKey = 'theory';
  let stageSub = 'Сейчас: конспект';
  if (isNewbie) {
    stageSub = 'Короткий конспект, затем карточки и практика';
  } else if (!isTheoryDone) {
    stageSub = 'Сейчас: конспект';
  } else if (!isCardsDone) {
    activeStageKey = 'cards';
    stageSub = 'Сейчас: закрепление на карточках';
  } else if (focusHasIdeTasks && !isPracticeDone) {
    activeStageKey = 'practice';
    stageSub = 'Сейчас: практика в редакторе';
  } else if (!isUnitExamPassed) {
    activeStageKey = 'exam';
    stageSub = 'Сейчас: рубежный зачёт';
  } else {
    activeStageKey = 'done';
    stageSub = 'Все этапы темы освоены';
  }

  const stages = [
    {
      key: 'theory',
      label: 'Конспект',
      done: isTheoryDone,
      active: activeStageKey === 'theory',
      href: lessonDirectRoute,
    },
    { key: 'cards', label: 'Карточки', done: isCardsDone, active: activeStageKey === 'cards', href: lessonDirectRoute },
    ...(focusHasIdeTasks
      ? [
          {
            key: 'practice',
            label: 'Практика',
            done: isPracticeDone,
            active: activeStageKey === 'practice',
            href: lessonDirectRoute,
          },
        ]
      : []),
    { key: 'exam', label: 'Зачёт', done: isUnitExamPassed, active: activeStageKey === 'exam', href: lessonDirectRoute },
  ];
  return { stages, stageSub };
}

function computeReadinessRank() {
  let rank = 'Старт подготовки';
  if (getEchelonProgress('start').pct >= 100) rank = 'Готов к откликам (Старт)';
  if (getEchelonProgress('junior').pct >= 100) rank = 'Уверенный Junior';
  if (getEchelonProgress('junior_plus').pct >= 100) rank = 'Сильный Junior+';
  if (getEchelonProgress('middle_bigtech').pct >= 100) rank = 'Готов к Middle и BigTech';
  return rank;
}

export function getDominantHeroCardData() {
  const rpc = runtimeCache.renderPassCache || null;
  if (rpc && rpc.heroData) return rpc.heroData;

  const curRev = runtimeCache.stateRevision || 1;
  const heroSolvedRef = getIdeSolvedMap();
  const heroIdeLen = Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 0;
  const heroMemoKey = curRev + ':' + dateIsoKey() + ':' + heroIdeLen;
  if (
    runtimeCache.heroDataMemo &&
    runtimeCache.heroDataMemo.key === heroMemoKey &&
    runtimeCache.heroDataMemo.solvedRef === heroSolvedRef
  ) {
    if (rpc) rpc.heroData = runtimeCache.heroDataMemo.val;
    return runtimeCache.heroDataMemo.val;
  }
  ensureExtendedState();

  const { focusTargetSk, activeEchProg } = resolveHeroFocusSkillAndEchelon();
  const cleanSkillTitle =
    focusTargetSk && focusTargetSk.title
      ? String(focusTargetSk.title)
          .replace(/^[\d.]+\s*[:·•-]\s*/i, '')
          .replace(/^[·•-]\s*/, '')
          .replace(/\s*\([^)]*\)\s*$/, '')
          .trim()
      : 'Базовый синтаксис Python';

  const activeUnitId = (focusTargetSk && focusTargetSk.unitId) || '1.1';
  const activeUnit =
    ALL_UNITS_COMBINED.find((u) => u.id === activeUnitId) ||
    (PY_MASTERY && PY_MASTERY.units && PY_MASTERY.units[0]) ||
    null;
  const cleanUnitTitleStr = ((activeUnit && activeUnit.title) || 'Базовый синтаксис')
    .replace(/^(?:Юнит|Урок|Модуль)\s+[\d.]+\s*[:·•\-–—]?\s*/i, '')
    .replace(/^[·•\-–—]\s*/, '')
    .trim();

  const curUnitSkills = activeUnit && Array.isArray(activeUnit.skills) ? activeUnit.skills : [];
  const unitTotal = curUnitSkills.length || 1;
  const unitDoneCount = curUnitSkills.filter((s) => getSkillMP(s.id) >= 100).length;
  const focusIdxInUnit = focusTargetSk ? curUnitSkills.findIndex((s) => s.id === focusTargetSk.id) : 0;
  const unitStepNum = focusIdxInUnit >= 0 ? focusIdxInUnit + 1 : 1;

  const tXp = todayXp();
  const dailyGoal = Number(state.dailyGoal) || 50;
  const isNewbie = !(
    (state.mastered && state.mastered.length > 0) ||
    (state.readNotes && state.readNotes.length > 0) ||
    (state.reviewedDecks && state.reviewedDecks.length > 0) ||
    Object.keys(heroSolvedRef).some((k) => heroSolvedRef[k] === 'solved') ||
    (state.passedUnitTests && state.passedUnitTests.length > 0) ||
    tXp > 0
  );

  const focusTargetTrk = focusTargetSk ? getTrackForSkill(focusTargetSk.id) : null;
  const lessonDirectRoute = focusTargetSk
    ? focusTargetTrk
      ? `#${focusTargetTrk.routePrefix}/skill/${focusTargetSk.id}`
      : `#/lesson/${focusTargetSk.id}`
    : '#/path';

  const { stages, stageSub } = buildHeroStageStatus(
    focusTargetSk,
    activeUnitId,
    heroSolvedRef,
    isNewbie,
    lessonDirectRoute
  );

  const srsProgData = getSrsDailyProgressData();
  const srsDue = Math.max(
    Number(srsProgData.totalDueRemaining) || 0,
    (Number(getPracticeSrsStats('all').availableToday) || 0) +
      (Number(getSpacedRepetitionStats().dueTodayCardsCount) || 0) +
      (Number(getNoteSpacedRepetitionStats().dueCount) || 0),
    Array.isArray(cardsHubState.dueQueue) ? cardsHubState.dueQueue.length : 0,
    collectDueCardsQueue().length
  );
  const srsDoneToday = Number(srsProgData.totalDoneToday) || 0;

  const common = {
    isNewbie,
    focusTargetSk,
    cleanSkillTitle,
    cleanUnitTitle: cleanUnitTitleStr,
    curUnitSkills,
    unitTotal,
    unitDoneCount,
    unitStepNum,
    lessonDirectRoute,
    stages,
    tXp,
    dailyGoal,
    goalPct: Math.min(100, Math.round((tXp / dailyGoal) * 100)),
    streakDays: Number(state.streak) || 0,
    readinessRank: computeReadinessRank(),
    activeEchProg,
  };

  let res;
  if (srsDue > 0) {
    const dueMins = Math.max(1, Math.round(srsDue * 0.6));
    const srsPct = srsDoneToday > 0 ? Math.min(96, Math.round((srsDoneToday / (srsDoneToday + srsDue)) * 100)) : 0;
    res = {
      ...common,
      isSrs: true,
      srsDue,
      href: '#/srs',
      title: 'Интервальное повторение',
      eta: `⏱ ~${formatDurationHuman(dueMins)}`,
      btnText: 'Продолжить',
      tip: 'Открыть план повторений на сегодня',
      eyebrow: `Интервальное повторение · ${srsDue} на сегодня`,
      dashTitle: 'Закрепить память на сегодня',
      sub: 'План дня по практике, карточкам и конспектам',
      pct: srsPct,
      dashBtnText: 'Открыть план дня',
      secondaryHref: lessonDirectRoute,
      secondaryHtml: `Или продолжить урок: <b>${escapeHtmlStr(cleanSkillTitle)}</b>`,
    };
  } else {
    res = {
      ...common,
      isSrs: false,
      srsDue: 0,
      href: lessonDirectRoute,
      title: cleanSkillTitle,
      eta: focusTargetTrk && focusTargetTrk.key === 'hr' ? '⏱ ~8 мин' : '⏱ ~12 мин',
      btnText: 'Продолжить',
      tip: 'Перейти к текущему уроку',
      eyebrow: isNewbie
        ? `${cleanUnitTitleStr} · Первый урок`
        : `${cleanUnitTitleStr} · Урок ${unitStepNum} из ${unitTotal}`,
      dashTitle: cleanSkillTitle,
      sub: stageSub,
      pct: isNewbie ? 0 : focusTargetSk ? getSkillMP(focusTargetSk.id) : 0,
      dashBtnText: isNewbie ? 'Начать обучение' : 'Продолжить',
      secondaryHref: '#/path',
      secondaryHtml: 'Открыть Путь обучения',
    };
  }

  runtimeCache.heroDataMemo = { key: heroMemoKey, solvedRef: heroSolvedRef, val: res };
  if (rpc) rpc.heroData = res;
  return res;
}

export function renderDominantHeroCard(isMobile) {
  const d = getDominantHeroCardData();
  const clickAttr = isMobile ? 'data-ui-click="close-mobile-drawer"' : '';
  return `
    <div class="card-laser c-hero-card--base${isMobile ? ' c-hero-card--mob' : ''}">
      <div class="top-meta-row${isMobile ? ' u-mb-4-sm' : ''}">
        <span class="step-pill"><span class="pulse-dot"></span></span>
        <span class="eta-chip">${d.eta}</span>
      </div>
      <div class="card-mission-title${isMobile ? ' c-hero-title--mob' : ''}">${escapeHtmlStr(d.title)}</div>
      <a href="${d.href}" ${clickAttr} class="dominant-btn c-hero-btn--base${isMobile ? ' c-hero-btn--mob' : ''}" title="${d.tip}">
        <span>${d.btnText}</span>
      </a>
    </div>
  `;
}

function buildSrsNavSublistHTML(
  isMobile,
  activeRoute,
  isSrsActive,
  isSrsChildActive,
  clickAttr,
  cardSrsStats,
  noteSrsStats,
  pracSrsStats
) {
  const isPracticeReviewActive =
    isSrsChildActive && (activeRoute === '/practice-review' || activeRoute.indexOf('/practice-review') === 0);
  const isNotesActive =
    isSrsChildActive &&
    !isPracticeReviewActive &&
    (activeRoute === '/notes-review' ||
      activeRoute.indexOf('/notes-review') === 0 ||
      activeRoute.indexOf('tab=notes') !== -1 ||
      (cardsHubState && cardsHubState.hubTab === 'notes'));
  const isCardsActive = isSrsChildActive && !isNotesActive && !isPracticeReviewActive;

  const cardsDotHtml =
    (Number(cardSrsStats.dueTodayCardsCount) || 0) > 0
      ? `<span class="nav-sub-breath-dot" title="Есть карточки для повторения"></span>`
      : '';
  const notesDotHtml =
    (Number(noteSrsStats.dueCount) || 0) > 0
      ? `<span class="nav-sub-breath-dot" title="Есть конспекты для повторения"></span>`
      : '';
  const practiceDotHtml =
    (Number(pracSrsStats.availableToday) || 0) > 0
      ? `<span class="nav-sub-breath-dot" title="Есть задачи для повторения"></span>`
      : '';

  return `
    <div class="nav-sub-list ${isSrsActive ? 'has-active-child' : ''}" id="${isMobile ? 'drawer' : 'sidebar'}-srs-sublist">
      <a href="#/practice-review" class="nav-sub-item ${isPracticeReviewActive ? 'active' : ''}" data-route="/practice-review" data-srs-subtab="practice" ${clickAttr}><span>Практика</span>${practiceDotHtml}</a>
      <a href="#/cards" class="nav-sub-item ${isCardsActive ? 'active' : ''}" data-route="/cards" data-srs-subtab="cards" ${clickAttr}><span>Карточки</span>${cardsDotHtml}</a>
      <a href="#/notes-review" class="nav-sub-item ${isNotesActive ? 'active' : ''}" data-route="/notes-review" data-srs-subtab="notes" ${clickAttr}><span>Конспекты</span>${notesDotHtml}</a>
    </div>`;
}

function buildMockNavSublistHTML(isMobile, activeRoute, clickAttr) {
  const isMockRouteActive = activeRoute === '/mock' || activeRoute.indexOf('/mock') === 0;
  const tiState = techInterviewState || loadTechInterviewState();
  const curMode =
    activeRoute === '/mock/tech'
      ? 'tech'
      : activeRoute === '/mock/hr'
        ? 'hr'
        : tiState && tiState.activeMode === 'tech'
          ? 'tech'
          : 'hr';
  return `
    <div class="nav-sub-list ${isMockRouteActive ? 'has-active-child' : ''}" id="${isMobile ? 'drawer' : 'sidebar'}-mock-sublist">
      <a href="#/mock/hr" class="nav-sub-item ${isMockRouteActive && curMode === 'hr' ? 'active' : ''}" data-route="/mock/hr" data-screening-mode="hr" ${clickAttr}><span>HR-скрининг</span></a>
      <a href="#/mock/tech" class="nav-sub-item ${isMockRouteActive && curMode === 'tech' ? 'active' : ''}" data-route="/mock/tech" data-screening-mode="tech" ${clickAttr}><span>Техническое интервью</span></a>
    </div>`;
}

export function renderUnifiedNavLinks(isMobile, curRoute) {
  const rawRoute = curRoute !== undefined && curRoute !== null ? curRoute : currentRoute();
  const activeRoute = String(rawRoute || '/');
  const cardSrsStats = getSpacedRepetitionStats();
  const noteSrsStats = getNoteSpacedRepetitionStats();
  const pracSrsStats = getPracticeSrsStats();
  const hasDueCards =
    (Number(cardSrsStats.dueTodayCardsCount) || 0) > 0 ||
    (Number(noteSrsStats.dueCount) || 0) > 0 ||
    (Number(pracSrsStats.availableToday) || 0) > 0;

  return UNIFIED_NAV_SECTIONS.map((section) => {
    const headerHtml = section.title
      ? isMobile
        ? `<div class="drawer-nav-section-title">${section.title}</div>`
        : `<div class="nav-group-label">${section.title}</div>`
      : '';

    const linksHtml = section.routes
      .map((r) => {
        const it = NAV_ITEMS.find((item) => item.route === r);
        if (!it) return '';

        const isSrs = it.route === '/srs';
        const isSrsRootActive =
          isSrs && (activeRoute === '/srs' || activeRoute.indexOf('/srs?') === 0 || activeRoute === '/interval');
        const isSrsChildActive =
          isSrs &&
          (activeRoute === '/cards' ||
            activeRoute.indexOf('/cards') === 0 ||
            activeRoute === '/notes-review' ||
            activeRoute.indexOf('/notes-review') === 0 ||
            activeRoute === '/practice-review' ||
            activeRoute.indexOf('/practice-review') === 0);
        const isSrsActive = isSrsRootActive || isSrsChildActive;
        const isMockRouteActive =
          it.route === '/mock' && (activeRoute === '/mock' || activeRoute.indexOf('/mock') === 0);
        const hasActiveChild = isSrsChildActive || isMockRouteActive;
        const isActive = isSrs ? isSrsRootActive : activeRoute === it.route;
        const cls = isMobile
          ? `drawer-nav-link ${isActive ? 'active' : ''} ${hasActiveChild ? 'has-active-child' : ''}`
          : `navlink ${isActive ? 'active' : ''} ${hasActiveChild ? 'has-active-child' : ''}`;
        const clickAttr = isMobile ? 'data-ui-click="close-mobile-drawer"' : '';

        let dotHtml = '';
        if (it.route === '/srs') {
          dotHtml = hasDueCards
            ? `<span class="activity-dot${isMobile ? ' u-ml-auto' : ''}" title="Есть темы для повторения"></span>`
            : '';
        } else if (it.route === '/mock') {
          const activeEv = getActiveScheduledEvent();
          if (activeEv && !activeEv.completed && Number(activeEv.date) > Date.now()) {
            const mockDotTitle =
              (runtimeCache.privateProfileData &&
                runtimeCache.privateProfileData.ui &&
                runtimeCache.privateProfileData.ui.sidebarMockDotTitle) ||
              'Активна подготовка к собеседованию';
            dotHtml = `<span class="swr-pulse-dot u-ml-auto" title="${escapeHtmlStr(mockDotTitle)}"></span>`;
          }
        }

        const subListHtml =
          it.route === '/srs'
            ? buildSrsNavSublistHTML(
                isMobile,
                activeRoute,
                isSrsActive,
                isSrsChildActive,
                clickAttr,
                cardSrsStats,
                noteSrsStats,
                pracSrsStats
              )
            : it.route === '/mock'
              ? buildMockNavSublistHTML(isMobile, activeRoute, clickAttr)
              : '';

        if (isMobile) {
          return `<a href="#${it.route}" class="${cls}" ${clickAttr}><div class="u-row u-gap-10">${ICONS[it.icon] || ''}<span>${it.label}</span></div>${dotHtml}</a>${subListHtml}`;
        }
        return `<a href="#${it.route}" class="${cls}" data-route="${it.route}">${ICONS[it.icon] || ''}<span>${it.label}</span>${dotHtml}</a>${subListHtml}`;
      })
      .join('');

    return headerHtml + linksHtml;
  }).join('');
}

// 4. Single Source of Truth for Unified Sidebar Footer HUD
export function buildUnifiedSidebarFootHTML(isMobile) {
  const cdData = getThermodynamicCooldownData();
  const pomoTime = pomoState && pomoState.timeStr ? pomoState.timeStr : '15:00';
  const prefix = isMobile ? 'drawer' : 'sidebar';
  const streakDays = state && state.streak ? state.streak : 0;

  return `
    <div class="sidebar-hud-deck" id="${prefix}-hud-capsule">
      <button class="sidebar-hud-search-btn" id="${prefix}-quick-search-btn" data-open-quick-search="" ${isMobile ? 'data-ui-click="close-mobile-drawer-force"' : ''} type="button" aria-label="Быстрый поиск по темам" title="Быстрый поиск (Ctrl+K)">
        ${ICONS.search}
        <span>Поиск...</span>
      </button>
      <button class="theme-pill-toggle" id="${isMobile ? 'drawer-theme-btn' : 'theme-toggle-d'}" ${isMobile ? 'data-ui-click="toggle-theme"' : ''} role="switch" aria-checked="true" aria-label="Сменить тему оформления" title="Сменить тему оформления">
        <span class="theme-pill-track">
          <span class="theme-pill-icon theme-pill-sun" aria-hidden="true">${ICONS.sun}</span>
          <span class="theme-pill-icon theme-pill-moon" aria-hidden="true">${ICONS.moon}</span>
          <span class="theme-pill-thumb" aria-hidden="true"></span>
        </span>
      </button>
      <button class="icon-btn-compact sidebar-settings-btn btn-ghost" id="${prefix}-settings-btn" data-open-settings-modal="" ${isMobile ? 'data-ui-click="close-mobile-drawer-force"' : ''} type="button" title="Настройки" aria-label="Настройки">${ICONS.settings}</button>
      <div class="cooldown-pill sidebar-deck-cell ${cdData.cssClass}" id="${prefix}-cooldown-pill" style="cursor:default;${cdData.pillStyle || ''}">
        <span id="${prefix}-cooldown-label">${cdData.labelHtml}</span>
        <div class="glass-hud-tooltip">
          <div class="tooltip-tag" style="color:${cdData.tagColor};">${cdData.tooltipTag}</div>
          ${cdData.tooltipDesc ? `<div class="tooltip-body">${cdData.tooltipDesc}</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

export function renderNav() {
  const isMobViewport = globalThis.window?.innerWidth > 0 && window.innerWidth <= 880;
  const desk = document.getElementById('nav-desktop');
  const heroBox = document.getElementById('sidebar-hero-action-container');
  if (!isMobViewport) {
    runtimeCache.desktopSidebarNeedsSync = false;
    if (heroBox) {
      const nextHeroHtml = renderDominantHeroCard(false);
      if (heroBox.__lastHtml !== nextHeroHtml) {
        heroBox.__lastHtml = nextHeroHtml;
        renderTrustedHtml(heroBox, nextHeroHtml);
      }
    }
    if (desk) {
      const nextDeskHtml = renderUnifiedNavLinks(false);
      if (desk.__lastHtml !== nextDeskHtml) {
        desk.__lastHtml = nextDeskHtml;
        renderTrustedHtml(desk, nextDeskHtml);
      }
      updateSidebarLevelBadge();

      // Update Streak in compact footer
      const streakNumEl = document.getElementById('streak-num-d');
      if (streakNumEl) {
        streakNumEl.textContent = state.streak ? state.streak : 0;
      }

      // Cooldown pill SSOT (Плавная термодинамическая интерполяция каждого 1%)
      updateThermodynamicPills();
    }
  } else {
    runtimeCache.desktopSidebarNeedsSync = true;
    const streakNumEl = document.getElementById('streak-num-d');
    if (streakNumEl) {
      streakNumEl.textContent = state.streak ? state.streak : 0;
    }
    updateThermodynamicPills();
    if (!runtimeCache.desktopNavResizeBound && globalThis.window && globalThis.window?.addEventListener) {
      runtimeCache.desktopNavResizeBound = true;
      window.addEventListener('resize', function () {
        if (window.innerWidth > 880 && runtimeCache.desktopSidebarNeedsSync) {
          runtimeCache.desktopSidebarNeedsSync = false;
          renderNav();
        }
      });
    }
  }

  const mobItems = NAV_ITEMS.filter((it) => it.mobileTab);
  const cardSrsStatsMob = getSpacedRepetitionStats();
  const noteSrsStatsMob = getNoteSpacedRepetitionStats();
  const pracSrsStatsMob = getPracticeSrsStats('all');
  const cardsDueCountMob = Number(cardSrsStatsMob.dueTodayCardsCount) || 0;
  const notesDueCountMob = Number(noteSrsStatsMob.dueCount) || 0;
  const pracDueCountMob = Number(pracSrsStatsMob.availableToday) || 0;
  const hasDueMob = cardsDueCountMob > 0 || notesDueCountMob > 0 || pracDueCountMob > 0;

  function isMobTabActive(itRoute) {
    const h = location.hash || '';
    if (itRoute === '/') return !h || h === '#/' || h === '#/dashboard';
    if (itRoute === '/srs') {
      return (
        h.startsWith('#/srs') ||
        h.startsWith('#/interval') ||
        h.startsWith('#/cards') ||
        h.startsWith('#/notes-review') ||
        h.startsWith('#/practice-review')
      );
    }
    return h.startsWith('#' + itRoute);
  }

  document.querySelectorAll('.tabbar').forEach((tb) => {
    const existingItems = tb.querySelectorAll('.tabbar__item');
    const canPatchInPlace =
      existingItems.length === mobItems.length &&
      existingItems.length > 0 &&
      Array.prototype.every.call(existingItems, function (el, idx) {
        return el && el.classList && el.getAttribute?.('data-route') === mobItems[idx].route;
      });
    if (canPatchInPlace) {
      mobItems.forEach(function (it, idx) {
        const el = existingItems[idx];
        const act = isMobTabActive(it.route);
        el.classList.toggle('active', Boolean(act));
        if (it.hasDueDot) {
          const iconWrap = el.querySelector('.tabbar__icon-wrap');
          const curDot = el.querySelector('.tabbar__due-dot');
          if (hasDueMob && !curDot && iconWrap && globalThis.document && globalThis.document?.createElement) {
            const dot = document.createElement('span');
            dot.className = 'tabbar__due-dot';
            dot.title = 'Есть темы для повторения';
            iconWrap.appendChild(dot);
          } else if (!hasDueMob && curDot && curDot?.remove) {
            curDot.remove();
          }
        }
      });
      return;
    }
    renderTrustedHtml(
      tb,
      mobItems
        .map((it) => {
          const lbl = it.shortLabel || it.label;
          const act = isMobTabActive(it.route);
          const dotHtml =
            it.hasDueDot && hasDueMob ? '<span class="tabbar__due-dot" title="Есть темы для повторения"></span>' : '';
          return `<a href="#${it.route}" class="tabbar__item ${act ? 'active' : ''}" data-route="${it.route}">
        <span class="tabbar__icon-wrap">${ICONS[it.icon] || ICONS.dot}${dotHtml}</span>
        <span>${lbl}</span>
      </a>`;
        })
        .join('')
    );
  });
}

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
  let level = 'Старт';
  if (mCount >= 80) level = 'Middle';
  else if (mCount >= 50) level = 'Junior+';
  else if (mCount >= 25) level = 'Junior 2';
  else if (mCount >= 10) level = 'Junior 1';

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

export function init_ui_navigation_0() {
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
