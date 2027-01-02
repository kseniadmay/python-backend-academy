import { TECH_INTERVIEW_STAGES } from '../../data/chunks_bridge.js';
import { playSound } from '../core/audio.js';
import { renderHtml, trustedNoteHtml } from '../core/html.js';
import { saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, sessionViewState, state } from '../core/store.js';
import { renderTiTopInstant, rerenderTiPreservingScroll } from '../core/sync.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import {
  formatTiTurboInterval,
  getTechLessonSteps,
  resolveTechTheorySrsReview,
} from '../domain/tech_interview_helpers.js';
import {
  getAllTechInterviewTasksMeta,
  getFilteredTechInterviewTasks,
  getTechLessonResumeStepIdx,
  syncTechLessonProgressOnAdvance,
} from '../domain/tech_interview_lessons.js';
import {
  hasTechTheoryErrorTrigger,
  recordTechTurboSrs,
  saveTechInterviewState,
  syncTechTheorySrsFromCardRating,
} from '../domain/tech_interview_srs.js';
import {
  advanceTechSrsStream,
  collectTechTurboSrsDue,
  resetInterviewToPathRoot,
  syncTechTheorySrsFromTaskEvent,
} from '../domain/tech_interview_sync.js';
import { awardXp } from '../domain/tracks_gamification.js';
import { getTechTheorySectionChunks, resolveTechTheoryBeads } from '../ui/chunking.js';
import { showToast } from '../ui/effects.js';
import { renderNav } from '../ui/navigation.js';
import { closeMobileDrawer } from '../ui/navigation_chrome.js';
import { renderLazyTechTheoryReviewDockHTML as buildTechTheoryReviewDockHTML } from '../views/lazy_views.js';
import { render } from '../views/router.js';
import { executeIdeTaskRun } from './ide_run_helper.js';
import { followNoteChunkScroll } from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewSubviewClick(e) {
  const screeningModeBtn = e.target.closest('[data-screening-mode]');
  if (screeningModeBtn) {
    e.preventDefault();
    const nextMode = screeningModeBtn.getAttribute('data-screening-mode') === 'tech' ? 'tech' : 'hr';
    if (resetInterviewToPathRoot) {
      resetInterviewToPathRoot(nextMode);
    } else if (sessionViewState.techInterview) {
      const tiInit = sessionViewState.techInterview;
      Object.assign(tiInit, { activeMode: nextMode, subView: 'path', sprintFinished: false });
      saveTechInterviewState(tiInit);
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
  const ti = sessionViewState.techInterview;
  if (!ti) return false;
  if (tiSubviewBtn) {
    const nextSv = tiSubviewBtn.getAttribute('data-ti-subview');
    ti.subView = nextSv === 'cards' || nextSv === 'tasks' || nextSv === 'lesson' || nextSv === 'srs' ? nextSv : 'path';
    if (ti.subView === 'path') {
      ti._fromSrsQueue = false;
      ti._srsStreamTotal = 0;
    }
    ti.sprintFinished = false;
    saveTechInterviewState(ti);
    playSound('tick');
    render();
    return true;
  }

  if (e.target.closest('[data-ti-toggle-srs-drawer]')) {
    ti._srsDrawerOpen = !ti._srsDrawerOpen;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  if (e.target.closest('[data-ti-start-srs-stream]')) {
    const info = collectTechTurboSrsDue(ti);
    ti._srsStreamTotal = Math.max(1, info.due.length);
    ti._srsDrawerOpen = false;
    playSound('tick');
    advanceTechSrsStream(ti);
    return true;
  }

  const tiOpenTasksBtn = e.target.closest('[data-ti-open-tasks]');
  if (tiOpenTasksBtn) {
    const flt = tiOpenTasksBtn.getAttribute('data-ti-open-tasks') || 'all';
    const openTasksView = () => {
      ti.subView = 'tasks';
      ti.tasksFilter = flt;
      ti._tasksFiltersOpen = false;
      ti._fromSrsQueue = false;
      const pool = getFilteredTechInterviewTasks(ti);
      if (!pool.some((x) => x.taskId === ti.activeTaskId)) {
        const firstTodo = pool.find((x) => !x.solved) || pool[0] || null;
        ti.activeTaskId = firstTodo ? firstTodo.taskId : null;
      }
      saveTechInterviewState(ti);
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
    ti._tasksFiltersOpen = !ti._tasksFiltersOpen;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewTaskPickerClick(e) {
  if (!sessionViewState.techInterview) return false;
  const tiTasksFilterBtn = e.target.closest('[data-ti-tasks-filter]');
  if (tiTasksFilterBtn) {
    const nextFlt = tiTasksFilterBtn.getAttribute('data-ti-tasks-filter') || 'all';
    sessionViewState.techInterview.tasksFilter = nextFlt;
    const ti = sessionViewState.techInterview;
    const pool = getFilteredTechInterviewTasks(ti);
    if (!pool.some((x) => x.taskId === ti.activeTaskId)) {
      const firstTodo = pool.find((x) => !x.solved) || pool[0] || null;
      ti.activeTaskId = firstTodo ? firstTodo.taskId : null;
    }
    saveTechInterviewState(sessionViewState.techInterview);
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  const tiTasksPickBtn = e.target.closest('[data-ti-tasks-pick]');
  if (tiTasksPickBtn) {
    const tid = parseInt(tiTasksPickBtn.getAttribute('data-ti-tasks-pick') || '', 10);
    if (!Number.isNaN(tid)) {
      sessionViewState.techInterview.activeTaskId = tid;
      sessionViewState.techInterview._tasksFiltersOpen = false;
      saveTechInterviewState(sessionViewState.techInterview);
      playSound('tick');
      renderTiTopInstant();
    }
    return true;
  }

  if (e.target.closest('[data-ti-tasks-next]')) {
    const pool = getFilteredTechInterviewTasks(sessionViewState.techInterview);
    if (pool.length <= 1) {
      sessionViewState.techInterview.subView = 'path';
      saveTechInterviewState(sessionViewState.techInterview);
      playSound('tick');
      renderTiTopInstant();
      return true;
    }
    const curActiveTaskId = sessionViewState.techInterview.activeTaskId;
    const curIdx = pool.findIndex((x) => x.taskId === curActiveTaskId);
    const nextItem = pool[(curIdx + 1) % pool.length];
    sessionViewState.techInterview.activeTaskId = nextItem ? nextItem.taskId : pool[0].taskId;
    saveTechInterviewState(sessionViewState.techInterview);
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
    const ti = sessionViewState.techInterview;
    /** @param {number} stepIdx */
    const openAtStep = (stepIdx) => {
      ti.subView = 'lesson';
      ti.lessonStageId = stObj.id;
      ti.lessonStepIdx = Math.max(0, stepIdx);
      ti.lessonSectionIdx = 0;
      ti.lessonChunkIdx = 0;
      ti.cardFlipped = false;
      ti._fromSrsQueue = fromSrsQueue;
      if (fromSrsQueue) {
        const curDue = collectTechTurboSrsDue(ti);
        ti._srsStreamTotal = Math.max(1, curDue.due.length);
        ti._srsDrawerOpen = false;
      } else {
        ti._srsStreamTotal = 0;
      }
      saveTechInterviewState(ti);
      playSound('tick');
      render();
    };
    if (explicitTaskId && !Number.isNaN(parseInt(explicitTaskId, 10))) {
      const targetTid = parseInt(explicitTaskId, 10);
      const jumpToTask = () => {
        const stepsNow = getTechLessonSteps(stObj);
        const foundIdx = stepsNow.findIndex((s) => s.type === 'ide_task' && s.task && Number(s.task.id) === targetTid);
        openAtStep(foundIdx >= 0 ? foundIdx : getTechLessonResumeStepIdx(stObj, sessionViewState.techInterview));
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
      explicitStep !== null && !Number.isNaN(parseInt(explicitStep, 10))
        ? parseInt(explicitStep, 10)
        : getTechLessonResumeStepIdx(stObj, sessionViewState.techInterview);
    openAtStep(targetStep);
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewLessonNavClick(e) {
  if (!sessionViewState.techInterview) return false;
  const tiIdeRetryBtn = e.target.closest('[data-ti-ide-retry]');
  if (tiIdeRetryBtn) {
    playSound('tick');
    sessionViewState.techInterview._ideAutoLoadAttempted = false;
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
    const idx = parseInt(tiLessonGotoBtn.getAttribute('data-ti-lesson-goto') || '', 10);
    const secAttr = tiLessonGotoBtn.getAttribute('data-ti-section-idx');
    const secIdx = secAttr !== null ? parseInt(secAttr, 10) : 0;
    if (!Number.isNaN(idx)) {
      sessionViewState.techInterview.lessonStepIdx = Math.max(0, idx);
      sessionViewState.techInterview.lessonSectionIdx = !Number.isNaN(secIdx) && secIdx >= 0 ? secIdx : 0;
      sessionViewState.techInterview.lessonChunkIdx = 0;
      sessionViewState.techInterview.cardFlipped = false;
      saveTechInterviewState(sessionViewState.techInterview);
      playSound('tick');
      renderTiTopInstant();
    }
    return true;
  }

  const tiNextSectionBtn = e.target.closest('[data-ti-theory-next-section]');
  if (tiNextSectionBtn) {
    const nextSec = parseInt(tiNextSectionBtn.getAttribute('data-ti-theory-next-section') || '', 10);
    const tiStageId = sessionViewState.techInterview.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const stepIdx = Math.max(0, Math.min(steps.length - 1, Number(sessionViewState.techInterview.lessonStepIdx) || 0));
    const curStep = steps[stepIdx];
    if (curStep && curStep.type === 'theory' && !Number.isNaN(nextSec)) {
      const prevSec = Math.max(0, Number(sessionViewState.techInterview.lessonSectionIdx) || 0);
      sessionViewState.techInterview.readTheorySections = sessionViewState.techInterview.readTheorySections || {};
      sessionViewState.techInterview.readTheorySections[`${stObj.id}:${curStep.theoryIdx}:${prevSec}`] = true;
      sessionViewState.techInterview.lessonSectionIdx = Math.max(0, nextSec);
      sessionViewState.techInterview.lessonChunkIdx = 0;
      saveTechInterviewState(sessionViewState.techInterview);
      playSound('tick');
      renderTiTopInstant();
    }
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewChunkMoreClick(e) {
  if (!sessionViewState.techInterview) return false;
  if (e.target.closest('[data-ti-theory-chunk-more]')) {
    const tiStageId = sessionViewState.techInterview.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const stepIdx = Math.max(0, Math.min(steps.length - 1, Number(sessionViewState.techInterview.lessonStepIdx) || 0));
    const curStep = steps[stepIdx];
    if (curStep && curStep.type === 'theory') {
      const theorySections = resolveTechTheoryBeads(curStep);
      const curSecIdx = Math.min(
        Math.max(0, Number(sessionViewState.techInterview.lessonSectionIdx) || 0),
        Math.max(0, theorySections.length - 1)
      );
      const secMeta = getTechTheorySectionChunks(theorySections[curSecIdx], curStep.title);
      const sectionChunks = secMeta.chunks;
      const totalChunks = Math.max(1, sectionChunks.length);
      const nextChunkIdx = Math.min(totalChunks - 1, (Number(sessionViewState.techInterview.lessonChunkIdx) || 0) + 1);
      sessionViewState.techInterview.lessonChunkIdx = nextChunkIdx;
      saveTechInterviewState(sessionViewState.techInterview);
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
        renderHtml(newChunkEl, trustedNoteHtml(sectionChunks[nextChunkIdx] || ''));
        feedEl.appendChild(newChunkEl);

        if (nextChunkIdx + 1 >= totalChunks) {
          const hasMoreSections = curSecIdx + 1 < theorySections.length;
          const theorySrsKey = `theory:${stObj.id}:${curStep.theoryIdx}`;
          const theoryEntry = sessionViewState.techInterview.srs?.[theorySrsKey]
            ? sessionViewState.techInterview.srs[theorySrsKey]
            : null;
          if (!hasMoreSections && hasTechTheoryErrorTrigger(theoryEntry)) {
            const holder = document.createElement('div');
            renderHtml(holder, trustedNoteHtml(buildTechTheoryReviewDockHTML(theorySrsKey)));
            if (ctaBtn.parentNode) ctaBtn.replaceWith(...Array.from(holder.childNodes));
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
    if (sessionViewState.techInterview._fromSrsQueue) {
      const info = collectTechTurboSrsDue(sessionViewState.techInterview);
      const curStId = sessionViewState.techInterview.lessonStageId;
      const curStepIdx = Number(sessionViewState.techInterview.lessonStepIdx) || 0;
      const alt = info.due.find((x) => !(x.stageId === curStId && x.stepIdx === curStepIdx)) || null;
      if (alt) {
        sessionViewState.techInterview.lessonStageId = alt.stageId;
        sessionViewState.techInterview.lessonStepIdx = Math.max(0, alt.stepIdx);
        sessionViewState.techInterview.lessonSectionIdx = 0;
        sessionViewState.techInterview.lessonChunkIdx = 0;
        sessionViewState.techInterview.cardFlipped = false;
        saveTechInterviewState(sessionViewState.techInterview);
        playSound('tick');
        renderTiTopInstant();
        return true;
      }
      advanceTechSrsStream(sessionViewState.techInterview);
      return true;
    }
    const tiNextStageId = sessionViewState.techInterview.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiNextStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(sessionViewState.techInterview.lessonStepIdx) || 0));
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(sessionViewState.techInterview, stObj, steps, curIdx, nextIdx);
    sessionViewState.techInterview.lessonStepIdx = nextIdx;
    sessionViewState.techInterview.lessonSectionIdx = 0;
    sessionViewState.techInterview.lessonChunkIdx = 0;
    sessionViewState.techInterview.cardFlipped = false;
    saveTechInterviewState(sessionViewState.techInterview);
    playSound('tick');
    renderTiTopInstant();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewIdeRunClick(e) {
  if (!sessionViewState.techInterview) return false;
  const tiIdeRunBtn = e.target.closest('[data-ti-ide-run]');
  if (tiIdeRunBtn) {
    const tid = parseInt(tiIdeRunBtn.getAttribute('data-ti-ide-run') || '', 10);
    const tObj = IDE_TASKS_BY_ID !== undefined ? IDE_TASKS_BY_ID[tid] : null;
    if (tObj) {
      const ed = document.getElementById('ti-ide-editor');
      const code = ed && typeof ed.value === 'string' ? ed.value : tObj.initialCode || '';
      saveIdeDraft(tid, code);
      const isSameTask = sessionViewState.techInterview._ideRunTaskId === tid;
      if (!isSameTask) {
        sessionViewState.techInterview._ideFailedAttempts = 0;
        sessionViewState.techInterview._ideHintLevel = 0;
      }
      executeIdeTaskRun({
        runnerKey: 'ti',
        taskObj: tObj,
        code,
        logScope: 'events/click_tech_interview',
        onStart: () => {
          if (!sessionViewState.techInterview) return;
          sessionViewState.techInterview._ideRunTaskId = tid;
          sessionViewState.techInterview._ideRunStatus = 'running';
          sessionViewState.techInterview._ideRunOutput = '';
          sessionViewState.techInterview._ideDrawerTab = 'tests';
          sessionViewState.techInterview._ideConsoleCollapsed = false;
          rerenderTiPreservingScroll();
        },
        isStillActive: () =>
          Boolean(sessionViewState.techInterview && sessionViewState.techInterview._ideRunTaskId === tid),
        onResult: (res) => {
          if (!sessionViewState.techInterview) return;
          sessionViewState.techInterview._ideRunTaskId = tid;
          sessionViewState.techInterview._ideRunStatus = res.passed ? 'pass' : 'fail';
          sessionViewState.techInterview._ideRunOutput = res.output || '';
          if (res.passed) {
            recordTaskSrsReview(tid, {
              failedAttempts: Number(sessionViewState.techInterview._ideFailedAttempts) || 0,
              usedHelp: Number(sessionViewState.techInterview._ideHintLevel) >= 2,
            });
            sessionViewState.techInterview._ideFailedAttempts = 0;
            sessionViewState.techInterview._ideHintLevel = 0;
            setIdeTaskSolved(tid, code);
            awardXp(25);
            saveState(state);
            playSound('success');
            renderNav();
          } else {
            sessionViewState.techInterview._ideFailedAttempts =
              (Number(sessionViewState.techInterview._ideFailedAttempts) || 0) + 1;
            playSound('error');
          }
          rerenderTiPreservingScroll();
        },
        onError: () => {
          if (!sessionViewState.techInterview) return;
          sessionViewState.techInterview._ideRunStatus = 'fail';
          sessionViewState.techInterview._ideRunOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
          rerenderTiPreservingScroll();
        },
      });
    }
    return true;
  }

  const tiIdeResetBtn = e.target.closest('[data-ti-ide-reset]');
  if (tiIdeResetBtn) {
    const tid = parseInt(tiIdeResetBtn.getAttribute('data-ti-ide-reset') || '', 10);
    const tObj = IDE_TASKS_BY_ID !== undefined ? IDE_TASKS_BY_ID[tid] : null;
    if (tObj) {
      saveIdeDraft(tid, tObj.initialCode || '');
      sessionViewState.techInterview._ideRunTaskId = tid;
      sessionViewState.techInterview._ideRunStatus = null;
      sessionViewState.techInterview._ideRunOutput = '';
      rerenderTiPreservingScroll();
    }
    return true;
  }

  const tiDrawerTabBtn = e.target.closest('[data-ti-drawer-tab]');
  if (tiDrawerTabBtn) {
    const nextTab = tiDrawerTabBtn.getAttribute('data-ti-drawer-tab') || 'tests';
    const curTab = sessionViewState.techInterview._ideDrawerTab || 'tests';
    const curCol =
      sessionViewState.techInterview._ideConsoleCollapsed === undefined ||
      sessionViewState.techInterview._ideConsoleCollapsed === null
        ? !sessionViewState.techInterview._ideRunStatus
        : !!sessionViewState.techInterview._ideConsoleCollapsed;
    if (!curCol && curTab === nextTab) {
      sessionViewState.techInterview._ideConsoleCollapsed = true;
    } else {
      sessionViewState.techInterview._ideDrawerTab = nextTab;
      sessionViewState.techInterview._ideConsoleCollapsed = false;
    }
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }

  const tiConsoleToggleBtn = e.target.closest('[data-ti-console-toggle]');
  if (tiConsoleToggleBtn) {
    const curCol =
      sessionViewState.techInterview._ideConsoleCollapsed === undefined ||
      sessionViewState.techInterview._ideConsoleCollapsed === null
        ? !sessionViewState.techInterview._ideRunStatus
        : !!sessionViewState.techInterview._ideConsoleCollapsed;
    sessionViewState.techInterview._ideConsoleCollapsed = !curCol;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewHintAndDueClick(e) {
  if (!sessionViewState.techInterview) return false;
  const tiIdeHintBtn = e.target.closest('[data-ti-ide-hint]');
  if (tiIdeHintBtn) {
    const tid = parseInt(tiIdeHintBtn.getAttribute('data-ti-ide-hint') || '', 10);
    if (sessionViewState.techInterview._ideRunTaskId !== tid) {
      sessionViewState.techInterview._ideRunTaskId = tid;
      sessionViewState.techInterview._ideHintLevel = 1;
    } else {
      sessionViewState.techInterview._ideHintLevel = (Number(sessionViewState.techInterview._ideHintLevel) || 0) + 1;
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
      sessionViewState.techInterview.activeMode = 'tech';
      sessionViewState.techInterview.subView = 'lesson';
      sessionViewState.techInterview.lessonStageId = stId;
      sessionViewState.techInterview.lessonStepIdx = stepIdx;
      sessionViewState.techInterview.lessonSectionIdx = 0;
      sessionViewState.techInterview.lessonChunkIdx = 0;
      sessionViewState.techInterview.cardFlipped = false;
      saveTechInterviewState(sessionViewState.techInterview);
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
    resolveTechTheorySrsReview(sessionViewState.techInterview, theoryKey, action);
    const tiRevStageId = sessionViewState.techInterview.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiRevStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(sessionViewState.techInterview.lessonStepIdx) || 0));
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(sessionViewState.techInterview, stObj, steps, curIdx, nextIdx);
    if (sessionViewState.techInterview._fromSrsQueue) {
      playSound(action === 'done' ? 'success' : 'tick');
      advanceTechSrsStream(sessionViewState.techInterview);
      return true;
    }
    sessionViewState.techInterview.lessonStepIdx = nextIdx;
    sessionViewState.techInterview.lessonSectionIdx = 0;
    sessionViewState.techInterview.lessonChunkIdx = 0;
    sessionViewState.techInterview.cardFlipped = false;
    saveTechInterviewState(sessionViewState.techInterview);
    playSound(action === 'done' ? 'success' : 'tick');
    renderTiTopInstant();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewSrsRateClick(e) {
  if (!sessionViewState.techInterview) return false;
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
    const entry = recordTechTurboSrs(sessionViewState.techInterview, itemKey, grade, itemType);
    if (entry?._locked) {
      if (showToast) {
        const remText = formatTiTurboInterval(Math.max(60000, Number(entry.nextDue) - Date.now()));
        showToast(`Оценка уже выставлена · повтор через ${remText}`, 'info');
      }
      render();
      return true;
    }
    const inFreeTasks = sessionViewState.techInterview.subView === 'tasks';
    let fbStageId = '';
    let fbTheoryIdx = -1;
    /** @type {import('../types.d.ts').TechInterviewStageObj | null} */
    let stObj = null;
    /** @type {import('../types.d.ts').TechLessonStep[]} */
    let steps = [];
    let curIdx = 0;
    if (inFreeTasks && taskId) {
      const taskMeta = getAllTechInterviewTasksMeta().find((x) => x.taskId === Number(taskId)) || null;
      fbStageId = taskMeta ? taskMeta.stageId : '';
      fbTheoryIdx = taskMeta ? taskMeta.theoryIdx : -1;
    } else {
      const tiRateStageId = sessionViewState.techInterview.lessonStageId;
      stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiRateStageId) || TECH_INTERVIEW_STAGES[0];
      steps = getTechLessonSteps(stObj);
      curIdx = Math.max(0, Math.min(steps.length - 1, Number(sessionViewState.techInterview.lessonStepIdx) || 0));
      const curStep = steps[curIdx] || null;
      fbStageId = curStep?.stageId || stObj?.id || '';
      fbTheoryIdx = curStep && typeof curStep.theoryIdx === 'number' ? curStep.theoryIdx : -1;
    }
    /** @type {{ triggered: boolean, newlyTriggered: boolean, healed: boolean, theoryKey: string } | null} */
    let theorySync = null;
    if (itemType === 'card' && cardId) {
      sessionViewState.techInterview.knownCards = sessionViewState.techInterview.knownCards || {};
      sessionViewState.techInterview.knownCards[cardId] = grade !== 'again';
      theorySync = syncTechTheorySrsFromCardRating(
        sessionViewState.techInterview,
        cardId,
        grade,
        fbStageId,
        fbTheoryIdx
      );
    } else if (itemType === 'task' && taskId) {
      theorySync = syncTechTheorySrsFromTaskEvent(
        sessionViewState.techInterview,
        taskId,
        grade,
        fbStageId,
        fbTheoryIdx
      );
    }
    if (entry) {
      const ivText = formatTiTurboInterval(entry.intervalMs || 0);
      const extraNote = theorySync?.newlyTriggered ? ' · Конспект добавлен на разбор' : '';
      showToast(`Турбо SRS: повтор через ${ivText}${extraNote}`, grade === 'again' ? 'info' : 'success');
    }
    playSound(grade === 'good' || grade === 'easy' ? 'success' : 'tick');
    if (inFreeTasks) {
      const pool = getFilteredTechInterviewTasks(sessionViewState.techInterview);
      if (pool.length > 1) {
        const pos = pool.findIndex((x) => x.taskId === Number(taskId));
        const nextTask = pool[(pos + 1) % pool.length];
        if (nextTask) sessionViewState.techInterview.activeTaskId = nextTask.taskId;
      }
      saveTechInterviewState(sessionViewState.techInterview);
      renderTiTopInstant();
      return true;
    }
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(sessionViewState.techInterview, stObj, steps, curIdx, nextIdx);
    if (sessionViewState.techInterview._fromSrsQueue) {
      advanceTechSrsStream(sessionViewState.techInterview);
      return true;
    }
    sessionViewState.techInterview.lessonStepIdx = nextIdx;
    sessionViewState.techInterview.lessonSectionIdx = 0;
    sessionViewState.techInterview.lessonChunkIdx = 0;
    sessionViewState.techInterview.cardFlipped = false;
    saveTechInterviewState(sessionViewState.techInterview);
    renderTiTopInstant();
    return true;
  }
  return false;
}
