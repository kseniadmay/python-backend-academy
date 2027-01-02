import { MODULE_BOSS_TASKS } from '../../data/chunks_bridge.js';
import { currentRoute } from '../core/app_bus.js';
import { getIdeDraft, saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { bossViewState, practiceHubState, practiceReviewState, pySkillViewState, state } from '../core/store.js';
import { syncActiveEditorDrafts } from '../domain/editor_drafts.js';
import { savePracticeHubPosState, saveReadingPosition } from '../domain/lesson_engine.js';
import { registerNoteInitialRead } from '../domain/note_srs.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import { getTrackForSkill, MASTERY_TRACKS, setSkillMP } from '../domain/tracks.js';
import { awardXp } from '../domain/tracks_gamification.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from '../ui/modal_focus.js';
import { renderNav } from '../ui/navigation.js';
import { render } from '../views/router.js';
import { executeIdeTaskRun } from './ide_run_helper.js';
import { advancePracticeHubNextTask, advancePySkillFromTask } from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillPracticeTaskSelectClick(e) {
  // Skill Code Practice Mobile Tab switcher

  const ppt = e.target.closest('[data-py-practice-tab]');
  if (ppt) {
    const ed = document.getElementById('py-skill-editor');

    if (ed && typeof ed.value === 'string' && pySkillViewState.taskId) {
      saveIdeDraft(pySkillViewState.taskId, ed.value);

      pySkillViewState.codeDraft = ed.value;
    }

    pySkillViewState.mobPracticeTab = ppt.getAttribute('data-py-practice-tab') || 'spec';

    saveReadingPosition();

    render();

    return true;
  }

  // Skill Code Practice actions

  const pstask = e.target.closest('[data-py-select-task]');
  if (pstask) {
    pySkillViewState.tab = 'code';

    pySkillViewState.sprintCelebration = null;

    const ed = document.getElementById('py-skill-editor');

    if (ed?.value && pySkillViewState.taskId) {
      saveIdeDraft(pySkillViewState.taskId, ed.value);
    }

    const tid = parseInt(pstask.getAttribute('data-py-select-task') || '', 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    pySkillViewState.taskId = tid;

    pySkillViewState.codeDraft = tObj ? getIdeDraft(tid, tObj.initialCode) : '';

    if (ed) ed.value = pySkillViewState.codeDraft;

    pySkillViewState.hintLevel = 0;

    pySkillViewState.runStatus = null;

    pySkillViewState.runOutput = '';

    saveReadingPosition();

    render();

    return true;
  }

  if (e.target.closest('[data-py-task-hint]')) {
    const ed = document.getElementById('py-skill-editor');

    if (ed?.value) pySkillViewState.codeDraft = ed.value;

    pySkillViewState.hintLevel = Math.min(4, pySkillViewState.hintLevel + 1);

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillRunAndResetTaskClick(e) {
  const prst = e.target.closest('[data-py-reset-task]');
  if (prst) {
    const tid = parseInt(prst.getAttribute('data-py-reset-task') || '', 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if (tObj) {
      const initCode = tObj.initialCode || '';
      pySkillViewState.codeDraft = initCode;

      saveIdeDraft(tid, initCode);

      const ed = document.getElementById('py-skill-editor');

      if (ed) ed.value = initCode;

      pySkillViewState.hintLevel = 0;

      pySkillViewState.runStatus = null;

      render();
    }

    return true;
  }

  const prun = e.target.closest('[data-py-run-task]');
  if (prun) {
    const tid = parseInt(prun.getAttribute('data-py-run-task') || '', 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('py-skill-editor');

    const code = ed && typeof ed.value === 'string' ? ed.value : pySkillViewState.codeDraft;

    pySkillViewState.codeDraft = code;

    saveIdeDraft(tid, code);

    executeIdeTaskRun({
      runnerKey: 'skill',
      taskObj: tObj,
      code,
      logScope: 'events/click_skill_ide',
      onStart: () => {
        pySkillViewState.runStatus = 'running';
        render();
      },
      isStillActive: () => Number(pySkillViewState.taskId) === tid || pySkillViewState.runStatus === 'running',
      onResult: (res) => {
        pySkillViewState.runStatus = res.passed ? 'pass' : 'fail';
        pySkillViewState.runOutput = res.output;
        if (res.passed) {
          const usedHelpFlag = !!(pySkillViewState.usedHelp || (pySkillViewState.hintLevel || 0) >= 2);
          const srsEntry = recordTaskSrsReview(tid, {
            failedAttempts: pySkillViewState.failedAttempts || 0,
            usedHelp: usedHelpFlag,
            skillId: pySkillViewState.sid,
          });
          pySkillViewState.lastSrsResult = srsEntry;
          pySkillViewState.failedAttempts = 0;
          pySkillViewState.usedHelp = false;
          pySkillViewState.hintLevel = 0; // Scaffold Fading: reset support level on success
          setIdeTaskSolved(tid, code);
          awardXp(25);
          if (pySkillViewState.sid) setSkillMP(pySkillViewState.sid, 80);
        } else {
          pySkillViewState.failedAttempts = (pySkillViewState.failedAttempts || 0) + 1;
          pySkillViewState.lastSrsResult = null;
        }
        renderNav();
        render();
      },
      onError: () => {
        pySkillViewState.runStatus = 'fail';
        pySkillViewState.runOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
        render();
      },
    });

    return true;
  }

  // Zen IDE Accordion toggler
  const zAcc = e.target.closest('[data-zen-toggle-acc]');
  if (zAcc) {
    const which = zAcc.getAttribute('data-zen-toggle-acc');
    const curRoute = currentRoute();
    const isSkillRoute = curRoute.includes('/skill/') || curRoute.includes('/lesson/') || curRoute.includes('/unit/');
    const isSprint = isSkillRoute && pySkillViewState && pySkillViewState.tab === 'code';
    const targetState = isSprint ? pySkillViewState : practiceHubState;
    if (which === 'slice') {
      targetState.accSliceOpen = !targetState.accSliceOpen;
    } else if (which === 'socrates') {
      targetState.accSocratesOpen = !targetState.accSocratesOpen;
    }
    render();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleZenDrawerAndPracticeOpenClick(e) {
  // Zen IDE Drawer tabs (Урок курса, Хаб практики, Повтор практики)
  const zTab = e.target.closest('[data-zen-drawer-tab]');
  if (zTab) {
    const tabName = zTab.getAttribute('data-zen-drawer-tab') || 'tests';
    const curRoute = currentRoute();
    const isPracRev = curRoute === '/practice-review' && practiceReviewState && practiceReviewState.active;
    const isSkillRoute = curRoute.includes('/skill/') || curRoute.includes('/lesson/') || curRoute.includes('/unit/');
    const isSprint = !isPracRev && isSkillRoute && pySkillViewState && pySkillViewState.tab === 'code';
    const targetState = isPracRev ? practiceReviewState : isSprint ? pySkillViewState : practiceHubState;
    targetState.drawerTab = tabName;
    targetState.drawerCollapsed = false;
    render();
    return true;
  }

  // Zen IDE Drawer toggle
  const zTog = e.target.closest('[data-zen-toggle-drawer]');
  if (zTog) {
    const curRoute = currentRoute();
    const isPracRev = curRoute === '/practice-review' && practiceReviewState && practiceReviewState.active;
    const isSkillRoute = curRoute.includes('/skill/') || curRoute.includes('/lesson/') || curRoute.includes('/unit/');
    const isSprint = !isPracRev && isSkillRoute && pySkillViewState && pySkillViewState.tab === 'code';
    const targetState = isPracRev ? practiceReviewState : isSprint ? pySkillViewState : practiceHubState;
    const isCurrentlyCollapsed =
      targetState.drawerCollapsed === undefined || targetState.drawerCollapsed === null
        ? !targetState.runStatus
        : !!targetState.drawerCollapsed;
    targetState.drawerCollapsed = !isCurrentlyCollapsed;
    render();
    return true;
  }

  // Open Task in Zen IDE from Catalog
  const zOpenTask = e.target.closest('[data-open-prac-task]');
  if (zOpenTask) {
    const tid = parseInt(zOpenTask.getAttribute('data-open-prac-task') || '', 10);
    const curTask = IDE_TASKS_BY_ID[tid];
    if (curTask) {
      practiceHubState.taskId = tid;
      practiceHubState.codeDraft = getIdeDraft(tid, curTask.initialCode);
      practiceHubState.hintLevel = 0;
      practiceHubState.runStatus = null;
      practiceHubState.runOutput = '';
      practiceHubState.viewMode = 'ide';
      savePracticeHubPosState();
      render();
    }
    return true;
  }

  // Back to Catalog from Zen IDE
  const zBackCat = e.target.closest('[data-prac-back-catalog]');
  if (zBackCat) {
    practiceHubState.viewMode = 'catalog';
    savePracticeHubPosState();
    render();
    return true;
  }

  // Practice Hub Next Task
  const zPracNext = e.target.closest('[data-prac-next-task]');
  if (zPracNext) {
    advancePracticeHubNextTask();
    return true;
  }

  const pntask = e.target.closest('[data-py-next-task-btn]');
  if (pntask) {
    advancePySkillFromTask(pntask.getAttribute('data-py-next-task-btn'));
    return true;
  }

  // Переход к следующему конспекту кванта (Конспект 2)
  const toNextNoteBtn = e.target.closest('[data-py-to-next-note]');
  if (toNextNoteBtn) {
    if (pySkillViewState.tab === 'theory' && pySkillViewState.kId) {
      ensureExtendedState();
      if (!state.readNotes.includes(pySkillViewState.kId)) {
        state.readNotes.push(pySkillViewState.kId);
      }
      registerNoteInitialRead(pySkillViewState.kId);
      saveState(state);
    }
    const nextKid = toNextNoteBtn.getAttribute('data-py-to-next-note');
    pySkillViewState.tab = 'theory';
    pySkillViewState.kId = nextKid;
    pySkillViewState.stepIdx = 0;
    pySkillViewState.chunkIdx = 0;
    pySkillViewState.sprintCelebration = null;
    saveReadingPosition();
    render();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleSkillExamAndProblemSheetClick(e) {
  // Переход к рубежному зачёту темы
  const toExamBtn = e.target.closest('[data-py-to-exam]');
  if (toExamBtn) {
    if (pySkillViewState.tab === 'theory' && pySkillViewState.kId) {
      ensureExtendedState();
      if (!state.readNotes.includes(pySkillViewState.kId)) {
        state.readNotes.push(pySkillViewState.kId);
      }
      registerNoteInitialRead(pySkillViewState.kId);
      saveState(state);
    }
    const unitId = toExamBtn.getAttribute('data-py-to-exam') || '';
    const tr = getTrackForSkill(pySkillViewState.sid || '1.1.1');
    pySkillViewState.tab = 'exam';
    pySkillViewState.sprintCelebration = null;
    saveReadingPosition();
    if (unitId) {
      const targetHash = '#' + tr.routePrefix + '/unittest/' + unitId;
      if (location.hash === targetHash) render();
      else location.hash = targetHash;
    } else {
      render();
    }
    return true;
  }

  // Мобильный Bottom Sheet условия задачи (Sticky Problem Anchor)
  if (e.target.closest('[data-open-zen-problem-sheet]')) {
    const sheet = document.getElementById('zen-problem-sheet');
    if (sheet) {
      sheet.classList.add('is-open');
      activateModalFocusTrap(sheet);
    }
    return true;
  }

  if (e.target.closest('[data-close-zen-problem-sheet]') && !e.target.closest('.zen-problem-sheet')) {
    const sheet = document.getElementById('zen-problem-sheet');
    if (sheet) {
      sheet.classList.remove('is-open');
      releaseModalFocusTrap(sheet);
    }
    return true;
  }

  if (e.target.closest('.zen-problem-sheet-close')) {
    const sheet = document.getElementById('zen-problem-sheet');
    if (sheet) {
      sheet.classList.remove('is-open');
      releaseModalFocusTrap(sheet);
    }
    return true;
  }

  // Открытие шторки-шпаргалки к текущему конспекту
  const openCheatsheetBtn = e.target.closest('[data-zen-open-cheatsheet]');
  if (openCheatsheetBtn) {
    pySkillViewState.drawerTab = 'cheatsheet';
    pySkillViewState.drawerCollapsed = false;
    render();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleModuleBossRunAndResetClick(e) {
  const bReset = e.target.closest('[data-boss-reset]');
  if (bReset) {
    const tk = bReset.getAttribute('data-boss-reset') || '';

    const boss = MODULE_BOSS_TASKS[tk];

    if (boss) {
      bossViewState.codeDraft = boss.initialCode;

      saveIdeDraft(boss.id, boss.initialCode);

      const ed = document.getElementById('boss-code-editor');

      if (ed) ed.value = boss.initialCode;

      bossViewState.hintLevel = 0;

      bossViewState.runStatus = null;

      render();
    }

    return true;
  }

  const bRun = e.target.closest('[data-boss-run]');
  if (bRun) {
    const tk = bRun.getAttribute('data-boss-run') || '';
    const boss = MODULE_BOSS_TASKS[tk];
    const tr = MASTERY_TRACKS[tk] || MASTERY_TRACKS.python;

    const ed = document.getElementById('boss-code-editor');

    const code = ed && typeof ed.value === 'string' ? ed.value : bossViewState.codeDraft;

    bossViewState.codeDraft = code;

    saveIdeDraft(boss.id, code);

    executeIdeTaskRun({
      runnerKey: 'boss',
      taskObj: boss,
      code,
      logScope: 'events/click_skill_ide',
      onStart: () => {
        bossViewState.runStatus = 'running';
        render();
      },
      onResult: (res) => {
        bossViewState.runStatus = res.passed ? 'pass' : 'fail';
        bossViewState.runOutput = res.output;
        if (res.passed) {
          bossViewState.hintLevel = 0; // Scaffold Fading
          setIdeTaskSolved(boss.id, code);
          if (!state.passedBosses.includes(tk)) state.passedBosses.push(tk);
          tr.data.units.forEach((/** @type {import('../types.d.ts').UnitObj} */ u) => {
            if (!state.passedUnitTests.includes(u.id)) state.passedUnitTests.push(u.id);
          });
          awardXp(100);
          saveState(state);
        }
        render();
      },
      onError: () => {
        bossViewState.runStatus = 'fail';
        bossViewState.runOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
        render();
      },
    });

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleEditorTokenInsertClick(e) {
  // Sticky Python Accessory Bar token insertion & Consolidation Lab scratchpad runner

  const tokBtn = e.target.closest('[data-insert-token]');
  if (tokBtn) {
    const token = tokBtn.getAttribute('data-insert-token') || '';

    const targetId = tokBtn.getAttribute('data-target-editor') || '';

    const ta = targetId ? document.getElementById(targetId) : document.querySelector('textarea.code-editor');

    if (ta) {
      const curVal = ta.value || '';
      const start = typeof ta.selectionStart === 'number' ? ta.selectionStart : curVal.length;

      const end = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : curVal.length;

      const before = curVal.slice(0, start);

      const after = curVal.slice(end);

      const isPair = token === '()' || token === '[]' || token === '{}';

      const hasSelection = start !== end;

      let nextPos;

      if (isPair && hasSelection) {
        const selected = curVal.slice(start, end);

        ta.value = before + token[0] + selected + token[1] + after;

        nextPos = start + 1 + selected.length + 1;
      } else {
        ta.value = before + token + after;

        nextPos = start + (isPair ? 1 : token.length);
      }

      try {
        ta.focus();

        ta.setSelectionRange?.(nextPos, nextPos);
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      const gutter = document.getElementById(ta.id + '-gutter');

      if (gutter) {
        const lc = Math.max(1, ta.value.split('\n').length);

        const nums = [];

        for (let i = 1; i <= lc; i++) nums.push(i);

        gutter.textContent = nums.join('\n');
      }

      try {
        if (globalThis.Event && ta?.dispatchEvent) {
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      syncActiveEditorDrafts();
    }

    return true;
  }
  return false;
}
