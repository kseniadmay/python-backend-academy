import { getActiveState } from './app_bus.js';
import { ACADEMY_SCHEMA_VERSION, SRS_QUEUE_RESET_EPOCH_TS, STORE_KEY } from './constants.js';
import { addDaysToDateKeyPure, normalizeLegacyDateToVisitStr, parseVisitTimestamp } from './date_utils.js';
import { logRuntimeWarning } from './safe_runtime.js';

/** @returns {import('../types.d.ts').AcademyState} */
export function createDefaultAcademyState() {
  const defaults = {
    updatedAt: 0,
    streak: 0,
    lastVisit: null,
    mastered: [],
    theme: null,
    completedLessons: [],
    dashAccordionOpen: false,
    showHotkeyHints: false,
    dayCutoffHour: 4,
  };
  return ensureExtendedState(defaults, { skipIdeSync: true });
}

/** @returns {import('../types.d.ts').AcademyState} */
export function loadState() {
  const defaults = {
    streak: 0,
    lastVisit: null,
    mastered: [],
    theme: null,
    completedLessons: [],
    dashAccordionOpen: false,
    showHotkeyHints: false,
    dayCutoffHour: 4,
  };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return ensureExtendedState(
        Object.assign({}, defaults, parsed, {
          mastered: Array.isArray(parsed.mastered) ? parsed.mastered : [],
          completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
        })
      );
    }
  } catch (e) {
    logRuntimeWarning('core/state_sanitize', e);
  }
  return ensureExtendedState(defaults);
}

/** @param {string} k @param {string} [prefix] @returns {string} */
export function sanitizeAcademyKey(k, prefix) {
  if (typeof k !== 'string') return k;
  const m = k.match(/\d+/);
  if (m) {
    return (prefix || '') + String(m[0]).padStart(3, '0');
  }
  return k.replace(/[\uFFFD\u0000-\u001F]+/g, '').trim();
}

/** @param {string} k @returns {string} */
export function sanitizeCardKey(k) {
  if (typeof k !== 'string') return k;
  const m = k.match(/(\d+):(\d+)/);
  if (m) {
    return 'Ф-' + String(m[1]).padStart(3, '0') + ':' + m[2];
  }
  return k.replace(/[\uFFFD\u0000-\u001F]+/g, '').trim();
}

/** @type {Record<string, string>} */
const LEGACY_ECHELON_MAP = {
  1: 'start',
  2: 'junior',
  3: 'junior_plus',
  4: 'middle_bigtech',
  5: 'junior_plus',
  6: 'middle_bigtech',
  hr: 'start',
  screening: 'start',
  algo: 'junior',
  backend: 'junior',
  infra: 'junior_plus',
  system_design: 'middle_bigtech',
};
const VALID_ECHELONS = ['all', 'start', 'junior', 'junior_plus', 'middle_bigtech'];

/** @param {import('../types.d.ts').AcademyState} s */
function sanitizeSrsMapsInState(s) {
  if (s.noteSrs && typeof s.noteSrs === 'object') {
    /** @type {Record<string, import('../types.d.ts').NoteSrsEntry>} */
    const cleanNotes = {};
    Object.keys(s.noteSrs).forEach((k) => {
      const ck = sanitizeAcademyKey(k, 'К-');
      const v = s.noteSrs[k];
      if (!v || typeof v !== 'object') return;
      if (Array.isArray(v.focusSteps)) {
        v.focusSteps = Array.from(
          new Set(v.focusSteps.map(Number).filter((/** @type {number} */ n) => Number.isInteger(n) && n >= 0))
        )
          .sort((a, b) => a - b)
          .slice(0, 12);
      }
      const cur = cleanNotes[ck];
      if (
        !cur ||
        (v.step || 0) > (cur.step || 0) ||
        ((v.step || 0) === (cur.step || 0) &&
          ((v.interval || 0) > (cur.interval || 0) || (v.lastReview || '') > (cur.lastReview || '')))
      ) {
        cleanNotes[ck] = { ...v };
      }
    });
    s.noteSrs = cleanNotes;
  }
  if (s.cardSrs && typeof s.cardSrs === 'object') {
    /** @type {Record<string, import('../types.d.ts').CardSrsEntry>} */
    const cleanCards = {};
    Object.keys(s.cardSrs).forEach((k) => {
      const ck = sanitizeCardKey(k);
      const v = s.cardSrs[k];
      if (!v || typeof v !== 'object') return;
      if ((v.interval || 0) > 365) {
        v.interval = 104;
        if (v.lastReview) v.dueDate = addDaysToDateKeyPure(v.lastReview, 104);
      }
      const cur = cleanCards[ck];
      if (!cur) {
        cleanCards[ck] = { ...v };
        return;
      }
      const vRev = v.lastReview || '',
        cRev = cur.lastReview || '';
      const vTs = Number(v.reviewedAt) || 0,
        cTs = Number(cur.reviewedAt) || 0;
      const vNewer =
        vRev !== cRev
          ? vRev > cRev
          : vTs !== cTs
            ? vTs > cTs
            : (v.reps || 0) > (cur.reps || 0) ||
              ((v.reps || 0) === (cur.reps || 0) && (v.interval || 0) > (cur.interval || 0));
      if (vNewer) cleanCards[ck] = { ...v };
    });
    s.cardSrs = cleanCards;
  }
  if (s.cardRatings && typeof s.cardRatings === 'object') {
    /** @type {Record<string, number>} */
    const cleanRatings = {};
    Object.keys(s.cardRatings).forEach((k) => {
      const ck = sanitizeCardKey(k);
      cleanRatings[ck] = Math.max(cleanRatings[ck] || 0, Number(s.cardRatings[k]) || 0);
    });
    s.cardRatings = cleanRatings;
  }
}

/** @param {import('../types.d.ts').AcademyState} s */
function sanitizePositionsAndMetaInState(s) {
  if (s.readingPositions && typeof s.readingPositions === 'object') {
    Object.keys(s.readingPositions).forEach((skId) => {
      const pos = s.readingPositions[skId];
      if (!pos || typeof pos !== 'object') return;
      if (pos.kId) pos.kId = sanitizeAcademyKey(pos.kId, 'К-');
      if (pos.fId) pos.fId = sanitizeAcademyKey(pos.fId, 'Ф-');
      if (pos.deckId) pos.deckId = sanitizeAcademyKey(pos.deckId, 'Ф-');
      if (pos.deckPositions && typeof pos.deckPositions === 'object') {
        const dpMap = pos.deckPositions;
        /** @type {Record<string, import('../types.d.ts').DeckReadingPosition>} */
        const cleanDp = {};
        Object.keys(dpMap).forEach((dpK) => {
          const cdpK = sanitizeAcademyKey(dpK, 'Ф-');
          const dpV = dpMap[dpK];
          if (!cleanDp[cdpK] || (dpV && (dpV.sessionLearned || 0) > (cleanDp[cdpK].sessionLearned || 0)))
            cleanDp[cdpK] = dpV;
        });
        pos.deckPositions = cleanDp;
      }
    });
  }
  if (s.cardsHubPos && typeof s.cardsHubPos === 'object') {
    if (s.cardsHubPos.deckId) s.cardsHubPos.deckId = sanitizeAcademyKey(s.cardsHubPos.deckId, 'Ф-');
    if (Array.isArray(s.cardsHubPos.dueQueue)) {
      /** @type {import('../types.d.ts').DueQueueItem[]} */
      const cleanDq = [],
        seenDq = new Set();
      s.cardsHubPos.dueQueue.forEach((/** @type {unknown} */ item) => {
        if (!item || typeof item !== 'object') return;
        const rec = /** @type {Record<string, unknown>} */ (item);
        const did = sanitizeAcademyKey(String(rec.deckId ?? ''), 'Ф-');
        const cidx = Number(rec.cardIdx) || 0;
        const ckey = `${did}:${cidx}`;
        if (!seenDq.has(ckey)) {
          seenDq.add(ckey);
          cleanDq.push({ .../** @type {import('../types.d.ts').DueQueueItem} */ (item), deckId: did, cardIdx: cidx });
        }
      });
      s.cardsHubPos.dueQueue = cleanDq;
    }
  }
  if (s.completedNoteSteps && typeof s.completedNoteSteps === 'object' && !Array.isArray(s.completedNoteSteps)) {
    /** @type {Record<string, boolean>} */
    const cleanSteps = {};
    Object.keys(s.completedNoteSteps).forEach((k) => {
      const m = String(k).match(/(\d+):(\d+)/);
      const ck = m ? `К-${String(m[1]).padStart(3, '0')}:${m[2]}` : /[\uFFFD\u0000-\u001F]/.test(k) ? null : k;
      if (ck) cleanSteps[ck] = Boolean(cleanSteps[ck] || s.completedNoteSteps[k]);
    });
    s.completedNoteSteps = cleanSteps;
  }
  if (s.unlockedChunks && typeof s.unlockedChunks === 'object' && !Array.isArray(s.unlockedChunks)) {
    /** @type {Record<string, boolean>} */
    const cleanChunks = {};
    Object.keys(s.unlockedChunks).forEach((k) => {
      const ks = String(k);
      const m = ks.match(/^skill:.*?(\d+):(\d+):(\d+)$/);
      const ck = m
        ? `skill:К-${String(m[1]).padStart(3, '0')}:${m[2]}:${m[3]}`
        : /[\uFFFD\u0000-\u001F]/.test(ks)
          ? null
          : ks;
      if (ck) cleanChunks[ck] = Boolean(cleanChunks[ck] || s.unlockedChunks[k]);
    });
    s.unlockedChunks = cleanChunks;
  }
  if (Array.isArray(s.bugReports)) {
    /** @type {Array<{ text: string, context: string } & Record<string, unknown>>} */
    const cleanBugs = [],
      seenBugs = new Set();
    s.bugReports.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const cleanText = String(item.text || '')
        .replace(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]+/g, '')
        .trim()
        .slice(0, 2000);
      if (!cleanText) return;
      const cleanCtx = String(item.context || '')
        .replace(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]+/g, '')
        .trim()
        .slice(0, 500);
      const dedupKey = `${item.timestamp || ''}|${cleanCtx}|${cleanText}`;
      if (!seenBugs.has(dedupKey)) {
        seenBugs.add(dedupKey);
        cleanBugs.push({ ...item, text: cleanText, context: cleanCtx });
      }
    });
    s.bugReports = cleanBugs;
  }
}

/** @param {import('../types.d.ts').AcademyState} s @returns {import('../types.d.ts').AcademyState} */
export function sanitizeAcademyState(s) {
  if (!s || typeof s !== 'object') return s;
  if (s.dayCutoffHour !== undefined) {
    const dch = Number(s.dayCutoffHour);
    s.dayCutoffHour = !Number.isNaN(dch) && dch >= 0 && dch <= 23 ? Math.floor(dch) : 4;
  }
  try {
    if (Array.isArray(s.readNotes)) {
      const seen = new Set();
      s.readNotes = s.readNotes.map((x) => sanitizeAcademyKey(x, 'К-')).filter((x) => x && !seen.has(x) && seen.add(x));
    }
    if (Array.isArray(s.reviewedDecks)) {
      const seen = new Set();
      s.reviewedDecks = s.reviewedDecks
        .map((x) => sanitizeAcademyKey(x, 'Ф-'))
        .filter((x) => x && !seen.has(x) && seen.add(x));
    }
    sanitizeSrsMapsInState(s);
    sanitizePositionsAndMetaInState(s);
    if (Object.hasOwn(s, 'funnelPreset')) Reflect.deleteProperty(s, 'funnelPreset');
    if (Object.hasOwn(s, 'stackBranch')) Reflect.deleteProperty(s, 'stackBranch');
    const echKey = String(s.selectedEchelon ?? '');
    if (LEGACY_ECHELON_MAP[echKey]) s.selectedEchelon = LEGACY_ECHELON_MAP[echKey];
    else if (!s.selectedEchelon || !VALID_ECHELONS.includes(echKey)) s.selectedEchelon = 'start';
    if (s.celebratedEchelons && typeof s.celebratedEchelons === 'object' && !Array.isArray(s.celebratedEchelons)) {
      /** @type {Record<string, boolean>} */
      const cleanCel = {};
      Object.keys(s.celebratedEchelons).forEach((ck) => {
        const targetKey = LEGACY_ECHELON_MAP[ck] || ck;
        if (VALID_ECHELONS.includes(targetKey) && s.celebratedEchelons[ck]) cleanCel[targetKey] = true;
      });
      s.celebratedEchelons = cleanCel;
    } else {
      s.celebratedEchelons = {};
    }
    const srsFloor = typeof SRS_QUEUE_RESET_EPOCH_TS === 'number' ? SRS_QUEUE_RESET_EPOCH_TS : 1796922700000;
    s.srsQueueResetAt = Math.max(Number(s.srsQueueResetAt) || 0, srsFloor);
    s.updatedAt = Date.now();
  } catch (err) {
    logRuntimeWarning('core/state_sanitize', err);
  }
  return /** @type {import('../types.d.ts').AcademyState} */ (s);
}

export const _extStateFastMap = globalThis.WeakMap ? new WeakMap() : null;

/** @param {import('../types.d.ts').AcademyState} s */
function isExtendedStateCachedValid(s) {
  if (!_extStateFastMap?.has(s)) return false;
  const m = _extStateFastMap.get(s);
  return (
    Array.isArray(s.readNotes) &&
    Array.isArray(s.reviewedDecks) &&
    Array.isArray(s.passedUnitTests) &&
    Array.isArray(s.completedTasks) &&
    Array.isArray(s.mastered) &&
    Array.isArray(s.diagnosticGaps) &&
    Boolean(s.cardRatings && typeof s.cardRatings === 'object' && s.cardSrs && typeof s.cardSrs === 'object') &&
    Boolean(s.noteSrs && typeof s.noteSrs === 'object' && s.taskSrs && typeof s.taskSrs === 'object') &&
    typeof s.practiceDailyLimit === 'number' &&
    Boolean(s.readingPositions && s.dailyXpByDate && s.skillMastery && s.completedNoteSteps && s.unlockedChunks) &&
    !Object.hasOwn(s, 'stackBranch') &&
    !Object.hasOwn(s, 'funnelPreset') &&
    typeof s.selectedEchelon === 'string' &&
    VALID_ECHELONS.includes(s.selectedEchelon) &&
    m.ctRef === s.completedTasks &&
    m.ctLen === s.completedTasks.length &&
    m.cardsRef === s.cards &&
    m.actRef === s.activityLog &&
    m.diagRef === s.diag &&
    m.rdLen === s.reviewedDecks.length &&
    m.dxp === s.dailyXp
  );
}

/**
 * @param {import('../types.d.ts').AcademyState} s
 * @param {{ skipIdeSync?: boolean }} [opts]
 */
function migrateLegacyProgressFields(s, opts) {
  const skipIdeSync = Boolean(opts?.skipIdeSync);
  if (!skipIdeSync && s.completedTasks.length > 0) {
    try {
      const curIdeRaw = localStorage.getItem('practice-ide-status');
      const curIde = curIdeRaw && typeof curIdeRaw === 'string' ? JSON.parse(curIdeRaw) : {};
      let ideChanged = false;
      s.completedTasks.forEach((/** @type {unknown} */ tid) => {
        const tk = String(tid);
        if (tk && curIde[tk] !== 'mastered') {
          curIde[tk] = 'mastered';
          ideChanged = true;
        }
      });
      if (ideChanged) {
        const ser = JSON.stringify(curIde);
        localStorage.setItem('practice-ide-status', ser);
        try {
          localStorage.setItem('practice-ide-status-backup', ser);
        } catch (err) {
          logRuntimeWarning('core/state_sanitize', err);
        }
      }
    } catch (err) {
      logRuntimeWarning('core/state_sanitize', err);
    }
  }
  if (s.activityLog && typeof s.activityLog === 'object' && !Array.isArray(s.activityLog)) {
    const actLog = s.activityLog;
    Object.keys(actLog).forEach((dt) => {
      const val = Number(actLog[dt]) || 0;
      if (val > 0) s.dailyXpByDate[dt] = Math.max(Number(s.dailyXpByDate[dt]) || 0, val);
    });
  }
  if (typeof s.dailyXp === 'number' && s.dailyXp > 0) {
    /** @type {string | null} */
    let dk = null;
    if (typeof s.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.lastActiveDate.trim()))
      dk = s.lastActiveDate.trim();
    else if (s.lastVisit) {
      const ts = parseVisitTimestamp(s.lastVisit);
      if (ts > 0) {
        const dt = new Date(ts);
        dk = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      }
    }
    if (dk) s.dailyXpByDate[dk] = Math.max(Number(s.dailyXpByDate[dk]) || 0, s.dailyXp);
  }
  if (s.cards && typeof s.cards === 'object' && !Array.isArray(s.cards)) {
    const cardsMap = s.cards;
    /** @type {Record<string, number>} */
    const ratingMap = { again: 1, hard: 2, good: 3, easy: 4 };
    /** @param {unknown} v */
    const toNum = (v) =>
      typeof v === 'number' ? v : typeof v === 'string' ? ratingMap[v.toLowerCase()] || Number(v) || 0 : 0;
    Object.keys(cardsMap).forEach((ck) => {
      const rawV = cardsMap[ck],
        deckPrefix = String(ck).split(':')[0];
      if (rawV && typeof rawV === 'object' && !Array.isArray(rawV)) {
        const rawRec = /** @type {Record<string, unknown>} */ (rawV);
        if (rawRec.rating !== undefined) {
          const rn = toNum(rawRec.rating);
          if (rn > 0) s.cardRatings[ck] = Math.max(Number(s.cardRatings[ck]) || 0, rn);
        }
        if (rawRec.ratings && typeof rawRec.ratings === 'object') {
          const ratingsObj = /** @type {Record<string, unknown>} */ (rawRec.ratings);
          Object.keys(ratingsObj).forEach((subIdx) => {
            const rn = toNum(ratingsObj[subIdx]);
            const fullKey = String(ck).includes(':') ? ck : `${deckPrefix}:${subIdx}`;
            if (rn > 0) s.cardRatings[fullKey] = Math.max(Number(s.cardRatings[fullKey]) || 0, rn);
          });
        }
        if (
          (rawRec.reviewed || rawRec.done || rawRec.completed || rawRec.ratings) &&
          /^Ф-\d+/.test(deckPrefix) &&
          !s.reviewedDecks.includes(deckPrefix)
        )
          s.reviewedDecks.push(deckPrefix);
      } else {
        const numV = toNum(rawV);
        if (numV > 0) s.cardRatings[ck] = Math.max(Number(s.cardRatings[ck]) || 0, numV);
        if (/^Ф-\d+/.test(deckPrefix) && !s.reviewedDecks.includes(deckPrefix)) s.reviewedDecks.push(deckPrefix);
      }
    });
  }
}

/** @param {Partial<import('../types.d.ts').AcademyState> | Record<string, unknown> | null} [target] @param {{ skipIdeSync?: boolean }} [opts] @returns {import('../types.d.ts').AcademyState} */
export function ensureExtendedState(target, opts) {
  const s = /** @type {import('../types.d.ts').AcademyState} */ (/** @type {unknown} */ (target || getActiveState()));
  if (!s || typeof s !== 'object' || isExtendedStateCachedValid(s)) {
    return s;
  }
  if (typeof s.schemaVersion !== 'number') s.schemaVersion = ACADEMY_SCHEMA_VERSION;
  if (typeof s.updatedAt !== 'number') s.updatedAt = Date.now();
  if (typeof s.streak !== 'number') s.streak = 0;
  if (typeof s.dayCutoffHour !== 'number' || s.dayCutoffHour < 0 || s.dayCutoffHour > 23) s.dayCutoffHour = 4;
  if (!Array.isArray(s.bugReports)) s.bugReports = [];
  if (typeof s.zenRailCollapsed !== 'boolean') s.zenRailCollapsed = false;
  if (typeof s.srsIntensiveMode !== 'boolean') s.srsIntensiveMode = false;
  if (!s.taskSrs || typeof s.taskSrs !== 'object' || Array.isArray(s.taskSrs)) s.taskSrs = {};
  const pdl = Number(s.practiceDailyLimit);
  s.practiceDailyLimit = pdl === 3 || pdl === 5 || pdl === 10 ? pdl : 0;
  if (typeof s.bestStreak !== 'number') s.bestStreak = s.streak || 0;
  if (s.lastVisit === undefined) s.lastVisit = null;
  if (!s.lastVisit && typeof s.lastActiveDate === 'string' && s.lastActiveDate.trim())
    s.lastVisit = normalizeLegacyDateToVisitStr(s.lastActiveDate);
  else if (typeof s.lastVisit === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.lastVisit.trim()))
    s.lastVisit = normalizeLegacyDateToVisitStr(s.lastVisit);
  if (!Array.isArray(s.mastered)) s.mastered = [];
  if (!Array.isArray(s.completedLessons)) s.completedLessons = [];
  if (Array.isArray(s.completedTasks)) s.completedTasks = s.completedTasks.map((x) => Number(x) || x).filter(Boolean);
  else if (s.completedTasks && typeof s.completedTasks === 'object') {
    const ctMap = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (s.completedTasks));
    s.completedTasks = Object.keys(ctMap)
      .filter((k) => ctMap[k])
      .map((k) => Number(k) || k);
  } else s.completedTasks = [];
  if (typeof s.xp !== 'number') s.xp = 0;
  if (!s.dailyGoal) s.dailyGoal = 50;
  if (!s.dailyXpByDate || typeof s.dailyXpByDate !== 'object') s.dailyXpByDate = {};
  if (typeof s.streakFreezes !== 'number') s.streakFreezes = 1;
  if (typeof s.showHotkeyHints !== 'boolean') s.showHotkeyHints = false;
  if (!s.skillMastery || typeof s.skillMastery !== 'object') s.skillMastery = {};
  if (!Array.isArray(s.readNotes)) s.readNotes = [];
  if (!Array.isArray(s.reviewedDecks)) s.reviewedDecks = [];
  if (s.reviewedDecks.includes('Ф-005') && !s.reviewedDecks.includes('Ф-229')) s.reviewedDecks.push('Ф-229');
  if (s.reviewedDecks.includes('Ф-229') && !s.reviewedDecks.includes('Ф-005')) s.reviewedDecks.push('Ф-005');
  if (s.reviewedDecks.includes('Ф-006') && !s.reviewedDecks.includes('Ф-231')) s.reviewedDecks.push('Ф-231');
  if (s.reviewedDecks.includes('Ф-231') && !s.reviewedDecks.includes('Ф-006')) s.reviewedDecks.push('Ф-006');
  if (!Array.isArray(s.passedUnitTests)) s.passedUnitTests = [];
  if (!Array.isArray(s.passedBosses)) s.passedBosses = [];
  if (typeof s.mockCompletedCount !== 'number') s.mockCompletedCount = 0;
  if (!s.cardRatings || typeof s.cardRatings !== 'object') s.cardRatings = {};
  if (!s.cardSrs || typeof s.cardSrs !== 'object') s.cardSrs = {};
  if (!s.noteSrs || typeof s.noteSrs !== 'object') s.noteSrs = {};
  migrateLegacyProgressFields(s, opts);
  const sRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (s));
  [
    'lessonDrafts',
    'readingPositions',
    'starDrafts',
    'unitTestDrafts',
    'completedLessonSteps',
    'completedNoteSteps',
    'unlockedChunks',
  ].forEach((k) => {
    if (!sRec[k] || typeof sRec[k] !== 'object') sRec[k] = {};
  });
  ['diagDraft', 'cardsHubPos', 'practiceHubPos'].forEach((k) => {
    if (!sRec[k] || typeof sRec[k] !== 'object' || Array.isArray(sRec[k])) sRec[k] = null;
  });
  if (typeof s.sandboxDraft !== 'string') s.sandboxDraft = '';
  if (typeof s.lastRoute !== 'string') s.lastRoute = '/';
  if (typeof s.soundEnabled !== 'boolean') s.soundEnabled = true;
  if (typeof s.utShowExplanations !== 'boolean') s.utShowExplanations = true;
  if (typeof s.utSkipStartModal !== 'boolean') s.utSkipStartModal = false;
  if (Object.hasOwn(s, 'funnelPreset')) Reflect.deleteProperty(s, 'funnelPreset');
  if (Object.hasOwn(s, 'stackBranch')) Reflect.deleteProperty(s, 'stackBranch');
  if (Object.hasOwn(s, 'gistToken')) Reflect.deleteProperty(s, 'gistToken');
  if (!s.unitSortMode || !['priority', 'number'].includes(s.unitSortMode)) s.unitSortMode = 'priority';
  if (!s.pathViewMode || !['game', 'pro'].includes(s.pathViewMode)) s.pathViewMode = 'game';
  const echKey = String(s.selectedEchelon ?? '');
  if (LEGACY_ECHELON_MAP[echKey]) s.selectedEchelon = LEGACY_ECHELON_MAP[echKey];
  if (!s.selectedEchelon || !VALID_ECHELONS.includes(String(s.selectedEchelon))) s.selectedEchelon = 'start';
  if (!s.pathNodeStyle || !['paw', 'button'].includes(s.pathNodeStyle)) s.pathNodeStyle = 'button';
  if (!Array.isArray(s.diagnosticGaps)) s.diagnosticGaps = [];
  if (typeof s.diagCompleted !== 'boolean') s.diagCompleted = false;
  if (typeof s.diagScore !== 'number') s.diagScore = 0;
  if (typeof s.diagTotal !== 'number') s.diagTotal = 0;
  if (s.diag && typeof s.diag === 'object' && !Array.isArray(s.diag)) {
    if (s.diag.completed) s.diagCompleted = true;
    if (typeof s.diag.score === 'number') s.diagScore = Math.max(s.diagScore || 0, s.diag.score);
    if (typeof s.diag.total === 'number') s.diagTotal = Math.max(s.diagTotal || 0, s.diag.total);
    if (Array.isArray(s.diag.gaps))
      s.diag.gaps.forEach((/** @type {unknown} */ g) => {
        if (typeof g === 'string' && g && !s.diagnosticGaps.includes(g)) s.diagnosticGaps.push(g);
      });
  }
  _extStateFastMap?.set(s, {
    ctRef: s.completedTasks,
    ctLen: s.completedTasks.length,
    cardsRef: s.cards,
    actRef: s.activityLog,
    diagRef: s.diag,
    rdLen: s.reviewedDecks.length,
    dxp: s.dailyXp,
  });
  return /** @type {import('../types.d.ts').AcademyState} */ (s);
}
