import { CANONICAL_NOTE_DECKS_MAP, CANONICAL_NOTE_TASKS_MAP } from '../../data/canonical_maps.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { pySkillViewState, state } from '../core/store.js';
import {
  _resolveCardObjectByKey,
  _resolveTaskObjectById,
  findLinkedSkillAndDeckForNote,
  isCardLeechForNote,
  selectBestNoteStepForCard,
  selectBestNoteStepForTask,
} from './note_resolvers.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  getCleanSkillTids,
  isDeckCompleted,
  PY_SKILLS_BY_ID,
  skillHasIdeTasks,
} from './tracks.js';
import { getCleanSkillFids } from './tracks_utils.js';

export { isDeckCompleted };

/** @param {Record<string, any> | null | undefined} sk */
export function getSkillBeadsPlan(sk) {
  if (!sk) return [];
  const kIds = Array.isArray(sk.kIds) ? sk.kIds.filter((/** @type {any} */ k) => typeof k === 'string' && k) : [];
  const fIds = getCleanSkillFids(/** @type {import('../types.d.ts').SkillObj} */ (sk));
  const tIds = getCleanSkillTids(sk);
  const usedFids = new Set();
  const usedTids = new Set();

  const plan = kIds.map((/** @type {string} */ kId, /** @type {number} */ idx) => {
    const rawDecks = getMatchingDecksForNote(kId, sk);
    /** @type {string[]} */
    const deckIds = [];
    rawDecks.forEach((/** @type {string} */ fid) => {
      if (typeof fid === 'string' && fIds.includes(fid) && !usedFids.has(fid)) {
        usedFids.add(fid);
        deckIds.push(fid);
      }
    });

    const rawTasks = getMatchingTasksForNote(kId, sk);
    /** @type {number[]} */
    const taskIds = [];
    rawTasks.forEach((/** @type {number} */ tid) => {
      const key = String(tid);
      if (tIds.some((t) => String(t) === key) && !usedTids.has(key)) {
        usedTids.add(key);
        taskIds.push(tid);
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
      const key = String(tid);
      if (!usedTids.has(key)) {
        usedTids.add(key);
        lastCluster.taskIds.push(Number(tid));
      }
    });
  }

  return plan;
}

/** @param {string} kId @param {Record<string, any> | null | undefined} sk */
export function getMatchingDecksForNote(kId, sk) {
  if (!sk) return [];
  const fIds = getCleanSkillFids(/** @type {import('../types.d.ts').SkillObj} */ (sk));
  const map = /** @type {Record<string, string[]>} */ (CANONICAL_NOTE_DECKS_MAP);
  if (map[kId]) {
    return map[kId].filter((/** @type {string} */ fid) => fIds.includes(fid));
  }
  return [];
}

/** @type {{ ref: any, len: number, map: Map<string, number[]> }} */
let _tasksByNoteCache = { ref: null, len: -1, map: new Map() };

/** @param {string} kId @param {Record<string, any> | null | undefined} sk @returns {number[]} */
export function getMatchingTasksForNote(kId, sk) {
  if (!sk) return [];
  if (!skillHasIdeTasks(sk)) return [];
  const tIds = getCleanSkillTids(sk);
  /** @type {number[]} */
  const noteTasks = [];
  const seen = new Set();
  /** @param {number} tid */
  const pushUnique = (tid) => {
    const key = String(tid);
    if (!seen.has(key)) {
      seen.add(key);
      noteTasks.push(tid);
    }
  };
  if (Array.isArray(IDE_TASKS)) {
    if (_tasksByNoteCache.ref !== IDE_TASKS || _tasksByNoteCache.len !== IDE_TASKS.length) {
      /** @type {Map<string, number[]>} */
      const next = new Map();
      for (let i = 0; i < IDE_TASKS.length; i++) {
        const t = IDE_TASKS[i];
        if (!t || !t.noteId) continue;
        const list = next.get(t.noteId);
        if (list) list.push(t.id);
        else next.set(t.noteId, [t.id]);
      }
      _tasksByNoteCache = { ref: IDE_TASKS, len: IDE_TASKS.length, map: next };
    }
    const indexed = _tasksByNoteCache.map.get(kId);
    if (indexed) {
      for (let i = 0; i < indexed.length; i++) pushUnique(indexed[i]);
    }
  }
  const taskMap = /** @type {Record<string, number[]>} */ (CANONICAL_NOTE_TASKS_MAP);
  if (noteTasks.length === 0 && taskMap[kId]) {
    taskMap[kId]
      .filter((/** @type {number} */ tid) => tIds.some((id) => String(id) === String(tid)))
      .forEach(pushUnique);
  }
  return noteTasks;
}

/** @param {string | number | null | undefined} tid @param {Record<string, any> | null | undefined} sk */
export function findOwnerNoteForTask(tid, sk) {
  if (!sk || !sk.kIds) return null;
  if (getSkillBeadsPlan) {
    const plan = getSkillBeadsPlan(sk);
    const hit = plan.find((/** @type {any} */ c) =>
      c.taskIds.some((/** @type {any} */ t) => String(t) === String(tid))
    );
    if (hit) return hit.kId;
  }
  for (let i = 0; i < sk.kIds.length; i++) {
    const kId = sk.kIds[i];
    const tasks = getMatchingTasksForNote(kId, sk);
    if (tasks.some((t) => String(t) === String(tid))) return kId;
  }
  return sk.kIds[0] || null;
}

/** @param {string | null | undefined} deckIdOrKey */
export function findOwnerNoteForDeckId(deckIdOrKey) {
  if (!deckIdOrKey) return null;
  const keyStr = String(deckIdOrKey).trim();
  const hasCardIdx = keyStr.indexOf(':') > 0;
  const rawId = keyStr.split(':')[0].trim();
  const baseId = rawId.includes('@') ? rawId : rawId.split('@')[0];

  // 1. Если колода открыта в контексте навыка pySkillViewState (внутри урока #/skill/...)
  if (
    pySkillViewState &&
    pySkillViewState.kId &&
    typeof pySkillViewState.sid !== 'undefined' &&
    globalThis.location?.hash &&
    location.hash.includes('/skill/')
  ) {
    const curSk =
      PY_SKILLS_BY_ID !== undefined && pySkillViewState.sid
        ? /** @type {Record<string, any>} */ (PY_SKILLS_BY_ID)[pySkillViewState.sid]
        : null;
    if (curSk && Array.isArray(curSk.fIds) && (curSk.fIds.includes(rawId) || curSk.fIds.includes(baseId))) {
      if (hasCardIdx && ALL_NOTES_COMBINED !== undefined) {
        const cObjSkill = _resolveCardObjectByKey(keyStr);
        if (cObjSkill && cObjSkill.noteId && ALL_NOTES_COMBINED[cObjSkill.noteId]) {
          return cObjSkill.noteId;
        }
      }
      return pySkillViewState.kId;
    }
  }

  // 1.2. Прямой SSOT-маппинг из данных самой карточки (card.noteId)
  if (hasCardIdx && ALL_NOTES_COMBINED !== undefined) {
    if (!runtimeCache.cardOwnerNoteCache) runtimeCache.cardOwnerNoteCache = {};
    if (runtimeCache.cardOwnerNoteCache[keyStr]) return runtimeCache.cardOwnerNoteCache[keyStr];
    const directCard = _resolveCardObjectByKey(keyStr);
    if (directCard && typeof directCard.noteId === 'string' && ALL_NOTES_COMBINED[directCard.noteId]) {
      runtimeCache.cardOwnerNoteCache[keyStr] = directCard.noteId;
      return directCard.noteId;
    }
  }

  // 2. Ищем по всем юнитам и навыкам всех треков
  if (ALL_UNITS_COMBINED !== undefined) {
    for (let i = 0; i < ALL_UNITS_COMBINED.length; i++) {
      const u = ALL_UNITS_COMBINED[i];
      if (!u || !Array.isArray(u.skills)) continue;
      for (let j = 0; j < u.skills.length; j++) {
        const sk = u.skills[j];
        if (!sk || !Array.isArray(sk.fIds)) continue;
        if (sk.fIds.includes(rawId) || sk.fIds.includes(baseId)) {
          if (Array.isArray(sk.kIds)) {
            for (let k = 0; k < sk.kIds.length; k++) {
              const kid = sk.kIds[k];
              const matched = getMatchingDecksForNote(kid, sk);
              if (Array.isArray(matched) && (matched.includes(rawId) || matched.includes(baseId))) {
                return kid;
              }
            }
            if (sk.kIds.length > 0) return sk.kIds[0];
          }
        }
      }
    }
  }

  // 3. Fallback: прямой поиск по CANONICAL_NOTE_DECKS_MAP
  if (CANONICAL_NOTE_DECKS_MAP !== undefined) {
    const deckMap = /** @type {Record<string, string[]>} */ (CANONICAL_NOTE_DECKS_MAP);
    for (const kid in deckMap) {
      const decks = deckMap[kid];
      if (Array.isArray(decks)) {
        if (decks.includes(rawId) || decks.includes(baseId)) {
          return kid;
        }
        if ((rawId === 'Ф-229' || baseId === 'Ф-229') && decks.includes('Ф-005')) return kid;
        if ((rawId === 'Ф-231' || baseId === 'Ф-231') && decks.includes('Ф-006')) return kid;
      }
    }
  }

  return null;
}

/** @param {string} noteId @param {Record<string, any> | null | undefined} noteObj */
export function buildNoteRemediationContext(noteId, noteObj) {
  const empty = {
    focusSteps: [],
    errorRatio: 0,
    deckSize: 0,
    reason: '',
    failedTasksCount: 0,
    failedCardsCount: 0,
    partialCardsCount: 0,
  };
  if (!noteId || state === undefined || !state.noteSrs) return empty;
  const entry = state.noteSrs[noteId];
  if (!entry || typeof entry !== 'object') return empty;

  const steps = noteObj && Array.isArray(noteObj.steps) ? noteObj.steps : [];
  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards : [];
  const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks : [];
  const savedFocus = Array.isArray(entry.focusSteps)
    ? Array.from(new Set(entry.focusSteps.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < steps.length)))
    : [];

  if (failedCards.length === 0 && partialCards.length === 0 && failedTasks.length === 0 && savedFocus.length === 0) {
    return empty;
  }

  let deckSize = 0;
  try {
    const linked = findLinkedSkillAndDeckForNote(noteId);
    if (linked && linked.deckId && ALL_DECKS_COMBINED[linked.deckId]) {
      deckSize = (ALL_DECKS_COMBINED[linked.deckId].cards || []).length;
    }
  } catch (_e) {
    logRuntimeWarning('domain/note_srs', _e);
  }
  const errorRatio =
    deckSize > 0
      ? Math.min(1, (failedCards.length + partialCards.length * 0.5) / deckSize)
      : failedTasks.length > 0
        ? 1
        : savedFocus.length > 0
          ? 0.5
          : 0;

  let reason = '';
  if (failedTasks.length > 0 && (failedCards.length > 0 || partialCards.length > 0)) {
    reason = 'mixed';
  } else if (failedTasks.length > 0) {
    reason = 'task';
  } else if (failedCards.length > 0 || partialCards.length > 0) {
    reason = 'card';
  } else if (savedFocus.length > 0) {
    reason = 'saved';
  }

  if (steps.length <= 1) {
    return {
      focusSteps: steps.length === 1 ? [0] : [],
      errorRatio: errorRatio,
      deckSize: deckSize,
      reason: reason,
      failedTasksCount: failedTasks.length,
      failedCardsCount: failedCards.length,
      partialCardsCount: partialCards.length,
    };
  }

  const stepWeights = new Map();
  const hardStepsSet = new Set();
  /** @param {number} idx @param {number} weight @param {boolean} isHard */
  const addVote = (idx, weight, isHard) => {
    if (!Number.isInteger(idx) || idx < 0 || idx >= steps.length) return;
    stepWeights.set(idx, (stepWeights.get(idx) || 0) + weight);
    if (isHard) hardStepsSet.add(idx);
  };

  failedTasks.forEach((tid) => {
    {
      const tObj = _resolveTaskObjectById(tid);
      if (!tObj) return;
      if (selectBestNoteStepForTask) {
        const pick = selectBestNoteStepForTask(steps, tObj, { noteId });
        if (pick && Number.isInteger(pick.stepIdx) && pick.exact) {
          addVote(pick.stepIdx, 5.0, true);
        }
      }
    }
  });

  failedCards.forEach((cardKey) => {
    {
      const card = _resolveCardObjectByKey(cardKey);
      if (!card) return;
      const isLeech = isCardLeechForNote(cardKey);
      if (selectBestNoteStepForCard) {
        const pick = selectBestNoteStepForCard(steps, card, { noteId });
        if (pick && Number.isInteger(pick.stepIdx) && pick.exact) {
          addVote(pick.stepIdx, isLeech ? 3.5 : 2.5, true);
        }
      }
    }
  });

  partialCards.forEach((cardKey) => {
    {
      const card = _resolveCardObjectByKey(cardKey);
      if (!card) return;
      if (selectBestNoteStepForCard) {
        const pick = selectBestNoteStepForCard(steps, card, { noteId });
        if (pick && Number.isInteger(pick.stepIdx) && pick.exact) {
          addVote(pick.stepIdx, 1.5, false);
        }
      }
    }
  });

  if (stepWeights.size === 0 && savedFocus.length > 0) {
    savedFocus.forEach((idx) => {
      addVote(idx, 2.0, true);
    });
  }

  /** @type {number[]} */
  let focusSteps = [];
  if (hardStepsSet.size > 0) {
    // Включаем все уникальные параграфы по реальным ошибкам (задачи + карточки) без отбрасывания слабых по весу
    const combined = new Set(hardStepsSet);
    // Подмешиваем partialCards, если суммарно остаёмся в точечном режиме (< steps.length)
    Array.from(stepWeights.entries())
      .filter((p) => !combined.has(p[0]))
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .forEach((p) => {
        if (combined.size + 1 < steps.length) combined.add(p[0]);
      });
    focusSteps = Array.from(combined).sort((a, b) => a - b);
  } else if (stepWeights.size > 0) {
    focusSteps = Array.from(stepWeights.keys()).sort((a, b) => a - b);
  }

  return {
    focusSteps: focusSteps,
    errorRatio: errorRatio,
    deckSize: deckSize,
    reason: reason,
    failedTasksCount: failedTasks.length,
    failedCardsCount: failedCards.length,
    partialCardsCount: partialCards.length,
  };
}

/** @param {string | null | undefined} fid @param {Record<string, any> | null | undefined} sk */
export function findOwnerNoteForDeck(fid, sk) {
  if (!fid || !sk || !sk.kIds) return null;
  if (getSkillBeadsPlan) {
    const plan = getSkillBeadsPlan(sk);
    const hit = plan.find((/** @type {any} */ c) => c.deckIds.includes(fid));
    if (hit) return hit.kId;
  }
  for (let i = 0; i < sk.kIds.length; i++) {
    const kId = sk.kIds[i];
    const decks = getMatchingDecksForNote(kId, sk);
    if (decks.includes(fid)) return kId;
  }
  return sk.kIds[0] || null;
}

/** @param {string | null | undefined} activeK @param {Record<string, any> | null | undefined} sk */
export function getNoteCompletionCta(activeK, sk) {
  const kKey = activeK || '';
  const plan = getSkillBeadsPlan(sk);
  const cluster = plan.find((/** @type {any} */ c) => c.kId === kKey);
  const noteDecks = cluster ? cluster.deckIds : getMatchingDecksForNote(kKey, sk);
  if (noteDecks.length > 0) {
    return { attrName: 'data-py-finish-note', attrVal: kKey, text: 'Закрепить в карточках' };
  }
  const noteTasks = cluster ? cluster.taskIds : getMatchingTasksForNote(kKey, sk);
  if (noteTasks.length > 0) {
    return { attrName: 'data-py-finish-note', attrVal: kKey, text: 'Перейти к практике' };
  }
  const kList = (sk && sk.kIds) || [];
  const curKidx = kList.indexOf(kKey);
  if (curKidx >= 0 && curKidx + 1 < kList.length) {
    return { attrName: 'data-py-finish-note', attrVal: kKey, text: 'К следующему конспекту' };
  }
  return { attrName: 'data-py-finish-note', attrVal: kKey, text: 'Рубежный зачёт' };
}

// Фиксированный график повторения конспектов в днях
