import { HR_GENERAL_QUESTIONS, HR_KEYWORD_CARDS, HR_NOTES, HR_PRACTICE_TASKS } from '../../data/hr_screening_data.js';
import { TECH_INTERVIEW_STAGES } from '../../data/tech_interview_data.js';
import { playSound } from '../core/audio.js';
import { renderTrustedHtml } from '../core/html.js';
import { saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import {
  ensureIdeTasksLoaded,
  getFastPythonRunner,
  IDE_TASKS_BY_ID,
  runIdeTaskVerification,
} from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, pySkillViewState, state, techInterviewState } from '../core/store.js';
import { renderTiTopInstant, rerenderTiPreservingScroll } from '../core/sync.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import {
  advanceTechSrsStream,
  collectTechTurboSrsDue,
  ensureScheduledEventsState,
  getAllTechInterviewTasksMeta,
  getFilteredTechInterviewTasks,
  getHrNoteFinalActionMeta,
  getHrNotesOrderedList,
  getHrTermPoolCards,
  getTechLessonResumeStepIdx,
  getTechLessonSteps,
  hasTechTheoryErrorTrigger,
  propagateHrNoteReadToAcademy,
  propagateInterviewKnownToPath,
  recordTechTurboSrs,
  resetInterviewToPathRoot,
  saveTechInterviewState,
  syncTechLessonProgressOnAdvance,
  syncTechTheorySrsFromCardRating,
  syncTechTheorySrsFromTaskEvent,
} from '../domain/tech_interview_srs.js';
import { ALL_NOTES_COMBINED, awardXp } from '../domain/tracks.js';
import { getTechTheorySectionChunks, resolveTechTheoryBeads } from '../ui/chunking.js';
import { showToast } from '../ui/effects.js';
import { closeMobileDrawer, renderNav } from '../ui/navigation.js';
import { getStepDefaultScratchpadCode } from '../ui/zen_ide.js';
import { syncActiveEditorDrafts } from '../views/cards_hub.js';
import { render } from '../views/router.js';
import {
  buildTechTheoryReviewDockHTML,
  formatDatetimeLocal,
  formatTiTurboInterval,
  resolveTechTheorySrsReview,
} from '../views/tech_interview_view.js';
import { followNoteChunkScroll } from './in_place_patches.js';

export async function handleClickGroup46(e) {
  const labRunBtn = e.target.closest('[data-run-lab-scratchpad]');
  if (labRunBtn) {
    syncActiveEditorDrafts();

    const ta = document.getElementById('skill-lab-scratchpad');

    const outBox = document.getElementById('skill-lab-output-box');

    const out = document.getElementById('skill-lab-output');

    if (ta && out) {
      if (outBox) outBox.classList.remove('hidden');

      out.classList.remove('hidden');

      out.textContent = '⏳ Выполняю в Python 3.13…';

      labRunBtn.setAttribute('disabled', 'disabled');

      try {
        const runner = await getFastPythonRunner({ forcePyodide: /\bsqlite3\b/.test(String(ta.value || '')) });

        let buf = '';

        runner.setStdout({
          batched: function (s) {
            buf += s + '\n';
          },
        });

        runner.setStderr({
          batched: function (s) {
            buf += s + '\n';
          },
        });

        try {
          runner.runPython(ta.value);
        } catch (err) {
          buf += String(err);
        }

        out.textContent = buf.trim() || '(программа ничего не вывела)';

        awardXp(5);
      } catch (err) {
        out.textContent = 'Ошибка запуска: ' + String(err);
      }

      labRunBtn.removeAttribute('disabled');
    }

    return true;
  }

  if (e.target.closest('[data-copy-lab-code]')) {
    const ta = document.getElementById('skill-lab-scratchpad');

    if (ta && navigator.clipboard) {
      navigator.clipboard.writeText(ta.value);

      const btn = e.target.closest('[data-copy-lab-code]');

      if (btn) {
        const orig = btn.textContent;

        btn.textContent = '✓';

        setTimeout(() => {
          btn.textContent = orig;
        }, 1200);
      }
    }

    return true;
  }
  return false;
}

export function handleClickGroup47(e) {
  if (e.target.closest('[data-reset-lab-code]')) {
    const ta = document.getElementById('skill-lab-scratchpad');

    if (ta && pySkillViewState && pySkillViewState.sid) {
      const activeK = pySkillViewState.kId || 'unknown';

      const stepIdx = pySkillViewState.stepIdx || 0;

      const noteObj = ALL_NOTES_COMBINED[activeK] || {};

      const steps = noteObj.steps || [];

      const curStep = steps[stepIdx] || {};

      const defCode = getStepDefaultScratchpadCode(activeK, pySkillViewState.sid, curStep, stepIdx);

      ta.value = defCode;

      const dKey = `${pySkillViewState.sid}:${activeK}:${stepIdx}`;

      if (!pySkillViewState.labDrafts) pySkillViewState.labDrafts = {};

      pySkillViewState.labDrafts[dKey] = defCode;

      const gut = document.getElementById('skill-lab-scratchpad-gutter');

      if (gut) {
        const lc = Math.max(1, defCode.split('\n').length);

        const nums = [];

        for (let i = 1; i <= lc; i++) nums.push(i);

        gut.textContent = nums.join('\n');
      }

      const outBox = document.getElementById('skill-lab-output-box');

      if (outBox) outBox.classList.add('hidden');
    }

    return true;
  }

  if (e.target.closest('[data-copy-lab-out]')) {
    const out = document.getElementById('skill-lab-output');

    if (out && navigator.clipboard) {
      navigator.clipboard.writeText(out.textContent);

      const btn = e.target.closest('[data-copy-lab-out]');

      if (btn) {
        const orig = btn.textContent;

        btn.textContent = '✓ Скопировано';

        setTimeout(() => {
          btn.textContent = orig;
        }, 1200);
      }
    }

    return true;
  }

  if (e.target.closest('[data-clear-lab-out]')) {
    const outBox = document.getElementById('skill-lab-output-box');

    const out = document.getElementById('skill-lab-output');

    if (out) out.textContent = '';

    if (outBox) outBox.classList.add('hidden');

    return true;
  }
  return false;
}

export function handleClickGroup48(e) {
  // Mock Interview Simulator actions

  // HR Sprint War Room actions
  // HR Sprint Full-Cycle Actions
  const hrPathNote = e.target.closest('[data-hr-path-open-note]');
  if (hrPathNote) {
    const targetNoteId = hrPathNote.getAttribute('data-hr-path-open-note');
    if (targetNoteId !== mockInterviewState.hrNoteId) {
      state.hrNoteChunkPos =
        state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
      state.hrNoteChunkPos[targetNoteId] = 0;
    }
    mockInterviewState.hrNoteId = targetNoteId;
    mockInterviewState.hrSubTab = 'notes';
    render();
    return true;
  }

  const hrSecBead = e.target.closest('[data-hr-note-section-idx]');
  if (hrSecBead) {
    const targetSec = parseInt(hrSecBead.getAttribute('data-hr-note-section-idx'), 10);
    const orderedNotes = getHrNotesOrderedList();
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    if (!Number.isNaN(targetSec) && targetSec >= 0) {
      state.hrNoteSectionPos =
        state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object' ? state.hrNoteSectionPos : {};
      state.hrNoteChunkPos =
        state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
      state.hrNoteSectionPos[curId] = targetSec;
      state.hrNoteChunkPos[curId] = 0;
      saveState(state);
      playSound('tick');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return true;
  }

  const hrNextSecBtn = e.target.closest('[data-hr-note-next-section]');
  if (hrNextSecBtn) {
    const nextSec = parseInt(hrNextSecBtn.getAttribute('data-hr-note-next-section'), 10);
    const orderedNotes = getHrNotesOrderedList();
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    state.hrNoteSectionPos =
      state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object' ? state.hrNoteSectionPos : {};
    state.hrReadNoteSections =
      state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object' ? state.hrReadNoteSections : {};
    state.hrNoteChunkPos = state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
    const prevSec = Number(state.hrNoteSectionPos[curId]) || 0;
    state.hrReadNoteSections[`${curId}:${prevSec}`] = true;
    state.hrNoteSectionPos[curId] = Number.isNaN(nextSec) ? prevSec + 1 : nextSec;
    state.hrNoteChunkPos[curId] = 0;
    saveState(state);
    playSound('tick');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }

  const hrPathCards = e.target.closest('[data-hr-path-open-cards]');
  if (hrPathCards) {
    mockInterviewState.hrTermFilter = hrPathCards.getAttribute('data-hr-path-open-cards');
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrSubTab = 'terms';
    render();
    return true;
  }

  const hrOpenAllTasks = e.target.closest('[data-hr-open-all-tasks]');
  if (hrOpenAllTasks) {
    const solvedMap = state && state.hrSolvedTasks ? state.hrSolvedTasks : {};
    const firstUnsolved = Array.isArray(HR_PRACTICE_TASKS)
      ? HR_PRACTICE_TASKS.find((t) => !solvedMap[t.id]) || HR_PRACTICE_TASKS[0]
      : null;
    if (firstUnsolved) mockInterviewState.hrTaskId = firstUnsolved.id;
    mockInterviewState.hrTasksAllMode = true;
    mockInterviewState.hrTaskRunStatus = null;
    mockInterviewState.hrTaskRunOutput = '';
    mockInterviewState.hrTaskHintLevel = 0;
    mockInterviewState.hrSubTab = 'tasks';
    render();
    return true;
  }

  const hrPathTask = e.target.closest('[data-hr-path-open-task]');
  if (hrPathTask) {
    mockInterviewState.hrTaskId = hrPathTask.getAttribute('data-hr-path-open-task');
    mockInterviewState.hrTasksAllMode = false;
    mockInterviewState.hrTaskRunStatus = null;
    mockInterviewState.hrTaskRunOutput = '';
    mockInterviewState.hrTaskHintLevel = 0;
    mockInterviewState.hrSubTab = 'tasks';
    render();
    return true;
  }
  return false;
}

export function handleClickGroup49(e) {
  const hrNoteDoneBtn = e.target.closest('[data-hr-toggle-note-done]');
  if (hrNoteDoneBtn) {
    const nid = hrNoteDoneBtn.getAttribute('data-hr-toggle-note-done');
    state.hrReadNotes = state.hrReadNotes || {};
    const willBeRead = !state.hrReadNotes[nid];
    state.hrReadNotes[nid] = willBeRead;
    if (willBeRead) {
      const nObj = HR_NOTES !== undefined ? HR_NOTES.find((n) => n.id === nid) : null;
      if (nObj) propagateHrNoteReadToAcademy(nObj);
    } else if (saveState) {
      saveState();
    }
    render();
    return true;
  }

  if (e.target.closest('[data-hr-note-chunk-more]')) {
    const orderedNotes = getHrNotesOrderedList();
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    const curNote = orderedNotes.find((n) => n.id === curId) || orderedNotes[0];
    const curIdx = Math.max(
      0,
      orderedNotes.findIndex((n) => n.id === curNote.id)
    );
    const rawNoteSections = resolveTechTheoryBeads(curNote);
    const noteSections =
      Array.isArray(rawNoteSections) && rawNoteSections.length > 0
        ? rawNoteSections
        : [{ title: curNote.title, html: '' }];
    state.hrNoteSectionPos =
      state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object' ? state.hrNoteSectionPos : {};
    const curSecIdx = Math.min(Math.max(0, Number(state.hrNoteSectionPos[curNote.id]) || 0), noteSections.length - 1);
    const secMeta = getTechTheorySectionChunks(noteSections[curSecIdx], curNote.title);
    const sectionChunks = secMeta.chunks;
    const totalChunks = Math.max(1, sectionChunks.length);
    state.hrNoteChunkPos = state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object' ? state.hrNoteChunkPos : {};
    const nextChunkIdx = Math.min(totalChunks - 1, (Number(state.hrNoteChunkPos[curNote.id]) || 0) + 1);
    state.hrNoteChunkPos[curNote.id] = nextChunkIdx;
    saveState(state);
    playSound('tick');

    const feedEl = document.getElementById('hr-note-feed');
    const ctaBtn = document.getElementById('hr-note-dock-cta');
    if (feedEl && ctaBtn) {
      feedEl.querySelectorAll('.feed-chunk-new').forEach((el) => {
        el.classList.remove('feed-chunk-new');
        el.classList.add('feed-chunk-prev');
      });
      const newChunkEl = document.createElement('div');
      newChunkEl.className = 'feed-chunk feed-chunk-new lesson-theory';
      newChunkEl.setAttribute('data-chunk-idx', String(nextChunkIdx));
      newChunkEl.style.overflow = 'visible';
      renderTrustedHtml(newChunkEl, sectionChunks[nextChunkIdx] || '');
      feedEl.appendChild(newChunkEl);

      if (nextChunkIdx + 1 >= totalChunks) {
        ctaBtn.removeAttribute('data-hr-note-chunk-more');
        if (curSecIdx + 1 < noteSections.length) {
          ctaBtn.setAttribute('data-hr-note-next-section', String(curSecIdx + 1));
          const spanEl = ctaBtn.querySelector('span');
          if (spanEl) spanEl.textContent = 'Следующий раздел';
          else ctaBtn.textContent = 'Следующий раздел';
        } else {
          const finalMeta = getHrNoteFinalActionMeta(curNote, orderedNotes, curIdx);
          ctaBtn.setAttribute(finalMeta.attrName, finalMeta.attrVal);
          const spanEl = ctaBtn.querySelector('span');
          if (spanEl) spanEl.textContent = finalMeta.label;
          else ctaBtn.textContent = finalMeta.label;
        }
      }

      followNoteChunkScroll(newChunkEl);
    } else {
      render();
    }
    return true;
  }

  const hrFinishCardsBtn = e.target.closest('[data-hr-finish-to-cards]');
  if (hrFinishCardsBtn) {
    const orderedNotes = getHrNotesOrderedList();
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    const curNote = orderedNotes.find((n) => n.id === curId) || orderedNotes[0];
    state.hrReadNoteSections =
      state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object' ? state.hrReadNoteSections : {};
    const finSecIdx =
      state.hrNoteSectionPos && Number.isFinite(Number(state.hrNoteSectionPos[curId]))
        ? Number(state.hrNoteSectionPos[curId])
        : 0;
    state.hrReadNoteSections[`${curId}:${finSecIdx}`] = true;
    if (curNote) {
      propagateHrNoteReadToAcademy(curNote);
    }
    const filterKey = hrFinishCardsBtn.getAttribute('data-hr-finish-to-cards') || 'all';
    mockInterviewState.hrTermFilter = filterKey;
    mockInterviewState.hrTermOrder = null;
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrSubTab = 'terms';
    playSound('success');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }
  return false;
}

export function handleClickGroup50(e) {
  const hrNoteStepBtn = e.target.closest('[data-hr-note-step-idx]');
  if (hrNoteStepBtn) {
    const sIdx = parseInt(hrNoteStepBtn.getAttribute('data-hr-note-step-idx'), 10);
    const orderedNotes = getHrNotesOrderedList();
    if (orderedNotes && orderedNotes[sIdx]) {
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
    const nextId = hrNoteBtn.getAttribute('data-hr-note-id');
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
    const curIdx = orderedNotes.findIndex(
      (n) => n.id === (mockInterviewState.hrNoteId || (orderedNotes[0] && orderedNotes[0].id))
    );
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
      if (!state.hrReadNotes || !state.hrReadNotes[nextId]) state.hrNoteSectionPos[nextId] = 0;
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
      mockInterviewState.hrTaskDrafts[mockInterviewState.hrTaskId] = ed.value;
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
    const totalHints = curTask.hints && curTask.hints.length ? curTask.hints.length : 1;
    mockInterviewState.hrTaskHintLevel = (mockInterviewState.hrTaskHintLevel || 0) + 1;
    if (mockInterviewState.hrTaskHintLevel > totalHints) mockInterviewState.hrTaskHintLevel = totalHints;
    render();
    return true;
  }
  return false;
}

export async function handleClickGroup51(e) {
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
    const tid = hrTaskReset.getAttribute('data-hr-task-reset');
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
    const tid = hrTaskRun.getAttribute('data-hr-task-run');
    const taskObj = HR_PRACTICE_TASKS.find((t) => t.id === tid);
    const ed = document.getElementById('hr-task-editor');
    const code = ed && ed.value ? ed.value : taskObj ? taskObj.initialCode : '';
    mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
    mockInterviewState.hrTaskDrafts[tid] = code;
    mockInterviewState.hrTaskRunStatus = 'running';
    mockInterviewState.hrDrawerTab = 'tests';
    mockInterviewState.hrDrawerCollapsed = false;
    render();
    const res = await runIdeTaskVerification(taskObj, code);
    mockInterviewState.hrTaskRunStatus = res.passed ? 'pass' : 'fail';
    mockInterviewState.hrTaskRunOutput = res.output;
    if (res.passed && tid) {
      state.hrSolvedTasks = state.hrSolvedTasks || {};
      state.hrSolvedTasks[tid] = true;
      saveState();
    }
    render();
    return true;
  }

  const hrQSel = e.target.closest('[data-hr-q-select]');
  if (hrQSel) {
    mockInterviewState.hrQIndex = parseInt(hrQSel.getAttribute('data-hr-q-select'), 10) || 0;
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

export function handleClickGroup52(e) {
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
    if (compEl && compEl.value.trim()) ev.company = compEl.value.trim();
    if (titleEl && titleEl.value.trim()) ev.title = titleEl.value.trim();
    if (typeEl && typeEl.value) ev.type = typeEl.value;
    if (dtEl && dtEl.value) {
      const parsed = new Date(dtEl.value).getTime();
      if (!isNaN(parsed)) ev.date = parsed;
    }
    saveState(state);
    mockInterviewState.showEventEditor = false;
    render();
    return true;
  }

  const presetBtn = e.target.closest('[data-hr-preset-hours]');
  if (presetBtn) {
    const hours = parseInt(presetBtn.getAttribute('data-hr-preset-hours'), 10) || 48;
    const dtEl = document.getElementById('hr-inline-datetime');
    if (dtEl) {
      dtEl.value = formatDatetimeLocal(Date.now() + hours * 3600 * 1000);
    }
    return true;
  }

  const toggleThesesBtn = e.target.closest('[data-toggle-theses]');
  if (toggleThesesBtn) {
    const cid = toggleThesesBtn.getAttribute('data-toggle-theses');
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
    const sub = hrTabBtn.getAttribute('data-hr-subtab');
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
    mockInterviewState.hrTermFilter = hrFilterBtn.getAttribute('data-hr-filter');
    mockInterviewState.hrTermOrder = null;
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    if (hrFilterBtn.hasAttribute('data-hr-subtab')) {
      mockInterviewState.hrSubTab = hrFilterBtn.getAttribute('data-hr-subtab');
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

export function handleClickGroup53(e) {
  if (e.target.closest('[data-hr-next]')) {
    mockInterviewState.hrTermIndex++;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    render();
    return true;
  }

  const hrGotoCardBtn = e.target.closest('[data-hr-goto-card]');
  if (hrGotoCardBtn) {
    mockInterviewState.hrTermIndex = parseInt(hrGotoCardBtn.getAttribute('data-hr-goto-card'), 10) || 0;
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
    const cardId = hrRateBtn.getAttribute('data-card-id');
    const rate = parseInt(hrRateBtn.getAttribute('data-hr-rate'), 10) || 3;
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
    const cardId = hrEvalBtn.getAttribute('data-card-id');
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

export function handleClickGroup54(e) {
  const screeningModeBtn = e.target.closest('[data-screening-mode]');
  if (screeningModeBtn) {
    e.preventDefault();
    const nextMode = screeningModeBtn.getAttribute('data-screening-mode') === 'tech' ? 'tech' : 'hr';
    if (resetInterviewToPathRoot) {
      resetInterviewToPathRoot(nextMode);
    } else {
      techInterviewState.activeMode = nextMode;
      techInterviewState.subView = 'path';
      techInterviewState.sprintFinished = false;
      saveTechInterviewState(techInterviewState);
      if (mockInterviewState) {
        mockInterviewState.tab = 'hr';
        mockInterviewState.hrSubTab = 'path';
      }
    }
    const targetHash = nextMode === 'tech' ? '#/mock/tech' : '#/mock/hr';
    const hashChanged = window.location.hash !== targetHash;
    closeMobileDrawer(true);
    playSound('tick');
    if (hashChanged) {
      window.location.hash = targetHash;
    } else {
      renderTiTopInstant();
    }
    return true;
  }

  const tiSubviewBtn = e.target.closest('[data-ti-subview]');
  if (tiSubviewBtn) {
    const nextSv = tiSubviewBtn.getAttribute('data-ti-subview');
    techInterviewState.subView =
      nextSv === 'cards' || nextSv === 'tasks' || nextSv === 'lesson' || nextSv === 'srs' ? nextSv : 'path';
    if (techInterviewState.subView === 'path') {
      techInterviewState._fromSrsQueue = false;
      techInterviewState._srsStreamTotal = 0;
    }
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    render();
    return true;
  }

  if (e.target.closest('[data-ti-toggle-srs-drawer]')) {
    techInterviewState._srsDrawerOpen = !techInterviewState._srsDrawerOpen;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  if (e.target.closest('[data-ti-start-srs-stream]')) {
    const info = collectTechTurboSrsDue(techInterviewState);
    techInterviewState._srsStreamTotal = Math.max(1, info.due.length);
    techInterviewState._srsDrawerOpen = false;
    playSound('tick');
    advanceTechSrsStream(techInterviewState);
    return true;
  }

  const tiOpenTasksBtn = e.target.closest('[data-ti-open-tasks]');
  if (tiOpenTasksBtn) {
    const flt = tiOpenTasksBtn.getAttribute('data-ti-open-tasks') || 'all';
    const openTasksView = () => {
      techInterviewState.subView = 'tasks';
      techInterviewState.tasksFilter = flt;
      techInterviewState._tasksFiltersOpen = false;
      techInterviewState._fromSrsQueue = false;
      const pool = getFilteredTechInterviewTasks(techInterviewState);
      if (!pool.some((x) => x.taskId === techInterviewState.activeTaskId)) {
        const firstTodo = pool.find((x) => !x.solved) || pool[0] || null;
        techInterviewState.activeTaskId = firstTodo ? firstTodo.taskId : null;
      }
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      renderTiTopInstant();
    };
    if (!runtimeCache.ideTasksReady) {
      ensureIdeTasksLoaded().then(openTasksView).catch(openTasksView);
    } else {
      openTasksView();
    }
    return true;
  }

  if (e.target.closest('[data-ti-tasks-toggle-filters]')) {
    techInterviewState._tasksFiltersOpen = !techInterviewState._tasksFiltersOpen;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }
  return false;
}

export function handleClickGroup55(e) {
  const tiTasksFilterBtn = e.target.closest('[data-ti-tasks-filter]');
  if (tiTasksFilterBtn) {
    const nextFlt = tiTasksFilterBtn.getAttribute('data-ti-tasks-filter') || 'all';
    techInterviewState.tasksFilter = nextFlt;
    const pool = getFilteredTechInterviewTasks(techInterviewState);
    if (!pool.some((x) => x.taskId === techInterviewState.activeTaskId)) {
      const firstTodo = pool.find((x) => !x.solved) || pool[0] || null;
      techInterviewState.activeTaskId = firstTodo ? firstTodo.taskId : null;
    }
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  const tiTasksPickBtn = e.target.closest('[data-ti-tasks-pick]');
  if (tiTasksPickBtn) {
    const tid = parseInt(tiTasksPickBtn.getAttribute('data-ti-tasks-pick'), 10);
    if (!isNaN(tid)) {
      techInterviewState.activeTaskId = tid;
      techInterviewState._tasksFiltersOpen = false;
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      renderTiTopInstant();
    }
    return true;
  }

  if (e.target.closest('[data-ti-tasks-next]')) {
    const pool = getFilteredTechInterviewTasks(techInterviewState);
    if (pool.length <= 1) {
      techInterviewState.subView = 'path';
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      renderTiTopInstant();
      return true;
    }
    const curIdx = pool.findIndex((x) => x.taskId === techInterviewState.activeTaskId);
    const nextItem = pool[(curIdx + 1) % pool.length];
    techInterviewState.activeTaskId = nextItem ? nextItem.taskId : pool[0].taskId;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    renderTiTopInstant();
    return true;
  }

  const tiStartLessonBtn = e.target.closest('[data-ti-start-lesson]');
  if (tiStartLessonBtn) {
    const stId = tiStartLessonBtn.getAttribute('data-ti-start-lesson') || TECH_INTERVIEW_STAGES[0].id;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === stId) || TECH_INTERVIEW_STAGES[0];
    const explicitStep = tiStartLessonBtn.getAttribute('data-ti-step-idx');
    const explicitTaskId = tiStartLessonBtn.getAttribute('data-ti-task-id');
    const fromSrsQueue = tiStartLessonBtn.getAttribute('data-ti-from-srs') === '1';
    const openAtStep = (stepIdx) => {
      techInterviewState.subView = 'lesson';
      techInterviewState.lessonStageId = stObj.id;
      techInterviewState.lessonStepIdx = Math.max(0, stepIdx);
      techInterviewState.lessonSectionIdx = 0;
      techInterviewState.lessonChunkIdx = 0;
      techInterviewState.cardFlipped = false;
      techInterviewState._fromSrsQueue = fromSrsQueue;
      if (fromSrsQueue) {
        const curDue = collectTechTurboSrsDue(techInterviewState);
        techInterviewState._srsStreamTotal = Math.max(1, curDue.due.length);
        techInterviewState._srsDrawerOpen = false;
      } else {
        techInterviewState._srsStreamTotal = 0;
      }
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      render();
    };
    if (explicitTaskId && !isNaN(parseInt(explicitTaskId, 10))) {
      const targetTid = parseInt(explicitTaskId, 10);
      const jumpToTask = () => {
        const stepsNow = getTechLessonSteps(stObj);
        const foundIdx = stepsNow.findIndex((s) => s.type === 'ide_task' && s.task && Number(s.task.id) === targetTid);
        openAtStep(foundIdx >= 0 ? foundIdx : getTechLessonResumeStepIdx(stObj, techInterviewState));
      };
      const taskReady = IDE_TASKS_BY_ID && !!IDE_TASKS_BY_ID[targetTid];
      if (!runtimeCache.ideTasksReady || !taskReady) {
        ensureIdeTasksLoaded().then(jumpToTask).catch(jumpToTask);
      } else {
        jumpToTask();
      }
      return true;
    }
    const targetStep =
      explicitStep !== null && !isNaN(parseInt(explicitStep, 10))
        ? parseInt(explicitStep, 10)
        : getTechLessonResumeStepIdx(stObj, techInterviewState);
    openAtStep(targetStep);
    return true;
  }
  return false;
}

export function handleClickGroup56(e) {
  const tiIdeRetryBtn = e.target.closest('[data-ti-ide-retry]');
  if (tiIdeRetryBtn) {
    playSound('tick');
    techInterviewState._ideAutoLoadAttempted = false;
    if (ensureIdeTasksLoaded) {
      ensureIdeTasksLoaded()
        .then(() => render())
        .catch(() => render());
    } else {
      render();
    }
    return true;
  }

  const tiLessonGotoBtn = e.target.closest('[data-ti-lesson-goto]');
  if (tiLessonGotoBtn) {
    const idx = parseInt(tiLessonGotoBtn.getAttribute('data-ti-lesson-goto'), 10);
    const secAttr = tiLessonGotoBtn.getAttribute('data-ti-section-idx');
    const secIdx = secAttr !== null ? parseInt(secAttr, 10) : 0;
    if (!isNaN(idx)) {
      techInterviewState.lessonStepIdx = Math.max(0, idx);
      techInterviewState.lessonSectionIdx = !isNaN(secIdx) && secIdx >= 0 ? secIdx : 0;
      techInterviewState.lessonChunkIdx = 0;
      techInterviewState.cardFlipped = false;
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      renderTiTopInstant();
    }
    return true;
  }

  const tiNextSectionBtn = e.target.closest('[data-ti-theory-next-section]');
  if (tiNextSectionBtn) {
    const nextSec = parseInt(tiNextSectionBtn.getAttribute('data-ti-theory-next-section'), 10);
    const stObj =
      TECH_INTERVIEW_STAGES.find((s) => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const stepIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const curStep = steps[stepIdx];
    if (curStep && curStep.type === 'theory' && !isNaN(nextSec)) {
      const prevSec = Math.max(0, Number(techInterviewState.lessonSectionIdx) || 0);
      techInterviewState.readTheorySections = techInterviewState.readTheorySections || {};
      techInterviewState.readTheorySections[`${stObj.id}:${curStep.theoryIdx}:${prevSec}`] = true;
      techInterviewState.lessonSectionIdx = Math.max(0, nextSec);
      techInterviewState.lessonChunkIdx = 0;
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      renderTiTopInstant();
    }
    return true;
  }
  return false;
}

export function handleClickGroup57(e) {
  if (e.target.closest('[data-ti-theory-chunk-more]')) {
    const stObj =
      TECH_INTERVIEW_STAGES.find((s) => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const stepIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const curStep = steps[stepIdx];
    if (curStep && curStep.type === 'theory') {
      const theorySections = resolveTechTheoryBeads(curStep);
      const curSecIdx = Math.min(
        Math.max(0, Number(techInterviewState.lessonSectionIdx) || 0),
        Math.max(0, theorySections.length - 1)
      );
      const secMeta = getTechTheorySectionChunks(theorySections[curSecIdx], curStep.title);
      const sectionChunks = secMeta.chunks;
      const totalChunks = Math.max(1, sectionChunks.length);
      const nextChunkIdx = Math.min(totalChunks - 1, (Number(techInterviewState.lessonChunkIdx) || 0) + 1);
      techInterviewState.lessonChunkIdx = nextChunkIdx;
      saveTechInterviewState(techInterviewState);
      playSound('tick');

      const feedEl = document.getElementById('ti-note-feed');
      const ctaBtn = document.getElementById('ti-theory-dock-cta');
      if (feedEl && ctaBtn) {
        feedEl.querySelectorAll('.feed-chunk-new').forEach((el) => {
          el.classList.remove('feed-chunk-new');
          el.classList.add('feed-chunk-prev');
        });
        const newChunkEl = document.createElement('div');
        newChunkEl.className = 'feed-chunk feed-chunk-new lesson-theory';
        newChunkEl.setAttribute('data-chunk-idx', String(nextChunkIdx));
        newChunkEl.style.overflow = 'visible';
        renderTrustedHtml(newChunkEl, sectionChunks[nextChunkIdx] || '');
        feedEl.appendChild(newChunkEl);

        if (nextChunkIdx + 1 >= totalChunks) {
          const hasMoreSections = curSecIdx + 1 < theorySections.length;
          const theorySrsKey = `theory:${stObj.id}:${curStep.theoryIdx}`;
          const theoryEntry =
            techInterviewState.srs && techInterviewState.srs[theorySrsKey]
              ? techInterviewState.srs[theorySrsKey]
              : null;
          if (!hasMoreSections && hasTechTheoryErrorTrigger(theoryEntry)) {
            ctaBtn.outerHTML = buildTechTheoryReviewDockHTML(theorySrsKey);
          } else if (hasMoreSections) {
            ctaBtn.removeAttribute('data-ti-theory-chunk-more');
            ctaBtn.setAttribute('data-ti-theory-next-section', String(curSecIdx + 1));
            const spanEl = ctaBtn.querySelector('span');
            if (spanEl) spanEl.textContent = 'Следующий раздел';
            else ctaBtn.textContent = 'Следующий раздел';
          } else {
            const nextStepObj = steps[stepIdx + 1] || null;
            const nextLabel =
              nextStepObj && nextStepObj.type === 'theory'
                ? 'Следующая тема'
                : nextStepObj && nextStepObj.type === 'practice'
                  ? 'Завершить этап'
                  : 'Дальше';
            ctaBtn.removeAttribute('data-ti-theory-chunk-more');
            ctaBtn.setAttribute('data-ti-lesson-next', 'true');
            const spanEl = ctaBtn.querySelector('span');
            if (spanEl) spanEl.textContent = nextLabel;
            else ctaBtn.textContent = nextLabel;
          }
        }

        followNoteChunkScroll(newChunkEl);
      } else {
        render();
      }
    }
    return true;
  }

  if (e.target.closest('[data-ti-lesson-next]')) {
    if (techInterviewState._fromSrsQueue) {
      const info = collectTechTurboSrsDue(techInterviewState);
      const curStId = techInterviewState.lessonStageId;
      const curStepIdx = Number(techInterviewState.lessonStepIdx) || 0;
      const alt = info.due.find((x) => !(x.stageId === curStId && x.stepIdx === curStepIdx)) || null;
      if (alt) {
        techInterviewState.lessonStageId = alt.stageId;
        techInterviewState.lessonStepIdx = Math.max(0, alt.stepIdx);
        techInterviewState.lessonSectionIdx = 0;
        techInterviewState.lessonChunkIdx = 0;
        techInterviewState.cardFlipped = false;
        saveTechInterviewState(techInterviewState);
        playSound('tick');
        renderTiTopInstant();
        return true;
      }
      advanceTechSrsStream(techInterviewState);
      return true;
    }
    const stObj =
      TECH_INTERVIEW_STAGES.find((s) => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.lessonSectionIdx = 0;
    techInterviewState.lessonChunkIdx = 0;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    playSound('tick');
    renderTiTopInstant();
    return true;
  }
  return false;
}

export async function handleClickGroup58(e) {
  const tiIdeRunBtn = e.target.closest('[data-ti-ide-run]');
  if (tiIdeRunBtn) {
    const tid = parseInt(tiIdeRunBtn.getAttribute('data-ti-ide-run'), 10);
    const tObj = IDE_TASKS_BY_ID !== undefined ? IDE_TASKS_BY_ID[tid] : null;
    if (tObj) {
      const ed = document.getElementById('ti-ide-editor');
      const code = ed && typeof ed.value === 'string' ? ed.value : tObj.initialCode || '';
      saveIdeDraft(tid, code);
      const isSameTask = techInterviewState._ideRunTaskId === tid;
      if (!isSameTask) {
        techInterviewState._ideFailedAttempts = 0;
        techInterviewState._ideHintLevel = 0;
      }
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideRunStatus = 'running';
      techInterviewState._ideRunOutput = '';
      techInterviewState._ideDrawerTab = 'tests';
      techInterviewState._ideConsoleCollapsed = false;
      rerenderTiPreservingScroll();
      const res = await runIdeTaskVerification(tObj, code);
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideRunStatus = res.passed ? 'pass' : 'fail';
      techInterviewState._ideRunOutput = res.output || '';
      let fbStageId = '';
      let fbTheoryIdx = -1;
      if (techInterviewState.subView === 'tasks') {
        const taskMetaNow = getAllTechInterviewTasksMeta().find((x) => x.taskId === tid) || null;
        fbStageId = taskMetaNow ? taskMetaNow.stageId : '';
        fbTheoryIdx = taskMetaNow ? taskMetaNow.theoryIdx : -1;
      } else {
        const stObjNow = TECH_INTERVIEW_STAGES.find((s) => s.id === techInterviewState.lessonStageId) || null;
        const stepsNow = stObjNow ? getTechLessonSteps(stObjNow) : [];
        const curStepNow =
          stepsNow[Math.max(0, Math.min(stepsNow.length - 1, Number(techInterviewState.lessonStepIdx) || 0))] || null;
        fbStageId = (curStepNow && curStepNow.stageId) || (stObjNow && stObjNow.id) || '';
        fbTheoryIdx = curStepNow && typeof curStepNow.theoryIdx === 'number' ? curStepNow.theoryIdx : -1;
      }
      if (res.passed) {
        recordTaskSrsReview(tid, { failedAttempts: techInterviewState._ideFailedAttempts || 0, usedHelp: false });
        techInterviewState._ideFailedAttempts = 0;
        setIdeTaskSolved(tid, code);
        awardXp(25);
        saveState(state);
        playSound('success');
        renderNav();
      } else {
        techInterviewState._ideFailedAttempts = (techInterviewState._ideFailedAttempts || 0) + 1;
        playSound('error');
      }
      rerenderTiPreservingScroll();
    }
    return true;
  }

  const tiIdeResetBtn = e.target.closest('[data-ti-ide-reset]');
  if (tiIdeResetBtn) {
    const tid = parseInt(tiIdeResetBtn.getAttribute('data-ti-ide-reset'), 10);
    const tObj = IDE_TASKS_BY_ID !== undefined ? IDE_TASKS_BY_ID[tid] : null;
    if (tObj) {
      saveIdeDraft(tid, tObj.initialCode || '');
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideRunStatus = null;
      techInterviewState._ideRunOutput = '';
      rerenderTiPreservingScroll();
    }
    return true;
  }

  const tiDrawerTabBtn = e.target.closest('[data-ti-drawer-tab]');
  if (tiDrawerTabBtn) {
    const nextTab = tiDrawerTabBtn.getAttribute('data-ti-drawer-tab') || 'tests';
    const curTab = techInterviewState._ideDrawerTab || 'tests';
    const curCol =
      techInterviewState._ideConsoleCollapsed === undefined || techInterviewState._ideConsoleCollapsed === null
        ? !techInterviewState._ideRunStatus
        : !!techInterviewState._ideConsoleCollapsed;
    if (!curCol && curTab === nextTab) {
      techInterviewState._ideConsoleCollapsed = true;
    } else {
      techInterviewState._ideDrawerTab = nextTab;
      techInterviewState._ideConsoleCollapsed = false;
    }
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  const tiConsoleToggleBtn = e.target.closest('[data-ti-console-toggle]');
  if (tiConsoleToggleBtn) {
    const curCol =
      techInterviewState._ideConsoleCollapsed === undefined || techInterviewState._ideConsoleCollapsed === null
        ? !techInterviewState._ideRunStatus
        : !!techInterviewState._ideConsoleCollapsed;
    techInterviewState._ideConsoleCollapsed = !curCol;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }
  return false;
}

export function handleClickGroup59(e) {
  const tiIdeHintBtn = e.target.closest('[data-ti-ide-hint]');
  if (tiIdeHintBtn) {
    const tid = parseInt(tiIdeHintBtn.getAttribute('data-ti-ide-hint'), 10);
    if (techInterviewState._ideRunTaskId !== tid) {
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideHintLevel = 1;
    } else {
      techInterviewState._ideHintLevel = (techInterviewState._ideHintLevel || 0) + 1;
    }
    rerenderTiPreservingScroll();
    return true;
  }

  const tiJumpDueBtn = e.target.closest('[data-ti-jump-due]');
  if (tiJumpDueBtn) {
    const raw = String(tiJumpDueBtn.getAttribute('data-ti-jump-due') || '');
    const parts = raw.split(':');
    const stId = parts[0] || '';
    const stepIdx = Math.max(0, parseInt(parts[1] || '0', 10) || 0);
    if (stId) {
      techInterviewState.activeMode = 'tech';
      techInterviewState.subView = 'lesson';
      techInterviewState.lessonStageId = stId;
      techInterviewState.lessonStepIdx = stepIdx;
      techInterviewState.lessonSectionIdx = 0;
      techInterviewState.lessonChunkIdx = 0;
      techInterviewState.cardFlipped = false;
      saveTechInterviewState(techInterviewState);
      playSound('tick');
      if (location.hash !== '#/mock/tech') {
        location.hash = '#/mock/tech';
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        renderTiTopInstant();
      }
    }
    return true;
  }

  const tiTheoryReviewBtn = e.target.closest('[data-ti-theory-review]');
  if (tiTheoryReviewBtn) {
    const action = tiTheoryReviewBtn.getAttribute('data-ti-theory-review') || 'done';
    const theoryKey = tiTheoryReviewBtn.getAttribute('data-ti-theory-key') || '';
    resolveTechTheorySrsReview(techInterviewState, theoryKey, action);
    const stObj =
      TECH_INTERVIEW_STAGES.find((s) => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    if (techInterviewState._fromSrsQueue) {
      playSound(action === 'done' ? 'success' : 'tick');
      advanceTechSrsStream(techInterviewState);
      return true;
    }
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.lessonSectionIdx = 0;
    techInterviewState.lessonChunkIdx = 0;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    playSound(action === 'done' ? 'success' : 'tick');
    renderTiTopInstant();
    return true;
  }
  return false;
}

export function handleClickGroup60(e) {
  const tiSrsRateBtn = e.target.closest('[data-ti-srs-rate]');
  if (tiSrsRateBtn) {
    if (tiSrsRateBtn.disabled) return true;
    const parentGrid = tiSrsRateBtn.closest('.ti-srs-rate-grid');
    if (parentGrid) {
      parentGrid.querySelectorAll('.ti-srs-rate-btn').forEach((b) => {
        b.disabled = true;
      });
    }
    const grade = tiSrsRateBtn.getAttribute('data-ti-srs-rate') || 'good';
    const itemKey = tiSrsRateBtn.getAttribute('data-ti-srs-key') || '';
    const itemType = tiSrsRateBtn.getAttribute('data-ti-srs-type') || '';
    const cardId = tiSrsRateBtn.getAttribute('data-card-id') || '';
    const taskId = tiSrsRateBtn.getAttribute('data-task-id') || '';
    const entry = recordTechTurboSrs(techInterviewState, itemKey, grade, itemType);
    if (entry && entry._locked) {
      if (showToast) {
        const remText = formatTiTurboInterval(Math.max(60000, Number(entry.nextDue) - Date.now()));
        showToast(`Оценка уже выставлена · повтор через ${remText}`, 'info');
      }
      render();
      return true;
    }
    const inFreeTasks = techInterviewState.subView === 'tasks';
    let fbStageId = '';
    let fbTheoryIdx = -1;
    let stObj = null;
    let steps = [];
    let curIdx = 0;
    if (inFreeTasks && taskId) {
      const taskMeta = getAllTechInterviewTasksMeta().find((x) => x.taskId === Number(taskId)) || null;
      fbStageId = taskMeta ? taskMeta.stageId : '';
      fbTheoryIdx = taskMeta ? taskMeta.theoryIdx : -1;
    } else {
      stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
      steps = getTechLessonSteps(stObj);
      curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
      const curStep = steps[curIdx] || null;
      fbStageId = (curStep && curStep.stageId) || (stObj && stObj.id) || '';
      fbTheoryIdx = curStep && typeof curStep.theoryIdx === 'number' ? curStep.theoryIdx : -1;
    }
    let theorySync = null;
    if (itemType === 'card' && cardId) {
      techInterviewState.knownCards = techInterviewState.knownCards || {};
      techInterviewState.knownCards[cardId] = grade !== 'again';
      theorySync = syncTechTheorySrsFromCardRating(techInterviewState, cardId, grade, fbStageId, fbTheoryIdx);
    } else if (itemType === 'task' && taskId) {
      theorySync = syncTechTheorySrsFromTaskEvent(techInterviewState, taskId, grade, fbStageId, fbTheoryIdx);
    }
    if (entry) {
      const ivText = formatTiTurboInterval(entry.intervalMs);
      const extraNote = theorySync && theorySync.newlyTriggered ? ' · Конспект добавлен на разбор' : '';
      showToast(`Турбо SRS: повтор через ${ivText}${extraNote}`, grade === 'again' ? 'info' : 'success');
    }
    playSound(grade === 'good' || grade === 'easy' ? 'success' : 'tick');
    if (inFreeTasks) {
      const pool = getFilteredTechInterviewTasks(techInterviewState);
      if (pool.length > 1) {
        const pos = pool.findIndex((x) => x.taskId === Number(taskId));
        const nextTask = pool[(pos + 1) % pool.length];
        if (nextTask) techInterviewState.activeTaskId = nextTask.taskId;
      }
      saveTechInterviewState(techInterviewState);
      renderTiTopInstant();
      return true;
    }
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    if (techInterviewState._fromSrsQueue) {
      advanceTechSrsStream(techInterviewState);
      return true;
    }
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.lessonSectionIdx = 0;
    techInterviewState.lessonChunkIdx = 0;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    renderTiTopInstant();
    return true;
  }
  return false;
}
