import { html } from '../core/html.js';
import { countSolvedIdeTasks, getIdeSolvedMap } from '../core/persistence.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  backendPartFilter,
  lastTrackKeyForTierFilter,
  set_lastTrackKeyForTierFilter,
  set_trackTierFilter,
  state,
  trackTierFilter,
} from '../core/store.js';
import {
  getEchelonMeta,
  getEchelonProgress,
  getOrderedEchelons,
  resolveEchelonId,
  UNIT_RANK_IN_ECHELON,
} from '../domain/echelons.js';
import {
  ALL_NOTES_COMBINED,
  getMpBadgeTier,
  getSkillMP,
  MASTERY_TRACKS,
  maxTrackMP,
  mpLabel,
  PY_SKILLS_BY_ID,
  totalTrackMP,
} from '../domain/tracks.js';
import {
  getEffectiveSkillTier,
  getEffectiveUnitTier,
  getFirstUnmasteredSkillInEchelon,
  getUnitEchelonId,
} from '../domain/tracks_echelon_meta.js';
import { cleanUnitTitle, pluralizeRu } from '../domain/tracks_utils.js';
import { uiProgressFill } from '../ui/primitives.js';

/**
 * @param {number} pct
 * @param {string} [extraCls]
 */
function renderMpProgressBarHTML(pct, extraCls = '') {
  return html`<div class="mp-progress-track${extraCls ? ' ' + extraCls : ''}">${uiProgressFill('mp-progress-fill', pct)}</div>`;
}

/** @param {any} [opts] */
export function buildPriorityRoadmapWidgetHTML(opts) {
  ensureExtendedState();
  const o = opts || {};
  const ordered = getOrderedEchelons();
  const echelons = ordered.map((e) => getEchelonProgress(e.id));
  const firstTodoEch =
    echelons.find((ep) => !ep.isInDevelopment && ep.pct < 100) ||
    echelons.find((ep) => !ep.isInDevelopment) ||
    echelons[0];
  const openGaps = (state.diagnosticGaps || []).filter((sid) => PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100);
  const nextSk =
    openGaps.length > 0
      ? PY_SKILLS_BY_ID[openGaps[0]]
      : getFirstUnmasteredSkillInEchelon(firstTodoEch ? firstTodoEch.id : 'start', o.trackKey);
  const cardsHTML = echelons.map((ep) => {
    const meta = getEchelonMeta(ep.id);
    const statusLine = ep.isInDevelopment
      ? html`<span class="meta">🛠️ Скоро · ${ep.plannedUnitsCount} ${pluralizeRu(ep.plannedUnitsCount, 'урок', 'урока', 'уроков')} в разработке</span>`
      : html`<span class="meta">${ep.curMp} / ${ep.maxMp} MP (${ep.unitsCount} ${pluralizeRu(ep.unitsCount, 'урок', 'урока', 'уроков')})</span>`;
    const actionHTML = ep.isInDevelopment
      ? html`<span class="meta pms-meta-dim">В разработке</span>`
      : html`<button class="link-quiet pms-caption-bold" data-open-echelon-next="${ep.id}">Изучать →</button>`;
    return html`
      <div class="echelon-card">
        <div>
          <div class="echelon-card__header">
            <span class="echelon-badge ${ep.badgeClass}">${meta.label}</span>
            <span class="echelon-pct-chip">${ep.isInDevelopment ? 'Скоро' : ep.pct + '%'}</span>
          </div>
          <div class="meta pms-hint-copy">${meta.desc}</div>
        </div>
        <div>
          ${renderMpProgressBarHTML(ep.isInDevelopment ? 0 : ep.pct, 'u-mp-track-sm')}
          <div class="pms-foot-row">
            ${statusLine}
            ${actionHTML}
          </div>
        </div>
      </div>`;
  });
  const gapsBanner = html`
    <div class="c-gaps-banner">
      <div class="pms-inline-row">
        <span class="badge c-gaps-badge">🎯 Следующий рубеж</span>
        <span class="pms-text-ink">Следующий рубеж: ${firstTodoEch ? firstTodoEch.title : 'Старт'}${openGaps.length > 0 ? html` · Точек внимания: <b>${openGaps.length}</b>` : ''}</span>
      </div>
      <a href="#/path" class="link-quiet pms-text-bold-sm">К Пути обучения ➔</a>
    </div>`;
  return html`
    <div class="priority-roadmap-card">
      <div class="pms-split-head">
        <div>
          <div class="topic-badge u-mb-4">🎯 4 волны готовности к рынку</div>
          <h3 class="u-m0">От первого рабочего сервиса до уровня Middle и BigTech</h3>
        </div>
        <div class="u-row u-gap-8 u-wrap">
          ${nextSk ? html`<button class="btn btn-clay u-pad-sm u-fs-78" data-priority-next-skill="${nextSk.id}">🚀 Следующий приоритетный шаг</button>` : ''}
        </div>
      </div>
      <div class="echelon-grid">${cardsHTML}</div>
      ${gapsBanner}
    </div>`;
}

/**
 * @param {any} tr
 * @param {string} sortMode
 * @param {string} activeTierId
 * @param {any[]} orderedEchelons
 * @param {any} emptyTierFallbackNotice
 */
function buildTrackFilterBarsHTML(tr, sortMode, activeTierId, orderedEchelons, emptyTierFallbackNotice) {
  const priorityBarHTML = html`
    <div class="panel u-pad-card u-mb-16">
      <div class="u-row-between u-wrap u-gap-10">
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Порядок изучения:</span>
          <button class="btn ${sortMode === 'priority' ? 'btn-primary' : 'btn-ghost'} u-btn-sm" data-unit-sort="priority">🎯 По приоритету собеседования (Эшелон 1 → 6)</button>
          <button class="btn ${sortMode === 'number' ? 'btn-primary' : 'btn-ghost'} u-btn-sm" data-unit-sort="number">📚 По порядку номеров (${tr.courseUnitRange})</button>
        </div>
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Фильтр эшелона:</span>
          <button class="btn ${trackTierFilter === 'all' ? 'btn-primary' : 'btn-ghost'} u-btn-xxs" data-track-tier-filter="all">Все</button>
          ${orderedEchelons.map(
            (ech) => html`
          <button class="btn ${activeTierId === ech.id ? 'btn-primary' : 'btn-ghost'} u-btn-xxs" data-track-tier-filter="${ech.id}">${ech.icon} Эшелон ${ech.tier} · ${ech.shortTitle}</button>`
          )}
        </div>
      </div>
      ${emptyTierFallbackNotice}
    </div>`;
  const backendPartsBarHTML =
    tr.key === 'backend'
      ? html`
    <div class="panel u-pad-card u-mb-16">
      <div class="meta pms-head-gap">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div>
      <div class="pms-chips-wrap">
        <button class="btn ${backendPartFilter === 'all' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button>
        <button class="btn ${backendPartFilter === '3.1' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button>
        <button class="btn ${backendPartFilter === '3.2' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button>
        <button class="btn ${backendPartFilter === '3.3' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button>
        <button class="btn ${backendPartFilter === '3.4' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button>
        <button class="btn ${backendPartFilter === 'prod' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button>
      </div>
    </div>`
      : '';
  return html`${priorityBarHTML}${backendPartsBarHTML}`;
}

/**
 * @param {any} tr
 * @param {any} u
 */
function buildMasteryUnitCardHTML(tr, u) {
  const uMp = u.skills.reduce((/** @type {number} */ a, /** @type {any} */ s) => a + getSkillMP(s.id), 0);
  const uMax = u.skills.length * 100;
  const uPct = Math.round((uMp / (uMax || 1)) * 100);
  const utPassed = state.passedUnitTests.includes(u.id);
  const effTier = getEffectiveUnitTier(u.id);
  const skillsRows = u.skills.map((/** @type {any} */ s) => {
    const mp = getSkillMP(s.id);
    const mpTier = getMpBadgeTier(mp);
    const isGap = (state.diagnosticGaps || []).includes(s.id) && mp < 100;
    return html`
        <div class="skill-row">
          <div class="skill-row__left">
            <button class="m-sq m-sq--${mpTier}" data-py-open-skill="${s.id}" title="${mpLabel(mp)}">${mp >= 100 ? '👑' : mp}</button>
            <div class="u-min-w-0 u-flex-grow">
              <div class="pms-chips-min">
                <a href="#${tr.routePrefix}/skill/${s.id}" class="skill-row__title pms-node-link">${s.id} · ${s.title}</a>
                ${isGap ? html`<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>` : ''}
              </div>
            </div>
          </div>
          <div class="skill-row__badges">
            <a href="#${tr.routePrefix}/skill/${s.id}" class="btn btn-ghost skill-row__open-btn u-btn-sm">Открыть →</a>
          </div>
        </div>`;
  });
  return html`
      <div class="unit-card" data-unit-card="${u.id}" data-unit-tier="${effTier}">
        <div class="unit-card__head">
          <div class="u-min-w-0 u-flex-grow">
            <div class="pms-meta-row">
              <span class="topic-badge u-m0">Урок ${u.id} · ${uMp}/${uMax} MP · ${uPct}%</span>
            </div>
            <h2>${cleanUnitTitle(u.id, u.title)}</h2>
          </div>
          <div class="pms-inline-fixed">
            <a href="#${tr.routePrefix}/unittest/${u.id}" class="btn ${utPassed ? 'btn-primary' : 'btn-clay unit-test-btn'} pms-chip-nowrap">
              ${utPassed ? '👑 Зачёт сдан' : '⚡ Рубежный зачёт ' + u.id}
            </a>
          </div>
        </div>
        ${renderMpProgressBarHTML(uPct, 'u-mb-10')}
        ${skillsRows}
      </div>`;
}

/** @param {string} trackKey */
export function viewPythonMastery(trackKey) {
  ensureExtendedState();
  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;
  if (lastTrackKeyForTierFilter && lastTrackKeyForTierFilter !== tr.key) {
    set_trackTierFilter('all');
  }
  set_lastTrackKeyForTierFilter(tr.key);
  const trackSkills = tr.skills;
  const trackData = tr.data;
  const curMp = totalTrackMP(tr.key);
  const maxMp = maxTrackMP(tr.key);
  const pct = Math.round((curMp / (maxMp || 1)) * 100);
  const masteredSkills = trackSkills.filter((s) => getSkillMP(s.id) >= 100).length;
  const proficientSkills = trackSkills.filter((s) => {
    const m = getSkillMP(s.id);
    return m >= 80 && m < 100;
  }).length;
  const familiarSkills = trackSkills.filter((s) => {
    const m = getSkillMP(s.id);
    return m > 0 && m < 80;
  }).length;
  const totalSolvedIde = countSolvedIdeTasks(getIdeSolvedMap());
  const sortMode = state.unitSortMode || 'priority';
  const orderedEchelons = getOrderedEchelons();
  const matrixSquares = trackSkills.map((s) => {
    const mp = getSkillMP(s.id);
    const mpTier = getMpBadgeTier(mp);
    const effTier = getEffectiveSkillTier(s.id);
    return html`<button class="m-sq m-sq--${mpTier}" data-py-open-skill="${s.id}" title="[Эшелон ${effTier}] ${s.id} ${s.title} — ${mpLabel(mp)}">${mp >= 100 ? '👑' : mp || ''}</button>`;
  });
  let visibleUnits =
    tr.key === 'backend' && backendPartFilter !== 'all'
      ? trackData.units.filter((u) =>
          backendPartFilter === 'prod' ? ['3.5', '3.6', '3.7', '3.8'].includes(u.id) : u.id === backendPartFilter
        )
      : trackData.units.slice();
  /** @type {import('../core/html.js').TrustedHtml | string} */
  let emptyTierFallbackNotice = '';
  const activeTierId = trackTierFilter === 'all' ? 'all' : resolveEchelonId(trackTierFilter);
  if (trackTierFilter !== 'all') {
    const emFilter = getEchelonMeta(activeTierId);
    const byTier = visibleUnits.filter((u) => getUnitEchelonId(u.id) === activeTierId);
    if (byTier.length > 0) {
      visibleUnits = byTier;
    } else {
      emptyTierFallbackNotice = html`<div class="notice pms-action-btn">В этом модуле нет уроков из «${emFilter.title}» — показаны все уроки модуля.</div>`;
    }
  }
  if (sortMode === 'priority') {
    visibleUnits = visibleUnits.slice().sort((a, b) => {
      const ta = getEffectiveUnitTier(a.id);
      const tb = getEffectiveUnitTier(b.id);
      if (ta !== tb) return ta - tb;
      const ra = UNIT_RANK_IN_ECHELON[a.id] !== undefined ? UNIT_RANK_IN_ECHELON[a.id] : 999;
      const rb = UNIT_RANK_IN_ECHELON[b.id] !== undefined ? UNIT_RANK_IN_ECHELON[b.id] : 999;
      return ra - rb;
    });
  }
  const filterBarsHTML = buildTrackFilterBarsHTML(tr, sortMode, activeTierId, orderedEchelons, emptyTierFallbackNotice);
  const unitsHTML = visibleUnits.map((u) => buildMasteryUnitCardHTML(tr, u));
  const firstUnitHTML = unitsHTML.length > 0 ? unitsHTML[0] : '';
  const restUnitsHTML =
    unitsHTML.length > 1
      ? html`<details class="cocoon-details"><summary><span>📚 Остальные уроки (${unitsHTML.length - 1} из ${unitsHTML.length}) · раскрыть ▾</span></summary>${unitsHTML.slice(1)}</details>`
      : '';
  const nextTrackSk = getFirstUnmasteredSkillInEchelon(null, tr.key) || trackSkills[0];
  const nextTrackKId =
    (nextTrackSk &&
      nextTrackSk.kIds &&
      nextTrackSk.kIds.find((/** @type {any} */ k) => !state.readNotes.includes(k))) ||
    (nextTrackSk && nextTrackSk.kIds && nextTrackSk.kIds[0]) ||
    '';
  const nextTrackNote = (nextTrackKId && ALL_NOTES_COMBINED && ALL_NOTES_COMBINED[nextTrackKId]) || null;
  const nextTrackTitle = nextTrackNote ? (nextTrackNote.title || '').replace(/^К-\d+\s*[:·•-]\s*/i, '').trim() : '';
  return html`
    <div class="container">
      <div class="cd-box u-mb-10">
        <div class="cd-top">
          <span class="cd-title">${tr.shortTitle || tr.title}<span class="sr-only"> ${tr.title}</span></span>
          <span class="cd-count">${curMp} / ${maxMp} MP (${pct}%)</span>
        </div>
        <div class="cd-bar cd-bar-track">${uiProgressFill('cd-fill cd-bar-fill', Math.max(6, pct))}</div>
      </div>
      <div class="cocoon-focus-card u-mb-10">
        <div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${tr.courseUnitRange}<span class="sr-only"> ${tr.badge}</span></div>
        <div class="cocoon-focus-title">${nextTrackSk ? nextTrackSk.id + ' · ' + nextTrackSk.title : tr.title}</div>
        <div class="cocoon-focus-desc">${
          tr.key === 'hr'
            ? `Следующий шаг: ${nextTrackTitle ? `«${nextTrackTitle}»` : 'теория темы'} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`
            : `Следующий шаг: ${nextTrackTitle ? `«${nextTrackTitle}»` : 'теория темы'} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`
        }</div>
        <div class="pms-stack-sm">
          <button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${tr.key}">⚡ Быстрый микро-шаг ➔</button>
          <div class="pms-tools-row">
            <a href="#${tr.routePrefix}/unittest/course" class="btn-glass-ruby pms-input-pad">🏆 Вызов (${tr.courseUnitRange})</a>
            ${
              tr.key === 'hr'
                ? html`<a href="#/path" class="btn btn-ghost u-btn-sm-tall">🗺️ Путь обучения</a>`
                : html`<a href="#${tr.routePrefix}/boss" class="btn ${(state.passedBosses || []).includes(tr.key) ? 'btn-primary' : 'btn-ghost'} u-btn-sm-tall">👑 ${(state.passedBosses || []).includes(tr.key) ? 'Босс взят' : 'Босс модуля'}</a>`
            }
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tall">📚 Справочник Python</a>
          </div>
        </div>
      </div>
      <details class="cocoon-details cocoon-details--compact">
        <summary><span>🗺️ Матрица навыков (${trackSkills.length}) и эшелоны</span><span class="meta">${masteredSkills}/${trackSkills.length} 👑 ▾</span></summary>
        <div class="mastery-banner">
          <div class="pms-flex-col">
            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div>
            <div class="pms-stat-row">
              <span class="pms-hero-stat">${curMp}</span>
              <span class="meta">из ${maxMp} MP (${pct}%) · Решено задач IDE: <b>${totalSolvedIde}/401</b></span>
            </div>
            ${renderMpProgressBarHTML(pct)}
            <div class="matrix-legend">
              <span><i class="m-sq m-sq--100 pms-dot-xs">👑</i> Мастерство 100 MP (${masteredSkills})</span>
              <span><i class="m-sq m-sq--80 u-icon-14"></i> Практика 80 MP (${proficientSkills})</span>
              <span><i class="m-sq m-sq--50 u-icon-14"></i> Знакомство 50 MP (${familiarSkills})</span>
              <span><i class="m-sq m-sq--0 u-icon-14"></i> Не начато 0 MP (${trackSkills.length - masteredSkills - proficientSkills - familiarSkills})</span>
            </div>
          </div>
          <div>
            <div class="meta pms-label-gap">Карта ${trackSkills.length} навыков (нажми на клетку):</div>
            <div style="display:grid;grid-template-columns:repeat(${tr.cols || 7}, 26px);gap:5px;">
              ${matrixSquares}
            </div>
          </div>
        </div>
        ${filterBarsHTML}
      </details>
      ${firstUnitHTML}
      ${restUnitsHTML}
    </div>`;
}
