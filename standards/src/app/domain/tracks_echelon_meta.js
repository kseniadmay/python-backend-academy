import { escapeHtmlStr } from '../core/html.js';
import { getIdeSolvedMap } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { pySkillViewState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { getCleanSkillFids, getCleanSkillTids } from '../views/python_mastery.js';
import { render } from '../views/router.js';
import {
  ECHELON_ORDER,
  ECHELON_STYLE_TOKENS,
  ECHELONS_BY_ID,
  getEchelonDisplayNum,
  getEchelonMeta,
  getEchelonUnits,
  getOrderedEchelonIds,
  INTERVIEW_ECHELONS,
  resolveEchelonId,
  UNIT_INTERVIEW_META,
  UNIT_TO_ECHELON_ID,
} from './echelons.js';
import { ensurePySkillState } from './lesson_engine.js';
import { getMatchingDecksForNote, getMatchingTasksForNote } from './note_srs.js';
import { ALL_PY_SKILLS, ALL_UNITS_COMBINED, getSkillMP, MASTERY_TRACKS, PY_SKILLS_BY_ID } from './tracks.js';

export function buildDynamicEchelonMeta(echId) {
  const base = ECHELONS_BY_ID[echId] || ECHELONS_BY_ID.start;
  const idx = ECHELON_ORDER.indexOf(base.id);
  const tierNum = idx >= 0 ? idx + 1 : 1;
  const st = ECHELON_STYLE_TOKENS[tierNum] || ECHELON_STYLE_TOKENS[1];
  const _isLightEch = isLightThemeActive();
  const _echColor = _isLightEch && tierNum === 1 ? '#6d28d9' : st.color;
  const _echGrad = _isLightEch && tierNum === 1 ? 'linear-gradient(90deg, #6d28d9, #8b5cf6)' : st.gradient;
  return {
    id: base.id,
    tier: tierNum,
    icon: base.icon,
    title: base.title,
    shortTitle: base.shortTitle,
    badgeClass: 'echelon-badge--t' + tierNum,
    pillClass: 'echelon-pill--t' + tierNum,
    label: base.icon + ' Эшелон ' + tierNum + ' · ' + base.title,
    shortLabel: base.icon + ' Эшелон ' + tierNum + ' · ' + base.shortTitle,
    optionLabel: base.icon + ' Эшелон ' + tierNum + ' · ' + base.shortTitle,
    focus: base.focus,
    targetLabel: base.targetLabel,
    desc: base.desc,
    units: base.units.slice(),
    color: _echColor,
    gradient: _echGrad,
  };
}

export function getOrderedEchelons() {
  return ECHELON_ORDER.map((id) => buildDynamicEchelonMeta(id));
}

export const UNITS_BY_ID = {};

export const TASK_TO_SKILLS_MAP = {};

export const DECK_TO_SKILLS_MAP = {};

export function getDefaultActiveEchelonId() {
  for (let i = 0; i < ECHELON_ORDER.length; i++) {
    const ech = ECHELONS_BY_ID[ECHELON_ORDER[i]];
    if (ech && ech.units.some((uid) => Boolean(UNITS_BY_ID[uid]))) {
      return ech.id;
    }
  }
  return 'start';
}

export function syncDynamicEchelonLabels() {
  ECHELON_ORDER.forEach((echId, idx) => {
    {
      const meta = buildDynamicEchelonMeta(echId);
      INTERVIEW_ECHELONS[echId] = meta;
      INTERVIEW_ECHELONS[idx + 1] = meta;
      meta.units.forEach((uid, rankIdx) => {
        UNIT_INTERVIEW_META[uid] = {
          echelonId: echId,
          tier: idx + 1,
          rank: rankIdx,
          stackTag: 'core',
        };
      });
    }
  });
  ALL_UNITS_COMBINED.forEach((u) => {
    {
      const meta = UNIT_INTERVIEW_META[u.id] || { echelonId: 'start', tier: 1, rank: 0, stackTag: 'core' };
      const em = INTERVIEW_ECHELONS[meta.echelonId] || INTERVIEW_ECHELONS[1];
      u.echelonId = meta.echelonId;
      u.tier = meta.tier;
      u.stackTag = 'core';
      u.tierLabel = em ? em.label : '';
      (u.skills || []).forEach((s) => {
        s.echelonId = meta.echelonId;
        s.tier = meta.tier;
        s.stackTag = 'core';
        s.tierLabel = em ? em.label : '';
      });
    }
  });
}

export function getUnitEchelonId(unitId) {
  return UNIT_TO_ECHELON_ID[unitId] || 'start';
}

export function getSkillEchelonId(skillId) {
  const s = PY_SKILLS_BY_ID[skillId];
  if (!s) return 'start';
  return getUnitEchelonId(s.unitId);
}

export function getEffectiveUnitTier(unitId) {
  return getEchelonDisplayNum(getUnitEchelonId(unitId));
}

export function getEffectiveSkillTier(skillId) {
  return getEchelonDisplayNum(getSkillEchelonId(skillId));
}

export function renderEchelonBadge(idOrNum, extraText) {
  const em = getEchelonMeta(idOrNum);
  return `<span class="echelon-badge ${em.badgeClass}" title="${escapeHtmlStr(em.desc)}">${em.shortLabel}${extraText ? ' · ' + extraText : ''}</span>`;
}

export function getTaskEchelonId(taskId) {
  const skills = TASK_TO_SKILLS_MAP[taskId];
  if (skills && skills.length > 0) {
    let bestId = getSkillEchelonId(skills[0].id);
    let bestNum = getEchelonDisplayNum(bestId);
    for (let i = 1; i < skills.length; i++) {
      const candId = getSkillEchelonId(skills[i].id);
      const candNum = getEchelonDisplayNum(candId);
      if (candNum < bestNum) {
        bestNum = candNum;
        bestId = candId;
      }
    }
    return bestId;
  }
  const tObj = IDE_TASKS_BY_ID[taskId];
  if (!tObj) return 'start';
  const tr = String(tObj.tier || '');
  if (tr.includes('1') || tr.includes('2')) return 'start';
  if (tr.includes('3') || tr.includes('4')) return 'junior';
  if (tr.includes('5') || tr.includes('6')) return 'junior_plus';
  return 'middle_bigtech';
}

export function getTaskInterviewTier(taskId) {
  return getEchelonDisplayNum(getTaskEchelonId(taskId));
}

export function getDeckEchelonId(deckOrId) {
  const deckId = deckOrId && typeof deckOrId === 'object' ? deckOrId.id : deckOrId;
  const skills = DECK_TO_SKILLS_MAP[deckId];
  if (skills && skills.length > 0) {
    let bestId = getSkillEchelonId(skills[0].id);
    let bestNum = getEchelonDisplayNum(bestId);
    for (let i = 1; i < skills.length; i++) {
      const candId = getSkillEchelonId(skills[i].id);
      const candNum = getEchelonDisplayNum(candId);
      if (candNum < bestNum) {
        bestNum = candNum;
        bestId = candId;
      }
    }
    return bestId;
  }
  if (deckOrId && typeof deckOrId === 'object' && deckOrId.unitId) {
    return getUnitEchelonId(deckOrId.unitId);
  }
  return 'start';
}

export function getDeckInterviewTier(deckOrId) {
  if (typeof deckOrId === 'string') {
    const cacheKey = 'v4:' + deckOrId;
    if (runtimeCache.deckTierCache && Object.prototype.hasOwnProperty.call(runtimeCache.deckTierCache, cacheKey)) {
      return runtimeCache.deckTierCache[cacheKey];
    }
    const res = getEchelonDisplayNum(getDeckEchelonId(deckOrId));
    if (!runtimeCache.deckTierCache) runtimeCache.deckTierCache = Object.create(null);
    runtimeCache.deckTierCache[cacheKey] = res;
    return res;
  }
  return getEchelonDisplayNum(getDeckEchelonId(deckOrId));
}

export function getFirstUnmasteredSkillInEchelon(idOrNum, preferredTrackKey) {
  if (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) {
    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const echId = idOrNum ? resolveEchelonId(idOrNum) : null;
    const poolUnits = echId ? getEchelonUnits(echId, trackUnits) : trackUnits;
    for (let i = 0; i < poolUnits.length; i++) {
      const sk = (poolUnits[i].skills || []).find((s) => getSkillMP(s.id) < 100);
      if (sk) return sk;
    }
    return (
      (MASTERY_TRACKS[preferredTrackKey].skills && MASTERY_TRACKS[preferredTrackKey].skills[0]) || ALL_PY_SKILLS[0]
    );
  }
  const units = idOrNum ? getEchelonUnits(idOrNum) : getEchelonUnits('all');
  for (let i = 0; i < units.length; i++) {
    const sk = (units[i].skills || []).find((s) => getSkillMP(s.id) < 100);
    if (sk) return sk;
  }
  if (units.length > 0 && units[0].skills && units[0].skills.length > 0) return units[0].skills[0];
  return ALL_PY_SKILLS[0];
}

// Fast Anti-Procrastination Launcher (prioritizes Diagnostic Gaps -> 6 Echelons in Funnel Order)

export function startTwoMinuteMicroStep(preferredTrackKey, prefKid) {
  ensureExtendedState();

  function goToSkillSprint(sk, kid) {
    const targetHash = '#' + sk.routePrefix + '/skill/' + sk.id;

    ensurePySkillState(sk.id);

    pySkillViewState.tab = 'theory';

    if (kid) pySkillViewState.kId = kid;

    pySkillViewState.sprintCelebration = null;

    if (location.hash === targetHash) render();
    else location.hash = targetHash;
  }

  if (preferredTrackKey && PY_SKILLS_BY_ID[preferredTrackKey]) {
    goToSkillSprint(PY_SKILLS_BY_ID[preferredTrackKey], prefKid);

    return;
  }

  if (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) {
    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const orderedUnits = getEchelonUnits('all', trackUnits);
    const prefSkills = [];
    orderedUnits.forEach((u) => {
      (u.skills || []).forEach((s) => {
        prefSkills.push(s);
      });
    });
    prefSkills.sort((a, b) => {
      const gapA = state.diagnosticGaps.includes(a.id) ? 0 : 1;
      const gapB = state.diagnosticGaps.includes(b.id) ? 0 : 1;
      if (gapA !== gapB) return gapA - gapB;
      return getEffectiveSkillTier(a.id) - getEffectiveSkillTier(b.id);
    });

    for (let i = 0; i < prefSkills.length; i++) {
      const sk = prefSkills[i];

      if (getSkillMP(sk.id) < 100) {
        goToSkillSprint(sk);

        return;
      }
    }
  }

  if (state.diagnosticGaps && state.diagnosticGaps.length > 0) {
    for (let i = 0; i < state.diagnosticGaps.length; i++) {
      const gid = state.diagnosticGaps[i];

      const gSk = PY_SKILLS_BY_ID[gid];

      if (gSk && getSkillMP(gSk.id) < 100) {
        goToSkillSprint(gSk);

        return;
      }
    }
  }

  const orderedIds = getOrderedEchelonIds();

  for (let ei = 0; ei < orderedIds.length; ei++) {
    const echUnits = getEchelonUnits(orderedIds[ei]);

    for (let ui = 0; ui < echUnits.length; ui++) {
      const uSkills = echUnits[ui].skills || [];

      for (let si = 0; si < uSkills.length; si++) {
        const sk = uSkills[si];

        if (getSkillMP(sk.id) < 100) {
          goToSkillSprint(sk);

          return;
        }
      }
    }
  }

  const fallbackTr = (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) || MASTERY_TRACKS.python;

  const firstSk = (fallbackTr.skills && fallbackTr.skills[0]) || ALL_PY_SKILLS[0];

  if (firstSk) goToSkillSprint(firstSk);
}

export function fallbackCopyText(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) {
    logRuntimeWarning('domain/tracks', e);
  }
}

export function pluralRuTopics(n) {
  const abs = Math.abs(n || 0) % 100;

  const n1 = abs % 10;

  if (abs > 10 && abs < 20) return 'тем';

  if (n1 > 1 && n1 < 5) return 'темы';

  if (n1 === 1) return 'тема';

  return 'тем';
}

export function getSkillBeadsPlan(sk) {
  if (!sk) return [];
  const kIds = Array.isArray(sk.kIds) ? sk.kIds.filter((k) => typeof k === 'string' && k) : [];
  const fIds = getCleanSkillFids(sk);
  const tIds = getCleanSkillTids(sk);
  const usedFids = new Set();
  const usedTids = new Set();

  const plan = kIds.map((kId, idx) => {
    const rawDecks = getMatchingDecksForNote(kId, sk);
    const deckIds = [];
    rawDecks.forEach((fid) => {
      if (typeof fid === 'string' && fIds.includes(fid) && !usedFids.has(fid)) {
        usedFids.add(fid);
        deckIds.push(fid);
      }
    });

    const rawTasks = getMatchingTasksForNote(kId, sk);
    const taskIds = [];
    rawTasks.forEach((tid) => {
      {
        const key = String(tid);
        if (tIds.some((t) => String(t) === key) && !usedTids.has(key)) {
          usedTids.add(key);
          taskIds.push(tid);
        }
      }
    });

    return { kId, idx, deckIds, taskIds };
  });

  if (plan.length > 0) {
    const lastCluster = plan[plan.length - 1];
    fIds.forEach((fid) => {
      if (!usedFids.has(fid)) {
        usedFids.add(fid);
        lastCluster.deckIds.push(fid);
      }
    });
    tIds.forEach((tid) => {
      {
        const key = String(tid);
        if (!usedTids.has(key)) {
          usedTids.add(key);
          lastCluster.taskIds.push(tid);
        }
      }
    });
  }

  return plan;
}

export function getSkillFreshnessStatus(skillId) {
  ensureExtendedState();
  const sk = PY_SKILLS_BY_ID[skillId] ? PY_SKILLS_BY_ID[skillId] : null;
  if (!sk) {
    return {
      skillId,
      pct: 0,
      theoryScore: 0,
      practiceScore: 0,
      foundationOk: false,
      status: 'practice',
      label: 'Нужна практика',
    };
  }
  const today = dateIsoKey();
  const mp = getSkillMP(skillId);
  const fIds = getCleanSkillFids(sk);
  const kIds = Array.isArray(sk.notes) && sk.notes.length ? sk.notes : Array.isArray(sk.kIds) ? sk.kIds : [];
  const taskIds = Array.isArray(sk.taskIds) ? sk.taskIds : [];
  const solvedMap = getIdeSolvedMap();

  // 1. Theory freshness (cards + notes)
  let totalTheory = 0;
  let freshTheory = 0;
  if (fIds.length > 0 && state.cardSrs) {
    const cardKeys = Object.keys(state.cardSrs);
    fIds.forEach((fid) => {
      {
        const pfx = fid + ':';
        cardKeys.forEach((ck) => {
          if (ck.indexOf(pfx) === 0) {
            totalTheory++;
            const ce = state.cardSrs[ck];
            if (ce && Number(ce.lastGrade) !== 1 && (!ce.dueDate || String(ce.dueDate) > today)) {
              freshTheory++;
            }
          }
        });
      }
    });
  }
  if (totalTheory === 0 && kIds.length > 0) {
    const readSet = new Set(Array.isArray(state.readNotes) ? state.readNotes : []);
    kIds.forEach((kid) => {
      {
        totalTheory++;
        const ns = state.noteSrs && state.noteSrs[kid];
        if (ns && (!ns.due || String(ns.due) > today)) {
          freshTheory++;
        } else if (!ns && readSet.has(kid)) {
          freshTheory += 0.85;
        }
      }
    });
  }
  const theoryScore = totalTheory > 0 ? Math.round((freshTheory / totalTheory) * 100) : mp >= 80 ? 100 : 0;

  // 2. Practice freshness
  let practiceScore = 100;
  if (taskIds.length > 0) {
    let solvedCount = 0;
    let sumFresh = 0;
    taskIds.forEach((tid) => {
      {
        const isSolved = solvedMap[tid] === 'solved';
        const ts = state.taskSrs && state.taskSrs[String(tid)];
        if (isSolved || ts) {
          solvedCount++;
          if (ts) {
            if (ts.neededHelp || (ts.due && String(ts.due) <= today)) {
              sumFresh += ts.neededHelp ? 55 : 65;
            } else {
              sumFresh += 100;
            }
          } else {
            sumFresh += 90;
          }
        }
      }
    });
    if (solvedCount === 0) {
      practiceScore = 0;
    } else {
      practiceScore = Math.round(sumFresh / taskIds.length);
    }
  }

  const foundationOk = mp >= 80 && (taskIds.length === 0 || practiceScore > 0);
  let pct = Math.round(theoryScore * 0.5 + practiceScore * 0.5);
  // Hard cap: cannot be 100% if either theory or practice is not 100%
  if (taskIds.length > 0 && practiceScore < 100) {
    pct = Math.min(pct, practiceScore === 0 ? 50 : 95);
  }
  if (theoryScore < 100) {
    pct = Math.min(pct, 95);
  }

  let status = 'fresh';
  let label = 'В тонусе';
  if (taskIds.length > 0 && practiceScore < 100 && practiceScore <= theoryScore) {
    status = 'practice';
    label = 'Нужна практика';
  } else if (theoryScore < 100) {
    status = 'theory';
    label = 'Освежить теорию';
  }
  return { skillId, pct, theoryScore, practiceScore, foundationOk, status, label };
}

export const cleanUnitTitle = function (id, title) {
  if (!title) return '';

  return String(title)

    .replace(/^(?:Юнит|Урок|Модуль)\s+[\d.]+\s*[:·•\-–—]?\s*/i, '')

    .replace(
      new RegExp(`^(?:(?:Юнит|Урок|Модуль)\\s*)?${String(id || '').replace('.', '\\.')}\\s*[:·•\\-–—]?\\s*`, 'i'),
      ''
    )

    .trim();
};

export function pluralizeRuCards(n) {
  const rem = Math.abs(Number(n) || 0) % 100;
  const last = rem % 10;
  if (rem >= 11 && rem <= 19) return 'карточек';
  if (last === 1) return 'карточка';
  if (last >= 2 && last <= 4) return 'карточки';
  return 'карточек';
}
