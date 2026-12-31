import { registerStateGetter } from './app_bus.js';
import { dateIsoKeyFromDate } from './date_utils.js';
import { runtimeCache } from './runtime_cache.js';
import { _extStateFastMap, createDefaultAcademyState, loadState } from './state_sanitize.js';

/**
 * Фабрика изолированного стора приложения (без DOM/storage side-effects при создании).
 * При каждом setState() инкрементирует revision и сбрасывает зависимые мемо-кэши.
 * @param {import('../types.d.ts').AcademyState} initialState
 * @param {{
 *   inPlaceTarget?: import('../types.d.ts').AcademyState,
 *   onChange?: (next: import('../types.d.ts').AcademyState, prev: import('../types.d.ts').AcademyState) => void,
 * }} [opts]
 */
export function createAppStore(initialState, opts = {}) {
  /** @type {import('../types.d.ts').AcademyState} */
  let current = initialState;
  let revision = 0;
  /** @type {Set<(next: import('../types.d.ts').AcademyState, prev: import('../types.d.ts').AcademyState) => void>} */
  const listeners = new Set();
  const inPlaceTarget = opts.inPlaceTarget || null;

  return {
    getState() {
      return current;
    },
    getRevision() {
      return revision;
    },
    /** @param {import('../types.d.ts').AcademyState} nextVal */
    setState(nextVal) {
      const prev = inPlaceTarget ? /** @type {import('../types.d.ts').AcademyState} */ ({ ...current }) : current;
      if (inPlaceTarget && nextVal && nextVal !== inPlaceTarget) {
        const targetRec = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (inPlaceTarget));
        for (const key of Object.keys(targetRec)) {
          if (!Object.hasOwn(nextVal, key)) {
            Reflect.deleteProperty(targetRec, key);
          }
        }
        Object.assign(inPlaceTarget, nextVal);
        _extStateFastMap?.delete(inPlaceTarget);
        current = inPlaceTarget;
      } else {
        current = nextVal;
        if (inPlaceTarget) {
          _extStateFastMap?.delete(inPlaceTarget);
        }
      }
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
export const state = createDefaultAcademyState();
export const appStore = createAppStore(state, { inPlaceTarget: state });
registerStateGetter(() => appStore.getState());

/* ================= SESSION VIEW STORES (DIAG / LESSON / UNIT TEST / TECH INTERVIEW) ================= */

/** @type {import('../types.d.ts').SessionViewState} */
export const sessionViewState = {
  diag: null,
  lesson: null,
  unitTest: null,
  techInterview: null,
};

/* ================= CRYSTAL GLASS SKILL MATRIX LOGIC (#/map) ================= */

/** @type {import('../types.d.ts').MatrixFilterState} */
export const matrixFilterState = {
  activeTrack: 'python',
  groupBy: 'domains', // 'domains' | 'echelons'
  heatMode: 'all', // 'all' | 'domains' | 'echelons'
  currentFilter: 'all', // 'all' | 'inprogress' | 'srs' | 'mastered' | 'ahead'
  searchQuery: '',
};

/* ================= TRACK FILTERS ================= */

/** @type {import('../types.d.ts').TrackFilterState} */
export const trackFilterState = {
  backendPart: 'all',
  tier: 'all',
  lastTrackKey: '',
};

// Pomodoro Focus Timer (synced across Dashboard, Topbar, and Sidebar)

/** @type {import('../types.d.ts').PomoState} */
export const pomoState = { running: false, secondsLeft: 15 * 60, modeMin: 15, intervalId: null };

/* ================= PYTHON MASTERY VIEWS (KHAN ACADEMY STYLE) ================= */

/** @type {import('../types.d.ts').PySkillViewState} */
export const pySkillViewState = {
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

/** @type {import('../types.d.ts').CardsHubState} */
export const cardsHubState = {
  hubTab: 'cards',
  echelonFilter: 'all',
  unitFilter: 'all',
  deckId: 'Ф-001',
  cardIdx: 0,
  flipped: false,
  rescueCardKey: null,
  completed: false,
  dueMode: true,
  dueQueue: [],
  duePos: 0,
  reviewedDueIndices: {},
  reviewedCardIndices: {},
  reviewedNoteSteps: {},
  notePos: 0,
  noteStepIdx: 0,
  noteFullMode: false,
  forcedNoteId: null,
  forcedCardKey: null,
  savedDate: '',
  hubDoneToday: 0,
  sprintNum: 1,
  sprintStep: 0,
  sprintStartPos: 0,
  sprintFinished: false,
  sprintPhase: null,
};

/** @type {import('../types.d.ts').PracticeHubState} */
export const practiceHubState = {
  echelonFilter: 'all',
  tierFilter: 'all',
  catFilter: 'all',
  statusFilter: 'all',
  search: '',
  taskId: 240,
  codeDraft: '',
  hintLevel: 0,
  runStatus: null,
  runOutput: '',
  mobileFiltersOpen: false,
};

/** @type {import('../types.d.ts').BossViewState} */
export const bossViewState = { trackKey: null, codeDraft: '', hintLevel: 0, runStatus: null, runOutput: '' };

/* ================= INTERACTIVE MOCK INTERVIEW SIMULATOR (#/mock & #/interview-sim) ================= */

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
  starS: '',
  starT: '',
  starA: '',
  starR: '',
  starDraftsByScenario: {},
  starEval: null,
  hrTermIndex: 0,
  hrQIndex: 0,
};

export const mapViewState = { mode: 'tree' };

/* ================= ANTI-PROCRASTINATION DASHBOARD, LESSON MICRO-STEPS & HANDOVER ================= */

/** @type {import('../types.d.ts').LessonMicroState} */
export const lessonMicroState = { lessonId: null, stepIdx: 0, chunkIdx: 0, fullMode: false };

/** @type {import('../types.d.ts').ShellUiState} */
export const shellUiState = {
  dashStage: 1,
  isSettingsModalOpen: false,
  drawerSavedScrollY: 0,
};

/**
 * Синхронизирует view-сторы (`cardsHubState`, `practiceHubState`, `mockInterviewState`)
 * из переданного `AcademyState` без побочных эффектов при импорте модуля.
 * @param {import('../types.d.ts').AcademyState} [targetState]
 */
export function syncViewStoresFromState(targetState = state) {
  const src = targetState && typeof targetState === 'object' ? targetState : state;
  const rawCardsPos = src.cardsHubPos && typeof src.cardsHubPos === 'object' ? src.cardsHubPos : {};
  const rawPracPos = src.practiceHubPos && typeof src.practiceHubPos === 'object' ? src.practiceHubPos : {};
  const cutoff =
    typeof src.dayCutoffHour === 'number' && src.dayCutoffHour >= 0 && src.dayCutoffHour <= 23
      ? Math.floor(src.dayCutoffHour)
      : 4;
  const todayKey = dateIsoKeyFromDate(new Date(Date.now() - cutoff * 3600000));
  const isSameDay = rawCardsPos.savedDate === todayKey;

  const savedHubDone = isSameDay && typeof rawCardsPos.hubDoneToday === 'number' ? rawCardsPos.hubDoneToday : 0;
  const repeatedTodayCount = Object.values(src.cardSrs || {}).filter(
    (it) =>
      it &&
      it.lastReview === todayKey &&
      it.syncedFrom !== 'interview' &&
      ((Number(it.reps) || 0) >= 2 || (Number(it.lapses) || 0) >= 1)
  ).length;

  Object.assign(cardsHubState, {
    hubTab: rawCardsPos.hubTab === 'notes' ? 'notes' : 'cards',
    echelonFilter: rawCardsPos.echelonFilter || 'all',
    unitFilter: rawCardsPos.unitFilter || 'all',
    deckId: typeof rawCardsPos.deckId === 'string' && rawCardsPos.deckId ? rawCardsPos.deckId : 'Ф-001',
    cardIdx: typeof rawCardsPos.cardIdx === 'number' ? rawCardsPos.cardIdx : 0,
    flipped: Boolean(rawCardsPos.flipped),
    completed: isSameDay ? Boolean(rawCardsPos.completed) : false,
    dueMode: rawCardsPos.dueMode !== false,
    reviewedNoteSteps:
      isSameDay && rawCardsPos.reviewedNoteSteps && typeof rawCardsPos.reviewedNoteSteps === 'object'
        ? { ...rawCardsPos.reviewedNoteSteps }
        : {},
    notePos: typeof rawCardsPos.notePos === 'number' ? rawCardsPos.notePos : 0,
    noteStepIdx: typeof rawCardsPos.noteStepIdx === 'number' ? rawCardsPos.noteStepIdx : 0,
    noteFullMode: Boolean(rawCardsPos.noteFullMode),
    forcedNoteId: rawCardsPos.forcedNoteId || null,
    forcedCardKey: rawCardsPos.forcedCardKey || null,
    savedDate: todayKey,
    hubDoneToday: Math.max(savedHubDone, repeatedTodayCount),
    sprintNum: isSameDay && typeof rawCardsPos.sprintNum === 'number' ? rawCardsPos.sprintNum : 1,
    sprintStep:
      isSameDay && typeof rawCardsPos.sprintStep === 'number' ? Math.max(0, Math.min(14, rawCardsPos.sprintStep)) : 0,
    sprintStartPos:
      isSameDay && !rawCardsPos.sprintFinished && typeof rawCardsPos.sprintStep === 'number'
        ? -Math.max(0, Math.min(14, rawCardsPos.sprintStep))
        : 0,
    sprintFinished: isSameDay && Boolean(rawCardsPos.sprintFinished),
    sprintPhase: isSameDay && typeof rawCardsPos.sprintPhase === 'string' ? rawCardsPos.sprintPhase : null,
  });

  Object.assign(practiceHubState, {
    echelonFilter: rawPracPos.echelonFilter || 'all',
    tierFilter: rawPracPos.tierFilter || 'all',
    catFilter: rawPracPos.catFilter || 'all',
    statusFilter: rawPracPos.statusFilter || 'all',
    search: rawPracPos.search || '',
    taskId: typeof rawPracPos.taskId === 'number' ? rawPracPos.taskId : 240,
    hintLevel: typeof rawPracPos.hintLevel === 'number' ? rawPracPos.hintLevel : 0,
  });

  const starDrafts = src.starDrafts && typeof src.starDrafts === 'object' ? src.starDrafts : {};
  const starFirst = starDrafts[mockInterviewState.starScenarioId] ||
    starDrafts['star-incident'] || { s: '', t: '', a: '', r: '' };
  Object.assign(mockInterviewState, {
    starS: starFirst.s || '',
    starT: starFirst.t || '',
    starA: starFirst.a || '',
    starR: starFirst.r || '',
    starDraftsByScenario: { ...starDrafts },
  });
}

/**
 * Явная гидратация стора из localStorage при старте приложения.
 * @returns {import('../types.d.ts').AcademyState}
 */
export function hydrateStoreFromStorage() {
  const loaded = loadState();
  appStore.setState(loaded);
  syncViewStoresFromState(state);
  return state;
}
