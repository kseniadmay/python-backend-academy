import { HR_KEYWORD_CARDS, HR_PITCH_TEMPLATE, HR_PITCH_TEMPLATE_MALE } from '../../data/hr_screening_data.js';
import { TECH_INTERVIEW_CARDS, TECH_INTERVIEW_STAGES, TECH_STAGE_TASK_IDS } from '../../data/tech_interview_data.js';
import { playSound } from '../core/audio.js';
import { TECH_INTERVIEW_THEORY_REV, TI_TURBO_SRS_MS } from '../core/constants.js';
import { saveState } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState, sanitizeCardKey } from '../core/state_sanitize.js';
import { mockInterviewState, state, techInterviewState } from '../core/store.js';
import { renderTiTopInstant } from '../core/sync.js';
import { addDaysToDateKey, dateIsoKey } from '../core/time_and_streak.js';
import { showToast } from '../ui/effects.js';
import { buildTechTheoryErrorReasonText, resolveTechTheoryTarget } from '../views/tech_interview_view.js';
import { getTechLessonSteps, isTechIdeTaskSolved } from './tech_interview_lessons.js';
import {
  hasTechTheoryErrorTrigger,
  loadTechInterviewState,
  sanitizeTechInterviewState,
  saveTechInterviewState,
} from './tech_interview_srs.js';

export function syncTechTheorySrsFromTaskEvent(tiState, taskId, outcome, fallbackStageId, fallbackTheoryIdx) {
  if (!tiState || taskId === null || typeof taskId === 'undefined' || taskId === '') return null;
  const target = resolveTechTheoryTarget('task', taskId, fallbackStageId, fallbackTheoryIdx);
  if (!target) return null;
  tiState.srs = tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const key = target.theoryKey;
  const tidStr = String(taskId);
  const now = Date.now();

  if (outcome === 'good' || outcome === 'easy') {
    const entry = tiState.srs[key];
    if (!entry) return { triggered: false, newlyTriggered: false, healed: false, theoryKey: key };
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.filter((k) => k !== tidStr) : [];
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.updatedAt = now;
    const stillTriggered = failedCards.length > 0 || failedTasks.length > 0 || pressure >= 1.0;
    if (!stillTriggered) {
      entry.errorTriggered = false;
      entry.nextDue = 0;
    }
    return { triggered: !!entry.errorTriggered, newlyTriggered: false, healed: !stillTriggered, theoryKey: key };
  }

  if (outcome === 'again' || outcome === 'hard' || outcome === 'fail') {
    let entry = tiState.srs[key];
    if (!entry || typeof entry !== 'object') {
      entry = {
        grade: outcome === 'fail' ? 'again' : outcome,
        reps: 0,
        lapses: 0,
        intervalMs: TI_TURBO_SRS_MS.min10,
        nextDue: now,
        failedCards: [],
        partialCards: [],
        failedTasks: [],
        pressure: 0,
        errorTriggered: false,
        updatedAt: now,
      };
      tiState.srs[key] = entry;
    }
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    if (!failedTasks.includes(tidStr)) failedTasks.push(tidStr);
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    const wasTriggered = !!entry.errorTriggered;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.errorTriggered = true;
    entry.nextDue = now;
    entry.grade = outcome === 'fail' ? 'again' : outcome;
    entry.updatedAt = now;
    return { triggered: true, newlyTriggered: !wasTriggered, healed: false, theoryKey: key };
  }
  return null;
}

export function collectTechTurboSrsDue(tiState) {
  const srsMap = tiState && tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const now = Date.now();
  const due = [];
  const upcoming = [];
  let totalScheduled = 0;
  let nextUpcoming = 0;

  (TECH_INTERVIEW_STAGES || []).forEach((st) => {
    const steps = getTechLessonSteps(st);
    steps.forEach((s, sIdx) => {
      let key = '';
      let kind = '';
      let title = '';
      let taskId = null;
      if (s.type === 'theory') {
        key = `theory:${st.id}:${s.theoryIdx}`;
        kind = 'theory';
        title = s.title || 'Конспект';
      } else if (s.type === 'card' && s.card) {
        key = `card:${s.card.id}`;
        kind = 'card';
        title = String(s.card.q || 'Карточка')
          .replace(/<[^>]+>/g, '')
          .replace(/`+/g, '')
          .trim();
      } else if (s.type === 'ide_task' && s.task) {
        key = `task:${s.task.id}`;
        kind = 'task';
        taskId = Number(s.task.id);
        title = s.task.title || 'Задача IDE';
      } else {
        return;
      }
      const entry = srsMap[key];
      if (!entry || !entry.nextDue) return;
      if (kind === 'theory' && !hasTechTheoryErrorTrigger(entry)) return;
      totalScheduled += 1;
      const payload = {
        stageId: st.id,
        stageNum: st.stepNum,
        stepIdx: sIdx,
        kind,
        key,
        taskId,
        title: title,
        nextDue: entry.nextDue,
        reasonText: kind === 'theory' ? buildTechTheoryErrorReasonText(entry) : '',
      };
      if (entry.nextDue <= now) {
        due.push(payload);
      } else {
        upcoming.push(payload);
        if (!nextUpcoming || entry.nextDue < nextUpcoming) {
          nextUpcoming = entry.nextDue;
        }
      }
    });
  });

  due.sort((a, b) => a.nextDue - b.nextDue);
  upcoming.sort((a, b) => a.nextDue - b.nextDue);
  return { due, upcoming, totalScheduled, nextUpcoming, now };
}

export function advanceTechSrsStream(tiState) {
  const ti = tiState || techInterviewState || loadTechInterviewState();
  const info = collectTechTurboSrsDue(ti);
  if (!info.due.length) {
    ti._fromSrsQueue = false;
    ti._srsStreamTotal = 0;
    ti._srsStreamDone = 0;
    ti.subView = 'path';
    ti.lessonSectionIdx = 0;
    ti.lessonChunkIdx = 0;
    ti.cardFlipped = false;
    saveTechInterviewState(ti);
    showToast('Вся очередь повторения пройдена', 'success');
    playSound('success');
    renderTiTopInstant();
    return;
  }
  const nextItem = info.due[0];
  const openNext = () => {
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === nextItem.stageId) || TECH_INTERVIEW_STAGES[0];
    let targetIdx = nextItem.stepIdx;
    if (nextItem.kind === 'task' && nextItem.taskId !== null) {
      const stepsNow = getTechLessonSteps(stObj);
      const foundIdx = stepsNow.findIndex(
        (s) => s.type === 'ide_task' && s.task && Number(s.task.id) === nextItem.taskId
      );
      if (foundIdx >= 0) targetIdx = foundIdx;
    }
    ti.subView = 'lesson';
    ti.lessonStageId = nextItem.stageId;
    ti.lessonStepIdx = Math.max(0, targetIdx);
    ti.lessonSectionIdx = 0;
    ti.lessonChunkIdx = 0;
    ti.cardFlipped = false;
    ti._fromSrsQueue = true;
    saveTechInterviewState(ti);
    renderTiTopInstant();
  };
  if (
    nextItem.kind === 'task' &&
    nextItem.taskId !== null &&
    (!runtimeCache.ideTasksReady || !IDE_TASKS_BY_ID || !IDE_TASKS_BY_ID[nextItem.taskId])
  ) {
    ensureIdeTasksLoaded().then(openNext).catch(openNext);
  } else {
    openNext();
  }
}

export function mergeTechInterviewStates(baseRaw, incomingRaw) {
  const a = sanitizeTechInterviewState(baseRaw);
  const b = sanitizeTechInterviewState(incomingRaw);
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  const merged = Object.assign({}, bNewer ? b : a);
  const maxRev = Math.max(a.theoryRev || 0, b.theoryRev || 0, TECH_INTERVIEW_THEORY_REV);
  const useATheory = (a.theoryRev || 0) === maxRev;
  const useBTheory = (b.theoryRev || 0) === maxRev;
  merged.theoryRev = maxRev;

  merged.completedStages = {};
  if (useATheory) {
    Object.keys(a.completedStages || {}).forEach((k) => {
      if (a.completedStages[k]) merged.completedStages[k] = true;
    });
  }
  if (useBTheory) {
    Object.keys(b.completedStages || {}).forEach((k) => {
      if (b.completedStages[k]) merged.completedStages[k] = true;
    });
  }

  merged.readNotes = {};
  if (useATheory) {
    Object.keys(a.readNotes || {}).forEach((k) => {
      if (a.readNotes[k]) merged.readNotes[k] = true;
    });
  }
  if (useBTheory) {
    Object.keys(b.readNotes || {}).forEach((k) => {
      if (b.readNotes[k]) merged.readNotes[k] = true;
    });
  }

  merged.readTheorySections = {};
  if (useATheory) {
    Object.keys(a.readTheorySections || {}).forEach((k) => {
      if (a.readTheorySections[k]) merged.readTheorySections[k] = true;
    });
  }
  if (useBTheory) {
    Object.keys(b.readTheorySections || {}).forEach((k) => {
      if (b.readTheorySections[k]) merged.readTheorySections[k] = true;
    });
  }

  merged.readSteps = {};
  Object.keys(a.readSteps || {}).forEach((k) => {
    if (!a.readSteps[k]) return;
    if (String(k).includes(':theory:') && !useATheory) return;
    merged.readSteps[k] = true;
  });
  Object.keys(b.readSteps || {}).forEach((k) => {
    if (!b.readSteps[k]) return;
    if (String(k).includes(':theory:') && !useBTheory) return;
    merged.readSteps[k] = true;
  });

  merged.xpAwardedTheory = Object.assign({}, a.xpAwardedTheory || {});
  Object.keys(b.xpAwardedTheory || {}).forEach((k) => {
    if (b.xpAwardedTheory[k]) merged.xpAwardedTheory[k] = true;
  });

  merged.srs = {};
  Object.keys(a.srs || {}).forEach((k) => {
    if (String(k).startsWith('theory:') && !useATheory) return;
    merged.srs[k] = a.srs[k];
  });
  Object.keys(b.srs || {}).forEach((k) => {
    if (String(k).startsWith('theory:') && !useBTheory) return;
    merged.srs[k] = b.srs[k];
  });

  merged.knownCards = Object.assign({}, a.knownCards || {}, b.knownCards || {});
  Object.keys(a.knownCards || {}).forEach((k) => {
    if (a.knownCards[k] === true && !(b.knownCards && b.knownCards[k] === true && bNewer)) {
      if (!(b.knownCards && Object.prototype.hasOwnProperty.call(b.knownCards, k) && bNewer)) {
        merged.knownCards[k] = true;
      }
    }
  });
  merged.cardRatings = Object.assign({}, a.cardRatings || {}, b.cardRatings || {});
  merged.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0) || Date.now();
  return sanitizeTechInterviewState(merged);
}

export function resetInterviewToPathRoot(nextMode) {
  const tiSt = techInterviewState ? techInterviewState : loadTechInterviewState();
  if (tiSt) {
    if (nextMode === 'tech' || nextMode === 'hr') {
      tiSt.activeMode = nextMode;
    }
    tiSt.subView = 'path';
    tiSt.sprintFinished = false;
    saveTechInterviewState(tiSt);
  }
  if (mockInterviewState) {
    mockInterviewState.tab = 'hr';
    mockInterviewState.hrSubTab = 'path';
  }
}

export function getHrStageCardCats(st) {
  return st && Array.isArray(st.cardCats) && st.cardCats.length ? st.cardCats : st && st.cardCat ? [st.cardCat] : [];
}

export function getHrStageCards(st) {
  if (st && Array.isArray(st.cardIds) && st.cardIds.length) {
    return HR_KEYWORD_CARDS.filter((c) => st.cardIds.includes(c.id));
  }
  const cats = getHrStageCardCats(st);
  return HR_KEYWORD_CARDS.filter((c) => cats.includes(c.cat));
}

export function getHrStageFilterKey(st) {
  return getHrStageCardCats(st).join(',');
}

export function getTechStageCards(stageId) {
  return TECH_INTERVIEW_CARDS.filter((c) => c.stageId === stageId);
}

export function getTechInterviewStats() {
  const ti = techInterviewState || loadTechInterviewState();
  const knownMap = ti.knownCards || {};
  const readNotesMap = ti.readNotes || {};
  const completedStagesMap = ti.completedStages || {};
  const totalCards = TECH_INTERVIEW_CARDS.length;
  const doneCards = TECH_INTERVIEW_CARDS.filter((c) => knownMap[c.id] === true).length;
  const weakCount = TECH_INTERVIEW_CARDS.filter((c) => knownMap[c.id] === false).length;
  const totalNotes = TECH_INTERVIEW_STAGES.length;
  const doneNotes = TECH_INTERVIEW_STAGES.filter((st) => !!readNotesMap[st.id]).length;
  const totalStages = TECH_INTERVIEW_STAGES.length;
  const doneStages = TECH_INTERVIEW_STAGES.filter((st) => {
    if (completedStagesMap[st.id]) return true;
    const stCards = getTechStageCards(st.id);
    const stTasks = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const stTasksDone =
      stTasks.length === 0 || stTasks.every((tid) => (isTechIdeTaskSolved ? isTechIdeTaskSolved(tid) : false));
    return !!readNotesMap[st.id] && stCards.length > 0 && stCards.every((c) => knownMap[c.id] === true) && stTasksDone;
  }).length;
  let totalTasks = 0;
  let doneTasks = 0;
  let nextTaskStageId = '';
  let nextTaskId = null;
  if (TECH_STAGE_TASK_IDS) {
    TECH_INTERVIEW_STAGES.forEach((st) => {
      const ids = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
      ids.forEach((tid) => {
        totalTasks += 1;
        const solved = isTechIdeTaskSolved(tid);
        if (solved) {
          doneTasks += 1;
        } else if (nextTaskId === null) {
          nextTaskStageId = st.id;
          nextTaskId = tid;
        }
      });
    });
    if (nextTaskId === null) {
      for (let i = 0; i < TECH_INTERVIEW_STAGES.length; i++) {
        const ids = Array.isArray(TECH_STAGE_TASK_IDS[TECH_INTERVIEW_STAGES[i].id])
          ? TECH_STAGE_TASK_IDS[TECH_INTERVIEW_STAGES[i].id]
          : [];
        if (ids.length > 0) {
          nextTaskStageId = TECH_INTERVIEW_STAGES[i].id;
          nextTaskId = ids[0];
          break;
        }
      }
    }
  }
  const totalUnits = totalCards + totalNotes + totalTasks;
  const doneUnits = doneCards + doneNotes + doneTasks;
  const unitsPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
  const stagesPct = totalStages > 0 ? Math.round((doneStages / totalStages) * 100) : 0;
  const overallPct = Math.max(unitsPct, stagesPct);
  return {
    knownMap,
    readNotesMap,
    completedStagesMap,
    totalCards,
    doneCards,
    weakCount,
    totalNotes,
    doneNotes,
    totalTasks,
    doneTasks,
    nextTaskStageId,
    nextTaskId,
    totalStages,
    doneStages,
    totalUnits,
    doneUnits,
    overallPct,
  };
}

export function getTechInterviewPoolCards(forceReshuffle) {
  const ti = techInterviewState || loadTechInterviewState();
  const filter = ti.selectedStageId || 'all';
  const knownMap = ti.knownCards || {};
  let baseCards = TECH_INTERVIEW_CARDS;
  if (filter === 'weak') {
    baseCards = TECH_INTERVIEW_CARDS.filter((c) => knownMap[c.id] === false);
  } else if (filter !== 'all') {
    baseCards = TECH_INTERVIEW_CARDS.filter((c) => c.stageId === filter);
  }
  const hidePath = !!ti.hidePathKnown;
  if (hidePath) {
    baseCards = baseCards.filter((c) => !isCardKnownViaPath(c));
  }
  const baseIds = baseCards.map((c) => c.id);
  const needRebuild =
    forceReshuffle ||
    ti.cardOrderFilter !== filter ||
    !!ti.cardOrderHidePath !== hidePath ||
    !Array.isArray(ti.cardOrder) ||
    ti.cardOrder.length !== baseIds.length ||
    baseIds.some((id) => !ti.cardOrder.includes(id));
  if (needRebuild) {
    const nextOrder = forceReshuffle ? baseIds.slice() : baseIds.slice();
    if (forceReshuffle) {
      for (let i = nextOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = nextOrder[i];
        nextOrder[i] = nextOrder[j];
        nextOrder[j] = tmp;
      }
    }
    ti.cardOrder = nextOrder;
    ti.cardOrderFilter = filter;
    ti.cardOrderHidePath = hidePath;
    saveTechInterviewState(ti);
  }
  const byId = {};
  baseCards.forEach((c) => {
    byId[c.id] = c;
  });
  return ti.cardOrder.map((id) => byId[id]).filter(Boolean);
}

export let _interviewSyncIndex = null;

export function invalidateInterviewSyncIndex() {
  _interviewSyncIndex = null;
}

export function _normalizeSyncCardKey(cardKey) {
  if (typeof cardKey !== 'string' || !cardKey) return '';
  return sanitizeCardKey(cardKey);
}

export function isPathCardKnown(cardKey) {
  const k = _normalizeSyncCardKey(cardKey);
  if (!k || state === undefined || !state) return false;
  const ratings = state.cardRatings;
  if (ratings && typeof ratings === 'object' && Number(ratings[k]) >= 3) return true;
  const srs = state.cardSrs;
  if (srs && typeof srs === 'object' && srs[k] && Number(srs[k].lastGrade) >= 3) return true;
  return false;
}

export function isCardKnownViaPath(card) {
  if (!card || !Array.isArray(card.syncCardKeys) || card.syncCardKeys.length === 0) return false;
  return card.syncCardKeys.some((k) => isPathCardKnown(k));
}

export function _getInterviewSyncIndex() {
  if (_interviewSyncIndex) return _interviewSyncIndex;
  const idx = Object.create(null);
  const addList = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach((card) => {
      if (!card || !card.id || !Array.isArray(card.syncCardKeys)) return;
      card.syncCardKeys.forEach((rawKey) => {
        const k = _normalizeSyncCardKey(rawKey);
        if (!k) return;
        if (!idx[k]) idx[k] = [];
        if (!idx[k].includes(card.id)) idx[k].push(card.id);
      });
    });
  };
  if (HR_KEYWORD_CARDS !== undefined) addList(HR_KEYWORD_CARDS);
  if (TECH_INTERVIEW_CARDS !== undefined) addList(TECH_INTERVIEW_CARDS);
  _interviewSyncIndex = idx;
  return idx;
}

export function getPathCardInterviewSync(cardKey) {
  const k = _normalizeSyncCardKey(cardKey);
  if (!k) return false;
  const idx = _getInterviewSyncIndex();
  const linkedIds = idx[k];
  if (!Array.isArray(linkedIds) || linkedIds.length === 0) return false;
  const hrKnown = state && state.hrKnownTerms && typeof state.hrKnownTerms === 'object' ? state.hrKnownTerms : null;
  const tiKnown =
    techInterviewState && techInterviewState.knownCards && typeof techInterviewState.knownCards === 'object'
      ? techInterviewState.knownCards
      : null;
  return linkedIds.some((id) => Boolean((hrKnown && hrKnown[id] === true) || (tiKnown && tiKnown[id] === true)));
}

export function propagateInterviewKnownToPath(card) {
  if (!card || !Array.isArray(card.syncCardKeys) || card.syncCardKeys.length === 0) return false;
  if (state === undefined || !state) return false;
  ensureExtendedState();
  state.cardRatings = state.cardRatings || {};
  state.cardSrs = state.cardSrs || {};
  const todayStr = dateIsoKey();
  const dueStr = addDaysToDateKey(todayStr, 3);
  let changed = false;
  card.syncCardKeys.forEach((rawKey) => {
    const k = _normalizeSyncCardKey(rawKey);
    if (!k) return;
    const alreadyKnown =
      Number(state.cardRatings[k]) >= 3 || (state.cardSrs[k] && Number(state.cardSrs[k].lastGrade) >= 3);
    if (alreadyKnown) return;
    state.cardRatings[k] = 3;
    state.cardSrs[k] = {
      reps: 1,
      interval: 3,
      ease: 2.5,
      lapses: 0,
      lastReview: todayStr,
      dueDate: dueStr,
      lastGrade: 3,
      reviewedAt: Date.now(),
      syncedFrom: 'interview',
    };
    changed = true;
  });
  if (changed) saveState(state);
  return changed;
}

export function getHrPitchTemplate(isMale) {
  const p = runtimeCache.privateProfileData;
  if (isMale) {
    return p && p.pitchTemplateMale ? p.pitchTemplateMale : HR_PITCH_TEMPLATE_MALE;
  }
  return p && p.pitchTemplate ? p.pitchTemplate : HR_PITCH_TEMPLATE;
}

export function getHrOfferSalary() {
  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
  return mockInterviewState.hrOfferSalary || ui.defaultOfferSalary || 85000;
}

export function getHrOfferSalaryPhrase(salary) {
  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
  const s = (salary !== undefined ? salary : getHrOfferSalary()).toLocaleString('ru-RU');
  if (ui.offerSalaryPhrasePrefix) {
    return `${ui.offerSalaryPhrasePrefix} ${s} ${ui.offerSalaryPhraseSuffix || ''}`.trim();
  }
  return `Я ориентируюсь на вилку от ${s} рублей на руки на испытательный срок, с возможностью пересмотра по результатам его прохождения.`;
}
