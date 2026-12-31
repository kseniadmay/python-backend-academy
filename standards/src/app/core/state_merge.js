import { getActiveState } from './app_bus.js';
import { ACADEMY_SCHEMA_VERSION, SRS_QUEUE_RESET_EPOCH_TS } from './constants.js';
import { parseVisitTimestamp } from './date_utils.js';
import { runtimeCache } from './runtime_cache.js';
import { ensureExtendedState, sanitizeAcademyState } from './state_sanitize.js';

/** @template T @param {T[] | null | undefined} a @param {T[] | null | undefined} b @returns {T[]} */
export function uniqueArrayUnion(a, b) {
  /** @type {T[]} */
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

/**
 * @param {Record<string, any>} merged
 * @param {Record<string, any>} a
 * @param {Record<string, any>} b
 * @param {boolean} bNewer
 */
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

/**
 * @param {Record<string, any>} merged
 * @param {Record<string, any>} a
 * @param {Record<string, any>} b
 */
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

/** @param {Record<string, any> | null | undefined} baseRaw @param {Record<string, any> | null | undefined} incomingRaw @returns {import('../types.d.ts').AcademyState} */
export function mergeProgressStates(baseRaw, incomingRaw) {
  const a = ensureExtendedState({ ...(baseRaw || {}) }, { skipIdeSync: true });
  const b = ensureExtendedState({ ...(incomingRaw || {}) }, { skipIdeSync: true });
  const epochA = Math.max(Number(a.resetEpoch) || 0, Number(a.restoreEpoch) || 0);
  const epochB = Math.max(Number(b.resetEpoch) || 0, Number(b.restoreEpoch) || 0);
  if (epochB > epochA) {
    return ensureExtendedState(sanitizeAcademyState({ ...b }), { skipIdeSync: true });
  }
  if (epochA > epochB) {
    return ensureExtendedState(sanitizeAcademyState({ ...a }), { skipIdeSync: true });
  }
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  const merged = { ...a, ...b };
  if (epochA > 0) {
    merged.resetEpoch = Math.max(Number(a.resetEpoch) || 0, Number(b.resetEpoch) || 0);
    merged.restoreEpoch = Math.max(Number(a.restoreEpoch) || 0, Number(b.restoreEpoch) || 0);
  }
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
  const mergedRec = /** @type {Record<string, any>} */ (merged);
  const aRec = /** @type {Record<string, any>} */ (a);
  const bRec = /** @type {Record<string, any>} */ (b);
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
    mergedRec[k] = uniqueArrayUnion(
      /** @type {any[] | null | undefined} */ (aRec[k]),
      /** @type {any[] | null | undefined} */ (bRec[k])
    );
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
  /** @param {unknown} v */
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
  merged.pathViewMode = bNewer ? b.pathViewMode || a.pathViewMode : a.pathViewMode || b.pathViewMode;
  merged.pathNodeStyle = bNewer ? b.pathNodeStyle || a.pathNodeStyle : a.pathNodeStyle || b.pathNodeStyle;
  merged.celebratedEchelons = { ...(a.celebratedEchelons || {}), ...(b.celebratedEchelons || {}) };
  const srsFloor = typeof SRS_QUEUE_RESET_EPOCH_TS === 'number' ? SRS_QUEUE_RESET_EPOCH_TS : 1796922700000;
  merged.srsQueueResetAt = Math.max(Number(a.srsQueueResetAt) || 0, Number(b.srsQueueResetAt) || 0, srsFloor);
  /**
   * @param {unknown} x
   * @param {unknown} y
   * @param {boolean} dflt
   */
  const pickUtPref = (x, y, dflt) => (typeof x === 'boolean' ? x : typeof y === 'boolean' ? y : dflt);
  merged.utShowExplanations = bNewer
    ? pickUtPref(b.utShowExplanations, a.utShowExplanations, true)
    : pickUtPref(a.utShowExplanations, b.utShowExplanations, true);
  merged.utSkipStartModal = bNewer
    ? pickUtPref(b.utSkipStartModal, a.utSkipStartModal, false)
    : pickUtPref(a.utSkipStartModal, b.utSkipStartModal, false);
  mergeHrAndScheduleFields(merged, a, b, bNewer);
  return ensureExtendedState(sanitizeAcademyState(merged));
}

/** @param {Record<string, any>} merged @param {Record<string, any>} a @param {Record<string, any>} b @param {boolean} bNewer */
function mergeHrAndScheduleFields(merged, a, b, bNewer) {
  const srsSolvedResetMax = Math.max(Number(a.srsSolvedResetAt) || 0, Number(b.srsSolvedResetAt) || 0);
  if (srsSolvedResetMax > 0 || 'srsSolvedResetAt' in a || 'srsSolvedResetAt' in b) {
    merged.srsSolvedResetAt = srsSolvedResetMax;
  }
  if ('stage1Unit11CardsSeeded' in a || 'stage1Unit11CardsSeeded' in b) {
    merged.stage1Unit11CardsSeeded = Boolean(a.stage1Unit11CardsSeeded || b.stage1Unit11CardsSeeded);
  }
  if ('stage1Unit11TasksSeeded' in a || 'stage1Unit11TasksSeeded' in b) {
    merged.stage1Unit11TasksSeeded = Boolean(a.stage1Unit11TasksSeeded || b.stage1Unit11TasksSeeded);
  }
  ['hrReadNotes', 'hrXpAwardedNotes', 'hrReadNoteSections', 'hrKnownTerms', 'hrSolvedTasks'].forEach((bk) => {
    if ((a[bk] && typeof a[bk] === 'object') || (b[bk] && typeof b[bk] === 'object')) {
      /** @type {Record<string, boolean>} */
      const m = {};
      [a[bk], b[bk]].forEach((src) => {
        if (!src || typeof src !== 'object') return;
        Object.keys(src).forEach((k) => {
          m[k] = Boolean(m[k] || src[k]);
        });
      });
      merged[bk] = m;
    }
  });
  ['hrNoteChunkPos', 'hrNoteSectionPos', 'hrTermRatings'].forEach((nk) => {
    if ((a[nk] && typeof a[nk] === 'object') || (b[nk] && typeof b[nk] === 'object')) {
      const m = { ...(a[nk] && typeof a[nk] === 'object' ? a[nk] : {}) };
      const inc = b[nk] && typeof b[nk] === 'object' ? b[nk] : {};
      Object.keys(inc).forEach((k) => {
        m[k] = Math.max(Number(m[k]) || 0, Number(inc[k]) || 0);
      });
      merged[nk] = m;
    }
  });
  if ((a.hrQDrafts && typeof a.hrQDrafts === 'object') || (b.hrQDrafts && typeof b.hrQDrafts === 'object')) {
    const qa = a.hrQDrafts && typeof a.hrQDrafts === 'object' ? a.hrQDrafts : {};
    const qb = b.hrQDrafts && typeof b.hrQDrafts === 'object' ? b.hrQDrafts : {};
    merged.hrQDrafts = bNewer ? { ...qa, ...qb } : { ...qb, ...qa };
  }
  ['hrPitchGender', 'hrPitchDraft', 'hrPitchText'].forEach((sk) => {
    if (sk in a || sk in b) {
      merged[sk] = bNewer ? (b[sk] ?? a[sk]) : (a[sk] ?? b[sk]);
    }
  });
  ['hrScheduledEvents', 'scheduledEvents'].forEach((lk) => {
    const la = Array.isArray(a[lk]) ? a[lk] : null;
    const lb = Array.isArray(b[lk]) ? b[lk] : null;
    if (la || lb) {
      merged[lk] = bNewer ? lb || la || [] : la || lb || [];
    }
  });
}

/** @param {Record<string, string> | null | undefined} baseMap @param {Record<string, string> | null | undefined} incMap @returns {Record<string, string>} */
export function mergeIdeStatusMaps(baseMap, incMap) {
  /** @type {Record<string, string>} */
  const out = {};
  const bMap = baseMap || {};
  const iMap = incMap || {};
  Object.keys(bMap).forEach((k) => {
    const v = bMap[k];
    out[k] = v === 'mastered' || v === 'solved' ? 'mastered' : v;
  });
  Object.keys(iMap).forEach((k) => {
    const v = iMap[k];
    if (out[k] === 'mastered' || out[k] === 'solved' || v === 'mastered' || v === 'solved') {
      out[k] = 'mastered';
    } else if (v && !out[k]) {
      out[k] = v;
    }
  });
  return out;
}

/** @param {Record<string, string> | null | undefined} baseDrafts @param {Record<string, string> | null | undefined} incDrafts @returns {Record<string, string>} */
export function mergeIdeDraftMaps(baseDrafts, incDrafts) {
  const out = Object.assign({}, baseDrafts || {});
  const inc = incDrafts || {};
  Object.keys(inc).forEach((k) => {
    const v = inc[k];
    if (typeof v === 'string' && v.trim().length > 0) {
      out[k] = v;
    }
  });
  return out;
}

/** @param {string | null | undefined} raw @returns {Record<string, any> | null} */
export function safeParseJsonObj(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const p = JSON.parse(raw);
    return p && typeof p === 'object' && !Array.isArray(p) ? p : null;
  } catch (_e) {
    return null;
  }
}

/** @param {unknown} val @returns {string} */
export function canonicalProgressSignature(val) {
  const isMainState = val === getActiveState();
  const curRev = runtimeCache.stateRevision || 1;
  if (
    isMainState &&
    runtimeCache.stateCanonSigMemo &&
    runtimeCache.stateCanonSigMemo.rev === curRev &&
    runtimeCache.stateCanonSigMemo.ref === val
  ) {
    return runtimeCache.stateCanonSigMemo.sig;
  }
  /** @type {Record<string, boolean>} */
  const SKIP_KEYS = { updatedAt: true, lastRoute: true };
  /** @param {any} node @returns {any} */
  function normalize(node) {
    if (node === null || node === undefined) return node;
    if (Array.isArray(node)) return node.map(normalize);
    if (typeof node === 'object') {
      /** @type {Record<string, any>} */
      const out = {};
      Object.keys(node)
        .sort()
        .forEach((k) => {
          if (SKIP_KEYS[k]) return;
          const v = node[k];
          if (v !== undefined) out[k] = normalize(v);
        });
      return out;
    }
    return node;
  }
  try {
    const sig = JSON.stringify(normalize(val));
    if (isMainState) {
      runtimeCache.stateCanonSigMemo = { rev: curRev, ref: val, sig: sig };
    }
    return sig;
  } catch (_e) {
    return '';
  }
}
