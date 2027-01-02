/**
 * Базовые фильтры допуска очереди SRS, засев Stage 1 и сохранение позиции Cards Hub (слой D5).
 */

import { HR_NOTES } from '../../data/chunks_bridge.js';
import { registerBeforeSaveHook } from '../core/app_bus.js';
import { SRS_QUEUE_RESET_EPOCH_TS } from '../core/constants.js';
import { saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { hasNoteErrorTrigger } from './note_resolvers.js';
import { getDeckCardCount } from './track_loader.js';
import { ALL_DECKS_COMBINED, ALL_UNITS_COMBINED, PY_SKILLS_BY_ID } from './tracks.js';
import { getDeckInterviewTier, getEffectiveSkillTier } from './tracks_echelon_meta.js';
import { UNITS_BY_ID } from './tracks_utils.js';

export function getEffectiveSrsQueueResetAt() {
  const stTs = state && Number(state.srsQueueResetAt) > 0 ? Number(state.srsQueueResetAt) : 0;
  return Math.max(stTs, SRS_QUEUE_RESET_EPOCH_TS);
}

/** @type {{ rev: number, ref: Record<string, import('../types.d.ts').CardSrsEntry> | null, map: Map<string, number> }} */
let _deckMaxReviewedCache = { rev: -1, ref: null, map: new Map() };

/**
 * Однопроходный O(1)-индекс максимального reviewedAt по deckId для cardSrs.
 * Инвалидируется при смене stateRevision или ссылки на объект cardSrs.
 * @param {string} deckId
 * @param {Record<string, import('../types.d.ts').CardSrsEntry> | null | undefined} srsMap
 * @returns {number}
 */
export function getDeckMaxReviewedAt(deckId, srsMap) {
  if (!deckId || !srsMap || typeof srsMap !== 'object') return 0;
  const rev = runtimeCache.stateRevision || 0;
  if (_deckMaxReviewedCache.ref !== srsMap || _deckMaxReviewedCache.rev !== rev) {
    /** @type {Map<string, number>} */
    const next = new Map();
    const keys = Object.keys(srsMap);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const sep = k.indexOf(':');
      if (sep <= 0) continue;
      const did = k.slice(0, sep);
      const entry = srsMap[k];
      const ts = Number(entry?.reviewedAt) || 0;
      const prev = next.get(did) || 0;
      if (ts > prev) next.set(did, ts);
    }
    _deckMaxReviewedCache = { rev, ref: srsMap, map: next };
  }
  return _deckMaxReviewedCache.map.get(String(deckId)) || 0;
}

/**
 * Единый резолвер разрешённых эшелонов SRS по типу очереди ('cards' | 'notes' | 'practice').
 * @param {'cards' | 'notes' | 'practice'} kind
 * @param {import('../types.d.ts').PrivateProfileData | null | undefined} [profile]
 * @returns {Array<number | string>}
 */
export function getAllowedEchelonsForKind(kind, profile) {
  const p = profile !== undefined ? profile : globalThis.window ? runtimeCache.privateProfileData : null;
  if (!p) return [];
  const ui = p.ui && typeof p.ui === 'object' ? p.ui : {};
  if (kind === 'cards') {
    return Array.isArray(ui.srsAllowedEchelons)
      ? ui.srsAllowedEchelons
      : Array.isArray(p.srsAllowedEchelons)
        ? p.srsAllowedEchelons
        : [1, 2];
  }
  if (kind === 'practice') {
    return Array.isArray(ui.practiceSrsAllowedEchelons)
      ? ui.practiceSrsAllowedEchelons
      : Array.isArray(p.practiceSrsAllowedEchelons)
        ? p.practiceSrsAllowedEchelons
        : Array.isArray(ui.noteSrsAllowedEchelons)
          ? ui.noteSrsAllowedEchelons
          : Array.isArray(p.noteSrsAllowedEchelons)
            ? p.noteSrsAllowedEchelons
            : [1, 2];
  }
  return Array.isArray(ui.noteSrsAllowedEchelons)
    ? ui.noteSrsAllowedEchelons
    : Array.isArray(p.noteSrsAllowedEchelons)
      ? p.noteSrsAllowedEchelons
      : [1, 2];
}

/** @param {string} deckId @param {string} [cardKey] */
export function isDeckAllowedInSrsQueue(deckId, cardKey) {
  const p = globalThis.window ? runtimeCache.privateProfileData : null;
  if (!p) return true;
  const ui = p.ui && typeof p.ui === 'object' ? p.ui : {};
  const allowed = getAllowedEchelonsForKind('cards', p);
  if (!allowed.length) return true;
  const deckTier = getDeckInterviewTier(deckId);
  if (deckTier !== null && allowed.includes(deckTier)) {
    return true;
  }
  const cutoffTs = Number(p?.srsCutoffTimestamp || ui.srsCutoffTimestamp) || 0;
  if (cutoffTs > 0 && state && state.cardSrs) {
    if (cardKey) {
      const entry = state.cardSrs[cardKey];
      return Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
    }
    return getDeckMaxReviewedAt(deckId, state.cardSrs) >= cutoffTs;
  }
  return false;
}

export function syncStage1LessonsToSrs() {
  if (state === undefined || !state) return;
  if (state.stage1Unit11CardsSeeded && state.stage1Unit11TasksSeeded) return;
  if (UNITS_BY_ID === undefined || !UNITS_BY_ID || !UNITS_BY_ID['1.1']) return;

  const u11 = UNITS_BY_ID['1.1'];
  const skills = Array.isArray(u11.skills) ? u11.skills : [];
  if (skills.length === 0) return;

  const deckIds = new Set();
  const noteIds = new Set();
  const taskSkillMap = new Map();
  skills.forEach((sk) => {
    if (!sk) return;
    (sk.fIds || []).forEach((fid) => {
      if (fid) deckIds.add(fid);
    });
    (sk.kIds || []).forEach((kid) => {
      if (kid) noteIds.add(kid);
    });
    (sk.taskIds || []).forEach((tid) => {
      if (tid !== undefined && tid !== null && !taskSkillMap.has(String(tid))) {
        taskSkillMap.set(String(tid), sk.id || '');
      }
    });
  });

  const isUnit11Completed = (() => {
    if (Array.isArray(state.passedUnitTests) && state.passedUnitTests.includes('1.1')) return true;
    const mastery = state.skillMastery && typeof state.skillMastery === 'object' ? state.skillMastery : {};
    if (skills.every((sk) => sk && (Number(mastery[sk.id]) || 0) >= 80)) return true;
    const readSet = new Set(Array.isArray(state.readNotes) ? state.readNotes : []);
    if (noteIds.size > 0 && Array.from(noteIds).every((k) => readSet.has(k))) return true;
    const revSet = new Set(Array.isArray(state.reviewedDecks) ? state.reviewedDecks : []);
    if (deckIds.size > 0 && Array.from(deckIds).every((d) => revSet.has(d))) return true;
    const p = globalThis.window ? runtimeCache.privateProfileData : null;
    const ui = p?.ui && typeof p.ui === 'object' ? p.ui : {};
    const forced = Array.isArray(ui.srsSeedCompletedUnits)
      ? ui.srsSeedCompletedUnits
      : p && Array.isArray(p.srsSeedCompletedUnits)
        ? p.srsSeedCompletedUnits
        : null;
    if (forced?.includes('1.1')) return true;
    return false;
  })();
  if (!isUnit11Completed) return;

  if (!state.cardSrs || typeof state.cardSrs !== 'object') state.cardSrs = {};
  if (!state.taskSrs || typeof state.taskSrs !== 'object') state.taskSrs = {};

  const resetAt = getEffectiveSrsQueueResetAt();
  const today = dateIsoKey();
  const freshTs = Math.max(Date.now(), resetAt + 1);
  let changed = false;

  if (!state.stage1Unit11CardsSeeded && ALL_DECKS_COMBINED && Object.keys(ALL_DECKS_COMBINED).length > 0) {
    deckIds.forEach((did) => {
      const deck = ALL_DECKS_COMBINED[did];
      const totalInDeck = getDeckCardCount(deck);
      if (!deck || totalInDeck === 0) return;
      for (let idx = 0; idx < totalInDeck; idx++) {
        const ck = did + ':' + idx;
        const cur = state.cardSrs[ck];
        if (!cur) {
          state.cardSrs[ck] = {
            reps: 0,
            interval: 0,
            ease: 2.5,
            lapses: 0,
            lastReview: null,
            dueDate: today,
            lastGrade: 0,
            reviewedAt: freshTs,
          };
          changed = true;
        } else if ((Number(cur.reviewedAt) || 0) < resetAt && cur.lastReview !== today) {
          state.cardSrs[ck] = Object.assign({}, cur, {
            dueDate: today,
            reviewedAt: freshTs,
          });
          changed = true;
        }
      }
    });
    state.stage1Unit11CardsSeeded = true;
  }

  if (!state.stage1Unit11TasksSeeded && taskSkillMap.size > 0) {
    const tasksMap = IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID : {};
    taskSkillMap.forEach((skId, tidStr) => {
      const tObj = tasksMap[Number(tidStr)] || null;
      const cur = state.taskSrs[tidStr];
      if (!cur) {
        state.taskSrs[tidStr] = {
          interval: 1,
          ease: 2.5,
          reps: 0,
          lapses: 0,
          due: today,
          lastReviewed: null,
          reviewedAt: freshTs,
          lastOutcome: 'good',
          neededHelp: false,
          skillId: skId || tObj?.skillId || '',
        };
        changed = true;
      } else if ((Number(cur.reviewedAt) || 0) < resetAt && cur.lastReviewed !== today) {
        state.taskSrs[tidStr] = Object.assign({}, cur, {
          due: today,
          reviewedAt: freshTs,
          skillId: cur.skillId || skId || tObj?.skillId || '',
        });
        changed = true;
      }
    });
    state.stage1Unit11TasksSeeded = true;
  }

  if (changed) {
    if (globalThis.window) {
      runtimeCache.dueCardsQueueMemo = null;
      runtimeCache.srsStatsMemo = null;
      runtimeCache.srsDailyMemo = null;
      runtimeCache.thermoCooldownMemo = null;
    }
    if (saveState) {
      try {
        saveState(state);
      } catch (_e) {
        logRuntimeWarning('domain/srs_filters', _e);
      }
    }
  }
}

/** @type {{ len: number, ref: any, set: Set<string> }} */
let _hrNoteIdSetCache = { len: -1, ref: null, set: new Set() };

/** @param {string} noteId */
function isHrNoteId(noteId) {
  const arr = Array.isArray(HR_NOTES) ? HR_NOTES : [];
  if (_hrNoteIdSetCache.ref !== arr || _hrNoteIdSetCache.len !== arr.length) {
    const next = new Set();
    for (let i = 0; i < arr.length; i++) {
      if (arr[i]?.id) next.add(String(arr[i].id));
    }
    _hrNoteIdSetCache = { len: arr.length, ref: arr, set: next };
  }
  return _hrNoteIdSetCache.set.has(noteId);
}

/** @param {string | null | undefined} noteId */
export function isNoteAllowedInSrsQueue(noteId) {
  if (!noteId) return false;
  const _errEntry = state.noteSrs ? state.noteSrs[noteId] : null;
  const _resetAt = getEffectiveSrsQueueResetAt();
  if (_resetAt > 0) {
    const _noteTs = _errEntry ? Math.max(Number(_errEntry.reviewedAt) || 0, Number(_errEntry.lastSignalAt) || 0) : 0;
    if (_noteTs < _resetAt) return false;
  }
  if (hasNoteErrorTrigger(_errEntry)) return true;
  if (_errEntry && _errEntry.skipNotesReview === true) return false;
  const p = globalThis.window ? runtimeCache.privateProfileData : null;
  if (!p) return true;
  const ui = p.ui && typeof p.ui === 'object' ? p.ui : {};
  const allowed = getAllowedEchelonsForKind('notes', p);
  if (!allowed.length) return true;
  if (!runtimeCache.noteTierCache) runtimeCache.noteTierCache = {};
  let tier = runtimeCache.noteTierCache[noteId];
  if (typeof tier === 'undefined') {
    tier = null;
    if (String(noteId || '').startsWith('hr-') || isHrNoteId(String(noteId))) {
      tier = 1;
    } else {
      const skills = new Map();
      /** @param {import('../types.d.ts').SkillObj | null | undefined} sk */
      const addSkill = (sk) => {
        if (sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId) && sk.id) skills.set(sk.id, sk);
      };
      if (PY_SKILLS_BY_ID) {
        Object.keys(PY_SKILLS_BY_ID).forEach((id) => {
          addSkill(PY_SKILLS_BY_ID[id]);
        });
      }
      if (Array.isArray(ALL_UNITS_COMBINED)) {
        ALL_UNITS_COMBINED.forEach((unit) => {
          (unit && Array.isArray(unit.skills) ? unit.skills : []).forEach(addSkill);
        });
      }
      const tiers = Array.from(skills.values()).map((sk) => getEffectiveSkillTier(sk.id));
      tier = tiers.length ? Math.min(...tiers) : null;
    }
    runtimeCache.noteTierCache[noteId] = tier;
  }
  if (tier === null) return false;
  if (allowed.includes(tier)) return true;
  const cutoffTs = Number(p?.srsCutoffTimestamp || ui.srsCutoffTimestamp) || 0;
  const entry = state.noteSrs ? state.noteSrs[noteId] : null;
  return cutoffTs > 0 && Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
}

export function saveCardsHubPosState() {
  ensureExtendedState();
  const today = dateIsoKey();
  const isDone = !!cardsHubState.completed;
  state.cardsHubPos = {
    hubTab: cardsHubState.hubTab === 'notes' ? 'notes' : 'cards',
    echelonFilter: cardsHubState.echelonFilter || 'all',
    unitFilter: cardsHubState.unitFilter || 'all',
    deckId: cardsHubState.deckId || 'Ф-001',
    cardIdx: cardsHubState.cardIdx || 0,
    flipped: !!cardsHubState.flipped,
    completed: isDone,
    dueMode: cardsHubState.dueMode !== false,
    duePos: isDone ? 0 : cardsHubState.duePos || 0,
    reviewedDueIndices: cardsHubState.reviewedDueIndices || {},
    reviewedCardIndices: cardsHubState.reviewedCardIndices || {},
    reviewedNoteSteps: cardsHubState.reviewedNoteSteps || {},
    dueQueue: isDone || !Array.isArray(cardsHubState.dueQueue) ? [] : cardsHubState.dueQueue,
    notePos: cardsHubState.notePos || 0,
    noteStepIdx: cardsHubState.noteStepIdx || 0,
    noteFullMode: !!cardsHubState.noteFullMode,
    forcedNoteId: cardsHubState.forcedNoteId || null,
    forcedCardKey: cardsHubState.forcedCardKey || null,
    sprintNum: cardsHubState.sprintNum || 1,
    hubDoneToday: cardsHubState.hubDoneToday || 0,
    sprintStep: cardsHubState.sprintStep || 0,
    sprintStartPos:
      typeof cardsHubState.sprintStartPos === 'number' && !Number.isNaN(cardsHubState.sprintStartPos)
        ? cardsHubState.sprintStartPos
        : 0,
    sprintFinished: !!cardsHubState.sprintFinished,
    sprintPhase: cardsHubState.sprintPhase || null,
    savedDate: today,
    updatedAt: Date.now(),
  };
  saveState(state);
}

registerBeforeSaveHook(saveCardsHubPosState);
