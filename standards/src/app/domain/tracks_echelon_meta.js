import { requestRender } from '../core/app_bus.js';
import { getIdeSolvedMap } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { pySkillViewState, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import {
  buildDynamicEchelonMeta,
  ECHELON_ORDER,
  getEchelonDisplayNum,
  getEchelonUnits,
  getOrderedEchelonIds,
  INTERVIEW_ECHELONS,
  resolveEchelonId,
  UNIT_INTERVIEW_META,
  UNIT_TO_ECHELON_ID,
} from './echelons.js';
import { ensurePySkillState } from './lesson_engine.js';
import { ALL_PY_SKILLS, ALL_UNITS_COMBINED, getSkillMP, MASTERY_TRACKS, PY_SKILLS_BY_ID } from './tracks.js';
import { DECK_TO_SKILLS_MAP, getCleanSkillFids, TASK_TO_SKILLS_MAP } from './tracks_utils.js';

export function syncDynamicEchelonLabels() {
  ECHELON_ORDER.forEach((/** @type {string} */ echId, /** @type {number} */ idx) => {
    {
      const meta = buildDynamicEchelonMeta(echId);
      /** @type {Record<string | number, any>} */ (INTERVIEW_ECHELONS)[echId] = meta;
      /** @type {Record<string | number, any>} */ (INTERVIEW_ECHELONS)[idx + 1] = meta;
      meta.units.forEach((/** @type {string} */ uid, /** @type {number} */ rankIdx) => {
        /** @type {Record<string, any>} */ (UNIT_INTERVIEW_META)[uid] = {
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
      const unitMetaMap = /** @type {Record<string, any>} */ (UNIT_INTERVIEW_META);
      const echMap = /** @type {Record<string | number, any>} */ (INTERVIEW_ECHELONS);
      const meta = unitMetaMap[u.id] || { echelonId: 'start', tier: 1, rank: 0, stackTag: 'core' };
      const em = echMap[meta.echelonId] || echMap[1];
      u.echelonId = meta.echelonId;
      u.tier = meta.tier;
      u.stackTag = 'core';
      u.tierLabel = em ? em.label : '';
      (u.skills || []).forEach((/** @type {any} */ s) => {
        s.echelonId = meta.echelonId;
        s.tier = meta.tier;
        s.stackTag = 'core';
        s.tierLabel = em ? em.label : '';
      });
    }
  });
}

/** @param {string} unitId */
export function getUnitEchelonId(unitId) {
  return /** @type {Record<string, string>} */ (UNIT_TO_ECHELON_ID)[unitId] || 'start';
}

/** @param {string} skillId */
export function getSkillEchelonId(skillId) {
  const s = /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[skillId];
  if (!s) return 'start';
  return getUnitEchelonId(s.unitId);
}

/** @param {string} unitId */
export function getEffectiveUnitTier(unitId) {
  return getEchelonDisplayNum(getUnitEchelonId(unitId));
}

/** @param {string} skillId */
export function getEffectiveSkillTier(skillId) {
  return getEchelonDisplayNum(getSkillEchelonId(skillId));
}

/** @param {number | string} taskId */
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
  const tObj = IDE_TASKS_BY_ID[Number(taskId)];
  if (!tObj) return 'start';
  const tr = String(tObj.tier || '');
  if (tr.includes('1') || tr.includes('2')) return 'start';
  if (tr.includes('3') || tr.includes('4')) return 'junior';
  if (tr.includes('5') || tr.includes('6')) return 'junior_plus';
  return 'middle_bigtech';
}

/** @param {number | string} taskId */
export function getTaskInterviewTier(taskId) {
  return getEchelonDisplayNum(getTaskEchelonId(taskId));
}

/** @param {string | Record<string, any> | null | undefined} deckOrId */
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

/** @param {string | Record<string, any> | null | undefined} deckOrId */
export function getDeckInterviewTier(deckOrId) {
  if (typeof deckOrId === 'string') {
    const cacheKey = 'v4:' + deckOrId;
    if (runtimeCache.deckTierCache && Object.prototype.hasOwnProperty.call(runtimeCache.deckTierCache, cacheKey)) {
      return runtimeCache.deckTierCache[cacheKey];
    }
    const res = getEchelonDisplayNum(getDeckEchelonId(deckOrId));
    const cache = runtimeCache.deckTierCache || (runtimeCache.deckTierCache = Object.create(null));
    if (cache) cache[cacheKey] = res;
    return res;
  }
  return getEchelonDisplayNum(getDeckEchelonId(deckOrId));
}

/** @param {string | number | null | undefined} idOrNum @param {string | null | undefined} [preferredTrackKey] */
export function getFirstUnmasteredSkillInEchelon(idOrNum, preferredTrackKey) {
  if (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) {
    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const echId = idOrNum ? resolveEchelonId(idOrNum) : null;
    const poolUnits = echId ? getEchelonUnits(echId, trackUnits) : trackUnits;
    for (let i = 0; i < poolUnits.length; i++) {
      const sk = (poolUnits[i].skills || []).find((/** @type {any} */ s) => getSkillMP(s.id) < 100);
      if (sk) return sk;
    }
    return (
      (MASTERY_TRACKS[preferredTrackKey].skills && MASTERY_TRACKS[preferredTrackKey].skills[0]) || ALL_PY_SKILLS[0]
    );
  }
  const units = idOrNum ? getEchelonUnits(idOrNum) : getEchelonUnits('all');
  for (let i = 0; i < units.length; i++) {
    const sk = (units[i].skills || []).find((/** @type {any} */ s) => getSkillMP(s.id) < 100);
    if (sk) return sk;
  }
  if (units.length > 0 && units[0].skills && units[0].skills.length > 0) return units[0].skills[0];
  return ALL_PY_SKILLS[0];
}

// Fast Anti-Procrastination Launcher (prioritizes Diagnostic Gaps -> 6 Echelons in Funnel Order)

/** @param {string | null | undefined} [preferredTrackKey] @param {string | null | undefined} [prefKid] */
export function startTwoMinuteMicroStep(preferredTrackKey, prefKid) {
  ensureExtendedState();

  /** @param {Record<string, any>} sk @param {string | null | undefined} [kid] */
  function goToSkillSprint(sk, kid) {
    const targetHash = '#' + sk.routePrefix + '/skill/' + sk.id;

    ensurePySkillState(sk.id);

    pySkillViewState.tab = 'theory';

    if (kid) pySkillViewState.kId = kid;

    pySkillViewState.sprintCelebration = null;

    if (location.hash === targetHash) requestRender();
    else location.hash = targetHash;
  }

  const skillsByIdMap = /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID);
  if (preferredTrackKey && skillsByIdMap[preferredTrackKey]) {
    goToSkillSprint(skillsByIdMap[preferredTrackKey], prefKid);

    return;
  }

  if (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) {
    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const orderedUnits = getEchelonUnits('all', trackUnits);
    /** @type {any[]} */
    const prefSkills = [];
    orderedUnits.forEach((/** @type {any} */ u) => {
      (u.skills || []).forEach((/** @type {any} */ s) => {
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

      const gSk = skillsByIdMap[gid];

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

/** @param {string} skillId */
export function getSkillFreshnessStatus(skillId) {
  ensureExtendedState();
  const skillsByIdMap = /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID);
  const sk = skillsByIdMap[skillId] ? skillsByIdMap[skillId] : null;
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
    const fIdSet = new Set(fIds);
    const cardKeys = Object.keys(state.cardSrs);
    for (let i = 0; i < cardKeys.length; i++) {
      const ck = cardKeys[i];
      const sepIdx = ck.indexOf(':');
      if (sepIdx <= 0) continue;
      const deckId = ck.slice(0, sepIdx);
      if (!fIdSet.has(deckId)) continue;
      totalTheory++;
      const ce = state.cardSrs[ck];
      if (ce && Number(ce.lastGrade) !== 1 && (!ce.dueDate || String(ce.dueDate) > today)) {
        freshTheory++;
      }
    }
  }
  if (totalTheory === 0 && kIds.length > 0) {
    const readSet = new Set(Array.isArray(state.readNotes) ? state.readNotes : []);
    kIds.forEach((/** @type {string} */ kid) => {
      {
        totalTheory++;
        const ns = state.noteSrs && state.noteSrs[kid];
        const due = ns ? ns.dueDate || ns.due : null;
        if (ns && !ns.errorTriggered && (!due || String(due) > today)) {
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
    taskIds.forEach((/** @type {number} */ tid) => {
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
