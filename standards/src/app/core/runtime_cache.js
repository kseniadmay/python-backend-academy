// @ts-check
/**
 * Централизованный модуль рантайм-кэшей и сессионного состояния интерфейса.
 * Заменяет разрозненные свойства window.__* единым типизированным контейнером.
 */

/** @type {import('../types.d.ts').UiSession} */
export const uiSession = {
  zenSurrenderedTasks: Object.create(null),
  rescueMaskRevealed: Object.create(null),
  rescuePrimedCards: null,
  tapExState: null,
  tapExSolved: null,
  cardRateFlipGuardUntil: null,
  snippetOutputs: null,
  ideRunReportsByOutput: null,
};

/** @type {import('../types.d.ts').RuntimeCache} */
export const runtimeCache = {
  stateRevision: 0,
  desktopSidebarNeedsSync: false,
  isInitialBootRender: true,
  isResettingProgress: false,
  ideTasksReady: false,
  srsTodayTasksLoading: false,
  saveStateTimer: null,
  saveStatePendingTarget: null,
  lastBackupMirrorAt: 0,
  sync409Count: 0,
  renderPassDepth: 0,
  renderPassCache: null,
  noteSrsStatsMemo: null,
  srsDailyMemo: null,
  srsStatsMemo: null,
  thermoCooldownMemo: null,
  dueCardsQueueMemo: null,
  heroDataMemo: null,
  khanMasteryMemo: null,
  deckTierCache: null,
  noteTierCache: null,
  cardOwnerNoteCache: null,
  dashTrackFilter: 'all',
  authStatus: null,
  privateProfileData: null,
  appliedPrivateProfileSig: '',
  tiTaskTimers: {},
  tiCheatEscHandler: null,
  bootRevealFallback: null,
  audioCtx: null,
};

/**
 * Сбрасывает вычисляемые мемо-кэши при мутации прогресса.
 */
export function invalidateProgressMemos() {
  runtimeCache.stateRevision = (runtimeCache.stateRevision || 0) + 1;
  runtimeCache.noteSrsStatsMemo = null;
  runtimeCache.srsDailyMemo = null;
  runtimeCache.srsStatsMemo = null;
  runtimeCache.thermoCooldownMemo = null;
  runtimeCache.dueCardsQueueMemo = null;
  runtimeCache.heroDataMemo = null;
  runtimeCache.khanMasteryMemo = null;
}
