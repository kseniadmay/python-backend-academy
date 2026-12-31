import { PY_MASTERY } from '../../data/tracks_bridge.js';
import { currentRoute, registerNavRenderer } from '../core/app_bus.js';
import { ICONS, NAV_ITEMS, UNIFIED_NAV_SECTIONS } from '../core/constants.js';
import { formatDurationHuman } from '../core/date_utils.js';
import { html, joinHtml, renderHtml, safeAttr } from '../core/html.js';
import { getIdeSolvedMap } from '../core/persistence.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state, techInterviewState } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { getEchelonProgress, getOrderedEchelons } from '../domain/echelons.js';
import { getNoteSpacedRepetitionStats } from '../domain/note_srs.js';
import { getPracticeSrsStats } from '../domain/practical_srs.js';
import { collectDueCardsQueue, getSpacedRepetitionStats, getSrsDailyProgressData } from '../domain/srs.js';
import { getThermodynamicCooldownData } from '../domain/srs_thermo.js';
import { getActiveScheduledEvent } from '../domain/tech_interview_lessons.js';
import { loadTechInterviewState } from '../domain/tech_interview_srs.js';
import {
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  getSkillMP,
  getTrackForSkill,
  isDeckCompleted,
  PY_SKILLS_BY_ID,
  skillHasIdeTasks,
} from '../domain/tracks.js';
import { todayXp } from '../domain/tracks_gamification.js';
import { getCleanSkillFids } from '../domain/tracks_utils.js';
import { updateThermodynamicPills } from './srs_header_ui.js';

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
        (/** @type {import('../types.d.ts').SkillObj} */ s) =>
          (!state.mastered || !state.mastered.includes(s.id)) && getSkillMP(s.id) < 100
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

/**
 * @param {import('../types.d.ts').SkillObj | null} focusTargetSk
 * @param {string} activeUnitId
 * @param {Record<string, string>} dashSolvedMap
 * @param {boolean} isNewbie
 * @param {string} lessonDirectRoute
 */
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
      /** @type {Record<string, any> | undefined} */ (state.unitTests)?.[activeUnitId]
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

  /** @type {import('../types.d.ts').SkillObj[]} */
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
      secondaryHtml: html`Или продолжить урок: <b>${cleanSkillTitle}</b>`,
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

/** @param {boolean=} isMobile */
export function renderDominantHeroCard(isMobile) {
  const d = getDominantHeroCardData();
  const clickAttr = isMobile ? safeAttr('data-ui-click', 'close-mobile-drawer') : '';
  return html`
    <div class="card-laser c-hero-card--base${isMobile ? ' c-hero-card--mob' : ''}">
      <div class="top-meta-row${isMobile ? ' u-mb-4-sm' : ''}">
        <span class="step-pill"><span class="pulse-dot"></span></span>
        <span class="eta-chip">${d.eta}</span>
      </div>
      <div class="card-mission-title${isMobile ? ' c-hero-title--mob' : ''}">${d.title}</div>
      <a href="${d.href}"${clickAttr} class="dominant-btn c-hero-btn--base${isMobile ? ' c-hero-btn--mob' : ''}" title="${d.tip}">
        <span>${d.btnText}</span>
      </a>
    </div>
  `;
}

/**
 * @param {boolean} isMobile
 * @param {string} activeRoute
 * @param {boolean} isSrsActive
 * @param {boolean} isSrsChildActive
 * @param {any} clickAttr
 * @param {any} cardSrsStats
 * @param {any} noteSrsStats
 * @param {any} pracSrsStats
 */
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
      ? html`<span class="nav-sub-breath-dot" title="Есть карточки для повторения"></span>`
      : '';
  const notesDotHtml =
    (Number(noteSrsStats.dueCount) || 0) > 0
      ? html`<span class="nav-sub-breath-dot" title="Есть конспекты для повторения"></span>`
      : '';
  const practiceDotHtml =
    (Number(pracSrsStats.availableToday) || 0) > 0
      ? html`<span class="nav-sub-breath-dot" title="Есть задачи для повторения"></span>`
      : '';

  return html`
    <div class="nav-sub-list ${isSrsActive ? 'has-active-child' : ''}" id="${isMobile ? 'drawer' : 'sidebar'}-srs-sublist">
      <a href="#/practice-review" class="nav-sub-item ${isPracticeReviewActive ? 'active' : ''}" data-route="/practice-review" data-srs-subtab="practice"${clickAttr}><span>Практика</span>${practiceDotHtml}</a>
      <a href="#/cards" class="nav-sub-item ${isCardsActive ? 'active' : ''}" data-route="/cards" data-srs-subtab="cards"${clickAttr}><span>Карточки</span>${cardsDotHtml}</a>
      <a href="#/notes-review" class="nav-sub-item ${isNotesActive ? 'active' : ''}" data-route="/notes-review" data-srs-subtab="notes"${clickAttr}><span>Конспекты</span>${notesDotHtml}</a>
    </div>`;
}

/**
 * @param {boolean} isMobile
 * @param {string} activeRoute
 * @param {any} clickAttr
 */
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
  return html`
    <div class="nav-sub-list ${isMockRouteActive ? 'has-active-child' : ''}" id="${isMobile ? 'drawer' : 'sidebar'}-mock-sublist">
      <a href="#/mock/hr" class="nav-sub-item ${isMockRouteActive && curMode === 'hr' ? 'active' : ''}" data-route="/mock/hr" data-screening-mode="hr"${clickAttr}><span>HR-скрининг</span></a>
      <a href="#/mock/tech" class="nav-sub-item ${isMockRouteActive && curMode === 'tech' ? 'active' : ''}" data-route="/mock/tech" data-screening-mode="tech"${clickAttr}><span>Техническое интервью</span></a>
    </div>`;
}

/**
 * @param {boolean=} isMobile
 * @param {string | null=} curRoute
 */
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

  return joinHtml(
    UNIFIED_NAV_SECTIONS.map((section) => {
      const headerHtml = section.title
        ? isMobile
          ? html`<div class="drawer-nav-section-title">${section.title}</div>`
          : html`<div class="nav-group-label">${section.title}</div>`
        : '';

      const linksHtml = section.routes.map((r) => {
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
        const clickAttr = isMobile ? safeAttr('data-ui-click', 'close-mobile-drawer') : '';

        /** @type {import('../core/html.js').TrustedHtml | string} */
        let dotHtml = '';
        if (it.route === '/srs') {
          dotHtml = hasDueCards
            ? html`<span class="activity-dot${isMobile ? ' u-ml-auto' : ''}" title="Есть темы для повторения"></span>`
            : '';
        } else if (it.route === '/mock') {
          const activeEv = getActiveScheduledEvent();
          if (activeEv && !activeEv.completed && Number(activeEv.date) > Date.now()) {
            const mockDotTitle =
              (runtimeCache.privateProfileData &&
                runtimeCache.privateProfileData.ui &&
                runtimeCache.privateProfileData.ui.sidebarMockDotTitle) ||
              'Активна подготовка к собеседованию';
            dotHtml = html`<span class="swr-pulse-dot u-ml-auto" title="${mockDotTitle}"></span>`;
          }
        }

        const subListHtml =
          it.route === '/srs'
            ? buildSrsNavSublistHTML(
                Boolean(isMobile),
                activeRoute,
                isSrsActive,
                isSrsChildActive,
                clickAttr,
                cardSrsStats,
                noteSrsStats,
                pracSrsStats
              )
            : it.route === '/mock'
              ? buildMockNavSublistHTML(Boolean(isMobile), activeRoute, clickAttr)
              : '';

        const iconPart = /** @type {Record<string, any>} */ (ICONS)[it.icon] || '';
        if (isMobile) {
          return html`<a href="#${it.route}" class="${cls}"${clickAttr}><div class="u-row u-gap-10">${iconPart}<span>${it.label}</span></div>${dotHtml}</a>${subListHtml}`;
        }
        return html`<a href="#${it.route}" class="${cls}" data-route="${it.route}">${iconPart}<span>${it.label}</span>${dotHtml}</a>${subListHtml}`;
      });

      return html`${headerHtml}${linksHtml}`;
    })
  );
}

// 4. Single Source of Truth for Unified Sidebar Footer HUD
/** @param {boolean=} isMobile */
export function buildUnifiedSidebarFootHTML(isMobile) {
  const cdData = getThermodynamicCooldownData();
  const prefix = isMobile ? 'drawer' : 'sidebar';
  const closeForceAttr = isMobile ? safeAttr('data-ui-click', 'close-mobile-drawer-force') : '';
  const themeClickAttr = isMobile ? safeAttr('data-ui-click', 'toggle-theme') : '';

  return html`
    <div class="sidebar-hud-deck" id="${prefix}-hud-capsule">
      <button class="sidebar-hud-search-btn" id="${prefix}-quick-search-btn" data-open-quick-search=""${closeForceAttr} type="button" aria-label="Быстрый поиск по темам" title="Быстрый поиск (Ctrl+K)">
        ${ICONS.search}
        <span>Поиск...</span>
      </button>
      <button class="theme-pill-toggle" id="${isMobile ? 'drawer-theme-btn' : 'theme-toggle-d'}"${themeClickAttr} role="switch" aria-checked="true" aria-label="Сменить тему оформления" title="Сменить тему оформления">
        <span class="theme-pill-track">
          <span class="theme-pill-icon theme-pill-sun" aria-hidden="true">${ICONS.sun}</span>
          <span class="theme-pill-icon theme-pill-moon" aria-hidden="true">${ICONS.moon}</span>
          <span class="theme-pill-thumb" aria-hidden="true"></span>
        </span>
      </button>
      <button class="icon-btn-compact sidebar-settings-btn btn-ghost" id="${prefix}-settings-btn" data-open-settings-modal=""${closeForceAttr} type="button" title="Настройки" aria-label="Настройки">${ICONS.settings}</button>
      <div class="cooldown-pill sidebar-deck-cell ${cdData.cssClass}" id="${prefix}-cooldown-pill" style="cursor:default;${cdData.pillStyle || ''}">
        <span id="${prefix}-cooldown-label">${cdData.labelHtml}</span>
        <div class="glass-hud-tooltip">
          <div class="tooltip-tag" style="color:${cdData.tagColor};">${cdData.tooltipTag}</div>
          ${cdData.tooltipDesc ? html`<div class="tooltip-body">${cdData.tooltipDesc}</div>` : ''}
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
      const nextHeroStr = String(nextHeroHtml);
      const heroBoxAny = /** @type {any} */ (heroBox);
      if (heroBoxAny.__lastHtml !== nextHeroStr) {
        heroBoxAny.__lastHtml = nextHeroStr;
        renderHtml(heroBox, nextHeroHtml);
      }
    }
    if (desk) {
      const nextDeskHtml = renderUnifiedNavLinks(false);
      const nextDeskStr = String(nextDeskHtml);
      const deskAny = /** @type {any} */ (desk);
      if (deskAny.__lastHtml !== nextDeskStr) {
        deskAny.__lastHtml = nextDeskStr;
        renderHtml(desk, nextDeskHtml);
      }
      updateSidebarLevelBadge();

      // Update Streak in compact footer
      const streakNumEl = document.getElementById('streak-num-d');
      if (streakNumEl) {
        streakNumEl.textContent = String(state.streak ? state.streak : 0);
      }

      // Cooldown pill SSOT (Плавная термодинамическая интерполяция каждого 1%)
      updateThermodynamicPills();
    }
  } else {
    runtimeCache.desktopSidebarNeedsSync = true;
    const streakNumEl = document.getElementById('streak-num-d');
    if (streakNumEl) {
      streakNumEl.textContent = String(state.streak ? state.streak : 0);
    }
    updateThermodynamicPills();
    if (!runtimeCache.desktopNavResizeBound && globalThis.window && 'addEventListener' in window) {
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

  /** @param {string} itRoute */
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
          if (hasDueMob && !curDot && iconWrap && globalThis.document && 'createElement' in document) {
            const dot = document.createElement('span');
            dot.className = 'tabbar__due-dot';
            dot.title = 'Есть темы для повторения';
            iconWrap.appendChild(dot);
          } else if (!hasDueMob && curDot) {
            curDot.remove();
          }
        }
      });
      return;
    }
    renderHtml(
      tb,
      joinHtml(
        mobItems.map((it) => {
          const lbl = it.shortLabel || it.label;
          const act = isMobTabActive(it.route);
          const dotHtml =
            it.hasDueDot && hasDueMob
              ? html`<span class="tabbar__due-dot" title="Есть темы для повторения"></span>`
              : '';
          return html`<a href="#${it.route}" class="tabbar__item ${act ? 'active' : ''}" data-route="${it.route}">
        <span class="tabbar__icon-wrap">${/** @type {Record<string, any>} */ (ICONS)[it.icon] || ICONS.dot}${dotHtml}</span>
        <span>${lbl}</span>
      </a>`;
        })
      )
    );
  });
}

export { buildSevenDayHeatmapHTML, renderSprintRightRail } from './navigation_rail.js';

registerNavRenderer(renderNav);
