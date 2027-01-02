/**
 * Базовые чистые хелперы, резолверы теории, шагов урока и таймера техсобеса (слой T0).
 */

import {
  HR_KEYWORD_CARDS,
  TECH_INTERVIEW_CARDS,
  TECH_INTERVIEW_STAGES,
  TECH_STAGE_LESSON_PLAN,
  TECH_STAGE_TASK_IDS,
  TECH_STAGE_TASK_TITLES,
} from '../../data/chunks_bridge.js';
import { TI_TURBO_SRS_MS } from '../core/constants.js';
import { html } from '../core/html.js';
import { getIdeSolvedMap } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { state } from '../core/store.js';

/** @param {number} ts */
export function formatDatetimeLocal(ts) {
  const d = new Date(ts);
  /** @param {number} n */
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const MM = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
}

/** @param {number} ms */
export function formatTiTurboInterval(ms) {
  const m = Math.round(ms / 60000);
  if (m < 60) return `${Math.max(1, m)} мин`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ч`;
  const d = Math.round(h / 24);
  return `${d} дн.`;
}

/** @param {number | string} sec */
export function formatTiTimerClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

/**
 * @param {number | string} taskId
 * @param {number} budgetSec
 * @param {boolean} hasHints
 * @param {boolean} hasCheat
 */
export function buildTiBudgetNudgeHTML(taskId, budgetSec, hasHints, hasCheat) {
  const mins = Math.round((Number(budgetSec) || 900) / 60);
  return html`<div class="ti-ide-budget-nudge" data-ti-budget-nudge="${taskId}"><span>Бюджет времени (${mins} мин) вышел – самое время взять подсказку Сократа или заглянуть в абзац конспекта.</span><div class="ti-ide-budget-nudge__actions">${hasHints ? html`<button type="button" class="ti-ide-budget-nudge__btn" data-ti-nudge-hint="1">Подсказка</button>` : ''}${hasCheat ? html`<button type="button" class="ti-ide-budget-nudge__btn" data-ti-nudge-note="1">Абзац</button>` : ''}<button type="button" class="ti-ide-budget-nudge__close" data-ti-nudge-dismiss="${taskId}" title="Скрыть напоминание" aria-label="Скрыть напоминание">✕</button></div></div>`;
}

/**
 * @param {string} itemType
 * @param {string | number | null | undefined} itemId
 * @param {string=} fallbackStageId
 * @param {number=} fallbackTheoryIdx
 */
export function resolveTechTheoryTarget(itemType, itemId, fallbackStageId, fallbackTheoryIdx) {
  const stages = Array.isArray(TECH_INTERVIEW_STAGES) ? TECH_INTERVIEW_STAGES : [];
  if (fallbackStageId && typeof fallbackTheoryIdx === 'number' && fallbackTheoryIdx >= 0) {
    const fbStage = stages.find((s) => s && s.id === fallbackStageId);
    if (fbStage && Array.isArray(fbStage.cheatsheet) && fbStage.cheatsheet[fallbackTheoryIdx]) {
      return {
        stageId: fbStage.id,
        theoryIdx: fallbackTheoryIdx,
        theoryKey: `theory:${fbStage.id}:${fallbackTheoryIdx}`,
      };
    }
  }
  /** @type {Record<string, import('../types.d.ts').TechStageLessonSlot[]>} */
  const planMap = TECH_STAGE_LESSON_PLAN ? TECH_STAGE_LESSON_PLAN : {};
  if (itemType === 'card' && itemId) {
    const cid = String(itemId);
    for (let i = 0; i < stages.length; i++) {
      const st = stages[i];
      const plan = Array.isArray(planMap[st.id]) ? planMap[st.id] : [];
      for (let idx = 0; idx < plan.length; idx++) {
        const slot = plan[idx];
        if (slot && Array.isArray(slot.cards) && slot.cards.includes(cid)) {
          if (Array.isArray(st.cheatsheet) && st.cheatsheet[idx]) {
            return { stageId: st.id, theoryIdx: idx, theoryKey: `theory:${st.id}:${idx}` };
          }
        }
      }
    }
  }
  if (itemType === 'task' && itemId !== null && typeof itemId !== 'undefined' && itemId !== '') {
    const tid = Number(itemId);
    if (!Number.isNaN(tid)) {
      for (let i = 0; i < stages.length; i++) {
        const st = stages[i];
        const plan = Array.isArray(planMap[st.id]) ? planMap[st.id] : [];
        for (let idx = 0; idx < plan.length; idx++) {
          const slot = plan[idx];
          if (slot && Array.isArray(slot.tasks) && slot.tasks.some((x) => Number(x) === tid)) {
            if (Array.isArray(st.cheatsheet) && st.cheatsheet[idx]) {
              return { stageId: st.id, theoryIdx: idx, theoryKey: `theory:${st.id}:${idx}` };
            }
          }
        }
      }
    }
  }
  return null;
}

/**
 * @param {import('../types.d.ts').TechInterviewState | null | undefined} tiState
 * @param {string} theoryKey
 * @param {string} action
 */
export function resolveTechTheorySrsReview(tiState, theoryKey, action) {
  if (!tiState || !theoryKey) return null;
  tiState.srs = tiState.srs && typeof tiState.srs === 'object' ? tiState.srs : {};
  const prev = tiState.srs[theoryKey] || {};
  const now = Date.now();
  if (action === 'done') {
    tiState.srs[theoryKey] = {
      grade: 'good',
      reps: (Number(prev.reps) || 0) + 1,
      lapses: Number(prev.lapses) || 0,
      intervalMs: 0,
      nextDue: 0,
      failedCards: [],
      partialCards: [],
      failedTasks: [],
      pressure: 0,
      errorTriggered: false,
      updatedAt: now,
    };
    return tiState.srs[theoryKey];
  }
  tiState.srs[theoryKey] = {
    grade: 'again',
    reps: 0,
    lapses: (Number(prev.lapses) || 0) + 1,
    intervalMs: TI_TURBO_SRS_MS.min10,
    nextDue: now + TI_TURBO_SRS_MS.min10,
    failedCards: Array.isArray(prev.failedCards) ? prev.failedCards.slice() : [],
    partialCards: Array.isArray(prev.partialCards) ? prev.partialCards.slice() : [],
    failedTasks: Array.isArray(prev.failedTasks) ? prev.failedTasks.slice() : [],
    pressure: Math.max(1.0, Number(prev.pressure) || 1.0),
    errorTriggered: true,
    updatedAt: now,
  };
  return tiState.srs[theoryKey];
}

/** @param {import('../types.d.ts').TechTurboSrsEntry | null | undefined} entry */
export function buildTechTheoryErrorReasonText(entry) {
  if (!entry || typeof entry !== 'object') return 'Разбор ошибок';
  const fc =
    (Array.isArray(entry.failedCards) ? entry.failedCards.length : 0) +
    (Array.isArray(entry.partialCards) ? entry.partialCards.length : 0);
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const parts = [];
  if (fc > 0) parts.push(`карточек: ${fc}`);
  if (ft > 0) parts.push(`задач: ${ft}`);
  return parts.length ? `Разбор ошибок · ${parts.join(', ')}` : 'Разбор ошибок';
}

/** @param {import('../types.d.ts').TechInterviewStageObj | null | undefined} st */
export function getHrStageCardCats(st) {
  return st && Array.isArray(st.cardCats) && st.cardCats.length ? st.cardCats : st?.cardCat ? [st.cardCat] : [];
}

/** @param {import('../types.d.ts').TechInterviewStageObj | null | undefined} st */
export function getHrStageCards(st) {
  if (st && Array.isArray(st.cardIds) && st.cardIds.length) {
    const ids = st.cardIds;
    return HR_KEYWORD_CARDS.filter((c) => ids.includes(c.id));
  }
  const cats = getHrStageCardCats(st);
  return HR_KEYWORD_CARDS.filter((c) => cats.includes(c.cat));
}

/** @param {import('../types.d.ts').TechInterviewStageObj | null | undefined} st */
export function getHrStageFilterKey(st) {
  return getHrStageCardCats(st).join(',');
}

/** @param {string} stageId */
export function getTechStageCards(stageId) {
  return TECH_INTERVIEW_CARDS.filter((c) => c.stageId === stageId);
}

/** @param {number | string} tid */
export function isTechIdeTaskSolved(tid) {
  if (getIdeSolvedMap) {
    const sm = getIdeSolvedMap();
    if (sm && (sm[tid] === 'solved' || sm[String(tid)] === 'solved')) return true;
  }
  if (state) {
    if (
      Array.isArray(state.completedTasks) &&
      (state.completedTasks.includes(tid) ||
        state.completedTasks.includes(Number(tid)) ||
        state.completedTasks.includes(String(tid)))
    )
      return true;
    if (/** @type {Record<string, unknown> | undefined} */ (state.ideSolved)?.[tid]) return true;
    const solvedObj = state.solvedTasks;
    if (solvedObj && !Array.isArray(solvedObj) && solvedObj[tid]) return true;
  }
  return false;
}

/** @param {string} stageId */
function getTechStageTasks(stageId) {
  const ids = /** @type {Record<string, number[]>} */ (TECH_STAGE_TASK_IDS)[stageId] || [];
  const titles = /** @type {Record<string, string>} */ (TECH_STAGE_TASK_TITLES);
  return ids.map((id, idx) => {
    if (IDE_TASKS_BY_ID?.[id]) {
      return IDE_TASKS_BY_ID[id];
    }
    const fallbackTitle = titles[id] ? titles[id] : `Задача ${idx + 1}`;
    return { id, title: fallbackTitle, topic: '', desc: '', initialCode: '', _unavailable: true };
  });
}

/** @param {import('../types.d.ts').TechInterviewStageObj | null | undefined} stage */
export function getTechLessonSteps(stage) {
  if (!stage) return [];
  /** @type {import('../types.d.ts').TechLessonStep[]} */
  const steps = [];
  const cheats = stage.cheatsheet || [];
  const theoryTotal = cheats.length;
  const stId = stage?.id || '';
  const stCards = getTechStageCards(stId);
  const stTasks = getTechStageTasks(stId);
  /** @type {Record<string, import('../types.d.ts').TechInterviewCardObj>} */
  const cardsById = {};
  stCards.forEach((c) => {
    if (c?.id) cardsById[c.id] = c;
  });
  /** @type {Record<number, import('../types.d.ts').IdeTaskObj>} */
  const tasksById = {};
  stTasks.forEach((t) => {
    if (t && t.id !== undefined) tasksById[Number(t.id)] = t;
  });

  const plan =
    /** @type {Record<string, import('../types.d.ts').TechStageLessonSlot[]>} */ (TECH_STAGE_LESSON_PLAN)[stId] || [];
  const usedCards = new Set();
  const usedTasks = new Set();
  let cardCursor = 0;
  let taskCursor = 0;

  cheats.forEach((item, idx) => {
    steps.push({
      type: 'theory',
      theoryIdx: idx,
      theoryTotal,
      title: item.title,
      detail: item.detail,
      steps: Array.isArray(item.steps) ? item.steps : undefined,
      syncNoteIds: Array.isArray(item.syncNoteIds) ? item.syncNoteIds : null,
    });
    const slot = plan[idx] || null;
    if (slot && Array.isArray(slot.cards)) {
      /** @type {import('../types.d.ts').TechInterviewCardObj[]} */
      const slotValidCards = [];
      slot.cards.forEach((/** @type {string} */ cid) => {
        if (cardsById[cid] && !usedCards.has(cid)) {
          usedCards.add(cid);
          slotValidCards.push(cardsById[cid]);
        }
      });
      slotValidCards.forEach((cardObj, cIdx) => {
        steps.push({
          type: 'card',
          cardIdx: cardCursor++,
          cardTotal: stCards.length,
          clusterCardIdx: cIdx,
          clusterCardTotal: slotValidCards.length,
          card: cardObj,
          deckTitle: item.title,
          stageId: stage.id,
          theoryIdx: idx,
        });
      });
    }
    if (slot && Array.isArray(slot.tasks)) {
      slot.tasks.forEach((rawTid) => {
        const tid = Number(rawTid);
        if (tasksById[tid] && !usedTasks.has(tid)) {
          usedTasks.add(tid);
          steps.push({
            type: 'ide_task',
            taskIdx: taskCursor++,
            taskTotal: stTasks.length,
            task: tasksById[tid],
            stageId: stage.id,
            theoryIdx: idx,
          });
        }
      });
    }
  });

  /** @type {import('../types.d.ts').TechInterviewCardObj[]} */
  const extraCards = [];
  stCards.forEach((card) => {
    if (card?.id && !usedCards.has(card.id)) {
      usedCards.add(card.id);
      extraCards.push(card);
    }
  });
  extraCards.forEach((card, cIdx) => {
    steps.push({
      type: 'card',
      cardIdx: cardCursor++,
      cardTotal: stCards.length,
      clusterCardIdx: cIdx,
      clusterCardTotal: extraCards.length,
      card,
      stageId: stage.id,
      theoryIdx: -1,
    });
  });
  stTasks.forEach((task) => {
    const tid = Number(task?.id);
    if (task && !Number.isNaN(tid) && !usedTasks.has(tid)) {
      usedTasks.add(tid);
      steps.push({
        type: 'ide_task',
        taskIdx: taskCursor++,
        taskTotal: stTasks.length,
        task,
        stageId: stage.id,
        theoryIdx: -1,
      });
    }
  });

  steps.push({
    type: 'practice',
    theoryIdx: -1,
    isProjectDefense: stage.id === 'project_defense',
    title: stage.id === 'project_defense' ? 'Практика: STAR и защита проектов' : 'Этап завершён',
  });
  return steps;
}
