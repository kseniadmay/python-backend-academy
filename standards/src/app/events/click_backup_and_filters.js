import { playSound, togglePomodoro } from '../core/audio.js';
import { ACADEMY_SCHEMA_VERSION, IDE_DRAFTS_KEY, PRE_RESET_BACKUP_KEY } from '../core/constants.js';
import { html, renderHtml } from '../core/html.js';
import { getIdeSolvedMap, performFullProgressSave, saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { mergeIdeDraftMaps, mergeIdeStatusMaps, mergeProgressStates, safeParseJsonObj } from '../core/state_merge.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { appStore, lessonMicroState, pySkillViewState, state, trackFilterState } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { getEchelonProgress, resolveEchelonId } from '../domain/echelons.js';
import { selectPracticeTask, syncActiveEditorDrafts } from '../domain/editor_drafts.js';
import {
  saveLessonDraftState,
  savePracticeHubPosState,
  saveReadingPosition,
  saveUnitTestDraftState,
} from '../domain/lesson_engine.js';
import { saveCardsHubPosState } from '../domain/srs.js';
import { ALL_PY_SKILLS, getTrackForSkill } from '../domain/tracks.js';
import { getFirstUnmasteredSkillInEchelon, startTwoMinuteMicroStep } from '../domain/tracks_echelon_meta.js';
import { awardXp } from '../domain/tracks_gamification.js';
import { showTactileToast, showToast } from '../ui/effects.js';
import { releaseModalFocusTrap } from '../ui/modal_focus.js';
import { importAndMergeBackupJsonString, openHandoverModal, renderQuizModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';
/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTapChipAndChunkRevealClick(e) {
  const tc = e.target.closest('[data-tap-chip-val]');
  if (tc) {
    const val = tc.getAttribute('data-tap-chip-val');

    const key = tc.getAttribute('data-tap-chip-key') || '';

    const correct = tc.getAttribute('data-tap-chip-correct');

    if (!uiSession.tapExState) uiSession.tapExState = {};

    const prevVal = uiSession.tapExState[key];

    const newVal = prevVal === val ? null : val;

    uiSession.tapExState[key] = newVal;

    const isNowCorrect = newVal === correct;

    if (navigator?.vibrate)
      try {
        navigator.vibrate(isNowCorrect ? [15] : [30, 40, 30]);
      } catch (e) {
        logRuntimeWarning('events/click_main', e);
      }

    if (!uiSession.tapExSolved) uiSession.tapExSolved = {};

    if (isNowCorrect && !uiSession.tapExSolved[key]) {
      uiSession.tapExSolved[key] = true;

      awardXp(10);
    }

    render();

    return true;
  }

  const chunkRevBtn = e.target.closest('[data-chunk-reveal-step]');
  if (chunkRevBtn) {
    const mode = chunkRevBtn.getAttribute('data-chunk-reveal-step');

    if (mode === 'lesson') {
      lessonMicroState.chunkIdx = 999;

      saveLessonDraftState();
    } else {
      pySkillViewState.sprintCelebration = null;

      pySkillViewState.chunkIdx = 999;

      saveReadingPosition();
    }

    render();

    return true;
  }

  const pnsBtn = e.target.closest('[data-priority-next-skill]');
  if (pnsBtn) {
    const sid = pnsBtn.getAttribute('data-priority-next-skill');

    if (sid) {
      const tr = getTrackForSkill(sid);

      location.hash = '#' + tr.routePrefix + '/skill/' + sid;

      render();
    }

    return true;
  }

  const usBtn = e.target.closest('[data-unit-sort]');
  if (usBtn) {
    ensureExtendedState();

    state.unitSortMode = usBtn.getAttribute('data-unit-sort') === 'number' ? 'number' : 'priority';

    saveState(state);

    render();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleTrackTierAndPartFilterClick(e) {
  const ttfBtn = e.target.closest('[data-track-tier-filter]');
  if (ttfBtn) {
    trackFilterState.tier = ttfBtn.getAttribute('data-track-tier-filter') || 'all';

    render();

    return true;
  }

  const oenBtn = e.target.closest('[data-open-echelon-next]');
  if (oenBtn) {
    const targetEchId = resolveEchelonId(oenBtn.getAttribute('data-open-echelon-next'));

    const p = getEchelonProgress(targetEchId);

    if (p.isInDevelopment) {
      if (showTactileToast) {
        showTactileToast(`🛠️ Раздел «${p.title}» пока в разработке`);
      }

      return true;
    }

    const sk = p.nextSkill || p.skills?.[0] || getFirstUnmasteredSkillInEchelon(targetEchId) || ALL_PY_SKILLS[0];

    if (sk) {
      const tr = getTrackForSkill(sk.id);

      location.hash = '#' + tr.routePrefix + '/skill/' + sk.id;

      render();
    }

    return true;
  }

  const bpf = e.target.closest('[data-backend-part-filter]');
  if (bpf) {
    trackFilterState.backendPart = bpf.getAttribute('data-backend-part-filter') || 'all';

    render();

    return true;
  }

  const optBtn = e.target.closest('[data-open-practice-task]');
  if (optBtn) {
    const tid = parseInt(optBtn.getAttribute('data-open-practice-task') || '', 10);

    if (tid && IDE_TASKS_BY_ID[tid]) {
      selectPracticeTask(tid);
    }

    try {
      playSound('tick');
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    location.hash = '#/practice?task=' + tid;

    render();

    return true;
  }

  const qzBtn = e.target.closest('[data-open-quiz-modal]');
  if (qzBtn) {
    const uid = qzBtn.getAttribute('data-open-quiz-modal') || '1.1';

    const trKey = qzBtn.getAttribute('data-track') || 'python';

    try {
      playSound('tick');
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    renderQuizModal(uid, trKey);

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleLockedNoticeAndHandoverClick(e) {
  const lockedThemeEl = e.target.closest('[data-locked-clean-title], .dash-theme-link--locked');
  if (lockedThemeEl) {
    e.preventDefault();

    e.stopPropagation();

    const cTitle = lockedThemeEl.getAttribute('data-locked-clean-title') || '';

    showToast('Сначала завершите текущую тему: ' + cTitle, 'info');

    return true;
  }

  const qmBtn = e.target.closest('[data-quick-microstep]');
  if (qmBtn) {
    pySkillViewState.sprintCelebration = null;

    const sid = qmBtn.getAttribute('data-quick-microstep') || '';

    const kid = qmBtn.getAttribute('data-quick-kid') || '';

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    startTwoMinuteMicroStep(sid, kid);

    return true;
  }

  if (e.target.closest('[data-open-handover]')) {
    openHandoverModal();
    return true;
  }

  if (e.target.closest('[data-close-handover]') || e.target.id === 'handover-modal') {
    const m = document.getElementById('handover-modal');

    if (m) {
      releaseModalFocusTrap(m);
      m.remove();
    }

    return true;
  }

  if (e.target.closest('[data-copy-handover]')) {
    const box = document.getElementById('handover-md-box');

    if (box && navigator.clipboard) {
      navigator.clipboard.writeText(box.value || '');
    }

    const copyHandoverBtn = e.target.closest('[data-copy-handover]');
    if (copyHandoverBtn) copyHandoverBtn.textContent = '✓ Скопировано в буфер обмена!';

    return true;
  }

  if (e.target.closest('[data-import-json]')) {
    const box = document.getElementById('handover-json-box');
    const stEl = document.getElementById('handover-import-status');
    const rawVal = box ? box.value || '' : '';
    void (async () => {
      try {
        await importAndMergeBackupJsonString(rawVal);
        const m = document.getElementById('handover-modal');
        if (m) m.remove();
        render();
      } catch (err) {
        if (stEl) {
          stEl.style.color = '#ef4444';
          stEl.textContent = 'Ошибка формата JSON: ' + (err instanceof Error ? err.message : String(err));
        } else {
          alert('Ошибка формата JSON: ' + err);
        }
      }
    })();
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleBackupDownloadClick(e) {
  if (e.target.closest('[data-action="quick-save-backup"]')) {
    performFullProgressSave({ download: true });
    const fb = document.getElementById('settings-save-feedback');
    if (fb) {
      fb.style.opacity = '1';
      fb.style.color = isLightThemeActive() ? '#6d28d9' : '#10b981';
      fb.textContent = '✓ Прогресс сохранён и скачан';
      setTimeout(function () {
        if (fb) fb.style.opacity = '0';
      }, 3000);
    }
    const btn = e.target.closest('[data-action="quick-save-backup"]');
    if (btn) {
      const origNodes = Array.from(btn.childNodes);
      renderHtml(btn, html`<span>✓</span> <span>Сохранено!</span>`);
      btn.style.background = isLightThemeActive() ? '#6d28d9' : '#059669';
      setTimeout(function () {
        if (btn) {
          btn.replaceChildren(...origNodes);
          btn.style.background = '';
        }
      }, 2000);
    }
    return true;
  }

  if (e.target.closest('[data-action="quick-upload-backup"]')) {
    const fi = document.getElementById('settings-file-input');
    if (fi) fi.click();
    return true;
  }

  if (e.target.closest('[data-download-backup]')) {
    try {
      syncActiveEditorDrafts();

      saveLessonDraftState();

      saveReadingPosition();

      saveUnitTestDraftState();

      saveCardsHubPosState();

      savePracticeHubPosState();

      const exportObj = {
        schemaVersion: ACADEMY_SCHEMA_VERSION,

        exportedAt: new Date().toISOString(),

        academyState: state,

        ideStatus: getIdeSolvedMap(),

        ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {},
      };

      const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });

      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');

      a.href = url;

      a.download = 'python_backend_academy_backup_' + dateIsoKey(new Date()) + '.json';

      document.body.appendChild(a);

      a.click();

      a.remove();

      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    return true;
  }

  if (e.target.closest('[data-upload-backup-btn]')) {
    const fi = document.getElementById('handover-file-input');

    if (fi) fi.click();

    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handlePreResetRestoreClick(e) {
  if (e.target.closest('[data-restore-pre-reset]')) {
    try {
      const raw = localStorage.getItem(PRE_RESET_BACKUP_KEY);

      const snap = safeParseJsonObj(raw);

      if (snap) {
        if (snap.academyState) {
          appStore.setState(mergeProgressStates(state, snap.academyState));
          saveState(state);
        }

        if (snap.ideStatus) {
          const mergedIde = mergeIdeStatusMaps(
            getIdeSolvedMap(),
            /** @type {Record<string, string>} */ (snap.ideStatus)
          );

          const ideSer = JSON.stringify(mergedIde);

          localStorage.setItem('practice-ide-status', ideSer);

          try {
            localStorage.setItem('practice-ide-status-backup', ideSer);
          } catch (ignore) {
            logRuntimeWarning('events/click_main', ignore);
          }
        }

        if (snap.ideDrafts) {
          const curDr = /** @type {Record<string, string>} */ (
            safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {}
          );

          const mergedDr = mergeIdeDraftMaps(curDr, /** @type {Record<string, string>} */ (snap.ideDrafts));

          try {
            localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr));
          } catch (ignore) {
            logRuntimeWarning('events/click_main', ignore);
          }
        }

        const m = document.getElementById('handover-modal');

        if (m) m.remove();

        render();
      }
    } catch (err) {
      logRuntimeWarning('events/click_main', err);
    }

    return true;
  }

  // Pomodoro & Zen & Sound

  if (e.target.closest('[data-pomo-toggle]')) {
    togglePomodoro();
    return true;
  }

  const ps = e.target.closest('[data-pomo-set]');
  if (ps) {
    togglePomodoro(parseInt(ps.getAttribute('data-pomo-set') || '', 10));
    return true;
  }

  if (e.target.closest('[data-toggle-zen]')) {
    document.body.classList.toggle('zen-mode');

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    render();

    return true;
  }

  if (e.target.closest('[data-toggle-sound]')) {
    state.soundEnabled = !state.soundEnabled;

    saveState(state);

    if (state.soundEnabled) {
      try {
        playSound('complete');
      } catch (e) {
        logRuntimeWarning('events/click_main', e);
      }

      showTactileToast('🔊 Звуковые эффекты включены');
    } else {
      showTactileToast('🔇 Звуковые эффекты выключены');
    }

    render();

    return true;
  }
  return false;
}
