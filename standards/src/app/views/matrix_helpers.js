import { NODES } from '../../data/curriculum_core.js';
import { MATRIX_DOMAIN_META } from '../core/constants.js';
import { escapeHtmlStr, renderTrustedHtml } from '../core/html.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { kmActiveTrack, kmCurrentFilter, kmGroupBy, kmHeatMode, kmSearchQuery, state } from '../core/store.js';
import { getEchelonProgress, getOrderedEchelons, nodeState } from '../domain/echelons.js';
import { getNoteSrsInfo } from '../domain/note_srs.js';
import { getSkillMP, getTrackForSkill, MASTERY_TRACKS } from '../domain/tracks.js';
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
