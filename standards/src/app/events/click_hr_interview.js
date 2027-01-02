import { HR_GENERAL_QUESTIONS, HR_KEYWORD_CARDS, HR_PRACTICE_TASKS } from '../../data/chunks_bridge.js';
import { playSound } from '../core/audio.js';
import { saveState } from '../core/persistence.js';
import { mockInterviewState, state } from '../core/store.js';
import { formatDatetimeLocal } from '../domain/tech_interview_helpers.js';
import { ensureScheduledEventsState, getHrTermPoolCards } from '../domain/tech_interview_lessons.js';
import { getHrNotesOrderedList, propagateHrNoteReadToAcademy } from '../domain/tech_interview_srs.js';
import { propagateInterviewKnownToPath, resetInterviewToPathRoot } from '../domain/tech_interview_sync.js';
import { render } from '../views/router.js';
import { executeIdeTaskRun } from './ide_run_helper.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleHrNoteStepSwitchClick(e) {
  const hrNoteStepBtn = e.target.closest('[data-hr-note-step-idx]');
  if (hrNoteStepBtn) {
    const sIdx = parseInt(hrNoteStepBtn.getAttribute('data-hr-note-step-idx') || '', 10);
    const orderedNotes = getHrNotesOrderedList();
    if (orderedNotes?.[sIdx]) {
      const nextId = orderedNotes[sIdx].id;
      if (nextId !== mockInterviewState.hrNoteId) {
        state.hrNoteChunkPos =
          state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
        state.hrNoteChunkPos[nextId] = 0;
      }
      mockInterviewState.hrNoteId = nextId;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
  }

  const hrNoteBtn = e.target.closest('[data-hr-note-id]');
  if (hrNoteBtn) {
    const nextId = hrNoteBtn.getAttribute('data-hr-note-id') || '';
    if (nextId !== mockInterviewState.hrNoteId) {
      state.hrNoteChunkPos =
        state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
      state.hrNoteChunkPos[nextId] = 0;
    }
    mockInterviewState.hrNoteId = nextId;
    render();
    return true;
  }

  if (e.target.closest('[data-hr-prev-note]')) {
    const orderedNotes = getHrNotesOrderedList();
    const curIdx = orderedNotes.findIndex((n) => n.id === (mockInterviewState.hrNoteId || orderedNotes[0]?.id));
    if (curIdx > 0) {
      const prevId = orderedNotes[curIdx - 1].id;
      state.hrNoteChunkPos =
        state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
      state.hrNoteChunkPos[prevId] = 0;
      mockInterviewState.hrNoteId = prevId;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return true;
  }

  if (e.target.closest('[data-hr-next-note]')) {
    const orderedNotes = getHrNotesOrderedList();
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    const curNote = orderedNotes.find((n) => n.id === curId) || orderedNotes[0];
    state.hrReadNoteSections =
      state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object' ? state.hrReadNoteSections : {};
    const curSec =
      state.hrNoteSectionPos && Number.isFinite(Number(state.hrNoteSectionPos[curId]))
        ? Number(state.hrNoteSectionPos[curId])
        : 0;
    state.hrReadNoteSections[`${curId}:${curSec}`] = true;
    if (curNote) {
      propagateHrNoteReadToAcademy(curNote);
    } else {
      state.hrReadNotes = state.hrReadNotes || {};
      state.hrReadNotes[curId] = true;
      saveState();
    }
    const curIdx = orderedNotes.findIndex((n) => n.id === curId);
    if (curIdx < orderedNotes.length - 1) {
      const nextId = orderedNotes[curIdx + 1].id;
      state.hrNoteSectionPos =
        state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object' ? state.hrNoteSectionPos : {};
      state.hrNoteChunkPos =
        state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
      if (!state.hrReadNotes?.[nextId]) state.hrNoteSectionPos[nextId] = 0;
      state.hrNoteChunkPos[nextId] = 0;
      mockInterviewState.hrNoteId = nextId;
      playSound('success');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return true;
  }

  const hrTaskSel = e.target.closest('[data-hr-task-select]');
  if (hrTaskSel) {
    const ed = document.getElementById('hr-task-editor');
    if (ed && mockInterviewState.hrTaskId) {
      mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
      mockInterviewState.hrTaskDrafts[mockInterviewState.hrTaskId] = ed.value || '';
    }
    mockInterviewState.hrTaskId = hrTaskSel.getAttribute('data-hr-task-select');
    mockInterviewState.hrTaskRunStatus = null;
    mockInterviewState.hrTaskRunOutput = '';
    mockInterviewState.hrTaskHintLevel = 0;
    render();
    return true;
  }

  if (e.target.closest('[data-hr-task-next-hint]')) {
    const curTask = HR_PRACTICE_TASKS.find((t) => t.id === mockInterviewState.hrTaskId) || HR_PRACTICE_TASKS[0];
    const totalHints = curTask.hints?.length ? curTask.hints.length : 1;
    mockInterviewState.hrTaskHintLevel = (mockInterviewState.hrTaskHintLevel || 0) + 1;
    if (mockInterviewState.hrTaskHintLevel > totalHints) mockInterviewState.hrTaskHintLevel = totalHints;
    render();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleHrTaskControlsClick(e) {
  if (e.target.closest('[data-hr-task-reset-hints]')) {
    mockInterviewState.hrTaskHintLevel = 0;
    render();
    return true;
  }

  if (e.target.closest('[data-hr-task-toggle-hint]')) {
    mockInterviewState.hrTaskHintLevel = mockInterviewState.hrTaskHintLevel ? 0 : 1;
    render();
    return true;
  }

  const hrTaskReset = e.target.closest('[data-hr-task-reset]');
  if (hrTaskReset) {
    const tid = hrTaskReset.getAttribute('data-hr-task-reset') || '';
    const taskObj = HR_PRACTICE_TASKS.find((t) => t.id === tid);
    if (taskObj) {
      mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
      mockInterviewState.hrTaskDrafts[tid] = taskObj.initialCode;
      mockInterviewState.hrTaskRunStatus = null;
      render();
    }
    return true;
  }

  const hrDrawerTabBtn = e.target.closest('[data-hr-drawer-tab]');
  if (hrDrawerTabBtn) {
    mockInterviewState.hrDrawerTab = hrDrawerTabBtn.getAttribute('data-hr-drawer-tab') || 'tests';
    mockInterviewState.hrDrawerCollapsed = false;
    render();
    return true;
  }

  const hrDrawerTogBtn = e.target.closest('[data-hr-drawer-toggle]');
  if (hrDrawerTogBtn) {
    const curCol =
      mockInterviewState.hrDrawerCollapsed === undefined || mockInterviewState.hrDrawerCollapsed === null
        ? !mockInterviewState.hrTaskRunStatus
        : !!mockInterviewState.hrDrawerCollapsed;
    mockInterviewState.hrDrawerCollapsed = !curCol;
    render();
    return true;
  }

  const hrTaskRun = e.target.closest('[data-hr-task-run]');
  if (hrTaskRun) {
    const tid = hrTaskRun.getAttribute('data-hr-task-run') || '';
    const taskObj = HR_PRACTICE_TASKS.find((t) => t.id === tid);
    const ed = document.getElementById('hr-task-editor');
    const code = ed && typeof ed.value === 'string' ? ed.value : taskObj ? taskObj.initialCode : '';
    mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
    mockInterviewState.hrTaskDrafts[tid] = code;
    executeIdeTaskRun({
      runnerKey: 'hr',
      taskObj,
      code,
      logScope: 'events/click_hr_interview',
      onStart: () => {
        mockInterviewState.hrTaskRunStatus = 'running';
        mockInterviewState.hrDrawerTab = 'tests';
        mockInterviewState.hrDrawerCollapsed = false;
        render();
      },
      onResult: (res) => {
        mockInterviewState.hrTaskRunStatus = res.passed ? 'pass' : 'fail';
        mockInterviewState.hrTaskRunOutput = res.output;
        if (res.passed && tid) {
          state.hrSolvedTasks = state.hrSolvedTasks || {};
          state.hrSolvedTasks[tid] = true;
          saveState();
        }
        render();
      },
      onError: () => {
        mockInterviewState.hrTaskRunStatus = 'fail';
        mockInterviewState.hrTaskRunOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
        render();
      },
    });
    return true;
  }

  const hrQSel = e.target.closest('[data-hr-q-select]');
  if (hrQSel) {
    mockInterviewState.hrQIndex = parseInt(hrQSel.getAttribute('data-hr-q-select') || '', 10) || 0;
    mockInterviewState.hrQShowIdeal = false;
    render();
    return true;
  }

  if (e.target.closest('[data-hr-q-toggle-ideal]')) {
    mockInterviewState.hrQShowIdeal = !mockInterviewState.hrQShowIdeal;
    render();
    return true;
  }

  if (e.target.closest('[data-hr-q-prev]')) {
    if (mockInterviewState.hrQIndex > 0) mockInterviewState.hrQIndex--;
    mockInterviewState.hrQShowIdeal = false;
    render();
    return true;
  }

  if (e.target.closest('[data-hr-q-next]')) {
    if (mockInterviewState.hrQIndex < HR_GENERAL_QUESTIONS.length - 1) mockInterviewState.hrQIndex++;
    mockInterviewState.hrQShowIdeal = false;
    render();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleHrInlineEventEditorClick(e) {
  if (e.target.closest('[data-toggle-inline-event-editor]')) {
    mockInterviewState.showEventEditor = !mockInterviewState.showEventEditor;
    render();
    return true;
  }

  if (e.target.closest('[data-save-inline-event]')) {
    const compEl = document.getElementById('hr-inline-company');
    const titleEl = document.getElementById('hr-inline-title');
    const typeEl = document.getElementById('hr-inline-type');
    const dtEl = document.getElementById('hr-inline-datetime');
    const events = ensureScheduledEventsState();
    const ev = events.find((x) => x.active && !x.completed) || events[0];
    if (compEl?.value?.trim()) ev.company = compEl.value.trim();
    if (titleEl?.value?.trim()) ev.title = titleEl.value.trim();
    if (typeEl?.value) ev.type = typeEl.value;
    if (dtEl?.value) {
      const parsed = new Date(dtEl.value).getTime();
      if (!Number.isNaN(parsed)) ev.date = parsed;
    }
    saveState(state);
    mockInterviewState.showEventEditor = false;
    render();
    return true;
  }

  const presetBtn = e.target.closest('[data-hr-preset-hours]');
  if (presetBtn) {
    const hours = parseInt(presetBtn.getAttribute('data-hr-preset-hours') || '', 10) || 48;
    const dtEl = document.getElementById('hr-inline-datetime');
    if (dtEl) {
      dtEl.value = formatDatetimeLocal(Date.now() + hours * 3600 * 1000);
    }
    return true;
  }

  const toggleThesesBtn = e.target.closest('[data-toggle-theses]');
  if (toggleThesesBtn) {
    const cid = toggleThesesBtn.getAttribute('data-toggle-theses') || '';
    mockInterviewState.hrShowTheses = mockInterviewState.hrShowTheses || {};
    mockInterviewState.hrShowTheses[cid] = !mockInterviewState.hrShowTheses[cid];
    render();
    return true;
  }

  const rehBtn = e.target.closest('[data-hr-rehearsal-subtab]');
  if (rehBtn) {
    mockInterviewState.hrRehearsalSubTab = rehBtn.getAttribute('data-hr-rehearsal-subtab');
    render();
    return true;
  }

  const hrTabBtn = e.target.closest('[data-hr-subtab]');
  if (hrTabBtn) {
    const sub = hrTabBtn.getAttribute('data-hr-subtab') || '';
    if (['questions', 'pitch', 'offer', 'star', 'plan'].includes(sub)) {
      mockInterviewState.hrSubTab = 'rehearsal';
      mockInterviewState.hrRehearsalSubTab = sub === 'offer' ? 'plan' : sub;
    } else {
      mockInterviewState.hrSubTab = sub;
    }
    render();
    return true;
  }

  const hrFilterBtn = e.target.closest('[data-hr-filter]');
  if (hrFilterBtn) {
    mockInterviewState.hrTermFilter = hrFilterBtn.getAttribute('data-hr-filter') || 'all';
    mockInterviewState.hrTermOrder = null;
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    if (hrFilterBtn.hasAttribute('data-hr-subtab')) {
      mockInterviewState.hrSubTab = hrFilterBtn.getAttribute('data-hr-subtab') || '';
    }
    render();
    return true;
  }

  if (e.target.closest('[data-hr-flip]')) {
    mockInterviewState.hrTermFlipped = !mockInterviewState.hrTermFlipped;
    playSound('flip');
    render();
    return true;
  }

  if (e.target.closest('[data-hr-prev]')) {
    if (mockInterviewState.hrTermIndex > 0) mockInterviewState.hrTermIndex--;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    render();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleHrCardsNavigationClick(e) {
  if (e.target.closest('[data-hr-next]')) {
    mockInterviewState.hrTermIndex++;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    render();
    return true;
  }

  const hrGotoCardBtn = e.target.closest('[data-hr-goto-card]');
  if (hrGotoCardBtn) {
    mockInterviewState.hrTermIndex = parseInt(hrGotoCardBtn.getAttribute('data-hr-goto-card') || '', 10) || 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    playSound('tick');
    render();
    return true;
  }

  if (e.target.closest('[data-hr-restart-cards]') || e.target.closest('[data-hr-shuffle-cards]')) {
    getHrTermPoolCards(true);
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    playSound('tick');
    render();
    return true;
  }

  if (e.target.closest('[data-hr-toggle-hide-path]')) {
    mockInterviewState.hrHidePathKnown = !mockInterviewState.hrHidePathKnown;
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    playSound('tick');
    render();
    return true;
  }

  const hrRateBtn = e.target.closest('[data-hr-rate]');
  if (hrRateBtn) {
    const cardId = hrRateBtn.getAttribute('data-card-id') || '';
    const rate = parseInt(hrRateBtn.getAttribute('data-hr-rate') || '', 10) || 3;
    state.hrKnownTerms = state.hrKnownTerms || {};
    state.hrTermRatings = state.hrTermRatings || {};
    state.hrKnownTerms[cardId] = rate >= 3;
    state.hrTermRatings[cardId] = rate;
    if (rate >= 3) {
      const hrCard = HR_KEYWORD_CARDS !== undefined ? HR_KEYWORD_CARDS.find((c) => c.id === cardId) : null;
      if (hrCard) propagateInterviewKnownToPath(hrCard);
    }
    playSound('rate', rate);
    saveState();

    const filtered = getHrTermPoolCards(false);

    if (mockInterviewState.hrTermIndex >= filtered.length - 1) {
      mockInterviewState.hrTermFinished = true;
      playSound('success');
    } else {
      mockInterviewState.hrTermIndex++;
      mockInterviewState.hrTermFlipped = false;
    }
    render();
    return true;
  }

  const hrEvalBtn = e.target.closest('[data-hr-term-eval]');
  if (hrEvalBtn) {
    const cardId = hrEvalBtn.getAttribute('data-card-id') || '';
    const evalType = hrEvalBtn.getAttribute('data-hr-term-eval');
    state.hrKnownTerms = state.hrKnownTerms || {};
    state.hrKnownTerms[cardId] = evalType === 'known';
    if (evalType === 'known') {
      const hrCard = HR_KEYWORD_CARDS !== undefined ? HR_KEYWORD_CARDS.find((c) => c.id === cardId) : null;
      if (hrCard) propagateInterviewKnownToPath(hrCard);
    }
    saveState();
    mockInterviewState.hrTermIndex++;
    mockInterviewState.hrTermFlipped = false;
    render();
    return true;
  }

  if (e.target.closest('[data-open-hr-sprint]')) {
    resetInterviewToPathRoot('hr');
    window.location.hash = '#/mock';
    render();
    return true;
  }
  return false;
}
