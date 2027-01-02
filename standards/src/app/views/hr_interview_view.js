import {
  HR_GENERAL_QUESTIONS,
  HR_KEYWORD_CARDS,
  HR_PRACTICE_TASKS,
  HR_SCREENING_PATH,
} from '../../data/chunks_bridge.js';
import { escapeHtmlStr } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, sessionViewState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { getHrStageCards, getHrStageFilterKey } from '../domain/tech_interview_helpers.js';
import { getHrNoteFinalActionMeta, getHrOverallSprintStats } from '../domain/tech_interview_lessons.js';
import {
  getHrNotesOrderedList,
  isTechTheoryBaseReadOnPath,
  loadTechInterviewState,
} from '../domain/tech_interview_srs.js';
import { getHrOfferSalary } from '../domain/tech_interview_sync.js';
import { pluralizeRu } from '../domain/tracks_utils.js';
import {
  buildMockBeadsBarHTML,
  buildNoteParagraphBeadsRowHTML,
  buildThermoProgressTrackHTML,
} from '../ui/beads_and_srs_ui.js';
import { formatTaskRichHTML } from '../ui/card_answer_format.js';
import { getTechTheorySectionChunks, resolveTechTheoryBeads } from '../ui/chunking.js';
import { formatRichInlineText } from '../ui/code_format.js';
import { buildCanonicalExamplesHTML } from '../ui/zen_ide.js';
import {
  buildCanonicalIdeSplitHTML,
  buildSocraticHintsListHTML,
  buildZenTerminalDrawerHTML,
} from '../ui/zen_ide_shell.js';
import {
  renderHrOfferTabHTML,
  renderHrPitchTabHTML,
  renderHrQuestionsTabHTML,
  renderHrTermsTabHTML,
} from './hr_interview_tabs.js';
import { buildMockProPathHTML, renderScreeningModeSwitcherHTML } from './tech_interview_path_view.js';
import { renderTechInterviewRoomHTML } from './tech_interview_room.js';
import { renderUnifiedStarSplitHTML } from './tech_interview_tasks_view.js';
import { buildBentoTrainersCapsHTML } from './tech_interview_view.js';
export function renderHrSprintRoomHTML() {
  const ti = sessionViewState.techInterview ? sessionViewState.techInterview : loadTechInterviewState();
  const activeMode = ti && ti.activeMode === 'tech' ? 'tech' : 'hr';

  if (activeMode === 'tech') {
    return `
      <div class="hr-sprint-container">
        ${renderScreeningModeSwitcherHTML()}
        <div role="tabpanel" aria-labelledby="tab-mode-tech" tabindex="0">
          ${renderTechInterviewRoomHTML()}
        </div>
      </div>
    `;
  }

  mockInterviewState.hrSubTab = mockInterviewState.hrSubTab || 'path';
  if (['questions', 'pitch', 'offer', 'plan'].includes(mockInterviewState.hrSubTab)) {
    mockInterviewState.hrRehearsalSubTab =
      mockInterviewState.hrSubTab === 'offer' ? 'plan' : mockInterviewState.hrSubTab;
    mockInterviewState.hrSubTab = 'rehearsal';
  }
  if (mockInterviewState.hrSubTab === 'star' || mockInterviewState.hrRehearsalSubTab === 'star') {
    mockInterviewState.hrRehearsalSubTab = 'questions';
    mockInterviewState.tab = 'star';
    return renderUnifiedStarSplitHTML();
  }
  mockInterviewState.hrRehearsalSubTab = mockInterviewState.hrRehearsalSubTab || 'questions';

  const ui = runtimeCache.privateProfileData?.ui || {};
  mockInterviewState.hrTermFilter = mockInterviewState.hrTermFilter || 'all';
  mockInterviewState.hrTermIndex = mockInterviewState.hrTermIndex || 0;
  mockInterviewState.hrPitchText = mockInterviewState.hrPitchText || state.hrPitchText || '';
  mockInterviewState.hrOfferLvl = mockInterviewState.hrOfferLvl || ui.defaultOfferLvl || 'junior';
  mockInterviewState.hrOfferSalary = getHrOfferSalary();
  state.hrKnownTerms = state.hrKnownTerms || {};
  state.hrReadNotes = state.hrReadNotes || {};
  state.hrSolvedTasks = state.hrSolvedTasks || {};

  let innerHTML = '';
  if (mockInterviewState.hrSubTab === 'path') {
    innerHTML = renderHrPathTabHTML();
  } else if (mockInterviewState.hrSubTab === 'notes') {
    innerHTML = renderHrNotesTabHTML();
  } else if (mockInterviewState.hrSubTab === 'terms') {
    innerHTML = renderHrTermsTabHTML();
  } else if (mockInterviewState.hrSubTab === 'tasks') {
    innerHTML = renderHrTasksTabHTML();
  } else if (mockInterviewState.hrSubTab === 'rehearsal') {
    let rehearsalContent = '';
    if (mockInterviewState.hrRehearsalSubTab === 'questions') {
      rehearsalContent = renderHrQuestionsTabHTML();
    } else if (mockInterviewState.hrRehearsalSubTab === 'pitch') {
      rehearsalContent = renderHrPitchTabHTML();
    } else {
      rehearsalContent = renderHrOfferTabHTML();
    }

    innerHTML = `
      <div class="hr-rehearsal-wrapper">
        <div class="mock-subtabs-bar hrv-head-divider" role="tablist" aria-label="Разделы репетиции HR">
          <button type="button" role="tab" aria-selected="${mockInterviewState.hrRehearsalSubTab === 'questions' ? 'true' : 'false'}" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab === 'questions' ? 'active' : ''}" data-hr-rehearsal-subtab="questions">
            <span>Вопросы</span>
            <span class="mock-subtab-badge">${HR_GENERAL_QUESTIONS.length}</span>
          </button>
          <button type="button" role="tab" aria-selected="${mockInterviewState.hrRehearsalSubTab === 'pitch' ? 'true' : 'false'}" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab === 'pitch' ? 'active' : ''}" data-hr-rehearsal-subtab="pitch">
            <span>Питч 120с</span>
          </button>
          <button type="button" role="tab" aria-selected="${mockInterviewState.hrRehearsalSubTab === 'plan' ? 'true' : 'false'}" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab === 'plan' ? 'active' : ''}" data-hr-rehearsal-subtab="plan">
            <span>${escapeHtmlStr(ui.rehearsalPlanTabLabel || 'Оффер и вилка')}</span>
          </button>
        </div>
        ${rehearsalContent}
      </div>
    `;
  }

  /** @type {Record<string, string>} */
  const hrSubLabels = {
    notes: 'Конспекты',
    terms: 'Карточки',
    tasks: 'Задачи',
    rehearsal: 'Репетиция HR',
  };
  const hrSubNavHTML =
    mockInterviewState.hrSubTab !== 'path' && mockInterviewState.hrSubTab !== 'notes'
      ? `
    <div class="hrv-head-row">
      <button type="button" class="btn btn-ghost ti-touch-btn hrv-btn-outline" data-hr-subtab="path">← К этапам</button>
      <span class="hrv-kicker">${hrSubLabels[mockInterviewState.hrSubTab] || ''}</span>
    </div>
  `
      : '';

  return `
    <div class="hr-sprint-container">
      ${renderScreeningModeSwitcherHTML()}
      <div role="tabpanel" aria-labelledby="tab-mode-hr" tabindex="0">
        ${hrSubNavHTML}
        ${innerHTML}
      </div>
    </div>
  `;
}

/**
 * @param {import('../types.d.ts').HrScreeningStageObj} st
 * @param {boolean} isActive
 * @param {boolean} isDone
 * @param {Record<string, boolean>} readMap
 * @param {Record<string, boolean>} _knownMap
 * @param {Record<string, boolean>} solvedMap
 * @param {import('../types.d.ts').TechInterviewCardObj[]} stCards
 * @param {number} stNotesDone
 * @param {number} stCardsDone
 * @param {number} stTasksDone
 */
function buildHrPathStageRows(
  st,
  isActive,
  isDone,
  readMap,
  _knownMap,
  solvedMap,
  stCards,
  stNotesDone,
  stCardsDone,
  stTasksDone
) {
  /** @type {import('../types.d.ts').RouteChapterRow[]} */
  const rows = [];
  let firstActivePicked = false;
  /** @param {boolean} doneFlag */
  const pickActive = (doneFlag) => {
    if (isActive && !doneFlag && !firstActivePicked) {
      firstActivePicked = true;
      return true;
    }
    return false;
  };

  const firstUnreadNote = st.noteIds.find((/** @type {string} */ id) => !readMap[id]) || st.noteIds[0];
  const firstUnsolvedTask = st.taskIds.find((/** @type {string} */ id) => !solvedMap[id]) || st.taskIds[0];
  const shortTopic = String(st.shortTitle || '')
    .replace(/^\d+\.\s*/, '')
    .trim();
  const cardTopic = String(st.cardLabel || '')
    .replace(/\s*\(\d+\)\s*$/, '')
    .trim();
  const taskTopicRaw = String(st.practiceLabel || '')
    .replace(/^Задач[аи]:\s*/i, '')
    .trim();
  const taskTopic = taskTopicRaw ? taskTopicRaw.charAt(0).toUpperCase() + taskTopicRaw.slice(1) : '';
  const noteCount = st.noteIds.length;
  const noteWord = pluralizeRu(noteCount, 'конспект', 'конспекта', 'конспектов');

  if (firstUnreadNote) {
    const notesAllDone = stNotesDone === st.noteIds.length;
    const notesPct = notesAllDone
      ? 100
      : st.noteIds.length > 0
        ? Math.round((stNotesDone / st.noteIds.length) * 100)
        : 0;
    const hrNotesPool = getHrNotesOrderedList();
    let nextHrNotePicked = false;
    const noteSubitems =
      st.noteIds.length >= 2
        ? st.noteIds.map((/** @type {string} */ nid) => {
            const nObj = hrNotesPool.find((n) => n.id === nid);
            const nDone = !!readMap[nid];
            const isNextN = isActive && !nDone && !nextHrNotePicked;
            if (isNextN) nextHrNotePicked = true;
            return {
              title: String(nObj?.title || nid)
                .replace(/^\d+\.\s*/, '')
                .trim(),
              status: nDone ? 'прочитан' : '',
              state: nDone ? 'done' : isNextN ? 'next' : 'todo',
              isExam: false,
              attrs: `data-hr-path-open-note="${escapeHtmlStr(nid)}"`,
            };
          })
        : null;
    rows.push({
      title: noteCount === 1 ? 'Конспект этапа' : 'Конспекты этапа',
      subtitleHTML: escapeHtmlStr(
        notesAllDone
          ? `Прочитано · ${noteCount} ${noteWord}`
          : shortTopic
            ? `${noteCount} ${noteWord} · ${shortTopic}`
            : `${noteCount} ${noteWord} по этапу`
      ),
      chipText: notesPct > 0 ? `${notesPct}%` : '',
      isDone: notesAllDone,
      isActive: pickActive(notesAllDone),
      hasPartial: stNotesDone > 0 && !notesAllDone,
      attrs: `data-hr-path-open-note="${escapeHtmlStr(firstUnreadNote)}"`,
      subitems: noteSubitems,
    });
  }
  if (stCards.length > 0) {
    const cardsAllDone = stCardsDone === stCards.length;
    const cardsPct = cardsAllDone ? 100 : Math.round((stCardsDone / stCards.length) * 100);
    rows.push({
      title: 'Карточки этапа',
      subtitleHTML: escapeHtmlStr(cardsAllDone ? 'Все карточки пройдены' : cardTopic || 'Ключевые вопросы и блиц'),
      chipText: cardsPct > 0 ? `${cardsPct}%` : '',
      isDone: cardsAllDone,
      isActive: pickActive(cardsAllDone),
      hasPartial: stCardsDone > 0 && !cardsAllDone,
      attrs: `data-hr-path-open-cards="${escapeHtmlStr(getHrStageFilterKey(st))}"`,
    });
  }
  if (st.taskIds.length > 0) {
    const tasksAllDone = stTasksDone === st.taskIds.length;
    const tasksPct = tasksAllDone ? 100 : Math.round((stTasksDone / st.taskIds.length) * 100);
    const hrTasksPool = Array.isArray(HR_PRACTICE_TASKS) ? HR_PRACTICE_TASKS : [];
    let nextHrTaskPicked = false;
    const taskSubitems =
      st.taskIds.length >= 2
        ? st.taskIds.map((/** @type {string} */ tid) => {
            const tObj = hrTasksPool.find((t) => t.id === tid);
            const tDone = !!solvedMap[tid];
            const isNextT = isActive && !tDone && !nextHrTaskPicked;
            if (isNextT) nextHrTaskPicked = true;
            return {
              title: String(tObj?.title || tid)
                .replace(/^\d+\.\s*/, '')
                .trim(),
              status: tDone ? 'решена' : '',
              state: tDone ? 'done' : isNextT ? 'next' : 'todo',
              isExam: false,
              attrs: `data-hr-path-open-task="${escapeHtmlStr(tid)}"`,
            };
          })
        : null;
    rows.push({
      title: st.taskIds.length === 1 ? 'Задача этапа' : 'Задачи этапа',
      subtitleHTML: escapeHtmlStr(tasksAllDone ? 'Все задачи решены' : taskTopic || 'Задачи на закрепление'),
      chipText: tasksPct > 0 ? `${tasksPct}%` : '',
      isDone: tasksAllDone,
      isActive: pickActive(tasksAllDone),
      hasPartial: stTasksDone > 0 && !tasksAllDone,
      attrs: `data-hr-path-open-task="${escapeHtmlStr(firstUnsolvedTask)}"`,
      subitems: taskSubitems,
    });
  } else if (st.practiceTab) {
    const pracSub =
      st.practiceTab === 'pitch'
        ? 'Репетиция рассказа с таймером на 2 минуты'
        : st.practiceTab === 'offer'
          ? 'Ориентир по вилке, вопросы команде и условия оффера'
          : 'Перейти к тренировке';
    rows.push({
      title: st.practiceLabel || 'Практика',
      subtitleHTML: escapeHtmlStr(pracSub),
      chipText: '',
      isDone,
      isActive: pickActive(isDone),
      hasPartial: false,
      attrs: `data-hr-subtab="${escapeHtmlStr(st.practiceTab)}"`,
    });
  }
  return rows;
}

function renderHrPathTabHTML() {
  const { readMap, knownMap, solvedMap } = getHrOverallSprintStats();
  let activeStageIdx = -1;
  HR_SCREENING_PATH.forEach((st, idx) => {
    const stCards = getHrStageCards(st);
    const stTotal = st.noteIds.length + stCards.length + st.taskIds.length;
    const stDone =
      st.noteIds.filter((/** @type {string} */ id) => readMap[id]).length +
      stCards.filter((c) => knownMap[c.id] === true).length +
      st.taskIds.filter((/** @type {string} */ id) => solvedMap[id]).length;
    if (!(stTotal > 0 && stDone === stTotal) && activeStageIdx === -1) activeStageIdx = idx;
  });
  if (activeStageIdx === -1) activeStageIdx = Math.max(0, HR_SCREENING_PATH.length - 1);

  const chapters = HR_SCREENING_PATH.map((st, idx) => {
    const stNotesDone = st.noteIds.filter((/** @type {string} */ id) => readMap[id]).length;
    const stCards = getHrStageCards(st);
    const stCardsDone = stCards.filter((c) => knownMap[c.id] === true).length;
    const stTasksDone = st.taskIds.filter((/** @type {string} */ id) => solvedMap[id]).length;
    const stTotal = st.noteIds.length + stCards.length + st.taskIds.length;
    const stDone = stNotesDone + stCardsDone + stTasksDone;
    const isDone = stTotal > 0 && stDone === stTotal;
    const isActive = idx === activeStageIdx && !isDone;
    const rows = buildHrPathStageRows(
      st,
      isActive,
      isDone,
      readMap,
      knownMap,
      solvedMap,
      stCards,
      stNotesDone,
      stCardsDone,
      stTasksDone
    );
    const doneStepsCount = isDone ? rows.length : rows.filter((r) => r.isDone).length;
    return {
      stepNum: st.stepNum,
      duration: st.duration,
      title: st.title,
      subtitle: st.subtitle || '',
      pct: stTotal > 0 ? Math.round((stDone / stTotal) * 100) : 0,
      statText: `${doneStepsCount} из ${rows.length}`,
      isDone,
      isActive,
      goal: st.goal,
      rows,
    };
  });

  const hrTotalCards = Array.isArray(HR_KEYWORD_CARDS) ? HR_KEYWORD_CARDS.length : 0;
  const hrDoneCards = Array.isArray(HR_KEYWORD_CARDS)
    ? HR_KEYWORD_CARDS.filter((c) => knownMap[c.id] === true).length
    : 0;
  const hrTotalTasks = Array.isArray(HR_PRACTICE_TASKS) ? HR_PRACTICE_TASKS.length : 0;
  const hrDoneTasks = Array.isArray(HR_PRACTICE_TASKS) ? HR_PRACTICE_TASKS.filter((t) => !!solvedMap[t.id]).length : 0;
  const hrBentoPairHTML = buildBentoTrainersCapsHTML({
    cardsAttr: 'data-hr-path-open-cards="all"',
    cardsMeta: hrDoneCards > 0 ? `${hrDoneCards}/${hrTotalCards}` : `${hrTotalCards}`,
    tasksAttr: 'data-hr-open-all-tasks="1"',
    tasksMeta: hrDoneTasks > 0 ? `${hrDoneTasks}/${hrTotalTasks}` : `${hrTotalTasks}`,
    ariaLabel: 'Свободные тренажёры HR-скрининга',
  }).pairHTML;

  return buildMockProPathHTML({ topExtraHTML: hrBentoPairHTML, chapters });
}

/**
 * @param {number} hrReadCount
 * @param {number} totalNotes
 * @param {number} hrProgPct
 * @param {boolean} isLightHr
 */
function buildHrNoteHeaderHTML(hrReadCount, totalNotes, hrProgPct, isLightHr) {
  const hrBarBg = isLightHr
    ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)'
    : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';
  return `
    <header class="srs-unified-header-bar srs-hdr-bar-md">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">Конспект HR-скрининга</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <button type="button" class="srs-header-close-btn c-srs-close-btn" data-hr-subtab="path" title="Закрыть (К этапам HR-скрининга)" aria-label="Закрыть">✕</button>
      </div>
      ${buildThermoProgressTrackHTML(hrProgPct, hrBarBg, { echelon: true, title: `Прочитано конспектов: ${hrReadCount} из ${totalNotes} (${hrProgPct}%)` })}
    </header>`;
}

function renderHrNotesTabHTML() {
  const orderedNotes = getHrNotesOrderedList();
  mockInterviewState.hrNoteId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
  const curNote = orderedNotes.find((n) => n.id === mockInterviewState.hrNoteId) || orderedNotes[0];
  const curIdx = Math.max(
    0,
    orderedNotes.findIndex((n) => n.id === curNote.id)
  );
  const readMap = state.hrReadNotes || {};
  const isCurRead = !!readMap[curNote.id];

  const rawNoteSections = resolveTechTheoryBeads(curNote);
  const noteSections =
    Array.isArray(rawNoteSections) && rawNoteSections.length > 0
      ? rawNoteSections
      : [{ title: curNote.title, html: '' }];
  state.hrNoteSectionPos =
    state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object' ? state.hrNoteSectionPos : {};
  state.hrReadNoteSections =
    state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object' ? state.hrReadNoteSections : {};
  state.hrNoteChunkPos = state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};

  const savedSec = Number(state.hrNoteSectionPos[curNote.id]);
  const curSecIdx = Math.min(Math.max(0, Number.isFinite(savedSec) ? savedSec : 0), noteSections.length - 1);
  state.hrNoteSectionPos[curNote.id] = curSecIdx;

  const secMeta = getTechTheorySectionChunks(noteSections[curSecIdx], curNote.title);
  const sectionChunks = secMeta.chunks;
  const totalChunks = Math.max(1, sectionChunks.length);
  const savedChunk = Number(state.hrNoteChunkPos[curNote.id]);
  const curChunkIdx = Math.min(Math.max(0, Number.isFinite(savedChunk) ? savedChunk : 0), totalChunks - 1);
  state.hrNoteChunkPos[curNote.id] = curChunkIdx;

  const hasMoreChunks = curChunkIdx + 1 < totalChunks;
  const hasMoreSections = curSecIdx + 1 < noteSections.length;
  const curStage = HR_SCREENING_PATH.find((st) => Array.isArray(st.noteIds) && st.noteIds.includes(curNote.id)) || null;

  const readNoteSections = state.hrReadNoteSections || {};
  const beadsHTML = buildMockBeadsBarHTML(
    noteSections.map((secObj, secIdx) => ({
      isDone: isCurRead || Boolean(readNoteSections[`${curNote.id}:${secIdx}`]),
      title: `${secIdx + 1}. ${
        String(secObj?.title || curNote.title || 'Раздел ' + (secIdx + 1))
          .replace(/^К-\d+\s*[:·•-]\s*/i, '')
          .replace(/^\d+[.)\s\-·•]+\s*/, '')
          .replace(/`/g, '')
          .trim() || 'Раздел ' + (secIdx + 1)
      }`,
      attrs: `data-hr-note-section-idx="${secIdx}"`,
    })),
    curSecIdx,
    0
  );

  const finalMeta = getHrNoteFinalActionMeta(curNote, orderedNotes, curIdx);
  const dockCtaAttr = hasMoreChunks
    ? 'data-hr-note-chunk-more="1"'
    : hasMoreSections
      ? `data-hr-note-next-section="${curSecIdx + 1}"`
      : `${finalMeta.attrName}="${escapeHtmlStr(finalMeta.attrVal)}"`;
  const dockCtaLabel = hasMoreChunks ? 'Дальше' : hasMoreSections ? 'Следующий раздел' : finalMeta.label;
  const hrQuantaRowHTML = buildNoteParagraphBeadsRowHTML({
    id: 'hr-note-quanta-beads',
    items: noteSections,
    currentIdx: curSecIdx,
    jumpAttr: 'data-hr-note-next-section',
    isDoneAt: (/** @type {number} */ i) =>
      Boolean(isCurRead || readNoteSections[`${curNote.id}:${i}`] || i < curSecIdx),
  });

  const isLightHr = isLightThemeActive();
  const hrReadCount = orderedNotes.filter((n) => !!readMap[n.id]).length;
  const hrProgPct = orderedNotes.length > 0 ? Math.min(100, Math.round((hrReadCount / orderedNotes.length) * 100)) : 0;
  const pathBaseBannerHTML =
    !isCurRead && curSecIdx === 0 && isTechTheoryBaseReadOnPath(curNote).allRead
      ? `<div class="c-adapted-pill">✓ База пройдена на Пути · адаптировано под скрининг</div>`
      : '';
  const feedChunksHTML = sectionChunks
    .slice(0, curChunkIdx + 1)
    .map(
      (chHtml, ci) =>
        `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory u-overflow-visible" data-chunk-idx="${ci}">${chHtml || ''}</div>`
    )
    .join('');
  const hrNoteShieldSvg =
    '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';

  return `
    <div class="container srs-notes-container u-stage-wrap">
      ${buildHrNoteHeaderHTML(hrReadCount, orderedNotes.length, hrProgPct, isLightHr)}
      ${beadsHTML}
      <main class="srs-card-stage u-stage-shell">
        <div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar">
            <nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь конспекта">
              <button type="button" class="srs-breadcrumb-track hrv-label-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">${hrNoteShieldSvg}<span>${curStage ? `Этап ${curStage.stepNum}` : 'HR-скрининг'}</span></button>
              <span class="srs-breadcrumb-sep">/</span>
              <span class="srs-breadcrumb-topic hrv-soft-bold">${escapeHtmlStr(curNote.title)}</span>
            </nav>
            <div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0">
              <button type="button" class="btn btn-ghost srs-return-to-card-btn c-hr-done-toggle ${isCurRead ? 'is-read' : ''}" data-hr-toggle-note-done="${escapeHtmlStr(curNote.id)}">${isCurRead ? '✓ Изучено' : 'Отметить'}</button>
            </div>
          </div>
          ${pathBaseBannerHTML}
          <h2 class="srs-note-step-title u-my-bar">${formatRichInlineText(secMeta.title || curNote.title)}</h2>
          <div class="note-canvas-body hrv-prose-lead">
            ${curSecIdx === 0 && curNote.summary ? `<div class="hr-note-lead-card"><p class="hr-note-lead-text">${escapeHtmlStr(curNote.summary)}</p></div>` : ''}
            <div class="scroll-feed feed-container u-card-answer-flow" id="hr-note-feed">${feedChunksHTML}</div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
        <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto">
          ${hrQuantaRowHTML}
          <button type="button" id="hr-note-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${dockCtaAttr}><span>${escapeHtmlStr(dockCtaLabel)}</span></button>
        </div>
      </footer>
    </div>`;
}

/** @param {import('../types.d.ts').HrPracticeTaskObj} curTask */
function buildHrTaskPassExtraHTML(curTask) {
  const curStage = HR_SCREENING_PATH.find((st) => st.taskIds?.includes(curTask.id)) || null;
  let nextBtnHTML = '';
  if (curStage?.taskIds) {
    const tIdx = curStage.taskIds.indexOf(curTask.id);
    if (tIdx < curStage.taskIds.length - 1) {
      nextBtnHTML = `<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-task-select="${escapeHtmlStr(curStage.taskIds[tIdx + 1])}">Следующая задача (${tIdx + 2}/${curStage.taskIds.length})</button></div>`;
    } else {
      const lbl =
        curStage.practiceTab === 'offer'
          ? 'Задачи решены · К условиям оффера'
          : curStage.practiceTab === 'pitch'
            ? 'Задачи решены · К питчу'
            : 'Задачи этапа решены · На Путь';
      nextBtnHTML = `<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-subtab="${escapeHtmlStr(curStage.practiceTab || 'path')}">${escapeHtmlStr(lbl)}</button></div>`;
    }
  }
  return `
    <div class="hrv-divider-top">
      <div class="c-accent-eyebrow">Разбор эталонного решения</div>
      <pre class="hrv-code-box">${escapeHtmlStr(curTask.solution)}</pre>
      <div class="hrv-note-sm"><b>Сложность:</b> ${escapeHtmlStr(curTask.complexity || 'Время: O(N), Память: O(N)')}</div>
      ${nextBtnHTML}
    </div>`;
}

function renderHrTasksTabHTML() {
  mockInterviewState.hrTaskId = mockInterviewState.hrTaskId || 'hr-task-1';
  mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
  mockInterviewState.hrTaskRunStatus = mockInterviewState.hrTaskRunStatus || null;
  mockInterviewState.hrTaskRunOutput = mockInterviewState.hrTaskRunOutput || '';
  mockInterviewState.hrTaskHintLevel = mockInterviewState.hrTaskHintLevel || 0;

  const curTask = HR_PRACTICE_TASKS.find((t) => t.id === mockInterviewState.hrTaskId) || HR_PRACTICE_TASKS[0];
  const draftCode =
    mockInterviewState.hrTaskDrafts[curTask.id] !== undefined
      ? mockInterviewState.hrTaskDrafts[curTask.id]
      : curTask.initialCode;
  const solvedMap = state.hrSolvedTasks || {};

  const hrDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus: mockInterviewState.hrTaskRunStatus,
    runOutput: mockInterviewState.hrTaskRunOutput,
    drawerTab: mockInterviewState.hrDrawerTab || 'tests',
    drawerCollapsed: mockInterviewState.hrDrawerCollapsed,
    tabAttr: 'data-hr-drawer-tab',
    toggleAttr: 'data-hr-drawer-toggle="1"',
    dataAttr: 'data-hr-drawer="1"',
    passSubtitle: 'Задача решена по стандартам скрининга.',
    passExtraHTML: buildHrTaskPassExtraHTML(curTask),
  });

  const taskHints = curTask.hints?.length
    ? curTask.hints
    : [curTask.hint || 'Внимательно проверьте входные данные и ожидаемый результат.'];
  const hintLevel = Math.min(mockInterviewState.hrTaskHintLevel || 0, taskHints.length);
  const hintsHTML = buildSocraticHintsListHTML(taskHints, hintLevel, {
    mode: 'count',
    formatFn: (/** @type {string} */ hText) => formatTaskRichHTML(hText, { inline: true }),
  });

  const curTaskStage = !mockInterviewState.hrTasksAllMode
    ? HR_SCREENING_PATH.find((st) => Array.isArray(st.taskIds) && st.taskIds.includes(curTask.id))
    : null;
  const stageTasks =
    curTaskStage && Array.isArray(curTaskStage.taskIds) && curTaskStage.taskIds.length
      ? curTaskStage.taskIds
          .map((/** @type {string} */ tid) => HR_PRACTICE_TASKS.find((t) => t.id === tid))
          .filter(Boolean)
      : HR_PRACTICE_TASKS;
  const curTaskIdx = Math.max(
    0,
    stageTasks.findIndex((/** @type {import('../types.d.ts').HrPracticeTaskObj} */ t) => t.id === curTask.id)
  );
  const nextTask = curTaskIdx < stageTasks.length - 1 ? stageTasks[curTaskIdx + 1] : curTask;
  const isCurSolved = !!solvedMap[curTask.id];

  const taskBeadsHTML = buildMockBeadsBarHTML(
    stageTasks.map((/** @type {import('../types.d.ts').HrPracticeTaskObj} */ t, /** @type {number} */ idx) => ({
      isDone: !!solvedMap[t.id],
      title: `${idx + 1}. ${t.title}`,
      attrs: `data-hr-task-select="${escapeHtmlStr(t.id)}"`,
    })),
    curTaskIdx,
    0
  );
  const hrBreadcrumbsHTML = `
    <nav class="srs-note-breadcrumbs hrv-crumb-bar" aria-label="Путь задачи">
      <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">${curTaskStage ? `Этап ${curTaskStage.stepNum}` : 'HR-скрининг'}</button>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Задача ${curTaskIdx + 1} из ${stageTasks.length}</span>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">${escapeHtmlStr(curTask.topic)}</span>
    </nav>`;

  const hrLeftExtraHTML = `${
    curTask.vocalPlan
      ? `<details class="hrv-tray-box"><summary class="hrv-details-head"><span>Что проговорить вслух интервьюеру</span><span class="u-fs-72 u-muted">Раскрыть ▾</span></summary><div class="hrv-body-text">${formatTaskRichHTML(curTask.vocalPlan, { inline: true })}</div></details>`
      : ''
  }${
    hintLevel > 0
      ? `<div class="u-mt-8"><button type="button" class="btn btn-ghost hrv-pill-muted" data-hr-task-reset-hints="true">↺ Скрыть подсказки</button></div>`
      : ''
  }`;
  const hasNextHrTask = curTaskIdx < stageTasks.length - 1;

  return `
    <div class="hrv-container">
      ${taskBeadsHTML}
      ${buildCanonicalIdeSplitHTML({
        breadcrumbsHTML: hrBreadcrumbsHTML,
        isSolved: isCurSolved,
        title: curTask.title,
        socraticHints: taskHints,
        hintLevel,
        hintAttr: 'data-hr-task-next-hint="true"',
        descHTML: formatTaskRichHTML(curTask.desc),
        examplesHTML: buildCanonicalExamplesHTML(curTask, curTask.desc),
        leftExtraHTML: hrLeftExtraHTML,
        hintsHTML,
        editorId: 'hr-task-editor',
        codeDraft: draftCode,
        minHeight: 270,
        resetAttr: `data-hr-task-reset="${escapeHtmlStr(curTask.id)}"`,
        drawerHTML: hrDrawerHTML,
        isPassed: mockInterviewState.hrTaskRunStatus === 'pass' || isCurSolved,
        runAttr: `data-hr-task-run="${escapeHtmlStr(curTask.id)}"`,
        runStatus: mockInterviewState.hrTaskRunStatus,
        nextAttr: hasNextHrTask ? `data-hr-task-select="${escapeHtmlStr(nextTask.id)}"` : '',
        nextLabel: hasNextHrTask ? 'Следующая задача' : '',
      })}
    </div>`;
}

export {
  renderHrOfferTabHTML,
  renderHrPitchTabHTML,
  renderHrQuestionsTabHTML,
  renderHrTermsTabHTML,
} from './hr_interview_tabs.js';
