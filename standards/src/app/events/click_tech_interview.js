import { TECH_INTERVIEW_STAGES } from '../../data/chunks_bridge.js';
import { playSound } from '../core/audio.js';
import { renderHtml, trustedNoteHtml } from '../core/html.js';
import { saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, state, techInterviewState } from '../core/store.js';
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
/** @param {any} e */
export function handleTechInterviewSubviewClick(e) {
  const screeningModeBtn = e.target.closest('[data-screening-mode]');
  if (screeningModeBtn) {
    e.preventDefault();
    const nextMode = screeningModeBtn.getAttribute('data-screening-mode') === 'tech' ? 'tech' : 'hr';
    if (resetInterviewToPathRoot) {
      resetInterviewToPathRoot(nextMode);
    } else if (techInterviewState) {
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
  if (!techInterviewState) return false;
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
    const ti = techInterviewState;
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
    techInterviewState._tasksFiltersOpen = !techInterviewState._tasksFiltersOpen;
    playSound('tick');
    rerenderTiPreservingScroll();
    return true;
  }
  return false;
}

/** @param {any} e */
export function handleTechInterviewTaskPickerClick(e) {
  if (!techInterviewState) return false;
  const tiTasksFilterBtn = e.target.closest('[data-ti-tasks-filter]');
  if (tiTasksFilterBtn) {
    const nextFlt = tiTasksFilterBtn.getAttribute('data-ti-tasks-filter') || 'all';
    techInterviewState.tasksFilter = nextFlt;
    const ti = techInterviewState;
    const pool = getFilteredTechInterviewTasks(ti);
    if (!pool.some((x) => x.taskId === ti.activeTaskId)) {
      const firstTodo = pool.find((x) => !x.solved) || pool[0] || null;
      ti.activeTaskId = firstTodo ? firstTodo.taskId : null;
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
    const curActiveTaskId = techInterviewState.activeTaskId;
    const curIdx = pool.findIndex((x) => x.taskId === curActiveTaskId);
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
    const ti = techInterviewState;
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

/** @param {any} e */
export function handleTechInterviewLessonNavClick(e) {
  if (!techInterviewState) return false;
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
    const tiStageId = techInterviewState.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiStageId) || TECH_INTERVIEW_STAGES[0];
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

/** @param {any} e */
export function handleTechInterviewChunkMoreClick(e) {
  if (!techInterviewState) return false;
  if (e.target.closest('[data-ti-theory-chunk-more]')) {
    const tiStageId = techInterviewState.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiStageId) || TECH_INTERVIEW_STAGES[0];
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
        renderHtml(newChunkEl, trustedNoteHtml(sectionChunks[nextChunkIdx] || ''));
        feedEl.appendChild(newChunkEl);

        if (nextChunkIdx + 1 >= totalChunks) {
          const hasMoreSections = curSecIdx + 1 < theorySections.length;
          const theorySrsKey = `theory:${stObj.id}:${curStep.theoryIdx}`;
          const theoryEntry =
            techInterviewState.srs && techInterviewState.srs[theorySrsKey]
              ? techInterviewState.srs[theorySrsKey]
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
    const tiNextStageId = techInterviewState.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiNextStageId) || TECH_INTERVIEW_STAGES[0];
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

/** @param {any} e */
export function handleTechInterviewIdeRunClick(e) {
  if (!techInterviewState) return false;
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
      executeIdeTaskRun({
        runnerKey: 'ti',
        taskObj: tObj,
        code,
        logScope: 'events/click_tech_interview',
        onStart: () => {
          if (!techInterviewState) return;
          techInterviewState._ideRunTaskId = tid;
          techInterviewState._ideRunStatus = 'running';
          techInterviewState._ideRunOutput = '';
          techInterviewState._ideDrawerTab = 'tests';
          techInterviewState._ideConsoleCollapsed = false;
          rerenderTiPreservingScroll();
        },
        isStillActive: () => Boolean(techInterviewState && techInterviewState._ideRunTaskId === tid),
        onResult: (res) => {
          if (!techInterviewState) return;
          techInterviewState._ideRunTaskId = tid;
          techInterviewState._ideRunStatus = res.passed ? 'pass' : 'fail';
          techInterviewState._ideRunOutput = res.output || '';
          if (res.passed) {
            recordTaskSrsReview(tid, {
              failedAttempts: Number(techInterviewState._ideFailedAttempts) || 0,
              usedHelp: Number(techInterviewState._ideHintLevel) >= 2,
            });
            techInterviewState._ideFailedAttempts = 0;
            techInterviewState._ideHintLevel = 0;
            setIdeTaskSolved(tid, code);
            awardXp(25);
            saveState(state);
            playSound('success');
            renderNav();
          } else {
            techInterviewState._ideFailedAttempts = (Number(techInterviewState._ideFailedAttempts) || 0) + 1;
            playSound('error');
          }
          rerenderTiPreservingScroll();
        },
        onError: () => {
          if (!techInterviewState) return;
          techInterviewState._ideRunStatus = 'fail';
          techInterviewState._ideRunOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
          rerenderTiPreservingScroll();
        },
      });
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

/** @param {any} e */
export function handleTechInterviewHintAndDueClick(e) {
  if (!techInterviewState) return false;
  const tiIdeHintBtn = e.target.closest('[data-ti-ide-hint]');
  if (tiIdeHintBtn) {
    const tid = parseInt(tiIdeHintBtn.getAttribute('data-ti-ide-hint'), 10);
    if (techInterviewState._ideRunTaskId !== tid) {
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideHintLevel = 1;
    } else {
      techInterviewState._ideHintLevel = (Number(techInterviewState._ideHintLevel) || 0) + 1;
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
    const tiRevStageId = techInterviewState.lessonStageId;
    const stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiRevStageId) || TECH_INTERVIEW_STAGES[0];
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

/** @param {any} e */
export function handleTechInterviewSrsRateClick(e) {
  if (!techInterviewState) return false;
  const tiSrsRateBtn = e.target.closest('[data-ti-srs-rate]');
  if (tiSrsRateBtn) {
    if (tiSrsRateBtn.disabled) return true;
    const parentGrid = tiSrsRateBtn.closest('.ti-srs-rate-grid');
    if (parentGrid) {
      parentGrid.querySelectorAll('.ti-srs-rate-btn').forEach((/** @type {any} */ b) => {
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
    /** @type {Record<string, any> | null} */
    let stObj = null;
    /** @type {any[]} */
    let steps = [];
    let curIdx = 0;
    if (inFreeTasks && taskId) {
      const taskMeta = getAllTechInterviewTasksMeta().find((x) => x.taskId === Number(taskId)) || null;
      fbStageId = taskMeta ? taskMeta.stageId : '';
      fbTheoryIdx = taskMeta ? taskMeta.theoryIdx : -1;
    } else {
      const tiRateStageId = techInterviewState.lessonStageId;
      stObj = TECH_INTERVIEW_STAGES.find((s) => s.id === tiRateStageId) || TECH_INTERVIEW_STAGES[0];
      steps = getTechLessonSteps(stObj);
      curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
      const curStep = steps[curIdx] || null;
      fbStageId = (curStep && curStep.stageId) || (stObj && stObj.id) || '';
      fbTheoryIdx = curStep && typeof curStep.theoryIdx === 'number' ? curStep.theoryIdx : -1;
    }
    /** @type {{ triggered: boolean, newlyTriggered: boolean, healed: boolean, theoryKey: string } | null} */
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
