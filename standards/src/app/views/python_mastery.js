import { escapeHtmlStr } from '../core/html.js';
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
import { isLightThemeActive } from '../core/theme.js';
import { getEchelonMeta, getEchelonProgress, resolveEchelonId, UNIT_RANK_IN_ECHELON } from '../domain/echelons.js';
import { getMatchingDecksForNote } from '../domain/note_srs.js';
import {
  ALL_NOTES_COMBINED,
  cleanUnitTitle,
  getEffectiveSkillTier,
  getEffectiveUnitTier,
  getFirstUnmasteredSkillInEchelon,
  getMpBadgeTier,
  getOrderedEchelons,
  getSkillBeadsPlan,
  getSkillMP,
  getUnitEchelonId,
  MASTERY_TRACKS,
  maxTrackMP,
  mpLabel,
  PY_SKILLS_BY_ID,
  pluralizeRu,
  skillHasIdeTasks,
  totalTrackMP,
} from '../domain/tracks.js';

function renderMpProgressBarHTML(pct, extraCls = '') {
  return `<div class="mp-progress-track${extraCls ? ' ' + extraCls : ''}"><div class="mp-progress-fill" style="width:${pct}%;"></div></div>`;
}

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
  const cardsHTML = echelons
    .map((ep) => {
      const meta = getEchelonMeta(ep.id);
      const statusLine = ep.isInDevelopment
        ? `<span class="meta">🛠️ Скоро · ${ep.plannedUnitsCount} ${pluralizeRu(ep.plannedUnitsCount, 'урок', 'урока', 'уроков')} в разработке</span>`
        : `<span class="meta">${ep.curMp} / ${ep.maxMp} MP (${ep.unitsCount} ${pluralizeRu(ep.unitsCount, 'урок', 'урока', 'уроков')})</span>`;
      const actionHTML = ep.isInDevelopment
        ? `<span class="meta" style="font-size:.73rem;opacity:.8;">В разработке</span>`
        : `<button class="link-quiet" style="font-size:.75rem;font-weight:600;" data-open-echelon-next="${ep.id}">Изучать →</button>`;
      return `
      <div class="echelon-card">
        <div>
          <div class="echelon-card__header">
            <span class="echelon-badge ${ep.badgeClass}">${meta.label}</span>
            <span class="echelon-pct-chip">${ep.isInDevelopment ? 'Скоро' : ep.pct + '%'}</span>
          </div>
          <div class="meta" style="font-size:.76rem;line-height:1.38;margin-bottom:6px;">${meta.desc}</div>
        </div>
        <div>
          ${renderMpProgressBarHTML(ep.isInDevelopment ? 0 : ep.pct, 'u-mp-track-sm')}
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:.75rem;margin-top:4px;">
            ${statusLine}
            ${actionHTML}
          </div>
        </div>
      </div>`;
    })
    .join('');
  const gapsBanner = `
    <div class="c-gaps-banner">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="badge c-gaps-badge">🎯 Следующий рубеж</span>
        <span style="font-size:.84rem;color:var(--ink);">Следующий рубеж: ${firstTodoEch ? escapeHtmlStr(firstTodoEch.title) : 'Старт'}${openGaps.length > 0 ? ` · Точек внимания: <b>${openGaps.length}</b>` : ''}</span>
      </div>
      <a href="#/path" class="link-quiet" style="font-size:.8rem;font-weight:600;">К Пути обучения ➔</a>
    </div>`;
  return `
    <div class="priority-roadmap-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="topic-badge u-mb-4">🎯 4 волны готовности к рынку</div>
          <h3 class="u-m0">От первого рабочего сервиса до уровня Middle и BigTech</h3>
        </div>
        <div class="u-row u-gap-8 u-wrap">
          ${nextSk ? `<button class="btn btn-clay u-pad-sm u-fs-78" data-priority-next-skill="${nextSk.id}">🚀 Следующий приоритетный шаг</button>` : ''}
        </div>
      </div>
      <div class="echelon-grid">${cardsHTML}</div>
      ${gapsBanner}
    </div>`;
}

function buildTrackFilterBarsHTML(tr, sortMode, activeTierId, orderedEchelons, emptyTierFallbackNotice) {
  const priorityBarHTML = `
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
          ${orderedEchelons
            .map(
              (ech) => `
          <button class="btn ${activeTierId === ech.id ? 'btn-primary' : 'btn-ghost'} u-btn-xxs" data-track-tier-filter="${ech.id}">${ech.icon} Эшелон ${ech.tier} · ${ech.shortTitle}</button>`
            )
            .join('')}
        </div>
      </div>
      ${emptyTierFallbackNotice}
    </div>`;
  const backendPartsBarHTML =
    tr.key === 'backend'
      ? `
    <div class="panel u-pad-card u-mb-16">
      <div class="meta" style="margin-bottom:8px;font-weight:600;">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn ${backendPartFilter === 'all' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button>
        <button class="btn ${backendPartFilter === '3.1' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button>
        <button class="btn ${backendPartFilter === '3.2' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button>
        <button class="btn ${backendPartFilter === '3.3' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button>
        <button class="btn ${backendPartFilter === '3.4' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button>
        <button class="btn ${backendPartFilter === 'prod' ? 'btn-primary' : 'btn-ghost'} u-btn-compact" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button>
      </div>
    </div>`
      : '';
  return `${priorityBarHTML}${backendPartsBarHTML}`;
}

function buildMasteryUnitCardHTML(tr, u) {
  const uMp = u.skills.reduce((a, s) => a + getSkillMP(s.id), 0);
  const uMax = u.skills.length * 100;
  const uPct = Math.round((uMp / (uMax || 1)) * 100);
  const utPassed = state.passedUnitTests.includes(u.id);
  const effTier = getEffectiveUnitTier(u.id);
  const skillsRows = u.skills
    .map((s) => {
      const mp = getSkillMP(s.id);
      const mpTier = getMpBadgeTier(mp);
      const isGap = (state.diagnosticGaps || []).includes(s.id) && mp < 100;
      return `
        <div class="skill-row">
          <div class="skill-row__left">
            <button class="m-sq m-sq--${mpTier}" data-py-open-skill="${s.id}" title="${mpLabel(mp)}">${mp >= 100 ? '👑' : mp}</button>
            <div class="u-min-w-0 u-flex-grow">
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0;">
                <a href="#${tr.routePrefix}/skill/${s.id}" class="skill-row__title" style="font-weight:600;text-decoration:none;font-size:.96rem;">${s.id} · ${s.title}</a>
                ${isGap ? `<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>` : ''}
              </div>
            </div>
          </div>
          <div class="skill-row__badges">
            <a href="#${tr.routePrefix}/skill/${s.id}" class="btn btn-ghost skill-row__open-btn u-btn-sm">Открыть →</a>
          </div>
        </div>`;
    })
    .join('');
  return `
      <div class="unit-card" data-unit-card="${u.id}" data-unit-tier="${effTier}">
        <div class="unit-card__head">
          <div class="u-min-w-0 u-flex-grow">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
              <span class="topic-badge u-m0">Урок ${u.id} · ${uMp}/${uMax} MP · ${uPct}%</span>
            </div>
            <h2>${escapeHtmlStr(cleanUnitTitle(u.id, u.title))}</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:none;">
            <a href="#${tr.routePrefix}/unittest/${u.id}" class="btn ${utPassed ? 'btn-primary' : 'btn-clay unit-test-btn'}" style="padding:7px 11px;font-size:.78rem;white-space:nowrap;">
              ${utPassed ? '👑 Зачёт сдан' : '⚡ Рубежный зачёт ' + u.id}
            </a>
          </div>
        </div>
        ${renderMpProgressBarHTML(uPct, 'u-mb-10')}
        ${skillsRows}
      </div>`;
}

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
  const matrixSquares = trackSkills
    .map((s) => {
      const mp = getSkillMP(s.id);
      const mpTier = getMpBadgeTier(mp);
      const effTier = getEffectiveSkillTier(s.id);
      return `<button class="m-sq m-sq--${mpTier}" data-py-open-skill="${s.id}" title="[Эшелон ${effTier}] ${s.id} ${s.title} — ${mpLabel(mp)}">${mp >= 100 ? '👑' : mp || ''}</button>`;
    })
    .join('');
  let visibleUnits =
    tr.key === 'backend' && backendPartFilter !== 'all'
      ? trackData.units.filter((u) =>
          backendPartFilter === 'prod' ? ['3.5', '3.6', '3.7', '3.8'].includes(u.id) : u.id === backendPartFilter
        )
      : trackData.units.slice();
  let emptyTierFallbackNotice = '';
  const activeTierId = trackTierFilter === 'all' ? 'all' : resolveEchelonId(trackTierFilter);
  if (trackTierFilter !== 'all') {
    const emFilter = getEchelonMeta(activeTierId);
    const byTier = visibleUnits.filter((u) => getUnitEchelonId(u.id) === activeTierId);
    if (byTier.length > 0) {
      visibleUnits = byTier;
    } else {
      emptyTierFallbackNotice = `<div class="notice" style="margin-top:10px;padding:8px 12px;font-size:.82rem;">В этом модуле нет уроков из «${escapeHtmlStr(emFilter.title)}» — показаны все уроки модуля.</div>`;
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
      ? `<details class="cocoon-details"><summary><span>📚 Остальные уроки (${unitsHTML.length - 1} из ${unitsHTML.length}) · раскрыть ▾</span></summary>${unitsHTML.slice(1).join('')}</details>`
      : '';
  const nextTrackSk = getFirstUnmasteredSkillInEchelon(null, tr.key) || trackSkills[0];
  const nextTrackKId =
    (nextTrackSk && nextTrackSk.kIds && nextTrackSk.kIds.find((k) => !state.readNotes.includes(k))) ||
    (nextTrackSk && nextTrackSk.kIds && nextTrackSk.kIds[0]) ||
    '';
  const nextTrackNote = (nextTrackKId && ALL_NOTES_COMBINED && ALL_NOTES_COMBINED[nextTrackKId]) || null;
  const nextTrackTitle = nextTrackNote ? (nextTrackNote.title || '').replace(/^К-\d+\s*[:·•-]\s*/i, '').trim() : '';
  return `
    <div class="container">
      <div class="cd-box u-mb-10">
        <div class="cd-top">
          <span class="cd-title">${tr.shortTitle || tr.title}<span class="sr-only"> ${tr.title}</span></span>
          <span class="cd-count">${curMp} / ${maxMp} MP (${pct}%)</span>
        </div>
        <div class="cd-bar cd-bar-track"><div class="cd-fill cd-bar-fill" style="width:${Math.max(6, pct)}%;"></div></div>
      </div>
      <div class="cocoon-focus-card u-mb-10">
        <div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${tr.courseUnitRange}<span class="sr-only"> ${tr.badge}</span></div>
        <div class="cocoon-focus-title">${nextTrackSk ? nextTrackSk.id + ' · ' + nextTrackSk.title : tr.title}</div>
        <div class="cocoon-focus-desc">${
          tr.key === 'hr'
            ? `Следующий шаг: ${nextTrackTitle ? `«${escapeHtmlStr(nextTrackTitle)}»` : 'теория темы'} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`
            : `Следующий шаг: ${nextTrackTitle ? `«${escapeHtmlStr(nextTrackTitle)}»` : 'теория темы'} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`
        }</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${tr.key}">⚡ Быстрый микро-шаг ➔</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <a href="#${tr.routePrefix}/unittest/course" class="btn-glass-ruby" style="flex:1;padding:8px 12px;font-size:.8rem;">🏆 Вызов (${tr.courseUnitRange})</a>
            ${
              tr.key === 'hr'
                ? `<a href="#/path" class="btn btn-ghost u-btn-sm-tall">🗺️ Путь обучения</a>`
                : `<a href="#${tr.routePrefix}/boss" class="btn ${(state.passedBosses || []).includes(tr.key) ? 'btn-primary' : 'btn-ghost'} u-btn-sm-tall">👑 ${(state.passedBosses || []).includes(tr.key) ? 'Босс взят' : 'Босс модуля'}</a>`
            }
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tall">📚 Справочник Python</a>
          </div>
        </div>
      </div>
      <details class="cocoon-details cocoon-details--compact">
        <summary><span>🗺️ Матрица навыков (${trackSkills.length}) и эшелоны</span><span class="meta">${masteredSkills}/${trackSkills.length} 👑 ▾</span></summary>
        <div class="mastery-banner">
          <div style="flex:1;min-width:260px;">
            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div>
            <div style="display:flex;align-items:baseline;gap:12px;margin-top:2px;">
              <span style="font-family:var(--font-d);font-size:2.2rem;font-weight:700;color:var(--moss-deep);">${curMp}</span>
              <span class="meta">из ${maxMp} MP (${pct}%) · Решено задач IDE: <b>${totalSolvedIde}/401</b></span>
            </div>
            ${renderMpProgressBarHTML(pct)}
            <div class="matrix-legend">
              <span><i class="m-sq m-sq--100" style="width:14px;height:14px;font-size:.55rem;">👑</i> Мастерство 100 MP (${masteredSkills})</span>
              <span><i class="m-sq m-sq--80 u-icon-14"></i> Практика 80 MP (${proficientSkills})</span>
              <span><i class="m-sq m-sq--50 u-icon-14"></i> Знакомство 50 MP (${familiarSkills})</span>
              <span><i class="m-sq m-sq--0 u-icon-14"></i> Не начато 0 MP (${trackSkills.length - masteredSkills - proficientSkills - familiarSkills})</span>
            </div>
          </div>
          <div>
            <div class="meta" style="margin-bottom:6px;font-weight:600;">Карта ${trackSkills.length} навыков (нажми на клетку):</div>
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

export function viewWebMastery() {
  return viewPythonMastery('web');
}

export function viewBackendMastery() {
  return viewPythonMastery('backend');
}

export function getCleanSkillFids(sk) {
  if (!sk || !Array.isArray(sk.fIds)) return [];
  const seen = new Set();
  const out = [];
  sk.fIds.forEach((fid) => {
    if (typeof fid === 'string' && fid && !seen.has(fid)) {
      seen.add(fid);
      out.push(fid);
    }
  });
  return out;
}

export function getCleanSkillTids(sk) {
  if (!sk) return [];
  if (!skillHasIdeTasks(sk)) return [];
  const raw = Array.isArray(sk.taskIds) && sk.taskIds.length ? sk.taskIds : [];
  const seen = new Set();
  const out = [];
  raw.forEach((tid) => {
    if ((typeof tid === 'number' || typeof tid === 'string') && tid !== '' && !seen.has(String(tid))) {
      seen.add(String(tid));
      out.push(tid);
    }
  });
  return out;
}

export function findOwnerNoteForDeck(fid, sk) {
  if (!sk || !sk.kIds) return null;
  if (getSkillBeadsPlan) {
    const plan = getSkillBeadsPlan(sk);
    const hit = plan.find((c) => c.deckIds.includes(fid));
    if (hit) return hit.kId;
  }
  for (let i = 0; i < sk.kIds.length; i++) {
    const kId = sk.kIds[i];
    const decks = getMatchingDecksForNote(kId, sk);
    if (decks.includes(fid)) return kId;
  }
  return sk.kIds[0] || null;
}
