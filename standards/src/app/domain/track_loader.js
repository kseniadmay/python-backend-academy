/**
 * Ленивый загрузчик учебных треков из data/content/tracks/<track>.json
 * по паттерну ensureIdeTasksLoaded с дедупликацией промисов и обновлением кэшей SRS.
 */
import { hydrateLazyChunk, isLazyChunkHydrated, LESSONS } from '../../data/chunks_bridge.js';
import {
  ALGO_MASTERY,
  ARCH_MASTERY,
  BACKEND_MASTERY,
  DB_MASTERY,
  EXTRA_LESSONS,
  HR_MASTERY,
  INFRA_MASTERY,
  PY_MASTERY,
  WEB_MASTERY,
} from '../../data/tracks_bridge.js';
import { registerIdeTasksLoadedHook, registerPyRuntimeChunkLoader } from '../core/app_bus.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { cardsHubState, sessionViewState, state } from '../core/store.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNIT_TESTS_COMBINED,
  ALL_UNITS_COMBINED,
  PY_SKILLS_BY_ID,
  resolveSkillOrUnit,
} from './tracks.js';
import { TASK_TO_SKILLS_MAP } from './tracks_utils.js';

export const TRACK_OBJECTS_BY_ID = {
  hr: HR_MASTERY,
  python: PY_MASTERY,
  web: WEB_MASTERY,
  backend: BACKEND_MASTERY,
  algorithms: ALGO_MASTERY,
  databases: DB_MASTERY,
  architecture: ARCH_MASTERY,
  infra: INFRA_MASTERY,
  extra: EXTRA_LESSONS,
};

const TRACK_ALIASES = {
  hr: 'hr',
  py: 'python',
  python: 'python',
  web: 'web',
  backend: 'backend',
  algo: 'algorithms',
  algorithms: 'algorithms',
  db: 'databases',
  databases: 'databases',
  arch: 'architecture',
  architecture: 'architecture',
  infra: 'infra',
  infrastructure: 'infra',
  extra: 'extra',
};

/** @type {Record<string, Promise<boolean>>} */
const _inFlightTrackLoads = Object.create(null);

/** @type {Record<string, Promise<boolean>>} */
const _inFlightChunkLoads = Object.create(null);

const LAZY_CHUNK_IDS = ['tech_interview', 'hr_screening', 'boss_tasks', 'curriculum', 'py_runtime'];

/** @type {Record<string, string>} */
const _noteToTrackCache = Object.create(null);

/** @type {Record<string, string>} */
const _deckToTrackCache = Object.create(null);

/** @type {Record<string, string>} */
const _unitToTrackCache = Object.create(null);

/** @type {unknown} */
let _lookupMapsCatalogRef;

let _lookupMapsBuilt = false;

/** @param {string | null | undefined} trackId @returns {string | null} */
export function normalizeTrackId(trackId) {
  const key = String(trackId || '')
    .trim()
    .toLowerCase();
  return /** @type {Record<string, string>} */ (TRACK_ALIASES)[key] || null;
}

/** @param {import('../types.d.ts').DeckObj | null | undefined} deck @returns {number} */
export function getDeckCardCount(deck) {
  if (!deck || typeof deck !== 'object') return 0;
  if (Array.isArray(deck.cards) && deck.cards.length > 0) return deck.cards.length;
  return deck._stub ? Math.max(0, Number(deck.cardCount) || 0) : 0;
}

/** @param {import('../types.d.ts').DeckObj | null | undefined} deck @param {number} idx @returns {boolean} */
export function hasDeckCardAt(deck, idx) {
  if (!deck || typeof deck !== 'object') return false;
  if (!Number.isInteger(idx) || idx < 0) return false;
  if (Array.isArray(deck.cards) && deck.cards[idx]) return true;
  return Boolean(deck._stub && idx < (Number(deck.cardCount) || 0));
}

function ensureTrackLookupMaps() {
  const rawCat = globalThis.__TRACKS_CATALOG__;
  if (_lookupMapsBuilt && _lookupMapsCatalogRef === rawCat) return;
  _lookupMapsBuilt = true;
  _lookupMapsCatalogRef = rawCat;
  const cat = rawCat?.tracks;
  if (cat && typeof cat === 'object') {
    Object.keys(cat).forEach((tid) => {
      const entry = cat[tid];
      if (!entry) return;
      Object.keys(entry.noteMeta || {}).forEach((k) => {
        _noteToTrackCache[k] = tid;
      });
      Object.keys(entry.deckMeta || {}).forEach((f) => {
        _deckToTrackCache[f] = tid;
      });
      const rawUnits = entry.units;
      (Array.isArray(rawUnits) ? rawUnits : []).forEach((u) => {
        if (u?.id) _unitToTrackCache[u.id] = tid;
      });
    });
  }
  const trackObjMap = /** @type {Record<string, import('../types.d.ts').TrackData>} */ (TRACK_OBJECTS_BY_ID);
  Object.keys(trackObjMap).forEach((tid) => {
    if (tid === 'extra') return;
    const obj = trackObjMap[tid];
    if (!obj) return;
    Object.keys(obj.notes || {}).forEach((k) => {
      if (!_noteToTrackCache[k]) _noteToTrackCache[k] = tid;
    });
    Object.keys(obj.decks || {}).forEach((f) => {
      if (!_deckToTrackCache[f]) _deckToTrackCache[f] = tid;
    });
    (obj.units || []).forEach((u) => {
      if (u?.id && !_unitToTrackCache[u.id]) _unitToTrackCache[u.id] = tid;
    });
  });
}

/** @param {string | null | undefined} noteId */
export function resolveTrackIdForNote(noteId) {
  if (!noteId) return null;
  ensureTrackLookupMaps();
  return _noteToTrackCache[String(noteId)] || null;
}

/** @param {string | null | undefined} deckId */
function resolveTrackIdForDeck(deckId) {
  if (!deckId) return null;
  ensureTrackLookupMaps();
  const baseId = String(deckId).split(':')[0].trim();
  return _deckToTrackCache[baseId] || null;
}

/** @param {string | null | undefined} unitId */
function resolveTrackIdForUnit(unitId) {
  if (!unitId) return null;
  ensureTrackLookupMaps();
  const clean = String(unitId).trim();
  if (_unitToTrackCache[clean]) return _unitToTrackCache[clean];
  const unit = ALL_UNITS_COMBINED.find((u) => u && u.id === clean);
  return unit?.trackKey ? normalizeTrackId(unit.trackKey) : null;
}

/** @param {string | null | undefined} trackId @returns {boolean} */
export function isTrackLoaded(trackId) {
  const normId = normalizeTrackId(trackId);
  if (!normId) return true;
  if (globalThis.__TRACKS_MODE__ === 'standalone') return true;
  if (normId === 'extra') {
    return Boolean(runtimeCache.extraLessonsLoaded || Object.keys(EXTRA_LESSONS).length > 0);
  }
  const obj = /** @type {Record<string, import('../types.d.ts').TrackData>} */ (TRACK_OBJECTS_BY_ID)[normId];
  if (!obj) return false;
  if (obj._loaded === true) return true;
  const noteValues = Object.values(obj.notes || {});
  const deckValues = Object.values(obj.decks || {});
  const notesReady = noteValues.length > 0 && noteValues.every((n) => n && !n._stub);
  const decksReady = deckValues.length === 0 || deckValues.every((d) => d && !d._stub);
  const hasTests =
    !obj._unitTestCounts ||
    Object.keys(obj._unitTestCounts).length === 0 ||
    Object.keys(obj.unitTests || {}).length > 0;
  if (notesReady && decksReady && hasTests) {
    obj._loaded = true;
    return true;
  }
  return false;
}

function invalidateCachesAfterTrackLoad() {
  runtimeCache.dueCardsQueueMemo = null;
  runtimeCache.srsStatsMemo = null;
  runtimeCache.noteSrsStatsMemo = null;
  runtimeCache.srsDailyMemo = null;
  runtimeCache.thermoCooldownMemo = null;
  runtimeCache.cardOwnerNoteCache = null;
  runtimeCache.skillBreakdownMemo = null;
  runtimeCache.unitSummaryMemo = null;
  runtimeCache.echProgMemo = null;
  runtimeCache.dashboardCapMemo = null;
  runtimeCache.noteTierCache = null;
  runtimeCache.deckTierCache = null;
  runtimeCache.heroDataMemo = null;
  runtimeCache.khanMasteryMemo = null;
  runtimeCache.stateRevision = (Number(runtimeCache.stateRevision) || 1) + 1;
}

/** @param {string | null | undefined} trackId @param {import('../types.d.ts').TrackLoadPayload | null | undefined} payload */
function applyLoadedTrackData(trackId, payload) {
  const normId = normalizeTrackId(trackId);
  if (!normId || !payload || typeof payload !== 'object') return false;
  if (normId === 'extra') {
    Object.assign(EXTRA_LESSONS, payload);
    Object.assign(LESSONS, payload);
    runtimeCache.extraLessonsLoaded = true;
    invalidateCachesAfterTrackLoad();
    return true;
  }
  const target = /** @type {Record<string, import('../types.d.ts').TrackData>} */ (TRACK_OBJECTS_BY_ID)[normId];
  if (!target) return false;
  if (payload.notes && typeof payload.notes === 'object') {
    Object.assign(target.notes, payload.notes);
    Object.assign(ALL_NOTES_COMBINED, payload.notes);
  }
  if (payload.decks && typeof payload.decks === 'object') {
    Object.assign(target.decks, payload.decks);
    Object.assign(ALL_DECKS_COMBINED, payload.decks);
  }
  if (payload.unitTests && typeof payload.unitTests === 'object') {
    target.unitTests = target.unitTests || {};
    Object.assign(target.unitTests, payload.unitTests);
    Object.assign(ALL_UNIT_TESTS_COMBINED, payload.unitTests);
  }
  target._loaded = true;
  invalidateCachesAfterTrackLoad();
  return true;
}

function getTracksBaseCandidates() {
  const inStandardsDir = typeof location === 'object' && /\/standards\//i.test(location.pathname || '');
  return inStandardsDir
    ? ['../data/content/tracks/', 'data/content/tracks/']
    : ['data/content/tracks/', '../data/content/tracks/'];
}

/** @param {string[]} bases @param {string} fileName @param {string} querySuffix @param {number} idx @returns {Promise<import('../types.d.ts').TrackLoadPayload>} */
function fetchTrackChunkFromBases(bases, fileName, querySuffix, idx) {
  const url = `${bases[idx]}${fileName}${querySuffix}`;
  return fetch(url, { cache: 'no-cache' })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
      return res.json();
    })
    .catch((err) => {
      if (idx + 1 < bases.length) return fetchTrackChunkFromBases(bases, fileName, querySuffix, idx + 1);
      throw err;
    });
}

/** @param {string | null | undefined} trackId @returns {Promise<boolean>} */
export function ensureTrackLoaded(trackId) {
  const normId = normalizeTrackId(trackId);
  if (!normId) return Promise.resolve(false);
  if (isTrackLoaded(normId)) return Promise.resolve(true);
  const existing = _inFlightTrackLoads[normId];
  if (existing !== undefined) return existing;
  if (!('fetch' in globalThis)) return Promise.resolve(false);

  const meta = globalThis.__TRACKS_MANIFEST__?.tracks?.[normId];
  const fileName = meta?.file || `${normId}.json`;
  const querySuffix = meta?.sha256 ? `?v=${encodeURIComponent(meta.sha256)}` : '';
  const bases = getTracksBaseCandidates();

  const promise = fetchTrackChunkFromBases(bases, fileName, querySuffix, 0)
    .then((data) => applyLoadedTrackData(normId, data))
    .catch((err) => {
      logRuntimeWarning(`track_loader:${normId}`, err);
      return false;
    })
    .finally(() => {
      delete _inFlightTrackLoads[normId];
    });
  _inFlightTrackLoads[normId] = promise;
  return promise;
}

/** @param {string[] | null | undefined} trackIds @returns {Promise<boolean>} */
export function ensureTracksLoaded(trackIds) {
  /** @type {string[]} */
  const unique = [];
  const seen = new Set();
  (trackIds || []).forEach((id) => {
    const norm = normalizeTrackId(id);
    if (norm && !seen.has(norm) && !isTrackLoaded(norm)) {
      seen.add(norm);
      unique.push(norm);
    }
  });
  if (unique.length === 0) return Promise.resolve(true);
  return Promise.all(unique.map((id) => ensureTrackLoaded(id))).then((arr) => arr.every(Boolean));
}

export function ensureAllTracksLoaded() {
  return ensureTracksLoaded(Object.keys(TRACK_OBJECTS_BY_ID));
}

function resolveRequiredTracksForSrsState() {
  const needed = new Set(['python']);
  /** @param {string | null | undefined} did */
  const addDeck = (did) => {
    const tid = resolveTrackIdForDeck(did);
    if (tid) needed.add(tid);
  };
  /** @param {string | null | undefined} nid */
  const addNote = (nid) => {
    const tid = resolveTrackIdForNote(nid);
    if (tid) needed.add(tid);
  };
  Object.keys(state?.cardSrs || {}).forEach(addDeck);
  Object.keys(state?.cardRatings || {}).forEach(addDeck);
  (state?.reviewedDecks || []).forEach(addDeck);
  Object.keys(state?.noteSrs || {}).forEach(addNote);
  if (cardsHubState?.deckId) addDeck(cardsHubState.deckId);
  if (cardsHubState?.forcedNoteId) addNote(cardsHubState.forcedNoteId);
  if (cardsHubState?.forcedCardKey) addDeck(cardsHubState.forcedCardKey);
  if (Array.isArray(cardsHubState?.dueQueue)) {
    cardsHubState.dueQueue.forEach((it) => {
      if (it?.deckId) addDeck(it.deckId);
    });
  }
  return Array.from(needed);
}

/** @param {string[]} out @param {import('../types.d.ts').SkillObj | null | undefined} sk */
function appendSkillMaterialTracks(out, sk) {
  if (!sk) return;
  const fIds = Array.isArray(sk.decks) ? sk.decks : sk.fIds || [];
  for (let i = 0; i < fIds.length; i++) {
    const dt = resolveTrackIdForDeck(fIds[i]);
    if (dt && !out.includes(dt)) out.push(dt);
  }
  const kIds = Array.isArray(sk.notes) ? sk.notes : sk.kIds || [];
  for (let i = 0; i < kIds.length; i++) {
    const nt = resolveTrackIdForNote(kIds[i]);
    if (nt && !out.includes(nt)) out.push(nt);
  }
}

/** @param {string[]} out @param {import('../types.d.ts').SkillObj | null | undefined} sk @param {string | null | undefined} rawParam */
function appendUnitOrSkillDependencyTracks(out, sk, rawParam) {
  if (sk) appendSkillMaterialTracks(out, sk);
  const uid = sk?.unitId || (rawParam ? String(rawParam).trim() : '');
  if (!uid) return out;
  const unit = ALL_UNITS_COMBINED.find((u) => u && u.id === uid);
  if (unit && Array.isArray(unit.skills)) {
    for (let i = 0; i < unit.skills.length; i++) {
      appendSkillMaterialTracks(out, unit.skills[i]);
    }
  }
  return out;
}

/** @param {string | null | undefined} route @returns {string[]} */
export function resolveRequiredTracksForRoute(route) {
  const r = String(route || '/').split('?')[0];
  const trackMatch = r.match(/^\/([a-z]+)(?:\/(boss|skill|unittest|lesson|unit)(?:\/(.+))?)?$/);
  if (trackMatch) {
    const normTrack = normalizeTrackId(trackMatch[1]);
    const sub = trackMatch[2];
    const param = trackMatch[3];
    if (normTrack && (sub === 'skill' || sub === 'unittest' || sub === 'lesson' || sub === 'unit')) {
      const out = [normTrack];
      if (param) {
        const sk = resolveSkillOrUnit(param);
        const skTrack = sk ? normalizeTrackId(sk.trackKey) : resolveTrackIdForUnit(param);
        if (skTrack && !out.includes(skTrack)) out.push(skTrack);
        if (sub !== 'unittest') appendUnitOrSkillDependencyTracks(out, sk, param);
      }
      return out;
    }
  }
  if (r.startsWith('/skill/') || r.startsWith('/unit/')) {
    const param = r.startsWith('/skill/') ? r.slice(7) : r.slice(6);
    const sk = resolveSkillOrUnit(param);
    const tid = sk ? normalizeTrackId(sk.trackKey) : resolveTrackIdForUnit(param);
    return appendUnitOrSkillDependencyTracks(tid ? [tid] : ['python'], sk, param);
  }
  if (r.startsWith('/lesson/')) {
    const lid = r.slice(8);
    const extraIds = globalThis.__TRACKS_CATALOG__?.extraLessonIds || [];
    if (extraIds.includes(lid)) return ['extra'];
    const sk = resolveSkillOrUnit(lid);
    if (sk) {
      const tid = normalizeTrackId(sk.trackKey);
      return appendUnitOrSkillDependencyTracks(tid ? [tid] : ['python'], sk, lid);
    }
    return ['extra'];
  }
  if (r === '/cards' || r === '/notes-review' || r === '/srs' || r === '/interval') {
    return resolveRequiredTracksForSrsState();
  }
  if (r === '/mock' || r === '/mock/tech' || r === '/mock/hr' || r === '/interview-sim') {
    if (sessionViewState.techInterview?.subView === 'lesson') {
      return ['hr', 'python', 'web', 'backend', 'algorithms', 'databases', 'architecture', 'infra'];
    }
    return ['hr'];
  }
  return [];
}

export function prefetchActiveTrackInBackground() {
  if (globalThis.__TRACKS_MODE__ === 'standalone' || !globalThis.fetch) return;
  const runPrefetch = () => {
    const lastSkId = Object.keys(state?.readingPositions || {}).pop();
    const sk = lastSkId ? resolveSkillOrUnit(lastSkId) : null;
    const primaryTrack = normalizeTrackId(sk?.trackKey) || 'python';
    ensureTrackLoaded(primaryTrack).catch((err) => logRuntimeWarning('track_loader:prefetch', err));
  };
  if (globalThis.requestIdleCallback) {
    globalThis.requestIdleCallback(runPrefetch, { timeout: 1200 });
  } else {
    setTimeout(runPrefetch, 350);
  }
}

function syncIdeTasksToSkills() {
  if (IDE_TASKS === undefined || !Array.isArray(IDE_TASKS) || IDE_TASKS.length === 0) return;
  /** @type {Record<string, import('../types.d.ts').SkillObj>} */
  const skillById = {};
  const masteryObjects = [
    HR_MASTERY !== undefined ? HR_MASTERY : null,
    PY_MASTERY !== undefined ? PY_MASTERY : null,
    WEB_MASTERY !== undefined ? WEB_MASTERY : null,
    BACKEND_MASTERY !== undefined ? BACKEND_MASTERY : null,
    ALGO_MASTERY !== undefined ? ALGO_MASTERY : null,
    DB_MASTERY !== undefined ? DB_MASTERY : null,
    ARCH_MASTERY !== undefined ? ARCH_MASTERY : null,
    INFRA_MASTERY !== undefined ? INFRA_MASTERY : null,
  ];
  for (let m = 0; m < masteryObjects.length; m++) {
    const mo = masteryObjects[m];
    if (!mo || !Array.isArray(mo.units)) continue;
    for (let u = 0; u < mo.units.length; u++) {
      const unit = mo.units[u];
      if (!unit || !Array.isArray(unit.skills)) continue;
      for (let s = 0; s < unit.skills.length; s++) {
        const sk = unit.skills[s];
        if (sk?.id) skillById[sk.id] = sk;
      }
    }
  }
  if (PY_SKILLS_BY_ID) {
    Object.keys(PY_SKILLS_BY_ID).forEach(function (k) {
      if (!skillById[k]) skillById[k] = PY_SKILLS_BY_ID[k];
    });
  }
  for (let i = 0; i < IDE_TASKS.length; i++) {
    const t = IDE_TASKS[i];
    if (!t?.skillId || t.id === undefined || t.id === null) continue;
    const sk = skillById[t.skillId];
    if (!sk) continue;
    if (!Array.isArray(sk.taskIds)) sk.taskIds = [];
    if (!sk.taskIds.some((id) => String(id) === String(t.id))) {
      sk.taskIds.push(t.id);
    }
    if (TASK_TO_SKILLS_MAP) {
      if (!Array.isArray(TASK_TO_SKILLS_MAP[t.id])) TASK_TO_SKILLS_MAP[t.id] = [];
      if (!TASK_TO_SKILLS_MAP[t.id].some((item) => item && item.id === sk.id)) {
        TASK_TO_SKILLS_MAP[t.id].push(sk);
      }
    }
  }
}

registerIdeTasksLoadedHook(syncIdeTasksToSkills);

function getChunksBaseCandidates() {
  const inStandardsDir = typeof location === 'object' && /\/standards\//i.test(location.pathname || '');
  return inStandardsDir
    ? ['../data/content/chunks/', 'data/content/chunks/']
    : ['data/content/chunks/', '../data/content/chunks/'];
}

/** @param {string | null | undefined} chunkId @returns {boolean} */
export function isChunkLoaded(chunkId) {
  if (!chunkId) return true;
  if (globalThis.__TRACKS_MODE__ === 'standalone') return true;
  return isLazyChunkHydrated(chunkId);
}

/** @param {string | null | undefined} chunkId @returns {Promise<boolean>} */
export function ensureChunkLoaded(chunkId) {
  if (!chunkId || !LAZY_CHUNK_IDS.includes(chunkId)) return Promise.resolve(false);
  if (isChunkLoaded(chunkId)) return Promise.resolve(true);
  const existing = _inFlightChunkLoads[chunkId];
  if (existing !== undefined) return existing;
  if (!('fetch' in globalThis)) return Promise.resolve(false);

  const meta = globalThis.__TRACKS_MANIFEST__?.chunks?.[chunkId];
  const fileName = meta?.file || `${chunkId}.json`;
  const querySuffix = meta?.sha256 ? `?v=${encodeURIComponent(meta.sha256)}` : '';
  const bases = getChunksBaseCandidates();

  const promise = fetchTrackChunkFromBases(bases, fileName, querySuffix, 0)
    .then((data) => {
      const ok = hydrateLazyChunk(chunkId, data);
      if (ok && chunkId === 'curriculum' && Object.keys(EXTRA_LESSONS).length > 0) {
        Object.assign(LESSONS, EXTRA_LESSONS);
      }
      if (ok) invalidateCachesAfterTrackLoad();
      return ok;
    })
    .catch((err) => {
      logRuntimeWarning(`chunk_loader:${chunkId}`, err);
      return false;
    })
    .finally(() => {
      delete _inFlightChunkLoads[chunkId];
    });
  _inFlightChunkLoads[chunkId] = promise;
  return promise;
}

/** @param {string[] | null | undefined} chunkIds @returns {Promise<boolean>} */
export function ensureChunksLoaded(chunkIds) {
  /** @type {string[]} */
  const unique = [];
  const seen = new Set();
  (chunkIds || []).forEach((id) => {
    if (id && LAZY_CHUNK_IDS.includes(id) && !seen.has(id) && !isChunkLoaded(id)) {
      seen.add(id);
      unique.push(id);
    }
  });
  if (unique.length === 0) return Promise.resolve(true);
  return Promise.all(unique.map((id) => ensureChunkLoaded(id))).then((arr) => arr.every(Boolean));
}

export function ensureAllChunksLoaded() {
  return ensureChunksLoaded(LAZY_CHUNK_IDS);
}

/** @param {string | null | undefined} route @returns {string[]} */
export function resolveRequiredChunksForRoute(route) {
  const r = String(route || '/').split('?')[0];
  if (r === '/mock' || r === '/interview-sim' || r === '/hr' || r.startsWith('/mock/') || r.startsWith('/hr/')) {
    return ['tech_interview', 'hr_screening', 'boss_tasks'];
  }
  if (r === '/boss' || r.endsWith('/boss') || r.startsWith('/boss/')) {
    return ['boss_tasks'];
  }
  if (r === '/diagnostic' || r === '/lesson/quiz' || r.startsWith('/lesson/') || r.startsWith('/topic/')) {
    return ['curriculum'];
  }
  return [];
}

registerPyRuntimeChunkLoader(() => ensureChunkLoaded('py_runtime'));
