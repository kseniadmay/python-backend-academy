// @ts-check
/**
 * Единый SSOT-мост для ленивых чанков данных (data/content/chunks/*.json).
 * В режиме thin контейнеры гидрируются in-place по требованию через track_loader.js;
 * в режиме --standalone и VM-тестах предзаполняются синхронно из globalThis.__LAZY_CHUNKS_DATA__.
 */

/** @type {any} */
const g = globalThis;
const rawMeta = g.__CURRICULUM_META__ || {};
const rawChunks = g.__LAZY_CHUNKS_DATA__ || {};

/** @type {any[]} */
export const STAGES = Array.isArray(rawMeta.STAGES) ? rawMeta.STAGES : [];
/** @type {any[]} */
export const NODES = Array.isArray(rawMeta.NODES) ? rawMeta.NODES : [];
/** @type {Record<string, any>} */
export const NODES_BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]));
/** @type {Record<string, any>} */
export const LESSON_ORDER = rawMeta.LESSON_ORDER && typeof rawMeta.LESSON_ORDER === 'object' ? rawMeta.LESSON_ORDER : {};

export const TECH_INTERVIEW_STORE_KEY = 'py_academy_tech_interview_v1';
/** @type {any[]} */
export const TECH_INTERVIEW_STAGES = [];
/** @type {any[]} */
export const TECH_INTERVIEW_CARDS = [];
/** @type {Record<string, any>} */
export const TECH_STAGE_TASK_IDS = {};
/** @type {Record<string, any>} */
export const TECH_STAGE_TASK_TITLES = {};
/** @type {Record<string, any>} */
export const TECH_STAGE_TASK_TOPICS = {};
/** @type {Record<string, any>} */
export const TECH_STAGE_LESSON_PLAN = {};

/** @type {any[]} */
export const HR_NOTES = [];
/** @type {any[]} */
export const HR_PRACTICE_TASKS = [];
/** @type {any[]} */
export const HR_GENERAL_QUESTIONS = [];
export let HR_PITCH_TEMPLATE = '';
export let HR_PITCH_TEMPLATE_MALE = '';
/** @type {any[]} */
export const HR_KEYWORD_CARDS = [];
/** @type {any[]} */
export const HR_UNCOMFORTABLE_QUESTIONS = [];
/** @type {any[]} */
export const HR_QUESTIONS_TO_COMPANY = [];
/** @type {any[]} */
export const HR_SCREENING_PATH = [];

/** @type {Record<string, any>} */
export const MODULE_BOSS_TASKS = {};
/** @type {any[]} */
export const STAR_SCENARIOS = [];
/** @type {any[]} */
export const MOCK_CURATED_TASK_IDS = [];

/** @type {any[]} */
export const CORE_QUESTIONS = [];
/** @type {any[]} */
export const ADVANCED_QUESTIONS = [];
/** @type {Record<string, any>} */
export const LESSONS = {};

export let BRYTHON_PRELUDE = '';
let _ideVerifierTemplate = '';
let _ideUMarker = '__PBA_IDE_USER_JSON_MARKER__';
let _ideTMarker = '__PBA_IDE_TEST_JSON_MARKER__';

/** @type {Record<string, boolean>} */
const _hydratedChunks = Object.create(null);

/** @type {Record<string, Array<() => void>>} */
const _chunkHooks = Object.create(null);

/**
 * @param {any[]} target
 * @param {any} nextItems
 */
function replaceArrayInPlace(target, nextItems) {
  if (!Array.isArray(target) || !Array.isArray(nextItems)) return;
  target.splice(0, target.length, ...nextItems);
}

/**
 * @param {Record<string, any>} target
 * @param {any} nextObj
 */
function assignObjectInPlace(target, nextObj) {
  if (!target || typeof target !== 'object' || !nextObj || typeof nextObj !== 'object') return;
  Object.assign(target, nextObj);
}

/** @param {string} chunkId */
export function isLazyChunkHydrated(chunkId) {
  return Boolean(_hydratedChunks[chunkId]);
}

/**
 * @param {string} chunkId
 * @param {() => void} fn
 */
export function registerLazyChunkHook(chunkId, fn) {
  if (!chunkId || !fn) return;
  if (!_chunkHooks[chunkId]) _chunkHooks[chunkId] = [];
  if (!_chunkHooks[chunkId].includes(fn)) _chunkHooks[chunkId].push(fn);
  if (_hydratedChunks[chunkId]) fn();
}

/**
 * @param {string} chunkId
 * @param {Record<string, any>} payload
 */
export function hydrateLazyChunk(chunkId, payload) {
  if (!chunkId || !payload || typeof payload !== 'object') return false;
  if (chunkId === 'tech_interview') {
    replaceArrayInPlace(TECH_INTERVIEW_STAGES, payload.TECH_INTERVIEW_STAGES);
    replaceArrayInPlace(TECH_INTERVIEW_CARDS, payload.TECH_INTERVIEW_CARDS);
    assignObjectInPlace(TECH_STAGE_TASK_IDS, payload.TECH_STAGE_TASK_IDS);
    assignObjectInPlace(TECH_STAGE_TASK_TITLES, payload.TECH_STAGE_TASK_TITLES);
    assignObjectInPlace(TECH_STAGE_TASK_TOPICS, payload.TECH_STAGE_TASK_TOPICS);
    assignObjectInPlace(TECH_STAGE_LESSON_PLAN, payload.TECH_STAGE_LESSON_PLAN);
  } else if (chunkId === 'hr_screening') {
    replaceArrayInPlace(HR_NOTES, payload.HR_NOTES);
    replaceArrayInPlace(HR_PRACTICE_TASKS, payload.HR_PRACTICE_TASKS);
    replaceArrayInPlace(HR_GENERAL_QUESTIONS, payload.HR_GENERAL_QUESTIONS);
    HR_PITCH_TEMPLATE = String(payload.HR_PITCH_TEMPLATE || '');
    HR_PITCH_TEMPLATE_MALE = String(payload.HR_PITCH_TEMPLATE_MALE || '');
    replaceArrayInPlace(HR_KEYWORD_CARDS, payload.HR_KEYWORD_CARDS);
    replaceArrayInPlace(HR_UNCOMFORTABLE_QUESTIONS, payload.HR_UNCOMFORTABLE_QUESTIONS);
    replaceArrayInPlace(HR_QUESTIONS_TO_COMPANY, payload.HR_QUESTIONS_TO_COMPANY);
    replaceArrayInPlace(HR_SCREENING_PATH, payload.HR_SCREENING_PATH);
  } else if (chunkId === 'boss_tasks') {
    assignObjectInPlace(MODULE_BOSS_TASKS, payload.MODULE_BOSS_TASKS);
    replaceArrayInPlace(STAR_SCENARIOS, payload.STAR_SCENARIOS);
    replaceArrayInPlace(MOCK_CURATED_TASK_IDS, payload.MOCK_CURATED_TASK_IDS);
  } else if (chunkId === 'curriculum') {
    replaceArrayInPlace(CORE_QUESTIONS, payload.CORE_QUESTIONS);
    replaceArrayInPlace(ADVANCED_QUESTIONS, payload.ADVANCED_QUESTIONS);
    assignObjectInPlace(LESSONS, payload.LESSONS);
  } else if (chunkId === 'py_runtime') {
    BRYTHON_PRELUDE = String(payload.BRYTHON_PRELUDE || '');
    _ideVerifierTemplate = String(payload.IDE_VERIFIER_TEMPLATE || '');
    if (payload.U_MARKER) _ideUMarker = String(payload.U_MARKER);
    if (payload.T_MARKER) _ideTMarker = String(payload.T_MARKER);
  } else {
    return false;
  }
  _hydratedChunks[chunkId] = true;
  const hooks = _chunkHooks[chunkId];
  if (Array.isArray(hooks)) {
    for (let i = 0; i < hooks.length; i++) {
      hooks[i]();
    }
  }
  return true;
}

/**
 * @param {string} uJsonLit
 * @param {string} tJsonLit
 */
export function buildIdeVerificationScript(uJsonLit, tJsonLit) {
  if (!_ideVerifierTemplate) return '';
  return _ideVerifierTemplate.replace(_ideUMarker, () => uJsonLit).replace(_ideTMarker, () => tJsonLit);
}

// Синхронная предгидрация в режиме --standalone и VM-тестах
Object.keys(rawChunks).forEach((chunkId) => {
  if (rawChunks[chunkId]) hydrateLazyChunk(chunkId, rawChunks[chunkId]);
});
