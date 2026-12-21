import { playSound } from '../core/audio.js';
import { ICONS } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { countSolvedIdeTasks, getIdeSolvedMap, saveState } from '../core/persistence.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { state } from '../core/store.js';
import { getEchelonProgress } from '../domain/echelons.js';
import { hasDeckCardAt } from '../domain/track_loader.js';
import {
  ALL_DECKS_COMBINED,
  getOrderedEchelons,
  getSkillMP,
  getTrackForSkill,
  pluralizeRuCards,
} from '../domain/tracks.js';
import { getDominantHeroCardData } from '../ui/navigation.js';
import { firstOpenNode, render, renderDashboardMasteryWidgetHTML, stageProgress } from './router.js';
import { calculateKhanMastery } from './skill_matrix.js';
import { renderScreeningBannerHTML } from './tech_interview_view.js';

export function _v0_viewDashboard() {
  const p = stageProgress();

  const next = firstOpenNode();

  const streakMsg =
    state.streak <= 1
      ? 'Первый день на дереве — дальше только легче.'
      : `${state.streak} дней подряд — не разрывай цепочку.`;

  return `

    <div class="container">

      ${renderScreeningBannerHTML()}

      <div class="hero">

        <div class="hero__eyebrow meta">С возвращением</div>

        <h1>${streakMsg}</h1>

        <div class="hero__row">

          <div><div class="hero__stat-num">${state.streak}</div><div class="hero__stat-label">дней подряд</div></div>

          <div class="stat-row">

            <div class="stat-chip">${ICONS.check}<b>${p.mastered}</b>&nbsp;пройдено</div>

            <div class="stat-chip">${ICONS.dot}<b>${p.available}</b>&nbsp;доступно</div>

            <div class="stat-chip">${ICONS.lock}<b>${p.locked}</b>&nbsp;закрыто</div>

          </div>

        </div>

        ${
          next
            ? `<a href="#/topic/${next.id}" class="btn btn-primary">Продолжить: ${next.title} ${ICONS.arrowRight}</a>`
            : `<a href="#/map" class="btn btn-primary">Открыть карту навыков ${ICONS.arrowRight}</a>`
        }

      </div>

      ${renderDashboardMasteryWidgetHTML()}

    </div>`;
}

function pluralizeRuTopics(n) {
  const rem = Math.abs(Number(n) || 0) % 100;
  const last = rem % 10;
  if (rem >= 11 && rem <= 19) return 'тем';
  if (last === 1) return 'тема';
  if (last >= 2 && last <= 4) return 'темы';
  return 'тем';
}

export function renderDashProgressBarHTML(pct) {
  return `<div class="dash-progress"><div class="dash-progress__fill${pct <= 0 ? ' is-zero' : ''}" style="width:${pct}%;"></div></div>`;
}

function buildDashboardHorizonHTML(d) {
  const echTier = d.activeEchProg ? d.activeEchProg.tier : 1;
  const echTitle = d.activeEchProg ? escapeHtmlStr(d.activeEchProg.shortTitle || '') : 'Старт';
  const echPct = d.activeEchProg ? Number(d.activeEchProg.pct) || 0 : 0;

  const horizonEchelons = getOrderedEchelons()
    .map((e) => getEchelonProgress(e.id))
    .filter((p) => p && !p.isInDevelopment && p.totalSkills > 0);

  const remainingInEch = d.activeEchProg
    ? Math.max(0, (Number(d.activeEchProg.totalSkills) || 0) - (Number(d.activeEchProg.masteredCount) || 0))
    : 0;
  const horizonRemainingText = d.activeEchProg
    ? remainingInEch > 0
      ? `Осталось ${remainingInEch} ${pluralizeRuTopics(remainingInEch)} до закрытия эшелона`
      : 'Эшелон закрыт ✓'
    : '';

  const horizonNodesHTML = horizonEchelons
    .map((p) => {
      const isDone = p.pct >= 100;
      const isCur = !isDone && d.activeEchProg && p.id === d.activeEchProg.id;
      const shortName = escapeHtmlStr(p.shortTitle || p.title || 'Эшелон ' + p.tier);
      const mark = isDone ? '✓' : isCur ? '●' : 'Э' + p.tier;
      return `
        <a href="#/map" class="dash-horizon__node${isDone ? ' is-done' : isCur ? ' is-current' : ''}">
          <div class="dash-horizon__node-top">
            <span class="dash-horizon__node-name"><span class="dash-horizon__node-mark" aria-hidden="true">${mark}</span><span>${shortName}</span></span>
            <span class="dash-horizon__node-pct">${p.pct > 0 ? p.pct + '%' : '—'}</span>
          </div>
          ${renderDashProgressBarHTML(p.pct)}
        </a>`;
    })
    .join('');

  return `
    <div class="dash-glass dash-horizon">
      <div class="dash-horizon__head">
        <div class="dash-rhythm__left">
          <span class="dash-rhythm__rank">${escapeHtmlStr(d.readinessRank)}</span>
          ${d.activeEchProg ? `<span class="dash-rhythm__ech-pill">Эшелон ${echTier} · ${echTitle} <b>${echPct}%</b></span>` : ''}
        </div>
        ${horizonRemainingText ? `<span class="dash-horizon__remaining">${horizonRemainingText}</span>` : ''}
      </div>
      ${horizonNodesHTML ? `<div class="dash-horizon__rail" style="--ech-count:${Math.max(1, Math.min(6, horizonEchelons.length))};">${horizonNodesHTML}</div>` : ''}
    </div>`;
}

function buildDashboardRhythmStripHTML(d) {
  const xpByDate = state && state.dailyXpByDate && typeof state.dailyXpByDate === 'object' ? state.dailyXpByDate : {};
  const last7Days = [];
  let hasRealHistory = false;
  const nowDate = new Date();
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - i);
    const iso =
      dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
    const xpVal = Number(xpByDate[iso]) || 0;
    if (xpVal > 0) hasRealHistory = true;
    last7Days.push({ iso, xp: xpVal });
  }
  const streakLitCount = Math.min(7, Math.max(0, d.streakDays));
  return last7Days
    .map((day, idx) => {
      if (hasRealHistory) {
        const cls = day.xp >= d.dailyGoal ? ' is-goal' : day.xp > 0 ? ' is-hit' : '';
        return `<span class="dash-rhythm-cell${cls}" title="${day.iso}: ${day.xp} XP"></span>`;
      }
      return `<span class="dash-rhythm-cell${streakLitCount > 0 && idx >= 7 - streakLitCount ? ' is-hit' : ''}"></span>`;
    })
    .join('');
}

function computeDashboardCapitalStats() {
  const capRev = runtimeCache.stateRevision || 1;
  const solvedIdeMap = getIdeSolvedMap();
  const totalIdeTasks = Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 404;
  const capMemo = runtimeCache.dashCapitalMemo || null;
  if (
    capMemo &&
    capMemo.rev === capRev &&
    capMemo.solvedRef === solvedIdeMap &&
    capMemo.totalIdeTasks === totalIdeTasks
  ) {
    return capMemo;
  }
  const srsMap = state && state.cardSrs && typeof state.cardSrs === 'object' ? state.cardSrs : {};
  const cardRatingsMap = state && state.cardRatings && typeof state.cardRatings === 'object' ? state.cardRatings : {};
  const decksPool = ALL_DECKS_COMBINED || {};
  const hasDecksPool = Object.keys(decksPool).length > 0;
  const knownCardsSet = new Set();
  const studiedCardsSet = new Set();
  const cardExistsInDecks = (k) => {
    if (!hasDecksPool) return true;
    const parts = k.split(':');
    const did = parts[0];
    const cIdx = parseInt(parts[1], 10);
    return hasDeckCardAt(decksPool[did], cIdx);
  };
  Object.keys(srsMap).forEach((k) => {
    const item = srsMap[k];
    if (item && typeof item === 'object' && cardExistsInDecks(k)) {
      studiedCardsSet.add(k);
      const rVal = Number(cardRatingsMap[k]) || 0;
      if (rVal >= 3 || Number(item.reps) >= 1 || Number(item.interval) >= 1 || Number(item.stability) > 0)
        knownCardsSet.add(k);
    }
  });
  Object.keys(cardRatingsMap).forEach((k) => {
    const rVal = Number(cardRatingsMap[k]) || 0;
    if (rVal > 0 && cardExistsInDecks(k)) {
      studiedCardsSet.add(k);
      if (rVal >= 3) knownCardsSet.add(k);
    }
  });
  const res = {
    rev: capRev,
    solvedRef: solvedIdeMap,
    totalIdeTasks,
    knownCardsCount: knownCardsSet.size,
    studiedCardsCount: studiedCardsSet.size,
    solvedIdeCount: countSolvedIdeTasks(solvedIdeMap),
  };
  runtimeCache.dashCapitalMemo = res;
  return res;
}

function buildDashboardTracksSectionHTML() {
  const trackDefs = [
    { key: 'python', name: 'Python Core', baseRole: 'Фундамент' },
    { key: 'web', name: 'Web & HTTP', baseRole: 'Фундамент' },
    { key: 'backend', name: 'FastAPI & DRF', baseRole: 'Следующий этап' },
    { key: 'databases', name: 'SQL и БД', baseRole: 'Следующий этап' },
    { key: 'algorithms', name: 'Алгоритмы', baseRole: 'Следующий этап' },
    { key: 'architecture', name: 'Архитектура', baseRole: 'Следующий этап' },
    { key: 'infra', name: 'Docker & Инфра', baseRole: 'Следующий этап' },
  ];
  const tracksWithPct = trackDefs.map((tr) => {
    const stat = calculateKhanMastery(tr.key);
    const pct = Number(stat.pct) || 0;
    const mastered = Number(stat.m) || 0;
    const total = Number(stat.total) || 0;
    const role = pct >= 100 ? 'Закрыто' : pct >= 60 ? 'Фундамент' : pct > 0 ? 'В фокусе' : tr.baseRole;
    const genWord = total % 10 === 1 && total % 100 !== 11 ? 'темы' : 'тем';
    return { ...tr, pct, role, countLabel: total > 0 ? `${mastered} из ${total} ${genWord}` : '—' };
  });
  const curFilter = runtimeCache.dashTrackFilter || 'all';
  const filteredTracks = tracksWithPct.filter((tr) =>
    curFilter === 'high' ? tr.pct >= 60 : curFilter === 'active' ? tr.pct < 60 : true
  );
  const tracksHTML =
    filteredTracks.length > 0
      ? filteredTracks
          .map(
            (tr) => `
          <a href="#/map" data-ui-track="${tr.key}" class="dash-glass dash-track-item">
            <div class="dash-track-item__top">
              <span class="dash-track-item__name">${tr.name}</span>
              <span class="dash-track-item__pct${tr.pct > 0 ? ' is-pos' : ''}">${tr.pct > 0 ? tr.pct + '%' : '—'}</span>
            </div>
            ${renderDashProgressBarHTML(tr.pct)}
            <div class="dash-track-item__sub"><span class="dash-track-item__role">${tr.role}</span><span class="dash-track-item__count">${tr.countLabel}</span></div>
          </a>`
          )
          .join('')
      : `<div class="dash-glass" style="grid-column:1/-1;padding:16px;font-size:0.82rem;color:var(--dash-muted);text-align:center;">В этой категории пока нет направлений — продолжай текущий маршрут.</div>`;

  return `
    <div class="dash-tracks-wrap">
      <div class="dash-tracks-head">
        <span class="dash-tracks__title">Направления бэкенда</span>
        <div class="dash-tabs" role="group" aria-label="Фильтр направлений">
          <button type="button" class="dash-tab-btn${curFilter === 'all' ? ' is-active' : ''}" aria-pressed="${curFilter === 'all' ? 'true' : 'false'}" data-ui-click="set-dash-track-filter" data-ui-arg="all">Все (7)</button>
          <button type="button" class="dash-tab-btn${curFilter === 'high' ? ' is-active' : ''}" aria-pressed="${curFilter === 'high' ? 'true' : 'false'}" data-ui-click="set-dash-track-filter" data-ui-arg="high">Освоено &gt; 60%</button>
          <button type="button" class="dash-tab-btn${curFilter === 'active' ? ' is-active' : ''}" aria-pressed="${curFilter === 'active' ? 'true' : 'false'}" data-ui-click="set-dash-track-filter" data-ui-arg="active">В процессе</button>
        </div>
      </div>
      <div class="dash-tracks">${tracksHTML}</div>
    </div>`;
}

export function viewDashboard() {
  const d = getDominantHeroCardData();
  const cap = computeDashboardCapitalStats();
  const solvedIdePct =
    cap.totalIdeTasks > 0 ? Math.min(100, Math.round((cap.solvedIdeCount / cap.totalIdeTasks) * 100)) : 0;
  const capitalPct =
    cap.studiedCardsCount > 0
      ? Math.min(100, Math.round((cap.knownCardsCount / cap.studiedCardsCount) * 100))
      : solvedIdePct;

  const goalMult = d.dailyGoal > 0 ? Math.floor(d.tXp / d.dailyGoal) : 0;
  const goalStatusText =
    d.goalPct >= 100
      ? goalMult >= 2
        ? `Цель дня закрыта · ×${goalMult}`
        : 'Цель дня закрыта ✓'
      : `${d.tXp} из ${d.dailyGoal} XP сегодня`;

  const stagesHTML = !d.isSrs
    ? `<div class="dash-stages${d.stages.length === 3 ? ' dash-stages--3' : ''}">${d.stages
        .map((st, idx) => {
          const upperLabel =
            st.key === 'theory'
              ? 'ТЕОРИЯ'
              : st.key === 'cards'
                ? 'КАРТОЧКИ'
                : st.key === 'practice'
                  ? 'ПРАКТИКА'
                  : 'ЗАЧЁТ';
          return `<a href="${st.href}" class="dash-stage-pill${st.done ? ' is-done' : st.active ? ' is-active' : ''}"><span>${st.done ? '✓' : st.active ? '●' : '○'}</span><span>${String(idx + 1).padStart(2, '0')} ${upperLabel}</span></a>`;
        })
        .join('')}</div>`
    : '';

  const moduleRowsHTML = d.curUnitSkills
    .map((sk, idx) => {
      const skTitle = String(sk.title || '')
        .replace(/^[\d.]+\s*[:·•-]\s*/i, '')
        .replace(/^[·•-]\s*/, '')
        .replace(/\s*\([^)]*\)\s*$/, '')
        .trim();
      const isDone = getSkillMP(sk.id) >= 100;
      const isCur = d.focusTargetSk && sk.id === d.focusTargetSk.id;
      const trk = getTrackForSkill(sk.id);
      const skHref = trk ? `#${trk.routePrefix}/skill/${sk.id}` : `#/lesson/${sk.id}`;
      return `<a href="${skHref}" class="dash-spoiler__row${isCur ? ' is-cur' : ''}"><span>${idx + 1}. ${escapeHtmlStr(skTitle)}</span><span class="c-dash-spoiler-mark${isDone || isCur ? ' c-dash-spoiler-mark--active' : ''}">${isDone ? '✓' : isCur ? '●' : '○'}</span></a>`;
    })
    .join('');

  const heroSub = d.isSrs && d.srsDue > 15 ? 'Спокойный мини-спринт из 15 карточек — остальное подождёт' : d.sub;
  const ctaLabel = d.isSrs && d.srsDue > 15 ? 'Начать спринт (15)' : d.dashBtnText || 'Продолжить';

  return `
    <div class="container dashboard-container dash-stage">
      ${buildDashboardHorizonHTML(d)}
      <div class="dash-glass dash-dock">
        <a href="#/path" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Ритм</span>
            <span class="dash-dock__val dash-dock__val--amber">${d.streakDays}<em> ${d.streakDays > 0 ? 'дн. подряд' : 'дн.'}</em></span>
          </div>
          <div class="dash-rhythm-strip" role="img" aria-label="Активность за 7 дней">${buildDashboardRhythmStripHTML(d)}</div>
          <div class="dash-dock__sub">${d.streakDays > 0 ? 'Серия активности · последние 7 дн.' : 'Сделай первый шаг сегодня'}</div>
        </a>
        <a href="${d.lessonDirectRoute}" class="dash-dock__col${d.goalPct >= 100 ? ' is-goal-done' : ''}">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Итог дня</span>
            <span class="dash-dock__val${d.tXp > 0 ? ' dash-dock__val--accent' : ''}">${d.tXp}<em> XP</em></span>
          </div>
          ${renderDashProgressBarHTML(d.goalPct)}
          <div class="dash-dock__sub">${goalStatusText}</div>
        </a>
        <a href="#/practice" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Освоенный капитал</span>
            <span class="dash-dock__val dash-dock__val--accent">${cap.knownCardsCount}<em> ${pluralizeRuCards(cap.knownCardsCount)}</em></span>
          </div>
          ${renderDashProgressBarHTML(capitalPct)}
          <div class="dash-dock__sub">Zen IDE: ${cap.solvedIdeCount} из ${cap.totalIdeTasks} задач</div>
        </a>
      </div>
      <div class="dash-card ${d.isSrs ? 'dash-card--srs' : ''}">
        <div class="dash-eyebrow"><span class="pulse-dot ${d.isSrs ? 'dash-dot--amber' : ''}" aria-hidden="true"></span><span>${escapeHtmlStr(d.eyebrow)}</span></div>
        <h1 class="dash-title">${escapeHtmlStr(d.dashTitle)}</h1>
        <p class="dash-sub">${escapeHtmlStr(heroSub)}</p>
        ${stagesHTML}
        ${d.pct > 0 ? `<div class="dash-progress-row"><div class="dash-progress" role="progressbar" aria-valuenow="${d.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Прогресс"><div class="dash-progress__fill" style="width:${d.pct}%;"></div></div><span class="dash-progress-pct">${d.pct}%</span></div>` : ''}
        <div class="dash-cta-row">
          <a href="${d.href}" class="dominant-btn btn-dominant-cta cocoon-focus-cta dash-cta" title="${escapeHtmlStr(d.tip)}"><span>${escapeHtmlStr(ctaLabel)}</span></a>
          <a href="${d.secondaryHref}" class="dash-secondary">${d.secondaryHtml}</a>
        </div>
      </div>
      ${
        d.curUnitSkills.length > 0
          ? `<details class="dash-glass dash-spoiler" ${state.dashAccordionOpen ? 'open' : ''} ontoggle="state.dashAccordionOpen = this.open; try{saveState(state);}catch(e){ globalThis.console?.warn?.('[academy]', e); }">
          <summary>
            <span class="dash-spoiler__title"><span class="dash-spoiler__chev" aria-hidden="true">▸</span><span>Темы модуля: ${escapeHtmlStr(d.cleanUnitTitle)}</span></span>
            <span class="dash-spoiler__meta"><span>${d.unitDoneCount} из ${d.unitTotal}</span><a href="#/path" class="dash-spoiler__path" data-ui-stop="1">Путь обучения</a></span>
          </summary>
          <div class="dash-spoiler__list">${moduleRowsHTML}</div>
        </details>`
          : ''
      }
      ${buildDashboardTracksSectionHTML()}
    </div>`;
}

export function showEchelonTriumphModal() {
  const b = document.getElementById('echelon-triumph-modal-backdrop');
  if (b) {
    b.style.display = 'flex';
    playSound('mastery');
  }
}

export function closeEchelonTriumphModal() {
  const b = document.getElementById('echelon-triumph-modal-backdrop');
  if (b) b.style.display = 'none';
}

export function setDashTrackFilter(filter) {
  runtimeCache.dashTrackFilter = filter || 'all';
  render();
}

export function toggleDashAccordion(forceState, triggerEl) {
  const acc = document.querySelector('.dash-accordion');
  if (!acc) return;
  const isOpen = acc.hasAttribute('open');
  const willOpen = typeof forceState === 'boolean' ? forceState : !isOpen;
  if (willOpen) acc.setAttribute('open', '');
  else acc.removeAttribute('open');
  state.dashAccordionOpen = willOpen;
  try {
    saveState(state);
  } catch (err) {
    logRuntimeWarning('dashboard:accordion', err);
  }
  const sum = acc.querySelector('.dash-accordion-summary');
  if (sum) sum.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  const collapseTarget = triggerEl?.closest
    ? triggerEl.closest('[data-collapse-dash-accordion]')
    : triggerEl?.target?.closest?.('[data-collapse-dash-accordion]');
  if (!willOpen && collapseTarget) {
    requestAnimationFrame(() => {
      acc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
}
