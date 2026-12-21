import { NODES } from '../../data/chunks_bridge.js';
import { requestRender } from '../core/app_bus.js';
import { MATRIX_DOMAIN_META } from '../core/constants.js';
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
  getEchelonProgress,
  getEchelonUnits,
  getOrderedEchelons,
  nodeState,
} from '../domain/echelons.js';
import { getNoteSrsInfo } from '../domain/note_srs.js';
import { getSkillMP, getTrackForSkill, MASTERY_TRACKS, PY_SKILLS_BY_ID, resolveSkillOrUnit } from '../domain/tracks.js';
import { getCleanSkillFids } from '../domain/tracks_utils.js';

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

export function renderDashProgressBarHTML(pct) {
  return `<div class="dash-progress"><div class="dash-progress__fill${pct <= 0 ? ' is-zero' : ''}" style="width:${pct}%;"></div></div>`;
}

export function stageProgress() {
  return {
    total: NODES.length,

    mastered: NODES.filter((n) => nodeState(n) === 'mastered').length,

    available: NODES.filter((n) => nodeState(n) === 'available').length,

    locked: NODES.filter((n) => nodeState(n) === 'locked').length,
  };
}

export function firstOpenNode() {
  return NODES.find((n) => nodeState(n) === 'available') || null;
}

export function getMatrixTodayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function isSkillSrsDue(s, todayKey) {
  if (!s) return false;
  ensureExtendedState();
  const today = todayKey || getMatrixTodayKey();
  const mp = getSkillMP(s.id);
  if (mp < 100 && Array.isArray(state.diagnosticGaps) && state.diagnosticGaps.includes(s.id)) {
    return true;
  }
  const fIds = getCleanSkillFids(s);
  if (fIds.length > 0 && state.cardSrs && typeof state.cardSrs === 'object') {
    const keys = Object.keys(state.cardSrs);
    for (let i = 0; i < fIds.length; i++) {
      const pfx = fIds[i] + ':';
      for (let j = 0; j < keys.length; j++) {
        if (keys[j].indexOf(pfx) === 0) {
          const entry = state.cardSrs[keys[j]];
          if (entry && (Number(entry.lastGrade) === 1 || (entry.dueDate && String(entry.dueDate) <= today))) {
            return true;
          }
        }
      }
    }
  }
  const kIds = Array.isArray(s.kIds) ? s.kIds : [];
  if (kIds.length > 0) {
    for (let i = 0; i < kIds.length; i++) {
      const info = getNoteSrsInfo(kIds[i]);
      if (info && info.isDue) return true;
    }
  }
  return false;
}

export function getMatrixSkillStatus(s, todayKey) {
  const mp = getSkillMP(s.id);
  if (isSkillSrsDue(s, todayKey)) return 'srs';
  if (mp >= 100) return 'mastered';
  if (mp > 0) return 'inprogress';
  return 'ahead';
}

export function cleanMatrixSkillTitle(raw) {
  return String(raw || '')
    .replace(/^[\d.]+\s*[:·•-]\s*/i, '')
    .trim();
}

export function getMatrixDomainTitle(trackKey) {
  if (MATRIX_DOMAIN_META[trackKey]) return MATRIX_DOMAIN_META[trackKey].title;
  const tr = MASTERY_TRACKS[trackKey];
  if (!tr) return 'Направление';
  return String(tr.shortTitle || tr.title || '')
    .replace(/^[^\wА-Яа-яЁё]+\s*/, '')
    .replace(/^Модуль\s+\d+\s*[·•:-]\s*/i, '')
    .trim();
}

export function getMatrixSkillHref(s) {
  const trk = getTrackForSkill(s.id);
  const routePfx = s.routePrefix || (trk && trk.routePrefix) || '/python';
  return '#' + routePfx + '/skill/' + s.id;
}

export function getMatrixGroups() {
  const today = getMatrixTodayKey();
  if (kmGroupBy === 'echelons') {
    const ordered = getOrderedEchelons();
    return ordered.map((e) => {
      const ep = getEchelonProgress(e.id);
      const list = (ep && ep.skills) || [];
      const mastered = list.filter((s) => getSkillMP(s.id) >= 100).length;
      const srsCount = list.filter((s) => isSkillSrsDue(s, today)).length;
      const pct = list.length > 0 ? Math.round(list.reduce((acc, s) => acc + getSkillMP(s.id), 0) / list.length) : 0;
      return {
        key: e.id,
        title: e.shortTitle || e.title,
        skills: list,
        total: list.length,
        mastered,
        srsCount,
        pct,
      };
    });
  }
  const domainOrder = ['hr', 'python', 'web', 'backend', 'databases', 'algorithms', 'architecture', 'infra'];
  return domainOrder
    .filter((k) => MASTERY_TRACKS[k] && Array.isArray(MASTERY_TRACKS[k].skills) && MASTERY_TRACKS[k].skills.length > 0)
    .map((k) => {
      const list = MASTERY_TRACKS[k].skills;
      const mastered = list.filter((s) => getSkillMP(s.id) >= 100).length;
      const srsCount = list.filter((s) => isSkillSrsDue(s, today)).length;
      const pct = Math.round(list.reduce((acc, s) => acc + getSkillMP(s.id), 0) / (list.length || 1));
      return {
        key: k,
        title: getMatrixDomainTitle(k),
        skills: list,
        total: list.length,
        mastered,
        srsCount,
        pct,
      };
    });
}

export function renderMatrixSkillRowsHTML(skillsList, showDomainSubtitle, todayKey) {
  if (!skillsList.length) {
    return `<div style="padding:28px 10px;text-align:center;color:var(--ink-muted);font-size:0.86rem;">По выбранному фильтру или запросу навыки не найдены.</div>`;
  }
  return skillsList
    .map((s) => {
      const mp = getSkillMP(s.id);
      const isSrs = isSkillSrsDue(s, todayKey);
      const st = isSrs ? 'srs' : mp >= 100 ? 'mastered' : mp > 0 ? 'inprogress' : 'ahead';
      const discCls =
        st === 'mastered'
          ? ' mx-skill-disc--done'
          : st === 'srs'
            ? ' mx-skill-disc--warn'
            : st === 'inprogress'
              ? ' mx-skill-disc--active'
              : '';
      const discGlyph = st === 'mastered' ? '✓' : st === 'srs' ? '!' : st === 'inprogress' ? '●' : '○';
      const rowCls = st === 'inprogress' ? ' mx-skill-link--active' : '';
      const cleanTitle = cleanMatrixSkillTitle(s.title);
      const domainTitle = getMatrixDomainTitle(s.trackKey);
      const href = getMatrixSkillHref(s);

      return `
      <a href="${href}" class="mx-skill-link${rowCls}">
        <span class="mx-skill-link__left">
          <span class="mx-skill-disc${discCls}" aria-hidden="true">${discGlyph}</span>
          <span class="mx-skill-link__titles">
            <span class="mx-skill-link__name">${escapeHtmlStr(cleanTitle)}</span>
            ${showDomainSubtitle ? `<span class="mx-skill-link__domain">${escapeHtmlStr(domainTitle)}</span>` : ''}
          </span>
        </span>
        <span class="mx-skill-link__right">
          ${isSrs ? '<span class="mx-srs-mini">SRS</span>' : ''}
          <span class="mx-skill-link__pct">${mp}%</span>
          <span class="mx-skill-link__go" aria-hidden="true"></span>
        </span>
      </a>`;
    })
    .join('');
}

export function getMatrixFilteredSkills(groups) {
  const todayKey = getMatrixTodayKey();
  const q = kmSearchQuery.trim().toLowerCase();
  const isGlobalSearch = q.length > 0;
  const allSkills = getAllTrackSkills();
  const activeGroup = groups.find((g) => String(g.key) === String(kmActiveTrack)) || groups[0];
  const basePool = isGlobalSearch ? allSkills : activeGroup ? activeGroup.skills : allSkills;

  const searchPool = isGlobalSearch
    ? basePool.filter((s) => {
        const t = cleanMatrixSkillTitle(s.title).toLowerCase();
        const d = getMatrixDomainTitle(s.trackKey).toLowerCase();
        const desc = String(s.practiceDesc || '').toLowerCase();
        return t.indexOf(q) !== -1 || d.indexOf(q) !== -1 || desc.indexOf(q) !== -1;
      })
    : basePool;

  const counts = { all: searchPool.length, inprogress: 0, srs: 0, mastered: 0, ahead: 0 };
  searchPool.forEach((s) => {
    const st = getMatrixSkillStatus(s, todayKey);
    counts[st]++;
  });

  const filtered = searchPool.filter((s) => {
    if (kmCurrentFilter === 'all') return true;
    return getMatrixSkillStatus(s, todayKey) === kmCurrentFilter;
  });

  return { activeGroup, isGlobalSearch, counts, filtered, todayKey };
}

export function updateMatrixSkillsSectionDOM() {
  const groups = getMatrixGroups();
  const res = getMatrixFilteredSkills(groups);
  const titleEl = document.getElementById('mx-focus-title');
  const subEl = document.getElementById('mx-focus-sub');
  const listEl = document.getElementById('mx-skills-container');
  const tabsEl = document.getElementById('mx-filter-tablist');

  if (titleEl) {
    titleEl.textContent = res.isGlobalSearch
      ? 'Результаты поиска по всем направлениям'
      : res.activeGroup
        ? res.activeGroup.title
        : 'Навыки';
  }
  if (subEl) {
    subEl.textContent = res.isGlobalSearch
      ? `Найдено навыков: ${res.filtered.length}`
      : `Показано ${res.filtered.length} из ${res.counts.all} навыков`;
  }
  if (tabsEl) {
    tabsEl.querySelectorAll('[data-mx-filter]').forEach((btn) => {
      const fid = btn.getAttribute('data-mx-filter');
      btn.setAttribute('aria-selected', String(fid === kmCurrentFilter));
      const cntEl = btn.querySelector('.mx-tab__cnt');
      if (cntEl && res.counts[fid] !== undefined) cntEl.textContent = String(res.counts[fid]);
    });
  }
  if (listEl) {
    renderTrustedHtml(listEl, renderMatrixSkillRowsHTML(res.filtered, res.isGlobalSearch, res.todayKey));
  }
}

export function renderMatrixHeatBodyHTML(allSkills, activeGroupSkills, todayKey) {
  const renderTile = function (s) {
    const mp = getSkillMP(s.id);
    const st = getMatrixSkillStatus(s, todayKey);
    const cleanTitle = cleanMatrixSkillTitle(s.title);
    const domTitle = getMatrixDomainTitle(s.trackKey);
    const href = getMatrixSkillHref(s);
    const titleEsc = escapeHtmlStr(cleanTitle);
    const domEsc = escapeHtmlStr(domTitle);
    return `<a href="${href}" class="mx-heat-tile mx-heat-tile--${st}" title="${titleEsc} · ${mp}%" aria-label="${titleEsc} (${mp}%)" data-ui-heat-title="${titleEsc}" data-ui-heat-dom="${domEsc}" data-ui-heat-pct="${mp}"></a>`;
  };

  const list = kmHeatMode === 'all' ? allSkills : activeGroupSkills || allSkills;
  return `<div class="mx-heat-grid" role="list" aria-label="Тепловая карта навыков">${list.map(renderTile).join('')}</div>`;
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
  let m = 0;
  let p = 0;
  let f = 0;
  let pr = 0;
  let n = 0;
  let sumMp = 0;
  skills.forEach((s) => {
    const mp = getSkillMP(s.id);
    sumMp += mp;
    if (mp >= 100) m++;
    else if (mp >= 80) p++;
    else if (mp >= 50) f++;
    else if (mp > 0) pr++;
    else n++;
  });
  const maxMp = total * 100;
  const pct = Math.round((sumMp / maxMp) * 100);
  const res = { targetKey, total, m, p, f, pr, n, sumMp, maxMp, pct, skills };
  if (kmStore) kmStore.map[targetKey] = res;
  return res;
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
  requestRender();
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
    requestRender();
  }
}

export function setMatrixGroupBy(mode) {
  set_kmGroupBy(mode === 'echelons' ? 'echelons' : 'domains');
  requestRender();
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
      requestRender();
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
