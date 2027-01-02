/**
 * Доменные резолверы карточек, задач, конспектов и триггеров ошибок SRS (слой D2).
 */

import { CANONICAL_NOTE_DECKS_MAP } from '../../data/canonical_maps.js';
import { HR_PRACTICE_TASKS, MODULE_BOSS_TASKS } from '../../data/chunks_bridge.js';
import { localSaveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  PY_SKILLS_BY_ID,
} from './tracks.js';

/** @param {string | null | undefined} cardKey */
export function _resolveCardObjectByKey(cardKey) {
  const rawKey = String(cardKey || '');
  const cIdx = rawKey.indexOf(':');
  if (cIdx <= 0 || ALL_DECKS_COMBINED === undefined) return null;
  const dId = rawKey.slice(0, cIdx);
  const idx = parseInt(rawKey.slice(cIdx + 1), 10);
  const deck = ALL_DECKS_COMBINED[dId];
  return deck && Array.isArray(deck.cards) && !Number.isNaN(idx) ? deck.cards[idx] || null : null;
}

// Единый детерминированный резолвер параграфа по явному SSOT (noteId + noteStepIndex), без рантайм-эвристики
/** @param {import('../types.d.ts').NoteStepLike[]} steps @param {{ noteId?: string; noteStepIndex?: number; [key: string]: unknown } | null | undefined} itemObj @param {{ noteId?: string; [key: string]: unknown }} [opts] */
export function _resolveExactNoteStepIndex(steps, itemObj, opts) {
  const list = Array.isArray(steps) ? steps : [];
  if (list.length <= 1) return { stepIdx: 0, score: list.length ? 1 : 0, exact: true };
  const cfg = opts || {};
  const rawIdx = itemObj?.noteStepIndex;
  if (itemObj && typeof rawIdx === 'number' && Number.isInteger(rawIdx) && rawIdx >= 0) {
    const targetNoteId = itemObj.noteId || '';
    const targetIdx = rawIdx;
    const hasSourceMeta = list.some(
      (s) => s && typeof s.sourceNoteId === 'string' && Number.isInteger(s.sourceStepIndex)
    );
    if (hasSourceMeta && targetNoteId) {
      const exactPos = list.findIndex((s) => s && s.sourceNoteId === targetNoteId && s.sourceStepIndex === targetIdx);
      if (exactPos >= 0) return { stepIdx: exactPos, score: 999, exact: true };
    } else if ((!cfg.noteId || !targetNoteId || cfg.noteId === targetNoteId) && targetIdx < list.length) {
      return { stepIdx: targetIdx, score: 999, exact: true };
    }
  }
  return { stepIdx: 0, score: 0, exact: false };
}

/** @param {import('../types.d.ts').NoteStepLike[]} steps @param {import('../types.d.ts').IdeTaskObj | null | undefined} taskObj @param {{ noteId?: string; [key: string]: unknown }} [opts] */
export function selectBestNoteStepForTask(steps, taskObj, opts) {
  return _resolveExactNoteStepIndex(steps, taskObj, opts);
}

/**
 * @param {number | string | null | undefined} taskId
 * @returns {import('../types.d.ts').IdeTaskObj | null}
 */
export function _resolveTaskObjectById(taskId) {
  if (taskId === null || typeof taskId === 'undefined' || taskId === '') return null;
  /** @type {import('../types.d.ts').IdeTaskObj | null} */
  let tObj = null;
  if (IDE_TASKS_BY_ID) {
    tObj =
      IDE_TASKS_BY_ID[Number(taskId)] ||
      /** @type {Record<string, import('../types.d.ts').IdeTaskObj>} */ (/** @type {unknown} */ (IDE_TASKS_BY_ID))[
        String(taskId)
      ] ||
      null;
  }
  if (!tObj && Array.isArray(HR_PRACTICE_TASKS)) {
    tObj = HR_PRACTICE_TASKS.find((t) => t && String(t.id) === String(taskId)) || null;
  }
  if (!tObj && MODULE_BOSS_TASKS) {
    tObj = Object.values(MODULE_BOSS_TASKS).find((t) => t && String(t.id) === String(taskId)) || null;
  }
  return tObj;
}

/** @param {import('../types.d.ts').NoteStepLike[]} steps @param {import('../types.d.ts').CardObj | null | undefined} cardObj @param {{ noteId?: string; [key: string]: unknown }} [opts] */
export function selectBestNoteStepForCard(steps, cardObj, opts) {
  return _resolveExactNoteStepIndex(steps, cardObj, opts);
}

/** @type {{ sig: string, map: Map<string, Array<{ ck: string, stepIdx: number }>> }} */
let _cardsByNoteIdCache = { sig: '', map: new Map() };

/**
 * Однопроходный индекс `noteId -> [{ ck, stepIdx }]` поверх `ALL_DECKS_COMBINED`.
 * @returns {Map<string, Array<{ ck: string, stepIdx: number }>>}
 */
function getCardsByNoteIdMap() {
  if (!ALL_DECKS_COMBINED) return new Map();
  const deckIds = Object.keys(ALL_DECKS_COMBINED);
  let totalCards = 0;
  for (let i = 0; i < deckIds.length; i++) {
    const deck = ALL_DECKS_COMBINED[deckIds[i]];
    if (deck && Array.isArray(deck.cards)) totalCards += deck.cards.length;
  }
  const sig = `${deckIds.length}:${totalCards}`;
  if (_cardsByNoteIdCache.sig !== sig) {
    /** @type {Map<string, Array<{ ck: string, stepIdx: number }>>} */
    const next = new Map();
    for (let i = 0; i < deckIds.length; i++) {
      const fid = deckIds[i];
      const deck = ALL_DECKS_COMBINED[fid];
      if (!deck || !Array.isArray(deck.cards)) continue;
      for (let c = 0; c < deck.cards.length; c++) {
        const card = deck.cards[c];
        if (!card?.noteId) continue;
        let list = next.get(card.noteId);
        if (!list) {
          list = [];
          next.set(card.noteId, list);
        }
        list.push({ ck: fid + ':' + c, stepIdx: Number(card.noteStepIndex) });
      }
    }
    _cardsByNoteIdCache = { sig, map: next };
  }
  return _cardsByNoteIdCache.map;
}

/** @param {string | null | undefined} noteId @param {number | string | null | undefined} [taskId] @param {number | null | undefined} [overrideStepIdx] */
export function boostNoteCardsIntoSrsQueue(noteId, taskId, overrideStepIdx) {
  ensureExtendedState();
  const today = dateIsoKey();
  const nowTs = Date.now();
  const hasOverride = typeof overrideStepIdx === 'number' && Number.isInteger(overrideStepIdx) && overrideStepIdx >= 0;
  const tObj = hasOverride
    ? null
    : _resolveTaskObjectById(taskId) || (taskId && IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID[Number(taskId)] : null);
  const targetNoteId =
    !hasOverride && tObj && tObj.noteId && ALL_NOTES_COMBINED[tObj.noteId] ? tObj.noteId : String(noteId || '');
  const targetStepIdx = hasOverride
    ? overrideStepIdx
    : tObj && typeof tObj.noteStepIndex === 'number' && Number.isInteger(tObj.noteStepIndex) && tObj.noteStepIndex >= 0
      ? tObj.noteStepIndex
      : -1;

  const exactStepKeys = [];
  const sameNoteKeys = [];
  if (targetNoteId && ALL_DECKS_COMBINED) {
    const entries = getCardsByNoteIdMap().get(targetNoteId) || [];
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (targetStepIdx >= 0 && entry.stepIdx === targetStepIdx) {
        exactStepKeys.push(entry.ck);
      } else {
        sameNoteKeys.push(entry.ck);
      }
    }
  }

  const orderedKeys = exactStepKeys.concat(sameNoteKeys);
  if (!state.cardSrs || typeof state.cardSrs !== 'object') state.cardSrs = {};
  let boosted = 0;
  for (let i = 0; i < orderedKeys.length && boosted < 3; i++) {
    const ck = orderedKeys[i];
    const cur = state.cardSrs[ck] || {};
    if (cur.dueDate && cur.dueDate <= today && cur.lastReview !== today && Number(cur.lastGrade) === 1) continue;
    state.cardSrs[ck] = Object.assign({}, cur, {
      dueDate: today,
      lastGrade: 1,
      interval: 0,
      lastReview: null,
      reviewedAt: nowTs,
    });
    boosted++;
  }
  state.updatedAt = nowTs;
  if (globalThis.window) {
    runtimeCache.dueCardsQueueMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.srsDailyMemo = null;
    runtimeCache.stateRevision = (Number(runtimeCache.stateRevision) || 1) + 1;
  }
  localSaveState(state);
  return boosted;
}

/** @param {number | string | null | undefined} taskId @param {string | null | undefined} noteId @param {number} [stepIdx] */
export function _recordOpenedNoteRef(taskId, noteId, stepIdx) {
  if (!taskId || !noteId) return;
  if (!runtimeCache.ideOpenedNoteRefs) runtimeCache.ideOpenedNoteRefs = {};
  const store = /** @type {Record<string, Set<string>>} */ (runtimeCache.ideOpenedNoteRefs);
  const key = String(taskId);
  if (!store[key]) store[key] = new Set();
  store[key].add(String(noteId) + ':' + (Number.isInteger(stepIdx) ? stepIdx : 0));
}

/** @param {number | string | null | undefined} taskId @param {boolean} [clearAfter] */
export function _boostPeekedNoteRefsForTask(taskId, clearAfter) {
  const store = /** @type {Record<string, Set<string>> | undefined} */ (runtimeCache.ideOpenedNoteRefs);
  if (!store || !taskId) return 0;
  const key = String(taskId);
  const set = store[key];
  if (!set?.size) return 0;
  let total = 0;
  set.forEach((/** @type {string} */ entry) => {
    const idx = entry.lastIndexOf(':');
    if (idx <= 0) return;
    const nid = entry.slice(0, idx);
    const si = Number(entry.slice(idx + 1));
    try {
      total += boostNoteCardsIntoSrsQueue(nid, null, Number.isInteger(si) && si >= 0 ? si : 0);
    } catch (_e) {
      globalThis.console?.warn?.('[zen-srs]', _e);
    }
  });
  if (clearAfter) delete store[key];
  return total;
}

/** @param {number | string | null | undefined} taskId */
export function _clearOpenedNoteRefsForTask(taskId) {
  const store = /** @type {Record<string, Set<string>> | undefined} */ (runtimeCache.ideOpenedNoteRefs);
  if (store && taskId) {
    delete store[String(taskId)];
  }
}

/** @param {string | null | undefined} cardKey */
export function isCardLeechForNote(cardKey) {
  if (!cardKey || state === undefined || !state.cardSrs) return false;
  const cs = state.cardSrs[cardKey];
  return Boolean(cs && (Number(cs.lapses) || 0) >= 2);
}

/** @param {import('../types.d.ts').NoteSrsEntry | null | undefined} entry */
export function hasNoteErrorTrigger(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const fc = Array.isArray(entry.failedCards) ? entry.failedCards : [];
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const pr = Number(entry.pressure) || 0;
  const pen = Number(entry.penaltyLevel) || 0;
  const hasLeech = fc.some(isCardLeechForNote);
  return Boolean(entry.errorTriggered || ft > 0 || pr >= 2.0 || pen > 0 || hasLeech);
}

/** @param {string | null | undefined} noteId */
function findOwnerSkillForNoteId(noteId) {
  if (!noteId) return null;
  if (PY_SKILLS_BY_ID !== undefined) {
    const skillsMap = /** @type {Record<string, import('../types.d.ts').SkillObj>} */ (PY_SKILLS_BY_ID);
    for (const sid in skillsMap) {
      const sk = skillsMap[sid];
      if (sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId)) {
        return sk;
      }
    }
  }
  if (Array.isArray(ALL_UNITS_COMBINED)) {
    for (let i = 0; i < ALL_UNITS_COMBINED.length; i++) {
      const u = ALL_UNITS_COMBINED[i];
      if (!u || !Array.isArray(u.skills)) continue;
      for (let j = 0; j < u.skills.length; j++) {
        const sk = u.skills[j];
        if (sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId)) {
          return sk;
        }
      }
    }
  }
  return null;
}

/** @param {string | null | undefined} noteId */
export function findLinkedSkillAndDeckForNote(noteId) {
  if (!noteId) return { skill: null, deckId: null };
  let foundSkill = findOwnerSkillForNoteId(noteId);
  let foundDeckId = null;

  if (!foundSkill && ALL_PY_SKILLS !== undefined) {
    foundSkill = ALL_PY_SKILLS.find((sk) => Array.isArray(sk.kIds) && sk.kIds.includes(noteId)) || null;
  }

  const deckMap = /** @type {Record<string, string[]>} */ (CANONICAL_NOTE_DECKS_MAP);
  if (deckMap[noteId] && deckMap[noteId].length > 0) {
    const canonDecks = deckMap[noteId];
    const skillFids = foundSkill && Array.isArray(foundSkill.fIds) ? foundSkill.fIds : null;
    foundDeckId =
      (skillFids && canonDecks.find((/** @type {string} */ fid) => skillFids.includes(fid))) || canonDecks[0];
  } else if (foundSkill && Array.isArray(foundSkill.fIds) && foundSkill.fIds.length > 0) {
    const kList = Array.isArray(foundSkill.kIds) ? foundSkill.kIds : [];
    const kIdx = Math.max(0, kList.indexOf(noteId));
    foundDeckId = foundSkill.fIds[Math.min(foundSkill.fIds.length - 1, kIdx)];
  }

  return { skill: foundSkill, deckId: foundDeckId };
}

/** @param {import('../types.d.ts').IdeTaskObj | null | undefined} task @param {string} [fallbackKid] */
export function getTaskCanonicalNoteId(task, fallbackKid) {
  if (task?.noteId && ALL_NOTES_COMBINED[task.noteId]) {
    return task.noteId;
  }
  if (fallbackKid && ALL_NOTES_COMBINED[fallbackKid]) {
    return fallbackKid;
  }
  const skillsMap = PY_SKILLS_BY_ID;
  if (task?.skillId && skillsMap[task.skillId]) {
    const sk = skillsMap[task.skillId];
    const firstK = (Array.isArray(sk.notes) ? sk.notes[0] : null) || sk.kIds?.[0];
    if (firstK) return firstK;
  }
  return '';
}
