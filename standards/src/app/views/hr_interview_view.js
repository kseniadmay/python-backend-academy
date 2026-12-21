import {
  HR_GENERAL_QUESTIONS,
  HR_KEYWORD_CARDS,
  HR_PRACTICE_TASKS,
  HR_QUESTIONS_TO_COMPANY,
  HR_SCREENING_PATH,
  HR_UNCOMFORTABLE_QUESTIONS,
} from '../../data/hr_screening_data.js';
import { formatPomo } from '../core/audio.js';
import { escapeHtmlStr } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, state, techInterviewState } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  getHrNoteFinalActionMeta,
  getHrNotesOrderedList,
  getHrOfferSalary,
  getHrOfferSalaryPhrase,
  getHrOverallSprintStats,
  getHrPitchTemplate,
  getHrStageCards,
  getHrStageFilterKey,
  getHrTermPoolCards,
  isCardKnownViaPath,
  isTechTheoryBaseReadOnPath,
  loadTechInterviewState,
} from '../domain/tech_interview_srs.js';
import { pluralizeRu } from '../domain/tracks.js';
import {
  buildNoteParagraphBeadsRowHTML,
  buildThermoProgressTrackHTML,
  buildUnifiedMicroStepperHTML,
} from '../ui/beads_and_srs_ui.js';
import { getTechTheorySectionChunks, resolveTechTheoryBeads } from '../ui/chunking.js';
import { formatCardQuestionHTML, formatRichInlineText, formatTaskRichHTML } from '../ui/code_format.js';
import {
  buildCanonicalExamplesHTML,
  buildCanonicalIdeSplitHTML,
  buildSocraticHintsListHTML,
  buildZenTerminalDrawerHTML,
} from '../ui/zen_ide.js';
import {
  buildBentoTrainersCapsHTML,
  buildHrOfferTaxBreakdownHTML,
  buildInterviewCardsTopBarHTML,
  buildMockBeadsBarHTML,
  buildMockProPathHTML,
  renderScreeningModeSwitcherHTML,
  renderTechInterviewRoomHTML,
  renderUnifiedStarSplitHTML,
} from './tech_interview_view.js';

export function renderHrSprintRoomHTML() {
  const ti = techInterviewState ? techInterviewState : loadTechInterviewState();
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

  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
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
        <div class="mock-subtabs-bar" role="tablist" aria-label="Разделы репетиции HR" style="margin-bottom:16px;padding-bottom:10px;border-bottom:1px solid var(--line-soft);">
          <button type="button" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab === 'questions' ? 'active' : ''}" data-hr-rehearsal-subtab="questions">
            <span>Вопросы</span>
            <span class="mock-subtab-badge">${HR_GENERAL_QUESTIONS.length}</span>
          </button>
          <button type="button" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab === 'pitch' ? 'active' : ''}" data-hr-rehearsal-subtab="pitch">
            <span>Питч 120с</span>
          </button>
          <button type="button" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab === 'plan' ? 'active' : ''}" data-hr-rehearsal-subtab="plan">
            <span>${escapeHtmlStr(ui.rehearsalPlanTabLabel || 'Оффер и вилка')}</span>
          </button>
        </div>
        ${rehearsalContent}
      </div>
    `;
  }

  const hrSubLabels = {
    notes: 'Конспекты',
    terms: 'Карточки',
    tasks: 'Задачи',
    rehearsal: 'Репетиция HR',
  };
  const hrSubNavHTML =
    mockInterviewState.hrSubTab !== 'path' && mockInterviewState.hrSubTab !== 'notes'
      ? `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
      <button type="button" class="btn btn-ghost ti-touch-btn" data-hr-subtab="path" style="padding:6px 12px;border:1px solid var(--line);border-radius:10px;font-size:0.80rem;font-weight:600;">← К этапам</button>
      <span style="font-size:0.76rem;font-weight:700;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em;">${hrSubLabels[mockInterviewState.hrSubTab] || ''}</span>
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

function buildHrPathStageRows(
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
) {
  const rows = [];
  let firstActivePicked = false;
  const pickActive = (doneFlag) => {
    if (isActive && !doneFlag && !firstActivePicked) {
      firstActivePicked = true;
      return true;
    }
    return false;
  };

  const firstUnreadNote = st.noteIds.find((id) => !readMap[id]) || st.noteIds[0];
  const firstUnsolvedTask = st.taskIds.find((id) => !solvedMap[id]) || st.taskIds[0];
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
        ? st.noteIds.map((nid) => {
            const nObj = hrNotesPool.find((n) => n.id === nid) || {};
            const nDone = !!readMap[nid];
            const isNextN = isActive && !nDone && !nextHrNotePicked;
            if (isNextN) nextHrNotePicked = true;
            return {
              title: String(nObj.title || nid)
                .replace(/^\d+\.\s*/, '')
                .trim(),
              status: nDone ? 'прочитан' : '',
              state: nDone ? 'done' : isNextN ? 'next' : 'todo',
              isExam: false,
              attrs: `data-hr-path-open-note="${nid}"`,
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
      attrs: `data-hr-path-open-note="${firstUnreadNote}"`,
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
      attrs: `data-hr-path-open-cards="${getHrStageFilterKey(st)}"`,
    });
  }
  if (st.taskIds.length > 0) {
    const tasksAllDone = stTasksDone === st.taskIds.length;
    const tasksPct = tasksAllDone ? 100 : Math.round((stTasksDone / st.taskIds.length) * 100);
    const hrTasksPool = Array.isArray(HR_PRACTICE_TASKS) ? HR_PRACTICE_TASKS : [];
    let nextHrTaskPicked = false;
    const taskSubitems =
      st.taskIds.length >= 2
        ? st.taskIds.map((tid) => {
            const tObj = hrTasksPool.find((t) => t.id === tid);
            const tDone = !!solvedMap[tid];
            const isNextT = isActive && !tDone && !nextHrTaskPicked;
            if (isNextT) nextHrTaskPicked = true;
            return {
              title: String((tObj && tObj.title) || tid)
                .replace(/^\d+\.\s*/, '')
                .trim(),
              status: tDone ? 'решена' : '',
              state: tDone ? 'done' : isNextT ? 'next' : 'todo',
              isExam: false,
              attrs: `data-hr-path-open-task="${tid}"`,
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
      attrs: `data-hr-path-open-task="${firstUnsolvedTask}"`,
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
      attrs: `data-hr-subtab="${st.practiceTab}"`,
    });
  }
  return rows;
}

export function renderHrPathTabHTML() {
  const { readMap, knownMap, solvedMap } = getHrOverallSprintStats();
  let activeStageIdx = -1;
  HR_SCREENING_PATH.forEach((st, idx) => {
    const stCards = getHrStageCards(st);
    const stTotal = st.noteIds.length + stCards.length + st.taskIds.length;
    const stDone =
      st.noteIds.filter((id) => readMap[id]).length +
      stCards.filter((c) => knownMap[c.id] === true).length +
      st.taskIds.filter((id) => solvedMap[id]).length;
    if (!(stTotal > 0 && stDone === stTotal) && activeStageIdx === -1) activeStageIdx = idx;
  });
  if (activeStageIdx === -1) activeStageIdx = Math.max(0, HR_SCREENING_PATH.length - 1);

  const chapters = HR_SCREENING_PATH.map((st, idx) => {
    const stNotesDone = st.noteIds.filter((id) => readMap[id]).length;
    const stCards = getHrStageCards(st);
    const stCardsDone = stCards.filter((c) => knownMap[c.id] === true).length;
    const stTasksDone = st.taskIds.filter((id) => solvedMap[id]).length;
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

function buildHrNoteHeaderHTML(hrReadCount, totalNotes, hrProgPct, isLightHr) {
  const hrBarBg = isLightHr
    ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)'
    : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';
  return `
    <header class="srs-unified-header-bar u-plat-15">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">Конспект HR-скрининга</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <button type="button" class="srs-header-close-btn c-srs-close-btn" data-hr-subtab="path" title="Закрыть (К этапам HR-скрининга)" aria-label="Закрыть">✕</button>
      </div>
      ${buildThermoProgressTrackHTML(hrProgPct, hrBarBg, { echelon: true, title: `Прочитано конспектов: ${hrReadCount} из ${totalNotes} (${hrProgPct}%)` })}
    </header>`;
}

export function renderHrNotesTabHTML() {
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

  const beadsHTML = buildMockBeadsBarHTML(
    noteSections.map((secObj, secIdx) => ({
      isDone: isCurRead || Boolean(state.hrReadNoteSections[`${curNote.id}:${secIdx}`]),
      title: `${secIdx + 1}. ${
        String((secObj && secObj.title) || curNote.title || 'Раздел ' + (secIdx + 1))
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
    isDoneAt: (i) => Boolean(isCurRead || state.hrReadNoteSections[`${curNote.id}:${i}`] || i < curSecIdx),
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
              <button type="button" class="srs-breadcrumb-track" data-hr-subtab="path" title="К этапам HR-скрининга" style="display:inline-flex;align-items:center;gap:6px;color:var(--ink);font-weight:700;white-space:nowrap;">${hrNoteShieldSvg}<span>${curStage ? `Этап ${curStage.stepNum}` : 'HR-скрининг'}</span></button>
              <span class="srs-breadcrumb-sep">/</span>
              <span class="srs-breadcrumb-topic" style="color:var(--ink-soft);font-weight:600;">${escapeHtmlStr(curNote.title)}</span>
            </nav>
            <div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0">
              <button type="button" class="btn btn-ghost srs-return-to-card-btn c-hr-done-toggle ${isCurRead ? 'is-read' : ''}" data-hr-toggle-note-done="${curNote.id}">${isCurRead ? '✓ Изучено' : 'Отметить'}</button>
            </div>
          </div>
          ${pathBaseBannerHTML}
          <h2 class="srs-note-step-title u-my-bar">${formatRichInlineText(secMeta.title || curNote.title)}</h2>
          <div class="note-canvas-body" style="color:var(--ink);font-size:0.96rem;line-height:1.72;">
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

function buildHrTaskPassExtraHTML(curTask) {
  const curStage = HR_SCREENING_PATH.find((st) => st.taskIds && st.taskIds.includes(curTask.id)) || null;
  let nextBtnHTML = '';
  if (curStage && curStage.taskIds) {
    const tIdx = curStage.taskIds.indexOf(curTask.id);
    if (tIdx < curStage.taskIds.length - 1) {
      nextBtnHTML = `<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-task-select="${curStage.taskIds[tIdx + 1]}">Следующая задача (${tIdx + 2}/${curStage.taskIds.length})</button></div>`;
    } else {
      const lbl =
        curStage.practiceTab === 'offer'
          ? 'Задачи решены · К условиям оффера'
          : curStage.practiceTab === 'pitch'
            ? 'Задачи решены · К питчу'
            : 'Задачи этапа решены · На Путь';
      nextBtnHTML = `<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-subtab="${curStage.practiceTab || 'path'}">${lbl}</button></div>`;
    }
  }
  return `
    <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line-soft);">
      <div class="c-accent-eyebrow">Разбор эталонного решения</div>
      <pre style="margin:4px 0 6px 0;padding:8px 10px;background:var(--velvet-tray);border:1px solid var(--velvet-border);border-radius:8px;font-family:var(--font-m);font-size:0.78rem;color:var(--ink);white-space:pre-wrap;">${escapeHtmlStr(curTask.solution)}</pre>
      <div style="font-size:0.76rem;color:var(--ink-soft);line-height:1.45;"><b>Сложность:</b> ${escapeHtmlStr(curTask.complexity || 'Время: O(N), Память: O(N)')}</div>
      ${nextBtnHTML}
    </div>`;
}

export function renderHrTasksTabHTML() {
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

  const taskHints =
    curTask.hints && curTask.hints.length
      ? curTask.hints
      : [curTask.hint || 'Внимательно проверьте входные данные и ожидаемый результат.'];
  const hintLevel = Math.min(mockInterviewState.hrTaskHintLevel || 0, taskHints.length);
  const hintsHTML = buildSocraticHintsListHTML(taskHints, hintLevel, {
    mode: 'count',
    formatFn: (hText) => formatTaskRichHTML(hText, { inline: true }),
  });

  const curTaskStage = !mockInterviewState.hrTasksAllMode
    ? HR_SCREENING_PATH.find((st) => Array.isArray(st.taskIds) && st.taskIds.includes(curTask.id))
    : null;
  const stageTasks =
    curTaskStage && Array.isArray(curTaskStage.taskIds) && curTaskStage.taskIds.length
      ? curTaskStage.taskIds.map((tid) => HR_PRACTICE_TASKS.find((t) => t.id === tid)).filter(Boolean)
      : HR_PRACTICE_TASKS;
  const curTaskIdx = Math.max(
    0,
    stageTasks.findIndex((t) => t.id === curTask.id)
  );
  const nextTask = curTaskIdx < stageTasks.length - 1 ? stageTasks[curTaskIdx + 1] : curTask;
  const isCurSolved = !!solvedMap[curTask.id];

  const taskBeadsHTML = buildMockBeadsBarHTML(
    stageTasks.map((t, idx) => ({
      isDone: !!solvedMap[t.id],
      title: `${idx + 1}. ${t.title}`,
      attrs: `data-hr-task-select="${t.id}"`,
    })),
    curTaskIdx,
    0
  );
  const hrBreadcrumbsHTML = `
    <nav class="srs-note-breadcrumbs" aria-label="Путь задачи" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;font-size:0.78rem;line-height:1.4;margin:0 0 10px 0;padding:0;">
      <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">${curTaskStage ? `Этап ${curTaskStage.stepNum}` : 'HR-скрининг'}</button>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Задача ${curTaskIdx + 1} из ${stageTasks.length}</span>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">${escapeHtmlStr(curTask.topic)}</span>
    </nav>`;

  const hrLeftExtraHTML = `${
    curTask.vocalPlan
      ? `<details style="border:1px solid var(--velvet-border);border-radius:10px;padding:9px 12px;margin-top:12px;background:var(--velvet-tray);"><summary style="cursor:pointer;font-size:0.80rem;font-weight:600;color:var(--ink-soft);list-style:none;display:flex;justify-content:space-between;align-items:center;"><span>Что проговорить вслух интервьюеру</span><span class="u-fs-72 u-muted">Раскрыть ▾</span></summary><div style="font-size:0.84rem;color:var(--ink);margin-top:8px;line-height:1.5;">${formatTaskRichHTML(curTask.vocalPlan, { inline: true })}</div></details>`
      : ''
  }${
    hintLevel > 0
      ? `<div class="u-mt-8"><button type="button" class="btn btn-ghost" data-hr-task-reset-hints="true" style="padding:5px 11px;font-size:0.76rem;border:1px solid var(--line);color:var(--ink-muted);border-radius:8px;">↺ Скрыть подсказки</button></div>`
      : ''
  }`;
  const hasNextHrTask = curTaskIdx < stageTasks.length - 1;

  return `
    <div style="width:100%;max-width:1180px;margin:0 auto;box-sizing:border-box;">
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
        resetAttr: `data-hr-task-reset="${curTask.id}"`,
        drawerHTML: hrDrawerHTML,
        isPassed: mockInterviewState.hrTaskRunStatus === 'pass' || isCurSolved,
        runAttr: `data-hr-task-run="${curTask.id}"`,
        runStatus: mockInterviewState.hrTaskRunStatus,
        nextAttr: hasNextHrTask ? `data-hr-task-select="${nextTask.id}"` : '',
        nextLabel: hasNextHrTask ? 'Следующая задача' : '',
      })}
    </div>`;
}

export function renderHrQuestionsTabHTML() {
  mockInterviewState.hrQIndex = mockInterviewState.hrQIndex || 0;
  mockInterviewState.hrQShowIdeal = !!mockInterviewState.hrQShowIdeal;
  state.hrQDrafts = state.hrQDrafts || {};
  const qList = HR_GENERAL_QUESTIONS;
  let curIdx = mockInterviewState.hrQIndex || 0;
  if (curIdx >= qList.length) curIdx = 0;
  mockInterviewState.hrQIndex = curIdx;
  const curQ = qList[curIdx] || qList[0];
  const myDraft = state.hrQDrafts[curQ.id] || '';
  const stepperHTML = buildUnifiedMicroStepperHTML(curIdx, qList.length, 'Вопрос', 'data-hr-q-select');

  const beadsHTML = buildMockBeadsBarHTML(
    qList.map((q, idx) => ({
      isDone: (state.hrQDrafts[q.id] || '').trim().length > 0,
      title: `${idx + 1}. ${q.title}`,
      attrs: `data-hr-q-select="${idx}"`,
    })),
    curIdx,
    0
  );

  return `
    <div class="container srs-notes-container u-stage-wrap">
      ${beadsHTML}
      <main class="srs-card-stage u-stage-shell">
        <div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar">
            <nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь вопросов HR">
              <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">HR-скрининг</button>
              <span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Вопрос ${curIdx + 1} из ${qList.length}</span>
              <span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">⏱ ${escapeHtmlStr(curQ.timing || '')}</span>
            </nav>
          </div>
          <h2 class="srs-note-step-title u-my-bar">${escapeHtmlStr(curQ.title)}</h2>
          <div class="note-canvas-body">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px;">
              <div class="hr-criteria-box">
                <b style="color:var(--emerald);display:block;margin-bottom:4px;">Что ищет рекрутер</b>
                ${escapeHtmlStr(curQ.whatHrWants)}
              </div>
              <div class="hr-redflag-box">
                <b style="color:#fda4af;display:block;margin-bottom:4px;">Красные флаги</b>
                ${escapeHtmlStr(curQ.redFlags)}
              </div>
            </div>
            <div class="u-mb-12">
              <label style="font-size:0.80rem;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:6px;">Ваш ответ своими словами (автосохранение):</label>
              <textarea id="hr-q-editor" class="code-editor" data-q-id="${curQ.id}" style="width:100%;box-sizing:border-box;min-height:92px;font-family:var(--font-b);font-size:0.9rem;line-height:1.6;padding:12px;border-radius:14px;"
                placeholder="Напишите ключевые тезисы вашего ответа на этот вопрос...">${escapeHtmlStr(myDraft)}</textarea>
            </div>
            <div class="u-mb-12">
              <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--lg" data-hr-q-toggle-ideal="true">
                ${mockInterviewState.hrQShowIdeal ? 'Скрыть эталонный ответ' : 'Показать эталонный ответ'}
              </button>
            </div>
            ${
              mockInterviewState.hrQShowIdeal
                ? `
              <div class="hr-ideal-answer-box">
                <b style="color:var(--emerald);display:block;margin-bottom:6px;font-size:0.82rem;text-transform:uppercase;letter-spacing:0.04em;">✓ Эталонный ответ:</b>
                ${escapeHtmlStr(curQ.ideal)}
              </div>
            `
                : ''
            }
          </div>
          <div class="hr-note-action-dock">
            <div class="hr-dock-left">
              <button type="button" class="btn btn-ghost hr-dock-back-btn" data-hr-q-prev="true" ${curIdx === 0 ? 'disabled' : ''}>← Назад</button>
            </div>
            <div class="hr-dock-center">${stepperHTML}</div>
            <div class="hr-dock-right">
              <button type="button" class="btn btn-primary dominant-btn hr-dock-dominant-btn" data-hr-q-next="true" ${curIdx === qList.length - 1 ? 'disabled' : ''}>Следующий ➔</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;
}

export function renderHrPitchTabHTML() {
  const ringCircum = 2 * Math.PI * 46;
  const totalSec = 120;
  const secLeft = mockInterviewState.pitchSecondsLeft !== undefined ? mockInterviewState.pitchSecondsLeft : totalSec;
  const ringOffset = (ringCircum * (1 - secLeft / totalSec)).toFixed(1);
  const isWarn = secLeft <= 40;
  const isDang = secLeft <= 15;
  const ringColor = isDang ? 'var(--danger)' : isWarn ? '#f59e0b' : 'var(--emerald)';

  const currentPhase = secLeft > 100 ? 1 : secLeft > 60 ? 2 : secLeft > 30 ? 3 : 4;

  const userText = mockInterviewState.hrPitchText || '';
  const wordCount = userText.trim().length ? userText.trim().split(/\s+/).length : 0;
  const estSeconds = Math.round((wordCount / 120) * 60);

  const getStepClass = (stepNum) => {
    if (stepNum < currentPhase) return 'teleprompter-step done';
    if (stepNum === currentPhase) return 'teleprompter-step current';
    return 'teleprompter-step';
  };

  return `
    <div class="mock-flat-split" style="grid-template-columns:280px minmax(0,1fr);">
      <aside class="mock-split-rail mock-split-rail--keep-mobile" style="gap:10px;padding-right:16px;">
        <div class="u-row-between u-gap-8">
          <div>
            <div style="font-size:0.96rem;font-weight:800;color:var(--ink);">⏱ Elevator Pitch</div>
            <div class="u-fs-74 u-muted">Норматив: 90–120с</div>
          </div>
          <div class="u-inline-center-6">
            <button type="button" class="btn btn-primary dominant-btn" data-star-pitch-toggle style="padding:6px 12px;font-size:0.78rem;font-weight:700;border-radius:10px;">
              ${mockInterviewState.pitchRunning ? '⏸ Пауза' : '▶ Старт'}
            </button>
            <button type="button" class="btn btn-ghost" data-star-pitch-reset title="Сбросить таймер" style="padding:6px 9px;font-size:0.78rem;border:1px solid var(--line);border-radius:10px;">↺</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:center;padding:6px 0;">
          <div style="position:relative;width:104px;height:104px;display:flex;align-items:center;justify-content:center;">
            <svg width="104" height="104" viewBox="0 0 110 110" style="transform:rotate(-90deg);">
              <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6" />
              <circle id="star-pitch-ring" cx="55" cy="55" r="46" fill="none" stroke="${ringColor}" stroke-width="6"
                stroke-dasharray="${ringCircum}" stroke-dashoffset="${ringOffset}" stroke-linecap="round"
                style="transition:stroke-dashoffset 0.8s ease, stroke 0.3s ease;" />
            </svg>
            <div id="star-pitch-display" class="c-timer-display c-timer-display--pitch${ringColor === 'var(--danger)' ? ' c-timer-display--danger' : ringColor === '#f59e0b' ? ' c-timer-display--warn' : ''}">
              ${formatPomo(secLeft)}
            </div>
          </div>
        </div>

        <div class="mock-glass-box" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;">
          <span style="font-size:0.75rem;color:var(--ink-muted);">Форма речи:</span>
          <div class="u-flex u-gap-5">
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-hr-pitch-persona="fem">👩 Она</button>
            <button type="button" class="btn btn-ghost" data-hr-pitch-persona="masc" style="padding:3px 9px;font-size:0.74rem;border-radius:8px;border:1px solid var(--line);color:var(--ink-muted);">👨 Он</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.72rem;font-weight:800;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em;">Суфлёр 4 фаз</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--xs" data-hr-filter-pitch="true">🗂️ Карточки ➔</button>
          </div>
          <div class="${getStepClass(1)}"><span class="step-time">00–20с</span> <b>Кто вы:</b> Python/FastAPI бэкенд</div>
          <div class="${getStepClass(2)}"><span class="step-time">20–60с</span> <b>Проект:</b> REST API, БД, JWT</div>
          <div class="${getStepClass(3)}"><span class="step-time">60–90с</span> <b>Факты:</b> Redis, Docker, pytest</div>
          <div class="${getStepClass(4)}"><span class="step-time">90–120с</span> <b>Финал:</b> интерес к задачам</div>
        </div>
      </aside>

      <div class="mock-split-main" style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <h3 style="margin:0;font-size:1.15rem;font-weight:800;color:var(--ink);">📝 Черновик самопрезентации</h3>
            <div class="u-fs-76 u-muted">Автосохранение при наборе текста</div>
          </div>
          <div id="hr-pitch-stats" style="font-size:0.80rem;color:var(--ink-muted);">
            <span>Слов: <b class="u-ink">${wordCount}</b></span> · <span>~<b class="u-ink">${estSeconds}</b> сек</span>
          </div>
        </div>

        <textarea id="hr-pitch-editor" class="code-editor" style="min-height:200px;resize:vertical;font-family:var(--font-b);font-size:0.9rem;line-height:1.62;padding:13px;border-radius:14px;"
          placeholder="Напишите ваш рассказ: Кто вы ➔ Стек и проект ➔ Факты ➔ Почему эта вакансия...">${escapeHtmlStr(userText)}</textarea>

        <div class="mock-glass-box mock-glass-box--emerald">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.78rem;font-weight:800;color:var(--emerald);text-transform:uppercase;letter-spacing:0.04em;">⭐ Эталонный питч</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-paste-pitch-template="true">Скопировать в блокнот 📋</button>
          </div>
          <div style="font-size:0.84rem;line-height:1.58;color:var(--ink);">
            ${escapeHtmlStr(getHrPitchTemplate(false)).replace(/\n\n/g, '<br><br>')}
          </div>
        </div>

        <div class="mock-glass-box" style="font-size:0.80rem;">
          <b style="color:var(--ink);display:block;margin-bottom:4px;">💡 Чек-лист перед звонком:</b>
          <div>✓ Стек: Python 3.11+, FastAPI, PostgreSQL, SQLAlchemy, Docker, pytest, Git.</div>
          <div>✓ Реальный сервис и ваша личная роль в нём без пустых клише.</div>
        </div>
      </div>
    </div>
  `;
}

function buildHrTermsControlsBarHTML(allCards, weakCards, filter, knownCount, pct) {
  const activeCats = filter && filter !== 'all' && filter !== 'weak' ? filter.split(',') : [];
  const categories = [
    { key: 'all', label: `Все (${allCards.length})` },
    { key: 'pitch', label: `🎙️ 1. Питч (${allCards.filter((c) => c.cat === 'pitch').length})` },
    { key: 'fastapi', label: `⚡ 2. FastAPI (${allCards.filter((c) => c.cat === 'fastapi').length})` },
    { key: 'py', label: `🐍 3. Core (${allCards.filter((c) => c.cat === 'py').length})` },
    { key: 'db', label: `🗄️ 4. SQL (${allCards.filter((c) => c.cat === 'db').length})` },
    { key: 'general', label: `💬 5. Общие (${allCards.filter((c) => c.cat === 'general').length})` },
    { key: 'web', label: `🌐 Сети (${allCards.filter((c) => c.cat === 'web').length})` },
    { key: 'infra', label: `🚀 Инфра (${allCards.filter((c) => c.cat === 'infra').length})` },
    { key: 'test', label: `🧪 Тесты (${allCards.filter((c) => c.cat === 'test').length})` },
    { key: 'puzzles', label: `🧩 Загадки (${allCards.filter((c) => c.cat === 'puzzles').length})` },
    { key: 'weak', label: `⚠️ Риск (${weakCards.length})` },
  ];
  const catChipsHTML = categories
    .map((cat) => {
      const isWeak = cat.key === 'weak';
      const isAct = filter === cat.key || (activeCats.length > 0 && activeCats.includes(cat.key));
      const weakMod = isWeak
        ? weakCards.length > 0
          ? ' c-hr-filter-pill--weak c-hr-filter-pill--weak-has'
          : ' c-hr-filter-pill--weak'
        : '';
      return `<button type="button" class="btn btn-ghost c-hr-filter-pill${weakMod} ${isAct ? 'active' : ''}" data-hr-filter="${cat.key}">${cat.label}</button>`;
    })
    .join('');

  return buildInterviewCardsTopBarHTML({
    catChipsHTML,
    hidePath: !!mockInterviewState.hrHidePathKnown,
    hidePathAttr: 'data-hr-toggle-hide-path',
    shuffleAttr: 'data-hr-shuffle-cards',
    knownCount,
    totalCount: allCards.length,
    pct,
  });
}

function renderHrTermsFinishedHTML(topControlsBar, currentStage) {
  const nextStage = currentStage ? HR_SCREENING_PATH.find((st) => st.stepNum === currentStage.stepNum + 1) : null;
  const isLight = isLightThemeActive();
  let primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="path">Вернуться на Путь скрининга ➔</button>`;
  if (currentStage && currentStage.taskIds && currentStage.taskIds.length > 0) {
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-path-open-task="${currentStage.taskIds[0]}">Перейти к задачам этапа в Zen IDE (${currentStage.taskIds.length}) ➔</button>`;
  } else if (currentStage && currentStage.practiceTab === 'pitch') {
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="pitch">Перейти к тренажёру питча (120с) ➔</button>`;
  } else if (currentStage && currentStage.practiceTab === 'offer') {
    const lbl =
      ((runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {}).termsOfferCtaLabel ||
      'Перейти к условиям оффера ➔';
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="offer">${escapeHtmlStr(lbl)}</button>`;
  } else if (nextStage) {
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-filter="${getHrStageFilterKey(nextStage)}">Перейти к карточкам следующего этапа ➔</button>`;
  }
  return `
    <div class="hr-terms-wrapper">${topControlsBar}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty-lg">
        <div class="c-zen-spark c-zen-spark--sm">✨</div>
        <div class="c-zen-pill-tag">
          ${currentStage ? `Этап «${escapeHtmlStr(currentStage.shortTitle)}» закреплён` : 'Спринт завершён · Память в тонусе'}
        </div>
        <h2 class="u-zen-title-lg">${currentStage ? 'Карточки этапа успешно отработаны' : 'Карточки закреплены в долговременной памяти'}</h2>
        <p class="u-zen-sub-muted-tall">Ключевые формулировки проработаны.</p>
        <div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;max-width:460px;margin:0 auto;">
          ${primaryCta}
          <button type="button" class="btn btn-ghost" data-hr-restart-cards="true" style="padding:9px 18px;border:1px solid var(--line);border-radius:12px;font-size:0.84rem;font-weight:600;">Повторить карточки ещё раз ↺</button>
        </div>
      </div>
    </div>`;
}

function buildHrTermsBeadsHTML(filteredCards, curIdx, knownMap) {
  const totalInFilter = filteredCards.length;
  const SPRINT_SIZE = 15;
  let startIdx = 0;
  let endIdx = totalInFilter;
  if (totalInFilter > SPRINT_SIZE) {
    startIdx = Math.max(0, Math.min(totalInFilter - SPRINT_SIZE, curIdx - Math.floor(SPRINT_SIZE / 2)));
    endIdx = Math.min(totalInFilter, startIdx + SPRINT_SIZE);
  }
  const jewelsHTML = [];
  for (let i = startIdx; i < endIdx; i++) {
    const cItem = filteredCards[i];
    const cls = `dot-jewel ${knownMap[cItem.id] === true ? 'done bead-done rating-easy' : 'future bead-future'}${i === curIdx ? ' active bead-active-leading' : ''}`;
    const cleanTitleQ = String(cItem.q || '')
      .replace(/```(?:python)?/g, '')
      .replace(/`/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    jewelsHTML.push(
      `<span class="${cls}" data-hr-goto-card="${i}" role="button" tabindex="0" title="Карточка ${i + 1} из ${totalInFilter}: ${escapeHtmlStr(cleanTitleQ.slice(0, 45))}..."></span>`
    );
  }
  return `<div class="srs-deck-beads-bar srs-beads-pure-floating u-stage-dots-mb"><div class="srs-beads-necklace fc-beads-necklace u-stage-dots">${jewelsHTML.join('')}</div></div>`;
}

export function renderHrTermsTabHTML() {
  const filter = mockInterviewState.hrTermFilter || 'all';
  const allCards = HR_KEYWORD_CARDS;
  const knownMap = state.hrKnownTerms || {};
  const ratingsMap = state.hrTermRatings || {};
  const weakCards = allCards.filter((c) => knownMap[c.id] === false || (ratingsMap[c.id] && ratingsMap[c.id] <= 2));
  const filteredCards = getHrTermPoolCards(false);
  const knownCount = allCards.filter((c) => knownMap[c.id] === true).length;
  const pct = allCards.length > 0 ? Math.round((knownCount / allCards.length) * 100) : 0;
  const currentStage =
    HR_SCREENING_PATH.find((st) => getHrStageFilterKey(st) === filter || st.cardCat === filter) || null;
  const topControlsBar = buildHrTermsControlsBarHTML(allCards, weakCards, filter, knownCount, pct);

  if (filter === 'weak' && weakCards.length === 0) {
    return `<div class="hr-terms-wrapper">${topControlsBar}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">✨</div><h3 style="margin:0 0 8px 0;font-size:1.28rem;font-weight:800;color:var(--emerald);">В «Зоне риска» пусто!</h3><p class="u-zen-sub-soft">Все разобранные карточки закреплены в памяти. Нажмите «Все», чтобы повторить колоду целиком.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-filter="all">Показать все карточки (${allCards.length})</button></div></div>`;
  }
  if (filteredCards.length === 0) {
    return `<div class="hr-terms-wrapper">${topControlsBar}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">🧭</div><h3 style="margin:0 0 8px 0;font-size:1.24rem;font-weight:800;color:var(--ink);">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы прогнать устные формулировки даже по знакомым темам.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-toggle-hide-path="true">Показать все карточки</button></div></div>`;
  }
  if (mockInterviewState.hrTermFinished) return renderHrTermsFinishedHTML(topControlsBar, currentStage);

  let curIdx = mockInterviewState.hrTermIndex || 0;
  if (curIdx >= filteredCards.length) curIdx = 0;
  mockInterviewState.hrTermIndex = curIdx;
  const card = filteredCards[curIdx] || allCards[0];
  const isFlipped = !!mockInterviewState.hrTermFlipped;
  mockInterviewState.hrShowTheses = mockInterviewState.hrShowTheses || {};
  const showTheses = !!mockInterviewState.hrShowTheses[card.id];
  const isLight = isLightThemeActive();

  const cardStatusBadge = knownMap[card.id]
    ? `<span class="srs-card-status-badge c-card-badge c-card-badge--ok">✓ Закреплено</span>`
    : knownMap[card.id] === false
      ? `<span class="srs-card-status-badge c-card-badge c-card-badge--risk">⚠️ Зона риска</span>`
      : '';
  const pathKnownBadge = isCardKnownViaPath(card)
    ? `<span class="srs-card-status-badge srs-badge-path-known c-card-badge c-card-badge--known">🧭 Знакомо по Пути</span>`
    : '';

  const formattedQ = formatCardQuestionHTML(card.q);
  const thesesHTML = showTheses
    ? `<div class="hr-theses-card" style="margin-top:4px;padding:12px 15px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);text-align:left;animation:fadeIn 0.24s cubic-bezier(0.16,1,0.3,1);"><div style="font-size:0.72rem;font-weight:800;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">4 опорных тезиса для ответа:</div><div style="display:flex;flex-direction:column;gap:5px;">${(card.keywords || []).map((kw) => `<div class="hr-theses-item" style="font-size:0.85rem;line-height:1.48;color:var(--ink-soft);display:flex;align-items:flex-start;gap:8px;"><span class="hr-theses-bullet u-emerald u-fw-700">•</span><span>${formatRichInlineText(kw)}</span></div>`).join('')}</div></div>`
    : '';

  return `
    <div class="hr-terms-wrapper">${topControlsBar}${buildHrTermsBeadsHTML(filteredCards, curIdx, knownMap)}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-3d">
          <div class="fc-card demo-card ${isFlipped ? 'is-flipped fc-card--flipped' : ''} u-w100-700" id="hr-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-hr-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-status-badge" style="display:inline-flex;align-items:center;padding:0 10px;height:24px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);font-size:0.72rem;font-weight:700;color:var(--ink-soft);white-space:nowrap;">${escapeHtmlStr(card.catLabel)}</span>
                  ${cardStatusBadge}${pathKnownBadge}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <div class="fc-actions-dock">
                    <button type="button" class="fc-top-rescue-btn hr-top-theses-btn ${showTheses ? 'is-active' : ''}" data-toggle-theses="${card.id}" title="💡 4 тезиса (H)" aria-pressed="${showTheses ? 'true' : 'false'}">
                      <span class="rescue-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">4 тезиса</span>
                    </button>
                  </div>
                  <span class="fc-card-counter-badge">${curIdx + 1} / ${filteredCards.length}</span>
                </div>
              </div>
              <div class="fc-card-body fc-q u-card-prompt-top">${formattedQ}</div>
              ${thesesHTML}
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-otvet-chip c-otvet-chip">✓ Ответ</span>
                  ${cardStatusBadge}${pathKnownBadge}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <span class="fc-card-counter-badge">${curIdx + 1} / ${filteredCards.length}</span>
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-hr-flip="true">← К вопросу <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body u-card-pad-y">
                <div class="fc-q-sub c-fc-q-sub">${formattedQ}</div>
                <div class="fc-divider c-fc-divider"></div>
                <div class="fc-a-mastery u-prompt-body">${formatRichInlineText(card.ideal)}</div>
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="btn-show-answer" data-hr-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="srs-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-hr-rate="1" data-card-id="${card.id}"><span class="srs-btn-title">Плохо</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-hr-rate="3" data-card-id="${card.id}"><span class="srs-btn-title">Хорошо</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;">
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-prev="true" ${curIdx === 0 ? 'disabled' : ''}>← Предыдущая</button>
          <div class="hide-on-mobile u-fs-76 u-muted">Горячие клавиши: <b>Пробел</b> — оборот · <b>1–2</b> — оценка · <b>H</b> — тезисы</div>
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-next="true" ${curIdx === filteredCards.length - 1 ? 'disabled' : ''}>Следующая →</button>
        </div>
      </div>
    </div>`;
}

export function renderHrOfferTabHTML() {
  const ui = (runtimeCache.privateProfileData && runtimeCache.privateProfileData.ui) || {};
  const lvl = mockInterviewState.hrOfferLvl || ui.defaultOfferLvl || 'junior';
  const salary = getHrOfferSalary();
  const lvlLabels = ui.offerLevelLabels && typeof ui.offerLevelLabels === 'object' ? ui.offerLevelLabels : {};

  const phraseText = getHrOfferSalaryPhrase(salary);
  const offerTitle = ui.offerSectionTitle || 'Формат оформления и условия оффера';
  const offerDesc =
    ui.offerSectionDesc ||
    'На старте важно уточнить формат договора (штат по ТК РФ или B2B-контракт) и соотнести суммы «на руки» (net) и «до налогов» (gross).';
  const offerSafeAnswer =
    ui.offerSafeAnswer ||
    '«Подходит как оформление в штат, так и B2B-формат. Подскажите, какой вариант принят в вашей команде?»';

  const uncomfortableHTML = HR_UNCOMFORTABLE_QUESTIONS.map(
    (uq) => `
    <div class="mock-glass-box u-mb-10">
      <h4 style="margin:0 0 6px 0;font-size:0.95rem;font-weight:700;color:#fbbf24;">${escapeHtmlStr(uq.q)}</h4>
      <div style="font-size:0.80rem;color:#fda4af;margin-bottom:5px;"><b>Ловушка:</b> ${escapeHtmlStr(uq.trap)}</div>
      <div style="font-size:0.80rem;color:var(--emerald);margin-bottom:8px;"><b>Формула:</b> ${escapeHtmlStr(uq.formula)}</div>
      <div class="mock-glass-box mock-glass-box--emerald u-input-box">
        ${escapeHtmlStr(uq.answer)}
      </div>
    </div>
  `
  ).join('');

  const companyQuestionsHTML = HR_QUESTIONS_TO_COMPANY.map(
    (qc) => `
    <div class="mock-glass-box" style="margin-bottom:8px;padding:11px 14px;">
      <div style="font-family:var(--font-m);font-size:0.72rem;font-weight:800;color:var(--emerald);text-transform:uppercase;margin-bottom:3px;letter-spacing:0.04em;">${escapeHtmlStr(qc.title)}</div>
      <div style="font-size:0.88rem;font-weight:700;color:var(--ink);margin-bottom:4px;">${escapeHtmlStr(qc.q)}</div>
      <div style="font-size:0.80rem;color:var(--ink-muted);line-height:1.45;"><i>Зачем задавать:</i> ${escapeHtmlStr(qc.why)}</div>
    </div>
  `
  ).join('');

  return `
    <div class="mock-flat-split" style="grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:22px;">
      <div class="mock-split-pane-sep" style="display:flex;flex-direction:column;gap:16px;">
        <div class="mock-glass-box mock-glass-box--amber">
          <div class="u-row u-gap-8 u-mb-8">
            <span style="font-size:1.1rem;">📑</span>
            <h3 style="margin:0;font-size:1.02rem;font-weight:800;color:#fbbf24;">${escapeHtmlStr(offerTitle)}</h3>
          </div>
          <div style="font-size:0.84rem;line-height:1.55;color:var(--ink-soft);margin-bottom:10px;">
            ${escapeHtmlStr(offerDesc)}
          </div>
          <div class="mock-glass-box mock-glass-box--emerald u-input-box">
            <b class="u-emerald">Спокойный ответ на скрининге:</b><br>
            <i>${escapeHtmlStr(offerSafeAnswer)}</i>
          </div>
        </div>

        <div>
          <h3 style="margin:0 0 10px 0;font-size:1.10rem;font-weight:800;color:var(--ink);">💰 Конструктор вилки</h3>
          <div style="display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;">
            <button type="button" class="mock-subtab-btn ${lvl === 'junior' ? 'active' : ''}" data-hr-lvl="junior">${escapeHtmlStr(lvlLabels.junior || 'Junior')}</button>
            <button type="button" class="mock-subtab-btn ${lvl === 'junior_plus' ? 'active' : ''}" data-hr-lvl="junior_plus">${escapeHtmlStr(lvlLabels.junior_plus || 'Junior+')}</button>
            <button type="button" class="mock-subtab-btn ${lvl === 'middle' ? 'active' : ''}" data-hr-lvl="middle">${escapeHtmlStr(lvlLabels.middle || 'Middle-')}</button>
          </div>

          <div class="u-mb-12">
            <label style="font-size:0.80rem;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:5px;">Сумма «на руки» (руб.):</label>
            <input type="number" id="hr-salary-input" value="${salary}" step="5000" min="35000" max="300000"
              style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid var(--line);border-radius:12px;padding:9px 13px;color:var(--ink);font-size:1.05rem;font-weight:700;">
          </div>

          <div id="hr-tax-breakdown-box" class="mock-glass-box u-mb-12">
            ${buildHrOfferTaxBreakdownHTML(salary)}
          </div>

          <div class="mock-glass-box mock-glass-box--emerald u-mb-10">
            <div style="font-family:var(--font-m);font-size:0.72rem;font-weight:800;color:var(--emerald);text-transform:uppercase;margin-bottom:4px;letter-spacing:0.04em;">Готовая фраза для HR:</div>
            <div id="hr-salary-phrase-text" style="font-size:0.88rem;line-height:1.55;color:var(--ink);">${escapeHtmlStr(phraseText)}</div>
          </div>

          <button type="button" class="btn btn-primary dominant-btn" data-copy-salary-phrase style="width:100%;padding:10px;font-weight:700;border-radius:12px;">📋 Скопировать фразу</button>
        </div>

        <div class="mock-flat-section">
          <h3 style="margin:0 0 8px 0;font-size:1.05rem;font-weight:800;color:var(--ink);">🙋 Топ-5 вопросов к компании</h3>
          ${companyQuestionsHTML}
        </div>
      </div>

      <div class="mock-split-main">
        <h3 style="margin:0 0 4px 0;font-size:1.10rem;font-weight:800;color:var(--ink);">🛡️ 4 неудобных вопроса HR</h3>
        <div style="font-size:0.80rem;color:var(--ink-muted);margin-bottom:12px;">Разбор ловушек и дипломатичные формулировки</div>
        ${uncomfortableHTML}
      </div>
    </div>
  `;
}
