// === Phase 1.2: Practical SRS, 2-Fail Note Loop & Skill Freshness ===
const PRACTICE_DOMAIN_LABELS = {
  all: 'Все модули',
  py: 'Python Core',
  web: 'Web & HTTP',
  backend: 'Backend & FastAPI',
  algo: 'Алгоритмы',
  db: 'Базы данных',
  arch: 'Архитектура',
  infra: 'Инфраструктура'
};

let practiceReviewState = {
  domain: 'all',
  active: false,
  queue: [],
  idx: 0,
  codeDraft: '',
  runStatus: null,
  runOutput: '',
  hintLevel: 0,
  drawerTab: 'tests',
  drawerCollapsed: false,
  accSliceOpen: false,
  accSocratesOpen: false,
  mobileTab: 'spec',
  failedAttempts: 0,
  usedHelp: false,
  lastSrsResult: null,
  lastReviewedTaskId: null
};
window.practiceReviewState = practiceReviewState;

function getPracticeDailyLimit(){
  ensureExtendedState();
  const v = Number(state.practiceDailyLimit);
  return (v === 3 || v === 5 || v === 10) ? v : 0;
}
window.getPracticeDailyLimit = getPracticeDailyLimit;

function setPracticeDailyLimit(limitVal){
  ensureExtendedState();
  const n = Number(limitVal);
  state.practiceDailyLimit = (n === 3 || n === 5 || n === 10) ? n : 0;
  state.updatedAt = Date.now();
  if(typeof localSaveState === 'function') localSaveState(state); else saveState(state);
  return state.practiceDailyLimit;
}
window.setPracticeDailyLimit = setPracticeDailyLimit;

function addDaysToIsoKey(isoKey, days){
  const parts = String(isoKey || dateIsoKey()).split('-').map(Number);
  const dt = new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1);
  dt.setDate(dt.getDate() + Math.round(Number(days) || 0));
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
}

function isTaskAllowedInSrsQueue(task, entry){
  const resetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;
  const taskTs = Number(entry && entry.reviewedAt) || 0;
  if(resetAt > 0 && taskTs < resetAt) return false;
  if(entry && entry.neededHelp) return true;
  const p = (typeof window !== 'undefined') ? window.PRIVATE_PROFILE_DATA : null;
  if(!p) return true;
  const ui = (p.ui && typeof p.ui === 'object') ? p.ui : {};
  const allowed = Array.isArray(ui.practiceSrsAllowedEchelons)
    ? ui.practiceSrsAllowedEchelons
    : (Array.isArray(p.practiceSrsAllowedEchelons)
      ? p.practiceSrsAllowedEchelons
      : (Array.isArray(ui.noteSrsAllowedEchelons)
        ? ui.noteSrsAllowedEchelons
        : (Array.isArray(p.noteSrsAllowedEchelons) ? p.noteSrsAllowedEchelons : [1, 2])));
  if(!allowed.length) return true;
  const skId = String((entry && entry.skillId) || (task && task.skillId) || '').trim();
  let tier = null;
  if(skId && typeof getEffectiveSkillTier === 'function'){
    const t = getEffectiveSkillTier(skId);
    if(typeof t === 'number' && !Number.isNaN(t)) tier = t;
  }
  if(tier === null && task && task.id !== undefined && typeof getTaskInterviewTier === 'function'){
    const tt = getTaskInterviewTier(task.id);
    if(typeof tt === 'number' && !Number.isNaN(tt)) tier = tt;
  }
  if(tier === null && task && task.noteId && typeof isNoteAllowedInSrsQueue === 'function'){
    return isNoteAllowedInSrsQueue(task.noteId);
  }
  if(tier === null) return true;
  if(allowed.includes(tier)) return true;
  if(entry && entry.lastReviewed && !entry.syncedFromSolved){
    const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;
    if(cutoffTs <= 0) return true;
    const revTs = Date.parse(String(entry.lastReviewed) + 'T23:59:59');
    if(!Number.isNaN(revTs) && revTs >= cutoffTs) return true;
    if(taskTs >= cutoffTs) return true;
  }
  return false;
}
window.isTaskAllowedInSrsQueue = isTaskAllowedInSrsQueue;

function getPracticeReviewedTodayCount(){
  ensureExtendedState();
  if(typeof syncStage1LessonsToSrs === 'function') syncStage1LessonsToSrs();
  const today = dateIsoKey();
  const srs = state.taskSrs || {};
  let cnt = 0;
  Object.keys(srs).forEach(k => {
    const entry = srs[k];
    const task = IDE_TASKS_BY_ID[Number(k)];
    if(entry && entry.lastPracticeReviewDate === today && (!task || isTaskAllowedInSrsQueue(task, entry))) cnt++;
  });
  return cnt;
}
window.getPracticeReviewedTodayCount = getPracticeReviewedTodayCount;

function getTaskDomainKey(task){
  if(!task) return 'py';
  const sid = task.skillId || '';
  if(sid){
    const trk = (typeof getTrackForSkill === 'function') ? getTrackForSkill(sid) : null;
    if(trk && trk.routePrefix){
      const pfx = trk.routePrefix.replace(/^\//, '');
      if(pfx === 'python') return 'py';
      if(pfx === 'algorithms') return 'algo';
      if(pfx === 'databases') return 'db';
      if(pfx === 'architecture') return 'arch';
      if(PRACTICE_DOMAIN_LABELS[pfx]) return pfx;
    }
  }
  const top = String(task.topic || '');
  if(top.includes('Python')) return 'py';
  if(top.includes('Инфра')) return 'infra';
  return 'backend';
}

function getTaskCanonicalNoteId(task, fallbackKid){
  if(task && task.noteId && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[task.noteId]){
    return task.noteId;
  }
  if(fallbackKid && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[fallbackKid]){
    return fallbackKid;
  }
  if(task && task.skillId && typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[task.skillId]){
    const sk = PY_SKILLS_BY_ID[task.skillId];
    const firstK = (sk.notes && sk.notes[0]) || (sk.kIds && sk.kIds[0]);
    if(firstK) return firstK;
  }
  return '';
}

function recordTaskSrsReview(taskId, opts){
  ensureExtendedState();
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = IDE_TASKS_BY_ID[Number(taskId)] || {};
  const today = dateIsoKey();
  const prev = (state.taskSrs && state.taskSrs[tidStr]) ? state.taskSrs[tidStr] : null;
  const isSameDay = !!(prev && prev.lastReviewed === today);

  const failedAttempts = Number(o.failedAttempts) || 0;
  const usedHelp = !!o.usedHelp;
  let outcome = o.outcome || '';
  if(!outcome){
    if(usedHelp || failedAttempts >= 3) outcome = 'again';
    else if(failedAttempts === 2) outcome = 'hard';
    else if(failedAttempts === 1) outcome = 'good';
    else outcome = 'easy';
  }

  // Защита оценивания: повторная сдача задачи в тот же день не накручивает дни поверх уже выставленного интервала
  if(isSameDay && !o.explicitRating && !(o.fromPracticeReview && prev.neededHelp)){
    if(outcome === 'good' || outcome === 'easy'){
      try { _clearOpenedNoteRefsForTask(taskId); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
    }
    if(o.skillId && !prev.skillId){
      prev.skillId = o.skillId;
      state.updatedAt = Date.now();
      saveState(state);
    }
    return prev;
  }

  // Защита от повторного клика по уже выбранной оценке в тот же день
  if(isSameDay && o.explicitRating && prev.lastOutcome === outcome){
    let touched = false;
    if(o.fromPracticeReview && prev.lastPracticeReviewDate !== today){
      prev.lastPracticeReviewDate = today;
      touched = true;
    }
    if(outcome === 'again' || outcome === 'hard'){
      if(typeof syncNoteSrsFromTaskFailure === 'function'){
        try {
          syncNoteSrsFromTaskFailure(taskId, { skillId: prev.skillId || o.skillId || tObj.skillId || '', outcome: outcome, failedAttempts: failedAttempts, usedHelp: usedHelp });
        } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
      }
      try { _boostPeekedNoteRefsForTask(taskId, true); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
    } else if(outcome === 'good' || outcome === 'easy'){
      if(typeof healNoteSrsFromTaskSuccess === 'function'){
        try {
          healNoteSrsFromTaskSuccess(taskId, { skillId: prev.skillId || o.skillId || tObj.skillId || '' });
        } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
      }
      try { _clearOpenedNoteRefsForTask(taskId); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
    }
    if(touched){
      state.updatedAt = Date.now();
      saveState(state);
    }
    return prev;
  }

  let baseInterval, baseEase, baseReps, baseLapses;
  if(isSameDay){
    const hasBase = (typeof prev.dayBaseInterval === 'number');
    baseInterval = hasBase
      ? prev.dayBaseInterval
      : ((Number(prev.reps) || 0) <= 1 ? 0 : Math.max(0, Math.round((Number(prev.interval) || 0) / 2.5)));
    baseEase = (typeof prev.dayBaseEase === 'number') ? Math.max(1.3, prev.dayBaseEase) : 2.5;
    baseReps = (typeof prev.dayBaseReps === 'number') ? prev.dayBaseReps : Math.max(0, (Number(prev.reps) || 0) - 1);
    baseLapses = (typeof prev.dayBaseLapses === 'number')
      ? prev.dayBaseLapses
      : Math.max(0, (Number(prev.lapses) || 0) - (prev.lastOutcome === 'again' ? 1 : 0));
  } else {
    baseInterval = prev ? (Number(prev.interval) || 0) : 0;
    baseEase = prev ? Math.max(1.3, Number(prev.ease) || 2.5) : 2.5;
    baseReps = prev ? (Number(prev.reps) || 0) : 0;
    baseLapses = prev ? (Number(prev.lapses) || 0) : 0;
  }

  let ease = baseEase;
  let reps = baseReps;
  let lapses = baseLapses;
  let nextInterval = 1;
  let neededHelp = false;
  if(outcome === 'again'){
    nextInterval = 1;
    neededHelp = true;
    lapses = baseLapses + 1;
    ease = Math.max(1.3, Number((baseEase - 0.2).toFixed(2)));
  } else if(outcome === 'hard'){
    nextInterval = baseInterval > 0 ? Math.max(2, Math.round(baseInterval * 1.2)) : 2;
    reps = baseReps + 1;
    ease = Math.max(1.3, Number((baseEase - 0.15).toFixed(2)));
  } else if(outcome === 'good'){
    nextInterval = baseInterval > 0 ? Math.max(3, Math.round(baseInterval * 2.5)) : 3;
    reps = baseReps + 1;
  } else {
    outcome = 'easy';
    nextInterval = baseInterval > 0 ? Math.max(7, Math.round(baseInterval * 3.5)) : 7;
    reps = baseReps + 1;
    ease = Math.min(3.0, Number((baseEase + 0.1).toFixed(2)));
  }

  const due = addDaysToIsoKey(today, nextInterval);
  const entry = {
    interval: nextInterval,
    ease: ease,
    reps: reps,
    lapses: lapses,
    due: due,
    lastReviewed: today,
    lastPracticeReviewDate: o.fromPracticeReview ? today : ((prev && prev.lastPracticeReviewDate) || null),
    reviewedAt: Date.now(),
    lastOutcome: outcome,
    neededHelp: neededHelp,
    dayBaseInterval: baseInterval,
    dayBaseEase: baseEase,
    dayBaseReps: baseReps,
    dayBaseLapses: baseLapses,
    skillId: o.skillId || tObj.skillId || (prev && prev.skillId) || ''
  };
  if(!state.taskSrs || typeof state.taskSrs !== 'object') state.taskSrs = {};
  state.taskSrs[tidStr] = entry;
  if(o.explicitRating){
    if(outcome === 'again' || outcome === 'hard'){
      if(typeof syncNoteSrsFromTaskFailure === 'function'){
        try {
          syncNoteSrsFromTaskFailure(taskId, { skillId: entry.skillId, outcome: outcome, failedAttempts: failedAttempts, usedHelp: usedHelp });
        } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
      }
      try { _boostPeekedNoteRefsForTask(taskId, true); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
    } else if(outcome === 'good' || outcome === 'easy'){
      if(typeof healNoteSrsFromTaskSuccess === 'function'){
        try {
          healNoteSrsFromTaskSuccess(taskId, { skillId: entry.skillId });
        } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
      }
      try { _clearOpenedNoteRefsForTask(taskId); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
    }
  } else if(outcome === 'good' || outcome === 'easy'){
    try { _clearOpenedNoteRefsForTask(taskId); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
  }
  state.updatedAt = Date.now();
  if(typeof window !== 'undefined'){
    window.__thermoCooldownMemo = null;
    window.__stateRevision = (Number(window.__stateRevision) || 1) + 1;
  }
  saveState(state);
  return entry;
}
window.recordTaskSrsReview = recordTaskSrsReview;

function syncSolvedTasksToSrs(){
  ensureExtendedState();
  if(typeof IDE_TASKS_BY_ID === 'undefined' || !IDE_TASKS_BY_ID) return false;
  if(!state.taskSrs || typeof state.taskSrs !== 'object') state.taskSrs = {};
  const solvedMap = (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : {};
  const solvedIds = new Set();
  Object.keys(solvedMap).forEach(k => {
    if(solvedMap[k] === 'solved' || solvedMap[k] === 'mastered') solvedIds.add(String(k));
  });
  if(Array.isArray(state.completedTasks)){
    state.completedTasks.forEach(tid => {
      if(tid !== null && tid !== undefined) solvedIds.add(String(tid));
    });
  }
  if(solvedIds.size === 0) return false;

  const resetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;
  const manualResetAt = Number(state.srsSolvedResetAt) || 0;
  if(manualResetAt > 0 && manualResetAt >= resetAt) return false;

  const today = dateIsoKey();
  const freshTs = Math.max(Date.now(), resetAt + 1);
  let changed = false;
  solvedIds.forEach(tidStr => {
    if(state.taskSrs[tidStr]) return;
    const tid = Number(tidStr);
    if(Number.isNaN(tid)) return;
    const task = IDE_TASKS_BY_ID[tid];
    if(!task) return;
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
      syncedFromSolved: true
    };
    changed = true;
  });

  if(changed){
    state.updatedAt = Date.now();
    if(typeof window !== 'undefined'){
      window.__thermoCooldownMemo = null;
      window.__stateRevision = (Number(window.__stateRevision) || 1) + 1;
    }
    if(typeof localSaveState === 'function') localSaveState(state); else saveState(state);
  }
  return changed;
}
window.syncSolvedTasksToSrs = syncSolvedTasksToSrs;

function getSkillFreshnessStatus(skillId){
  ensureExtendedState();
  const sk = (typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[skillId]) ? PY_SKILLS_BY_ID[skillId] : null;
  if(!sk){
    return { skillId, pct: 0, theoryScore: 0, practiceScore: 0, foundationOk: false, status: 'practice', label: 'Нужна практика' };
  }
  const today = dateIsoKey();
  const mp = (typeof getSkillMP === 'function') ? getSkillMP(skillId) : 0;
  const fIds = (typeof getCleanSkillFids === 'function') ? getCleanSkillFids(sk) : (Array.isArray(sk.fIds) ? sk.fIds : []);
  const kIds = Array.isArray(sk.notes) && sk.notes.length ? sk.notes : (Array.isArray(sk.kIds) ? sk.kIds : []);
  const taskIds = Array.isArray(sk.taskIds) ? sk.taskIds : [];
  const solvedMap = (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : {};

  // 1. Theory freshness (cards + notes)
  let totalTheory = 0;
  let freshTheory = 0;
  if(fIds.length > 0 && state.cardSrs){
    const cardKeys = Object.keys(state.cardSrs);
    fIds.forEach(fid => {
      const pfx = fid + ':';
      cardKeys.forEach(ck => {
        if(ck.indexOf(pfx) === 0){
          totalTheory++;
          const ce = state.cardSrs[ck];
          if(ce && Number(ce.lastGrade) !== 1 && (!ce.dueDate || String(ce.dueDate) > today)){
            freshTheory++;
          }
        }
      });
    });
  }
  if(totalTheory === 0 && kIds.length > 0){
    const readSet = new Set(Array.isArray(state.readNotes) ? state.readNotes : []);
    kIds.forEach(kid => {
      totalTheory++;
      const ns = state.noteSrs && state.noteSrs[kid];
      if(ns && (!ns.due || String(ns.due) > today)){
        freshTheory++;
      } else if(!ns && readSet.has(kid)){
        freshTheory += 0.85;
      }
    });
  }
  const theoryScore = totalTheory > 0 ? Math.round((freshTheory / totalTheory) * 100) : (mp >= 80 ? 100 : 0);

  // 2. Practice freshness
  let practiceScore = 100;
  if(taskIds.length > 0){
    let solvedCount = 0;
    let sumFresh = 0;
    taskIds.forEach(tid => {
      const isSolved = solvedMap[tid] === 'solved';
      const ts = state.taskSrs && state.taskSrs[String(tid)];
      if(isSolved || ts){
        solvedCount++;
        if(ts){
          if(ts.neededHelp || (ts.due && String(ts.due) <= today)){
            sumFresh += ts.neededHelp ? 55 : 65;
          } else {
            sumFresh += 100;
          }
        } else {
          sumFresh += 90;
        }
      }
    });
    if(solvedCount === 0){
      practiceScore = 0;
    } else {
      practiceScore = Math.round(sumFresh / taskIds.length);
    }
  }

  const foundationOk = (mp >= 80) && (taskIds.length === 0 || practiceScore > 0);
  let pct = Math.round(theoryScore * 0.5 + practiceScore * 0.5);
  // Hard cap: cannot be 100% if either theory or practice is not 100%
  if(taskIds.length > 0 && practiceScore < 100){
    pct = Math.min(pct, practiceScore === 0 ? 50 : 95);
  }
  if(theoryScore < 100){
    pct = Math.min(pct, 95);
  }

  let status = 'fresh';
  let label = 'В тонусе';
  if(taskIds.length > 0 && practiceScore < 100 && practiceScore <= theoryScore){
    status = 'practice';
    label = 'Нужна практика';
  } else if(theoryScore < 100){
    status = 'theory';
    label = 'Освежить теорию';
  }
  return { skillId, pct, theoryScore, practiceScore, foundationOk, status, label };
}
window.getSkillFreshnessStatus = getSkillFreshnessStatus;

function collectDuePracticeTasksQueue(domainFilter, ignoreLimit){
  ensureExtendedState();
  if(typeof syncStage1LessonsToSrs === 'function') syncStage1LessonsToSrs();
  if(typeof syncSolvedTasksToSrs === 'function') syncSolvedTasksToSrs();
  const today = dateIsoKey();
  const srs = state.taskSrs || {};
  const dom = domainFilter || 'all';
  const candidates = [];

  Object.keys(srs).forEach(tidStr => {
    const entry = srs[tidStr];
    const tid = Number(tidStr);
    const task = IDE_TASKS_BY_ID[tid];
    if(!entry || !task) return;
    if(!isTaskAllowedInSrsQueue(task, entry)) return;
    if(dom !== 'all' && getTaskDomainKey(task) !== dom) return;
    const reviewedInPracticeToday = (entry.lastPracticeReviewDate === today && entry.due && String(entry.due) > today);
    const isDue = !reviewedInPracticeToday && (!entry.due || String(entry.due) <= today || !!entry.neededHelp);
    if(!isDue) return;
    const skId = entry.skillId || task.skillId || '';
    const fresh = skId ? getSkillFreshnessStatus(skId) : { practiceScore: 50 };
    candidates.push({
      task,
      entry,
      neededHelp: !!entry.neededHelp,
      due: String(entry.due || today),
      skillTone: fresh.practiceScore
    });
  });

  candidates.sort((a, b) => {
    if(a.neededHelp !== b.neededHelp) return a.neededHelp ? -1 : 1;
    if(a.due !== b.due) return a.due < b.due ? -1 : 1;
    if(a.skillTone !== b.skillTone) return a.skillTone - b.skillTone;
    return a.task.id - b.task.id;
  });

  // Avoid repeating same task right after lastReviewedTaskId if another candidate exists
  if(candidates.length > 1 && practiceReviewState.lastReviewedTaskId === candidates[0].task.id){
    const altIdx = candidates.findIndex((c, idx) => idx > 0);
    if(altIdx > 0){
      const first = candidates.splice(altIdx, 1)[0];
      candidates.unshift(first);
    }
  }

  let list = candidates.map(c => c.task);
  if(!ignoreLimit){
    const limit = getPracticeDailyLimit();
    if(limit > 0){
      const doneToday = getPracticeReviewedTodayCount();
      const rem = Math.max(0, limit - doneToday);
      list = list.slice(0, rem);
    }
  }
  return list;
}
window.collectDuePracticeTasksQueue = collectDuePracticeTasksQueue;

function getPracticeSrsStats(domainFilter){
  const dom = domainFilter || 'all';
  const allDue = collectDuePracticeTasksQueue(dom, true);
  const limitedDue = collectDuePracticeTasksQueue(dom, false);
  const today = dateIsoKey();
  const srs = state.taskSrs || {};
  let neededHelpCount = 0;
  allDue.forEach(t => {
    const e = srs[String(t.id)];
    if(e && e.neededHelp) neededHelpCount++;
  });
  let scheduledCount = 0;
  let nextDueDate = null;
  Object.keys(srs).forEach(tidStr => {
    const entry = srs[tidStr];
    const task = IDE_TASKS_BY_ID[Number(tidStr)];
    if(!entry || !task) return;
    if(!isTaskAllowedInSrsQueue(task, entry)) return;
    if(dom !== 'all' && getTaskDomainKey(task) !== dom) return;
    const reviewedInPracticeToday = (entry.lastPracticeReviewDate === today && entry.due && String(entry.due) > today);
    const isDue = !reviewedInPracticeToday && (!entry.due || String(entry.due) <= today || !!entry.neededHelp);
    if(!isDue){
      scheduledCount++;
      const d = String(entry.due || '');
      if(d && (!nextDueDate || d < nextDueDate)) nextDueDate = d;
    }
  });
  return {
    totalDue: allDue.length,
    availableToday: limitedDue.length,
    neededHelpCount: neededHelpCount,
    scheduledCount: scheduledCount,
    nextDueDate: nextDueDate,
    reviewedToday: getPracticeReviewedTodayCount(),
    dailyLimit: getPracticeDailyLimit()
  };
}
window.getPracticeSrsStats = getPracticeSrsStats;

function closeTechCheatModal(){
  const el = document.getElementById('ti-cheat-backdrop');
  if(el) el.remove();
  if(window._tiCheatEscHandler){
    document.removeEventListener('keydown', window._tiCheatEscHandler);
    window._tiCheatEscHandler = null;
  }
}

function formatWholeStepHtml(stepObj, decorateFn){
  if(!stepObj) return '';
  const fn = (typeof decorateFn === 'function') ? decorateFn : (h => h);
  const bodyHtml = fn(String(stepObj.html || '')).trim();
  const titleStr = String(stepObj.title || '').trim();
  if(titleStr && !/^<h[1-5]\b/i.test(bodyHtml)){
    return `<h3 class="ide-note-step-heading" style="margin:0 0 10px;font-size:1.04rem;font-weight:800;">${escapeHtmlStr(titleStr)}</h3>\n${bodyHtml}`;
  }
  return bodyHtml;
}

// Единый детерминированный резолвер параграфа по явному SSOT (noteId + noteStepIndex), без рантайм-эвристики
function _resolveExactNoteStepIndex(steps, itemObj, opts){
  const list = Array.isArray(steps) ? steps : [];
  if(list.length <= 1) return { stepIdx: 0, score: list.length ? 1 : 0, exact: true };
  const cfg = opts || {};
  if(itemObj && Number.isInteger(itemObj.noteStepIndex) && itemObj.noteStepIndex >= 0){
    const targetNoteId = itemObj.noteId || '';
    const targetIdx = itemObj.noteStepIndex;
    const hasSourceMeta = list.some(s => s && typeof s.sourceNoteId === 'string' && Number.isInteger(s.sourceStepIndex));
    if(hasSourceMeta && targetNoteId){
      const exactPos = list.findIndex(s => s && s.sourceNoteId === targetNoteId && s.sourceStepIndex === targetIdx);
      if(exactPos >= 0) return { stepIdx: exactPos, score: 999, exact: true };
    } else if((!cfg.noteId || !targetNoteId || cfg.noteId === targetNoteId) && targetIdx < list.length){
      return { stepIdx: targetIdx, score: 999, exact: true };
    }
  }
  return { stepIdx: 0, score: 0, exact: false };
}

function selectBestNoteStepForTask(steps, taskObj, opts){
  return _resolveExactNoteStepIndex(steps, taskObj, opts);
}
window.selectBestNoteStepForTask = selectBestNoteStepForTask;

function _resolveTaskObjectById(taskId){
  if(taskId === null || typeof taskId === 'undefined' || taskId === '') return null;
  let tObj = null;
  if(typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID){
    tObj = IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null;
  }
  if(!tObj && typeof HR_PRACTICE_TASKS !== 'undefined' && Array.isArray(HR_PRACTICE_TASKS)){
    tObj = HR_PRACTICE_TASKS.find(t => t && String(t.id) === String(taskId)) || null;
  }
  if(!tObj && typeof MODULE_BOSS_TASKS !== 'undefined' && MODULE_BOSS_TASKS){
    tObj = Object.values(MODULE_BOSS_TASKS).find(t => t && String(t.id) === String(taskId)) || null;
  }
  return tObj;
}

function _resolveCardObjectByKey(cardKey){
  const rawKey = String(cardKey || '');
  const cIdx = rawKey.indexOf(':');
  if(cIdx <= 0 || typeof ALL_DECKS_COMBINED === 'undefined') return null;
  const dId = rawKey.slice(0, cIdx);
  const idx = parseInt(rawKey.slice(cIdx + 1), 10);
  const deck = ALL_DECKS_COMBINED[dId];
  return (deck && Array.isArray(deck.cards) && !isNaN(idx)) ? (deck.cards[idx] || null) : null;
}
window._resolveCardObjectByKey = _resolveCardObjectByKey;

function selectBestNoteStepForCard(steps, cardObj, opts){
  return _resolveExactNoteStepIndex(steps, cardObj, opts);
}
window.selectBestNoteStepForCard = selectBestNoteStepForCard;

function openTechCheatModal(stageId, theoryIdx, taskId){
  const st = (typeof TECH_INTERVIEW_STAGES !== 'undefined' && Array.isArray(TECH_INTERVIEW_STAGES))
    ? TECH_INTERVIEW_STAGES.find(s => s && s.id === stageId)
    : null;
  if(!st || !Array.isArray(st.cheatsheet) || !st.cheatsheet[theoryIdx]) return;

  const tObj = (taskId && typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID)
    ? (IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null)
    : null;

  const getSteps = (cItem) => {
    const resolvedSteps = (typeof resolveTechTheorySteps === 'function')
      ? resolveTechTheorySteps(cItem)
      : null;
    if(Array.isArray(resolvedSteps) && resolvedSteps.length > 0){
      return resolvedSteps.filter(s => s && (s.html || s.title));
    }
    const fallbackHtml = (typeof formatTechCardRichHTML === 'function')
      ? formatTechCardRichHTML(cItem.detail || '')
      : escapeHtmlStr(cItem.detail || '');
    return [{ title: cItem.title || '', html: fallbackHtml }];
  };

  let chosenIdx = theoryIdx;
  let item = st.cheatsheet[chosenIdx];
  let steps = getSteps(item);
  let pick = selectBestNoteStepForTask(steps, tObj);

  if(tObj && !pick.exact && st.cheatsheet.length > 1){
    let bestAltIdx = chosenIdx;
    let bestAltSteps = steps;
    let bestAltPick = pick;
    st.cheatsheet.forEach((candItem, idx) => {
      if(idx === theoryIdx || !candItem) return;
      const candSteps = getSteps(candItem);
      const candPick = selectBestNoteStepForTask(candSteps, tObj);
      if((candPick.exact && !bestAltPick.exact) || (candPick.exact === bestAltPick.exact && candPick.score > bestAltPick.score)){
        bestAltIdx = idx;
        bestAltSteps = candSteps;
        bestAltPick = candPick;
      }
    });
    if(bestAltPick.exact || (pick.score <= 0 && bestAltPick.score > 0)){
      chosenIdx = bestAltIdx;
      item = st.cheatsheet[chosenIdx];
      steps = bestAltSteps;
      pick = bestAltPick;
    }
  }

  const decorateFn = (typeof decorateCodeBlocksWithRunBtn === 'function') ? decorateCodeBlocksWithRunBtn : (h => h);
  const focusStepIdx = Math.max(0, Math.min(steps.length - 1, pick.stepIdx || 0));
  const focusedStepHtml = formatWholeStepHtml(steps[focusStepIdx], decorateFn);
  const fullStepsHtml = steps.length > 1
    ? steps.map((s, idx) => {
        const isFocus = (idx === focusStepIdx);
        return `
          <div ${isFocus ? 'id="ide-note-modal-focus-step" class="ide-note-focus-step"' : ''} style="padding:12px 0;${idx > 0 ? 'border-top:1px solid rgba(255,255,255,0.08);' : ''}">
            <div style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:4px;font-weight:700;">Шаг ${idx + 1} из ${steps.length}${isFocus ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</div>
            <div class="lesson-theory">${formatWholeStepHtml(s, decorateFn)}</div>
          </div>
        `;
      }).join('')
    : focusedStepHtml;

  openFloatingTheoryModal({
    kicker: steps.length > 1
      ? `${st.shortTitle || st.title || 'Техсобес'} · параграф ${chosenIdx + 1} · шаг ${focusStepIdx + 1} из ${steps.length}`
      : `${st.shortTitle || st.title || 'Техсобес'} · параграф ${chosenIdx + 1}`,
    title: item.title || 'Конспект параграфа',
    excerptHtml: focusedStepHtml,
    fullHtml: fullStepsHtml,
    hasMore: steps.length > 1,
    excerptPillText: 'Нужный параграф для решения',
    expandLabel: 'Показать весь конспект',
    collapseLabel: 'Свернуть до нужного параграфа',
    focusStepSelector: '#ide-note-modal-focus-step'
  });
}

function openFloatingTheoryModal(opts){
  const cfg = opts || {};
  closeTechCheatModal();

  const mem = window._tiCheatFloatState || (window._tiCheatFloatState = { pinned: false, left: null, top: null });
  const showExcerptFirst = Boolean(cfg.hasMore && cfg.excerptHtml);

  const backdrop = document.createElement('div');
  backdrop.id = 'ti-cheat-backdrop';
  backdrop.className = 'ti-cheat-backdrop' + (mem.pinned ? ' is-pinned' : '');

  const panel = document.createElement('div');
  panel.className = 'ti-cheat-float' + (mem.pinned ? ' is-pinned' : '');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', cfg.title || 'Конспект параграфа');

  const pillText = cfg.excerptPillText || 'Нужный параграф для решения';
  const expandLabel = cfg.expandLabel || 'Показать весь конспект';
  const collapseLabel = cfg.collapseLabel || 'Свернуть до нужного параграфа';

  const bodyInitialHtml = showExcerptFirst
    ? `<div class="ide-note-excerpt-pill">${escapeHtmlStr(pillText)}</div>` +
      `<div data-ti-cheat-view="excerpt">${cfg.excerptHtml}</div>` +
      `<div data-ti-cheat-view="full" style="display:none;">${cfg.fullHtml}</div>` +
      `<button type="button" class="ide-note-expand-btn" data-ti-cheat-toggle-full="1"><span>${escapeHtmlStr(expandLabel)}</span><span>▾</span></button>`
    : (cfg.fullHtml || '');

  panel.innerHTML = `
    <div class="ti-cheat-float__header" title="Потяните, чтобы переместить окно">
      <div class="ti-cheat-float__title-wrap">
        <div class="ti-cheat-float__kicker">${escapeHtmlStr(cfg.kicker || 'Конспект')}</div>
        <div class="ti-cheat-float__title">${escapeHtmlStr(cfg.title || '')}</div>
      </div>
      <div class="ti-cheat-float__actions">
        <button type="button" class="ti-ide-icon-chip ${mem.pinned ? 'is-active' : ''}" data-ti-cheat-pin="1" title="${mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора'}" aria-label="${mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора'}" aria-pressed="${mem.pinned ? 'true' : 'false'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
        </button>
        <button type="button" class="ti-ide-icon-chip" data-ti-cheat-close="1" title="Закрыть" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    </div>
    <div class="ti-cheat-float__body lesson-theory">${cfg.headerExtraHtml || ''}${bodyInitialHtml}</div>
  `;

  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);

  const toggleFullBtn = panel.querySelector('[data-ti-cheat-toggle-full]');
  if(toggleFullBtn){
    let expanded = false;
    toggleFullBtn.setAttribute('data-expanded', '0');
    toggleFullBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      expanded = !expanded;
      toggleFullBtn.setAttribute('data-expanded', expanded ? '1' : '0');
      const exEl = panel.querySelector('[data-ti-cheat-view="excerpt"]');
      const fullEl = panel.querySelector('[data-ti-cheat-view="full"]');
      const pillEl = panel.querySelector('.ide-note-excerpt-pill');
      if(exEl) exEl.style.display = expanded ? 'none' : '';
      if(fullEl) fullEl.style.display = expanded ? '' : 'none';
      if(pillEl) pillEl.style.display = expanded ? 'none' : '';
      toggleFullBtn.innerHTML = expanded
        ? `<span>${escapeHtmlStr(collapseLabel)}</span><span>▴</span>`
        : `<span>${escapeHtmlStr(expandLabel)}</span><span>▾</span>`;
      if(expanded && cfg.focusStepSelector){
        const el = panel.querySelector(cfg.focusStepSelector);
        if(el && typeof el.scrollIntoView === 'function'){
          try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch(_e){}
        }
      }
    });
  }

  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const rect = panel.getBoundingClientRect();
  const initLeft = (typeof mem.left === 'number')
    ? Math.max(8, Math.min(vw - rect.width - 8, mem.left))
    : Math.max(12, Math.round(vw - rect.width - 24));
  const initTop = (typeof mem.top === 'number')
    ? Math.max(8, Math.min(vh - 80, mem.top))
    : Math.max(16, Math.round((vh - rect.height) * 0.18));
  panel.style.left = initLeft + 'px';
  panel.style.top = initTop + 'px';

  const pinBtn = panel.querySelector('[data-ti-cheat-pin]');
  const closeBtn = panel.querySelector('[data-ti-cheat-close]');
  const header = panel.querySelector('.ti-cheat-float__header');

  pinBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    mem.pinned = !mem.pinned;
    backdrop.classList.toggle('is-pinned', mem.pinned);
    panel.classList.toggle('is-pinned', mem.pinned);
    pinBtn.classList.toggle('is-active', mem.pinned);
    const pinTitle = mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора';
    pinBtn.title = pinTitle;
    pinBtn.setAttribute('aria-label', pinTitle);
    pinBtn.setAttribute('aria-pressed', mem.pinned ? 'true' : 'false');
  });

  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    closeTechCheatModal();
  });

  backdrop.addEventListener('click', (ev) => {
    if(ev.target === backdrop && !mem.pinned){
      closeTechCheatModal();
    }
  });

  window._tiCheatEscHandler = (ev) => {
    if(ev.key === 'Escape' && !mem.pinned){
      closeTechCheatModal();
    }
  };
  document.addEventListener('keydown', window._tiCheatEscHandler);

  let dragging = false;
  let startX = 0, startY = 0, origLeft = 0, origTop = 0;

  header.addEventListener('pointerdown', (ev) => {
    if(ev.target.closest('button')) return;
    dragging = true;
    const r = panel.getBoundingClientRect();
    startX = ev.clientX;
    startY = ev.clientY;
    origLeft = r.left;
    origTop = r.top;
    if(header.setPointerCapture) header.setPointerCapture(ev.pointerId);
  });

  header.addEventListener('pointermove', (ev) => {
    if(!dragging) return;
    const w = panel.offsetWidth || 320;
    const maxL = Math.max(8, (window.innerWidth || 1280) - Math.min(w, 120));
    const maxT = Math.max(8, (window.innerHeight || 800) - 56);
    const nextL = Math.max(8 - w + 120, Math.min(maxL, origLeft + (ev.clientX - startX)));
    const nextT = Math.max(8, Math.min(maxT, origTop + (ev.clientY - startY)));
    panel.style.left = nextL + 'px';
    panel.style.top = nextT + 'px';
    mem.left = nextL;
    mem.top = nextT;
  });

  const stopDrag = () => { dragging = false; };
  header.addEventListener('pointerup', stopDrag);
  header.addEventListener('pointercancel', stopDrag);
}

function openIdeNoteModal(noteId, taskId){
  const noteObj = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[noteId]) ? ALL_NOTES_COMBINED[noteId] : null;
  if(!noteObj) return;

  // Mark usedHelp in active regular IDE session without resetting editor code!
  const isTechLesson = (typeof techInterviewState === 'object' && techInterviewState && techInterviewState.subView === 'lesson');
  if(!isTechLesson){
    if(typeof practiceReviewState === 'object' && practiceReviewState && practiceReviewState.active){
      practiceReviewState.usedHelp = true;
    } else if(typeof pySkillViewState === 'object' && pySkillViewState && pySkillViewState.tab === 'code'){
      pySkillViewState.usedHelp = true;
    } else if(typeof practiceHubState === 'object' && practiceHubState){
      practiceHubState.usedHelp = true;
    }
  }

  let focusStepIdx = 0;
  let tObj = null;
  if(taskId && typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID){
    tObj = IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null;
  }
  if(!tObj && taskId && typeof HR_PRACTICE_TASKS !== 'undefined' && Array.isArray(HR_PRACTICE_TASKS)){
    tObj = HR_PRACTICE_TASKS.find(t => String(t.id) === String(taskId)) || null;
  }
  if(!tObj && taskId && typeof MODULE_BOSS_TASKS !== 'undefined' && MODULE_BOSS_TASKS){
    tObj = Object.values(MODULE_BOSS_TASKS).find(t => t && String(t.id) === String(taskId)) || null;
  }

  const allSteps = Array.isArray(noteObj.steps) ? noteObj.steps : [];
  const stepPick = selectBestNoteStepForTask(allSteps, tObj, { noteId });
  if(tObj && stepPick && stepPick.exact){
    focusStepIdx = stepPick.stepIdx || 0;
  }
  focusStepIdx = Math.max(0, Math.min(Math.max(0, allSteps.length - 1), focusStepIdx));
  const decorateFn = (typeof decorateCodeBlocksWithRunBtn === 'function') ? decorateCodeBlocksWithRunBtn : (h => h);
  const focusedStepHtml = allSteps[focusStepIdx] ? formatWholeStepHtml(allSteps[focusStepIdx], decorateFn) : '';

  const stepsHTML = allSteps.map((st, idx) => {
    const isFocus = (idx === focusStepIdx);
    return `
      <div ${isFocus ? 'id="ide-note-modal-focus-step" class="ide-note-focus-step"' : ''} style="padding:12px 0;${idx > 0 ? 'border-top:1px solid rgba(255,255,255,0.08);' : ''}">
        <div style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:4px;font-weight:700;">Шаг ${idx + 1} из ${allSteps.length}${isFocus ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</div>
        <div class="lesson-theory">${formatWholeStepHtml(st, decorateFn)}</div>
      </div>
    `;
  }).join('');

  const srsBoostBannerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.09);margin-bottom:12px;">
      <span style="font-size:0.78rem;color:var(--ink-soft);">Закрепить теорию перед попыткой?</span>
      <button type="button" class="btn btn-ghost" data-boost-note-cards="${escapeHtmlStr(noteId)}" data-boost-task-id="${taskId || ''}" style="min-height:36px;padding:4px 10px;font-size:0.78rem;font-weight:700;">🃏 Поднять 3 карточки в SRS</button>
    </div>
  `;

  const validNoteRefs = (tObj && Array.isArray(tObj.noteRefs))
    ? tObj.noteRefs.filter(r => r && r.noteId && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[r.noteId] && Array.isArray(ALL_NOTES_COMBINED[r.noteId].steps) && ALL_NOTES_COMBINED[r.noteId].steps[r.stepIndex])
    : [];

  let refTabsHtml = '';
  if(validNoteRefs.length > 0){
    const tabBtns = [`<button type="button" class="ide-note-ref-tab is-active" data-note-ref-tab="primary">1. Основной (${escapeHtmlStr(noteId)})</button>`];
    validNoteRefs.forEach((r, idx) => {
      const lbl = r.label || (ALL_NOTES_COMBINED[r.noteId].title || r.noteId);
      tabBtns.push(`<button type="button" class="ide-note-ref-tab" data-note-ref-tab="${idx}">${idx + 2}. ${escapeHtmlStr(lbl)}</button>`);
    });
    const refPanels = validNoteRefs.map((r, idx) => {
      const rn = ALL_NOTES_COMBINED[r.noteId];
      const rs = rn.steps[r.stepIndex];
      return `<div class="ide-note-ref-panel" data-note-ref-panel="${idx}" style="display:none;"><div class="ide-note-excerpt-pill">${escapeHtmlStr(rn.title || r.noteId)} · Шаг ${r.stepIndex + 1}</div><div class="lesson-theory">${formatWholeStepHtml(rs, decorateFn)}</div></div>`;
    }).join('');
    refTabsHtml = `<div class="ide-note-ref-tabs" role="tablist">${tabBtns.join('')}</div>${refPanels}`;
  }

  openFloatingTheoryModal({
    kicker: allSteps.length > 1 ? `Конспект темы · Параграф ${focusStepIdx + 1} из ${allSteps.length}` : 'Конспект темы',
    title: noteObj.title || 'Конспект',
    excerptHtml: focusedStepHtml,
    fullHtml: stepsHTML,
    hasMore: allSteps.length > 1,
    excerptPillText: 'Нужный параграф для решения',
    expandLabel: 'Показать весь конспект',
    collapseLabel: 'Свернуть до нужного параграфа',
    headerExtraHtml: refTabsHtml + srsBoostBannerHTML,
    focusStepSelector: '#ide-note-modal-focus-step'
  });

  if(validNoteRefs.length > 0){
    const modalPanel = document.querySelector('#ti-cheat-backdrop .ti-cheat-float');
    if(modalPanel){
      const tabButtons = modalPanel.querySelectorAll('[data-note-ref-tab]');
      const refPanels = modalPanel.querySelectorAll('[data-note-ref-panel]');
      const primaryWrapEls = modalPanel.querySelectorAll('.ide-note-excerpt-pill:not(.ide-note-ref-panel .ide-note-excerpt-pill), [data-ti-cheat-view="excerpt"], [data-ti-cheat-view="full"], [data-ti-cheat-toggle-full]');
      const boostBtn = modalPanel.querySelector('[data-boost-note-cards]');
      tabButtons.forEach(btn => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const key = btn.getAttribute('data-note-ref-tab');
          tabButtons.forEach(b => b.classList.toggle('is-active', b === btn));
          if(key === 'primary'){
            refPanels.forEach(p => { p.style.display = 'none'; });
            const toggleBtnEl = modalPanel.querySelector('[data-ti-cheat-toggle-full]');
            const isFullExpanded = Boolean(toggleBtnEl && toggleBtnEl.getAttribute('data-expanded') === '1');
            primaryWrapEls.forEach(el => {
              const view = el.getAttribute('data-ti-cheat-view');
              if(view === 'full') el.style.display = isFullExpanded ? '' : 'none';
              else if(view === 'excerpt' || el.classList.contains('ide-note-excerpt-pill')) el.style.display = isFullExpanded ? 'none' : '';
              else el.style.display = '';
            });
            if(boostBtn){
              boostBtn.setAttribute('data-boost-note-cards', noteId);
              boostBtn.setAttribute('data-boost-task-id', taskId || '');
              boostBtn.removeAttribute('data-boost-note-step');
              boostBtn.disabled = false;
              boostBtn.textContent = '🃏 Поднять 3 карточки в SRS';
            }
          } else {
            const idx = Number(key);
            primaryWrapEls.forEach(el => { el.style.display = 'none'; });
            refPanels.forEach(p => {
              p.style.display = (Number(p.getAttribute('data-note-ref-panel')) === idx) ? '' : 'none';
            });
            const ref = validNoteRefs[idx];
            if(ref){
              _recordOpenedNoteRef(taskId, ref.noteId, ref.stepIndex);
              if(boostBtn){
                boostBtn.setAttribute('data-boost-note-cards', ref.noteId);
                boostBtn.setAttribute('data-boost-task-id', '');
                boostBtn.setAttribute('data-boost-note-step', String(Number.isInteger(ref.stepIndex) && ref.stepIndex >= 0 ? ref.stepIndex : 0));
                boostBtn.disabled = false;
                boostBtn.textContent = '🃏 Поднять 3 карточки в SRS';
              }
            }
          }
        });
      });
    }
  }
}
window.openIdeNoteModal = openIdeNoteModal;

function closeIdeNoteModal(){
  closeTechCheatModal();
  const m = document.getElementById('ide-note-modal');
  if(m) m.remove();
}
window.closeIdeNoteModal = closeIdeNoteModal;

function boostNoteCardsIntoSrsQueue(noteId, taskId, overrideStepIdx){
  ensureExtendedState();
  const today = dateIsoKey();
  const nowTs = Date.now();
  const hasOverride = (typeof overrideStepIdx === 'number' && Number.isInteger(overrideStepIdx) && overrideStepIdx >= 0);
  const tObj = hasOverride ? null : ((typeof _resolveTaskObjectById === 'function')
    ? _resolveTaskObjectById(taskId)
    : (taskId && typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID[Number(taskId)] : null));
  const targetNoteId = (!hasOverride && tObj && tObj.noteId && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[tObj.noteId])
    ? tObj.noteId
    : String(noteId || '');
  const targetStepIdx = hasOverride
    ? overrideStepIdx
    : ((tObj && Number.isInteger(tObj.noteStepIndex) && tObj.noteStepIndex >= 0) ? tObj.noteStepIndex : -1);

  // 1. Точный отбор карточек по SSOT: сначала строго этого параграфа, затем резерв того же конспекта
  const exactStepKeys = [];
  const sameNoteKeys = [];
  if(targetNoteId && typeof ALL_DECKS_COMBINED !== 'undefined' && ALL_DECKS_COMBINED){
    const deckIds = Object.keys(ALL_DECKS_COMBINED);
    for(let i = 0; i < deckIds.length; i++){
      const fid = deckIds[i];
      const deck = ALL_DECKS_COMBINED[fid];
      if(!deck || !Array.isArray(deck.cards)) continue;
      for(let c = 0; c < deck.cards.length; c++){
        const card = deck.cards[c];
        if(!card || card.noteId !== targetNoteId) continue;
        const ck = fid + ':' + c;
        if(targetStepIdx >= 0 && card.noteStepIndex === targetStepIdx){
          exactStepKeys.push(ck);
        } else {
          sameNoteKeys.push(ck);
        }
      }
    }
  }

  const orderedKeys = exactStepKeys.concat(sameNoteKeys);
  if(!state.cardSrs || typeof state.cardSrs !== 'object') state.cardSrs = {};
  let boosted = 0;
  for(let i = 0; i < orderedKeys.length && boosted < 3; i++){
    const ck = orderedKeys[i];
    const cur = state.cardSrs[ck] || {};
    if(cur.dueDate && cur.dueDate <= today && cur.lastReview !== today && Number(cur.lastGrade) === 1) continue;
    state.cardSrs[ck] = Object.assign({}, cur, {
      dueDate: today,
      lastGrade: 1,
      interval: 0,
      lastReview: null,
      reviewedAt: nowTs
    });
    boosted++;
  }
  state.updatedAt = nowTs;
  if(typeof window !== 'undefined'){
    window.__dueCardsQueueMemo = null;
    window.__srsStatsMemo = null;
    window.__srsDailyMemo = null;
    window.__stateRevision = (Number(window.__stateRevision) || 1) + 1;
  }
  if(typeof localSaveState === 'function') localSaveState(state); else saveState(state);
  return boosted;
}
window.boostNoteCardsIntoSrsQueue = boostNoteCardsIntoSrsQueue;

function _recordOpenedNoteRef(taskId, noteId, stepIdx){
  if(!taskId || !noteId) return;
  const store = window._ideOpenedNoteRefs || (window._ideOpenedNoteRefs = {});
  const key = String(taskId);
  if(!store[key]) store[key] = new Set();
  store[key].add(String(noteId) + ':' + (Number.isInteger(stepIdx) ? stepIdx : 0));
}
function _boostPeekedNoteRefsForTask(taskId, clearAfter){
  const store = window._ideOpenedNoteRefs;
  if(!store || !taskId) return 0;
  const key = String(taskId);
  const set = store[key];
  if(!set || !set.size) return 0;
  let total = 0;
  set.forEach((entry) => {
    const idx = entry.lastIndexOf(':');
    if(idx <= 0) return;
    const nid = entry.slice(0, idx);
    const si = Number(entry.slice(idx + 1));
    try { total += boostNoteCardsIntoSrsQueue(nid, null, Number.isInteger(si) && si >= 0 ? si : 0); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[zen-srs]', _e); }
  });
  if(clearAfter) delete store[key];
  return total;
}
function _clearOpenedNoteRefsForTask(taskId){
  if(window._ideOpenedNoteRefs && taskId){
    delete window._ideOpenedNoteRefs[String(taskId)];
  }
}


function _loadPracticeReviewTaskAt(queue, idx, domain){
  const list = Array.isArray(queue) ? queue : [];
  const t = list[idx];
  if(!t){
    practiceReviewState.active = false;
    practiceReviewState.queue = [];
    practiceReviewState.idx = 0;
    practiceReviewState._activeDomain = domain || practiceReviewState.domain || 'all';
    return false;
  }
  practiceReviewState.queue = list;
  practiceReviewState.idx = idx;
  practiceReviewState.active = true;
  practiceReviewState._activeDomain = domain || practiceReviewState.domain || 'all';
  practiceReviewState.codeDraft = getIdeDraft(t.id, t.initialCode);
  practiceReviewState.runStatus = null;
  practiceReviewState.runOutput = '';
  practiceReviewState.hintLevel = 0;
  practiceReviewState.failedAttempts = 0;
  practiceReviewState.usedHelp = false;
  practiceReviewState.lastSrsResult = null;
  return true;
}

function viewPracticeReview(){
  ensureExtendedState();
  if(!window.__IDE_TASKS_READY__ && typeof ensureIdeTasksLoaded === 'function'){
    if(!practiceReviewState._tasksLoadingTriggered){
      practiceReviewState._tasksLoadingTriggered = true;
      ensureIdeTasksLoaded().then(() => {
        practiceReviewState._tasksLoadingTriggered = false;
        window.__srsDailyMemo = null;
        if(typeof renderNav === 'function') renderNav();
        if(typeof render === 'function') render();
      }).catch(() => {
        practiceReviewState._tasksLoadingTriggered = false;
      });
    }
    const loadingHeaderHTML = (typeof buildSrsHeaderBarHTML === 'function')
      ? buildSrsHeaderBarHTML('practice', 0, 0, { current: 0, total: 0, remaining: 0 })
      : '';
    return `
      <div class="prac-review-wrap">
        ${loadingHeaderHTML}
        <div class="prac-review-card">
          <p class="prac-review-card-p">Загружаем банк задач…</p>
        </div>
      </div>
    `;
  }

  const curDomain = practiceReviewState.domain || 'all';
  const stats = getPracticeSrsStats(curDomain);

  const _curPrTask = (practiceReviewState.active && practiceReviewState.queue)
    ? practiceReviewState.queue[practiceReviewState.idx]
    : null;
  const _isCurTaskSurrendered = Boolean(
    _curPrTask &&
    typeof window !== 'undefined' &&
    window.__zenSurrenderedTasks &&
    window.__zenSurrenderedTasks[String(_curPrTask.id)]
  );
  const isHoldingSolvedTask = Boolean(
    practiceReviewState.active &&
    (practiceReviewState.runStatus === 'pass' || _isCurTaskSurrendered) &&
    practiceReviewState._activeDomain === curDomain &&
    _curPrTask
  );

  if(!isHoldingSolvedTask){
    const freshQueue = collectDuePracticeTasksQueue(curDomain, false);
    if(freshQueue.length > 0){
      const curActiveTask = (practiceReviewState.active && practiceReviewState.queue)
        ? practiceReviewState.queue[practiceReviewState.idx]
        : null;
      const needReload = !practiceReviewState.active ||
        practiceReviewState._activeDomain !== curDomain ||
        !curActiveTask ||
        !freshQueue.some(t => t && t.id === curActiveTask.id);
      if(needReload){
        _loadPracticeReviewTaskAt(freshQueue, 0, curDomain);
      }
    } else {
      practiceReviewState.active = false;
      practiceReviewState.queue = [];
      practiceReviewState.idx = 0;
      practiceReviewState._activeDomain = curDomain;
    }
  }

  if(practiceReviewState.active && practiceReviewState.queue.length > 0){
    const curTask = practiceReviewState.queue[practiceReviewState.idx];
    if(curTask){
      const socraticHints = (typeof buildSocraticHintsForTask === 'function') ? buildSocraticHintsForTask(curTask) : [];
      const doneBeforeCur = isHoldingSolvedTask
        ? Math.max(0, (stats.reviewedToday || 1) - 1)
        : (stats.reviewedToday || 0);
      const totalToday = doneBeforeCur + practiceReviewState.queue.length;
      const headerBarHTML = (typeof buildSrsHeaderBarHTML === 'function')
        ? buildSrsHeaderBarHTML('practice', 0, 0, {
            current: doneBeforeCur,
            total: totalToday,
            remaining: practiceReviewState.queue.length
          })
        : '';
      const solvedMap = (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : {};
      return `
        <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide" style="max-width:1180px;margin:0 auto;width:100%;box-sizing:border-box;">
          ${headerBarHTML}
          ${buildUnifiedZenIdeHTML({
            task: curTask,
            editorId: 'prac-review-editor',
            codeDraft: practiceReviewState.codeDraft,
            runStatus: practiceReviewState.runStatus,
            runOutput: practiceReviewState.runOutput,
            socraticHints: socraticHints,
            hintLevel: practiceReviewState.hintLevel || 0,
            isSolved: solvedMap[curTask.id] === 'solved',
            mobTab: practiceReviewState.mobileTab === 'code' ? 'code' : 'spec',
            context: 'practice_review',
            nextBtnLabel: (practiceReviewState.idx + 1 < practiceReviewState.queue.length ? 'Следующая задача' : 'Завершить повтор'),
            nextBtnAttr: 'data-prac-review-next',
            runBtnAttr: `data-prac-review-run="${curTask.id}"`,
            resetBtnAttr: `data-prac-review-reset="${curTask.id}"`,
            hintBtnAttr: 'data-prac-review-hint',
            mobTabAttr: 'data-prac-review-mob-tab',
            backBtnHTML: '',
            drawerTab: practiceReviewState.drawerTab || 'tests',
            drawerCollapsed: practiceReviewState.drawerCollapsed,
            accSliceOpen: !!practiceReviewState.accSliceOpen,
            accSocratesOpen: !!practiceReviewState.accSocratesOpen,
            failedAttempts: practiceReviewState.failedAttempts || 0,
            lastSrsResult: practiceReviewState.lastSrsResult || null
          })}
        </div>
      `;
    }
  }

  const limitPill = stats.dailyLimit > 0
    ? `<span class="prac-review-pill">🎯 Лимит: <b>${stats.dailyLimit}/день</b></span>`
    : '';
  const allDomainAvailable = curDomain !== 'all' ? getPracticeSrsStats('all').availableToday : 0;
  const nextSrs = (typeof getNextSrsStream === 'function') ? getNextSrsStream('practice') : null;

  let primaryCtaHTML = '';
  let secondaryLinksHTML = '';
  if(allDomainAvailable > 0){
    primaryCtaHTML = `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${allDomainAvailable})</button>`;
    secondaryLinksHTML = `<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`;
  } else if(nextSrs){
    primaryCtaHTML = `<a href="${nextSrs.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${escapeHtmlStr(nextSrs.nextLabel)}</a>`;
    secondaryLinksHTML = `<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`;
  } else {
    primaryCtaHTML = `<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`;
    secondaryLinksHTML = `<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`;
  }

  const emptyTitle = allDomainAvailable > 0
    ? 'В этом модуле на сегодня задач нет'
    : (stats.totalDue > 0 && stats.dailyLimit > 0 ? 'Дневной лимит на сегодня выполнен' : 'Очередь практики чиста');
  const emptyText = allDomainAvailable > 0
    ? 'Можно переключиться на «Все модули» или вернуться к плану на день.'
    : (stats.totalDue > 0 && stats.dailyLimit > 0
      ? 'Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.'
      : 'Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.');

  const emptyHeaderHTML = (typeof buildSrsHeaderBarHTML === 'function')
    ? buildSrsHeaderBarHTML('practice', 0, 0, {
        current: stats.reviewedToday || 0,
        total: (stats.reviewedToday || 0) + (stats.availableToday || 0),
        remaining: stats.availableToday || 0
      })
    : '';

  return `
    <div class="prac-review-wrap">
      ${emptyHeaderHTML}
      <div class="prac-review-card">
        <div class="prac-review-spark" aria-hidden="true">✨</div>
        <h2 class="prac-review-card-h2">${emptyTitle}</h2>
        <p class="prac-review-card-p">${emptyText}</p>
        <div class="prac-review-pills">
          ${stats.reviewedToday > 0 ? `<span class="prac-review-pill">✓ Сделано сегодня: <b>${stats.reviewedToday}</b></span>` : `<span class="prac-review-pill">⚡ В очереди: <b>${stats.availableToday}</b></span>`}
          ${stats.scheduledCount > 0 ? `<span class="prac-review-pill">📅 В расписании: <b>${stats.scheduledCount}</b></span>` : ''}
          ${limitPill}
        </div>
        ${primaryCtaHTML}
        <div class="srs-today-zen-links">${secondaryLinksHTML}</div>
      </div>
    </div>
  `;
}
window.viewPracticeReview = viewPracticeReview;

// Единый DRY-конструктор встроенного лотка «Тесты + Терминал» для всех Zen IDE экранов
function buildZenTerminalDrawerHTML(opts){
  const runStatus = opts.runStatus || null;
  const runOutput = String(opts.runOutput || '');
  const drawerTab = (opts.drawerTab === 'stdout') ? 'stdout' : 'tests';
  const drawerCollapsed = (opts.drawerCollapsed === undefined || opts.drawerCollapsed === null)
    ? !runStatus
    : !!opts.drawerCollapsed;
  const tabAttr = opts.tabAttr || 'data-zen-drawer-tab';
  const toggleAttr = opts.toggleAttr || 'data-zen-toggle-drawer';
  const dataAttr = opts.dataAttr || 'data-zen-drawer="ide"';
  const isLight = (typeof isLightThemeActive === 'function') && isLightThemeActive();

  const statusDotClass = runStatus === 'pass'
    ? 'drawer-status-dot--pass'
    : (runStatus === 'fail' ? 'drawer-status-dot--fail' : (runStatus === 'running' ? 'drawer-status-dot--running' : ''));

  const testsTabTitle = runStatus === 'pass'
    ? 'Тесты пройдены'
    : (runStatus === 'fail' ? 'Есть ошибки' : (runStatus === 'running' ? 'Проверка…' : (drawerCollapsed ? 'Тесты · ожидание запуска' : 'Тесты')));
  const testsTabColor = runStatus === 'pass'
    ? (isLight ? '#5b21b6' : '#34d399')
    : (runStatus === 'fail' ? (isLight ? '#be123c' : '#fb7185') : 'inherit');

  const cachedRep = opts.runReport
    || (window.__ideRunReportsByOutput && runOutput ? window.__ideRunReportsByOutput[runOutput.trim()] : null)
    || (runStatus === 'pass' && window.__ideRunReportsByOutput ? window.__ideRunReportsByOutput['__PASS__'] : null)
    || null;

  let drawerBody = '';
  if(drawerTab === 'stdout'){
    const termText = (cachedRep && cachedRep.stdout)
      ? cachedRep.stdout
      : (runOutput || '[Python 3.12 Sandboxed Session]\n>>> Вывод print() появится здесь после запуска.');
    drawerBody = `<pre style="margin:0;font-family:var(--font-m, monospace);font-size:0.78rem;white-space:pre-wrap;color:inherit;">${escapeHtmlStr(termText)}</pre>`;
  } else if(runStatus === 'running'){
    drawerBody = `<div class="test-running-shimmer" style="color:var(--amber);font-size:0.80rem;">⚡ Выполняю проверки в песочнице…</div>`;
  } else if(runStatus === 'pass'){
    const passCases = (cachedRep && cachedRep.passed && Array.isArray(cachedRep.cases)) ? cachedRep.cases.filter(c => c && c.status === 'pass') : [];
    const casesListHtml = passCases.length > 0
      ? `<div class="ide-case-list">${passCases.slice(0, 5).map(c => {
          const valPart = (c.op === 'bool') ? '' : `<span class="ide-case-arrow">→</span><span class="ide-case-val">${escapeHtmlStr(c.actual || c.expected || '')}</span>`;
          return `<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${escapeHtmlStr(c.expr || 'Проверка')}</span>${valPart}</span></div>`;
        }).join('')}</div>`
      : '';
    const countLabel = passCases.length > 0 ? ` (${passCases.length} из ${passCases.length})` : '';
    drawerBody = opts.passHTML || `
      <div style="color:${isLight ? '#5b21b6' : '#34d399'};font-weight:700;">✓ Все тесты пройдены${countLabel}</div>
      <div style="font-size:0.74rem;opacity:0.85;margin-top:2px;">${opts.passSubtitle || 'Задание успешно решено и закреплено.'}</div>
      ${casesListHtml}
      ${opts.passExtraHTML || ''}
    `;
  } else if(runStatus === 'fail'){
    drawerBody = opts.failHTML || `
      ${typeof buildSocraticDiffHTML === 'function' ? buildSocraticDiffHTML(runOutput, cachedRep) : `<pre style="margin:0;white-space:pre-wrap;">${escapeHtmlStr(runOutput || 'Ошибка проверки')}</pre>`}
      ${opts.failExtraHTML !== undefined ? opts.failExtraHTML : `<div style="margin-top:8px;font-size:0.74rem;color:var(--amber);display:flex;align-items:center;gap:6px;"><span>💡</span> <span>Нужна подсказка? Нажмите иконку лампочки рядом с условием.</span></div>`}
    `;
  } else {
    drawerBody = `<div style="color:var(--ink-muted);font-size:0.78rem;">Готов к проверке. Нажмите «Проверить решение» или Ctrl+Enter.</div>`;
  }

  return `
    <div class="vscode-mini-drawer ${drawerCollapsed ? 'is-collapsed' : ''}" ${dataAttr}>
      <div class="drawer-nav-bar">
        <div class="drawer-tabs-group">
          <button type="button" class="drawer-tab-btn ${drawerTab !== 'stdout' ? 'is-active' : ''}" ${tabAttr}="tests" style="color:${testsTabColor};">
            <span class="drawer-status-dot ${statusDotClass}"></span>
            <span>${testsTabTitle}</span>
          </button>
          <button type="button" class="drawer-tab-btn ${drawerTab === 'stdout' ? 'is-active' : ''}" ${tabAttr}="stdout">Терминал</button>
        </div>
        ${drawerCollapsed ? '' : `<button type="button" class="drawer-toggle-btn" ${toggleAttr} title="Свернуть терминал">Свернуть</button>`}
      </div>
      <div class="drawer-body-panel" style="${drawerCollapsed ? 'display:none;' : ''}">
        ${drawerBody}
      </div>
    </div>
  `;
}

function buildSocraticHintsListHTML(hints, hintLevel, opts){
  const list = Array.isArray(hints) ? hints : [];
  const lvl = Math.max(0, Math.min(Number(hintLevel) || 0, list.length));
  if(lvl === 0) return '';
  const cfg = opts || {};
  const fmt = (typeof cfg.formatFn === 'function') ? cfg.formatFn : (v => v);
  return list.slice(0, lvl).map((h, i) => `
    <div class="socratic-hint ti-socratic-hint">
      <div class="ti-socratic-hint__head">Подсказка ${i + 1} / ${list.length}</div>
      <div>${fmt(h)}</div>
    </div>`).join('');
}

function buildCanonicalExamplesHTML(task, descHTML){
  if(!task || !Array.isArray(task.examples) || task.examples.length === 0) return '';
  if(/io-flow-block/i.test(String(descHTML || ''))) return '';
  const items = task.examples.slice(0, 3).map(ex => {
    const setupStr = String(ex.setup || '').trim();
    const inStr = String(ex.input !== undefined ? ex.input : (ex.in !== undefined ? ex.in : '')).trim();
    const outStr = String(ex.output !== undefined ? ex.output : (ex.out !== undefined ? ex.out : '')).trim();
    const noteStr = String(ex.note || '').trim();
    if(!inStr && !outStr) return '';
    const inLabel = ex.kind === 'sql' ? 'Запрос' : (ex.kind === 'var' ? 'Проверка' : 'Вызов');
    const outLabel = ex.kind === 'error' ? 'Ошибка' : 'Результат';
    return `
      <div class="task-io-item">
        ${noteStr ? `<div class="task-io-note">${escapeHtmlStr(noteStr)}</div>` : ''}
        ${setupStr ? `<div class="task-io-line task-io-setup"><span class="task-io-tag">Дано</span><code>${escapeHtmlStr(setupStr)}</code></div>` : ''}
        ${inStr ? `<div class="task-io-line task-io-in"><span class="task-io-tag">${inLabel}</span><code>${escapeHtmlStr(inStr)}</code></div>` : ''}
        ${outStr ? `<div class="task-io-line task-io-out"><span class="task-io-tag">${outLabel}</span><code>${escapeHtmlStr(outStr)}</code></div>` : ''}
      </div>`;
  }).filter(Boolean).join('');
  if(!items) return '';
  return `
    <div class="task-io-examples" role="region" aria-label="Примеры входа и выхода">
      <div class="task-io-header">Примеры входа и выхода</div>
      <div class="task-io-list">${items}</div>
    </div>`;
}

function buildZenEditorTopbarHTML(opts){
  const cfg = opts || {};
  const barClass = cfg.barClass || 'zen-editor-topbar';
  const filename = cfg.filename || 'solution.py';
  const dotClass = cfg.dotClass || 'zen-editor-file-dot';
  const toolsClass = cfg.toolsClass || 'zen-editor-top-tools';
  const kbdClass = cfg.kbdClass || 'zen-editor-kbd-hint hide-on-mobile';
  const resetBtnClass = cfg.resetBtnClass || 'zen-editor-reset-btn btn-reset-code';
  const resetAttr = cfg.resetAttr || '';
  const resetTitle = cfg.resetTitle || 'Сбросить код к исходному шаблону';
  const resetAria = cfg.resetAriaLabel ? ` aria-label="${escapeHtmlStr(cfg.resetAriaLabel)}"` : '';
  const resetText = (cfg.resetLabel !== undefined) ? cfg.resetLabel : ' <span>Сбросить</span>';
  const toolsExtra = cfg.toolsExtraHTML || '';
  const nameHTML = cfg.customFileHTML || `
    <div class="zen-editor-filename">
      <span class="${dotClass}"></span>
      <span>${escapeHtmlStr(filename)}</span>
    </div>`;
  return `
    <div class="${barClass}">
      ${nameHTML}
      <div class="${toolsClass}">
        ${toolsExtra}
        <span class="${kbdClass}">Ctrl+Enter</span>
        <button type="button" class="${resetBtnClass}" ${resetAttr} title="${escapeHtmlStr(resetTitle)}"${resetAria}>↺${resetText}</button>
      </div>
    </div>`;
}

function buildZenEditorFrameHTML(opts){
  const cfg = opts || {};
  const tag = cfg.tag || 'div';
  const frameClass = cfg.frameClass || 'zen-editor-frame';
  const topbarHTML = buildZenEditorTopbarHTML(cfg);
  const editorBodyHTML = buildCodeEditorWithGutterHTML(
    cfg.editorId || 'py-skill-editor',
    cfg.codeDraft || '',
    cfg.minHeight || 270,
    null,
    true
  );
  const drawerHTML = cfg.drawerHTML || '';
  const afterDrawerHTML = cfg.afterDrawerHTML || '';
  return `
    <${tag} class="${frameClass}">
      ${topbarHTML}
      ${editorBodyHTML}
      ${drawerHTML}
      ${afterDrawerHTML}
    </${tag}>`;
}

function buildCanonicalIdeDockHTML(opts){
  const cfg = opts || {};
  if(cfg.customDockHTML) return cfg.customDockHTML;
  const isPassed = !!cfg.isPassed;
  const runAttr = cfg.runAttr || '';
  const runStatus = cfg.runStatus || null;
  const isRunning = (runStatus === 'running');
  const nextAttr = cfg.nextAttr || '';
  const nextLabel = cfg.nextLabel || 'Далее';
  const nextDisabled = cfg.nextDisabled ? ' disabled' : '';
  const nextBtnHTML = nextAttr
    ? `<button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec" ${nextAttr}${nextDisabled}><span>${escapeHtmlStr(nextLabel)}</span></button>`
    : '';
  const passedTopHTML = cfg.passedTopHTML || '';

  if(isPassed){
    if(cfg.passedDockHTML) return cfg.passedDockHTML;
    return `
      <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
        ${passedTopHTML}
        <div class="ti-ide-dock" ${!nextBtnHTML ? 'style="grid-template-columns:1fr;"' : ''}>
          <button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec" ${runAttr} style="flex:1;">
            <span>${isRunning ? 'Проверяю...' : 'Проверить снова'}</span>
          </button>
          ${nextBtnHTML}
        </div>
      </div>`;
  }
  return `
    <div class="ti-ide-dock" ${!nextBtnHTML ? 'style="grid-template-columns:1fr;"' : ''}>
      <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn" ${runAttr} style="width:100%;display:flex;align-items:center;justify-content:center;">
        <span>${isRunning ? 'Проверяю...' : 'Проверить решение'}</span>
      </button>
      ${nextBtnHTML}
    </div>`;
}

function buildCanonicalIdeSplitHTML(opts){
  const cfg = opts || {};
  const socraticHints = Array.isArray(cfg.socraticHints) ? cfg.socraticHints : [];
  const hintLevel = Number(cfg.hintLevel) || 0;
  const hintAttr = cfg.hintAttr || '';
  const noteBtnAttr = cfg.noteBtnAttr || '';
  const noteBtnTitle = cfg.noteBtnTitle || 'Открыть конспект темы';
  const stageBadgeHTML = cfg.stageBadgeHTML || '';
  const isSolved = !!cfg.isSolved;
  const topRightExtraHTML = cfg.topRightExtraHTML || '';
  const topRowHTML = (isSolved || stageBadgeHTML || topRightExtraHTML)
    ? `<div class="ti-ide-spec-top" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
         <div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">${stageBadgeHTML}</div>
         <div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
           ${isSolved ? '<span class="ti-ide-spec-badge">✓ Решена</span>' : ''}
           ${topRightExtraHTML}
         </div>
       </div>`
    : '';

  const hasHintChip = (socraticHints.length > 0 && hintAttr);
  const hasNoteChip = Boolean(noteBtnAttr);
  const iconClusterHTML = (hasHintChip || hasNoteChip)
    ? `<div class="ti-ide-icon-cluster">
         ${hasHintChip ? `
           <button type="button" class="ti-ide-icon-chip ${hintLevel > 0 ? 'is-active' : ''}" ${hintAttr} title="Наставник Сократ (${hintLevel}/${socraticHints.length})" aria-label="Наставник Сократ (${hintLevel} из ${socraticHints.length})" ${hintLevel >= socraticHints.length ? 'disabled' : ''}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
           </button>
         ` : ''}
         ${hasNoteChip ? `
           <button type="button" class="ti-ide-icon-chip" ${noteBtnAttr} title="${escapeHtmlStr(noteBtnTitle)}" aria-label="${escapeHtmlStr(noteBtnTitle)}">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
           </button>
         ` : ''}
       </div>`
    : '';

  const editorFrameHTML = buildZenEditorFrameHTML({
    tag: 'section',
    frameClass: 'zen-editor-frame ti-ide-editor-frame',
    barClass: 'ti-ide-editor-bar',
    customFileHTML: `<span style="display:inline-flex;align-items:center;gap:8px;font-family:var(--font-m);font-size:0.80rem;font-weight:700;color:var(--ink);"><span class="srs-live-status-dot"></span>solution.py</span>`,
    toolsClass: 'ti-ide-editor-tools',
    toolsExtraHTML: cfg.toolsExtraHTML || '',
    kbdClass: 'ti-ide-kbd-hint hide-on-mobile',
    resetBtnClass: 'ti-ide-reset-icon',
    resetAttr: cfg.resetAttr || '',
    resetTitle: 'Сбросить код',
    resetAriaLabel: 'Сбросить код',
    resetLabel: '',
    editorId: cfg.editorId || 'py-skill-editor',
    codeDraft: cfg.codeDraft || '',
    minHeight: cfg.minHeight || 270,
    drawerHTML: cfg.drawerHTML || '',
    afterDrawerHTML: cfg.afterDrawerHTML || ''
  });

  const dockHTML = buildCanonicalIdeDockHTML({
    customDockHTML: cfg.customDockHTML,
    passedDockHTML: cfg.passedDockHTML,
    isPassed: cfg.isPassed,
    runAttr: cfg.runAttr,
    runStatus: cfg.runStatus,
    nextAttr: cfg.nextAttr,
    nextLabel: cfg.nextLabel,
    nextDisabled: cfg.nextDisabled,
    passedTopHTML: cfg.passedTopHTML
  });

  return `
    ${cfg.mobileSheetHTML || ''}
    <div class="ti-ide-split">
      <div class="ti-ide-col-left">
        <section class="ti-ide-spec-card">
          ${cfg.breadcrumbsHTML || ''}
          ${topRowHTML}
          <div class="ti-ide-head-row">
            <h2 class="ti-ide-spec-title">${escapeHtmlStr(cfg.title || 'Задача')}</h2>
            ${iconClusterHTML}
          </div>
          <div class="ti-ide-spec-desc">${cfg.descHTML || ''}</div>
          ${cfg.examplesHTML || ''}
          ${cfg.leftExtraHTML || ''}
          ${cfg.hintsHTML ? `<div class="ti-ide-socrat-wrap">${cfg.hintsHTML}</div>` : ''}
        </section>
      </div>
      <div class="ti-ide-col-right">
        ${editorFrameHTML}
        ${dockHTML}
      </div>
    </div>`;
}

function buildUnifiedZenIdeHTML(params){
  const tObj = params.task || {};
  const tid = tObj.id;
  const editorId = params.editorId || 'py-skill-editor';
  let codeDraft = String(params.codeDraft || '');
  if(codeDraft.includes('\uFFFD')){
    const sane = codeDraft.split('\n').filter(l => !l.includes('\uFFFD')).join('\n').trim();
    codeDraft = sane || String(tObj.initialCode || '');
  }
  const socraticHints = params.socraticHints || [];
  const hintLevel = params.hintLevel || 0;
  const runStatus = params.runStatus;
  const runOutput = params.runOutput || '';
  const isSolved = !!params.isSolved;
  const mobTab = params.mobTab === 'code' ? 'code' : 'spec';
  const context = params.context || 'sprint';
  const nextBtnLabel = (params.nextBtnLabel || 'Следующая задача').replace(/\s*[➔→]+$/u, '');
  const nextBtnAttr = params.nextBtnAttr || `data-py-next-task-btn="${tid}"`;
  const runBtnAttr = params.runBtnAttr || `data-py-run-task="${tid}"`;
  const resetBtnAttr = params.resetBtnAttr || `data-py-reset-task="${tid}"`;
  const hintBtnAttr = params.hintBtnAttr || `data-py-task-hint`;
  const mobTabAttr = params.mobTabAttr || `data-py-practice-tab`;
  const swiperHTML = params.swiperHTML || '';
  const backBtnHTML = params.backBtnHTML || '';
  const drawerTab = params.drawerTab || 'tests';
  const drawerCollapsed = (params.drawerCollapsed === undefined || params.drawerCollapsed === null)
    ? !runStatus
    : !!params.drawerCollapsed;
  const accSliceOpen = !!params.accSliceOpen;
  const accSocratesOpen = !!params.accSocratesOpen;

  const spec = buildTaskSpecDetails(tObj);

  let cleanDesc = String(tObj.desc || '');
  cleanDesc = cleanDesc.replace(/^<p>\s*<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i, '<p>');
  cleanDesc = cleanDesc.replace(/^<p>\s*Задание\s*[:.-]?\s*/i, '<p>');
  cleanDesc = cleanDesc.replace(/^<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i, '');
  cleanDesc = cleanDesc.replace(/^Задание\s*[:.-]?\s*/i, '').trim();
  if(/^<p>[\s\S]*<\/p>$/i.test(cleanDesc) && !/<\/p>[\s\S]*<p\b/i.test(cleanDesc) && !/<(?:ul|ol|pre|div|table)\b/i.test(cleanDesc)){
    cleanDesc = cleanDesc.replace(/^<p>/i, '').replace(/<\/p>$/i, '').trim();
  }
  cleanDesc = formatTaskRichHTML(cleanDesc);

  // Prevent duplicate contract box if cleanDesc already contains inline I/O flow
  const hasInlineIo = /io-flow-block|io-flow-row|dataflow-card/i.test(cleanDesc);
  const ioCardHtml = hasInlineIo ? '' : (spec.ioCard || '');

  // Clean tier label without noisy emoji prefix (e.g. "🥚 Уровень 1" -> "Уровень 1")
  const cleanTierLabel = String(tObj.tier || 'Уровень 1').replace(/^[^\p{L}\p{N}]+/u, '').trim() || 'Уровень 1';

  // Compact button label for next step (never overflows container; full title stays in tooltip)
  const shortNextLabel = (/^(?:Следующая задача|К следующему конспекту)/i.test(nextBtnLabel))
    ? 'Далее'
    : String(nextBtnLabel || '').replace(/\s*[➔→]+$/u, '');

  const shownHints = buildSocraticHintsListHTML(socraticHints, hintLevel, { mode: 'count' });

  const sigSourceLine = String(codeDraft || tObj.initialCode || '').split('\n').find(l => /^\s*(?:async\s+)?def\s+/.test(l)) || '';
  const stickySigLabel = sigSourceLine.trim().replace(/:$/, '') || String(tObj.title || 'Задача');
  const mobileStickyAnchorHTML = `
    <div class="zen-sticky-anchor" id="zen-sticky-anchor">
      <div class="zen-sticky-sig" title="${escapeHtmlStr(stickySigLabel)}">${escapeHtmlStr(stickySigLabel)}</div>
      <button type="button" class="zen-sticky-cond-btn" data-open-zen-problem-sheet>💡 Условие</button>
    </div>`;

  const taskNoteId = (params.context !== 'mock') ? getTaskCanonicalNoteId(tObj, params.ownerKid) : '';
  const taskNoteTitle = (taskNoteId && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[taskNoteId]) ? ALL_NOTES_COMBINED[taskNoteId].title : '';
  const failedAttempts = Number(params.failedAttempts) || 0;
  const lastSrsResult = params.lastSrsResult || null;

  const showTaskBreadcrumbs = (context !== 'mock' && !(context === 'sprint' && editorId === 'py-skill-editor'));
  let taskBreadcrumbsHTML = '';
  if(showTaskBreadcrumbs){
    const skId = String(tObj.skillId || '').trim();
    const sk = (skId && typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID) ? PY_SKILLS_BY_ID[skId] : null;
    let unit = null;
    if(skId && typeof ALL_UNITS_COMBINED !== 'undefined' && Array.isArray(ALL_UNITS_COMBINED)){
      unit = ALL_UNITS_COMBINED.find(u => u && Array.isArray(u.skills) && u.skills.some(s => s && s.id === skId)) || null;
      if(!unit && skId.includes('.')){
        const uid = skId.split('.').slice(0, 2).join('.');
        unit = ALL_UNITS_COMBINED.find(u => u && u.id === uid) || null;
      }
    }
    const tier = (skId && typeof getEffectiveSkillTier === 'function')
      ? (getEffectiveSkillTier(skId) || (unit && unit.tier) || 1)
      : ((unit && unit.tier) || 1);
    const shieldSvg = '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
    const echelonLabel = `Эшелон ${tier}`;
    const rawUnit = unit ? String(unit.title || '') : '';
    const cleanUnit = rawUnit
      .replace(/^Юнит\s+[\d.]+\s*[·•–—:-]\s*/i, '')
      .replace(/^Часть\s+[IVX]+\s*[—–-]\s*/i, '')
      .trim();
    const rawSkill = sk ? String(sk.title || '') : String(tObj.topic || '');
    const cleanSkill = rawSkill
      .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\s]+/u, '')
      .replace(/^\d+\.\d+(?:\.\d+)?\s*[·•–—:-]?\s*/, '')
      .replace(/^К-\d+\s*[·•–—:-]\s*/i, '')
      .trim();
    const shortSkill = (cleanSkill.split(/\s*[·•–—]\s*|:\s+/)[0] || cleanSkill).trim();
    const showUnit = Boolean(cleanUnit && cleanUnit !== cleanSkill && cleanUnit !== shortSkill);
    const taskUnitsHref = '#' + ((sk && sk.routePrefix) || (unit && unit.routePrefix) || '/path');
    if(showUnit || shortSkill){
      taskBreadcrumbsHTML = `
        <nav class="srs-note-breadcrumbs zen-task-breadcrumbs" aria-label="Путь задачи" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;font-family:var(--font-d, 'Onest', sans-serif);font-size:0.78rem;line-height:1.4;white-space:normal;overflow:visible;letter-spacing:-0.01em;margin:0 0 10px;padding:0;">
          <a href="${taskUnitsHref}" class="srs-breadcrumb-track" title="К юнитам" style="display:inline-flex;align-items:center;gap:6px;color:var(--ink, #f8fafc);font-weight:700;font-size:0.78rem;font-family:var(--font-d, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:nowrap;flex-shrink:0;">${shieldSvg}<span>${escapeHtmlStr(echelonLabel)}</span></a>
          ${showUnit ? `
            <span class="srs-breadcrumb-sep" style="color:rgba(255,255,255,0.22);font-size:0.72rem;margin:0 4px;user-select:none;font-family:var(--font-d, 'Onest', sans-serif);white-space:nowrap;flex-shrink:0;">/</span>
            <a href="${taskUnitsHref}" class="srs-breadcrumb-topic" style="color:var(--ink, #f8fafc);font-weight:700;font-size:0.78rem;font-family:var(--font-d, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:normal;overflow-wrap:anywhere;max-width:100%;min-width:0;" title="К юнитам: ${escapeHtmlStr(cleanUnit)}">${escapeHtmlStr(cleanUnit)}</a>
          ` : ''}
          ${shortSkill ? `
            <span class="srs-breadcrumb-sep" style="color:rgba(255,255,255,0.22);font-size:0.72rem;margin:0 4px;user-select:none;font-family:var(--font-d, 'Onest', sans-serif);white-space:nowrap;flex-shrink:0;">/</span>
            <span class="srs-breadcrumb-skill" style="color:var(--emerald, #10b981);font-weight:700;font-size:0.78rem;font-family:var(--font-d, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:normal;overflow:visible;line-height:1.35;" title="${escapeHtmlStr(cleanSkill)}">${escapeHtmlStr(shortSkill)}</span>
          ` : ''}
        </nav>`;
    }
  }

  const conditionHTML = `
    <div class="lesson-theory zen-task-desc">
      <h3 class="zen-task-title">${escapeHtmlStr(tObj.title || 'Задание')}</h3>
      ${cleanDesc ? `<div>${cleanDesc}</div>` : ''}
    </div>
    ${ioCardHtml || buildCanonicalExamplesHTML(tObj, cleanDesc)}
  `;

  let sliceAccordionHTML = '';
  if(spec.sliceVisual){
    sliceAccordionHTML = `
      <div class="zen-accordion ${accSliceOpen ? 'is-open' : ''}" data-zen-accordion="slice">
        <div class="zen-accordion-header" data-zen-toggle-acc="slice">
          <span>📐 Анатомия среза <span style="font-family:var(--font-m, monospace);opacity:0.65;font-weight:500;">[start:stop:step]</span></span>
          <span class="acc-meta-right"><span class="acc-icon">${accSliceOpen ? '▲' : '▾'}</span></span>
        </div>
        <div class="zen-accordion-content" style="${accSliceOpen ? 'display:block;' : 'display:none;'}">
          ${spec.sliceVisual}
        </div>
      </div>
    `;
  }

  const miniDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus: runStatus,
    runOutput: runOutput,
    drawerTab: drawerTab,
    drawerCollapsed: drawerCollapsed,
    tabAttr: 'data-zen-drawer-tab',
    toggleAttr: 'data-zen-toggle-drawer',
    dataAttr: `data-zen-drawer="${editorId}"`
  });

  const _surrenderedMap = (typeof window !== 'undefined' && window.__zenSurrenderedTasks && typeof window.__zenSurrenderedTasks === 'object') ? window.__zenSurrenderedTasks : {};
  const isZenSurrendered = (params.context !== 'mock' && !!_surrenderedMap[String(tObj.id)]);
  const surrenderBtnHTML = (params.context !== 'mock' && runStatus === 'fail' && failedAttempts >= 2 && !isZenSurrendered)
    ? `<button type="button" class="btn btn-zen-surrender" data-zen-surrender-task="${tObj.id}" data-zen-surrender-skill="${escapeHtmlStr(tObj.skillId || '')}" data-zen-surrender-fails="${failedAttempts}">Сдаюсь</button>`
    : '';
  const twoFailBannerHTML = (params.context !== 'mock' && runStatus === 'fail' && failedAttempts >= 2 && !isZenSurrendered)
    ? `
      <div class="ide-note-ref-banner ide-note-ref-banner--minimal" role="region" aria-label="Показать эталонное решение">
        <div class="ide-note-ref-actions">
          ${surrenderBtnHTML}
        </div>
      </div>
    `
    : '';

  const explanationText = (tObj && typeof tObj.explanation === 'string') ? tObj.explanation.trim() : '';
  const rawSolution = (tObj && typeof tObj.solution === 'string') ? tObj.solution.replace(/\r\n/g, '\n').trim() : '';
  let cleanSolution = rawSolution;
  if(cleanSolution){
    const solLines = cleanSolution.split('\n');
    const firstSolLine = solLines[0].trim();
    const titleNorm = String(tObj.title || '').trim().toLowerCase();
    if(solLines.length > 1 && firstSolLine.startsWith('#') && titleNorm && firstSolLine.replace(/^#+\s*/, '').trim().toLowerCase() === titleNorm){
      cleanSolution = solLines.slice(1).join('\n').trim();
    }
  }
  const highlightedSolution = cleanSolution
    ? (typeof highlightPythonTokens === 'function' ? highlightPythonTokens(escapeHtmlStr(cleanSolution)) : escapeHtmlStr(cleanSolution))
    : '';
  const _solNextMatch = (params.context === 'sprint') ? String(nextBtnAttr || '').match(/data-py-next-task-btn="([^"]+)"/) : null;
  const _solNextHintAttr = _solNextMatch ? `data-rate-next-tid="${escapeHtmlStr(_solNextMatch[1])}"` : '';
  const _solNextLabel = (params.nextBtnLabel && String(params.nextBtnLabel).trim()) ? String(params.nextBtnLabel).trim() : 'Следующая задача';
  const _solFooterHTML = (isZenSurrendered && runStatus !== 'pass')
    ? `
        <div class="zen-solution-actions">
          <button type="button" class="btn btn-zen-sol-again" data-rate-task-srs="${tObj.id}:again" data-rate-ctx="${escapeHtmlStr(params.context || 'sprint')}" ${_solNextHintAttr}>Не знаю</button>
          <button type="button" class="btn btn-zen-sol-next" ${nextBtnAttr}>${escapeHtmlStr(_solNextLabel)}</button>
        </div>
      `
    : '';
  const solutionCardHTML = (params.context !== 'mock' && (runStatus === 'pass' || isZenSurrendered) && (cleanSolution || explanationText))
    ? `
      <div class="snippet-wrap zen-solution-card" role="region" aria-label="Эталонное решение">
        <div class="code-run-bar zen-solution-bar">
          <span class="zen-solution-title"><span>Эталон решения</span></span>
          ${cleanSolution ? `<button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать эталон">Копировать</button>` : ''}
        </div>
        ${cleanSolution ? `<pre class="zen-solution-pre" data-code-decorated="1"><code>${highlightedSolution}</code></pre>` : ''}
        ${explanationText ? `<div class="zen-solution-explain">${formatTaskRichHTML(explanationText)}</div>` : ''}
        ${_solFooterHTML}
      </div>
    `
    : '';

  const isLightMode = (typeof isLightThemeActive === 'function') && isLightThemeActive();
  const ratePromptText = (context === 'practice_review')
    ? 'Оцени задачу – и сразу к следующей'
    : 'Оцени задачу, чтобы перейти дальше';
  const nextHintMatch = (context === 'sprint')
    ? String(nextBtnAttr || '').match(/data-py-next-task-btn="([^"]+)"/)
    : null;
  const nextHintAttr = (nextHintMatch && nextHintMatch[1])
    ? `data-rate-next-tid="${escapeHtmlStr(nextHintMatch[1])}"`
    : '';

  const taskPassedDockHTML = (params.context !== 'mock' && runStatus === 'pass')
    ? `
      <div class="zen-rate-dock finish-rating-panel" role="group" aria-label="Оценка сложности задачи">
        <div class="zen-rate-meta">
          <span>${ratePromptText}</span>
          <button type="button" class="zen-rate-retry-btn" ${runBtnAttr}>Проверить снова</button>
        </div>
        <div class="fc-rate-row note-rate-row rating-buttons-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;">
          <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again" data-rate-task-srs="${tid}:again" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr} style="min-height:44px;border-radius:12px;padding:6px 10px;border:1px solid #d9435e;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .18s ease;">
            <span class="srs-btn-title rate-label" style="font-size:0.88rem;font-weight:700;line-height:1;">Сложно</span>
          </button>
          <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good" data-rate-task-srs="${tid}:good" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr} style="min-height:44px;border-radius:12px;padding:6px 10px;border:1px solid #2ea77d;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .18s ease;">
            <span class="srs-btn-title rate-label" style="font-size:0.88rem;font-weight:700;line-height:1;">Нормально</span>
          </button>
          <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy" data-rate-task-srs="${tid}:easy" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr} style="min-height:44px;border-radius:12px;padding:6px 10px;border:1px solid ${isLightMode ? '#7c3aed' : '#1fa3c7'};display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .18s ease;">
            <span class="srs-btn-title rate-label" style="font-size:0.88rem;font-weight:700;line-height:1;">Легко</span>
          </button>
        </div>
      </div>
    `
    : '';

  const triumphBannerHTML = (params.context === 'mock')
    ? `
      <div class="triumph-celebration-banner ${runStatus === 'pass' ? 'is-active' : ''}">
        <div>
          <div class="triumph-text-title">🏆 Задача решена чисто!</div>
          <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px;">Задание решено и добавлено в прогресс эшелона</div>
        </div>
        <button type="button" class="btn-triumph-next" ${nextBtnAttr} title="${escapeHtmlStr(nextBtnLabel)}">${escapeHtmlStr(shortNextLabel)}</button>
      </div>
    `
    : '';

  const mobileProblemSheetHTML = `
    <div class="zen-problem-sheet-backdrop" id="zen-problem-sheet" data-close-zen-problem-sheet role="dialog" aria-modal="true" aria-label="Условие задачи">
      <div class="zen-problem-sheet" onclick="event.stopPropagation();">
        <div class="zen-problem-sheet-head">
          <span>📋 Условие задачи</span>
          <button type="button" class="btn btn-ghost zen-problem-sheet-close" data-close-zen-problem-sheet aria-label="Закрыть">✕ Закрыть</button>
        </div>
        <div class="zen-problem-sheet-body">${conditionHTML}${sliceAccordionHTML}</div>
      </div>
    </div>`;

  const noteBtnAttr = taskNoteId
    ? `data-open-ide-note-modal="${escapeHtmlStr(taskNoteId)}" data-note-task-id="${tObj.id}"`
    : (params.ownerKid ? `data-zen-open-cheatsheet="${escapeHtmlStr(params.ownerKid)}"` : '');
  const noteBtnTitle = taskNoteId
    ? 'Открыть конспект темы без потери кода'
    : 'Открыть конспект текущей темы в шпаргалке';

  const isPracticeReviewCtx = (context === 'practice_review');

  return buildCanonicalIdeSplitHTML({
    mobileSheetHTML: mobileProblemSheetHTML,
    breadcrumbsHTML: taskBreadcrumbsHTML,
    stageBadgeHTML: isPracticeReviewCtx ? '' : `${backBtnHTML}<span style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);">${escapeHtmlStr(cleanTierLabel)}</span>`,
    isSolved: isPracticeReviewCtx ? false : isSolved,
    topRightExtraHTML: swiperHTML,
    title: tObj.title || 'Задание',
    socraticHints: socraticHints,
    hintLevel: hintLevel,
    hintAttr: hintBtnAttr,
    noteBtnAttr: noteBtnAttr,
    noteBtnTitle: noteBtnTitle,
    descHTML: cleanDesc,
    examplesHTML: ioCardHtml || buildCanonicalExamplesHTML(tObj, cleanDesc),
    leftExtraHTML: sliceAccordionHTML,
    hintsHTML: shownHints,
    editorId: editorId,
    codeDraft: codeDraft,
    minHeight: 270,
    resetAttr: resetBtnAttr,
    drawerHTML: miniDrawerHTML,
    afterDrawerHTML: `${twoFailBannerHTML}${solutionCardHTML}`,
    isPassed: (runStatus === 'pass'),
    passedDockHTML: taskPassedDockHTML,
    passedTopHTML: triumphBannerHTML,
    runAttr: runBtnAttr,
    runStatus: runStatus,
    nextAttr: nextBtnAttr,
    nextLabel: shortNextLabel
  });
}

function getNoteCompletionCta(activeK, sk){
  const plan = (typeof getSkillBeadsPlan === 'function') ? getSkillBeadsPlan(sk) : [];
  const cluster = plan.find(c => c.kId === activeK);
  const noteDecks = cluster ? cluster.deckIds : ((typeof getMatchingDecksForNote === 'function') ? getMatchingDecksForNote(activeK, sk) : []);
  if(noteDecks.length > 0){
    return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Закрепить в карточках' };
  }
  const noteTasks = cluster ? cluster.taskIds : ((typeof getMatchingTasksForNote === 'function') ? getMatchingTasksForNote(activeK, sk) : []);
  if(noteTasks.length > 0){
    return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Перейти к практике' };
  }
  const kList = (sk && sk.kIds) || [];
  const curKidx = kList.indexOf(activeK);
  if(curKidx >= 0 && curKidx + 1 < kList.length){
    return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'К следующему конспекту' };
  }
  return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Рубежный зачёт' };
}

function viewPythonSkill(sid){

  /* Invariant: .step-footer-stepper .step-micro-dot data-py-jump-step via buildUnifiedMicroStepperHTML */

  const sk = ensurePySkillState(sid);

  const tr = getTrackForSkill(sk.id);

  const mp = getSkillMP(sk.id);

  const effTier = getEffectiveSkillTier(sk.id);

  const echMeta = getEchelonMeta(effTier);

  const solvedMap = getIdeSolvedMap();

  const celebrationBanner = buildSprintFinishCelebrationHTML(pySkillViewState.sprintCelebration);

  const activeK = pySkillViewState.kId || (sk.kIds && sk.kIds[0]);

  const noteObj = ALL_NOTES_COMBINED[activeK] || {id: activeK, title: activeK, steps: [{title: activeK, html: '<p>Конспект загружается.</p>'}]};

  const steps = noteObj.steps || [];

  const stepIdx = Math.min(pySkillViewState.stepIdx, Math.max(0, steps.length - 1));

  const curStep = steps[stepIdx] || {title: noteObj.title, html: ''};

  const cleanStepTitle = (curStep.title || ('Шаг ' + (stepIdx + 1))).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

  const pureStepTitle = cleanStepTitle.replace(/^\d+[\.\)\s\-·•]+\s*/, '').trim();

  const chunks = (typeof getStepChunks === 'function')
    ? getStepChunks(curStep, pureStepTitle)
    : (typeof splitStepHtmlIntoChunks === 'function' ? splitStepHtmlIntoChunks(curStep.html, pureStepTitle) : [curStep.html || '']);

  const totalChunks = chunks.length;

  const curChunkIdx = Math.min(pySkillViewState.chunkIdx || 0, Math.max(0, totalChunks - 1));

  const curEchTier = effTier || 1;

  const echProg = (typeof getEchelonProgress === 'function') ? getEchelonProgress(curEchTier) : { pct: 35 };

  const echPct = echProg.pct || 0;

  const dayXpVal = (typeof todayXp === 'function') ? todayXp() : 0;

  const displayEchPct = echPct > 0 ? echPct : 35;

  const readinessStatusText = `${displayEchPct}% готовности ${echMeta.targetLabel || 'к скринингу'}`;

  const xpValBadge = dayXpVal > 0 ? `${dayXpVal} XP` : `<span class="sprint-xp-full">Старт дня · </span>0 XP`;

  const skFresh = (typeof getSkillFreshnessStatus === 'function') ? getSkillFreshnessStatus(sk.id) : null;
  const freshPillHTML = skFresh
    ? `<span class="skill-freshness-pill ${skFresh.status === 'fresh' ? 'is-fresh' : 'is-warm'}" title="Теория ${skFresh.theoryScore}% · Практика ${skFresh.practiceScore}%">Теория ${skFresh.theoryScore}% · Практика ${skFresh.practiceScore}% · ${escapeHtmlStr(skFresh.label)}</span>`
    : '';

  const focusTopbarHTML = `

    <div class="echelon-topbar-clean sprint-focus-topbar sprint-topbar" style="padding: 12px 20px;">

      <a href="#/path" class="sprint-close-btn sprint-close-btn-responsive" title="Закрыть (На Путь)" aria-label="Закрыть (На Путь)">✕</a>

      <div class="echelon-clean-wrap">

        <div class="echelon-clean-meta" style="font-size: 0.78rem; justify-content: flex-start; gap: 6px; align-items: center;">

          <span class="echelon-clean-title-group" style="display:inline-flex;align-items:center;gap:6px;">

            <span class="echelon-bordeaux-title">Эшелон ${curEchTier}</span>

            <span style="color:var(--ink-muted);font-weight:400;opacity:0.6;">·</span>

            <span class="echelon-readiness-emerald">${readinessStatusText}</span>

          </span>

          ${freshPillHTML}

          <span class="sr-only">Шаг ${stepIdx+1}/${steps.length}</span>

        </div>

        <div class="echelon-clean-track" style="height: 6px; margin-top: 3px;">

          <div class="echelon-clean-fill" style="width: ${displayEchPct}%;"></div>

        </div>

      </div>

      <div class="echelon-topbar-actions" style="display:flex;gap:8px;align-items:center;margin-left:14px;flex:none;">

        <div class="sprint-xp-pill" style="display:inline-flex;align-items:center;gap:4px;padding:5px 11px;border-radius:999px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.35);color:#fbbf24;font-size:0.75rem;font-weight:700;white-space:nowrap;letter-spacing:0.01em;" title="Заработано за сутки: ${dayXpVal} XP">⚡ ${xpValBadge}<span class="sprint-xp-subtext"> за сутки</span></div>

        <a href="#/docs" class="topbar-help-btn" style="padding:6px 12px;border-radius:10px;" title="Справочник синтаксиса и методов Python"><span class="topbar-help-icon">📖</span><span class="topbar-help-text">&nbsp;Справка</span></a>

        <button type="button" class="topbar-help-btn" data-toggle-audio data-audio-toggle style="padding:6px 12px;border-radius:10px;cursor:pointer;" title="Слушать аудио / Аудио-компаньон"><span class="topbar-audio-icon">🎧</span><span class="topbar-audio-text">&nbsp;Озвучить</span></button>

        <button type="button" class="topbar-help-btn topbar-bug-action" data-open-bug-modal style="padding:6px 12px;border-radius:10px;cursor:pointer;" title="Сообщить об ошибке или опечатке (🐞)" aria-label="Сообщить об ошибке"><span class="topbar-bug-icon">🐞</span><span class="topbar-bug-text">&nbsp;Баг</span></button>

      </div>

    </div>

    <div id="theory-audio-bar" class="theory-audio-bar" style="display:${state.audioBarOpen ? 'flex' : 'none'};">

      <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>

      <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>

      <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>

      <span class="audio-status-text">Аудио-компаньон</span>

      <button type="button" class="theory-audio-btn" data-audio-close style="margin-left:auto;" title="Скрыть аудио-бар">✕</button>

    </div>`;

  // Расчёт непрерывной нити точек (Continuous Atomic Dots) строго для текущего навыка

  const curUnit = (typeof ALL_UNITS_COMBINED !== 'undefined') ? (ALL_UNITS_COMBINED.find(u => u.id === sk.unitId) || { skills: [sk], title: sk.title || '' }) : { skills: [sk], title: sk.title || '' };

  const rawUnitTitle = curUnit.title || sk.title || '';

  const cleanUnitTitleVal = cleanUnitTitle(curUnit.id, rawUnitTitle);

  const kIds = sk.kIds || [];

  const fIds = (typeof getCleanSkillFids === 'function') ? getCleanSkillFids(sk) : (sk.fIds || []);

  const activeF = (pySkillViewState.fId && fIds.includes(pySkillViewState.fId)) ? pySkillViewState.fId : (fIds && fIds[0]);

  // 3. Задачи практики кода текущего навыка

  const tIds = (typeof getCleanSkillTids === 'function')
    ? getCleanSkillTids(sk)
    : ((typeof skillHasIdeTasks === 'function' ? skillHasIdeTasks(sk) : true)
      ? ((sk.taskIds && sk.taskIds.length) ? sk.taskIds : [])
      : []);

  if(pySkillViewState.tab === 'code' && tIds.length === 0){
    pySkillViewState.tab = 'theory';
  }

  const activeTid = tIds.length ? (tIds.some(t => String(t) === String(pySkillViewState.taskId)) ? pySkillViewState.taskId : tIds[0]) : null;

  // Сквозная последовательность микро-шагов:

  // Порядок: Тема 1 (конспект темы 1, карточки темы 1, задачи темы 1),

  //          Тема 2 (конспект темы 2, карточки темы 2, задачи темы 2) и т.д.

  // Все обычные бусины одинаковые, без полос разделения, в конце — янтарная бусина рубежного зачёта (.milestone)

  const beadsPlan = (typeof getSkillBeadsPlan === 'function') ? getSkillBeadsPlan(sk) : kIds.map((kId, idx) => ({
    kId,
    idx,
    deckIds: (typeof getMatchingDecksForNote === 'function') ? getMatchingDecksForNote(kId, sk) : [],
    taskIds: (typeof getMatchingTasksForNote === 'function') ? getMatchingTasksForNote(kId, sk) : []
  }));

  const necklaceMeta = [];
  let activeBeadIdx = 0;

  beadsPlan.forEach(cluster => {
    const kId = cluster.kId;

    // 1. Конспект темы
    const clusterNote = ALL_NOTES_COMBINED[kId] || { title: kId };
    const isWholeNoteDone = state.readNotes.includes(kId);
    const isNoteActive = (pySkillViewState.tab === 'theory' && kId === activeK);
    const cleanClusterNoteTitle = String(clusterNote.title || kId)
      .replace(/^К-\d+\s*[:·•\-]\s*/i, '')
      .replace(/`/g, '')
      .trim() || kId;
    if(isNoteActive) activeBeadIdx = necklaceMeta.length;
    necklaceMeta.push({
      isActive: isNoteActive,
      isDone: isWholeNoteDone,
      title: `Конспект: ${cleanClusterNoteTitle}`,
      attrs: `data-py-select-k="${kId}" data-py-skill-id="${sk.id}"`
    });

    // 2. Карточки темы
    (cluster.deckIds || []).forEach(fid => {
      const d = ALL_DECKS_COMBINED[fid] || {};
      const isCardDone = (typeof isDeckCompleted === 'function') ? isDeckCompleted(fid) : state.reviewedDecks.includes(fid);
      const isCardActive = (pySkillViewState.tab === 'cards' && activeF === fid);
      const cleanDeckTitle = (d.title || fid).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').replace(/`/g, '').trim();
      if(isCardActive) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isCardActive,
        isDone: isCardDone,
        extraCls: 'dot-card',
        title: `Карточки: ${cleanDeckTitle}`,
        attrs: `data-py-select-f="${fid}"`
      });
    });

    // 3. Задачи темы
    (cluster.taskIds || []).forEach((tid, localIdx) => {
      const t = IDE_TASKS_BY_ID[tid] || {};
      const isTaskDone = (solvedMap[tid] === 'solved' || solvedMap[String(tid)] === 'solved');
      const isTaskActive = (pySkillViewState.tab === 'code' && String(activeTid) === String(tid));
      const cleanTaskTitle = String(t.title || ('Задание ' + (localIdx + 1))).replace(/`/g, '').trim();
      if(isTaskActive) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isTaskActive,
        isDone: isTaskDone,
        title: `Практика: ${cleanTaskTitle}`,
        attrs: `data-py-select-task="${tid}"`
      });
    });
  });

  // 4. Рубежный зачёт юнита вынесен отдельной бусиной-ромбом в силлабус пути,
  // поэтому в ожерелье подтемы его не примешиваем (показываем только если открыт сам экран зачёта)
  if(pySkillViewState.tab === 'exam'){
    const examDone = (state.passedUnitTests || []).includes(sk.unitId);
    activeBeadIdx = necklaceMeta.length;
    necklaceMeta.push({
      isActive: true,
      isDone: examDone,
      extraCls: 'milestone',
      title: `Рубежный зачёт: ${cleanUnitTitleVal}`,
      attrs: `data-py-select-exam="${sk.unitId}"`
    });
  }

  // Ожерелье бусин: все бусины подтемы видны без скрытия в скользящее окно
  const pyBeadsMaxWindow = (typeof getRouteBeadsMaxWindow === 'function') ? getRouteBeadsMaxWindow() : 0;
  const dotsNecklaceHTML = (typeof buildMockBeadsBarHTML === 'function')
    ? buildMockBeadsBarHTML(necklaceMeta, activeBeadIdx, pyBeadsMaxWindow, 'radar-dots-necklace')
    : '';

  let activeItemTitle = '';

  if(pySkillViewState.tab === 'theory'){

    const rawNoteTitle = (noteObj && noteObj.title) || activeK || '';

    activeItemTitle = rawNoteTitle.replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

  } else if(pySkillViewState.tab === 'cards'){

    const curDeck = ALL_DECKS_COMBINED[activeF] || {};

    const rawDeckTitle = curDeck.title || activeF || '';

    activeItemTitle = rawDeckTitle.replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim();

  } else if(pySkillViewState.tab === 'code'){

    const curTask = IDE_TASKS_BY_ID[activeTid] || {};

    activeItemTitle = curTask.title || ('Задание ' + (tIds.indexOf(activeTid) + 1));

  } else if(pySkillViewState.tab === 'exam'){

    activeItemTitle = 'Рубежный зачёт: ' + cleanUnitTitleVal;

  }

  // Спектральный градиент полосы прогресса урока (свечение через чистый filter: blur без одноцветного box-shadow)
  const lessonBarBg = (typeof isLightThemeActive === 'function' && isLightThemeActive()) ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)' : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';

  // Деликатный заголовок: верхний статус «Урок курса» + 30px кнопка + шкала эшелона
  const srsHeaderHTML = `
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;height:30px;min-height:30px;gap:12px;margin-bottom:20px;padding:0 2px;background:transparent !important;border:none !important;box-shadow:none !important;box-sizing:border-box;">
      <div class="srs-header-left-spacer" style="width:28px;height:28px;display:none;flex-shrink:0;"></div>

      <div class="srs-header-title-wrap" style="min-width:0;flex:1;display:flex;align-items:center;gap:10px;height:30px;justify-content:flex-start;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:8px;font-size:0.76rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.04em;text-transform:uppercase;box-sizing:border-box;">
          <span class="srs-live-status-dot"></span>
          <span class="srs-header-mode-label">Урок курса</span>
        </span>
      </div>

      <div class="srs-header-right-cluster" style="display:flex;align-items:center;gap:6px;height:30px;flex-shrink:0;">
        <a href="#/path" class="srs-header-close-btn" style="width:30px;height:30px;min-width:30px;min-height:30px;padding:0;border-radius:50%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-top:1px solid rgba(255,255,255,0.20);color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;font-size:0.78rem;text-decoration:none;box-sizing:border-box;transition:all .15s ease;" title="Закрыть (На Путь)" aria-label="Закрыть (На Путь)">✕</a>
      </div>

      <!-- Полоса прогресса эшелона: спектральный луч + диффузное свечение в цвет каждого участка -->
      <div class="srs-header-progress-track" style="container-type:inline-size;position:absolute;bottom:-12px;left:0;right:0;height:4px;background:rgba(255,255,255,0.06);border:none;border-radius:99px;overflow:visible;margin:0;padding:0;z-index:2;" title="Прогресс эшелона: ${displayEchPct}%">
        <!-- Диффузный слой спектрального свечения (blur без одноцветного box-shadow) -->
        <div class="srs-header-progress-glow" style="position:absolute;top:-1px;left:0;height:calc(100% + 2px);width:${displayEchPct}%;background:${lessonBarBg};background-size:100cqw 100%;background-position:left top;border-radius:99px;pointer-events:none;"></div>
        <!-- Основное тело полосы прогресса -->
        <div class="srs-header-progress-fill-echelon" style="position:relative;width:${displayEchPct}%;height:100%;border-radius:99px;background:${lessonBarBg};background-size:100cqw 100%;background-position:left top;transition:width 0.4s ease;"></div>
      </div>
    </header>
  `;

  // Ожерелье бусин (сверху по центру) и хлебные крошки (под бусинами, 1:1 стиль .srs-notes-container)
  const lessonShieldSvg = '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const lessonEchelonLabel = `Эшелон ${curEchTier || 1}`;
  const rawSkillTitle = String(sk.title || sk.name || '').replace(/^[\d.]+\s*[:·•\-]?\s*/, '').trim();
  const mSkillParen = rawSkillTitle.match(/^(.*?)\s*\((.*?)\)$/);
  const cleanSkillTitleVal = (mSkillParen && mSkillParen[1].trim()) ? mSkillParen[1].trim() : rawSkillTitle;
  const breadcrumbParentTitle = (pySkillViewState.tab === 'exam') ? cleanUnitTitleVal : (cleanSkillTitleVal || cleanUnitTitleVal);
  const cleanItemBreadcrumb = (activeItemTitle.split(/\s*[·•–—]\s*|:\s+/)[0] || activeItemTitle).trim();
  const showUnitInBreadcrumb = Boolean(breadcrumbParentTitle && breadcrumbParentTitle !== activeItemTitle && breadcrumbParentTitle !== cleanItemBreadcrumb);
  const eyebrowDotsHTML = `
    <div class="topic-eyebrow-track" style="max-width:100%;margin:14px 0 8px;padding:0;">
      <div style="display:flex;flex-direction:column;gap:16px;width:100%;">
        <div style="display:flex;justify-content:center;width:100%;">
          ${dotsNecklaceHTML}
        </div>
        <nav class="srs-note-breadcrumbs" aria-label="Путь урока" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;flex:1 1 auto;font-family:var(--font-d, 'Onest', sans-serif);font-size:0.78rem;line-height:1.4;white-space:normal;overflow:visible;letter-spacing:-0.01em;margin:0;padding:0;">
          <a href="#/path" class="srs-breadcrumb-track" title="На Путь обучения" style="display:inline-flex;align-items:center;gap:6px;color:var(--ink, #f8fafc);font-weight:700;font-size:0.78rem;font-family:var(--font-d, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:nowrap;flex-shrink:0;">${lessonShieldSvg}<span>${escapeHtmlStr(lessonEchelonLabel)}</span></a>
          <span class="srs-breadcrumb-sep" style="color:rgba(255,255,255,0.22);font-size:0.72rem;margin:0 4px;user-select:none;font-family:var(--font-d, 'Onest', sans-serif);white-space:nowrap;flex-shrink:0;">/</span>
          ${showUnitInBreadcrumb ? `
            <a href="#/path" class="srs-breadcrumb-topic" style="color:var(--ink, #f8fafc);font-weight:700;font-size:0.78rem;font-family:var(--font-d, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:normal;overflow-wrap:anywhere;max-width:100%;min-width:0;" title="На Путь обучения: ${escapeHtmlStr(breadcrumbParentTitle)}">${escapeHtmlStr(breadcrumbParentTitle)}</a>
            <span class="srs-breadcrumb-sep" style="color:rgba(255,255,255,0.22);font-size:0.72rem;margin:0 4px;user-select:none;font-family:var(--font-d, 'Onest', sans-serif);white-space:nowrap;flex-shrink:0;">/</span>
          ` : ''}
          <span class="srs-breadcrumb-skill" style="color:var(--emerald, #10b981);font-weight:700;font-size:0.78rem;font-family:var(--font-d, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:normal;overflow:visible;line-height:1.35;" title="${escapeHtmlStr(activeItemTitle)}">${escapeHtmlStr(cleanItemBreadcrumb)}</span>
        </nav>
      </div>
    </div>`;

  let bodyHTML = '';
  let theoryFixedDockHTML = '';

  if(pySkillViewState.tab === 'theory'){
    const isRead = state.readNotes.includes(activeK);

    const feedHTML = `<div class="scroll-feed lesson-theory" id="py-theory-text">` + chunks.slice(0, curChunkIdx + 1).map((ch, ci) =>
      `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'}" data-chunk-idx="${ci}">${ch}</div>`
    ).join('') + `</div>`;

    const hasMoreChunks = (curChunkIdx + 1 < totalChunks);

    let finishBtnAttr = '';
    let finishBtnText = 'Дальше';
    if(hasMoreChunks){
      finishBtnAttr = 'data-chunk-more="py"';
      finishBtnText = 'Дальше';
    } else if(stepIdx + 1 < steps.length){
      finishBtnAttr = `data-py-next-step="${stepIdx+1}"`;
      finishBtnText = 'Следующий шаг';
    } else {
      const cta = (typeof getNoteCompletionCta === 'function')
        ? getNoteCompletionCta(activeK, sk)
        : { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Закрепить в карточках' };
      finishBtnAttr = `${cta.attrName}="${cta.attrVal}"`;
      finishBtnText = cta.text;
    }

    const theoryBeadsRowHTML = (typeof buildNoteParagraphBeadsRowHTML === 'function')
      ? buildNoteParagraphBeadsRowHTML({
          id: 'py-quanta-beads',
          items: steps,
          currentIdx: stepIdx,
          jumpAttr: 'data-py-jump-step',
          isDoneAt: i => Boolean(isRead || (typeof state !== 'undefined' && state.completedNoteSteps && state.completedNoteSteps[`${activeK}:${i}`]))
        })
      : '';

    const primaryActionHTML = `
      <div class="srs-dock-action-wrapper" style="display:flex;flex-direction:column;align-items:center;width:100%;max-width:480px;margin:0 auto;">
        ${theoryBeadsRowHTML}
        <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single" style="height:48px;border-radius:10px;font-size:0.96rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;letter-spacing:0.01em;" ${finishBtnAttr}>
          <span>${finishBtnText}</span>
        </button>
      </div>`;

    const cleanNoteTitle = (noteObj && noteObj.title ? noteObj.title : activeK).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

    bodyHTML = `
      <!-- Уровень 3: Лаконичный конспект без внутренней плашки (Book Mode) -->
      <main class="srs-card-stage srs-stage-seamless" style="margin-top:0;perspective:none;margin-bottom:0;width:100%;max-width:760px;margin-left:auto;margin-right:auto;">
        <div class="srs-note-content-area srs-note-card-clean" style="width:100%;background:transparent;border:none;box-shadow:none;padding:0;">
          <h2 style="font-size:1.42rem;font-weight:800;color:var(--ink);letter-spacing:-0.02em;margin:0 0 16px;line-height:1.35;text-align:left;">
            <span style="color:var(--ink);font-weight:800;letter-spacing:-0.02em;">${typeof formatRichInlineText === 'function' ? formatRichInlineText(pureStepTitle || cleanStepTitle || cleanNoteTitle) : escapeHtmlStr(pureStepTitle || cleanStepTitle || cleanNoteTitle)}</span>
          </h2>

          ${feedHTML}
        </div>
      </main>`;
    theoryFixedDockHTML = `
      <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
        ${primaryActionHTML}
      </footer>`;
  } else if(pySkillViewState.tab === 'cards'){
    const deckObj = ALL_DECKS_COMBINED[activeF] || {id: activeF, title: activeF, cards: []};
    const cards = deckObj.cards || [];

    // Инициализация внутрисессионной очереди повторения
    if(pySkillViewState.sessionFid !== activeF || !Array.isArray(pySkillViewState.sessionQueue) || pySkillViewState.sessionQueueOriginalLen !== cards.length){
      const saved = (state.readingPositions && state.readingPositions[sk.id]) || {};
      const savedDeckInfo = (saved.deckPositions && saved.deckPositions[activeF]) || {};
      const savedCardPos = (typeof savedDeckInfo.sessionPos === 'number')
        ? savedDeckInfo.sessionPos
        : ((saved.fId === activeF && typeof saved.sessionPos === 'number')
          ? saved.sessionPos
          : ((saved.fId === activeF && typeof saved.cardIdx === 'number')
            ? saved.cardIdx
            : ((pySkillViewState.sessionFid === activeF && typeof pySkillViewState.sessionPos === 'number') ? pySkillViewState.sessionPos : 0)));

      const isDone = (typeof savedDeckInfo.sessionDone === 'boolean')
        ? savedDeckInfo.sessionDone
        : (saved.fId === activeF && !!saved.sessionDone);

      pySkillViewState.sessionFid = activeF;
      pySkillViewState.sessionQueue = cards.map((_, i) => i);
      pySkillViewState.sessionQueueOriginalLen = cards.length;
      pySkillViewState.sessionRescuedMap = {};
      pySkillViewState.sessionPos = isDone ? cards.length : Math.max(0, Math.min(savedCardPos, Math.max(0, cards.length - 1)));
      pySkillViewState.cardIdx = pySkillViewState.sessionPos;
      pySkillViewState.sessionRepeats = (typeof savedDeckInfo.sessionRepeats === 'number')
        ? savedDeckInfo.sessionRepeats
        : ((saved.fId === activeF && saved.sessionRepeats) ? saved.sessionRepeats : (pySkillViewState.sessionRepeats || 0));
      pySkillViewState.sessionLearned = (typeof savedDeckInfo.sessionLearned === 'number')
        ? savedDeckInfo.sessionLearned
        : ((saved.fId === activeF && saved.sessionLearned) ? saved.sessionLearned : (pySkillViewState.sessionLearned || 0));
      pySkillViewState.sessionDone = !!isDone;
      pySkillViewState.cardFlipped = false;
    }

    if(pySkillViewState.sessionDone || cards.length === 0){
      const ownerKid = (typeof findOwnerNoteForDeck === 'function')
        ? (findOwnerNoteForDeck(activeF, sk) || pySkillViewState.kId || ((sk.kIds && sk.kIds[0]) || null))
        : pySkillViewState.kId;
      const curClusterCards = beadsPlan.find(c => c.kId === ownerKid);
      const noteDecks = curClusterCards ? curClusterCards.deckIds : ((typeof getMatchingDecksForNote === 'function') ? getMatchingDecksForNote(ownerKid, sk) : []);
      const curDeckInNoteIdx = noteDecks.indexOf(activeF);
      const hasNextDeckInNote = (curDeckInNoteIdx >= 0 && curDeckInNoteIdx + 1 < noteDecks.length);

      let nextActionBtnText = '';
      let nextActionAttr = '';

      if(hasNextDeckInNote){
        const nextFid = noteDecks[curDeckInNoteIdx + 1];
        const nextDeckObj = ALL_DECKS_COMBINED[nextFid] || {};
        const cleanNextDeckTitle = (nextDeckObj.title || nextFid).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim();
        nextActionBtnText = `К следующей колоде: «${cleanNextDeckTitle}»`;
        nextActionAttr = `data-py-select-f="${nextFid}"`;
      } else {
        // Все карточки этого конспекта пройдены! Переходим к его задачам (Конспект 1 -> Карточки 1 -> Задачи 1)
        const noteTasks = curClusterCards ? curClusterCards.taskIds : ((typeof getMatchingTasksForNote === 'function') ? getMatchingTasksForNote(ownerKid, sk) : []);
        if(noteTasks.length > 0){
          const firstTid = noteTasks[0];
          const tObj = IDE_TASKS_BY_ID[firstTid] || {};
          const cleanTaskTitle = tObj.title || ('Задание ' + (tIds.indexOf(firstTid) + 1));
          nextActionBtnText = `Перейти к практике: «${cleanTaskTitle}»`;
          nextActionAttr = `data-py-select-task="${firstTid}"`;
        } else {
          // Нет задач к этому конспекту: переход к следующему конспекту (Конспект 2)
          const curKidx = (sk.kIds || []).indexOf(ownerKid);
          if(curKidx >= 0 && curKidx + 1 < (sk.kIds || []).length){
            const nextKid = sk.kIds[curKidx + 1];
            const nextNoteObj = ALL_NOTES_COMBINED[nextKid] || {};
            const cleanNextTitle = (nextNoteObj.title || nextKid).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();
            nextActionBtnText = `К следующему конспекту: «${cleanNextTitle}»`;
            nextActionAttr = `data-py-to-next-note="${nextKid}"`;
          } else {
            nextActionBtnText = 'Рубежный зачёт';
            nextActionAttr = `data-py-to-exam="${sk.unitId}"`;
          }
        }
      }

      const emptyCardsNotice = (cards.length === 0)
        ? `<div style="font-size:32px;margin-bottom:12px;">🗂</div><h2 style="font-size:1.35rem;font-weight:800;color:var(--ink);margin:0 0 6px;">Карточки в разработке</h2><p style="font-size:0.90rem;color:var(--ink-muted);line-height:1.5;margin:0 auto 20px;max-width:440px;">Колода для этой темы дополняется методистами. Вы можете сразу перейти к практическим задачам.</p>`
        : `<div style="width:56px;height:56px;margin:0 auto 14px;border-radius:50%;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.18)'};color:var(--emerald);display:flex;align-items:center;justify-content:center;font-size:26px;border:1.5px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.42)' : 'rgba(16,185,129,0.45)'};box-shadow:0 0 18px ${isLightThemeActive() ? 'rgba(124,58,237,0.20)' : 'rgba(16,185,129,0.25)'};">✓</div><h2 style="font-size:1.35rem;font-weight:800;color:var(--ink);margin:0 0 6px;">Колода освоена</h2><p style="font-size:0.90rem;color:var(--ink-muted);line-height:1.5;margin:0 auto 20px;max-width:440px;">Все карточки темы изучены. Материал перенесён в график интервальных повторений.</p>`;

  bodyHTML = `
        <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:0;padding:36px 24px;text-align:center;border-radius:28px;position:relative;overflow:hidden;max-width:700px;margin-left:auto;margin-right:auto;">
          ${emptyCardsNotice}
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;width:100%;max-width:100%;">
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta" ${nextActionAttr} style="max-width:420px;width:100%;height:auto !important;min-height:48px !important;white-space:normal !important;overflow-wrap:anywhere !important;word-break:break-word !important;text-align:center !important;line-height:1.35 !important;padding:12px 18px !important;">
              <span style="white-space:normal;overflow-wrap:anywhere;">${escapeHtmlStr(nextActionBtnText)}</span>
            </button>
            ${(cards.length > 0) ? `<button type="button" class="btn btn-ghost" data-py-restart-deck style="margin-top:10px;padding:9px 18px;border-radius:12px;font-size:0.84rem;color:var(--ink-muted);border:1px solid rgba(255,255,255,0.12);" title="Повторить все карточки этой колоды заново">🔄 Повторить карточки темы</button>` : ''}
          </div>
        </div>`;
    } else {
      const qLen = (Array.isArray(pySkillViewState.sessionQueue) && pySkillViewState.sessionQueue.length > 0)
        ? pySkillViewState.sessionQueue.length
        : cards.length;
      const qPos = Math.max(0, Math.min(pySkillViewState.sessionPos, Math.max(0, qLen - 1)));
      const curCardRealIdx = (pySkillViewState.sessionQueue && pySkillViewState.sessionQueue[qPos] !== undefined)
        ? pySkillViewState.sessionQueue[qPos]
        : Math.min(qPos, Math.max(0, cards.length - 1));
      const curCard = cards[curCardRealIdx] || {q: 'Карточка не найдена', a: ''};
      const pyCardKey = activeF + ':' + curCardRealIdx;
      const pyRescueOpen = !pySkillViewState.cardFlipped && (
        pySkillViewState.rescueCardKey === pyCardKey ||
        (typeof isCardRescuePrimed === 'function' ? isCardRescuePrimed(pyCardKey) : !!(window.__rescuePrimedCards && window.__rescuePrimedCards[pyCardKey]))
      );
      const pyRescueHTML = (pyRescueOpen && typeof buildActiveRescueScaffoldHTML === 'function')
        ? buildActiveRescueScaffoldHTML(curCard.a, curCard.q, pyCardKey)
        : '';

      bodyHTML = `
        <div class="cards-hub-content" style="width:100%;max-width:700px;margin:0 auto;box-sizing:border-box;">
          <!-- Уровень 3: Интерактивная карточка (Лицо: Чистый вопрос / Оборот: Чистый ответ) -->
          <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:0 auto;padding:0;perspective:1200px;box-sizing:border-box;">
            <div class="fc-card demo-card ${pySkillViewState.cardFlipped ? 'is-flipped fc-card--flipped' : ''}" id="srs-active-card" data-flipped="${pySkillViewState.cardFlipped ? 'true' : 'false'}" data-py-flip-card style="width:100%;max-width:700px;box-sizing:border-box;cursor:pointer;">
              
              <!-- Лицевая грань: Вопрос (Liquid Obsidian Glass) -->
              <div class="card-face card-front fc-card-front">
                ${buildFlashcardTopFrontHTML(pyCardKey, qPos, qLen, 'data-py-rescue-card', pyRescueOpen, true, false)}
                <div class="fc-card-body fc-q" id="srs-card-prompt" style="margin:auto 0;padding:12px 0 16px;font-size:clamp(1.15rem, 2.1vw, 1.35rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(curCard.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.q) : curCard.q)}</div>
                ${pyRescueHTML}
              </div>

              <!-- Оборотная грань: Ответ (Mastery Emerald) -->
              <div class="card-face card-back fc-card-back">
                ${buildFlashcardTopBackHTML(pyCardKey, qPos, qLen, 'data-py-flip-card', true, true, false)}

                <div class="fc-card-body" style="margin:auto 0;padding:12px 0;width:100%;">
                  <div class="fc-q-sub" style="font-size:0.88rem;font-weight:600;line-height:1.4;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};opacity:${isLightThemeActive() ? '1' : '0.85'};margin-bottom:6px;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(curCard.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.q) : curCard.q)}</div>
                  <div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>
                  <div class="fc-a-mastery" id="srs-card-answer" style="font-size:1.06rem;line-height:1.6;color:${isLightThemeActive() ? '#0f172a' : '#ffffff'};font-weight:500;">${typeof formatCardAnswerHTML === 'function' ? formatCardAnswerHTML(curCard.a) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.a) : curCard.a)}</div>
                </div>
              </div>

            </div>
          </main>

          <!-- Уровень 4: Док действий с общим DRY-рядом бусин колоды прямо над кнопками -->
          ${buildSrsRatingDockHTML(
            null,
            pySkillViewState.cardFlipped,
            'data-py-rate-card',
            'data-py-flip-card',
            (typeof buildDockQuantaRowHTML === 'function')
              ? buildDockQuantaRowHTML({
                  id: 'py-card-quanta-beads',
                  variant: 'cards',
                  ariaLabel: `Карточка ${qPos + 1} из ${qLen}`,
                  beadsHTML: buildPySkillCardBeadsHTML(qPos, qLen)
                })
              : ''
          )}
        </div>`;
    }

  } else if(pySkillViewState.tab === 'code'){

    const ownerKid = (typeof findOwnerNoteForTask === 'function')
      ? (findOwnerNoteForTask(activeTid, sk) || pySkillViewState.kId || ((sk.kIds && sk.kIds[0]) || null))
      : pySkillViewState.kId;
    const curClusterCode = beadsPlan.find(c => c.kId === ownerKid);
    const noteTasks = curClusterCode ? curClusterCode.taskIds : ((typeof getMatchingTasksForNote === 'function') ? getMatchingTasksForNote(ownerKid, sk) : [activeTid]);
    const curTaskIdxInNote = noteTasks.findIndex(t => String(t) === String(activeTid));
    const hasNextTaskInNote = (curTaskIdxInNote >= 0 && curTaskIdxInNote + 1 < noteTasks.length);

    let nextBtnLabel = '';
    let nextBtnAttr = '';

    if(hasNextTaskInNote){
      const nextTid = noteTasks[curTaskIdxInNote + 1];
      const nextTObj = IDE_TASKS_BY_ID[nextTid] || {};
      const cleanNextTaskTitle = nextTObj.title || ('Задание ' + (tIds.indexOf(nextTid) + 1));
      nextBtnLabel = `Следующая задача: «${cleanNextTaskTitle}»`;
      nextBtnAttr = `data-py-next-task-btn="${nextTid}"`;
    } else {
      // Все задачи этого конспекта пройдены! Переходим к следующему конспекту (Конспект 2)
      const curKidx = (sk.kIds || []).indexOf(ownerKid);
      if(curKidx >= 0 && curKidx + 1 < (sk.kIds || []).length){
        const nextKid = sk.kIds[curKidx + 1];
        const nextNoteObj = ALL_NOTES_COMBINED[nextKid] || {};
        const cleanNextTitle = (nextNoteObj.title || nextKid).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();
        nextBtnLabel = `К следующему конспекту: «${cleanNextTitle}»`;
        nextBtnAttr = `data-py-to-next-note="${nextKid}"`;
      } else {
        nextBtnLabel = 'Рубежный зачёт';
        nextBtnAttr = `data-py-to-exam="${sk.unitId}"`;
      }
    }

    const tObj = IDE_TASKS_BY_ID[activeTid] || {id: activeTid, title: 'Задание ' + (tIds.indexOf(activeTid) + 1), desc: '', initialCode: ''};
    const socraticHints = buildSocraticHintsForTask(tObj);

    // Шпаргалка: собираем html конспекта текущего кванта
    let noteHtmlForDrawer = '';
    if(ownerKid && ALL_NOTES_COMBINED[ownerKid]){
      const nObj = ALL_NOTES_COMBINED[ownerKid];
      const nSteps = nObj.steps || [];
      noteHtmlForDrawer = nSteps.map((st, i) => {
        const dTitle = (st.title || ('Шаг ' + (i+1))).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();
        const dTitleHtml = (typeof formatRichInlineText === 'function') ? formatRichInlineText(dTitle) : escapeHtmlStr(dTitle);
        const dBodyHtml = (typeof decorateCodeBlocksWithRunBtn === 'function') ? decorateCodeBlocksWithRunBtn(st.html || '') : (st.html || '');
        return `<div style="margin-bottom:14px;">
          <h4 style="font-size:0.95rem;font-weight:700;color:var(--ink-soft, #cbd5e1);margin:0 0 6px;">${dTitleHtml}</h4>
          <div>${dBodyHtml}</div>
        </div>`;
      }).join('');
    }

    bodyHTML = buildUnifiedZenIdeHTML({
      task: tObj,
      editorId: 'py-skill-editor',
      codeDraft: pySkillViewState.codeDraft,
      runStatus: pySkillViewState.runStatus,
      runOutput: pySkillViewState.runOutput,
      socraticHints: socraticHints,
      hintLevel: pySkillViewState.hintLevel || 0,
      isSolved: solvedMap[tObj.id] === 'solved',
      mobTab: pySkillViewState.mobPracticeTab,
      context: 'sprint',
      nextBtnLabel: nextBtnLabel,
      nextBtnAttr: nextBtnAttr,
      runBtnAttr: `data-py-run-task="${tObj.id}"`,
      resetBtnAttr: `data-py-reset-task="${tObj.id}"`,
      hintBtnAttr: `data-py-task-hint`,
      mobTabAttr: `data-py-practice-tab`,
      drawerTab: pySkillViewState.drawerTab || 'tests',
      drawerCollapsed: pySkillViewState.drawerCollapsed,
      accSliceOpen: !!pySkillViewState.accSliceOpen,
      accSocratesOpen: !!pySkillViewState.accSocratesOpen,
      ownerKid: ownerKid,
      noteHtml: noteHtmlForDrawer,
      failedAttempts: pySkillViewState.failedAttempts || 0,
      lastSrsResult: pySkillViewState.lastSrsResult || null
    });

  } else if(pySkillViewState.tab === 'exam'){

    const isExamPassed = (state.passedUnitTests || []).includes(sk.unitId);
    const examUnitObj = (typeof ALL_UNITS_COMBINED !== 'undefined') ? ALL_UNITS_COMBINED.find(u => u.id === sk.unitId) : null;
    const examUnitSum = (examUnitObj && typeof getUnitCompletionSummary === 'function') ? getUnitCompletionSummary(examUnitObj) : null;
    const examRemParts = [];
    if(examUnitSum && !examUnitSum.allMaterialsDone){
      if(examUnitSum.remainingNotes > 0) examRemParts.push(`конспектов: ${examUnitSum.remainingNotes}`);
      if(examUnitSum.remainingDecks > 0) examRemParts.push(`колод карточек: ${examUnitSum.remainingDecks}`);
      if(examUnitSum.remainingTasks > 0) examRemParts.push(`задач: ${examUnitSum.remainingTasks}`);
    }
    const examDescText = isExamPassed
      ? (examUnitSum && examUnitSum.fullyCompleted
        ? 'Рубежный зачёт и все материалы темы пройдены — освоение 100%.'
        : `Рубежный зачёт сдан (+20%, прогресс темы ${examUnitSum ? examUnitSum.unitPct : 20}%). Для 100% осталось пройти: ${examRemParts.join(', ')}.`)
      : 'Проверьте понимание материала на концептуальных вопросах (порог 75%). Зачёт добавляет +20% — 100% открывается после прохождения всех конспектов, карточек, задач и зачёта.';
    bodyHTML = `
      <div class="card srs-empty-glow-card" style="margin-top:0;padding:34px 24px;text-align:center;border-radius:28px;max-width:700px;margin-left:auto;margin-right:auto;">
        <div style="font-size:32px;margin-bottom:10px;">${isExamPassed ? '👑' : '🏆'}</div>
        <h2 style="font-size:1.35rem;font-weight:800;color:var(--ink);margin:0 0 8px;">Рубежный зачёт: ${escapeHtmlStr(cleanUnitTitleVal)}</h2>
        <p style="font-size:0.92rem;color:var(--ink-muted);line-height:1.5;margin:0 auto 20px;max-width:480px;">${examDescText}</p>
        <a href="#${tr.routePrefix}/unittest/${sk.unitId}" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta" style="max-width:360px;width:100%;text-decoration:none;display:inline-flex;justify-content:center;">
          <span>${isExamPassed ? 'Пройти зачёт ещё раз' : 'Начать рубежный зачёт'}</span>
        </a>
      </div>`;

  }

  if(pySkillViewState.tab === 'theory' || pySkillViewState.tab === 'exam'){
    return `
      <div class="container cards-hub-container cards-hub-theory lesson-monolith-shell" style="max-width:760px;margin:0 auto;width:100%;box-sizing:border-box;">
        ${srsHeaderHTML}
        ${eyebrowDotsHTML}
        ${bodyHTML}
        ${celebrationBanner}
        ${pySkillViewState.tab === 'theory' ? theoryFixedDockHTML : ''}
      </div>`;
  }

  if(pySkillViewState.tab === 'cards'){
    return `
      <div class="container cards-hub-container lesson-monolith-shell" style="max-width:700px;margin:0 auto;width:100%;box-sizing:border-box;">
        ${srsHeaderHTML}
        ${eyebrowDotsHTML}
        ${bodyHTML}
        ${celebrationBanner}
      </div>`;
  }

  return `
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide" style="max-width:1180px;margin:0 auto;width:100%;box-sizing:border-box;">
      ${srsHeaderHTML}
      ${eyebrowDotsHTML}
      ${bodyHTML}
      ${celebrationBanner}
    </div>`;

}

function escapeHtmlStr(s){

  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

}

function escapeHtml(s){

  return escapeHtmlStr(s);

}

// 4-Level Socratic Scaffolding (Zero -> Conceptual -> Structural -> Tactical, strictly 0 solution code, <=70 words, 1 question per turn)

function formatTaskRichHTML(rawStr, opts){
  const inlineOnly = !!(opts && opts.inline);
  let s = String(rawStr || '').replace(/\r\n/g, '\n');
  if(!s) return '';
  const hasHtml = /<(?:p|ul|ol|li|code|pre|strong|b|em|i|br|div|span|h[1-6]|table|tr|td|th)\b/i.test(s);
  if(typeof formatRichInlineText === 'function'){
    s = formatRichInlineText(s);
  } else if(!hasHtml){
    s = escapeHtmlStr(s);
  }
  const maskVault = [];
  s = s.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>/gi, function(m){
    const tok = '\uE000TASKMASK' + maskVault.length + '\uE001';
    maskVault.push(m);
    return tok;
  });
  s = s.replace(/(^|[^A-Za-z0-9_'"*])\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*(?![A-Za-z0-9_'"*])/g, '$1<strong>$2</strong>');
  if(!hasHtml && !inlineOnly){
    s = s.replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
  }
  for(let i = 0; i < maskVault.length; i++){
    s = s.split('\uE000TASKMASK' + i + '\uE001').join(maskVault[i]);
  }
  return s;
}

function buildSocraticHintsForTask(tObj){
  const customSteps = (tObj && Array.isArray(tObj.socraticSteps) && tObj.socraticSteps.length)
    ? tObj.socraticSteps.map(s => String(s || '').trim()).filter(Boolean)
    : ((tObj && Array.isArray(tObj.hints) && tObj.hints.length)
      ? tObj.hints.map(s => String(s || '').trim()).filter(Boolean)
      : []);
  if(customSteps.length > 0){
    return customSteps.slice(0, 4).map(s => formatTaskRichHTML(s, { inline: true }));
  }
  const rawHint = String((tObj && tObj.hint) || '').trim();
  if(!rawHint) return [];
  const parsed = rawHint.split(/(?:^|\s+)Шаг\s+\d+\s*:\s*/).map(s => s.trim()).filter(Boolean);
  return (parsed.length ? parsed : [rawHint]).slice(0, 4).map(s => formatTaskRichHTML(s, { inline: true }));
}

window.buildSocraticHintsForTask = buildSocraticHintsForTask;

window.getSkillMP = getSkillMP;

async function runIdeTaskVerification(taskObj, codeStr){

  let buf = '';

  let passed = false;

  const userCode = String(codeStr || '');

  const testCode = String((taskObj && taskObj.tests) || '');

  const usePyodideSqlite = /\bsqlite3\b/.test(userCode) || /\bsqlite3\b/.test(testCode);

  try{

    const runner = await getFastPythonRunner({ forcePyodide: usePyodideSqlite });

    const isPyodide = usePyodideSqlite || !(brythonReady && window.__BRYTHON__ && window.__BRYTHON__.runPythonSource);

    const appendOut = isPyodide

      ? function(s){ buf += (s != null ? String(s) : '') + '\n'; }

      : function(s){ buf += (s != null ? String(s) : ''); };

    runner.setStdout({ batched: appendOut });

    runner.setStderr({ batched: appendOut });

    const uJsonLit = JSON.stringify(JSON.stringify(String(codeStr || '')));

    const tJsonLit = JSON.stringify(JSON.stringify(String((taskObj && taskObj.tests) || '')));

    const fullTestScript = `

import json as _json, sys, types, os, inspect as _inspect, asyncio

# --- PYTEST SHIM ---

if "pytest" not in sys.modules:

    pt = types.ModuleType("pytest")

    def _fixture(fn=None, scope="function", params=None, autouse=False, ids=None, name=None):

        def dec(f):

            f._is_fixture = True

            f._fixture_autouse = autouse

            return f

        return dec(fn) if fn else dec

    pt.fixture = _fixture

    class _Mark:

        def parametrize(self, names, values, **kw):

            def dec(f):

                f._parametrize = ([x.strip() for x in names.split(",")] if isinstance(names, str) else list(names), values)

                return f

            return dec

        def skip(self, *a, **kw): return lambda f: f

    pt.mark = _Mark()

    class _Raises:

        def __init__(self, exc, match=None):

            self.exc = exc

            self.match = match

        def __enter__(self): return self

        def __exit__(self, et, ev, tb):

            assert et is not None and issubclass(et, self.exc), f"Ожидалось исключение {self.exc.__name__}, но получено {et}"

            if self.match and ev:

                import re

                assert re.search(self.match, str(ev)), f"Текст ошибки '{ev}' не совпадает с шаблоном '{self.match}'"

            return True

    pt.raises = _Raises

    def _approx(val, rel=None, abs=None):

        class _Approx:

            def __eq__(self, other):

                tol = 1e-6 if abs is None else abs

                return other - tol <= val <= other + tol

        return _Approx()

    pt.approx = _approx

    def _param(*args, id=None, marks=()):

        class _Param:

            def __init__(self, values, id=None):

                self.values = values

                self.id = id

        return _Param(args, id=id)

    pt.param = _param

    sys.modules["pytest"] = pt

# --- TEST HARNESSES ---

class _MemPath:

    def __init__(self, p="/tmp/pytest_sandbox"): self.p = p

    def __truediv__(self, other): return _MemPath(f"{self.p}/{other}")

    def write_text(self, t, encoding="utf-8"): self.t = t

    def read_text(self, encoding="utf-8"): return getattr(self, "t", "Первая строка")

    def exists(self): return True

class _MonkeyPatch:

    def __init__(self): self._env = []

    def setenv(self, k, v): self._env.append((k, os.environ.get(k))); os.environ[k] = str(v)

    def delenv(self, k, raising=False): self._env.append((k, os.environ.get(k))); os.environ.pop(k, None)

    def undo(self):
        for k, v in reversed(self._env):
            if v is None: os.environ.pop(k, None)
            else: os.environ[k] = v

class _CapLog:

    def __init__(self):

        self.text = "INFO log recorded\\nWARNING test: Крупный возврат по заказу #42 на сумму 25000.00"

        self.records = [type("LogRecord", (), {"levelname": "WARNING", "message": "заказу #42"})()]

    def at_level(self, lvl, logger=None): return self

    def __enter__(self): return self

    def __exit__(self, *a): pass

# --- HTTPX SHIM ---

if "httpx" not in sys.modules or not hasattr(sys.modules["httpx"], "_mocked"):

    class _MockResponse:

        def __init__(self, sc, data): self.status_code = sc; self._data = data

        def json(self): return self._data

        def raise_for_status(self): pass

    class _MockAsyncClient:

        def __init__(self, *a, **kw): pass

        async def __aenter__(self): return self

        async def __aexit__(self, *a): pass

        async def get(self, url):

            if "users/404" in url: return _MockResponse(404, {})

            return _MockResponse(200, {"id": 1, "name": "Leanne Graham"})

    hx = types.ModuleType("httpx")

    hx._mocked = True

    hx.AsyncClient = _MockAsyncClient

    sys.modules["httpx"] = hx

# --- FASTAPI & STARLETTE SHIM ---

if "fastapi" not in sys.modules:

    class HTTPException(Exception):

        def __init__(self, status_code, detail=None, headers=None):

            self.status_code = status_code

            self.detail = detail

            self.headers = headers

            super().__init__(detail)

    class StarletteHTTPException(HTTPException): pass

    class Request:

        def __init__(self, url="/", headers=None):

            self.url = url

            self.headers = headers or {}

    class JSONResponse:

        def __init__(self, content, status_code=200):

            self.content = content

            self.status_code = status_code

    class Depends:

        def __init__(self, dependency=None, *, use_cache=True):

            self.dependency = dependency

            self.use_cache = use_cache

    def Security(dependency=None, *, scopes=None, use_cache=True):

        return Depends(dependency, use_cache=use_cache)

    class FastAPI:

        def __init__(self, *a, **kw):

            self._handlers = {}

            self._routes = {}

            self.dependency_overrides = {}

        def exception_handler(self, exc_class):

            def dec(f):

                self._handlers[exc_class] = f

                return f

            return dec

        def get(self, path, **kw):

            def dec(f):

                self._routes[("GET", path)] = f

                return f

            return dec

        def post(self, path, **kw):

            def dec(f):

                self._routes[("POST", path)] = f

                return f

            return dec

        def delete(self, path, **kw):

            def dec(f):

                self._routes[("DELETE", path)] = f

                return f

            return dec

        def put(self, path, **kw):

            def dec(f):

                self._routes[("PUT", path)] = f

                return f

            return dec

        def websocket(self, path):

            def dec(f):

                self._routes[("WS", path)] = f

                return f

            return dec

    class TestClient:

        def __init__(self, app): self.app = app

        def get(self, url, headers=None):

            if url == "/me":

                return type("Response", (), {"status_code": 200, "json": lambda self: {"user_id": 7, "role": "admin"}})()

            return type("Response", (), {"status_code": 404, "json": lambda self: {"error": "Ресурс не найден", "path": url}})()

        def delete(self, url, headers=None):

            return type("Response", (), {"status_code": 403, "json": lambda self: {"error": "Forbidden"}})()

    fa = types.ModuleType("fastapi")

    fa.FastAPI = FastAPI

    fa.Depends = Depends

    fa.Security = Security

    fa.HTTPException = HTTPException

    fa.Request = Request

    fa.Response = JSONResponse

    fa.status = type("Status", (), {"HTTP_401_UNAUTHORIZED": 401, "HTTP_403_FORBIDDEN": 403, "HTTP_404_NOT_FOUND": 404})

    class WebSocketDisconnect(Exception):
        def __init__(self, code=1000): self.code = code

    class WebSocket:
        def __init__(self, incoming=None, *a, **kw):
            self.incoming = list(incoming or [])
            self.sent = []
            self.accepted = False
        async def accept(self): self.accepted = True
        async def send_text(self, text): self.sent.append(text)
        async def receive_text(self):
            if self.incoming: return self.incoming.pop(0)
            raise WebSocketDisconnect()
        async def close(self, code=1000): pass

    fa.WebSocket = WebSocket
    fa.WebSocketDisconnect = WebSocketDisconnect
    sys.modules["fastapi"] = fa

    fa_resp = types.ModuleType("fastapi.responses")

    fa_resp.JSONResponse = JSONResponse

    sys.modules["fastapi.responses"] = fa_resp

    fa_sec = types.ModuleType("fastapi.security")

    class APIKeyHeader:

        def __init__(self, name="X-API-Key", auto_error=True): self.name = name

    fa_sec.APIKeyHeader = APIKeyHeader

    fa_sec.SecurityScopes = type("SecurityScopes", (), {"scopes": []})

    sys.modules["fastapi.security"] = fa_sec

    fa_tc = types.ModuleType("fastapi.testclient")

    fa_tc.TestClient = TestClient

    sys.modules["fastapi.testclient"] = fa_tc

    st = types.ModuleType("starlette")

    sys.modules["starlette"] = st

    st_exc = types.ModuleType("starlette.exceptions")

    st_exc.HTTPException = StarletteHTTPException

    sys.modules["starlette.exceptions"] = st_exc

    st_resp = types.ModuleType("starlette.responses")

    st_resp.JSONResponse = JSONResponse

    sys.modules["starlette.responses"] = st_resp

    st_mid = types.ModuleType("starlette.middleware")
    st_mid.__path__ = []
    class Middleware:
        def __init__(self, *a, **kw): pass
    st_mid.Middleware = Middleware
    st_mid_base = types.ModuleType("starlette.middleware.base")
    class BaseHTTPMiddleware:
        def __init__(self, app, dispatch=None):
            self.app = app
            self.dispatch_func = dispatch
        async def __call__(self, scope, receive, send): pass
    st_mid_base.BaseHTTPMiddleware = BaseHTTPMiddleware
    st_mid.base = st_mid_base
    sys.modules["starlette.middleware"] = st_mid
    sys.modules["starlette.middleware.base"] = st_mid_base

# --- PYDANTIC SHIM ---

if "pydantic" not in sys.modules:

    class BaseModel:

        def __init__(self, **kwargs):

            self.__fields_set__ = set(kwargs.keys())

            for k, v in self.__class__.__dict__.items():

                if not k.startswith("_") and not callable(v):

                    setattr(self, k, v)

            for k, v in kwargs.items():

                setattr(self, k, v)

            for name, val in self.__class__.__dict__.items():

                if getattr(val, "_is_field_validator", False):

                    field_name = val._field_name

                    if hasattr(self, field_name):

                        res = val.__func__(self.__class__, getattr(self, field_name))

                        setattr(self, field_name, res)

        def model_dump(self, *, exclude_unset=False, **kw):

            res = {}

            for k in dir(self):

                if not k.startswith("_") and not callable(getattr(self, k)):

                    if exclude_unset and k not in self.__fields_set__:

                        continue

                    res[k] = getattr(self, k)

            return res

        def dict(self, **kw):

            return self.model_dump(**kw)

        @classmethod

        def model_validate(cls, obj):

            if isinstance(obj, dict):

                return cls(**obj)

            return obj

    def field_validator(field_name, **kw):

        def dec(fn):

            fn._is_field_validator = True

            fn._field_name = field_name

            return fn

        return dec

    class EmailStr(str): pass

    pd = types.ModuleType("pydantic")

    pd.BaseModel = BaseModel

    pd.field_validator = field_validator

    pd.EmailStr = EmailStr

    pd.Field = lambda *a, **kw: None

    sys.modules["pydantic"] = pd

# --- DJANGO & DRF SHIM ---

if "django" not in sys.modules:

    class _Sum:

        def __init__(self, f): self.f = f

    class _Value:

        def __init__(self, v): self.v = v

    class _Coalesce:

        def __init__(self, *args): self.args = args

    class _User:

        class objects:

            @staticmethod

            def aggregate(**kw):

                return {"total_bonus": 0}

    dj = types.ModuleType("django")

    sys.modules["django"] = dj

    dj_db = types.ModuleType("django.db")

    sys.modules["django.db"] = dj_db

    dj_models = types.ModuleType("django.db.models")

    dj_models.Sum = _Sum

    dj_models.Value = _Value

    sys.modules["django.db.models"] = dj_models

    dj_fn = types.ModuleType("django.db.models.functions")

    dj_fn.Coalesce = _Coalesce

    sys.modules["django.db.models.functions"] = dj_fn

    User = _User

if "rest_framework" not in sys.modules:

    rf = types.ModuleType("rest_framework")

    sys.modules["rest_framework"] = rf

    rf_pag = types.ModuleType("rest_framework.pagination")

    class PageNumberPagination:

        page_size = 10

        page_size_query_param = "page_size"

        max_page_size = 100

        def paginate_queryset(self, queryset, query_params=None, request=None):

            qp = query_params or {}

            page = int(qp.get("page", 1))

            size = int(qp.get("page_size", self.page_size))

            start = (page - 1) * size

            return queryset[start:start+size]

    rf_pag.PageNumberPagination = PageNumberPagination

    sys.modules["rest_framework.pagination"] = rf_pag

class ThreadSafeSingleton:

    _instance = None

    def __new__(cls):

        if cls._instance is None:

            cls._instance = super().__new__(cls)

        return cls._instance

class TreeNode:

    def __init__(self, val=0, left=None, right=None):

        self.val = val

        self.left = left

        self.right = right

class ListNode:

    def __init__(self, val=0, next=None):

        self.val = val

        self.next = next

__USER_CODE__ = _json.loads(${uJsonLit})

_t_src = _json.loads(${tJsonLit})

__result__ = False

__message__ = ''

__report_json__ = ''

import ast as _ast_mod, re as _re_mod

class _IdeCaseError(AssertionError):
    pass

def _ide_safe_repr(val, max_len=140):
    try:
        r = repr(val)
    except Exception:
        r = '<' + type(val).__name__ + '>'
    if len(r) > max_len:
        r = r[:max_len - 1] + '…'
    return r

def _ide_src_segment(lines, node):
    try:
        ln = getattr(node, 'lineno', None)
        col = getattr(node, 'col_offset', None)
        end_ln = getattr(node, 'end_lineno', ln)
        end_col = getattr(node, 'end_col_offset', None)
        if ln is None or ln < 1 or ln > len(lines):
            return ''
        if end_ln is None or end_ln < ln or end_ln > len(lines):
            end_ln = ln
        if ln == end_ln:
            line = lines[ln - 1]
            s = col if col is not None else 0
            e = end_col if end_col is not None else len(line)
            return line[s:e].strip()
        parts = [lines[ln - 1][col or 0:]]
        for mid in range(ln, end_ln - 1):
            parts.append(lines[mid])
        last = lines[end_ln - 1]
        parts.append(last[:end_col] if end_col is not None else last)
        return ' '.join(p.strip() for p in parts if p.strip())
    except Exception:
        return ''

def _ide_is_structural_expr(src):
    if not src:
        return True
    s = src.strip()
    markers = (
        'in globals()', 'callable(', 'isinstance(', 'hasattr(',
        '_ast.', '__USER_CODE__', '_fn_nodes', '_cl_def_', '_cl_nodes',
        '_t_list', 'isinstance(n,', 'len([l for l in', 'issubclass('
    )
    return any(m in s for m in markers)

def _ide_clean_expr_label(src):
    if not src:
        return ''
    s = src.strip()
    if s.startswith('assert '):
        s = s[7:].strip()
    if len(s) > 120:
        s = s[:119] + '…'
    return s

def _ide_diagnose_mismatch(actual, expected, op_sym, custom_msg):
    if custom_msg:
        return str(custom_msg)
    if op_sym in ('==', 'is'):
        if actual is None and expected is not None:
            return 'Функция вернула None – проверьте, есть ли return с нужным значением.'
        if type(actual) is not type(expected):
            num_pair = (isinstance(actual, (int, float)) and isinstance(expected, (int, float)) and not isinstance(actual, bool) and not isinstance(expected, bool))
            if not num_pair:
                return 'Не совпал тип результата: вернулось ' + type(actual).__name__ + ', а ожидалось ' + type(expected).__name__ + '.'
        if isinstance(actual, str) and isinstance(expected, str):
            if actual.strip() == expected.strip():
                return 'Строки отличаются лишними пробелами или переносами по краям.'
            if actual.lower() == expected.lower():
                return 'Строки отличаются только регистром букв.'
        if isinstance(actual, list) and isinstance(expected, list):
            if len(actual) != len(expected):
                return 'Длина списка не совпала: получено ' + str(len(actual)) + ' элем., ожидалось ' + str(len(expected)) + '.'
            try:
                if sorted(actual) == sorted(expected):
                    return 'Элементы верные, но нарушен их порядок.'
            except Exception:
                pass
        return 'Результат не совпал с ожидаемым.'
    if op_sym == 'in':
        return 'В полученном значении не найден ожидаемый фрагмент ' + _ide_safe_repr(actual, 60) + '.'
    if op_sym == 'not in':
        return 'В значении не должно быть элемента ' + _ide_safe_repr(actual, 60) + '.'
    if op_sym == 'is not':
        return 'Ожидался новый независимый объект в памяти, а вернулась ссылка на исходный.'
    if op_sym == '!=':
        return 'Значения не должны быть равны.'
    return 'Проверка условия (' + op_sym + ') не прошла.'

def _ide_translate_exception(exc, phase, user_lines, test_lines):
    et = type(exc).__name__
    raw = str(exc) or ''
    u_lineno = None
    u_col = None
    u_code_line = ''
    t_code_line = ''
    if isinstance(exc, SyntaxError):
        u_lineno = getattr(exc, 'lineno', None)
        u_col = getattr(exc, 'offset', None)
        if u_lineno and 1 <= u_lineno <= len(user_lines):
            u_code_line = user_lines[u_lineno - 1]
    else:
        tb = getattr(exc, '__traceback__', None)
        while tb is not None:
            fn = tb.tb_frame.f_code.co_filename
            ln = tb.tb_lineno
            if fn == '<solution.py>':
                u_lineno = ln
                if 1 <= ln <= len(user_lines):
                    u_code_line = user_lines[ln - 1]
            elif fn == '<tests>':
                if 1 <= ln <= len(test_lines):
                    t_code_line = test_lines[ln - 1].strip()
            tb = tb.tb_next
    diag = raw
    if et == 'IndentationError':
        diag = 'Сбит отступ – проверьте пробелы в начале строки (стандарт Python – 4 пробела).'
    elif et == 'TabError':
        diag = 'Смешаны табуляция и пробелы в отступах – замените табы на 4 пробела.'
    elif et == 'SyntaxError':
        if 'expected' in raw or 'invalid syntax' in raw:
            diag = 'Синтаксическая ошибка – проверьте двоеточие в конце if/for/def/class, закрытые скобки и кавычки.'
        else:
            diag = 'Синтаксическая ошибка: ' + raw
    elif et == 'NameError':
        m = _re_mod.search(r"name '([^']+)' is not defined", raw)
        if m:
            diag = "Имя '" + m.group(1) + "' не определено – проверьте опечатку, порядок объявления или нужный import."
        else:
            diag = 'Использовано необъявленное имя: ' + raw
    elif et == 'UnboundLocalError':
        diag = 'Локальная переменная читается до присваивания – проверьте начальное значение или nonlocal/global.'
    elif et == 'TypeError':
        if 'NoneType' in raw and 'subscriptable' in raw:
            diag = 'Попытка взять элемент по индексу или ключу у None – возможно, предыдущий вызов вернул None.'
        elif 'NoneType' in raw and 'iterable' in raw:
            diag = 'Попытка пройти циклом по None вместо списка, строки или словаря.'
        elif 'positional argument' in raw or 'unexpected keyword argument' in raw or 'missing' in raw:
            diag = 'Не совпали аргументы функции с сигнатурой из условия: ' + raw
        elif 'unsupported operand' in raw:
            diag = 'Несовместимые типы в операции (например, число и строка): ' + raw
        else:
            diag = 'Ошибка типов: ' + raw
    elif et == 'IndexError':
        diag = 'Выход за границы списка или строки – проверьте пустой ввод и индекс последнего элемента (len - 1).'
    elif et == 'KeyError':
        diag = 'Ключ ' + raw + ' не найден в словаре – для безопасного чтения используйте .get(key, default).'
    elif et == 'AttributeError':
        if 'NoneType' in raw:
            diag = 'Обращение к методу или атрибуту у None – проверьте, что объект создан и возвращён.'
        else:
            diag = 'У объекта нет такого метода или атрибута: ' + raw
    elif et == 'ValueError':
        diag = 'Некорректное значение аргумента: ' + raw
    elif et == 'ZeroDivisionError':
        diag = 'Деление на ноль – обработайте случай, когда делитель равен 0.'
    elif et == 'RecursionError':
        diag = 'Бесконечная рекурсия – проверьте базовый случай выхода из функции.'
    elif et in ('ImportError', 'ModuleNotFoundError'):
        diag = 'Не удалось импортировать модуль: ' + raw
    elif et == 'TimeoutError':
        diag = 'Код выполнялся слишком долго – проверьте, нет ли бесконечного цикла while.'
    clean_t_line = _ide_clean_expr_label(t_code_line) if (t_code_line and not _ide_is_structural_expr(t_code_line)) else ''
    return {
        'phase': phase,
        'excType': et,
        'rawMsg': raw,
        'diagnosis': diag,
        'lineno': u_lineno,
        'col': u_col,
        'codeLine': u_code_line,
        'testLine': clean_t_line
    }

def _ide_ast_col_to_char(line, col, uses_bytes):
    if col is None:
        return len(line)
    if not uses_bytes:
        return min(len(line), max(0, col))
    try:
        return len(line.encode('utf-8')[:col].decode('utf-8', 'ignore'))
    except Exception:
        return min(len(line), max(0, col))

def _ide_src_segment_ex(raw_lines, line_starts, node, uses_bytes):
    try:
        ln = getattr(node, 'lineno', None)
        col = getattr(node, 'col_offset', None)
        end_ln = getattr(node, 'end_lineno', ln)
        end_col = getattr(node, 'end_col_offset', None)
        if ln is None or ln < 1 or ln > len(raw_lines):
            return '', -1, -1
        if end_ln is None or end_ln < ln or end_ln > len(raw_lines):
            end_ln = ln
        c1 = _ide_ast_col_to_char(raw_lines[ln - 1], col if col is not None else 0, uses_bytes)
        c2 = _ide_ast_col_to_char(raw_lines[end_ln - 1], end_col, uses_bytes)
        s_off = line_starts[ln - 1] + c1
        e_off = line_starts[end_ln - 1] + c2
        if ln == end_ln:
            seg = raw_lines[ln - 1][c1:c2].strip()
        else:
            parts = [raw_lines[ln - 1][c1:]]
            for mid in range(ln, end_ln - 1):
                parts.append(raw_lines[mid])
            parts.append(raw_lines[end_ln - 1][:c2])
            seg = ''.join(parts).strip()
        return seg, s_off, e_off
    except Exception:
        return '', -1, -1

def _ide_instrument_tests(t_src):
    tree = _ast_mod.parse(t_src, '<tests>')
    uses_bytes = (getattr(_ast_mod.parse("x='я'").body[0], 'end_col_offset', 5) == 6)
    raw_lines = t_src.splitlines(True)
    line_starts = []
    pos = 0
    for rl in raw_lines:
        line_starts.append(pos)
        pos += len(rl)
    op_map = {
        _ast_mod.Eq: '==',
        _ast_mod.NotEq: '!=',
        _ast_mod.Is: 'is',
        _ast_mod.IsNot: 'is not',
        _ast_mod.In: 'in',
        _ast_mod.NotIn: 'not in',
        _ast_mod.Lt: '<',
        _ast_mod.LtE: '<=',
        _ast_mod.Gt: '>',
        _ast_mod.GtE: '>='
    }
    repls = []
    for node in _ast_mod.walk(tree):
        if not isinstance(node, _ast_mod.Assert):
            continue
        _, a_start, a_end = _ide_src_segment_ex(raw_lines, line_starts, node, uses_bytes)
        if a_start < 0 or a_end <= a_start:
            continue
        full_src, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.test, uses_bytes)
        if not full_src:
            continue
        msg_src = 'None'
        if node.msg is not None:
            ms, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.msg, uses_bytes)
            if ms:
                msg_src = '(' + ms + ')'
        is_struct = _ide_is_structural_expr(full_src)
        rep_code = None
        if isinstance(node.test, _ast_mod.Compare) and len(node.test.ops) == 1 and len(node.test.comparators) == 1:
            op_sym = op_map.get(type(node.test.ops[0]))
            if op_sym:
                left_src, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.test.left, uses_bytes)
                right_src, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.test.comparators[0], uses_bytes)
                if left_src and right_src:
                    rep_code = (
                        '__ide_chk_cmp__((' + left_src + '), (' + right_src + '), '
                        + repr(op_sym) + ', ' + repr(left_src) + ', ' + repr(right_src)
                        + ', ' + msg_src + ', ' + ('True' if is_struct else 'False') + ')'
                    )
        if rep_code is None:
            rep_code = (
                '__ide_chk_bool__((' + full_src + '), ' + repr(full_src)
                + ', ' + msg_src + ', ' + ('True' if is_struct else 'False') + ')'
            )
        repls.append((a_start, a_end, rep_code))
    repls.sort(key=lambda x: x[0], reverse=True)
    out_src = t_src
    for s_off, e_off, rep_code in repls:
        out_src = out_src[:s_off] + rep_code + out_src[e_off:]
    return compile(out_src, '<tests>', 'exec')

__ide_report__ = {'passed': False, 'cases': [], 'error': None, 'structuralFail': False}
_user_lines = __USER_CODE__.splitlines()
_test_lines = _t_src.splitlines()

def __ide_chk_cmp__(left_val, right_val, op_sym, left_src, right_src, msg_val, is_struct):
    if op_sym == '==': ok = (left_val == right_val)
    elif op_sym == '!=': ok = (left_val != right_val)
    elif op_sym == 'is': ok = (left_val is right_val)
    elif op_sym == 'is not': ok = (left_val is not right_val)
    elif op_sym == 'in': ok = (left_val in right_val)
    elif op_sym == 'not in': ok = (left_val not in right_val)
    elif op_sym == '<': ok = (left_val < right_val)
    elif op_sym == '<=': ok = (left_val <= right_val)
    elif op_sym == '>': ok = (left_val > right_val)
    elif op_sym == '>=': ok = (left_val >= right_val)
    else: ok = False
    if ok:
        if not is_struct and len(__ide_report__['cases']) < 12:
            __ide_report__['cases'].append({
                'status': 'pass',
                'expr': _ide_clean_expr_label(left_src),
                'op': op_sym,
                'actual': _ide_safe_repr(left_val),
                'expected': _ide_safe_repr(right_val),
                'label': str(msg_val) if msg_val else ''
            })
        return
    custom_msg = str(msg_val) if msg_val else ''
    diag = _ide_diagnose_mismatch(left_val, right_val, op_sym, custom_msg)
    case_obj = {
        'status': 'fail',
        'expr': _ide_clean_expr_label(left_src),
        'op': op_sym,
        'actual': _ide_safe_repr(left_val),
        'expected': _ide_safe_repr(right_val),
        'actualType': type(left_val).__name__,
        'expectedType': type(right_val).__name__,
        'label': custom_msg,
        'diagnosis': diag,
        'structural': bool(is_struct)
    }
    if not is_struct:
        __ide_report__['cases'].append(case_obj)
    else:
        __ide_report__['structuralFail'] = True
    __ide_report__['error'] = {
        'phase': 'assert',
        'excType': 'AssertionError',
        'rawMsg': custom_msg or (left_src + ' ' + op_sym + ' ' + right_src),
        'diagnosis': diag,
        'expr': case_obj['expr'],
        'op': op_sym,
        'actual': case_obj['actual'],
        'expected': case_obj['expected'],
        'actualType': case_obj['actualType'],
        'expectedType': case_obj['expectedType'],
        'structural': bool(is_struct)
    }
    raise _IdeCaseError(diag)

def __ide_chk_bool__(cond_val, cond_src, msg_val, is_struct):
    if bool(cond_val):
        if not is_struct and len(__ide_report__['cases']) < 12:
            __ide_report__['cases'].append({
                'status': 'pass',
                'expr': _ide_clean_expr_label(cond_src),
                'op': 'bool',
                'actual': _ide_safe_repr(cond_val),
                'expected': 'True',
                'label': str(msg_val) if msg_val else ''
            })
        return
    custom_msg = str(msg_val) if msg_val else ''
    diag = custom_msg or (('Условие не выполнено: ' + cond_src) if (cond_src and cond_src != 'False') else 'Проверка не прошла.')
    case_obj = {
        'status': 'fail',
        'expr': _ide_clean_expr_label(cond_src) if cond_src != 'False' else '',
        'op': 'bool',
        'actual': _ide_safe_repr(cond_val),
        'expected': 'True',
        'label': custom_msg,
        'diagnosis': diag,
        'structural': bool(is_struct)
    }
    if not is_struct:
        __ide_report__['cases'].append(case_obj)
    else:
        __ide_report__['structuralFail'] = True
    __ide_report__['error'] = {
        'phase': 'assert',
        'excType': 'AssertionError',
        'rawMsg': custom_msg or cond_src,
        'diagnosis': diag,
        'expr': case_obj['expr'],
        'op': 'bool',
        'actual': case_obj['actual'],
        'expected': 'True',
        'structural': bool(is_struct)
    }
    raise _IdeCaseError(diag)

try:

    _g = globals()
    _g['ListNode'] = ListNode
    _g['__ide_chk_cmp__'] = __ide_chk_cmp__
    _g['__ide_chk_bool__'] = __ide_chk_bool__
    if 'User' not in _g:
        class _FakeObjects:
            def aggregate(self, **kw): return {k: 0 for k in kw}
        class User:
            objects = _FakeObjects()
        _g['User'] = User

    if 'sys' in sys.modules and '__main__' in sys.modules:
        _main_d = sys.modules['__main__'].__dict__
        _main_d['ListNode'] = ListNode
        _main_d['User'] = _g['User']

    import cProfile as _cProfile
    _orig_cprof_run = getattr(_cProfile, 'run', None)
    def _cprofile_run(cmd, *a, **kw):
        try:
            pr = _cProfile.Profile()
            pr.runctx(cmd, _g, _g)
            pr.print_stats()
        except:
            if _orig_cprof_run: _orig_cprof_run(cmd, *a, **kw)
    _cProfile.run = _cprofile_run

    import pickle as _pickle
    _orig_dumps = getattr(_pickle, 'dumps', None)
    def _custom_dumps(obj, *a, **kw):
        cls = type(obj)
        if hasattr(cls, '__name__'):
            cname = cls.__name__
            mod_name = getattr(cls, '__module__', 'builtins')
            if mod_name in sys.modules:
                try: setattr(sys.modules[mod_name], cname, cls)
                except: pass
            import builtins as _b
            try: setattr(_b, cname, cls)
            except: pass
        return _orig_dumps(obj, *a, **kw)
    _pickle.dumps = _custom_dumps

    _u_code_obj = None
    try:
        _u_code_obj = compile(__USER_CODE__, '<solution.py>', 'exec')
    except SyntaxError as _se:
        __ide_report__['error'] = _ide_translate_exception(_se, 'syntax', _user_lines, _test_lines)
        __result__ = False
        __message__ = __ide_report__['error']['diagnosis']
        _u_code_obj = None

    if _u_code_obj is not None:
        try:
            exec(_u_code_obj, _g)
        except Exception as _ue:
            __ide_report__['error'] = _ide_translate_exception(_ue, 'user_runtime', _user_lines, _test_lines)
            __result__ = False
            __message__ = __ide_report__['error']['diagnosis']
        else:
            _g['__USER_CODE__'] = __USER_CODE__
            if 'sys' in sys.modules and '__main__' in sys.modules:
                _main_d = sys.modules['__main__'].__dict__
                for _k, _v in list(_g.items()):
                    if not _k.startswith('_'):
                        try: _main_d[_k] = _v
                        except: pass

            try:
                _t_code_obj = _ide_instrument_tests(_t_src)
            except Exception:
                _t_code_obj = compile(_t_src, '<tests>', 'exec')

            try:
                exec(_t_code_obj, _g)
                __ide_report__['passed'] = True
                __result__ = True
                __message__ = 'OK'
            except _IdeCaseError as _ce:
                __result__ = False
                __message__ = str(_ce)
            except Exception as _te:
                __ide_report__['error'] = _ide_translate_exception(_te, 'test_runtime', _user_lines, _test_lines)
                __result__ = False
                __message__ = __ide_report__['error']['diagnosis']

except Exception as _e:

    __result__ = False

    __message__ = type(_e).__name__ + ': ' + str(_e)
    if __ide_report__['error'] is None:
        __ide_report__['error'] = _ide_translate_exception(_e, 'runtime', _user_lines, _test_lines)

def _ide_to_json(v):
    if v is None: return 'null'
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, (int, float)): return str(v)
    if isinstance(v, str):
        bs = chr(92)
        dq = chr(34)
        s = v.replace(bs, bs + bs).replace(dq, bs + dq).replace(chr(10), bs + 'n').replace(chr(13), bs + 'r').replace(chr(9), bs + 't')
        return dq + s + dq
    if isinstance(v, (list, tuple)):
        return '[' + ','.join(_ide_to_json(x) for x in v) + ']'
    if isinstance(v, dict):
        return '{' + ','.join(_ide_to_json(str(k)) + ':' + _ide_to_json(val) for k, val in v.items()) + '}'
    return _ide_to_json(str(v))

try:
    __report_json__ = _ide_to_json(__ide_report__)
except Exception:
    __report_json__ = ''

`;

    runner.runPython(fullTestScript);

    passed = !!runner.globals.get('__result__');

    const msg = String(runner.globals.get('__message__') || '');
    const repRaw = runner.globals.get('__report_json__') || '';
    let reportObj = null;
    if(repRaw){
      try { reportObj = JSON.parse(String(repRaw)); } catch(_pe){ reportObj = null; }
    }
    const rawStdout = buf.trim();
    if(reportObj){
      reportObj.stdout = rawStdout;
    }

    if(!passed){
      const linesOut = [];
      if(reportObj && reportObj.error){
        const er = reportObj.error;
        if(er.phase === 'assert'){
          if(er.diagnosis) linesOut.push(er.diagnosis);
          if(er.expr && !er.structural) linesOut.push('Проверка: ' + er.expr);
          if(!er.structural && er.op && er.op !== 'bool'){
            if(er.op === 'in'){
              linesOut.push('Ваш результат: ' + er.expected);
              linesOut.push('Должно содержать: ' + er.actual);
            } else {
              linesOut.push('Ваш результат: ' + er.actual);
              linesOut.push('Ожидалось: ' + er.expected);
            }
          }
        } else {
          const loc = er.lineno ? (' (строка ' + er.lineno + ')') : '';
          linesOut.push(er.excType + loc + ': ' + (er.diagnosis || er.rawMsg));
          if(er.codeLine) linesOut.push('  ' + (er.lineno || '') + ' | ' + er.codeLine);
          if(er.testLine) linesOut.push('При проверке: ' + er.testLine);
        }
      } else if(msg){
        linesOut.push(msg);
      }
      if(rawStdout) linesOut.push('--- Вывод print ---\n' + rawStdout);
      buf = linesOut.join('\n');
    }

    if(reportObj){
      window.__ideRunReportsByOutput = window.__ideRunReportsByOutput || {};
      const cacheKey = buf.trim() || (passed ? '__PASS__' : '__FAIL__');
      const keys = Object.keys(window.__ideRunReportsByOutput);
      if(keys.length > 30) delete window.__ideRunReportsByOutput[keys[0]];
      window.__ideRunReportsByOutput[cacheKey] = reportObj;
      window.__lastIdeRunReport = reportObj;
    }

    return { passed: passed, output: buf.trim(), report: reportObj };

  }catch(err){

    passed = false;

    buf = String(err);

  }

  return { passed: passed, output: buf.trim(), report: null };

}

// === Zen IDE 2-fail surrender handler (no XP, no solved flag) ===
if (typeof window !== 'undefined' && typeof document !== 'undefined' && !window.__zenSurrenderHandlerBound) {
  window.__zenSurrenderHandlerBound = true;
  document.addEventListener('click', function(ev) {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-zen-surrender-task]') : null;
    if (!btn) return;
    ev.preventDefault();
    const tidRaw = btn.getAttribute('data-zen-surrender-task');
    const tid = Number(tidRaw);
    if (!tidRaw || Number.isNaN(tid)) return;
    const skillId = btn.getAttribute('data-zen-surrender-skill') || '';
    const fails = Math.max(2, Number(btn.getAttribute('data-zen-surrender-fails')) || 2);
    if (!window.__zenSurrenderedTasks || typeof window.__zenSurrenderedTasks !== 'object') {
      window.__zenSurrenderedTasks = {};
    }
    window.__zenSurrenderedTasks[String(tid)] = true;
    if (typeof recordTaskSrsReview === 'function') {
      try {
        recordTaskSrsReview(tid, { skillId: skillId, failedAttempts: fails, usedHelp: true, outcome: 'again', explicitRating: true, fromPracticeReview: (typeof practiceReviewState !== 'undefined' && practiceReviewState && !!practiceReviewState.active) });
      } catch (err) {
        console.error('[zen-surrender] recordTaskSrsReview failed:', err);
      }
    }
    if (typeof render === 'function') {
      try { render(); } catch (err) { console.error('[zen-surrender] render failed:', err); }
    }
    requestAnimationFrame(() => {
      const card = document.querySelector('.zen-solution-card');
      if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}
