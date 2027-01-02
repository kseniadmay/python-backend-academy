import { playSound, SoundFx, theoryAudioPlayer } from '../core/audio.js';
import { saveIdeDraft, saveState, setIdeTaskSolved } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { practiceHubState, practiceReviewState, pySkillViewState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { boostNoteCardsIntoSrsQueue } from '../domain/note_resolvers.js';
import { collectDuePracticeTasksQueue, recordTaskSrsReview, setPracticeDailyLimit } from '../domain/practical_srs.js';
import { awardXp, triggerSrsDegreeToast } from '../domain/tracks_gamification.js';
import { pluralizeRu } from '../domain/tracks_utils.js';
import { showToast, triggerSparksBurst } from '../ui/effects.js';
import { renderNav } from '../ui/navigation.js';
import { closeSilkSheet, handleSilkActionClick, openChapterSheet, openSilkSheet } from '../ui/silk_sheet.js';
import { _loadPracticeReviewTaskAt, closeIdeNoteModal, openIdeNoteModal, openTechCheatModal } from '../ui/zen_ide.js';
import { render } from '../views/router.js';
import { executeIdeTaskRun } from './ide_run_helper.js';
import {
  advancePracticeHubNextTask,
  advancePracticeReviewNextTask,
  advancePySkillFromTask,
} from './in_place_patches.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePathChapterAndNodeClick(e) {
  const chapItem = e.target.closest('.path-chap-menu-item');
  if (chapItem) {
    const startIdx = parseInt(chapItem.getAttribute('data-jump-chapter') || '', 10);

    const menu = document.getElementById('path-chap-menu');

    if (menu) menu.style.display = 'none';

    const targetNode = document.querySelector(`.hex-tactile-node[data-node-idx="${startIdx}"]`);

    if (targetNode) {
      targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

      targetNode.classList.add('hex-node--prereq-target');

      setTimeout(() => targetNode.classList.remove('hex-node--prereq-target'), 1800);
    }

    return true;
  }

  // Zen Silk Serpentine: Node click -> Silk Bottom Sheet
  const hexNode = e.target.closest('.hex-tactile-node, .path-node');
  if (hexNode) {
    const uid = hexNode.getAttribute('data-unit-id');
    const title = hexNode.getAttribute('data-title') || '';
    const desc = hexNode.getAttribute('data-desc') || '';
    const status = hexNode.getAttribute('data-status') || 'unlocked';
    if (openSilkSheet) {
      openSilkSheet(uid, title, desc, status, null, hexNode);
    }
    return true;
  }

  // Zen Silk Serpentine: Milestone pill click -> Chapter Bottom Sheet
  const milestonePill = e.target.closest('.chapter-milestone-pill');
  if (milestonePill) {
    const chapNum = milestonePill.getAttribute('data-chapter-num') || '';
    const chapTitle = milestonePill.getAttribute('data-chapter-title') || '';
    const doneCount = Number(milestonePill.getAttribute('data-done-count')) || 0;
    const totalCount = Number(milestonePill.getAttribute('data-total-count')) || 0;
    const chapStatus = milestonePill.getAttribute('data-chapter-status') || 'active';
    if (openChapterSheet) {
      openChapterSheet(chapNum, chapTitle, doneCount, totalCount, chapStatus, milestonePill);
    }
    return true;
  }

  // Zen Silk Serpentine: Challenge / Exam node click -> Silk Bottom Sheet
  const challengeNode = e.target.closest('.hex-challenge-node');
  if (challengeNode) {
    const chStatus = challengeNode.getAttribute('data-challenge-status');
    const chRoute = challengeNode.getAttribute('data-challenge-route');
    const chTitle = challengeNode.getAttribute('data-challenge-title') || 'Аттестация Главы';
    const isHr = challengeNode.getAttribute('data-hr-challenge') === '1';
    if (openSilkSheet) {
      openSilkSheet(
        isHr ? 'hr-exam' : null,
        chTitle,
        isHr
          ? 'Генеральная репетиция HR-скрининга: Самопрезентация на 120 секунд, карточки по стеку и каверзные вопросы.'
          : 'Рубежная аттестация по темам главы. 8 контрольных вопросов для закрепления мастерства.',
        chStatus === 'done' ? 'completed' : 'exam',
        chRoute,
        challengeNode
      );
    }
    return true;
  }

  // Silk sheet close button or backdrop click
  if (e.target.closest('#silkCloseBtn') || e.target.closest('#silkBackdrop')) {
    closeSilkSheet();
    return true;
  }

  // Silk sheet action button click
  const silkActionBtn = e.target.closest('#silkBtn');
  if (silkActionBtn) {
    if (handleSilkActionClick) {
      handleSilkActionClick();
    }
    return true;
  }

  // Horizon Beacon click
  if (e.target.closest('#horizonBeacon')) {
    const act = document.getElementById('active-target-lesson') || document.querySelector('.hex-node--active');
    if (act) {
      act.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePathJumpBeaconClick(e) {
  // Jump to active unit button (with haptics and smooth scroll)

  if (e.target.closest('#path-jump-btn') || e.target.closest('#hudBeaconBtn') || e.target.closest('#horizonBeacon')) {
    const activeTarget =
      document.querySelector('.hex-node--active') ||
      document.querySelector('#active-target-lesson') ||
      document.querySelector('.hex-tactile-node');
    if (activeTarget) {
      activeTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return true;
  }

  if (e.target.closest('#path-jump-btn-legacy')) {
    if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
      try {
        navigator.vibrate(12);
      } catch (vErr) {
        logRuntimeWarning('events/click_main', vErr);
      }
    }

    const targetNode = document.querySelector('.hex-node--active') || document.querySelector('.hex-tactile-node');

    if (targetNode) {
      targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

      try {
        targetNode.focus();
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }
    }

    return true;
  }

  // Dashboard Audio Companion button

  if (e.target.closest('#dashAudioCompanionBtn, .topbar-audio-btn')) {
    const audioBtn = e.target.closest('#dashAudioCompanionBtn, .topbar-audio-btn');

    if (theoryAudioPlayer) {
      const focusCardTitle = document.querySelector('.cocoon-focus-title');

      const focusText =
        'Голосовой наставник Сократ. Текущий спринт-фокус: ' +
        (focusCardTitle ? focusCardTitle.textContent.trim() : 'коллекции Python');

      theoryAudioPlayer.togglePlay(focusText);

      const isNowActive = Boolean(theoryAudioPlayer.isPlaying && !theoryAudioPlayer.isPaused);

      if (audioBtn) {
        audioBtn.classList.toggle('is-audio-active', isNowActive);

        audioBtn.style.borderColor = isNowActive
          ? isLightThemeActive()
            ? 'rgba(124,58,237,0.48)'
            : 'rgba(16,185,129,0.5)'
          : '';
        audioBtn.style.color = isNowActive ? (isLightThemeActive() ? '#5b21b6' : '#34d399') : '';
      }

      showToast(
        isNowActive ? 'Голосовой наставник Сократ: аудио-сопровождение спринта' : 'Голосовой наставник Сократ: пауза',
        'info'
      );
    } else {
      showToast('Голосовой наставник Сократ готов к озвучке спринта', 'info');
    }

    return true;
  }

  // Theory audio companion controls

  if (e.target.closest('[data-toggle-audio], [data-audio-toggle]')) {
    state.audioBarOpen = !state.audioBarOpen;

    saveState(state);

    const bar = document.getElementById('theory-audio-bar');

    if (bar) bar.style.display = state.audioBarOpen ? 'flex' : 'none';

    if (state.audioBarOpen && theoryAudioPlayer && !theoryAudioPlayer.isPlaying) {
      const theoryElem =
        document.getElementById('py-theory-text') ||
        document.getElementById('py-theory-container') ||
        document.getElementById('lesson-theory-content') ||
        document.querySelector('.lesson-theory') ||
        document.querySelector('.k-note-card');

      const textToRead = theoryElem ? theoryElem.textContent || theoryElem.textContent || '' : '';

      if (textToRead) theoryAudioPlayer.play(textToRead);
    } else if (!state.audioBarOpen && theoryAudioPlayer) {
      theoryAudioPlayer.stop();
    }

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTheoryAudioControlsClick(e) {
  if (e.target.closest('[data-audio-play]')) {
    if (theoryAudioPlayer) {
      if (!theoryAudioPlayer.isPlaying && !theoryAudioPlayer.currentText) {
        const theoryElem =
          document.getElementById('py-theory-container') ||
          document.getElementById('lesson-theory-content') ||
          document.querySelector('.lesson-theory') ||
          document.querySelector('.k-note-card');

        const textToRead = theoryElem ? theoryElem.textContent || theoryElem.textContent || '' : '';

        theoryAudioPlayer.play(textToRead);
      } else {
        theoryAudioPlayer.togglePlay();
      }
    }

    return true;
  }

  if (e.target.closest('[data-audio-rewind]')) {
    if (theoryAudioPlayer) theoryAudioPlayer.rewind10();

    return true;
  }

  if (e.target.closest('[data-audio-rate]')) {
    if (theoryAudioPlayer) theoryAudioPlayer.toggleRate();

    return true;
  }

  if (e.target.closest('[data-audio-close]')) {
    state.audioBarOpen = false;

    saveState(state);

    if (theoryAudioPlayer) theoryAudioPlayer.stop();

    const bar = document.getElementById('theory-audio-bar');

    if (bar) bar.style.display = 'none';

    return true;
  }

  const setLimBtn = e.target.closest('[data-set-practice-limit]');
  if (setLimBtn) {
    const val = parseInt(setLimBtn.getAttribute('data-set-practice-limit') || '', 10);
    setPracticeDailyLimit(Number.isNaN(val) ? 0 : val);
    document.querySelectorAll('#settings-modal [data-set-practice-limit]').forEach((b) => {
      b.classList.toggle(
        'active',
        parseInt(b.getAttribute('data-set-practice-limit') || '', 10) === state.practiceDailyLimit
      );
    });
    renderNav();
    render();
    return true;
  }

  const openTiCheatBtn = e.target.closest('[data-ti-open-cheat-modal]');
  if (openTiCheatBtn) {
    const raw = String(openTiCheatBtn.getAttribute('data-ti-open-cheat-modal') || '');
    const sep = raw.lastIndexOf(':');
    const cheatTaskId = parseInt(openTiCheatBtn.getAttribute('data-ti-cheat-task-id') || '0', 10) || 0;
    if (sep > 0) {
      const stId = raw.slice(0, sep);
      const tIdx = parseInt(raw.slice(sep + 1), 10);
      if (!Number.isNaN(tIdx)) {
        openTechCheatModal(stId, tIdx, cheatTaskId);
      }
    }
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTechInterviewTimerAndNudgeClick(e) {
  const tiTimerBtn = e.target.closest('[data-ti-timer-toggle]');
  if (tiTimerBtn) {
    e.preventDefault();
    e.stopPropagation();
    const tid = tiTimerBtn.getAttribute('data-ti-timer-toggle');
    if (!runtimeCache.tiTaskTimers) runtimeCache.tiTaskTimers = {};
    const store = runtimeCache.tiTaskTimers;
    const rec = tid ? store[String(tid)] : null;
    if (rec && !rec.solved) {
      rec.paused = !rec.paused;
      tiTimerBtn.classList.toggle('is-paused', rec.paused);
      const icoEl = document.getElementById('ti-ide-timer-ico');
      if (icoEl) icoEl.textContent = rec.paused ? '▶' : '⏱';
      tiTimerBtn.title = rec.paused
        ? 'Нажмите, чтобы продолжить таймер'
        : `Ориентир самостоятельного решения: ${Math.round(rec.budgetSec / 60)} мин. Клик – пауза.`;
    }
    return true;
  }

  const tiNudgeDismiss = e.target.closest('[data-ti-nudge-dismiss]');
  if (tiNudgeDismiss) {
    const tid = tiNudgeDismiss.getAttribute('data-ti-nudge-dismiss');
    if (tid && runtimeCache.tiTaskTimers?.[String(tid)]) {
      runtimeCache.tiTaskTimers[String(tid)].nudgeDismissed = true;
    }
    const nudgeBox = tiNudgeDismiss.closest('.ti-ide-budget-nudge');
    if (nudgeBox) nudgeBox.remove();
    return true;
  }

  if (e.target.closest('[data-ti-nudge-hint]')) {
    const hintBtn = document.querySelector('[data-ti-ide-hint]:not([disabled])');
    if (hintBtn) hintBtn.click();
    return true;
  }

  if (e.target.closest('[data-ti-nudge-note]')) {
    const noteBtn = document.querySelector('[data-ti-open-cheat-modal]');
    if (noteBtn) noteBtn.click();
    return true;
  }

  const openNoteBtn = e.target.closest('[data-open-ide-note-modal]');
  if (openNoteBtn) {
    const nid = openNoteBtn.getAttribute('data-open-ide-note-modal') || '';
    const tid = parseInt(openNoteBtn.getAttribute('data-note-task-id') || '0', 10) || 0;
    openIdeNoteModal(nid, tid);
    return true;
  }

  if (e.target.closest('[data-close-ide-note-modal]') || (e.target && e.target.id === 'ide-note-modal')) {
    closeIdeNoteModal();
    return true;
  }

  const boostBtn = e.target.closest('[data-boost-note-cards]');
  if (boostBtn) {
    const nid = boostBtn.getAttribute('data-boost-note-cards');
    const tid = parseInt(boostBtn.getAttribute('data-boost-task-id') || '0', 10) || 0;
    const rawStep = boostBtn.getAttribute('data-boost-note-step');
    const stepIdx =
      rawStep !== null && rawStep !== '' && !Number.isNaN(Number(rawStep)) ? parseInt(rawStep, 10) : undefined;
    const n = boostNoteCardsIntoSrsQueue(nid, tid, stepIdx);
    boostBtn.textContent = n > 0 ? `✓ Поднято в очередь SRS (${n})` : '✓ Карточки уже в очереди SRS';
    boostBtn.disabled = true;
    renderNav();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTaskSrsRatingClick(e) {
  const rateTaskBtn = e.target.closest('[data-rate-task-srs]');
  if (rateTaskBtn) {
    const raw = String(rateTaskBtn.getAttribute('data-rate-task-srs') || '');
    const parts = raw.split(':');
    const tid = parseInt(parts[0], 10);
    const outcome = parts[1] || 'good';
    const ctx = String(rateTaskBtn.getAttribute('data-rate-ctx') || '');
    const nextTid = rateTaskBtn.getAttribute('data-rate-next-tid') || '';
    const isPracRev = ctx === 'practice_review';
    if (!Number.isNaN(tid)) {
      const entry = recordTaskSrsReview(tid, {
        outcome: outcome,
        explicitRating: true,
        fromPracticeReview: isPracRev,
        skillId: ctx === 'sprint' && pySkillViewState ? pySkillViewState.sid : '',
      });
      if (isPracRev && practiceReviewState) {
        practiceReviewState.lastReviewedTaskId = tid;
        practiceReviewState.lastSrsResult = entry;
      }
      const gradeNum = outcome === 'again' ? 1 : outcome === 'easy' ? 4 : 3;
      try {
        if (SoundFx?.playRate) SoundFx.playRate(gradeNum);
        else playSound('rate', gradeNum);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      try {
        triggerSparksBurst(rateTaskBtn, gradeNum, e);
      } catch (_e) {
        logRuntimeWarning('events/click_main', _e);
      }
      if (outcome !== 'again') {
        try {
          triggerSrsDegreeToast(rateTaskBtn, gradeNum, e, outcome === 'easy' ? 14 : 7);
        } catch (_e) {
          logRuntimeWarning('events/click_main', _e);
        }
      }
      if (entry) {
        const days = Number(entry.interval) || 1;
        const dWord = pluralizeRu(days, 'день', 'дня', 'дней');
        if (outcome === 'again') {
          showToast(`Задача вернётся на повторение через ${days} ${dWord}`, 'info');
        } else {
          showToast(`Отлично! Повтор задачи через ${days} ${dWord}`, 'success');
        }
      }
    }
    if (ctx === 'practice_review') {
      advancePracticeReviewNextTask();
    } else if (ctx === 'sprint') {
      advancePySkillFromTask(nextTid);
    } else if (ctx === 'hub') {
      advancePracticeHubNextTask();
    } else {
      renderNav();
      render();
    }
    return true;
  }

  const adjBtn = e.target.closest('[data-adjust-task-srs]');
  if (adjBtn) {
    const raw = String(adjBtn.getAttribute('data-adjust-task-srs') || '');
    const parts = raw.split(':');
    const tid = parseInt(parts[0], 10);
    const outcome = parts[1] || 'good';
    if (!Number.isNaN(tid)) {
      const entry = recordTaskSrsReview(tid, { outcome, explicitRating: true });
      if (practiceReviewState?.active) {
        practiceReviewState.lastSrsResult = entry;
      } else if (pySkillViewState && pySkillViewState.tab === 'code') {
        pySkillViewState.lastSrsResult = entry;
      } else if (practiceHubState) {
        practiceHubState.lastSrsResult = entry;
      }
      renderNav();
      render();
    }
    return true;
  }

  const domBtn = e.target.closest('[data-prac-review-domain]');
  if (domBtn) {
    practiceReviewState.domain = domBtn.getAttribute('data-prac-review-domain') || 'all';
    practiceReviewState.active = false;
    practiceReviewState.runStatus = null;
    practiceReviewState._activeDomain = null;
    render();
    return true;
  }

  if (e.target.closest('[data-prac-review-start]')) {
    const q = collectDuePracticeTasksQueue(practiceReviewState.domain, false);
    if (q.length > 0) {
      _loadPracticeReviewTaskAt(q, 0, practiceReviewState.domain);
      renderNav();
      render();
    }
    return true;
  }

  if (e.target.closest('[data-prac-review-exit]')) {
    practiceReviewState.active = false;
    practiceReviewState.runStatus = null;
    location.hash = '#/srs';
    render();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePracticeReviewRunAndNextClick(e) {
  const revRunBtn = e.target.closest('[data-prac-review-run]');
  if (revRunBtn) {
    const tid = parseInt(revRunBtn.getAttribute('data-prac-review-run') || '', 10);
    const tObj = IDE_TASKS_BY_ID[tid];
    const ed = document.getElementById('prac-review-editor');
    const code = ed && typeof ed.value === 'string' ? ed.value : practiceReviewState.codeDraft;
    practiceReviewState.codeDraft = code;
    saveIdeDraft(tid, code);
    executeIdeTaskRun({
      runnerKey: 'review',
      taskObj: tObj,
      code,
      logScope: 'events/click_path_and_audio',
      onStart: () => {
        practiceReviewState.runStatus = 'running';
        render();
      },
      onResult: (res) => {
        practiceReviewState.runStatus = res.passed ? 'pass' : 'fail';
        practiceReviewState.runOutput = res.output;
        if (res.passed) {
          const usedHelpFlag = !!(practiceReviewState.usedHelp || (practiceReviewState.hintLevel || 0) >= 2);
          practiceReviewState.lastSrsResult = recordTaskSrsReview(tid, {
            failedAttempts: practiceReviewState.failedAttempts || 0,
            usedHelp: usedHelpFlag,
            fromPracticeReview: true,
          });
          practiceReviewState.lastReviewedTaskId = tid;
          practiceReviewState.failedAttempts = 0;
          practiceReviewState.usedHelp = false;
          practiceReviewState.hintLevel = 0;
          setIdeTaskSolved(tid, code);
          awardXp(25);
        } else {
          practiceReviewState.failedAttempts = (practiceReviewState.failedAttempts || 0) + 1;
          practiceReviewState.lastSrsResult = null;
        }
        renderNav();
        render();
      },
      onError: () => {
        practiceReviewState.runStatus = 'fail';
        practiceReviewState.runOutput = 'Ошибка запуска проверки. Попробуйте ещё раз.';
        render();
      },
    });
    return true;
  }

  if (e.target.closest('[data-prac-review-next]')) {
    advancePracticeReviewNextTask();
    return true;
  }

  const revResetBtn = e.target.closest('[data-prac-review-reset]');
  if (revResetBtn) {
    const tid = parseInt(revResetBtn.getAttribute('data-prac-review-reset') || '', 10);
    const tObj = IDE_TASKS_BY_ID[tid];
    if (tObj) {
      practiceReviewState.codeDraft = tObj.initialCode || '';
      saveIdeDraft(tid, practiceReviewState.codeDraft);
      practiceReviewState.runStatus = null;
      practiceReviewState.runOutput = '';
      renderNav();
      render();
    }
    return true;
  }

  if (e.target.closest('[data-prac-review-hint]')) {
    practiceReviewState.hintLevel = (practiceReviewState.hintLevel || 0) + 1;
    practiceReviewState.accSocratesOpen = true;
    if (practiceReviewState.hintLevel >= 2) practiceReviewState.usedHelp = true;
    render();
    return true;
  }

  const revMobTab = e.target.closest('[data-prac-review-mob-tab]');
  if (revMobTab) {
    practiceReviewState.mobileTab = revMobTab.getAttribute('data-prac-review-mob-tab') || 'spec';
    render();
    return true;
  }
  return false;
}
