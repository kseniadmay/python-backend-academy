/**
 * Канонические доменные контракты Python Backend Academy.
 * Используются в JSDoc-аннотациях модулей standards/src/app/ и в globals.d.ts.
 */

export type EchelonId = 'all' | 'start' | 'junior' | 'junior_plus' | 'middle_bigtech';
export type SrsRatingNum = 1 | 2 | 3 | 4;
export type SrsRatingMode = 'reset' | 'again' | 'hard' | 'good' | 'easy';
export type ThemeMode = 'dark' | 'light' | null;

export type DelegatedEventTarget = HTMLElement & {
  files?: FileList | null;
  _skipSparksInAward?: boolean;
};

export type DelegatedClickEvent = MouseEvent & {
  target: DelegatedEventTarget;
};

export interface WindowNameBackupPayload {
  academyState?: AcademyState | Record<string, unknown> | null;
  ideStatus?: Record<string, string> | null;
  ideDrafts?: Record<string, string> | null;
  techInterviewState?: TechInterviewState | Record<string, unknown> | null;
}

export interface IdeTestCase {
  status?: string;
  op?: string;
  expr?: string;
  label?: string;
  name?: string;
  input?: string;
  expected?: unknown;
  actual?: unknown;
  message?: string;
  [key: string]: unknown;
}

export interface IdeRunReport {
  [key: string]: unknown;
  stdout?: string;
  passed?: boolean;
  cases?: IdeTestCase[];
  error?: {
    phase?: string;
    diagnosis?: string;
    expr?: string;
    structural?: boolean;
    op?: string;
    expected?: unknown;
    actual?: unknown;
    lineno?: number;
    excType?: string;
    rawMsg?: string;
    codeLine?: string;
    testLine?: string;
  };
}

export interface NoteStepLike {
  id?: string;
  title?: string;
  html?: string;
  text?: string;
  body?: string;
  content?: string;
  code?: string;
  markdown?: string;
  heading?: string;
  beadTitle?: string;
  beadGroup?: string;
  sourceNoteId?: string;
  sourceStepIndex?: number;
  ref?: string;
  steps?: Array<number | string>;
  stepIdx?: number;
  exclude?: Array<number | string>;
  stripJvs?: boolean;
  appendHtml?: string;
  titleOverrides?: Record<number, string>;
  jvs?: { bad?: string; good?: string };
  chunks?: unknown[];
  [key: string]: unknown;
}

export interface TechTheoryItemLike {
  title?: string;
  detail?: string;
  summary?: string;
  steps?: NoteStepLike[];
  [key: string]: unknown;
}

export interface BeadMetaItem {
  isActive?: boolean;
  isDone?: boolean;
  extraCls?: string;
  title?: string;
  attrs?: string;
  status?: string;
  label?: string;
  [key: string]: unknown;
}

export type SparksAnchor =
  | Element
  | MouseEvent
  | { target?: Element | null; clientX?: number; clientY?: number; getBoundingClientRect?: () => DOMRect }
  | null
  | undefined;

export interface RightRailCtx {
  activeUnit?: UnitObj | null;
  activeIdx: number;
  chapUnits: UnitObj[];
  isCompleted: boolean;
  examUnlocked?: boolean;
  completedInChap: number;
  totalInChap: number;
  remainingInChap: number;
  chNum: number;
  activeFocusHeadline: string;
  activeInsight: string;
  conceptTags: string[];
  [key: string]: unknown;
}

export interface SilkSheetContext {
  sheet: HTMLElement;
  backdrop: HTMLElement;
  titleEl: HTMLElement | null;
  tagEl: HTMLElement | null;
  descEl: HTMLElement | null;
  chipsEl: HTMLElement | null;
  btn: HTMLElement | null;
  pctEl: HTMLElement | null;
  isLightTheme: boolean;
  clrEmerald: string;
  clrAmber: string;
  clrMuted: string;
}

export interface SilkSyllabusSummary {
  totalCount: number;
  doneCount: number;
  allDone: boolean;
  allMaterialsDone: boolean;
  isUnitTestPassed: boolean;
  targetIdx: number;
  targetItem?: { mainTitle?: string; skill?: { id?: string } } | null;
  unitPct: number;
}

export interface DockQuantaOpts {
  total?: number;
  currentIdx?: number;
  slidingWindow?: boolean;
  jumpAttr?: string;
  isDoneAt?: (idx: number) => boolean;
  getTitle?: (idx: number, total: number) => string;
  beadsHTML?: unknown;
  variant?: string;
  id?: string;
  ariaLabel?: string;
  items?: NoteStepLike[];
  [key: string]: unknown;
}

export interface SrsHeaderNoteProgress {
  current?: number;
  remaining?: number;
  total?: number;
  isFullMode?: boolean;
  hasFocusTarget?: boolean;
  isForced?: boolean;
  [key: string]: unknown;
}

export interface SrsHeaderDailyData {
  practiceDoneToday?: number;
  practiceDueRemaining?: number;
  notesDoneToday?: number;
  notesDueRemaining?: number;
  cardsDueRemaining?: number;
  [key: string]: unknown;
}

export interface SrsHeaderMetrics {
  baseHeat: number;
  currentHeatPct: number;
  iconStr: string;
  goalTitle: string;
  noteStep: number;
  noteTotal: number;
  pracStep: number;
  pracTotal: number;
  displaySprintNum: number;
  totalSprintsToday: number;
}

export interface FloatingTheoryModalOpts {
  kicker?: string;
  title?: string;
  excerptHtml?: string;
  fullHtml?: string;
  hasMore?: boolean;
  excerptPillText?: string;
  expandLabel?: string;
  collapseLabel?: string;
  headerExtraHtml?: string;
  focusStepSelector?: string;
  [key: string]: unknown;
}

export interface SnippetBuiltObj {
  spotSteps?: Array<{ from: number; to: number; label: string; note?: string }> | null;
  plainLines?: string[];
  highlighted?: string;
  tagCls?: string;
  langLabel?: string;
  bodyHtml?: string;
  consoleHtml?: string;
}

export interface ZenIdeShellOpts {
  runStatus?: string | null;
  runOutput?: string;
  drawerTab?: string;
  drawerCollapsed?: boolean | null;
  tabAttr?: string;
  toggleAttr?: string;
  dataAttr?: string;
  runReport?: IdeRunReport | null;
  passHTML?: unknown;
  passSubtitle?: string;
  passExtraHTML?: unknown;
  failHTML?: unknown;
  failExtraHTML?: unknown;
  barClass?: string;
  filename?: string;
  dotClass?: string;
  toolsClass?: string;
  kbdClass?: string;
  resetBtnClass?: string;
  resetAttr?: string;
  resetTitle?: string;
  resetAriaLabel?: string;
  resetLabel?: unknown;
  toolsExtraHTML?: unknown;
  customFileHTML?: unknown;
  tag?: string;
  frameClass?: string;
  editorId?: string;
  codeDraft?: string;
  minHeight?: number;
  drawerHTML?: unknown;
  afterDrawerHTML?: unknown;
  customDockHTML?: unknown;
  isPassed?: boolean;
  runAttr?: string;
  nextAttr?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  passedTopHTML?: unknown;
  passedDockHTML?: unknown;
  socraticHints?: string[];
  hintLevel?: number;
  hintAttr?: string;
  noteBtnAttr?: string;
  noteBtnTitle?: string;
  stageBadgeHTML?: unknown;
  isSolved?: boolean;
  topRightExtraHTML?: unknown;
  title?: string;
  descHTML?: unknown;
  examplesHTML?: unknown;
  leftExtraHTML?: unknown;
  hintsHTML?: unknown;
  mobileSheetHTML?: unknown;
  breadcrumbsHTML?: unknown;
  [key: string]: unknown;
}

export interface UnifiedZenIdeParams {
  task?: IdeTaskObj | null;
  editorId?: string;
  codeDraft?: string;
  socraticHints?: string[];
  hintLevel?: number;
  runStatus?: string | null;
  runOutput?: string;
  isSolved?: boolean;
  context?: string;
  nextBtnLabel?: string;
  nextBtnAttr?: string;
  runBtnAttr?: string;
  resetBtnAttr?: string;
  hintBtnAttr?: string;
  swiperHTML?: unknown;
  backBtnHTML?: unknown;
  drawerTab?: string;
  drawerCollapsed?: boolean | null;
  accSliceOpen?: boolean;
  ownerKid?: string;
  failedAttempts?: number;
  [key: string]: unknown;
}

export interface CardSrsEntry {
  reps: number;
  interval: number;
  ease: number;
  lapses: number;
  lastReview: string | null;
  dueDate: string;
  reviewedAt?: number;
  lastRating?: number;
  stability?: number;
  difficulty?: number;
  syncedFrom?: string;
  boostedAt?: number;
  boostReason?: string;
  firstStudiedAt?: number;
  lastGrade?: number;
}

export interface NoteSrsEntry {
  step: number;
  interval: number;
  lastReview: string;
  dueDate: string;
  reviewCount: number;
  mastered: boolean;
  penaltyLevel?: number;
  stepsCountAtRead?: number;
  syncedFrom?: string;
  skipNotesReview?: boolean;
  focusSteps?: number[];
  errorCount?: number;
  lastErrorAt?: number;
  lastErrorReason?: string;
  lastErrorSource?: string;
  errorCardKeys?: string[];
  errorTaskIds?: number[];
  reviewedAt?: number;
  lastSignalAt?: number;
  errorTriggered?: boolean;
  failedTasks?: Array<number | string>;
  failedCards?: string[];
  partialCards?: string[];
  prevDueDate?: string | null;
  pressure?: number;
  lastXpDate?: string | null;
  due?: string;
}

export interface TaskSrsEntry {
  reps: number;
  interval: number;
  ease: number;
  lapses: number;
  due: string;
  lastReviewed: string | null;
  lastPracticeReviewDate?: string | null;
  lastReview?: string;
  dueDate?: string;
  reviewedAt?: number;
  lastRating?: number;
  lastOutcome?: string;
  neededHelp?: boolean;
  dayBaseInterval?: number;
  dayBaseEase?: number;
  dayBaseReps?: number;
  dayBaseLapses?: number;
  skillId?: string | null;
  syncedFromSolved?: boolean;
  solvedCount?: number;
  failedCount?: number;
  lastStatus?: string;
}

export interface DueQueueItem {
  deckId?: string;
  cardIdx: number;
  cardKey?: string;
  dueAfterSteps?: number;
  reviewed?: boolean;
  answered?: boolean;
  isNew?: boolean;
  isNewInUpdatedDeck?: boolean;
  isLapse?: boolean;
  dueDate?: string | null;
  rating?: number;
  priority?: number;
  _requeueCount?: number;
}

export interface CardsHubPos {
  hubTab?: 'cards' | 'notes';
  echelonFilter?: string;
  unitFilter?: string;
  deckId?: string;
  cardIdx?: number;
  flipped?: boolean;
  completed?: boolean;
  dueMode?: boolean;
  dueQueue?: DueQueueItem[];
  duePos?: number;
  reviewedDueIndices?: Record<number, boolean>;
  reviewedCardIndices?: Record<number, boolean>;
  reviewedNoteSteps?: Record<string, boolean>;
  notePos?: number;
  noteStepIdx?: number;
  noteFullMode?: boolean;
  forcedNoteId?: string | null;
  forcedCardKey?: string | null;
  savedDate?: string;
  hubDoneToday?: number;
  sprintNum?: number;
  sprintStep?: number;
  sprintStartPos?: number;
  sprintFinished?: boolean;
  sprintPhase?: string | null;
  updatedAt?: number;
}

export interface PracticeHubPos {
  echelonFilter?: string;
  tierFilter?: string;
  catFilter?: string;
  statusFilter?: string;
  search?: string;
  taskId?: number;
  hintLevel?: number;
  updatedAt?: number;
}

export interface DeckReadingPosition {
  cardIdx?: number;
  sessionPos?: number;
  sessionLearned?: number;
  sessionRepeats?: number;
  sessionDone?: boolean;
  sessionQueue?: number[] | null;
  sessionQueueOriginalLen?: number;
  updatedAt?: number;
}

export interface ReadingPositionObj {
  tab?: string;
  kId?: string | null;
  stepIdx?: number;
  chunkIdx?: number;
  fullNoteMode?: boolean;
  fId?: string | null;
  deckId?: string | null;
  cardIdx?: number;
  taskId?: number | null;
  deckPositions?: Record<string, DeckReadingPosition>;
  updatedAt?: number;
  [key: string]: unknown;
}

export interface BugReportItem {
  id?: string;
  timestamp?: string;
  context?: string;
  route?: string;
  text: string;
  createdAt?: string;
}

export interface StarDraftEntry {
  s: string;
  t: string;
  a: string;
  r: string;
}

export interface AcademyState {
  schemaVersion?: number;
  updatedAt?: number;
  streak: number;
  bestStreak: number;
  streakFreezes: number;
  lastVisit: string | null;
  lastActiveDate?: string;
  mastered: string[];
  theme: ThemeMode;
  completedLessons: string[];
  completedTasks: Array<number | string>;
  readNotes: string[];
  reviewedDecks: string[];
  passedUnitTests: string[];
  passedBosses: string[];
  dashAccordionOpen?: boolean;
  showHotkeyHints?: boolean;
  dayCutoffHour?: number;
  xp: number;
  dailyGoal: number;
  dailyXp?: number;
  dailyXpByDate: Record<string, number>;
  skillMastery: Record<string, number>;
  cardRatings: Record<string, number>;
  cardSrs: Record<string, CardSrsEntry>;
  noteSrs: Record<string, NoteSrsEntry>;
  taskSrs: Record<string, TaskSrsEntry>;
  practiceDailyLimit?: number;
  zenRailCollapsed?: boolean;
  srsIntensiveMode?: boolean;
  bugReports: BugReportItem[];
  mockCompletedCount?: number;
  lessonDrafts: Record<string, Record<string, any>>;
  readingPositions: Record<string, ReadingPositionObj>;
  starDrafts: Record<string, StarDraftEntry>;
  unitTestDrafts: Record<string, Record<string, any>>;
  completedLessonSteps: Record<string, boolean>;
  completedNoteSteps: Record<string, boolean>;
  unlockedChunks: Record<string, boolean>;
  diagDraft?: Record<string, any> | null;
  cardsHubPos?: CardsHubPos | null;
  practiceHubPos?: PracticeHubPos | null;
  sandboxDraft?: string;
  lastRoute?: string;
  soundEnabled: boolean;
  utShowExplanations?: boolean;
  utSkipStartModal?: boolean;
  unitSortMode?: 'priority' | 'number';
  pathViewMode?: 'game' | 'pro';
  selectedEchelon: EchelonId | string;
  celebratedEchelons: Record<string, boolean>;
  pathNodeStyle?: 'paw' | 'button';
  diagnosticGaps: string[];
  diagCompleted?: boolean;
  diagScore?: number;
  diagTotal?: number;
  srsQueueResetAt?: number;
  srsSolvedResetAt?: number;
  stage1Unit11CardsSeeded?: boolean;
  stage1Unit11TasksSeeded?: boolean;
  hrReadNotes?: Record<string, boolean>;
  hrXpAwardedNotes?: Record<string, boolean>;
  hrNoteChunkPos?: Record<string, number>;
  hrNoteSectionPos?: Record<string, number>;
  hrReadNoteSections?: Record<string, boolean>;
  hrKnownTerms?: Record<string, boolean>;
  hrTermRatings?: Record<string, number>;
  hrQDrafts?: Record<string, string>;
  hrPitchGender?: string;
  hrPitchDraft?: string;
  hrPitchText?: string;
  hrSolvedTasks?: Record<string, boolean>;
  hrScheduledEvents?: Array<Record<string, any>>;
  scheduledEvents?: Array<Record<string, any>>;
  /** Устаревшие поля миграций */
  resetEpoch?: number;
  restoreEpoch?: number;
  audioBarOpen?: boolean;
  srsSprintFinishMode?: string;
  railFocusedUnitId?: string | null;
  solvedIdeTasks?: Record<string, unknown> | Array<number | string>;
  solvedTasks?: Record<string, unknown> | Array<number | string>;
  unitTests?: Record<string, unknown>;
  ideSolved?: Record<string, unknown>;
  gistToken?: string;
  activityLog?: Record<string, number>;
  cards?: Record<string, unknown>;
  diag?: { completed?: boolean; score?: number; total?: number; gaps?: string[] } | null;
  funnelPreset?: unknown;
  stackBranch?: unknown;
}

export interface NoteStepObj {
  title?: string;
  html?: string;
  body?: string;
  content?: string;
  code?: string;
  kind?: string;
  sourceNoteId?: string;
  sourceStepIndex?: number;
  [key: string]: unknown;
}

export interface NoteObj {
  id?: string;
  title: string;
  summary?: string;
  html?: string;
  steps?: NoteStepObj[];
  deckIds?: string[];
  skillId?: string;
  unitId?: string;
  trackKey?: string;
  routePrefix?: string;
  echelon?: string;
  tier?: number;
  _stub?: boolean;
  [key: string]: unknown;
}

export interface CardObj {
  q?: string;
  question?: string;
  front?: string;
  a?: string;
  answer?: string;
  back?: string;
  hint?: string;
  code?: string;
  noteId?: string;
  noteStepIndex?: number;
  tags?: string[];
  [key: string]: unknown;
}

export interface DeckObj {
  id?: string;
  title: string;
  cards: CardObj[];
  noteId?: string;
  skillId?: string;
  unitId?: string;
  trackKey?: string;
  routePrefix?: string;
  echelon?: string;
  tier?: number;
  _stub?: boolean;
  [key: string]: unknown;
}

export interface SkillObj {
  id: string;
  title: string;
  shortTitle?: string;
  desc?: string;
  description?: string;
  practiceDesc?: string;
  unitId?: string;
  unitTitle?: string;
  trackKey?: string;
  routePrefix?: string;
  kIds?: string[];
  fIds?: string[];
  taskIds?: number[];
  lessonId?: string;
  echelon?: string;
  echelonId?: string;
  stackTag?: string;
  tierLabel?: string;
  num?: string;
  tier?: number;
  order?: number;
  [key: string]: unknown;
}

export interface UnitTestQuestionObj {
  id?: string;
  q: string;
  code?: string;
  options: string[];
  correct: number;
  explain?: string;
  explanation?: string;
  skillId?: string;
  noteId?: string;
  topic?: string;
  [key: string]: unknown;
}

export interface UnitTestObj {
  title?: string;
  questions: UnitTestQuestionObj[];
  [key: string]: unknown;
}

export interface UnitObj {
  id: string;
  title: string;
  name?: string;
  shortTitle?: string;
  desc?: string;
  description?: string;
  icon?: string;
  trackKey?: string;
  routePrefix?: string;
  echelon?: string;
  echelonId?: string;
  stackTag?: string;
  tierLabel?: string;
  num?: string;
  tier?: number;
  priority?: number;
  skills: SkillObj[];
  kIds?: string[];
  fIds?: string[];
  taskIds?: number[];
  lessonIds?: string[];
  unitTest?: UnitTestQuestionObj[];
  [key: string]: unknown;
}

export interface TrackData {
  units: UnitObj[];
  notes: Record<string, NoteObj>;
  decks: Record<string, DeckObj>;
  unitTests: Record<string, UnitTestObj>;
  _unitTestCounts?: Record<string, number>;
  _loaded?: boolean;
  [key: string]: unknown;
}

export interface TrackConfig {
  key: string;
  routePrefix: string;
  title: string;
  shortTitle: string;
  badge: string;
  backLabel: string;
  courseUnitRange: string;
  cols: number;
  data: TrackData;
  skills: SkillObj[];
}

export interface TrackManifestEntry {
  varName: string;
  file: string;
  sha256: string;
  bytes: number;
}

export interface TrackManifest {
  version?: string;
  appBundle?: { file: string; sha256: string; bytes: number };
  tracks?: Record<string, TrackManifestEntry>;
  chunks?: Record<string, { file: string; sha256: string; bytes: number }>;
}

export interface TrackCatalogEntry {
  key?: string;
  varName?: string;
  unitIds?: string[];
  skillIds?: string[];
  noteIds?: string[];
  deckIds?: string[];
  deckCardCounts?: Record<string, number>;
  units?: Array<{ id?: string; [key: string]: unknown }>;
  noteMeta?: Record<string, unknown>;
  deckMeta?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface TrackCatalog {
  tracks?: Record<string, TrackCatalogEntry>;
  extraLessonIds?: string[];
  [key: string]: unknown;
}

export interface IdeTaskTestCase {
  input?: string;
  expected?: string;
  assert?: string;
  desc?: string;
  [key: string]: unknown;
}

export interface IdeTaskObj {
  id: number;
  title: string;
  prompt?: string;
  description?: string;
  starter?: string;
  starterCode?: string;
  initialCode?: string;
  solution?: string;
  tests?: string | IdeTaskTestCase[];
  hints?: string[];
  tier?: number | string;
  category?: string;
  cat?: string;
  domain?: string;
  topic?: string;
  echelon?: string;
  skillId?: string;
  unitId?: string;
  noteId?: string;
  noteStepIndex?: number;
  noteIds?: string[];
  noteRefs?: Array<{ noteId: string; stepIndex: number; label?: string; title?: string }>;
  tags?: string[];
  difficulty?: string;
  [key: string]: unknown;
}

export interface LessonObj {
  id?: string;
  title?: string;
  subtitle?: string;
  steps?: NoteStepObj[];
  html?: string;
  content?: string;
  exercises?: Array<Record<string, unknown>>;
  [key: string]: unknown;
}

export interface TechInterviewCardProgress {
  reps?: number;
  interval?: number;
  ease?: number;
  lapses?: number;
  dueAt?: number;
  lastReview?: string;
  rating?: number;
  [key: string]: unknown;
}

export interface TechTurboSrsEntry extends TechInterviewCardProgress {
  grade?: string;
  intervalMs?: number;
  nextDue?: number;
  failedCards?: string[];
  partialCards?: string[];
  failedTasks?: string[];
  pressure?: number;
  errorTriggered?: boolean;
  updatedAt?: number;
  _locked?: boolean;
}

export interface TechCheatItem {
  title?: string;
  detail?: string;
  summary?: string;
  syncNoteIds?: string[] | null;
  steps?: NoteStepLike[] | null;
  [key: string]: unknown;
}

export interface TechInterviewStageObj {
  id?: string;
  title?: string;
  shortTitle?: string;
  stepNum?: number;
  cheatsheet?: TechCheatItem[];
  noteIds?: string[];
  cardCats?: string[];
  cardCat?: string;
  cardIds?: string[];
  [key: string]: unknown;
}

export interface HrNoteObj extends NoteObj {
  id: string;
  syncNoteIds?: string[] | null;
}

export interface TechInterviewCardObj {
  id: string;
  stageId?: string;
  q?: string;
  a?: string;
  answer?: string;
  trap?: string;
  ideal?: string;
  keywords?: string[];
  cat?: string;
  catLabel?: string;
  syncCardKeys?: string[];
  [key: string]: unknown;
}

export interface TechStageLessonSlot {
  cards?: string[];
  tasks?: Array<number | string>;
  [key: string]: unknown;
}

export interface TechLessonStep {
  type: 'theory' | 'card' | 'ide_task' | 'practice' | string;
  stageId?: string;
  theoryIdx: number;
  theoryTotal?: number;
  title?: string;
  detail?: string;
  steps?: NoteStepLike[];
  syncNoteIds?: string[] | null;
  card?: TechInterviewCardObj;
  cardIdx?: number;
  cardTotal?: number;
  clusterCardIdx?: number;
  clusterCardTotal?: number;
  deckTitle?: string;
  task?: IdeTaskObj;
  taskIdx?: number;
  taskTotal?: number;
  isProjectDefense?: boolean;
  [key: string]: unknown;
}

export interface TechTurboSrsDueItem {
  stageId: string;
  stepIdx: number;
  kind: 'theory' | 'card' | 'task' | string;
  taskId?: number | null;
  theoryIdx?: number;
  theoryKey?: string;
  entry?: TechTurboSrsEntry;
  nextDue: number;
  due?: number;
  [key: string]: unknown;
}

export interface TechTaskMetaItem {
  taskId: number;
  stage?: TechInterviewStageObj;
  stageId: string;
  stageNum?: number;
  stageShort?: string;
  title: string;
  theoryIdx: number;
  solved: boolean;
  task: IdeTaskObj | null;
  [key: string]: unknown;
}

export interface TechInterviewState {
  activeMode: 'hr' | 'tech' | string;
  subView: 'path' | 'cards' | 'tasks' | 'lesson' | 'srs' | string;
  selectedStageId: string;
  tasksFilter: string;
  activeTaskId: number | null;
  noteStageId: string;
  lessonStageId: string;
  lessonStepIdx: number;
  lessonSectionIdx: number;
  lessonChunkIdx: number;
  theoryRev: number;
  readNotes: Record<string, boolean>;
  readSteps: Record<string, boolean>;
  readTheorySections: Record<string, boolean>;
  xpAwardedTheory: Record<string, boolean>;
  completedStages: Record<string, boolean>;
  knownCards: Record<string, boolean>;
  cardRatings: Record<string, number>;
  srs: Record<string, TechTurboSrsEntry>;
  cardIndex: number;
  cardFlipped: boolean;
  sprintFinished: boolean;
  cardOrder: string[] | null;
  cardOrderFilter: string | null;
  hidePathKnown: boolean;
  cardOrderHidePath: boolean;
  updatedAt: number;
  codeDrafts?: Record<string, string>;
  hintLevels?: Record<string, number>;
  runStatuses?: Record<string, string | null>;
  runOutputs?: Record<string, string>;
  _ideRunTaskId?: number | string | null;
  _ideRunStatus?: string | null;
  _ideRunOutput?: string;
  _ideHintLevel?: number;
  _ideDrawerTab?: string;
  _ideConsoleCollapsed?: boolean;
  _ideAutoLoadAttempted?: boolean;
  _fromSrsQueue?: boolean;
  _srsStreamTotal?: number;
  _filtersOpen?: boolean;
  _srsDrawerOpen?: boolean;
  [key: string]: unknown;
}

export interface DiagnosticQuestionObj {
  id?: string;
  q: string;
  text?: string;
  code?: string;
  options: string[];
  correct: number;
  explain?: string;
  topic?: string;
  skillId?: string;
  unitId?: string;
  nodeId?: string;
  [key: string]: unknown;
}

export interface DiagState {
  stage: 'core' | 'offer' | 'advanced' | 'results' | string;
  idx: number;
  coreAnswers: Array<number | null | undefined>;
  advAnswers: Array<number | null | undefined>;
  revealed: boolean;
  selectedOption?: number;
  [key: string]: unknown;
}

export interface LessonState {
  lessonId: string;
  stage: string;
  checkIdx: number;
  checkAnswers: Array<number | null | undefined>;
  checkRevealed: boolean;
  practiceCode: string;
  practiceHintLevel: number;
  practiceStatus: string | null;
  practiceOutput: string;
  practiceMessage: string;
  taskCode: string;
  taskHintLevel: number;
  taskStatus: string | null;
  taskOutput: string;
  taskMessage: string;
  [key: string]: unknown;
}

export interface UnitTestState {
  stateKey: string;
  unitId: string;
  trackKey: string;
  idx: number;
  answers: Array<number | null | undefined>;
  revealed: boolean;
  finished: boolean;
  pending?: number | null;
  isDeltaRetest?: boolean;
  retryIndices?: number[];
  mode?: string;
  started?: boolean;
  isRetest?: boolean;
  score?: number;
  questions?: UnitTestQuestionObj[];
  [key: string]: unknown;
}

export interface PomoState {
  running: boolean;
  secondsLeft: number;
  modeMin: number;
  intervalId: ReturnType<typeof setInterval> | null;
  endAt?: number | null;
  timeStr?: string;
}

export interface PySkillViewState {
  sid: string | null;
  tab: string;
  mobPracticeTab: string;
  kId: string | null;
  stepIdx: number;
  chunkIdx: number;
  fullNoteMode: boolean;
  sprintCelebration: { kid: string; wasAlreadyRead?: boolean; [key: string]: unknown } | null;
  fId: string | null;
  cardIdx: number;
  sessionPos: number;
  sessionFid: string | null;
  sessionQueue: number[] | null;
  sessionQueueOriginalLen: number;
  sessionRepeats: number;
  sessionLearned: number;
  sessionDone: boolean;
  cardFlipped: boolean;
  taskId: number | null;
  codeDraft: string;
  hintLevel: number;
  runStatus: string | null;
  runOutput: string;
  labDrafts: Record<string, string>;
  sessionRescuedMap?: Record<string, boolean>;
  failedAttempts?: number;
  usedHelp?: boolean;
  lastSrsResult?: Record<string, any> | null;
  drawerTab?: string;
  drawerCollapsed?: boolean | null;
  accSliceOpen?: boolean;
  accSocratesOpen?: boolean;
  [key: string]: unknown;
}

export interface PracticeReviewState {
  domain: string;
  active: boolean;
  queue: IdeTaskObj[];
  idx: number;
  codeDraft: string;
  runStatus: string | null;
  runOutput: string;
  hintLevel: number;
  drawerTab: string;
  drawerCollapsed: boolean;
  accSliceOpen: boolean;
  accSocratesOpen: boolean;
  mobileTab: string;
  failedAttempts: number;
  usedHelp: boolean;
  lastSrsResult: TaskSrsEntry | Record<string, unknown> | null;
  lastReviewedTaskId: number | null;
  [key: string]: unknown;
}

export interface CardsHubState {
  hubTab: 'cards' | 'notes';
  echelonFilter: string;
  unitFilter: string;
  deckId: string;
  cardIdx: number;
  flipped: boolean;
  rescueCardKey?: string | null;
  completed: boolean;
  dueMode: boolean;
  dueQueue: DueQueueItem[];
  duePos: number;
  reviewedDueIndices: Record<number, boolean>;
  reviewedCardIndices: Record<number, boolean>;
  reviewedNoteSteps: Record<string, boolean>;
  notePos: number;
  noteStepIdx: number;
  noteChunkIdx?: number;
  noteFullMode: boolean;
  forcedNoteId: string | null;
  forcedCardKey: string | null;
  savedDate: string;
  hubDoneToday: number;
  sprintNum: number;
  sprintStep: number;
  sprintStartPos: number;
  sprintFinished: boolean;
  sprintPhase: string | null;
  sprintReviewedCount?: number;
  reviewedDueMap?: Record<string, boolean>;
  repeatQueue?: DueQueueItem[];
  rescuedCardIndices?: Record<number, boolean>;
  [key: string]: unknown;
}

export interface PracticeHubState {
  echelonFilter: string;
  tierFilter: string;
  catFilter: string;
  statusFilter: string;
  search: string;
  taskId: number;
  codeDraft: string;
  hintLevel: number;
  runStatus: string | null;
  runOutput: string;
  mobileFiltersOpen: boolean;
  failedAttempts?: number;
  usedHelp?: boolean;
  lastSrsResult?: Record<string, any> | null;
  drawerTab?: string;
  drawerCollapsed?: boolean | null;
  accSliceOpen?: boolean;
  accSocratesOpen?: boolean;
  mobileTab?: string;
  [key: string]: unknown;
}

export interface BossViewState {
  trackKey: string | null;
  codeDraft: string;
  hintLevel: number;
  runStatus: string | null;
  runOutput: string;
  [key: string]: unknown;
}

export interface MockInterviewState {
  tab: string;
  echelonFilter: string;
  secondsLeft: number;
  running: boolean;
  intervalId: ReturnType<typeof setInterval> | null;
  pitchSecondsLeft: number;
  pitchRunning: boolean;
  pitchIntervalId: ReturnType<typeof setInterval> | null;
  taskId: number;
  codeDraft: string;
  hintLevel: number;
  runStatus: string | null;
  runOutput: string;
  starScenarioId: string;
  starS: string;
  starT: string;
  starA: string;
  starR: string;
  starDraftsByScenario: Record<string, StarDraftEntry>;
  starEval: Record<string, unknown> | null;
  hrSubTab?: string;
  hrNoteId?: string;
  hrTermIndex: number;
  hrTermFlipped?: boolean;
  hrTermOrder?: number[] | null;
  hrTermFilter?: string;
  hrQIndex: number;
  hrShowTheses?: Record<string, boolean>;
  hrPitchText?: string;
  hrTaskId?: string | number | null;
  hrTaskDrafts?: Record<string, string>;
  hrTaskHints?: Record<string, number>;
  hrTaskHintLevel?: number;
  hrTaskRunStatus?: string | null;
  hrTaskRunOutput?: string;
  hrPitchGender?: string;
  hrActiveEventId?: string | null;
  liveDrawerTab?: string;
  liveDrawerCollapsed?: boolean | null;
  hrDrawerTab?: string;
  hrDrawerCollapsed?: boolean | null;
  [key: string]: unknown;
}

export interface LessonMicroState {
  lessonId: string | null;
  stepIdx: number;
  chunkIdx: number;
  fullMode: boolean;
}

export interface MatrixFilterState {
  activeTrack: string;
  groupBy: string;
  heatMode: string;
  currentFilter: string;
  searchQuery: string;
}

export interface TrackFilterState {
  backendPart: string;
  tier: string;
  lastTrackKey: string;
}

export interface ShellUiState {
  dashStage: number;
  isSettingsModalOpen: boolean;
  drawerSavedScrollY: number;
}

export interface SessionViewState {
  diag: DiagState | null;
  lesson: LessonState | null;
  unitTest: UnitTestState | null;
  techInterview: TechInterviewState | null;
}

export interface PyodideRuntime {
  runPythonAsync: (code: string) => Promise<unknown>;
  runPython: (code: string) => unknown;
  setStdout: (opts: { batched?: (s: string) => void; raw?: (c: number) => void }) => void;
  setStderr: (opts: { batched?: (s: string) => void; raw?: (c: number) => void }) => void;
  globals: {
    set?: (name: string, value: unknown) => void;
    get: (name: string) => unknown;
  };
  loadPackage?: (names: string | string[]) => Promise<void>;
}

export interface BrythonRuntime {
  python_to_js?: (code: string, name?: string) => string;
  run_script?: (code: string, name?: string) => unknown;
  runPythonSource?: (code: string, name?: string | Record<string, unknown>) => unknown;
  builtins?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface UiSession {
  zenSurrenderedTasks: Record<string, boolean>;
  rescueMaskRevealed: Record<string, boolean>;
  rescuePrimedCards: Record<string, boolean> | null;
  tapExState: Record<string, string | null | Record<string, unknown>> | null;
  tapExSolved: Record<string, boolean> | null;
  cardRateFlipGuardUntil: number | null;
  snippetOutputs: Record<string, string> | null;
  ideRunReportsByOutput: Record<string, Record<string, any>> | null;
  [key: string]: unknown;
}

export interface RenderPassCache {
  skills: Record<string, any>;
  echelons: Record<string, any>;
  decksDone: Record<string, boolean>;
  [key: string]: any;
}

export interface ProgressCacheSlot {
  rev: number;
  solvedRef: unknown;
  ideLen: number;
  map: Record<string, any>;
}

export interface TiTaskTimerState {
  elapsedSec: number;
  budgetSec: number;
  paused: boolean;
  solved: boolean;
  nudgeDismissed: boolean;
  intervalId?: ReturnType<typeof setInterval> | null;
}

export interface MemoEntry<T = Record<string, unknown>> {
  rev?: number;
  key?: string;
  day?: string;
  ts?: number;
  val: T;
  [key: string]: unknown;
}

export interface RuntimeCache {
  stateRevision: number;
  desktopSidebarNeedsSync: boolean;
  isInitialBootRender: boolean;
  isResettingProgress: boolean;
  ideTasksReady: boolean;
  srsTodayTasksLoading: boolean;
  saveStateTimer: ReturnType<typeof setTimeout> | null;
  saveStatePendingTarget: AcademyState | null;
  lastBackupMirrorAt: number;
  sync409Count: number;
  renderPassDepth: number;
  renderPassCache: RenderPassCache | null;
  noteSrsStatsMemo: MemoEntry<Record<string, any>> | null;
  srsDailyMemo: MemoEntry<Record<string, any>> | null;
  srsStatsMemo: MemoEntry<Record<string, any>> | null;
  thermoCooldownMemo: MemoEntry<Record<string, any>> | null;
  dueCardsQueueMemo: MemoEntry<DueQueueItem[]> | null;
  heroDataMemo: MemoEntry<Record<string, any>> | null;
  khanMasteryMemo: ProgressCacheSlot | null;
  dashCapitalMemo?: {
    rev: number;
    solvedRef: unknown;
    totalIdeTasks: number;
    solvedIdeCount: number;
    studiedCardsCount: number;
    knownCardsCount: number;
    [key: string]: any;
  } | null;
  proBeaconObs?: IntersectionObserver | null;
  deckTierCache: Record<string, number | string | null> | null;
  noteTierCache: Record<string, number | string | null> | null;
  cardOwnerNoteCache: Record<string, string | null> | null;
  dashTrackFilter: string;
  authStatus: Record<string, any> | null;
  privateProfileData: Record<string, any> | null;
  appliedPrivateProfileSig: string;
  tiTaskTimers: Record<string, TiTaskTimerState>;
  tiCheatEscHandler: ((ev: KeyboardEvent) => void) | null;
  bootRevealFallback: ReturnType<typeof setTimeout> | null;
  audioCtx: AudioContext | null;
  trackRouteLoadSeq?: number;
  stateCanonSigMemo?: { rev: number; ref: unknown; sig: string } | null;
  lastIdeRunReport?: Record<string, unknown> | null;
  saveStateLifecycleBound?: boolean;
  echelonProgressCache?: ProgressCacheSlot | null;
  skillProgressCache?: ProgressCacheSlot | null;
  unitProgressCache?: ProgressCacheSlot | null;
  echProgMemo?: ProgressCacheSlot | null;
  skillBreakdownMemo?: ProgressCacheSlot | null;
  unitSummaryMemo?: ProgressCacheSlot | null;
  toastTimeout?: ReturnType<typeof setTimeout> | null;
  tiCheatFloatState?: { pinned: boolean; left: number | null; top: number | null };
  lastRenderedHash?: string;
  lastRenderedRev?: number;
  lastRenderedAt?: number;
  [key: string]: unknown;
}

export interface UnitInterviewMeta {
  echelonId: string;
  tier: number;
  rank: number;
  stackTag: string;
}

export interface EchelonDynamicMeta {
  id: string;
  tier?: number;
  label: string;
  shortLabel?: string;
  title?: string;
  icon?: string;
  focus: string;
  targetLabel?: string;
  desc?: string;
  units: string[];
  [key: string]: unknown;
}

export interface CurriculumNodeObj {
  id: string;
  prereqs: string[];
  outline?: unknown[];
  [key: string]: unknown;
}

export interface SkillBreakdownObj {
  mp: number;
  allMaterialsDone: boolean;
  fullyCompleted: boolean;
  [key: string]: unknown;
}

export interface LessonStageBlock {
  starter?: string;
  hints?: string[];
  expected?: Array<{ re: RegExp; [key: string]: unknown }>;
  test?: string;
  tests?: unknown;
  [key: string]: unknown;
}

export interface InteractiveLessonObj {
  id?: string;
  title?: string;
  checks?: Array<{ correct?: number; [key: string]: unknown }>;
  practice: LessonStageBlock;
  task: LessonStageBlock;
  practice2?: LessonStageBlock;
  task2?: LessonStageBlock;
  debug?: LessonStageBlock;
  [key: string]: unknown;
}

export interface TrackLoadPayload {
  notes?: Record<string, NoteObj>;
  decks?: Record<string, DeckObj>;
  unitTests?: Record<string, UnitTestObj>;
  [key: string]: unknown;
}

export interface SkillBeadCluster {
  kId: string;
  idx: number;
  deckIds: string[];
  taskIds: number[];
}

export interface NoteSrsInfoObj {
  noteId: string;
  title?: string;
  noteObj?: NoteObj;
  step: number;
  interval: number;
  nextInterval: number;
  jumpInterval: number;
  dueDate: string;
  lastReview?: string;
  daysDiff: number;
  reviewCount: number;
  penaltyLevel?: number;
  isDue: boolean;
  mastered: boolean;
  triggeredByError?: boolean;
  [key: string]: unknown;
}

export interface NoteSrsStatsObj {
  dueNotes: NoteSrsInfoObj[];
  upcomingNotes?: NoteSrsInfoObj[];
  scheduledNotes: NoteSrsInfoObj[];
  masteredNotes?: NoteSrsInfoObj[];
  totalDue?: number;
  dueCount?: number;
  totalRead?: number;
  masteredCount?: number;
  [key: string]: unknown;
}

export interface TaskSrsRecordOpts {
  skillId?: string | null;
  outcome?: string;
  failedAttempts?: number;
  usedHelp?: boolean;
  explicitRating?: boolean;
  fromPracticeReview?: boolean;
  silent?: boolean;
  skipNoteSync?: boolean;
  [key: string]: unknown;
}

export interface TaskSrsOutcomeMeta {
  skillId?: string | null;
  outcome?: string;
  failedAttempts?: number;
  usedHelp?: boolean;
  [key: string]: unknown;
}

export interface PracticalSrsQueueEntry {
  task: IdeTaskObj;
  entry: TaskSrsEntry;
  neededHelp: boolean;
  due: string;
  skillTone: number;
}

export interface PracticalSrsSummary {
  totalDue: number;
  dueCount?: number;
  totalCount?: number;
  availableToday: number;
  reviewedToday: number;
  neededHelpCount: number;
  dailyLimit: number;
  scheduledCount: number;
  nextDueDate?: string | null;
  queue?: PracticalSrsQueueEntry[];
  [key: string]: unknown;
}

export interface SrsResetOpts {
  silent?: boolean;
  skipRender?: boolean;
}

export interface SrsStatsObj {
  totalDue?: number;
  dueTodayCardsCount?: number;
  dueDecks?: string[];
  totalCards?: number;
  reviewedToday?: number;
  [key: string]: unknown;
}

export interface SrsDailyStatsObj {
  today: string;
  cardsDueRemaining: number;
  cardsDoneToday: number;
  notesDueRemaining: number;
  notesDoneToday: number;
  practiceDueRemaining: number;
  practiceDoneToday: number;
  practiceTotalDue: number;
  practiceNeededHelp: number;
  practiceDailyLimit: number;
  practiceScheduledCount: number;
  totalDoneToday: number;
  totalDueRemaining: number;
  totalTargetToday: number;
  pct: number;
  isComplete: boolean;
  [key: string]: unknown;
}

export interface ProfileEntityWithId {
  id?: string;
  syncCardKeys?: string[];
  syncNoteIds?: string[] | null;
  steps?: NoteStepLike[] | null;
  noteIds?: string[];
  [key: string]: unknown;
}

export interface PrivateTechProfileData {
  stages?: Record<string, ProfileEntityWithId>;
  cards?: Record<string, ProfileEntityWithId>;
  theoryRev?: number;
  [key: string]: unknown;
}

export interface PrivateProfileUi {
  defaultOfferLvl?: string;
  defaultOfferSalary?: number;
  srsAllowedEchelons?: Array<number | string>;
  practiceSrsAllowedEchelons?: Array<number | string>;
  noteSrsAllowedEchelons?: Array<number | string>;
  srsCutoffTimestamp?: number;
  [key: string]: unknown;
}

export interface PrivateProfileData {
  notes?: Record<string, ProfileEntityWithId>;
  tasks?: Record<string, ProfileEntityWithId>;
  questions?: Record<string, ProfileEntityWithId>;
  cards?: Record<string, ProfileEntityWithId>;
  uncomfortableQuestions?: Record<string, ProfileEntityWithId>;
  questionsToCompany?: Record<string, ProfileEntityWithId>;
  screeningPath?: Record<string, ProfileEntityWithId>;
  starScenarios?: Record<string, ProfileEntityWithId>;
  techInterview?: PrivateTechProfileData;
  curatedTaskIds?: Array<number | string>;
  ui?: PrivateProfileUi;
  scheduledEvent?: { id?: string; title?: string; company?: string; [key: string]: unknown };
  srsAllowedEchelons?: Array<number | string>;
  practiceSrsAllowedEchelons?: Array<number | string>;
  noteSrsAllowedEchelons?: Array<number | string>;
  srsCutoffTimestamp?: number;
  [key: string]: unknown;
}

export interface CardsHubFiltersObj {
  allDeckIds: string[];
  filteredDecks: string[];
  echelonOpts: string;
  unitOpts: string;
  deckOpts: string;
  echelonFilter?: string;
  unitFilter?: string;
  deckId?: string;
  [key: string]: unknown;
}

export interface NodeObj {
  id: string;
  title: string;
  stage: number;
  num?: number;
  bonus?: boolean;
  summary?: string;
  prereqs: string[];
  outline: Array<string | { lessonId: string; title: string }>;
  [key: string]: unknown;
}

export interface NotesSrsActionOpts {
  isCompleted: boolean;
  hasMoreChunks: boolean;
  isLastStep: boolean;
  isFocusedNoteMode: boolean;
  nextFocusStepIdx: number;
  sIdx: number;
  isFullMode: boolean;
  curChunkIdx: number;
  totalChunks: number;
}

export interface NotesSrsTopMetaOpts {
  hasFocusTarget: boolean;
  isFocusedNoteMode: boolean;
  sIdx: number;
  steps: NoteStepObj[];
  activeStepIndices: number[];
  activePos: number;
  forcedId: string | null;
}

export interface MatrixViewTotals {
  totalMastered: number;
  totalSrs: number;
  totalInProg: number;
  totalAhead: number;
  totalPct: number;
  wEm: string;
  wRb: string;
  wAm: string;
  wGr: string;
}

export interface SerpentineWaypoint {
  x: number;
  y: number;
  type: 'unit' | 'exam' | 'gate';
  unit?: UnitObj;
  globalIdx?: number;
  chapter?: SerpentineChapterBreakpoint;
  endUnit?: UnitObj;
}

export interface SerpentineUnitCoord {
  x: number;
  y: number;
  type: 'unit';
  unit: UnitObj;
  globalIdx: number;
}

export interface SerpentineExamCoord {
  x: number;
  y: number;
  type: 'exam';
  chapter: SerpentineChapterBreakpoint;
  endUnit: UnitObj;
}

export interface SerpentineGateCoord {
  x: number;
  y: number;
  type: 'gate';
  chapter: SerpentineChapterBreakpoint;
}

export interface ThermoCooldownObj {
  pct?: number;
  temperature?: number;
  label?: string;
  bg?: string;
  [key: string]: unknown;
}

export interface NoteRemediationContext {
  focusSteps: number[];
  errorRatio: number;
  deckSize: number;
  reason: string;
  failedTasksCount: number;
  failedCardsCount: number;
  partialCardsCount: number;
}

export interface DashboardStagePill {
  key: string;
  href: string;
  done: boolean;
  active: boolean;
  [key: string]: unknown;
}

export interface DashboardContextData {
  activeEchProg?: {
    id: string;
    tier?: number;
    shortTitle?: string;
    pct?: number;
    totalSkills?: number;
    masteredCount?: number;
    [key: string]: unknown;
  } | null;
  readinessRank?: string;
  streakDays: number;
  dailyGoal: number;
  tXp: number;
  goalPct: number;
  isSrs?: boolean;
  srsDue: number;
  sub?: string;
  dashBtnText?: string;
  pct: number;
  eyebrow?: string;
  dashTitle?: string;
  href?: string;
  tip?: string;
  secondaryHref?: string;
  secondaryHtml?: string;
  cleanUnitTitle?: string;
  unitDoneCount?: number;
  unitTotal?: number;
  lessonDirectRoute?: string;
  stages: DashboardStagePill[];
  curUnitSkills: SkillObj[];
  focusTargetSk?: SkillObj | null;
  [key: string]: unknown;
}

export interface MatrixSkillTotals {
  total: number;
  m: number;
  p: number;
  f: number;
  pr: number;
  n: number;
  pct: number;
  [key: string]: unknown;
}

export interface MatrixSkillGroup {
  id?: string;
  title?: string;
  skills: SkillObj[];
  [key: string]: unknown;
}

export interface SerpentineChapterBreakpoint {
  num?: number;
  chapterNum?: number;
  shortTitle?: string;
  title?: string;
  units: UnitObj[];
  [key: string]: unknown;
}

export interface SerpentineNodeCoord {
  x: number;
  y: number;
  kind?: string;
  unit?: UnitObj;
  idx?: number;
  [key: string]: unknown;
}

export interface PathViewOptions {
  echelon?: string | number;
  [key: string]: unknown;
}

export interface TechInterviewStatsObj {
  knownMap: Record<string, boolean>;
  readNotesMap: Record<string, boolean>;
  completedStagesMap: Record<string, boolean>;
  totalCards: number;
  doneCards: number;
  weakCount: number;
  totalNotes: number;
  doneNotes: number;
  totalTasks: number;
  doneTasks: number;
  nextTaskStageId: string;
  nextTaskId: number | null;
  totalStages: number;
  doneStages: number;
  totalUnits: number;
  doneUnits: number;
  overallPct: number;
  [key: string]: unknown;
}

export interface TechPathSubitem {
  title: string;
  status?: string;
  state?: string;
  isExam?: boolean;
  attrs?: string;
  [key: string]: unknown;
}

export interface TechPathChapter {
  id?: string;
  title?: string;
  rows?: Array<Record<string, unknown>>;
  [key: string]: unknown;
}

export interface QuickSearchMatchItem {
  href: string;
  title: string;
  summary: string;
  badge: string;
}

export interface RouteStepIconOpts {
  isDone?: boolean;
  isActive?: boolean;
  doneLabel?: string;
  activeLabel?: string;
  unlockedLabel?: string;
}

export interface RouteChapterRow {
  title: string;
  subtitleHTML?: string;
  chipText?: string;
  chipTitle?: string;
  isDone?: boolean;
  isActive?: boolean;
  hasPartial?: boolean;
  attrs?: string;
  subitems?: TechPathSubitem[] | null;
  doneLabel?: string;
  activeLabel?: string;
  unlockedLabel?: string;
}

export interface RouteChapterObj {
  extraCls?: string;
  isActive?: boolean;
  isDone?: boolean;
  rows?: RouteChapterRow[];
  pct?: number;
  subtitle?: string;
  goal?: string;
  eyebrowLabel?: string;
  stepNum?: number | string;
  title: string;
  extraHTML?: string;
}

export interface MockProPathCfg {
  topExtraHTML?: string;
  chapters?: RouteChapterObj[];
  footer?: {
    ctaAttrs?: string;
    ctaLabel: string;
    title: string;
    subtitle?: string;
  } | null;
}

export interface TechIdeTaskSplitOpts {
  ti?: TechInterviewState | null;
  task: IdeTaskObj;
  stage?: TechInterviewStageObj | null;
  cheatStageId?: string;
  cheatIdx?: number;
  nextBtnAttr?: string;
  nextBtnLabel?: string;
  stageBadgeText?: string;
}

export interface InterviewCardsTopBarOpts {
  catChipsHTML: string;
  hidePath?: boolean;
  hidePathAttr: string;
  shuffleAttr: string;
  knownCount: number;
  totalCount: number;
  pct: number;
}

export interface TechTurboSrsGridOpts {
  itemKey?: string;
  itemType?: string;
  cardId?: string | number;
  taskId?: string | number;
  extraClass?: string;
  id?: string;
  style?: string;
}

export interface BentoTrainersCapsOpts {
  cardsAttr?: string;
  cardsMeta?: string | number;
  tasksAttr?: string;
  tasksMeta?: string | number;
  ariaLabel?: string;
}

export interface HrScreeningStageObj {
  id: string;
  stepNum: number;
  shortTitle?: string;
  title?: string;
  noteIds: string[];
  taskIds: string[];
  cardLabel?: string;
  practiceLabel?: string;
  practiceTab?: string;
  [key: string]: unknown;
}

export interface HrPracticeTaskObj {
  id: string;
  title: string;
  topic?: string;
  initialCode?: string;
  solution?: string;
  complexity?: string;
  hint?: string;
  hints?: string[];
  vocalPlan?: string;
  [key: string]: unknown;
}

export interface TechInterviewStatsDetailed {
  totalStages?: number;
  doneStages?: number;
  totalUnits?: number;
  doneUnits?: number;
  totalCards?: number;
  doneCards?: number;
  totalTasks?: number;
  doneTasks?: number;
  overallPct?: number;
  [key: string]: unknown;
}
