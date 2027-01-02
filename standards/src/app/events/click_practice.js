import { HR_NOTES, HR_PRACTICE_TASKS } from '../../data/chunks_bridge.js';
import { playSound } from '../core/audio.js';
import { renderHtml, trustedNoteHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { getFastPythonRunner } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { mockInterviewState, pySkillViewState, state } from '../core/store.js';
import { syncActiveEditorDrafts } from '../domain/editor_drafts.js';
import { getHrNoteFinalActionMeta } from '../domain/tech_interview_lessons.js';
import { getHrNotesOrderedList, propagateHrNoteReadToAcademy } from '../domain/tech_interview_srs.js';
import { ALL_NOTES_COMBINED } from '../domain/tracks.js';
import { awardXp } from '../domain/tracks_gamification.js';
import { getTechTheorySectionChunks, resolveTechTheoryBeads } from '../ui/chunking.js';
import { getStepDefaultScratchpadCode } from '../ui/zen_ide.js';
import { render } from '../views/router.js';
import { followNoteChunkScroll } from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleLabScratchpadRunClick(e) {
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

      const srcCode = String(ta.value || '');
      getFastPythonRunner({ forcePyodide: /\bsqlite3\b/.test(srcCode) })
        .then((runner) => {
          let buf = '';
          runner.setStdout({
            /** @param {string} s */
            batched: function (s) {
              buf += s + '\n';
            },
          });
          runner.setStderr({
            /** @param {string} s */
            batched: function (s) {
              buf += s + '\n';
            },
          });
          try {
            runner.runPython(srcCode);
          } catch (err) {
            buf += String(err);
          }
          out.textContent = buf.trim() || '(программа ничего не вывела)';
          awardXp(5);
        })
        .catch((err) => {
          logRuntimeWarning('events/click_practice', err);
          out.textContent = 'Ошибка запуска: ' + String(err);
        })
        .finally(() => {
          labRunBtn.removeAttribute('disabled');
        });
    }

    return true;
  }

  if (e.target.closest('[data-copy-lab-code]')) {
    const ta = document.getElementById('skill-lab-scratchpad');

    if (ta && navigator.clipboard) {
      navigator.clipboard.writeText(ta.value || '');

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

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleLabCodeResetClick(e) {
  if (e.target.closest('[data-reset-lab-code]')) {
    const ta = document.getElementById('skill-lab-scratchpad');

    if (ta && pySkillViewState?.sid) {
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

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleHrPathNoteNavigationClick(e) {
  // Mock Interview Simulator actions

  // HR Sprint War Room actions
  // HR Sprint Full-Cycle Actions
  const hrPathNote = e.target.closest('[data-hr-path-open-note]');
  if (hrPathNote) {
    const targetNoteId = hrPathNote.getAttribute('data-hr-path-open-note') || '';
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
    const targetSec = parseInt(hrSecBead.getAttribute('data-hr-note-section-idx') || '', 10);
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
    const nextSec = parseInt(hrNextSecBtn.getAttribute('data-hr-note-next-section') || '', 10);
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
    mockInterviewState.hrTermFilter = hrPathCards.getAttribute('data-hr-path-open-cards') || 'all';
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrSubTab = 'terms';
    render();
    return true;
  }

  const hrOpenAllTasks = e.target.closest('[data-hr-open-all-tasks]');
  if (hrOpenAllTasks) {
    const solvedMap = state?.hrSolvedTasks ? state.hrSolvedTasks : {};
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

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleHrNoteCompletionAndChunkClick(e) {
  const hrNoteDoneBtn = e.target.closest('[data-hr-toggle-note-done]');
  if (hrNoteDoneBtn) {
    const nid = hrNoteDoneBtn.getAttribute('data-hr-toggle-note-done') || '';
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
      renderHtml(newChunkEl, trustedNoteHtml(sectionChunks[nextChunkIdx] || ''));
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
