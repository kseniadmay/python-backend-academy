import { getDefaultActiveEchelonId } from '../domain/tracks.js';
import { ACADEMY_SCHEMA_VERSION, SRS_QUEUE_RESET_EPOCH_TS, STORE_KEY } from './constants.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { state } from './store.js';
import { addDaysToDateKey, normalizeLegacyDateToVisitStr, parseVisitTimestamp } from './time_and_streak.js';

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
      return Object.assign({}, defaults, parsed, {
        mastered: Array.isArray(parsed.mastered) ? parsed.mastered : [],
        completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      });
    }
  } catch (e) {
    logRuntimeWarning('core/state_sanitize', e);
  }
  return defaults;
}

export function sanitizeAcademyKey(k, prefix) {
  if (typeof k !== 'string') return k;
  const m = k.match(/\d+/);
  if (m) {
    return (prefix || '') + String(m[0]).padStart(3, '0');
  }
  return k.replace(/[\uFFFD\u0000-\u001F]+/g, '').trim();
}

export function sanitizeCardKey(k) {
  if (typeof k !== 'string') return k;
  const m = k.match(/(\d+):(\d+)/);
  if (m) {
    return 'Ф-' + String(m[1]).padStart(3, '0') + ':' + m[2];
  }
  return k.replace(/[\uFFFD\u0000-\u001F]+/g, '').trim();
}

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

function sanitizeSrsMapsInState(s) {
  if (s.noteSrs && typeof s.noteSrs === 'object') {
    const cleanNotes = {};
    Object.keys(s.noteSrs).forEach((k) => {
      const ck = sanitizeAcademyKey(k, 'К-');
      const v = s.noteSrs[k];
      if (!v || typeof v !== 'object') return;
      if (Array.isArray(v.focusSteps)) {
        v.focusSteps = Array.from(new Set(v.focusSteps.map(Number).filter((n) => Number.isInteger(n) && n >= 0)))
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
    const cleanCards = {};
    Object.keys(s.cardSrs).forEach((k) => {
      const ck = sanitizeCardKey(k);
      const v = s.cardSrs[k];
      if (!v || typeof v !== 'object') return;
      if ((v.interval || 0) > 365) {
        v.interval = 104;
        if (v.lastReview) v.dueDate = addDaysToDateKey(v.lastReview, 104);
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
    const cleanRatings = {};
    Object.keys(s.cardRatings).forEach((k) => {
      const ck = sanitizeCardKey(k);
      cleanRatings[ck] = Math.max(cleanRatings[ck] || 0, Number(s.cardRatings[k]) || 0);
    });
    s.cardRatings = cleanRatings;
  }
}

function sanitizePositionsAndMetaInState(s) {
  if (s.readingPositions && typeof s.readingPositions === 'object') {
    Object.keys(s.readingPositions).forEach((skId) => {
      const pos = s.readingPositions[skId];
      if (!pos || typeof pos !== 'object') return;
      if (pos.kId) pos.kId = sanitizeAcademyKey(pos.kId, 'К-');
      if (pos.fId) pos.fId = sanitizeAcademyKey(pos.fId, 'Ф-');
      if (pos.deckId) pos.deckId = sanitizeAcademyKey(pos.deckId, 'Ф-');
      if (pos.deckPositions && typeof pos.deckPositions === 'object') {
        const cleanDp = {};
        Object.keys(pos.deckPositions).forEach((dpK) => {
          const cdpK = sanitizeAcademyKey(dpK, 'Ф-');
          const dpV = pos.deckPositions[dpK];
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
      const cleanDq = [],
        seenDq = new Set();
      s.cardsHubPos.dueQueue.forEach((item) => {
        if (!item || typeof item !== 'object') return;
        const did = sanitizeAcademyKey(item.deckId, 'Ф-');
        const cidx = Number(item.cardIdx) || 0;
        const ckey = `${did}:${cidx}`;
        if (!seenDq.has(ckey)) {
          seenDq.add(ckey);
          cleanDq.push({ ...item, deckId: did, cardIdx: cidx });
        }
      });
      s.cardsHubPos.dueQueue = cleanDq;
    }
  }
  if (s.completedNoteSteps && typeof s.completedNoteSteps === 'object' && !Array.isArray(s.completedNoteSteps)) {
    const cleanSteps = {};
    Object.keys(s.completedNoteSteps).forEach((k) => {
      const m = String(k).match(/(\d+):(\d+)/);
      const ck = m ? `К-${String(m[1]).padStart(3, '0')}:${m[2]}` : /[\uFFFD\u0000-\u001F]/.test(k) ? null : k;
      if (ck) cleanSteps[ck] = Boolean(cleanSteps[ck] || s.completedNoteSteps[k]);
    });
    s.completedNoteSteps = cleanSteps;
  }
  if (s.unlockedChunks && typeof s.unlockedChunks === 'object' && !Array.isArray(s.unlockedChunks)) {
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
    if (Object.prototype.hasOwnProperty.call(s, 'funnelPreset')) delete s.funnelPreset;
    if (Object.prototype.hasOwnProperty.call(s, 'stackBranch')) delete s.stackBranch;
    const echKey = String(s.selectedEchelon ?? '');
    if (LEGACY_ECHELON_MAP[echKey]) s.selectedEchelon = LEGACY_ECHELON_MAP[echKey];
    else if (!s.selectedEchelon || !VALID_ECHELONS.includes(echKey)) s.selectedEchelon = 'start';
    if (s.celebratedEchelons && typeof s.celebratedEchelons === 'object' && !Array.isArray(s.celebratedEchelons)) {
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
  return s;
}

export const _extStateFastMap = globalThis.WeakMap ? new WeakMap() : null;

function isExtendedStateCachedValid(s) {
  if (!_extStateFastMap || !_extStateFastMap.has(s)) return false;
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
    !Object.prototype.hasOwnProperty.call(s, 'stackBranch') &&
    !Object.prototype.hasOwnProperty.call(s, 'funnelPreset') &&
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

function migrateLegacyProgressFields(s) {
  if (s.completedTasks.length > 0) {
    try {
      const curIdeRaw = localStorage.getItem('practice-ide-status');
      const curIde = curIdeRaw && typeof curIdeRaw === 'string' ? JSON.parse(curIdeRaw) : {};
      let ideChanged = false;
      s.completedTasks.forEach((tid) => {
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
    Object.keys(s.activityLog).forEach((dt) => {
      const val = Number(s.activityLog[dt]) || 0;
      if (val > 0) s.dailyXpByDate[dt] = Math.max(Number(s.dailyXpByDate[dt]) || 0, val);
    });
  }
  if (typeof s.dailyXp === 'number' && s.dailyXp > 0) {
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
    const ratingMap = { again: 1, hard: 2, good: 3, easy: 4 };
    const toNum = (v) =>
      typeof v === 'number' ? v : typeof v === 'string' ? ratingMap[v.toLowerCase()] || Number(v) || 0 : 0;
    Object.keys(s.cards).forEach((ck) => {
      const rawV = s.cards[ck],
        deckPrefix = String(ck).split(':')[0];
      if (rawV && typeof rawV === 'object' && !Array.isArray(rawV)) {
        if (rawV.rating !== undefined) {
          const rn = toNum(rawV.rating);
          if (rn > 0) s.cardRatings[ck] = Math.max(Number(s.cardRatings[ck]) || 0, rn);
        }
        if (rawV.ratings && typeof rawV.ratings === 'object') {
          Object.keys(rawV.ratings).forEach((subIdx) => {
            const rn = toNum(rawV.ratings[subIdx]);
            const fullKey = String(ck).includes(':') ? ck : `${deckPrefix}:${subIdx}`;
            if (rn > 0) s.cardRatings[fullKey] = Math.max(Number(s.cardRatings[fullKey]) || 0, rn);
          });
        }
        if (
          (rawV.reviewed || rawV.done || rawV.completed || rawV.ratings) &&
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

export function ensureExtendedState(target) {
  const s = target || state;
  if (!s || typeof s !== 'object' || isExtendedStateCachedValid(s)) return s;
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
  else if (s.completedTasks && typeof s.completedTasks === 'object')
    s.completedTasks = Object.keys(s.completedTasks)
      .filter((k) => s.completedTasks[k])
      .map((k) => Number(k) || k);
  else s.completedTasks = [];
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
  migrateLegacyProgressFields(s);
  [
    'lessonDrafts',
    'readingPositions',
    'starDrafts',
    'unitTestDrafts',
    'completedLessonSteps',
    'completedNoteSteps',
    'unlockedChunks',
  ].forEach((k) => {
    if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  });
  ['diagDraft', 'cardsHubPos', 'practiceHubPos'].forEach((k) => {
    if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = null;
  });
  if (typeof s.sandboxDraft !== 'string') s.sandboxDraft = '';
  if (typeof s.lastRoute !== 'string') s.lastRoute = '/';
  if (typeof s.soundEnabled !== 'boolean') s.soundEnabled = true;
  if (typeof s.utShowExplanations !== 'boolean') s.utShowExplanations = true;
  if (typeof s.utSkipStartModal !== 'boolean') s.utSkipStartModal = false;
  if (Object.prototype.hasOwnProperty.call(s, 'funnelPreset')) delete s.funnelPreset;
  if (Object.prototype.hasOwnProperty.call(s, 'stackBranch')) delete s.stackBranch;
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
      s.diag.gaps.forEach((g) => {
        if (g && !s.diagnosticGaps.includes(g)) s.diagnosticGaps.push(g);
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
  return s;
}

export function uniqueArrayUnion(a, b) {
  const out = [];
  const seen = new Set();
  (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).forEach((item) => {
    if (item !== null && item !== undefined && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  });
  return out;
}

function mergeSrsCollections(merged, a, b, bNewer) {
  merged.noteSrs = { ...(a.noteSrs || {}), ...(b.noteSrs || {}) };
  Object.keys(a.noteSrs || {})
    .concat(Object.keys(b.noteSrs || {}))
    .forEach((nid) => {
      const entryA = a.noteSrs?.[nid],
        entryB = b.noteSrs?.[nid];
      if (entryA && entryB) {
        const revA = entryA.lastReview || '',
          revB = entryB.lastReview || '';
        const cntA = Number(entryA.reviewCount) || 0,
          cntB = Number(entryB.reviewCount) || 0;
        const sigA = Number(entryA.lastSignalAt) || 0,
          sigB = Number(entryB.lastSignalAt) || 0;
        const pickB =
          revB > revA ||
          (revB === revA &&
            (cntB > cntA ||
              (cntB === cntA && (sigB !== sigA ? sigB > sigA : (entryB.step || 0) >= (entryA.step || 0)))));
        merged.noteSrs[nid] = { ...entryA, ...(pickB ? entryB : entryA) };
      } else merged.noteSrs[nid] = entryB || entryA;
    });
  merged.cardSrs = { ...(a.cardSrs || {}), ...(b.cardSrs || {}) };
  Object.keys(a.cardSrs || {})
    .concat(Object.keys(b.cardSrs || {}))
    .forEach((ck) => {
      const entryA = a.cardSrs?.[ck],
        entryB = b.cardSrs?.[ck];
      if (entryA && entryB) {
        const revA = entryA.lastReview || '',
          revB = entryB.lastReview || '';
        const tsA = Number(entryA.reviewedAt) || 0,
          tsB = Number(entryB.reviewedAt) || 0;
        const pickB =
          revB !== revA
            ? revB > revA
            : tsA !== tsB
              ? tsB > tsA
              : bNewer ||
                (entryB.lapses || 0) > (entryA.lapses || 0) ||
                ((entryB.lapses || 0) === (entryA.lapses || 0) && (entryB.reps || 0) >= (entryA.reps || 0));
        merged.cardSrs[ck] = { ...(pickB ? entryB : entryA) };
      } else merged.cardSrs[ck] = { ...(entryB || entryA) };
      if (merged.cardSrs[ck] && typeof merged.cardSrs[ck].lastGrade === 'number' && merged.cardSrs[ck].lastGrade > 0) {
        merged.cardRatings[ck] = merged.cardSrs[ck].lastGrade;
      }
    });
  merged.taskSrs = { ...(a.taskSrs || {}), ...(b.taskSrs || {}) };
  Object.keys(a.taskSrs || {})
    .concat(Object.keys(b.taskSrs || {}))
    .forEach((tk) => {
      const ea = a.taskSrs?.[tk],
        eb = b.taskSrs?.[tk];
      if (ea && eb) {
        const ra = String(ea.lastReviewed || ''),
          rb = String(eb.lastReviewed || '');
        const tsA = Number(ea.reviewedAt) || 0,
          tsB = Number(eb.reviewedAt) || 0;
        const repsA = Number(ea.reps) || 0,
          repsB = Number(eb.reps) || 0;
        const pickB = rb !== ra ? rb > ra : tsA !== tsB ? tsB > tsA : repsA !== repsB ? repsB > repsA : bNewer;
        merged.taskSrs[tk] = { ...(pickB ? eb : ea) };
      } else merged.taskSrs[tk] = { ...(eb || ea) };
    });
}

function mergeDraftsAndPositions(merged, a, b) {
  merged.lessonDrafts = { ...(a.lessonDrafts || {}) };
  Object.keys(b.lessonDrafts || {}).forEach((lid) => {
    const da = merged.lessonDrafts[lid],
      db = b.lessonDrafts[lid];
    if (!da || typeof da !== 'object') merged.lessonDrafts[lid] = db;
    else if (db && typeof db === 'object') {
      const pickB = (db.updatedAt || 0) >= (da.updatedAt || 0);
      merged.lessonDrafts[lid] = { ...da, ...(pickB ? db : da) };
      ['practiceCode', 'taskCode', 'practice2Code', 'task2Code', 'debugCode'].forEach((ck) => {
        if (db[ck] && (!da[ck] || pickB)) merged.lessonDrafts[lid][ck] = db[ck];
        else if (da[ck]) merged.lessonDrafts[lid][ck] = da[ck];
      });
    }
  });
  const seenBugKeys = new Set();
  merged.bugReports = (Array.isArray(a.bugReports) ? a.bugReports : [])
    .concat(Array.isArray(b.bugReports) ? b.bugReports : [])
    .filter((item) => {
      if (!item || typeof item !== 'object') return false;
      const key = `${item.timestamp || ''}|${item.context || ''}|${item.text || ''}`;
      return !seenBugKeys.has(key) && seenBugKeys.add(key);
    });
  ['readingPositions', 'unitTestDrafts'].forEach((field) => {
    merged[field] = { ...(a[field] || {}) };
    Object.keys(b[field] || {}).forEach((k) => {
      const prev = merged[field][k],
        next = b[field][k];
      if (!prev || (next?.updatedAt || 0) >= (prev.updatedAt || 0)) merged[field][k] = next;
    });
  });
  ['diagDraft', 'cardsHubPos', 'practiceHubPos'].forEach((field) => {
    if (a[field] && b[field])
      merged[field] = (b[field].updatedAt || 0) >= (a[field].updatedAt || 0) ? b[field] : a[field];
    else merged[field] = b[field] || a[field] || null;
  });
}

export function mergeProgressStates(baseRaw, incomingRaw) {
  const a = ensureExtendedState({ ...(baseRaw || {}) });
  const b = ensureExtendedState({ ...(incomingRaw || {}) });
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  const merged = { ...a, ...b };
  merged.schemaVersion = Math.max(a.schemaVersion || 1, b.schemaVersion || 1, ACADEMY_SCHEMA_VERSION);
  merged.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0) || Date.now();
  merged.xp = Math.max(a.xp || 0, b.xp || 0);
  merged.streak = Math.max(a.streak || 0, b.streak || 0);
  merged.bestStreak = Math.max(a.bestStreak || 0, b.bestStreak || 0, merged.streak);
  merged.streakFreezes = Math.max(a.streakFreezes || 0, b.streakFreezes || 0);
  merged.mockCompletedCount = Math.max(a.mockCompletedCount || 0, b.mockCompletedCount || 0);
  merged.diagCompleted = Boolean(a.diagCompleted || b.diagCompleted);
  merged.diagScore = Math.max(a.diagScore || 0, b.diagScore || 0);
  merged.diagTotal = Math.max(a.diagTotal || 0, b.diagTotal || 0);
  merged.dayCutoffHour =
    typeof b.dayCutoffHour === 'number' && bNewer
      ? b.dayCutoffHour
      : typeof a.dayCutoffHour === 'number'
        ? a.dayCutoffHour
        : 4;
  if (a.lastVisit && b.lastVisit) {
    const tsA = parseVisitTimestamp(a.lastVisit),
      tsB = parseVisitTimestamp(b.lastVisit);
    merged.lastVisit =
      tsA > 0 && tsB > 0 ? (tsA >= tsB ? a.lastVisit : b.lastVisit) : bNewer ? b.lastVisit : a.lastVisit;
  } else merged.lastVisit = b.lastVisit || a.lastVisit || null;
  [
    'mastered',
    'completedLessons',
    'completedTasks',
    'readNotes',
    'reviewedDecks',
    'passedUnitTests',
    'passedBosses',
    'diagnosticGaps',
  ].forEach((k) => {
    merged[k] = uniqueArrayUnion(a[k], b[k]);
  });
  merged.skillMastery = {};
  Object.keys(a.skillMastery || {})
    .concat(Object.keys(b.skillMastery || {}))
    .forEach((sid) => {
      merged.skillMastery[sid] = Math.max(Number(a.skillMastery[sid]) || 0, Number(b.skillMastery[sid]) || 0);
    });
  merged.dailyXpByDate = {};
  Object.keys(a.dailyXpByDate || {})
    .concat(Object.keys(b.dailyXpByDate || {}))
    .forEach((dt) => {
      merged.dailyXpByDate[dt] = Math.max(Number(a.dailyXpByDate[dt]) || 0, Number(b.dailyXpByDate[dt]) || 0);
    });
  merged.cardRatings = { ...(a.cardRatings || {}), ...(b.cardRatings || {}) };
  Object.keys(a.cardRatings || {}).forEach((ck) => {
    if (b.cardRatings?.[ck] !== undefined)
      merged.cardRatings[ck] = Math.max(Number(a.cardRatings[ck]) || 0, Number(b.cardRatings[ck]) || 0);
  });
  mergeSrsCollections(merged, a, b, bNewer);
  const pickPdl = (v) => (v === 3 || v === 5 || v === 10 ? v : 0);
  merged.practiceDailyLimit = bNewer ? pickPdl(b.practiceDailyLimit) : pickPdl(a.practiceDailyLimit);
  mergeDraftsAndPositions(merged, a, b);
  merged.sandboxDraft = bNewer && b.sandboxDraft ? b.sandboxDraft : a.sandboxDraft || b.sandboxDraft || '';
  merged.lastRoute =
    bNewer && b.lastRoute && b.lastRoute !== '/'
      ? b.lastRoute
      : a.lastRoute && a.lastRoute !== '/'
        ? a.lastRoute
        : b.lastRoute || '/';
  merged.starDrafts = { ...(a.starDrafts || {}), ...(b.starDrafts || {}) };
  merged.theme = bNewer ? b.theme || a.theme : a.theme || b.theme;
  if (Object.prototype.hasOwnProperty.call(merged, 'funnelPreset')) delete merged.funnelPreset;
  if (Object.prototype.hasOwnProperty.call(merged, 'stackBranch')) delete merged.stackBranch;
  merged.selectedEchelon = bNewer ? b.selectedEchelon || a.selectedEchelon : a.selectedEchelon || b.selectedEchelon;
  merged.unitSortMode = bNewer ? b.unitSortMode || a.unitSortMode : a.unitSortMode || b.unitSortMode;
  merged.celebratedEchelons = { ...(a.celebratedEchelons || {}), ...(b.celebratedEchelons || {}) };
  const srsFloor = typeof SRS_QUEUE_RESET_EPOCH_TS === 'number' ? SRS_QUEUE_RESET_EPOCH_TS : 1796922700000;
  merged.srsQueueResetAt = Math.max(Number(a.srsQueueResetAt) || 0, Number(b.srsQueueResetAt) || 0, srsFloor);
  const pickUtPref = (x, y, dflt) => (typeof x === 'boolean' ? x : typeof y === 'boolean' ? y : dflt);
  merged.utShowExplanations = bNewer
    ? pickUtPref(b.utShowExplanations, a.utShowExplanations, true)
    : pickUtPref(a.utShowExplanations, b.utShowExplanations, true);
  merged.utSkipStartModal = bNewer
    ? pickUtPref(b.utSkipStartModal, a.utSkipStartModal, false)
    : pickUtPref(a.utSkipStartModal, b.utSkipStartModal, false);
  return ensureExtendedState(sanitizeAcademyState(merged));
}

export function mergeIdeStatusMaps(baseMap, incMap) {
  const out = {};
  Object.keys(baseMap || {}).forEach((k) => {
    const v = baseMap[k];
    out[k] = v === 'mastered' || v === 'solved' ? 'mastered' : v;
  });
  Object.keys(incMap || {}).forEach((k) => {
    const v = incMap[k];
    if (out[k] === 'mastered' || out[k] === 'solved' || v === 'mastered' || v === 'solved') {
      out[k] = 'mastered';
    } else if (v && !out[k]) {
      out[k] = v;
    }
  });
  return out;
}

export function mergeIdeDraftMaps(baseDrafts, incDrafts) {
  const out = Object.assign({}, baseDrafts || {});
  Object.keys(incDrafts || {}).forEach((k) => {
    const v = incDrafts[k];
    if (typeof v === 'string' && v.trim().length > 0) {
      out[k] = v;
    }
  });
  return out;
}

export function safeParseJsonObj(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const p = JSON.parse(raw);
    return p && typeof p === 'object' && !Array.isArray(p) ? p : null;
  } catch (e) {
    return null;
  }
}
