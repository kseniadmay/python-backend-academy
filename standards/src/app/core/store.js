import { registerStateGetter } from './app_bus.js';
import { dateIsoKeyFromDate } from './date_utils.js';
import { runtimeCache } from './runtime_cache.js';
import { loadState } from './state_sanitize.js';

/**
 * Фабрика изолированного стора приложения (без DOM/storage side-effects при создании).
 * При каждом setState() инкрементирует stateRevision и сбрасывает зависимые мемо-кэши.
 * @param {import('../types.d.ts').AcademyState} initialState
 * @param {{ onChange?: (next: import('../types.d.ts').AcademyState, prev: import('../types.d.ts').AcademyState) => void }} [opts]
 */
export function createAppStore(initialState, opts = {}) {
  /** @type {import('../types.d.ts').AcademyState} */
  let current = initialState;
  let revision = 0;
  /** @type {Set<(next: import('../types.d.ts').AcademyState, prev: import('../types.d.ts').AcademyState) => void>} */
  const listeners = new Set();

  return {
    getState() {
      return current;
    },
    getRevision() {
      return revision;
    },
    /** @param {import('../types.d.ts').AcademyState} nextVal */
    setState(nextVal) {
      const prev = current;
      current = nextVal;
      revision += 1;
      runtimeCache.dueCardsQueueMemo = null;
      runtimeCache.srsStatsMemo = null;
      runtimeCache.heroDataMemo = null;
      runtimeCache.khanMasteryMemo = null;
      if (typeof opts.onChange === 'function') {
        opts.onChange(current, prev);
      }
      for (const listener of listeners) {
        listener(current, prev);
      }
      return current;
    },
    /** @param {(next: import('../types.d.ts').AcademyState, prev: import('../types.d.ts').AcademyState) => void} listener */
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** @type {import('../types.d.ts').AcademyState} */
export let state = loadState();
export const appStore = createAppStore(state, {
  onChange(next) {
    state = next;
  },
});
registerStateGetter(() => appStore.getState());

/**
 * @param {import('../types.d.ts').AcademyState} nextVal
 * @returns {import('../types.d.ts').AcademyState}
 */
export function set_state(nextVal) {
  return appStore.setState(nextVal);
}

/* ================= DIAGNOSTIC QUIZ ================= */

/** @type {import('../types.d.ts').DiagState | null} */
export let diagState = null;

/**
 * @param {import('../types.d.ts').DiagState | null} nextVal
 * @returns {import('../types.d.ts').DiagState | null}
 */
export function set_diagState(nextVal) {
  diagState = nextVal;
  return diagState;
}

/* ================= LESSONS ================= */

/** @type {import('../types.d.ts').LessonState | null} */
export let lessonState = null;

/**
 * @param {import('../types.d.ts').LessonState | null} nextVal
 * @returns {import('../types.d.ts').LessonState | null}
 */
export function set_lessonState(nextVal) {
  lessonState = nextVal;
  return lessonState;
}

/* ================= CRYSTAL GLASS SKILL MATRIX LOGIC (#/map) ================= */

export let kmActiveTrack = 'python';

/** @param {string} nextVal */
export function set_kmActiveTrack(nextVal) {
  kmActiveTrack = nextVal;
  return kmActiveTrack;
}

export let kmGroupBy = 'domains';

/** @param {string} nextVal */
export function set_kmGroupBy(nextVal) {
  kmGroupBy = nextVal;
  return kmGroupBy;
}

// 'domains' | 'echelons'
export let kmHeatMode = 'all';

/** @param {string} nextVal */
export function set_kmHeatMode(nextVal) {
  kmHeatMode = nextVal;
  return kmHeatMode;
}

// 'all' | 'domains' | 'echelons'
export let kmCurrentFilter = 'all';

/** @param {string} nextVal */
export function set_kmCurrentFilter(nextVal) {
  kmCurrentFilter = nextVal;
  return kmCurrentFilter;
}

// 'all' | 'inprogress' | 'srs' | 'mastered' | 'ahead'
export let kmSearchQuery = '';

/** @param {string} nextVal */
export function set_kmSearchQuery(nextVal) {
  kmSearchQuery = nextVal;
  return kmSearchQuery;
}

// Pomodoro Focus Timer (synced across Dashboard, Topbar, and Sidebar)

/** @type {import('../types.d.ts').PomoState} */
export const pomoState = { running: false, secondsLeft: 15 * 60, modeMin: 15, intervalId: null };

/* ================= PYTHON MASTERY VIEWS (KHAN ACADEMY STYLE) ================= */

/** @type {import('../types.d.ts').PySkillViewState} */
export let pySkillViewState = {
  sid: null,
  tab: 'theory', // 'theory' | 'cards' | 'code' | 'exam'
  mobPracticeTab: 'spec', // 'spec' | 'code'
  kId: null,
  stepIdx: 0,
  chunkIdx: 0,
  fullNoteMode: false,
  sprintCelebration: null,
  fId: null,
  cardIdx: 0,
  sessionPos: 0,
  sessionFid: null,
  sessionQueue: null,
  sessionQueueOriginalLen: 0,
  sessionRepeats: 0,
  sessionLearned: 0,
  sessionDone: false,
  cardFlipped: false,
  taskId: null,
  codeDraft: '',
  hintLevel: 0,
  runStatus: null,
  runOutput: '',
  labDrafts: {},
};

/** @param {import('../types.d.ts').PySkillViewState} nextVal */
export function set_pySkillViewState(nextVal) {
  pySkillViewState = nextVal;
  return pySkillViewState;
}

export let backendPartFilter = 'all';

/** @param {string} nextVal */
export function set_backendPartFilter(nextVal) {
  backendPartFilter = nextVal;
  return backendPartFilter;
}

export let trackTierFilter = 'all';

/** @param {string} nextVal */
export function set_trackTierFilter(nextVal) {
  trackTierFilter = nextVal;
  return trackTierFilter;
}

export let lastTrackKeyForTierFilter = '';

/** @param {string} nextVal */
export function set_lastTrackKeyForTierFilter(nextVal) {
  lastTrackKeyForTierFilter = nextVal;
  return lastTrackKeyForTierFilter;
}

/** @type {import('../types.d.ts').PracticeReviewState} */
export const practiceReviewState = {
  domain: 'all',
  active: false,
  queue: [],
  idx: 0,
  codeDraft: '',
  runStatus: null,
  runOutput: '',
  hintLevel: 0,
  drawerTab: 'tests',
  drawerCollapsed: false,
  accSliceOpen: false,
  accSocratesOpen: false,
  mobileTab: 'spec',
  failedAttempts: 0,
  usedHelp: false,
  lastSrsResult: null,
  lastReviewedTaskId: null,
};

/* ================= UNIT MASTERY TEST & COURSE CHALLENGE ================= */

/** @type {import('../types.d.ts').UnitTestState | null} */
export let unitTestState = null;

/**
 * @param {import('../types.d.ts').UnitTestState | null} nextVal
 * @returns {import('../types.d.ts').UnitTestState | null}
 */
export function set_unitTestState(nextVal) {
  unitTestState = nextVal;
  return unitTestState;
}

const _rawInitCardsPos = state && state.cardsHubPos && typeof state.cardsHubPos === 'object' ? state.cardsHubPos : {};
const _rawInitPracPos =
  state && state.practiceHubPos && typeof state.practiceHubPos === 'object' ? state.practiceHubPos : {};
const _storeCutoff =
  state && typeof state.dayCutoffHour === 'number' && state.dayCutoffHour >= 0 && state.dayCutoffHour <= 23
    ? Math.floor(state.dayCutoffHour)
    : 4;
const _storeTodayKey = dateIsoKeyFromDate(new Date(Date.now() - _storeCutoff * 3600000));
const _storeIsSameDay = _rawInitCardsPos.savedDate === _storeTodayKey;

/** @type {import('../types.d.ts').CardsHubState} */
export const cardsHubState = {
  hubTab: _rawInitCardsPos.hubTab === 'notes' ? 'notes' : 'cards',
  echelonFilter: _rawInitCardsPos.echelonFilter || 'all',
  unitFilter: _rawInitCardsPos.unitFilter || 'all',
  deckId: typeof _rawInitCardsPos.deckId === 'string' && _rawInitCardsPos.deckId ? _rawInitCardsPos.deckId : 'Ф-001',
  cardIdx: typeof _rawInitCardsPos.cardIdx === 'number' ? _rawInitCardsPos.cardIdx : 0,
  flipped: !!_rawInitCardsPos.flipped,
  rescueCardKey: null,
  completed: _storeIsSameDay ? !!_rawInitCardsPos.completed : false,
  dueMode: _rawInitCardsPos.dueMode !== false,
  dueQueue: [],
  duePos: 0,
  reviewedDueIndices: {},
  reviewedCardIndices: {},
  reviewedNoteSteps:
    _storeIsSameDay && _rawInitCardsPos.reviewedNoteSteps && typeof _rawInitCardsPos.reviewedNoteSteps === 'object'
      ? Object.assign({}, _rawInitCardsPos.reviewedNoteSteps)
      : {},
  notePos: typeof _rawInitCardsPos.notePos === 'number' ? _rawInitCardsPos.notePos : 0,
  noteStepIdx: typeof _rawInitCardsPos.noteStepIdx === 'number' ? _rawInitCardsPos.noteStepIdx : 0,
  noteFullMode: !!_rawInitCardsPos.noteFullMode,
  forcedNoteId: _rawInitCardsPos.forcedNoteId || null,
  forcedCardKey: _rawInitCardsPos.forcedCardKey || null,
  savedDate: _storeTodayKey,
  hubDoneToday: (function () {
    const savedHubDone =
      _storeIsSameDay && typeof _rawInitCardsPos.hubDoneToday === 'number' ? _rawInitCardsPos.hubDoneToday : 0;
    const repeatedTodayCount = Object.values((state && state.cardSrs) || {}).filter(
      (it) =>
        it &&
        it.lastReview === _storeTodayKey &&
        it.syncedFrom !== 'interview' &&
        ((Number(it.reps) || 0) >= 2 || (Number(it.lapses) || 0) >= 1)
    ).length;
    return Math.max(savedHubDone, repeatedTodayCount);
  })(),
  sprintNum: _storeIsSameDay && typeof _rawInitCardsPos.sprintNum === 'number' ? _rawInitCardsPos.sprintNum : 1,
  sprintStep:
    _storeIsSameDay && typeof _rawInitCardsPos.sprintStep === 'number'
      ? Math.max(0, Math.min(14, _rawInitCardsPos.sprintStep))
      : 0,
  sprintStartPos:
    _storeIsSameDay && !_rawInitCardsPos.sprintFinished && typeof _rawInitCardsPos.sprintStep === 'number'
      ? -Math.max(0, Math.min(14, _rawInitCardsPos.sprintStep))
      : 0,
  sprintFinished: _storeIsSameDay && !!_rawInitCardsPos.sprintFinished,
  sprintPhase:
    _storeIsSameDay && typeof _rawInitCardsPos.sprintPhase === 'string' ? _rawInitCardsPos.sprintPhase : null,
};

/** @type {import('../types.d.ts').PracticeHubState} */
export const practiceHubState = {
  echelonFilter: _rawInitPracPos.echelonFilter || 'all',
  tierFilter: _rawInitPracPos.tierFilter || 'all',
  catFilter: _rawInitPracPos.catFilter || 'all',
  statusFilter: _rawInitPracPos.statusFilter || 'all',
  search: _rawInitPracPos.search || '',
  taskId: typeof _rawInitPracPos.taskId === 'number' ? _rawInitPracPos.taskId : 240,
  codeDraft: '',
  hintLevel: typeof _rawInitPracPos.hintLevel === 'number' ? _rawInitPracPos.hintLevel : 0,
  runStatus: null,
  runOutput: '',
  mobileFiltersOpen: false,
};

/** @type {import('../types.d.ts').BossViewState} */
export let bossViewState = { trackKey: null, codeDraft: '', hintLevel: 0, runStatus: null, runOutput: '' };

/** @param {import('../types.d.ts').BossViewState} nextVal */
export function set_bossViewState(nextVal) {
  bossViewState = nextVal;
  return bossViewState;
}

/* ================= INTERACTIVE MOCK INTERVIEW SIMULATOR (#/mock & #/interview-sim) ================= */

export const _initStarDrafts =
  state && state.starDrafts && typeof state.starDrafts === 'object' ? state.starDrafts : {};

export const _initStarFirst = _initStarDrafts['star-incident'] || { s: '', t: '', a: '', r: '' };

/** @type {import('../types.d.ts').MockInterviewState} */
export const mockInterviewState = {
  tab: 'hr', // 'hr' | 'live' | 'star'
  echelonFilter: 'auto', // 'auto' | '1' | '2' | '3'
  secondsLeft: 20 * 60,
  running: false,
  intervalId: null,
  pitchSecondsLeft: 120,
  pitchRunning: false,
  pitchIntervalId: null,
  taskId: 240,
  codeDraft: '',
  hintLevel: 0,
  runStatus: null,
  runOutput: '',
  starScenarioId: 'star-incident',
  starS: _initStarFirst.s || '',
  starT: _initStarFirst.t || '',
  starA: _initStarFirst.a || '',
  starR: _initStarFirst.r || '',
  starDraftsByScenario: Object.assign({}, _initStarDrafts),
  starEval: null,
  hrTermIndex: 0,
  hrQIndex: 0,
};

/** @type {import('../types.d.ts').TechInterviewState | null} */
export let techInterviewState = null;

/**
 * @param {import('../types.d.ts').TechInterviewState | null} nextVal
 * @returns {import('../types.d.ts').TechInterviewState | null}
 */
export function set_techInterviewState(nextVal) {
  techInterviewState = nextVal;
  return techInterviewState;
}

export const mapViewState = { mode: 'tree' };

/* ================= ANTI-PROCRASTINATION DASHBOARD, LESSON MICRO-STEPS & HANDOVER ================= */

/** @type {import('../types.d.ts').LessonMicroState} */
export let lessonMicroState = { lessonId: null, stepIdx: 0, chunkIdx: 0, fullMode: false };

/** @param {import('../types.d.ts').LessonMicroState} nextVal */
export function set_lessonMicroState(nextVal) {
  lessonMicroState = nextVal;
  return lessonMicroState;
}

export let dashStage = 1;

/** @param {number} nextVal */
export function set_dashStage(nextVal) {
  dashStage = nextVal;
  return dashStage;
}

export let isSettingsModalOpen = false;

/** @param {boolean} nextVal */
export function set_isSettingsModalOpen(nextVal) {
  isSettingsModalOpen = nextVal;
  return isSettingsModalOpen;
}

export let _drawerSavedScrollY = 0;

/** @param {number} nextVal */
export function set__drawerSavedScrollY(nextVal) {
  _drawerSavedScrollY = nextVal;
  return _drawerSavedScrollY;
}
