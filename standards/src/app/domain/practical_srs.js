import { PRACTICE_DOMAIN_LABELS } from '../core/constants.js';
import { getIdeSolvedMap, localSaveState, saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { practiceReviewState, state } from '../core/store.js';
import { addDaysToIsoKey, dateIsoKey } from '../core/time_and_streak.js';
import { _boostPeekedNoteRefsForTask, _clearOpenedNoteRefsForTask, getTaskCanonicalNoteId } from './note_resolvers.js';
import { healNoteSrsFromTaskSuccess, syncNoteSrsFromTaskFailure } from './note_srs_sync.js';
import { getEffectiveSrsQueueResetAt, isNoteAllowedInSrsQueue, syncStage1LessonsToSrs } from './srs_filters.js';
import { getTrackForSkill } from './tracks.js';
import { getEffectiveSkillTier, getSkillFreshnessStatus, getTaskInterviewTier } from './tracks_echelon_meta.js';

export { getTaskCanonicalNoteId };

/** @returns {number} */
export function getPracticeDailyLimit() {
  ensureExtendedState();
  const v = Number(state.practiceDailyLimit);
  return v === 3 || v === 5 || v === 10 ? v : 0;
}

/** @param {number} limitVal @returns {number} */
export function setPracticeDailyLimit(limitVal) {
  ensureExtendedState();
  const n = Number(limitVal);
  state.practiceDailyLimit = n === 3 || n === 5 || n === 10 ? n : 0;
  state.updatedAt = Date.now();
  localSaveState(state);
  return state.practiceDailyLimit;
}

/** @param {import('../types.d.ts').IdeTaskObj | null | undefined} task @param {import('../types.d.ts').TaskSrsEntry | null} [entry] @returns {boolean} */
export function isTaskAllowedInSrsQueue(task, entry) {
  const resetAt = getEffectiveSrsQueueResetAt();
  const taskTs = Number(entry && entry.reviewedAt) || 0;
  if (resetAt > 0 && taskTs < resetAt) return false;
  if (entry && entry.neededHelp) return true;
  const p = globalThis.window ? runtimeCache.privateProfileData : null;
  if (!p) return true;
  const ui = p.ui && typeof p.ui === 'object' ? p.ui : {};
  const allowed = Array.isArray(ui.practiceSrsAllowedEchelons)
    ? ui.practiceSrsAllowedEchelons
    : Array.isArray(p.practiceSrsAllowedEchelons)
      ? p.practiceSrsAllowedEchelons
      : Array.isArray(ui.noteSrsAllowedEchelons)
        ? ui.noteSrsAllowedEchelons
        : Array.isArray(p.noteSrsAllowedEchelons)
          ? p.noteSrsAllowedEchelons
          : [1, 2];
  if (!allowed.length) return true;
  const skId = String((entry && entry.skillId) || (task && task.skillId) || '').trim();
  /** @type {number | null} */
  let tier = null;
  if (skId) {
    const t = getEffectiveSkillTier(skId);
    if (typeof t === 'number' && !Number.isNaN(t)) tier = t;
  }
  if (tier === null && task && task.id !== undefined) {
    const tt = getTaskInterviewTier(task.id);
    if (typeof tt === 'number' && !Number.isNaN(tt)) tier = tt;
  }
  if (tier === null && task && task.noteId) {
    return isNoteAllowedInSrsQueue(task.noteId);
  }
  if (tier === null) return true;
  if (allowed.includes(tier)) return true;
  if (entry && entry.lastReviewed && !entry.syncedFromSolved) {
    const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;
    if (cutoffTs <= 0) return true;
    const revTs = Date.parse(String(entry.lastReviewed) + 'T23:59:59');
    if (!Number.isNaN(revTs) && revTs >= cutoffTs) return true;
    if (taskTs >= cutoffTs) return true;
  }
  return false;
}

/** @returns {number} */
export function getPracticeReviewedTodayCount() {
  ensureExtendedState();
  syncStage1LessonsToSrs();
  const today = dateIsoKey();
  const srs = state.taskSrs || {};
  let cnt = 0;
  Object.keys(srs).forEach((k) => {
    const entry = srs[k];
    const task = IDE_TASKS_BY_ID[Number(k)];
    if (entry && entry.lastPracticeReviewDate === today && (!task || isTaskAllowedInSrsQueue(task, entry))) cnt++;
  });
  return cnt;
}

/** @param {import('../types.d.ts').IdeTaskObj | null | undefined} task @returns {string} */
export function getTaskDomainKey(task) {
  if (!task) return 'py';
  const sid = task.skillId || '';
  if (sid) {
    const trk = getTrackForSkill(sid);
    if (trk && trk.routePrefix) {
      const pfx = trk.routePrefix.replace(/^\//, '');
      if (pfx === 'python') return 'py';
      if (pfx === 'algorithms') return 'algo';
      if (pfx === 'databases') return 'db';
      if (pfx === 'architecture') return 'arch';
      if (/** @type {Record<string, string>} */ (PRACTICE_DOMAIN_LABELS)[pfx]) return pfx;
    }
  }
  const top = String(task.topic || '');
  if (top.includes('Python')) return 'py';
  if (top.includes('Инфра')) return 'infra';
  return 'backend';
}

/** @param {number | string} taskId @param {string} outcome @param {Record<string, any>} meta */
function syncTaskOutcomeWithNotes(taskId, outcome, meta) {
  if (outcome === 'again' || outcome === 'hard') {
    try {
      syncNoteSrsFromTaskFailure(taskId, {
        skillId: meta.skillId,
        outcome,
        failedAttempts: meta.failedAttempts,
        usedHelp: meta.usedHelp,
      });
    } catch (_e) {
      logRuntimeWarning('domain/practical_srs', _e);
    }
    try {
      _boostPeekedNoteRefsForTask(taskId, true);
    } catch (_e) {
      logRuntimeWarning('domain/practical_srs', _e);
    }
  } else if (outcome === 'good' || outcome === 'easy') {
    try {
      healNoteSrsFromTaskSuccess(taskId, { skillId: meta.skillId });
    } catch (_e) {
      logRuntimeWarning('domain/practical_srs', _e);
    }
    try {
      _clearOpenedNoteRefsForTask(taskId);
    } catch (_e) {
      logRuntimeWarning('domain/practical_srs', _e);
    }
  }
}

/** @param {Record<string, any> | null | undefined} prev @param {boolean} isSameDay @param {string} outcome */
function computeNextTaskSrsMetrics(prev, isSameDay, outcome) {
  let baseInterval, baseEase, baseReps, baseLapses;
  if (isSameDay && prev) {
    const hasBase = typeof prev.dayBaseInterval === 'number';
    baseInterval = hasBase
      ? prev.dayBaseInterval
      : (Number(prev.reps) || 0) <= 1
        ? 0
        : Math.max(0, Math.round((Number(prev.interval) || 0) / 2.5));
    baseEase =
      typeof prev.dayBaseEase === 'number' ? Math.max(1.3, prev.dayBaseEase) : Math.max(1.3, Number(prev.ease) || 2.5);
    baseReps = typeof prev.dayBaseReps === 'number' ? prev.dayBaseReps : Math.max(0, (Number(prev.reps) || 0) - 1);
    baseLapses =
      typeof prev.dayBaseLapses === 'number'
        ? prev.dayBaseLapses
        : Math.max(0, (Number(prev.lapses) || 0) - (prev.lastOutcome === 'again' ? 1 : 0));
  } else {
    baseInterval = prev ? Number(prev.interval) || 0 : 0;
    baseEase = prev ? Math.max(1.3, Number(prev.ease) || 2.5) : 2.5;
    baseReps = prev ? Number(prev.reps) || 0 : 0;
    baseLapses = prev ? Number(prev.lapses) || 0 : 0;
  }
  let ease = baseEase;
  let reps = baseReps;
  let lapses = baseLapses;
  let nextInterval = 1;
  let neededHelp = false;
  let normOutcome = outcome;
  if (outcome === 'again') {
    nextInterval = 1;
    neededHelp = true;
    lapses = baseLapses + 1;
    ease = Math.max(1.3, Number((baseEase - 0.2).toFixed(2)));
  } else if (outcome === 'hard') {
    nextInterval = baseInterval > 0 ? Math.max(2, Math.round(baseInterval * 1.2)) : 2;
    reps = baseReps + 1;
    ease = Math.max(1.3, Number((baseEase - 0.15).toFixed(2)));
  } else if (outcome === 'good') {
    nextInterval = baseInterval > 0 ? Math.max(3, Math.round(baseInterval * baseEase)) : 3;
    reps = baseReps + 1;
  } else {
    normOutcome = 'easy';
    nextInterval = baseInterval > 0 ? Math.max(7, Math.round(baseInterval * baseEase * 1.35)) : 7;
    reps = baseReps + 1;
    ease = Math.min(3.0, Number((baseEase + 0.1).toFixed(2)));
  }
  return { baseInterval, baseEase, baseReps, baseLapses, ease, reps, lapses, nextInterval, neededHelp, normOutcome };
}

/** @param {number | string} taskId @param {Record<string, any> | null} [opts] @returns {import('../types.d.ts').TaskSrsEntry | null} */
export function recordTaskSrsReview(taskId, opts) {
  ensureExtendedState();
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = IDE_TASKS_BY_ID[Number(taskId)] || {};
  const today = dateIsoKey();
  const prev = state.taskSrs && state.taskSrs[tidStr] ? state.taskSrs[tidStr] : null;
  const isSameDay = !!(prev && prev.lastReviewed === today);
  const failedAttempts = Number(o.failedAttempts) || 0;
  const usedHelp = !!o.usedHelp;
  let outcome = o.outcome || '';
  if (!outcome) {
    if (usedHelp || failedAttempts >= 3) outcome = 'again';
    else if (failedAttempts === 2) outcome = 'hard';
    else if (failedAttempts === 1) outcome = 'good';
    else outcome = 'easy';
  }
  if (isSameDay && !o.explicitRating && !(o.fromPracticeReview && prev.neededHelp)) {
    if (outcome === 'good' || outcome === 'easy') {
      try {
        _clearOpenedNoteRefsForTask(taskId);
      } catch (_e) {
        logRuntimeWarning('domain/practical_srs', _e);
      }
    }
    if (o.skillId && !prev.skillId) {
      prev.skillId = o.skillId;
      state.updatedAt = Date.now();
      saveState(state);
    }
    return prev;
  }
  if (isSameDay && o.explicitRating && prev.lastOutcome === outcome) {
    let touched = false;
    if (o.fromPracticeReview && prev.lastPracticeReviewDate !== today) {
      prev.lastPracticeReviewDate = today;
      touched = true;
    }
    syncTaskOutcomeWithNotes(taskId, outcome, {
      skillId: prev.skillId || o.skillId || tObj.skillId || '',
      failedAttempts,
      usedHelp,
    });
    if (touched) {
      state.updatedAt = Date.now();
      saveState(state);
    }
    return prev;
  }
  const m = computeNextTaskSrsMetrics(prev, isSameDay, outcome);
  const due = addDaysToIsoKey(today, m.nextInterval);
  const entry = {
    interval: m.nextInterval,
    ease: m.ease,
    reps: m.reps,
    lapses: m.lapses,
    due,
    lastReviewed: today,
    lastPracticeReviewDate: o.fromPracticeReview ? today : (prev && prev.lastPracticeReviewDate) || null,
    reviewedAt: Date.now(),
    lastOutcome: m.normOutcome,
    neededHelp: m.neededHelp,
    dayBaseInterval: m.baseInterval,
    dayBaseEase: m.baseEase,
    dayBaseReps: m.baseReps,
    dayBaseLapses: m.baseLapses,
    skillId: o.skillId || tObj.skillId || (prev && prev.skillId) || '',
  };
  if (!state.taskSrs || typeof state.taskSrs !== 'object') state.taskSrs = {};
  state.taskSrs[tidStr] = entry;
  if (o.explicitRating) {
    syncTaskOutcomeWithNotes(taskId, m.normOutcome, { skillId: entry.skillId, failedAttempts, usedHelp });
  } else if (m.normOutcome === 'good' || m.normOutcome === 'easy') {
    try {
      _clearOpenedNoteRefsForTask(taskId);
    } catch (_e) {
      logRuntimeWarning('domain/practical_srs', _e);
    }
  }
  state.updatedAt = Date.now();
  runtimeCache.thermoCooldownMemo = null;
  runtimeCache.stateRevision = (Number(runtimeCache.stateRevision) || 1) + 1;
  saveState(state);
  return entry;
}

export function syncSolvedTasksToSrs() {
  ensureExtendedState();
  if (IDE_TASKS_BY_ID === undefined || !IDE_TASKS_BY_ID) return false;
  if (!state.taskSrs || typeof state.taskSrs !== 'object') state.taskSrs = {};
  const solvedMap = getIdeSolvedMap();
  const solvedIds = new Set();
  Object.keys(solvedMap).forEach((k) => {
    if (solvedMap[k] === 'solved' || solvedMap[k] === 'mastered') solvedIds.add(String(k));
  });
  if (Array.isArray(state.completedTasks)) {
    state.completedTasks.forEach((tid) => {
      if (tid !== null && tid !== undefined) solvedIds.add(String(tid));
    });
  }
  if (solvedIds.size === 0) return false;

  const resetAt = getEffectiveSrsQueueResetAt();
  const manualResetAt = Number(state.srsSolvedResetAt) || 0;
  if (manualResetAt > 0 && manualResetAt >= resetAt) return false;

  const today = dateIsoKey();
  const freshTs = Math.max(Date.now(), resetAt + 1);
  let changed = false;
  solvedIds.forEach((tidStr) => {
    if (state.taskSrs[tidStr]) return;
    const tid = Number(tidStr);
    if (Number.isNaN(tid)) return;
    const task = IDE_TASKS_BY_ID[tid];
    if (!task) return;
    state.taskSrs[tidStr] = {
      interval: 1,
      ease: 2.5,
      reps: 0,
      lapses: 0,
      due: today,
      lastReviewed: null,
      lastPracticeReviewDate: null,
      reviewedAt: freshTs,
      lastOutcome: 'good',
      neededHelp: false,
      skillId: task.skillId || '',
      syncedFromSolved: true,
    };
    changed = true;
  });

  if (changed) {
    state.updatedAt = Date.now();
    if (globalThis.window) {
      runtimeCache.thermoCooldownMemo = null;
      runtimeCache.stateRevision = (Number(runtimeCache.stateRevision) || 1) + 1;
    }
    localSaveState(state);
  }
  return changed;
}

/** @param {string} [domainFilter] @param {boolean} [ignoreLimit] @returns {import('../types.d.ts').IdeTaskObj[]} */
export function collectDuePracticeTasksQueue(domainFilter, ignoreLimit) {
  ensureExtendedState();
  syncStage1LessonsToSrs();
  syncSolvedTasksToSrs();
  const today = dateIsoKey();
  const srs = state.taskSrs || {};
  const dom = domainFilter || 'all';
  /** @type {Array<{ task: import('../types.d.ts').IdeTaskObj, entry: Record<string, any>, neededHelp: boolean, due: string, skillTone: number }>} */
  const candidates = [];

  Object.keys(srs).forEach((tidStr) => {
    const entry = srs[tidStr];
    const tid = Number(tidStr);
    const task = IDE_TASKS_BY_ID[tid];
    if (!entry || !task) return;
    if (!isTaskAllowedInSrsQueue(task, entry)) return;
    if (dom !== 'all' && getTaskDomainKey(task) !== dom) return;
    const reviewedInPracticeToday = entry.lastPracticeReviewDate === today && entry.due && String(entry.due) > today;
    const isDue = !reviewedInPracticeToday && (!entry.due || String(entry.due) <= today || !!entry.neededHelp);
    if (!isDue) return;
    const skId = entry.skillId || task.skillId || '';
    const fresh = skId ? getSkillFreshnessStatus(skId) : { practiceScore: 50 };
    candidates.push({
      task,
      entry,
      neededHelp: !!entry.neededHelp,
      due: String(entry.due || today),
      skillTone: fresh.practiceScore,
    });
  });

  candidates.sort((a, b) => {
    if (a.neededHelp !== b.neededHelp) return a.neededHelp ? -1 : 1;
    if (a.due !== b.due) return a.due < b.due ? -1 : 1;
    if (a.skillTone !== b.skillTone) return a.skillTone - b.skillTone;
    return a.task.id - b.task.id;
  });

  // Avoid repeating same task right after lastReviewedTaskId if another candidate exists
  if (candidates.length > 1 && practiceReviewState.lastReviewedTaskId === candidates[0].task.id) {
    const altIdx = candidates.findIndex((_c, idx) => idx > 0);
    if (altIdx > 0) {
      const first = candidates.splice(altIdx, 1)[0];
      candidates.unshift(first);
    }
  }

  let list = candidates.map((c) => c.task);
  if (!ignoreLimit) {
    const limit = getPracticeDailyLimit();
    if (limit > 0) {
      const doneToday = getPracticeReviewedTodayCount();
      const rem = Math.max(0, limit - doneToday);
      list = list.slice(0, rem);
    }
  }
  return list;
}

/** @param {string} [domainFilter] @returns {Record<string, any>} */
export function getPracticeSrsStats(domainFilter) {
  const dom = domainFilter || 'all';
  const allDue = collectDuePracticeTasksQueue(dom, true);
  const limit = getPracticeDailyLimit();
  const reviewedToday = getPracticeReviewedTodayCount();
  const availableToday = limit > 0 ? Math.min(allDue.length, Math.max(0, limit - reviewedToday)) : allDue.length;
  const today = dateIsoKey();
  const srs = state.taskSrs || {};
  let neededHelpCount = 0;
  allDue.forEach((t) => {
    const e = srs[String(t.id)];
    if (e && e.neededHelp) neededHelpCount++;
  });
  let scheduledCount = 0;
  /** @type {string | null} */
  let nextDueDate = null;
  Object.keys(srs).forEach((tidStr) => {
    const entry = srs[tidStr];
    const task = IDE_TASKS_BY_ID[Number(tidStr)];
    if (!entry || !task) return;
    if (!isTaskAllowedInSrsQueue(task, entry)) return;
    if (dom !== 'all' && getTaskDomainKey(task) !== dom) return;
    const reviewedInPracticeToday = entry.lastPracticeReviewDate === today && entry.due && String(entry.due) > today;
    const isDue = !reviewedInPracticeToday && (!entry.due || String(entry.due) <= today || !!entry.neededHelp);
    if (!isDue) {
      scheduledCount++;
      const d = String(entry.due || '');
      if (d && (!nextDueDate || d < nextDueDate)) nextDueDate = d;
    }
  });
  return {
    totalDue: allDue.length,
    availableToday: availableToday,
    neededHelpCount: neededHelpCount,
    scheduledCount: scheduledCount,
    nextDueDate: nextDueDate,
    reviewedToday: reviewedToday,
    dailyLimit: limit,
  };
}
