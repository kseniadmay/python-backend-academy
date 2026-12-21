/**
 * Инициализационные хуки загрузки SPA, маршрутных событий и PWA Service Worker.
 */
import { playSound } from '../core/audio.js';
import { saveState } from '../core/persistence.js';
import { runtimeCache, uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { practiceReviewState, state } from '../core/store.js';
import { applyThemeIcon, toggleTheme, ttmEl } from '../core/theme.js';
import { bumpStreak } from '../core/time_and_streak.js';
import {
  goAdvancedDiag,
  nextDiagQuestion,
  restartDiag,
  selectDiagAnswer,
  skipAdvancedDiag,
  startDiag,
} from '../domain/diagnostic.js';
import { toggleMastered } from '../domain/echelons.js';
import {
  advanceLessonStage,
  answerLessonCheck,
  lessonHint,
  verifyCommandStage,
  verifyLessonStage,
} from '../domain/lesson_engine.js';
import { recordTaskSrsReview } from '../domain/practical_srs.js';
import { syncDynamicEchelonLabels } from '../domain/tracks.js';
import { showTactileToast } from '../ui/effects.js';
import { closeMobileDrawer } from '../ui/navigation.js';
import { _initReviewedDue, _isSameDay, _savedDueQueue } from '../views/cards_hub.js';
import { render } from '../views/router.js';
import { runSandbox } from '../views/sandbox.js';
import { initFlashcardTouchGestures, initMobileDrawerSwipeGestures } from './touch_gestures.js';

export function init_events_boot_0() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.ru-en-btn');
    if (!btn) return;
    const lang = btn.getAttribute('data-lang');
    document.querySelectorAll('.ru-en-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
    showTactileToast(lang === 'en' ? 'English version is in active development 🚀' : 'Выбран русский язык 🇷🇺');
  });
}

function handleCoreClickEvents(e) {
  const tabItem = e.target.closest('.tabbar__item');
  if (tabItem) {
    const route = tabItem.getAttribute('data-route') || tabItem.getAttribute('href')?.replace(/^#/, '');
    if (route) {
      e.preventDefault();
      try {
        playSound('tick');
      } catch (err) {
        logRuntimeWarning('events/boot', err);
      }
      if (location.hash !== '#' + route) location.hash = '#' + route;
      render();
      return;
    }
  }
  const card = e.target.closest('[data-open]');
  if (card) {
    location.hash = '#/topic/' + card.getAttribute('data-open');
    return;
  }
  const m = e.target.closest('[data-master]');
  if (m) {
    toggleMastered(m.getAttribute('data-master'), true);
    render();
    return;
  }
  const um = e.target.closest('[data-unmaster]');
  if (um) {
    toggleMastered(um.getAttribute('data-unmaster'), false);
    render();
    return;
  }
  if (e.target.closest('[data-diag-start]')) {
    startDiag();
    return;
  }
  const da = e.target.closest('[data-diag-answer]');
  if (da) {
    selectDiagAnswer(parseInt(da.getAttribute('data-diag-answer'), 10));
    return;
  }
  if (e.target.closest('[data-diag-next]')) {
    nextDiagQuestion();
    return;
  }
  if (e.target.closest('[data-diag-goadv]')) {
    goAdvancedDiag();
    return;
  }
  if (e.target.closest('[data-diag-skipadv]')) {
    skipAdvancedDiag();
    return;
  }
  if (e.target.closest('[data-diag-restart]')) {
    restartDiag();
    return;
  }
  const dm = e.target.closest('[data-diag-mark]');
  if (dm) {
    toggleMastered(dm.getAttribute('data-diag-mark'), true);
    render();
    return;
  }
  const ln = e.target.closest('[data-lesson-next]');
  if (ln) {
    advanceLessonStage(ln.getAttribute('data-lesson-next'));
    return;
  }
  const lc = e.target.closest('[data-lesson-check]');
  if (lc) {
    answerLessonCheck(parseInt(lc.getAttribute('data-lesson-check'), 10));
    return;
  }
  const lh = e.target.closest('[data-lesson-hint]');
  if (lh) {
    lessonHint(lh.getAttribute('data-lesson-hint'));
    return;
  }
  const lv = e.target.closest('[data-lesson-verify]');
  if (lv) {
    verifyLessonStage(lv.getAttribute('data-lesson-verify'));
    return;
  }
  const lvc = e.target.closest('[data-lesson-verify-cmd]');
  if (lvc) {
    verifyCommandStage(lvc.getAttribute('data-lesson-verify-cmd'));
    return;
  }
  if (e.target.id === 'run-btn') {
    runSandbox();
  }
}

export function init_events_boot_1() {
  document.addEventListener('click', handleCoreClickEvents);
  document.getElementById('theme-toggle-d')?.addEventListener('click', toggleTheme);
  if (ttmEl) ttmEl.addEventListener('click', toggleTheme);
  window.addEventListener('hashchange', () => {
    try {
      closeMobileDrawer(true);
    } catch (err) {
      logRuntimeWarning('events/boot', err);
    }
    const curH = location.hash || '';
    const curRev = runtimeCache.stateRevision || 0;
    if (
      runtimeCache.lastRenderedHash === curH &&
      runtimeCache.lastRenderedRev === curRev &&
      Date.now() - (runtimeCache.lastRenderedAt || 0) < 150
    ) {
      return;
    }
    render();
  });
}

export function init_events_boot_2() {
  // theoryAudioPlayer экспортирован как чистый ES-модуль из core/audio.js
}

export function init_events_boot_3() {
  runtimeCache.stateRevision = runtimeCache.stateRevision || 1;
  runtimeCache.lastBackupMirrorAt = 0;
  bumpStreak();
  saveState(state);
}

export function init_events_boot_4() {
  syncDynamicEchelonLabels();
}

export function init_events_boot_5() {
  uiSession.snippetOutputs = uiSession.snippetOutputs || {};
}

export function init_events_boot_6() {
  // Хелперы подсветки и нормализации кода экспортируются напрямую через ES-модули
}

export function init_events_boot_7() {
  if (!runtimeCache.zenSurrenderHandlerBound) {
    runtimeCache.zenSurrenderHandlerBound = true;
    document.addEventListener('click', (ev) => {
      const btn = ev.target?.closest ? ev.target.closest('[data-zen-surrender-task]') : null;
      if (!btn) return;
      ev.preventDefault();
      const tidRaw = btn.getAttribute('data-zen-surrender-task');
      const tid = Number(tidRaw);
      if (!tidRaw || Number.isNaN(tid)) return;
      const skillId = btn.getAttribute('data-zen-surrender-skill') || '';
      const fails = Math.max(2, Number(btn.getAttribute('data-zen-surrender-fails')) || 2);
      uiSession.zenSurrenderedTasks = uiSession.zenSurrenderedTasks || {};
      uiSession.zenSurrenderedTasks[String(tid)] = true;
      try {
        recordTaskSrsReview(tid, {
          skillId,
          failedAttempts: fails,
          usedHelp: true,
          outcome: 'again',
          explicitRating: true,
          fromPracticeReview: Boolean(practiceReviewState?.active),
        });
      } catch (err) {
        logRuntimeWarning('zen-surrender:srs', err);
      }
      try {
        render();
      } catch (err) {
        logRuntimeWarning('zen-surrender:render', err);
      }
      requestAnimationFrame(() => {
        document.querySelector('.zen-solution-card')?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }
  if (_isSameDay && Array.isArray(_savedDueQueue)) {
    _savedDueQueue.forEach((item, idx) => {
      if (item && (item.reviewed === true || item.answered === true)) {
        _initReviewedDue[idx] = true;
      }
    });
  }
}

export function init_events_boot_8() {
  initFlashcardTouchGestures();
  initMobileDrawerSwipeGestures();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('sw.js?v=260')
        .then((reg) => {
          try {
            reg.update();
          } catch (err) {
            logRuntimeWarning('sw:update', err);
          }
        })
        .catch((err) => logRuntimeWarning('sw:register', err));
    });
  }
  applyThemeIcon();
}
