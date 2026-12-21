import { LESSON_ORDER, NODES_BY_ID, STAGES } from '../../data/curriculum_core.js';
import { ICONS } from '../core/constants.js';
import { escapeHtmlStr, renderTrustedHtml } from '../core/html.js';
import { getIdeSolvedMap } from '../core/persistence.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  kmActiveTrack,
  kmCurrentFilter,
  kmGroupBy,
  kmHeatMode,
  kmSearchQuery,
  set_kmActiveTrack,
  set_kmCurrentFilter,
  set_kmGroupBy,
  set_kmHeatMode,
  set_kmSearchQuery,
  state,
} from '../core/store.js';
import {
  ECHELONS_BY_ID,
  getEchelonDisplayNum,
  getEchelonMeta,
  getEchelonProgress,
  getEchelonUnits,
  INTERVIEW_ECHELONS,
  NODE_TO_UNITS_MAP,
  nodeState,
  unmetPrereqs,
} from '../domain/echelons.js';
import {
  cleanUnitTitle,
  getEffectiveUnitTier,
  getSkillMP,
  getTrackForUnit,
  MASTERY_TRACKS,
  PY_SKILLS_BY_ID,
  resolveSkillOrUnit,
  UNITS_BY_ID,
} from '../domain/tracks.js';
import { renderDashProgressBarHTML } from './dashboard.js';
import { viewDiagnostic } from './diagnostic_view.js';
import {
  getMatrixFilteredSkills,
  getMatrixGroups,
  getMatrixSkillHref,
  getMatrixSkillStatus,
  getMatrixTodayKey,
  render,
  renderMatrixHeatBodyHTML,
  renderMatrixSkillRowsHTML,
  updateMatrixSkillsSectionDOM,
} from './router.js';

export function getAllTrackSkills() {
  const res = [];
  const seen = new Set();
  Object.values(MASTERY_TRACKS).forEach((tr) => {
    (tr.skills || []).forEach((s) => {
      if (!seen.has(s.id)) {
        seen.add(s.id);
        res.push(s);
      }
    });
  });
  return res;
}

export function getKhanTrackSkills(targetKey) {
  if (targetKey === 'all') {
    if (getEchelonUnits) {
      const out = [];
      getEchelonUnits('all').forEach((u) => {
        (u.skills || []).forEach((s) => {
          out.push(s);
        });
      });
      if (out.length > 0) return out;
    }
    return getAllTrackSkills();
  }
  if (ECHELONS_BY_ID[String(targetKey)]) {
    const ech = getEchelonProgress(String(targetKey));
    return (ech && ech.skills) || [];
  }
  const tierMatch = String(targetKey).match(/^(?:tier)?([1-4])$/);
  if (tierMatch) {
    const ech = getEchelonProgress(Number(tierMatch[1]));
    return (ech && ech.skills) || [];
  }
  const tr = MASTERY_TRACKS[targetKey] || MASTERY_TRACKS.python;
  return (tr && tr.skills) || [];
}

export function calculateKhanMastery(targetKey = 'all') {
  const curRev = runtimeCache.stateRevision || 1;
  const solvedRef = getIdeSolvedMap();
  const ideLen = Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 0;
  const kmStore = globalThis.window
    ? runtimeCache.khanMasteryMemo ||
      (runtimeCache.khanMasteryMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) })
    : null;
  if (kmStore) {
    if (kmStore.rev !== curRev || kmStore.solvedRef !== solvedRef || kmStore.ideLen !== ideLen) {
      kmStore.rev = curRev;
      kmStore.solvedRef = solvedRef;
      kmStore.ideLen = ideLen;
      kmStore.map = Object.create(null);
    } else if (Object.prototype.hasOwnProperty.call(kmStore.map, targetKey)) {
      return kmStore.map[targetKey];
    }
  }
  const skills = getKhanTrackSkills(targetKey);
  const total = skills.length || 1;
  let m = 0,
    p = 0,
    f = 0,
    pr = 0,
    n = 0,
    sumMp = 0;
  skills.forEach((s) => {
    {
      const mp = getSkillMP(s.id);
      sumMp += mp;
      if (mp >= 100) m++;
      else if (mp >= 80) p++;
      else if (mp >= 50) f++;
      else if (mp > 0) pr++;
      else n++;
    }
  });
  const maxMp = total * 100;
  const pct = Math.round((sumMp / maxMp) * 100);
  const res = { targetKey, total, m, p, f, pr, n, sumMp, maxMp, pct, skills };
  if (kmStore) kmStore.map[targetKey] = res;
  return res;
}

function buildMatrixSummarySectionHTML(allSkills, totals, heatBodyHTML) {
  const { totalMastered, totalSrs, totalInProg, totalAhead, totalPct, wEm, wRb, wAm, wGr } = totals;
  return `
    <section class="mx-summary" aria-label="Сводка зрелости и тепловая карта">
      <div class="mx-summary__top">
        <div>
          <h1 class="mx-summary__title">Матрица навыков</h1>
          <p class="mx-summary__sub">Карта зрелости Python Backend · <b class="mx-num u-ink">${totalMastered}</b> из <b class="mx-num u-ink">${allSkills.length}</b> освоено</p>
        </div>
        <div class="mx-summary__kpi">
          <span class="mx-summary__pct">${totalPct}<span class="mx-summary__pct-sign">%</span></span>
          <div class="mx-kpi-dock" role="group" aria-label="Сводка статусов навыков">
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--emerald u-m0"></span><b>${totalMastered}</b> освоено</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--amber u-m0"></span><b>${totalInProg}</b> в работе</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--graphite u-m0"></span><b>${totalAhead}</b> впереди</span>
            ${totalSrs > 0 ? `<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${totalSrs}</b> освежить</button>` : ''}
          </div>
        </div>
      </div>
      <div class="mx-seg-bar" aria-label="Шкала распределения уровней">
        ${[
          ['em', wEm],
          ['rb', wRb],
          ['am', wAm],
          ['gr', wGr],
        ]
          .map(([k, w]) => `<div class="mx-seg-bar__p mx-seg-bar__p--${k}" style="width:${w}%"></div>`)
          .join('')}
      </div>
      <div class="mx-heat-wrap">
        <div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты">
            <button type="button" class="mx-seg__btn ${kmHeatMode === 'all' ? 'is-active' : ''}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button>
            <button type="button" class="mx-seg__btn ${kmHeatMode === 'domains' ? 'is-active' : ''}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button>
            <button type="button" class="mx-seg__btn ${kmHeatMode === 'echelons' ? 'is-active' : ''}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button>
          </div>
        </div>
        <div id="mx-heat-body">${heatBodyHTML}</div>
        <div class="mx-heat-preview" id="mx-heat-preview">
          <span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div>
      </div>
    </section>
  `;
}

export function viewMap() {
  ensureExtendedState();
  const todayKey = getMatrixTodayKey();
  const allSkills = getAllTrackSkills();
  const groups = getMatrixGroups();
  if (!groups.some((g) => String(g.key) === String(kmActiveTrack))) {
    const preferred =
      kmGroupBy === 'domains' && groups.some((g) => g.key === 'python') ? 'python' : groups[0] && groups[0].key;
    if (preferred) set_kmActiveTrack(preferred);
  }
  let totalMastered = 0;
  let totalSrs = 0;
  let totalInProg = 0;
  let totalAhead = 0;
  let sumMp = 0;
  allSkills.forEach((s) => {
    {
      sumMp += getSkillMP(s.id);
      const st = getMatrixSkillStatus(s, todayKey);
      if (st === 'srs') totalSrs++;
      else if (st === 'mastered') totalMastered++;
      else if (st === 'inprogress') totalInProg++;
      else totalAhead++;
    }
  });
  const totalCount = allSkills.length || 1;
  const wEm = ((totalMastered / totalCount) * 100).toFixed(1);
  const wRb = ((totalSrs / totalCount) * 100).toFixed(1);
  const wAm = ((totalInProg / totalCount) * 100).toFixed(1);
  const totals = {
    totalMastered,
    totalSrs,
    totalInProg,
    totalAhead,
    totalPct: Math.round(sumMp / totalCount),
    wEm,
    wRb,
    wAm,
    wGr: Math.max(0, 100 - Number(wEm) - Number(wRb) - Number(wAm)).toFixed(1),
  };
  const res = getMatrixFilteredSkills(groups);
  const heatBodyHTML = renderMatrixHeatBodyHTML(
    allSkills,
    res.activeGroup ? res.activeGroup.skills : allSkills,
    todayKey
  );
  const filterDefs = [
    { id: 'all', label: 'Все' },
    { id: 'inprogress', label: 'В работе' },
    { id: 'srs', label: 'Освежить' },
    { id: 'mastered', label: 'Освоено' },
    { id: 'ahead', label: 'Впереди' },
  ];
  const gridCls = 'mx-domains-grid' + (kmGroupBy === 'echelons' ? ' mx-domains-grid--echelons' : '');
  return `
    <div class="mx-page">
      ${buildMatrixSummarySectionHTML(allSkills, totals, heatBodyHTML)}
      <section aria-label="Направления и эшелоны">
        <div class="${gridCls}">
          ${groups
            .map((g) => {
              const isAct = String(g.key) === String(res.activeGroup && res.activeGroup.key);
              return `
              <button type="button" class="mx-crystal mx-domain-card ${isAct ? 'is-active' : ''}" data-ui-track="${escapeHtmlStr(g.key)}">
                <div class="mx-domain-card__head">
                  <div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${escapeHtmlStr(g.title)}</span>
                    <span class="mx-domain-card__pct ${g.pct >= 75 ? 'is-strong' : ''}">${g.pct}%</span>
                  </div>
                  <div class="mx-domain-card__meta">
                    <span class="mx-meta-full"><b class="mx-num">${g.mastered}</b> из <b class="mx-num">${g.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${g.mastered}</b> / <b class="mx-num">${g.total}</b></span>
                    ${g.srsCount > 0 ? `<span class="mx-srs-mini">SRS · ${g.srsCount}</span>` : ''}
                  </div>
                </div>
                ${renderDashProgressBarHTML(g.pct)}
              </button>`;
            })
            .join('')}
        </div>
      </section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков">
        <div class="mx-skills-head">
          <div class="mx-skills-head__top">
            <div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${res.isGlobalSearch ? 'Результаты поиска по всем направлениям' : escapeHtmlStr(res.activeGroup ? res.activeGroup.title : '')}</h2>
              <p class="mx-skills-head__sub" id="mx-focus-sub">${res.isGlobalSearch ? 'Найдено навыков: ' + res.filtered.length : 'Показано ' + res.filtered.length + ' из ' + res.counts.all + ' навыков'}</p>
            </div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="mx-search-input" type="search" class="mx-search-input" value="${escapeHtmlStr(kmSearchQuery)}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label>
          </div>
          <div class="mx-controls-bar">
            <div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${filterDefs
                .map(
                  (f) => `
                <button type="button" class="mx-tab" role="tab" aria-selected="${kmCurrentFilter === f.id}" data-mx-filter="${f.id}" data-ui-mx-filter="${f.id}">
                  <span>${f.label}</span>
                  <span class="mx-tab__cnt">${res.counts[f.id]}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
        <div class="mx-skill-list" id="mx-skills-container">
          ${renderMatrixSkillRowsHTML(res.filtered, res.isGlobalSearch, res.todayKey)}
        </div>
      </section>
    </div>
  `;
}

export function _v0_nodeCardHTML(n) {
  const st = nodeState(n);

  const icon = st === 'mastered' ? ICONS.check : st === 'locked' ? ICONS.lock : ICONS.dot;

  const prereqNames = n.prereqs.map((p) => NODES_BY_ID[p].title);

  return `

    <button class="node-card node-card--${st}" data-open="${n.id}">

      <div class="node-card__top">

        <span class="node-card__num">${n.bonus ? 'бонус' : '№ ' + n.num}</span>

        ${icon}

      </div>

      <h3 class="node-card__title">${n.title}</h3>

      <p class="node-card__summary">${n.summary}</p>

      ${prereqNames.length ? `<p class="node-card__prereq">Требует: ${prereqNames.join(', ')}</p>` : ''}

    </button>`;
}

export function _v0_viewTopic(id) {
  if (id === 'diag') return viewDiagnostic();

  const n = NODES_BY_ID[id];

  if (!n)
    return `<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;

  const st = nodeState(n);

  const stageTitle = STAGES[n.stage].title;

  let tag = '';

  if (st === 'mastered') tag = `<span class="state-tag state-tag--mastered">${ICONS.check} Пройдено</span>`;
  else if (st === 'available') tag = `<span class="state-tag state-tag--available">${ICONS.dot} Можно начинать</span>`;
  else tag = `<span class="state-tag state-tag--locked">${ICONS.lock} Пока закрыто</span>`;

  let lockedBlock = '';

  if (st === 'locked') {
    const names = unmetPrereqs(n)
      .map((p) => `<a href="#/topic/${p}" class="prereq-pill">${NODES_BY_ID[p].title}</a>`)
      .join('');

    lockedBlock = `<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${names}</div></div>`;
  }

  const lessonIds = LESSON_ORDER[n.id] || [];

  const earnedViaLessons = st === 'mastered' && !state.mastered.includes(n.id);

  let masteryBlock = '';

  if (st !== 'locked') {
    if (st === 'mastered' && earnedViaLessons) {
      masteryBlock = `<div class="mastery-box"><p class="meta">${ICONS.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`;
    } else if (st === 'mastered') {
      masteryBlock = `<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${n.id}">Отменить отметку</button></div>`;
    } else {
      masteryBlock = `<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${n.id}">Я уже уверенно знаю эту тему</button></div>`;
    }
  }

  const hasLessons = lessonIds.length > 0;

  const doneCount = lessonIds.filter(function (lid) {
    return state.completedLessons.includes(lid);
  }).length;

  const outlineHTML = n.outline
    .map(function (o) {
      if (typeof o === 'string') {
        return `<li>${ICONS.bullet}<span>${o} <span class="meta">— скоро</span></span></li>`;
      }

      const done = state.completedLessons.includes(o.lessonId);

      return `<li><a href="#/lesson/${o.lessonId}">${done ? ICONS.check : ICONS.dot}<span>${o.title}${done ? ' <span class="meta">— пройдено</span>' : ''}</span></a></li>`;
    })
    .join('');

  let contentNotice;

  if (hasLessons) {
    const remaining = n.outline.length - lessonIds.length;

    contentNotice =
      `Готово ${lessonIds.length} из ${n.outline.length} уроков модуля, пройдено ${doneCount} из ${lessonIds.length}.` +
      (remaining > 0 ? ' Остальное появится в одной из ближайших сессий.' : '');
  } else {
    contentNotice =
      'Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.';
  }

  return `

    <div class="container">

      <a href="#/map" class="back-link">${ICONS.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${stageTitle} · ${n.bonus ? 'бонус' : 'модуль № ' + n.num}</div>

      <h1 class="u-mb-12">${n.title}</h1>

      ${tag}

      <p>${n.summary}</p>

      <h3 style="margin:20px 0 4px;">Что внутри</h3>

      <ul class="outline-list">

        ${outlineHTML}

      </ul>

      ${lockedBlock}

      <div class="notice u-mt-16">${contentNotice}</div>

      ${masteryBlock}

    </div>`;
}

export function nodeCardHTML(n) {
  const st = nodeState(n);

  const icon = st === 'mastered' ? ICONS.check : st === 'locked' ? ICONS.lock : ICONS.dot;

  const prereqNames = n.prereqs.map((p) => (NODES_BY_ID[p] ? NODES_BY_ID[p].title : p));

  const unitIds = NODE_TO_UNITS_MAP[n.id] || [];

  let minTier = 4;

  if (unitIds.length > 0) {
    minTier = Math.min.apply(
      null,
      unitIds.map((uid) => getEffectiveUnitTier(uid))
    );
  } else if (n.id === 'diag') {
    minTier = getEchelonDisplayNum('start');
  }

  const eMeta = getEchelonMeta(minTier);

  const parallelBadge = n.stage === 1 ? `<span class="node-parallel-badge">🔀 Параллельная ветка</span>` : '';

  return `

    <button class="node-card node-card--${st}" data-open="${n.id}">

      <div class="node-card__top">

        <span class="node-card__num">${n.bonus ? 'бонус' : '№ ' + n.num}</span>

        <span class="echelon-badge ${eMeta.badgeClass}" style="margin-left:auto;margin-right:6px;">${eMeta.shortLabel}</span>

        ${icon}

      </div>

      <h3 class="node-card__title">${n.title}</h3>

      <p class="node-card__summary">${n.summary}</p>

      ${parallelBadge}

      ${unitIds.length ? `<p class="node-card__prereq" style="color:var(--moss-deep);font-weight:600;">Связанные уроки: ${unitIds.join(', ')}</p>` : ''}

      ${prereqNames.length ? `<p class="node-card__prereq">Требует: ${prereqNames.join(', ')}</p>` : ''}

    </button>`;
}

export const _origViewTopic = _v0_viewTopic;

export function viewTopic(id) {
  if (id === 'diag') return viewDiagnostic();

  const baseHtml = _origViewTopic(id);

  const unitIds = NODE_TO_UNITS_MAP[id] || [];

  if (!unitIds.length) return baseHtml;

  const unitCards = unitIds
    .map((uid) => {
      const u = UNITS_BY_ID[uid];

      if (!u) return '';

      const tr = getTrackForUnit(uid);

      const effTier = getEffectiveUnitTier(uid);

      const eMeta = INTERVIEW_ECHELONS[effTier] || INTERVIEW_ECHELONS[2];

      const uMp = u.skills.reduce((a, s) => a + getSkillMP(s.id), 0);

      const uMax = u.skills.length * 100;

      const firstSkill = u.skills[0];

      return `

      <div class="panel" style="margin:0;padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">

        <div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">

            <span class="echelon-badge ${eMeta.badgeClass}">${eMeta.shortLabel}</span>

            <span class="meta">${uMp}/${uMax} MP</span>

          </div>

          <div style="font-weight:700;font-size:.92rem;">Урок ${u.id} · ${cleanUnitTitle(u.id, u.title)}</div>

          <div class="meta" style="font-size:.78rem;">Навыков: ${u.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;">

          ${firstSkill ? `<button class="btn btn-primary u-btn-xs" data-py-open-skill="${firstSkill.id}">Открыть урок ${u.id}</button>` : ''}

          <a href="#${tr.routePrefix}/unittest/${u.id}" class="btn btn-ghost u-btn-xs">Unit Test ${u.id}</a>

        </div>

      </div>`;
    })
    .join('');

  const bridgeBlock = `

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">

        ${unitCards}

      </div>

    </div>`;

  return baseHtml.replace(/<\/div>\s*$/, bridgeBlock + '</div>');
}

export function previewMatrixHeatTile(title, domTitle, mp) {
  const el = document.getElementById('mx-heat-preview');
  if (!el) return;
  renderTrustedHtml(
    el,
    `<span class="u-fw-600 u-ink">${escapeHtmlStr(title)}</span><span class="mx-num u-muted u-shrink-0">${escapeHtmlStr(domTitle)} · ${mp}%</span>`
  );
}

export function setMatrixHeatMode(mode) {
  set_kmHeatMode(mode === 'domains' || mode === 'echelons' ? mode : 'all');
  set_kmGroupBy(kmHeatMode === 'echelons' ? 'echelons' : 'domains');
  render();
}

export function selectKhanTrack(trackKey) {
  set_kmActiveTrack(trackKey || 'python');
  if (kmGroupBy === 'echelons' && ECHELONS_BY_ID[String(trackKey)]) {
    set_kmGroupBy('echelons');
  } else if (MASTERY_TRACKS[String(trackKey)]) {
    set_kmGroupBy('domains');
  } else if (ECHELONS_BY_ID[String(trackKey)]) {
    set_kmGroupBy('echelons');
  }
  set_kmSearchQuery('');
  if (
    location.hash.startsWith('#/map') ||
    location.hash.startsWith('#/matrix') ||
    location.hash.startsWith('#/skills')
  ) {
    render();
  }
}

export function setMatrixGroupBy(mode) {
  set_kmGroupBy(mode === 'echelons' ? 'echelons' : 'domains');
  render();
}

export function setMatrixFilter(flt) {
  set_kmCurrentFilter(flt || 'all');
  updateMatrixSkillsSectionDOM();
}

export function searchMatrixSkills(q) {
  set_kmSearchQuery(String(q || ''));
  updateMatrixSkillsSectionDOM();
}

export function focusMatrixSrs() {
  set_kmCurrentFilter('srs');
  set_kmSearchQuery('');
  const inp = document.getElementById('mx-search-input');
  if (inp) inp.value = '';
  const groups = getMatrixGroups();
  const active = groups.find((g) => String(g.key) === String(kmActiveTrack));
  if (!active || !active.srsCount) {
    const withSrs = groups.find((g) => g.srsCount > 0);
    if (withSrs) {
      set_kmActiveTrack(withSrs.key);
      render();
      setTimeout(() => {
        document.getElementById('mx-skills-section')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      }, 40);
      return;
    }
  }
  updateMatrixSkillsSectionDOM();
  document.getElementById('mx-skills-section')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}

export function openKhanSkillModal(sid) {
  const s = resolveSkillOrUnit(sid) || PY_SKILLS_BY_ID[sid];
  if (!s) return;
  location.hash = getMatrixSkillHref(s);
}
