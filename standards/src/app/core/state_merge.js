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
 * @param {import('../types.d.ts').AcademyState} merged
 * @param {import('../types.d.ts').AcademyState} a
 * @param {import('../types.d.ts').AcademyState} b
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
 * @param {import('../types.d.ts').AcademyState} merged
 * @param {import('../types.d.ts').AcademyState} a
 * @param {import('../types.d.ts').AcademyState} b
 */
function mergeDraftsAndPositions(merged, a, b) {
  const mRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (merged));
  const aRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (a));
  const bRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (b));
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
    const fa = /** @type {Record<string, Record<string, unknown> | undefined>} */ (
      aRec[field] && typeof aRec[field] === 'object' ? aRec[field] : {}
    );
    const fb = /** @type {Record<string, Record<string, unknown> | undefined>} */ (
      bRec[field] && typeof bRec[field] === 'object' ? bRec[field] : {}
    );
    /** @type {Record<string, Record<string, unknown> | undefined>} */
    const combinedMap = { ...fa };
    Object.keys(fb).forEach((k) => {
      const prev = combinedMap[k];
      const next = fb[k];
      if (!prev || (Number(next?.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) combinedMap[k] = next;
    });
    mRec[field] = combinedMap;
  });
  ['diagDraft', 'cardsHubPos', 'practiceHubPos'].forEach((field) => {
    const va = aRec[field];
    const vb = bRec[field];
    if (va && vb && typeof va === 'object' && typeof vb === 'object') {
      const ta = Number(/** @type {Record<string, unknown>} */ (va).updatedAt) || 0;
      const tb = Number(/** @type {Record<string, unknown>} */ (vb).updatedAt) || 0;
      mRec[field] = tb >= ta ? vb : va;
    } else mRec[field] = vb || va || null;
  });
}

/** @param {Partial<import('../types.d.ts').AcademyState> | Record<string, unknown> | null | undefined} baseRaw @param {Partial<import('../types.d.ts').AcademyState> | Record<string, unknown> | null | undefined} incomingRaw @returns {import('../types.d.ts').AcademyState} */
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
  const mergedRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (merged));
  const aRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (a));
  const bRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (b));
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
      /** @type {unknown[] | null | undefined} */ (aRec[k]),
      /** @type {unknown[] | null | undefined} */ (bRec[k])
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
  if (Object.hasOwn(merged, 'funnelPreset')) Reflect.deleteProperty(merged, 'funnelPreset');
  if (Object.hasOwn(merged, 'stackBranch')) Reflect.deleteProperty(merged, 'stackBranch');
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

/** @param {import('../types.d.ts').AcademyState} merged @param {import('../types.d.ts').AcademyState} a @param {import('../types.d.ts').AcademyState} b @param {boolean} bNewer */
function mergeHrAndScheduleFields(merged, a, b, bNewer) {
  const mRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (merged));
  const aRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (a));
  const bRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (b));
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
    const va = aRec[bk];
    const vb = bRec[bk];
    if ((va && typeof va === 'object') || (vb && typeof vb === 'object')) {
      /** @type {Record<string, boolean>} */
      const m = {};
      [va, vb].forEach((src) => {
        if (!src || typeof src !== 'object') return;
        const srcRec = /** @type {Record<string, unknown>} */ (src);
        Object.keys(srcRec).forEach((k) => {
          m[k] = Boolean(m[k] || srcRec[k]);
        });
      });
      mRec[bk] = m;
    }
  });
  ['hrNoteChunkPos', 'hrNoteSectionPos', 'hrTermRatings'].forEach((nk) => {
    const va = aRec[nk];
    const vb = bRec[nk];
    if ((va && typeof va === 'object') || (vb && typeof vb === 'object')) {
      /** @type {Record<string, number>} */
      const m = { ...(va && typeof va === 'object' ? /** @type {Record<string, number>} */ (va) : {}) };
      const inc = vb && typeof vb === 'object' ? /** @type {Record<string, unknown>} */ (vb) : {};
      Object.keys(inc).forEach((k) => {
        m[k] = Math.max(Number(m[k]) || 0, Number(inc[k]) || 0);
      });
      mRec[nk] = m;
    }
  });
  if ((a.hrQDrafts && typeof a.hrQDrafts === 'object') || (b.hrQDrafts && typeof b.hrQDrafts === 'object')) {
    const qa = a.hrQDrafts && typeof a.hrQDrafts === 'object' ? a.hrQDrafts : {};
    const qb = b.hrQDrafts && typeof b.hrQDrafts === 'object' ? b.hrQDrafts : {};
    merged.hrQDrafts = bNewer ? { ...qa, ...qb } : { ...qb, ...qa };
  }
  ['hrPitchGender', 'hrPitchDraft', 'hrPitchText'].forEach((sk) => {
    if (sk in aRec || sk in bRec) {
      mRec[sk] = bNewer ? (bRec[sk] ?? aRec[sk]) : (aRec[sk] ?? bRec[sk]);
    }
  });
  ['hrScheduledEvents', 'scheduledEvents'].forEach((lk) => {
    const la = Array.isArray(aRec[lk]) ? aRec[lk] : null;
    const lb = Array.isArray(bRec[lk]) ? bRec[lk] : null;
    if (la || lb) {
      mRec[lk] = bNewer ? lb || la || [] : la || lb || [];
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

/** @param {string | null | undefined} raw @returns {Record<string, unknown> | null} */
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
  /** @param {unknown} node @returns {unknown} */
  function normalize(node) {
    if (node === null || node === undefined) return node;
    if (Array.isArray(node)) return node.map(normalize);
    if (typeof node === 'object') {
      const nodeRec = /** @type {Record<string, unknown>} */ (node);
      /** @type {Record<string, unknown>} */
      const out = {};
      Object.keys(nodeRec)
        .sort()
        .forEach((k) => {
          if (SKIP_KEYS[k]) return;
          const v = nodeRec[k];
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
