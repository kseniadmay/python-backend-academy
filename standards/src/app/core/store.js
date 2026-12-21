import { loadTechInterviewState } from '../domain/tech_interview_srs.js';
import { ALL_DECKS_COMBINED } from '../domain/tracks.js';
import {
  _hasDrainedSavedQueue,
  _initCardsPos,
  _initPracPos,
  _initReviewedCard,
  _initReviewedDue,
  _isSameDay,
  _savedDueQueue,
  _todayKey,
} from '../views/cards_hub.js';
import { loadState } from './state_sanitize.js';

export let state = loadState();

export function set_state(nextVal) {
  state = nextVal;
  return state;
}

/* ================= DIAGNOSTIC QUIZ ================= */

export let diagState = null;

export function set_diagState(nextVal) {
  diagState = nextVal;
  return diagState;
}

/* ================= LESSONS ================= */

export let lessonState = null;

export function set_lessonState(nextVal) {
  lessonState = nextVal;
  return lessonState;
}

/* ================= CRYSTAL GLASS SKILL MATRIX LOGIC (#/map) ================= */

export let kmActiveTrack = 'python';

export function set_kmActiveTrack(nextVal) {
  kmActiveTrack = nextVal;
  return kmActiveTrack;
}

export let kmGroupBy = 'domains';

export function set_kmGroupBy(nextVal) {
  kmGroupBy = nextVal;
  return kmGroupBy;
}

// 'domains' | 'echelons'
export let kmHeatMode = 'all';

export function set_kmHeatMode(nextVal) {
  kmHeatMode = nextVal;
  return kmHeatMode;
}

// 'all' | 'domains' | 'echelons'
export let kmCurrentFilter = 'all';

export function set_kmCurrentFilter(nextVal) {
  kmCurrentFilter = nextVal;
  return kmCurrentFilter;
}

// 'all' | 'inprogress' | 'srs' | 'mastered' | 'ahead'
export let kmSearchQuery = '';

export function set_kmSearchQuery(nextVal) {
  kmSearchQuery = nextVal;
  return kmSearchQuery;
}

// Pomodoro Focus Timer (synced across Dashboard, Topbar, and Sidebar)

export const pomoState = { running: false, secondsLeft: 15 * 60, modeMin: 15, intervalId: null };

/* ================= PYTHON MASTERY VIEWS (KHAN ACADEMY STYLE) ================= */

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

export function set_pySkillViewState(nextVal) {
  pySkillViewState = nextVal;
  return pySkillViewState;
}

export let backendPartFilter = 'all';

export function set_backendPartFilter(nextVal) {
  backendPartFilter = nextVal;
  return backendPartFilter;
}

export let trackTierFilter = 'all';

export function set_trackTierFilter(nextVal) {
  trackTierFilter = nextVal;
  return trackTierFilter;
}

export let lastTrackKeyForTierFilter = '';

export function set_lastTrackKeyForTierFilter(nextVal) {
  lastTrackKeyForTierFilter = nextVal;
  return lastTrackKeyForTierFilter;
}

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

export let unitTestState = null;

export function set_unitTestState(nextVal) {
  unitTestState = nextVal;
  return unitTestState;
}

export const cardsHubState = {
  hubTab: _initCardsPos.hubTab === 'notes' ? 'notes' : 'cards',
  echelonFilter: _initCardsPos.echelonFilter || 'all',
  unitFilter: _initCardsPos.unitFilter || 'all',
  deckId:
    typeof _initCardsPos.deckId === 'string' && ALL_DECKS_COMBINED[_initCardsPos.deckId]
      ? _initCardsPos.deckId
      : 'Ф-001',
  cardIdx: typeof _initCardsPos.cardIdx === 'number' ? _initCardsPos.cardIdx : 0,
  flipped: !!_initCardsPos.flipped,
  rescueCardKey: null,
  completed: _isSameDay ? !!_initCardsPos.completed || _hasDrainedSavedQueue : false,
  dueMode: _initCardsPos.dueMode !== false,
  dueQueue: _savedDueQueue,
  // _savedDueQueue уже очищен от всех повторённых сегодня карточек, поэтому стартуем строго с индекса 0
  duePos: 0,
  reviewedDueIndices: _initReviewedDue,
  reviewedCardIndices: _initReviewedCard,
  reviewedNoteSteps:
    _isSameDay && _initCardsPos.reviewedNoteSteps && typeof _initCardsPos.reviewedNoteSteps === 'object'
      ? Object.assign({}, _initCardsPos.reviewedNoteSteps)
      : {},
  notePos: typeof _initCardsPos.notePos === 'number' ? _initCardsPos.notePos : 0,
  noteStepIdx: typeof _initCardsPos.noteStepIdx === 'number' ? _initCardsPos.noteStepIdx : 0,
  noteFullMode: !!_initCardsPos.noteFullMode,
  forcedNoteId: _initCardsPos.forcedNoteId || null,
  forcedCardKey: _initCardsPos.forcedCardKey || null,
  savedDate: _todayKey,
  hubDoneToday: (function () {
    const savedHubDone = _isSameDay && typeof _initCardsPos.hubDoneToday === 'number' ? _initCardsPos.hubDoneToday : 0;
    const repeatedTodayCount = Object.values((state && state.cardSrs) || {}).filter(
      (it) =>
        it &&
        it.lastReview === _todayKey &&
        it.syncedFrom !== 'interview' &&
        ((Number(it.reps) || 0) >= 2 || (Number(it.lapses) || 0) >= 1)
    ).length;
    return Math.max(savedHubDone, repeatedTodayCount);
  })(),
  sprintNum: _isSameDay && typeof _initCardsPos.sprintNum === 'number' ? _initCardsPos.sprintNum : 1,
  sprintStep:
    _isSameDay && typeof _initCardsPos.sprintStep === 'number'
      ? Math.max(0, Math.min(14, _initCardsPos.sprintStep))
      : 0,
  sprintStartPos:
    _isSameDay && !_initCardsPos.sprintFinished && typeof _initCardsPos.sprintStep === 'number'
      ? -Math.max(0, Math.min(14, _initCardsPos.sprintStep))
      : 0,
  sprintFinished: _isSameDay && !!_initCardsPos.sprintFinished,
  sprintPhase: _isSameDay && typeof _initCardsPos.sprintPhase === 'string' ? _initCardsPos.sprintPhase : null,
};

export const practiceHubState = {
  echelonFilter: _initPracPos.echelonFilter || 'all',
  tierFilter: _initPracPos.tierFilter || 'all',
  catFilter: _initPracPos.catFilter || 'all',
  statusFilter: _initPracPos.statusFilter || 'all',
  search: _initPracPos.search || '',
  taskId: typeof _initPracPos.taskId === 'number' ? _initPracPos.taskId : 240,
  codeDraft: '',
  hintLevel: typeof _initPracPos.hintLevel === 'number' ? _initPracPos.hintLevel : 0,
  runStatus: null,
  runOutput: '',
  mobileFiltersOpen: false,
};

export let bossViewState = { trackKey: null, codeDraft: '', hintLevel: 0, runStatus: null, runOutput: '' };

export function set_bossViewState(nextVal) {
  bossViewState = nextVal;
  return bossViewState;
}

/* ================= INTERACTIVE MOCK INTERVIEW SIMULATOR (#/mock & #/interview-sim) ================= */

export const _initStarDrafts =
  state && state.starDrafts && typeof state.starDrafts === 'object' ? state.starDrafts : {};

export const _initStarFirst = _initStarDrafts['star-incident'] || { s: '', t: '', a: '', r: '' };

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
};

export let techInterviewState = loadTechInterviewState();

export function set_techInterviewState(nextVal) {
  techInterviewState = nextVal;
  return techInterviewState;
}

export const mapViewState = { mode: 'tree' };

/* ================= ANTI-PROCRASTINATION DASHBOARD, LESSON MICRO-STEPS & HANDOVER ================= */

export let lessonMicroState = { lessonId: null, stepIdx: 0, chunkIdx: 0, fullMode: false };

export function set_lessonMicroState(nextVal) {
  lessonMicroState = nextVal;
  return lessonMicroState;
}

export let dashStage = 1;

export function set_dashStage(nextVal) {
  dashStage = nextVal;
  return dashStage;
}

export let isSettingsModalOpen = false;

export function set_isSettingsModalOpen(nextVal) {
  isSettingsModalOpen = nextVal;
  return isSettingsModalOpen;
}

export let _drawerSavedScrollY = 0;

export function set__drawerSavedScrollY(nextVal) {
  _drawerSavedScrollY = nextVal;
  return _drawerSavedScrollY;
}
