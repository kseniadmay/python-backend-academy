import { SoundFx } from '../core/audio.js';
import { getIdeSolvedMap, saveIdeDraft, setIdeTaskSolved } from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { mapViewState, practiceHubState, state } from '../core/store.js';
import { resolveEchelonId } from '../domain/echelons.js';
import { selectPracticeTask, syncActiveEditorDrafts } from '../domain/editor_drafts.js';
import { savePracticeHubPosState } from '../domain/lesson_engine.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import { ALL_UNITS_COMBINED, getSkillMP, getTrackForUnit, PY_SKILLS_BY_ID } from '../domain/tracks.js';
import { getTaskEchelonId } from '../domain/tracks_echelon_meta.js';
import { awardXp } from '../domain/tracks_gamification.js';
import { showTactileToast } from '../ui/effects.js';
import { renderNav } from '../ui/navigation.js';
import { render } from '../views/router.js';
import { executeIdeTaskRun } from './ide_run_helper.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePracticeHintAndResetClick(e) {
  // 401-Task Practice Hub actions

  if (e.target.closest('[data-prac-hint]')) {
    const ed = document.getElementById('prac-code-editor');

    if (ed && typeof ed.value === 'string') practiceHubState.codeDraft = ed.value;

    practiceHubState.hintLevel = Math.min(4, practiceHubState.hintLevel + 1);

    savePracticeHubPosState();

    renderNav();
    render();

    return true;
  }

  const pReset = e.target.closest('[data-prac-reset]');
  if (pReset) {
    const tid = parseInt(pReset.getAttribute('data-prac-reset') || '', 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if (tObj) {
      const initCode = tObj.initialCode || '';
      practiceHubState.codeDraft = initCode;

      saveIdeDraft(tid, initCode);

      const ed = document.getElementById('prac-code-editor');

      if (ed) ed.value = initCode;

      practiceHubState.hintLevel = 0;

      practiceHubState.runStatus = null;

      savePracticeHubPosState();

      render();
    }

    return true;
  }

  const pRun = e.target.closest('[data-prac-run]');
  if (pRun) {
    const tid = parseInt(pRun.getAttribute('data-prac-run') || '', 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('prac-code-editor');

    const code = ed && typeof ed.value === 'string' ? ed.value : practiceHubState.codeDraft;

    practiceHubState.codeDraft = code;

    saveIdeDraft(tid, code);

    executeIdeTaskRun({
      runnerKey: 'practice',
      taskObj: tObj,
      code,
      logScope: 'events/click_srs_and_misc',
      onStart: () => {
        practiceHubState.runStatus = 'running';
        render();
      },
      onResult: (res) => {
        practiceHubState.runStatus = res.passed ? 'pass' : 'fail';
        practiceHubState.runOutput = res.output;
        if (res.passed) {
          const usedHelpFlag = !!(practiceHubState.usedHelp || (practiceHubState.hintLevel || 0) >= 2);
          const srsEntry = recordTaskSrsReview(tid, {
            failedAttempts: practiceHubState.failedAttempts || 0,
            usedHelp: usedHelpFlag,
          });
          practiceHubState.lastSrsResult = srsEntry;
          practiceHubState.failedAttempts = 0;
          practiceHubState.usedHelp = false;
          practiceHubState.hintLevel = 0; // Scaffold Fading: reset support level on success
          setIdeTaskSolved(tid, code);
          awardXp(25);
        } else {
          practiceHubState.failedAttempts = (practiceHubState.failedAttempts || 0) + 1;
          practiceHubState.lastSrsResult = null;
        }
        savePracticeHubPosState();
        renderNav();
        render();
      },
      onError: () => {
        practiceHubState.runStatus = 'fail';
        practiceHubState.runOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
        render();
      },
    });

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePracticeSearchToggleClick(e) {
  if (e.target.closest('[data-toggle-prac-search]')) {
    practiceHubState.searchOpen = !practiceHubState.searchOpen;

    savePracticeHubPosState();

    render();

    if (practiceHubState.searchOpen) {
      const inp = document.getElementById('prac-search-input');

      if (inp) {
        inp.focus();
      }
    }

    return true;
  }

  if (e.target.closest('[data-clear-prac-search]')) {
    practiceHubState.search = '';

    practiceHubState.searchOpen = false;

    savePracticeHubPosState();

    renderNav();
    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePracticeStepSelectClick(e) {
  const pStep = e.target.closest('[data-prac-step]');
  if (pStep) {
    const delta = parseInt(pStep.getAttribute('data-prac-step') || '', 10) || 0;

    const gapTaskIds = new Set();

    (state.diagnosticGaps || []).forEach((sid) => {
      {
        const sk = PY_SKILLS_BY_ID[sid];

        if (sk)
          (sk.taskIds || []).forEach((tid) => {
            gapTaskIds.add(tid);
          });
      }
    });

    const pracEchFilter =
      practiceHubState.echelonFilter !== 'all' && practiceHubState.echelonFilter !== 'gaps'
        ? resolveEchelonId(practiceHubState.echelonFilter)
        : practiceHubState.echelonFilter;

    const curFiltered = IDE_TASKS.filter((t) => {
      if (pracEchFilter === 'gaps') {
        if (gapTaskIds.size > 0 && !gapTaskIds.has(t.id)) return false;

        if (gapTaskIds.size === 0 && getTaskEchelonId(t.id) !== 'start') return false;
      } else if (pracEchFilter !== 'all') {
        if (getTaskEchelonId(t.id) !== pracEchFilter) return false;
      }

      if (practiceHubState.tierFilter !== 'all' && t.tier !== practiceHubState.tierFilter) return false;

      const isPyCore = (t.id >= 240 && t.id <= 381) || String(t.topic).includes('Python Core');

      if (practiceHubState.catFilter === 'python' && !isPyCore) return false;

      if (practiceHubState.catFilter === 'backend' && isPyCore) return false;

      const sm = getIdeSolvedMap();

      if (practiceHubState.statusFilter === 'solved' && sm[t.id] !== 'solved') return false;

      if (practiceHubState.statusFilter === 'unsolved' && sm[t.id] === 'solved') return false;

      if (practiceHubState.search) {
        const q = practiceHubState.search.toLowerCase();

        if (
          !String(t.id).includes(q) &&
          !t.title.toLowerCase().includes(q) &&
          !String(t.topic || '')
            .toLowerCase()
            .includes(q)
        )
          return false;
      }

      return true;
    });

    if (curFiltered.length > 0) {
      const curIdx = curFiltered.findIndex((t) => t.id === practiceHubState.taskId);

      let nextIdx = Math.max(curIdx, 0) + delta;

      if (nextIdx < 0) nextIdx = curFiltered.length - 1;

      if (nextIdx >= curFiltered.length) nextIdx = 0;

      selectPracticeTask(curFiltered[nextIdx].id);

      render();
    }

    return true;
  }

  // Map view mode toggle (Serpentine vs Tree)

  const mapModeBtn = e.target.closest('[data-map-mode]');
  if (mapModeBtn) {
    const mode = mapModeBtn.getAttribute('data-map-mode') || '';

    if (mapViewState !== undefined) {
      mapViewState.mode = mode;

      render();
    }

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePracticeMobileTabAndExplainClick(e) {
  // 4-Tab Mobile IDE tabs

  const pracMobTab = e.target.closest('[data-prac-mob-tab]');
  if (pracMobTab) {
    syncActiveEditorDrafts();

    const tab = pracMobTab.getAttribute('data-prac-mob-tab') || 'spec';

    if (practiceHubState !== undefined) {
      practiceHubState.mobileTab = tab;

      savePracticeHubPosState();

      render();
    }

    return true;
  }

  // Practice plain explanation toggle

  if (e.target.closest('[data-prac-toggle-explain]')) {
    if (practiceHubState !== undefined) {
      practiceHubState.showPlainExplain = !practiceHubState.showPlainExplain;

      savePracticeHubPosState();

      render();
    }

    return true;
  }

  // Practice solution unlock gate

  if (e.target.closest('[data-prac-unlock-solution]')) {
    if (practiceHubState !== undefined) {
      practiceHubState.solutionUnlocked = true;

      savePracticeHubPosState();

      render();
    }

    return true;
  }

  // Practice Socratic hint advance

  if (e.target.closest('[data-prac-ask-ai]')) {
    if (practiceHubState !== undefined) {
      practiceHubState.hintLevel = Math.min(4, (practiceHubState.hintLevel || 0) + 1);

      savePracticeHubPosState();

      render();
    }

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleGateTrackSelectClick(e) {
  // Chapter Gate button click (navigate to track or show locked guidance with smart scroll)

  const gateBtn = e.target.closest('[data-gate-track]');
  if (gateBtn) {
    const isLocked = gateBtn.getAttribute('data-gate-locked') === '1';

    const track = gateBtn.getAttribute('data-gate-track');

    const prevTitle = gateBtn.getAttribute('data-gate-prev-title') || 'предыдущей главы';

    const startIdx = gateBtn.getAttribute('data-gate-start-idx');

    const chapNum = gateBtn.getAttribute('data-gate-chap-num') || '';

    const chapTitle = gateBtn.getAttribute('data-gate-chap-title') || '';

    if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
      try {
        navigator.vibrate(10);
      } catch (v) {
        logRuntimeWarning('events/click_main', v);
      }
    }

    if (isLocked) {
      if (showTactileToast) {
        showTactileToast(`🔒 Завершите «${prevTitle}», чтобы открыть главу!`);
      }

      const activeTarget = document.querySelector('.hex-node--active') || document.querySelector('.hex-tactile-node');

      if (activeTarget) {
        activeTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });

        activeTarget.classList.add('hex-node--prereq-target');

        setTimeout(() => activeTarget.classList.remove('hex-node--prereq-target'), 2200);
      }

      return true;
    }

    // Unlocked Breakthrough Flow (Variant 1: Ethereal Beacon & Fog Lift)
    if (SoundFx.playBeacon) {
      SoundFx.playBeacon();
    }
    const gateRibbon = gateBtn.closest('.path-section-gate');
    if (gateRibbon) {
      gateRibbon.classList.add('gate-beacon-flash');
      setTimeout(() => gateRibbon.classList.remove('gate-beacon-flash'), 1600);
    }
    if (chapNum) {
      showTactileToast(`✨ Глава ${chapNum}: «${chapTitle}» открыта!`);
    }
    if (startIdx !== null && startIdx !== undefined && startIdx !== '') {
      const targetNode = document.querySelector(`.hex-tactile-node[data-node-idx="${startIdx}"]`);
      if (targetNode) {
        targetNode.classList.add('gate-breakthrough-target');
        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          targetNode.classList.remove('gate-breakthrough-target');
          targetNode.click();
        }, 550);
        return true;
      }
    }

    if (track) location.hash = `#/${track}`;

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleDirectUnitOpenClick(e) {
  // Direct CTA click on active unit tooltip bubble (НАЧАТЬ / ПРОДОЛЖИТЬ)

  const directTooltip = e.target.closest('[data-direct-unit]');
  if (directTooltip) {
    const uid = directTooltip.getAttribute('data-direct-unit');

    const u = ALL_UNITS_COMBINED.find((x) => x.id === uid);

    if (u) {
      if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
        try {
          navigator.vibrate(15);
        } catch (vErr) {
          logRuntimeWarning('events/click_main', vErr);
        }
      }

      const popover = document.getElementById('path-anchored-popover');

      const backdrop = document.getElementById('path-popover-backdrop');

      if (backdrop) backdrop.style.display = 'none';

      if (popover) popover.style.display = 'none';

      const track = getTrackForUnit(uid || '');

      const activeSkill = (u.skills || []).find((s) => (getSkillMP(s.id) || 0) < 80) || u.skills?.[0];

      const targetSkillId = activeSkill ? activeSkill.id : '';

      location.hash = targetSkillId ? `#${track.routePrefix}/skill/${targetSkillId}` : `#${track.routePrefix}`;

      return true;
    }
  }

  // Chapter Quick Jump trigger

  if (e.target.closest('#pcf-chap-dropdown-trigger')) {
    const menu = document.getElementById('path-chap-menu');

    if (menu) {
      const isOpen = menu.style.display !== 'none';

      menu.style.display = isOpen ? 'none' : 'block';

      if (!isOpen && globalThis.navigator && 'vibrate' in globalThis.navigator) {
        try {
          navigator.vibrate(8);
        } catch (v) {
          logRuntimeWarning('events/click_main', v);
        }
      }
    }

    return true;
  }

  if (
    e.target.closest('#path-chap-menu-close') ||
    (!e.target.closest('#path-chap-menu') && !e.target.closest('#pcf-chap-dropdown-trigger'))
  ) {
    const menu = document.getElementById('path-chap-menu');

    if (menu && menu.style.display !== 'none') {
      menu.style.display = 'none';
    }
  }

  const railBtn = e.target.closest('.pfc-rail-btn');
  if (railBtn) {
    if (SoundFx.playNav) SoundFx.playNav();
    const startIdx = parseInt(railBtn.getAttribute('data-jump-chapter') || '', 10);
    const targetNode = document.querySelector(`.hex-tactile-node[data-node-idx="${startIdx}"]`);
    if (targetNode) {
      targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetNode.classList.add('hex-node--prereq-target');
      setTimeout(() => targetNode.classList.remove('hex-node--prereq-target'), 1800);
    }
    return true;
  }
  return false;
}

export {
  handlePathChapterAndNodeClick,
  handlePathJumpBeaconClick,
  handlePracticeReviewRunAndNextClick,
  handleTaskSrsRatingClick,
  handleTechInterviewTimerAndNudgeClick,
  handleTheoryAudioControlsClick,
} from './click_path_and_audio.js';
