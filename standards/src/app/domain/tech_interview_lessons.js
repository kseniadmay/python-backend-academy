import {
  HR_KEYWORD_CARDS,
  HR_NOTES,
  HR_PRACTICE_TASKS,
  HR_SCREENING_PATH,
  TECH_INTERVIEW_STAGES,
  TECH_STAGE_TASK_IDS,
  TECH_STAGE_TASK_TITLES,
} from '../../data/chunks_bridge.js';
import { requestRender } from '../core/app_bus.js';
import { renderHtml } from '../core/html.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, state, techInterviewState } from '../core/store.js';
import {
  buildTiBudgetNudgeHTML,
  formatTiTimerClock,
  getHrStageCards,
  getHrStageFilterKey,
  getTechLessonSteps,
  getTechStageCards,
  isTechIdeTaskSolved,
} from './tech_interview_helpers.js';
import { loadTechInterviewState, propagateTechNoteReadToAcademy } from './tech_interview_srs.js';
import { isCardKnownViaPath } from './tech_interview_sync.js';

export function ensureScheduledEventsState() {
  if (!state.scheduledEvents || !Array.isArray(state.scheduledEvents) || state.scheduledEvents.length === 0) {
    const privEv = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.scheduledEvent) || {};
    state.scheduledEvents = [
      {
        id: privEv.id || 'ev-hr-main',
        title: privEv.title || 'Python Backend Developer (Junior)',
        company: privEv.company || 'Backend-команда (FastAPI / PostgreSQL)',
        type: privEv.type || 'hr',
        date: Date.now() + 48 * 3600 * 1000,
        active: true,
        completed: false,
      },
    ];
  }
  return state.scheduledEvents;
}

export function getActiveScheduledEvent() {
  const events = ensureScheduledEventsState();
  return events.find((x) => x.active && !x.completed) || events[0];
}

export function getHrOverallSprintStats() {
  const readMap = (state && state.hrReadNotes) || {};
  const knownMap = (state && state.hrKnownTerms) || {};
  const solvedMap = (state && state.hrSolvedTasks) || {};
  const totalNotes = HR_NOTES.length;
  const doneNotes = HR_NOTES.filter((n) => readMap[n.id]).length;
  const totalCards = HR_KEYWORD_CARDS.length;
  const doneCards = HR_KEYWORD_CARDS.filter((c) => knownMap[c.id] === true).length;
  const totalTasks = HR_PRACTICE_TASKS.length;
  const doneTasks = HR_PRACTICE_TASKS.filter((t) => solvedMap[t.id]).length;
  const totalUnits = totalNotes + totalCards + totalTasks;
  const doneUnits = doneNotes + doneCards + doneTasks;
  const overallPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
  return {
    readMap,
    knownMap,
    solvedMap,
    totalNotes,
    doneNotes,
    totalCards,
    doneCards,
    totalTasks,
    doneTasks,
    totalUnits,
    doneUnits,
    overallPct,
  };
}

export function getRouteBeadsMaxWindow() {
  return 0;
}

/** @param {Record<string, any>} stage @param {Record<string, any> | null | undefined} ti */
export function getTechLessonResumeStepIdx(stage, ti) {
  const steps = /** @type {any[]} */ (getTechLessonSteps(stage));
  const readMap = (ti && ti.readNotes) || {};
  const readStepsMap = (ti && ti.readSteps) || {};
  const knownMap = (ti && ti.knownCards) || {};
  const firstPending = steps.findIndex((s) => {
    if (s.type === 'theory') return !readMap[stage.id] && !readStepsMap[`${stage.id}:theory:${s.theoryIdx}`];
    if (s.type === 'card') return knownMap[s.card.id] !== true;
    if (s.type === 'ide_task') return !isTechIdeTaskSolved(s.task.id);
    return false;
  });
  return firstPending !== -1 ? firstPending : Math.max(0, steps.length - 1);
}

/** @param {Record<string, any> | null | undefined} tiState @param {Record<string, any> | null | undefined} stObj @param {any[]} steps @param {number} curIdx @param {number} nextIdx */
export function syncTechLessonProgressOnAdvance(tiState, stObj, steps, curIdx, nextIdx) {
  if (!tiState || !stObj || !Array.isArray(steps)) return;
  const curStep = steps[curIdx];
  tiState.readSteps = tiState.readSteps || {};
  if (curStep) {
    if (curStep.type === 'theory') {
      tiState.readSteps[`${stObj.id}:theory:${curStep.theoryIdx}`] = true;
      if (propagateTechNoteReadToAcademy) {
        const cheatItem =
          stObj && Array.isArray(stObj.cheatsheet) && stObj.cheatsheet[curStep.theoryIdx]
            ? stObj.cheatsheet[curStep.theoryIdx]
            : curStep;
        propagateTechNoteReadToAcademy(tiState, stObj, curStep.theoryIdx, cheatItem);
      }
    }
    const allNotesRead = steps.every((s) => {
      if (s.type === 'theory') return Boolean(tiState.readSteps[`${stObj.id}:theory:${s.theoryIdx}`]);
      return true;
    });
    if (allNotesRead) {
      tiState.readNotes = tiState.readNotes || {};
      tiState.readNotes[stObj.id] = true;
    }
  }
  const destStep = steps[nextIdx];
  if (destStep && destStep.type === 'practice') {
    tiState.readSteps[`${stObj.id}:practice`] = true;
    const knownMap = tiState.knownCards || {};
    const stCards = getTechStageCards(stObj.id);
    const stTasks = Array.isArray(/** @type {Record<string, any>} */ (TECH_STAGE_TASK_IDS)[stObj.id])
      ? /** @type {Record<string, any>} */ (TECH_STAGE_TASK_IDS)[stObj.id]
      : [];
    const allCardsDone = stCards.length === 0 || stCards.every((c) => knownMap[c.id] === true);
    const allTasksDone = stTasks.length === 0 || stTasks.every((/** @type {any} */ tid) => isTechIdeTaskSolved(tid));
    if (tiState.readNotes && tiState.readNotes[stObj.id] && allCardsDone && allTasksDone) {
      tiState.completedStages = tiState.completedStages || {};
      tiState.completedStages[stObj.id] = true;
    }
  }
}

/** @param {Record<string, any> | null | undefined} task */
export function getTechTaskTimeBudgetSec(task) {
  if (!task) return 600;
  const sol = String(task.solution || task.code || '');
  const initCode = String(task.initialCode || '');
  const src = sol || initCode;
  const codeLines = src
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('--'));
  const lineCount = codeLines.length;
  const defCount = (src.match(/\bdef\s+/g) || []).length;
  const hasClass = /\bclass\s+[A-Za-z_]/.test(src);

  // Золотая калибровка для подготовки к техсобесу (5 / 10 / 15 мин):
  // 15 мин — крупные классы/сервисы (>=19 значимых строк или >=3 методов)
  if (lineCount >= 19 || defCount >= 3 || (hasClass && defCount >= 3)) return 900;
  // 5 мин — короткие SQL-запросы и одиночные функции (до 8 строк без классов)
  if (lineCount > 0 && lineCount <= 8 && !hasClass && defCount <= 1) return 300;
  // 10 мин — типовые средние задачи (9–18 строк, схемы, зависимости, тесты)
  return 600;
}

/** @param {Record<string, any> | null | undefined} task @param {boolean} [isSolved] */
export function getOrCreateTechTaskTimer(task, isSolved) {
  const store = runtimeCache.tiTaskTimers || (runtimeCache.tiTaskTimers = {});
  const key = String(task && task.id);
  const budgetSec = getTechTaskTimeBudgetSec(task);
  if (!store[key]) {
    store[key] = {
      elapsedSec: 0,
      budgetSec,
      paused: false,
      solved: Boolean(isSolved),
      nudgeDismissed: false,
    };
  } else {
    store[key].budgetSec = budgetSec;
    if (isSolved) store[key].solved = true;
  }
  return store[key];
}

export function ensureTechTaskTimerTicker() {
  if (runtimeCache.tiTaskTimerInterval) return;
  runtimeCache.tiTaskTimerInterval = setInterval(function () {
    if (!globalThis.document || document.visibilityState === 'hidden') return;
    const btn = document.getElementById('ti-ide-timer-btn');
    if (!btn) return;
    const tid = btn.getAttribute('data-ti-timer-toggle');
    if (!tid) return;
    const store = runtimeCache.tiTaskTimers || (runtimeCache.tiTaskTimers = {});
    const rec = store[String(tid)];
    if (!rec || rec.paused || rec.solved) return;
    rec.elapsedSec += 1;
    const elSpan = document.getElementById('ti-ide-timer-elapsed');
    if (elSpan) elSpan.textContent = formatTiTimerClock(rec.elapsedSec);
    if (rec.elapsedSec >= rec.budgetSec) {
      if (!btn.classList.contains('is-over-budget')) {
        btn.classList.add('is-over-budget');
      }
      if (!rec.nudgeDismissed) {
        const slot = document.getElementById('ti-ide-budget-nudge-slot');
        if (slot && !slot.firstElementChild) {
          const hasH = Boolean(document.querySelector('[data-ti-ide-hint]:not([disabled])'));
          const hasC = Boolean(document.querySelector('[data-ti-open-cheat-modal]'));
          renderHtml(slot, buildTiBudgetNudgeHTML(tid, rec.budgetSec, hasH, hasC));
        }
      }
    }
  }, 1000);
}

export function getAllTechInterviewTasksMeta() {
  /** @type {Array<Record<string, any>>} */
  const list = [];
  const stageTaskMap = /** @type {Record<string, any>} */ (TECH_STAGE_TASK_IDS);
  const stageTitleMap = /** @type {Record<number, string>} */ (TECH_STAGE_TASK_TITLES);
  if (stageTaskMap === undefined || !stageTaskMap) return list;
  (TECH_INTERVIEW_STAGES || []).forEach((st) => {
    const ids = Array.isArray(stageTaskMap[st.id]) ? stageTaskMap[st.id] : [];
    const steps = /** @type {any[]} */ (getTechLessonSteps(st));
    const cleanStage = String(st.shortTitle || st.title || '')
      .replace(/^\d+\.\s*/, '')
      .trim();
    ids.forEach((/** @type {any} */ tid) => {
      const numId = Number(tid);
      const tObj = IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID[numId] : null;
      const stepMatch = steps.find((s) => s.type === 'ide_task' && s.task && Number(s.task.id) === numId) || null;
      const title = (tObj && tObj.title) || (stageTitleMap[numId] ? stageTitleMap[numId] : `Задача #${numId}`);
      list.push({
        taskId: numId,
        stage: st,
        stageId: st.id,
        stageNum: st.stepNum,
        stageShort: cleanStage,
        title,
        task: tObj || null,
        solved: isTechIdeTaskSolved(numId),
        theoryIdx: stepMatch && typeof stepMatch.theoryIdx === 'number' ? stepMatch.theoryIdx : -1,
      });
    });
  });
  return list;
}

/** @param {Record<string, any> | null | undefined} [tiState] */
export function getFilteredTechInterviewTasks(tiState) {
  const ti = tiState || techInterviewState || loadTechInterviewState();
  const filter = ti.tasksFilter || 'all';
  const all = getAllTechInterviewTasksMeta();
  if (filter === 'todo') return all.filter((x) => !x.solved);
  if (filter === 'done') return all.filter((x) => x.solved);
  if (filter !== 'all') return all.filter((x) => x.stageId === filter);
  return all;
}

/** @param {Record<string, any>} curNote @param {any[]} orderedNotes @param {number} curIdx */
export function getHrNoteFinalActionMeta(curNote, orderedNotes, curIdx) {
  const curStage =
    HR_SCREENING_PATH !== undefined
      ? HR_SCREENING_PATH.find((st) => st.noteIds && st.noteIds.includes(curNote.id))
      : null;
  const isLastNoteInStage = Boolean(
    curStage && curStage.noteIds && curStage.noteIds[curStage.noteIds.length - 1] === curNote.id
  );
  const stCards = curStage ? getHrStageCards(curStage) : [];
  if (isLastNoteInStage && stCards.length > 0) {
    return {
      attrName: 'data-hr-finish-to-cards',
      attrVal: getHrStageFilterKey(curStage),
      label: `К карточкам (${stCards.length})`,
    };
  }
  if (curIdx < orderedNotes.length - 1) {
    return {
      attrName: 'data-hr-next-note',
      attrVal: 'true',
      label: 'Следующий конспект',
    };
  }
  return {
    attrName: 'data-hr-finish-to-cards',
    attrVal: 'all',
    label: 'К карточкам',
  };
}

/** @param {boolean} [forceReshuffle] */
export function getHrTermPoolCards(forceReshuffle) {
  const filter = mockInterviewState.hrTermFilter || 'all';
  const allCards = HR_KEYWORD_CARDS || [];
  const knownMap = state.hrKnownTerms || {};
  const ratingsMap = state.hrTermRatings || {};
  const weakCards = allCards.filter((c) => knownMap[c.id] === false || (ratingsMap[c.id] && ratingsMap[c.id] <= 2));
  const activeCats = filter && filter !== 'all' && filter !== 'weak' ? filter.split(',') : [];
  let baseCards = allCards;
  if (filter === 'weak') {
    baseCards = weakCards;
  } else if (activeCats.length > 0) {
    const activeCatSet = new Set(activeCats);
    baseCards = allCards.filter((c) => activeCatSet.has(c.cat));
  }
  const hidePath = !!mockInterviewState.hrHidePathKnown;
  if (hidePath) {
    baseCards = baseCards.filter((c) => !isCardKnownViaPath(c));
  }
  const baseIds = baseCards.map((c) => c.id);
  const prevOrder = Array.isArray(mockInterviewState.hrTermOrder) ? mockInterviewState.hrTermOrder : null;
  const prevOrderSet = prevOrder ? new Set(prevOrder) : null;
  const needRebuild =
    forceReshuffle ||
    mockInterviewState.hrTermOrderFilter !== filter ||
    !!mockInterviewState.hrTermHidePathOrder !== hidePath ||
    !prevOrder ||
    !prevOrderSet ||
    prevOrder.length !== baseIds.length ||
    baseIds.some((id) => !prevOrderSet.has(id));
  if (needRebuild) {
    const shuffled = baseIds.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }
    mockInterviewState.hrTermOrder = shuffled;
    mockInterviewState.hrTermOrderFilter = filter;
    mockInterviewState.hrTermHidePathOrder = hidePath;
  }
  /** @type {Record<string, any>} */
  const byId = {};
  baseCards.forEach((c) => {
    byId[c.id] = c;
  });
  return (mockInterviewState.hrTermOrder || []).map((id) => byId[id]).filter(Boolean);
}

export function ensureEventsModal() {
  let el = document.getElementById('events-modal-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'events-modal-overlay';
    el.className = 'modal-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Управление собеседованиями');
    el.style.display = 'none';
    document.body.appendChild(el);
  }
  return el;
}

export function initAuthStatusDefaults() {
  runtimeCache.authStatus = runtimeCache.authStatus || {
    checked: false,
    authenticated: false,
    site_lock_enabled: false,
    has_private_profile: false,
  };

  runtimeCache.privateProfileData = runtimeCache.privateProfileData || null;
}

export function bindTechInterviewBeadsResize() {
  if (globalThis.window && !runtimeCache.tiBeadsResizeBound && 'addEventListener' in window) {
    runtimeCache.tiBeadsResizeBound = true;
    let _lastTiMobBeads = window.innerWidth <= 640;
    window.addEventListener(
      'resize',
      () => {
        const nowMob = window.innerWidth <= 640;
        if (nowMob !== _lastTiMobBeads) {
          _lastTiMobBeads = nowMob;
          const isTiLesson =
            techInterviewState && techInterviewState.activeMode === 'tech' && techInterviewState.subView === 'lesson';
          const isSkillLesson = Boolean(document.getElementById('radar-dots-necklace'));
          if (isTiLesson || isSkillLesson) {
            requestRender();
          }
        }
      },
      { passive: true }
    );
  }
}
