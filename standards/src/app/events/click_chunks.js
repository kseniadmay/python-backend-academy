import { LESSONS } from '../../data/curriculum_core.js';
import { playSound, togglePomodoro } from '../core/audio.js';
import {
  ACADEMY_SCHEMA_VERSION,
  ICONS,
  IDE_DRAFTS_KEY,
  NOTE_STEP_CHECKS,
  PRE_RESET_BACKUP_KEY,
} from '../core/constants.js';
import { renderTrustedHtml } from '../core/html.js';
import { getIdeSolvedMap, performFullProgressSave, saveIdeDraft, saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import {
  ensureExtendedState,
  mergeIdeDraftMaps,
  mergeIdeStatusMaps,
  mergeProgressStates,
  safeParseJsonObj,
} from '../core/state_sanitize.js';
import {
  lessonMicroState,
  lessonState,
  pySkillViewState,
  set_backendPartFilter,
  set_dashStage,
  set_state,
  set_trackTierFilter,
  state,
} from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { getEchelonProgress, getOrderedEchelonIds, resolveEchelonId } from '../domain/echelons.js';
import {
  ensurePySkillState,
  saveLessonDraftState,
  savePracticeHubPosState,
  saveReadingPosition,
  saveUnitTestDraftState,
} from '../domain/lesson_engine.js';
import { saveCardsHubPosState } from '../domain/srs.js';
import {
  ALL_NOTES_COMBINED,
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  awardXp,
  getDefaultActiveEchelonId,
  getFirstUnmasteredSkillInEchelon,
  getSkillCompletionBreakdown,
  getSkillMP,
  getTrackForSkill,
  getTrackForUnit,
  getUnitCompletionSummary,
  PY_SKILLS_BY_ID,
  startTwoMinuteMicroStep,
  todayXp,
} from '../domain/tracks.js';
import { buildSrsNoteChunkBeadsHTML } from '../ui/beads_and_srs_ui.js';
import { getStepChunks, splitHtmlIntoMicroSteps, splitStepHtmlIntoChunks } from '../ui/chunking.js';
import { showTactileToast, showToast } from '../ui/effects.js';
import { closeSilkSheet } from '../ui/silk_sheet.js';
import { getNoteCompletionCta } from '../ui/zen_ide.js';
import { selectPracticeTask, syncActiveEditorDrafts } from '../views/cards_hub.js';
import { render } from '../views/router.js';
import {
  getCurrentBugContextString,
  importAndMergeBackupJsonString,
  openBugReportModal,
  openHandoverModal,
  renderQuizModal,
} from '../views/settings_and_search.js';
import { followNoteChunkScroll, patchPySkillTheoryStepInPlace } from './in_place_patches.js';

export function handleClickGroup16(e) {
  // Pro Mode Tap-to-Cycle echelon
  const proCycleBtn = e.target.closest('[data-cycle-echelon]');
  if (proCycleBtn) {
    const curEchId = resolveEchelonId((state && state.selectedEchelon) || getDefaultActiveEchelonId());
    const availableIds = getOrderedEchelonIds().filter((id) => !getEchelonProgress(id).isInDevelopment);
    const curIdx = availableIds.indexOf(curEchId);
    const nextEchId =
      availableIds.length > 0 ? availableIds[(curIdx + 1) % availableIds.length] : getDefaultActiveEchelonId();
    state.selectedEchelon = nextEchId;
    saveState();
    render();
    return true;
  }

  // Pro Mode jump to active lesson via Floating Beacon
  if (e.target.closest('[data-open-echelon-modal]')) {
    const modal = document.getElementById('path-echelon-modal');
    const backdrop = document.getElementById('path-echelon-modal-backdrop');
    if (modal) {
      modal.style.display = 'block';
      setTimeout(() => {
        modal.classList.add('is-open');
      }, 10);
    }
    if (backdrop) {
      backdrop.style.display = 'block';
      setTimeout(() => {
        backdrop.classList.add('is-open');
      }, 10);
    }
    return true;
  }

  const proJumpBtn = e.target.closest('[data-pro-jump-active]');
  if (proJumpBtn) {
    setTimeout(() => {
      const activeRow = document.querySelector('.pro-lesson-row--active') || document.querySelector('.pro-hero-card');
      if (activeRow) {
        activeRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        activeRow.classList.remove('pulse-highlight');
        void activeRow.offsetWidth;
        activeRow.classList.add('pulse-highlight');
      }
    }, 40);
    return true;
  }

  // Pro Mode CTA start
  const proStartBtn = e.target.closest('[data-pro-start]');
  if (proStartBtn) {
    const uid = proStartBtn.getAttribute('data-pro-start');
    const u = ALL_UNITS_COMBINED.find((x) => x.id === uid);
    if (u) {
      const track = getTrackForUnit(uid);
      const activeSkill = (u.skills || []).find((s) => getSkillMP(s.id) < 80) || (u.skills && u.skills[0]);
      const targetSkillId = activeSkill ? activeSkill.id : '';
      location.hash = targetSkillId ? `#${track.routePrefix}/skill/${targetSkillId}` : `#${track.routePrefix}`;
    }
    return true;
  }

  // Прямой переход в Рубежный зачёт юнита из раскрытого списка Про-пути
  const unitExamBtn = e.target.closest('[data-open-unit-exam]');
  if (unitExamBtn) {
    const uid = unitExamBtn.getAttribute('data-open-unit-exam');
    const tr = getTrackForUnit(uid);
    playSound('tick');
    location.hash = `#${tr.routePrefix}/unittest/${uid}`;
    return true;
  }

  // Pro Mode lesson row click
  const proRow = e.target.closest('.pro-lesson-row[data-unit-id]');
  if (proRow) {
    const uid = proRow.getAttribute('data-unit-id');
    const u = ALL_UNITS_COMBINED.find((x) => x.id === uid);
    if (u) {
      const track = getTrackForUnit(uid);
      const uSum = getUnitCompletionSummary(u);
      if (uSum && uSum.allMaterialsDone && !uSum.isUnitTestPassed) {
        location.hash = `#${track.routePrefix}/unittest/${uid}`;
        return true;
      }
      const activeSkill =
        (u.skills || []).find((s) => {
          if (getSkillCompletionBreakdown) {
            const bd = getSkillCompletionBreakdown(s.id);
            return !bd.fullyCompleted && !bd.allMaterialsDone;
          }
          return getSkillMP(s.id) < 80;
        }) ||
        (u.skills && u.skills[0]);
      const targetSkillId = activeSkill ? activeSkill.id : '';
      location.hash = targetSkillId ? `#${track.routePrefix}/skill/${targetSkillId}` : `#${track.routePrefix}`;
    }
    return true;
  }

  if (e.target.closest('[data-open-bug-modal]')) {
    openBugReportModal();
    return true;
  }
  return false;
}

export function handleClickGroup17(e) {
  if (e.target.closest('[data-close-bug-modal]') || e.target.id === 'bug-report-modal') {
    const bm = document.getElementById('bug-report-modal');

    if (bm) bm.remove();

    return true;
  }
  return false;
}

export function handleClickGroup18(e) {
  if (e.target.closest('[data-save-bug-report]')) {
    const inp = document.getElementById('bug-report-input');

    const txt = inp ? inp.value.trim() : '';

    if (txt) {
      ensureExtendedState();

      if (!Array.isArray(state.bugReports)) state.bugReports = [];

      const reportItem = {
        context: getCurrentBugContextString(),

        text: txt,

        createdAt: new Date().toLocaleString('ru-RU'),

        timestamp: new Date().toISOString(),
      };

      state.bugReports.push(reportItem);

      saveState(state);

      // Submit immediately to local server API queue if reachable

      try {
        fetch('/api/bug-report', {
          method: 'POST',

          headers: { 'Content-Type': 'application/json' },

          body: JSON.stringify(reportItem),
        }).catch(function (err) {
          console.warn('[BugReport] Local server offline, saved in localStorage:', err);
        });
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      // Submit to GitHub Gist if credentials present

      try {
        const gistToken = state.gistToken || localStorage.getItem('academy_gist_token');

        const gistId = state.gistId || localStorage.getItem('academy_gist_id');

        if (gistToken && gistId) {
          fetch(`https://api.github.com/gists/${gistId}`, {
            method: 'PATCH',

            headers: {
              Authorization: `Bearer ${gistToken}`,

              'Content-Type': 'application/json',

              Accept: 'application/vnd.github+json',
            },

            body: JSON.stringify({
              files: {
                'user_feedback_queue.json': {
                  content: JSON.stringify(state.bugReports, null, 2),
                },
              },
            }),
          }).catch((err) => logRuntimeWarning('events/click_chunks', err));
        }
      } catch (err) {
        logRuntimeWarning('events/click_main', err);
      }

      openBugReportModal();
    }

    return true;
  }
  return false;
}

export function handleClickGroup19(e) {
  if (e.target.closest('[data-copy-bug-reports]')) {
    const box = document.getElementById('bug-reports-export-box');

    if (box && navigator.clipboard) {
      navigator.clipboard.writeText(box.value);
    }

    e.target.closest('[data-copy-bug-reports]').textContent = '✓ Скопировано!';

    return true;
  }

  if (e.target.closest('[data-download-bug-reports]')) {
    try {
      const blob = new Blob([JSON.stringify(state.bugReports || [], null, 2)], { type: 'application/json' });

      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');

      a.href = url;

      a.download = 'academy_bug_reports_' + dateIsoKey(new Date()) + '.json';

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

  const dsBtn = e.target.closest('[data-dash-stage]');
  if (dsBtn) {
    set_dashStage(parseInt(dsBtn.getAttribute('data-dash-stage'), 10) || 1);

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    render();

    return true;
  }
  return false;
}

function revealBackSlotBtn(btn) {
  if (!btn) return;
  btn.style.visibility = 'visible';
  btn.style.opacity = '1';
  btn.style.pointerEvents = 'auto';
  btn.removeAttribute('disabled');
  btn.removeAttribute('aria-hidden');
}

function hideBackSlotBtn(btn) {
  if (!btn) return;
  btn.style.visibility = 'hidden';
  btn.style.opacity = '0';
  btn.style.pointerEvents = 'none';
  btn.setAttribute('disabled', '');
  btn.setAttribute('aria-hidden', 'true');
}

function syncSprintXpPill() {
  const xpPill = document.querySelector('.sprint-xp-pill');
  if (!xpPill) return;
  const dayXpVal = todayXp();
  xpPill.textContent = `🔥 +${dayXpVal}°C за сутки`;
  xpPill.title = `Заработано за сутки: ${dayXpVal} XP`;
}

function handleLessonChunkMore(chunkMoreBtn) {
  const curLid = lessonMicroState.lessonId || (lessonState ? lessonState.lessonId : 'unknown');
  const curSIdx = lessonMicroState.stepIdx || 0;
  const nextCIdx = (lessonMicroState.chunkIdx || 0) + 1;
  const chunkKey = `lesson:${curLid}:${curSIdx}:${nextCIdx}`;
  if (!state.unlockedChunks[chunkKey]) {
    state.unlockedChunks[chunkKey] = true;
    awardXp(10);
  }
  lessonMicroState.chunkIdx = nextCIdx;
  saveLessonDraftState();
  const feedContainer = document.getElementById('lesson-theory-text');
  const l = LESSONS[curLid] || { theory: '', title: '' };
  const steps = splitHtmlIntoMicroSteps(l.theory, l.title);
  const curStep = steps[curSIdx] || { title: '', html: '' };
  const chunks = splitStepHtmlIntoChunks(curStep.html);
  if (!feedContainer || !feedContainer.isConnected || nextCIdx >= chunks.length) {
    render();
    return;
  }
  feedContainer.querySelectorAll('.feed-chunk-new').forEach((el) => {
    el.classList.remove('feed-chunk-new');
    el.classList.add('feed-chunk-prev');
  });
  const newEl = document.createElement('div');
  newEl.className = 'feed-chunk feed-chunk-new lesson-theory';
  newEl.setAttribute('data-chunk-idx', String(nextCIdx));
  renderTrustedHtml(newEl, chunks[nextCIdx]);
  feedContainer.appendChild(newEl);

  if (nextCIdx + 1 >= chunks.length) {
    chunkMoreBtn.removeAttribute('data-chunk-more');
    if (curSIdx + 1 < steps.length) {
      chunkMoreBtn.setAttribute('data-lstep-jump', String(curSIdx + 1));
      chunkMoreBtn.textContent = `Следующий шаг (${curSIdx + 2}/${steps.length}) (+5°C)`;
    } else {
      chunkMoreBtn.setAttribute('data-lesson-next', 'check');
      renderTrustedHtml(chunkMoreBtn, `Дальше: мини-проверка (+5°C) ${ICONS.arrowRight}`);
    }
  }
  const cardParent = feedContainer.closest('.interactive-step-card');
  if (cardParent) revealBackSlotBtn(cardParent.querySelector('[data-chunk-prev]'));
  const sprintPct = Math.min(
    100,
    Math.max(
      10,
      Math.round(((curSIdx + (nextCIdx + 1) / Math.max(1, chunks.length)) / Math.max(1, steps.length)) * 100)
    )
  );
  const fillEl = document.querySelector('.sprint-progress-fill');
  if (fillEl) fillEl.style.width = `${sprintPct}%`;
  syncSprintXpPill();
  followNoteChunkScroll(newEl);
}

function handlePySkillChunkMore(chunkMoreBtn) {
  pySkillViewState.sprintCelebration = null;
  const activeK = pySkillViewState.kId || 'unknown';
  const curSIdx = pySkillViewState.stepIdx || 0;
  const nextCIdx = (pySkillViewState.chunkIdx || 0) + 1;
  const chunkKey = `skill:${activeK}:${curSIdx}:${nextCIdx}`;
  if (!state.unlockedChunks[chunkKey]) {
    state.unlockedChunks[chunkKey] = true;
    awardXp(10);
  }
  pySkillViewState.chunkIdx = nextCIdx;
  saveReadingPosition();
  const feedContainer = document.getElementById('py-theory-text');
  const sk = ensurePySkillState(pySkillViewState.sid);
  const noteObj = ALL_NOTES_COMBINED[activeK] || { steps: [] };
  const steps = noteObj.steps || [];
  const curStep = steps[curSIdx] || { title: '', html: '' };
  const pureStepTitle = (curStep.title || `Шаг ${curSIdx + 1}`)
    .replace(/^К-\d+\s*[:·•-]\s*/i, '')
    .trim()
    .replace(/^\d+[.)\s\-·•]+\s*/, '')
    .trim();
  const chunks = getStepChunks(curStep, pureStepTitle);
  if (!feedContainer || !feedContainer.isConnected || nextCIdx >= chunks.length) {
    render();
    return;
  }
  feedContainer.querySelectorAll('.feed-chunk-new').forEach((el) => {
    el.classList.remove('feed-chunk-new');
    el.classList.add('feed-chunk-prev');
  });
  const newEl = document.createElement('div');
  newEl.className = 'feed-chunk feed-chunk-new lesson-theory';
  newEl.setAttribute('data-chunk-idx', String(nextCIdx));
  renderTrustedHtml(newEl, chunks[nextCIdx]);
  feedContainer.appendChild(newEl);

  if (nextCIdx + 1 >= chunks.length) {
    if (NOTE_STEP_CHECKS[`${activeK}:${curSIdx}`]) {
      saveReadingPosition();
      render();
      return;
    }
    chunkMoreBtn.removeAttribute('data-chunk-more');
    if (curSIdx + 1 < steps.length) {
      chunkMoreBtn.setAttribute('data-py-next-step', curSIdx + 1);
      renderTrustedHtml(chunkMoreBtn, '<span>Следующий шаг</span>');
    } else {
      const cta = getNoteCompletionCta(activeK, sk);
      chunkMoreBtn.setAttribute(cta.attrName, cta.attrVal);
      renderTrustedHtml(chunkMoreBtn, `<span>${cta.text}</span>`);
    }
  }
  const cardParent =
    feedContainer.closest('.interactive-step-card') || feedContainer.closest('.cards-hub-container') || document;
  revealBackSlotBtn(cardParent?.querySelector('[data-chunk-prev]'));
  syncSprintXpPill();
  followNoteChunkScroll(newEl);
}

export function handleClickGroup20(e) {
  const chunkMoreBtn = e.target.closest('[data-chunk-more]');
  if (!chunkMoreBtn) return false;
  const mode = chunkMoreBtn.getAttribute('data-chunk-more');
  ensureExtendedState();
  if (!state.unlockedChunks) state.unlockedChunks = {};
  if (mode === 'lesson') handleLessonChunkMore(chunkMoreBtn);
  else handlePySkillChunkMore(chunkMoreBtn);
  return true;
}

function handleLessonChunkPrev(chunkPrevBtn) {
  const feedContainer = document.getElementById('lesson-theory-text');
  if (feedContainer && lessonMicroState.chunkIdx > 0) {
    feedContainer.querySelector(`[data-chunk-idx="${lessonMicroState.chunkIdx}"]`)?.remove();
    lessonMicroState.chunkIdx -= 1;
    saveLessonDraftState();
    const curLast = feedContainer.querySelector(`[data-chunk-idx="${lessonMicroState.chunkIdx}"]`);
    if (curLast) {
      curLast.classList.remove('feed-chunk-prev');
      curLast.classList.add('feed-chunk-new');
    }
    const cardParent = feedContainer.closest('.interactive-step-card');
    if (cardParent) {
      if (lessonMicroState.chunkIdx === 0 && (lessonMicroState.stepIdx || 0) === 0) hideBackSlotBtn(chunkPrevBtn);
      const actBtn = cardParent.querySelector('[data-lstep-jump], [data-lesson-next], [data-chunk-more]');
      if (actBtn) {
        actBtn.removeAttribute('data-lstep-jump');
        actBtn.removeAttribute('data-lesson-next');
        actBtn.setAttribute('data-chunk-more', 'lesson');
        actBtn.textContent = 'Понятно, дальше (+5°C) ➔';
      }
    }
    const curLid = lessonMicroState.lessonId || (lessonState ? lessonState.lessonId : 'unknown');
    const l = LESSONS[curLid] || { theory: '', title: '' };
    const steps = splitHtmlIntoMicroSteps(l.theory, l.title);
    const chunks = splitStepHtmlIntoChunks((steps[lessonMicroState.stepIdx || 0] || { html: '' }).html);
    const sprintPct = Math.min(
      100,
      Math.max(
        10,
        Math.round(
          (((lessonMicroState.stepIdx || 0) + (lessonMicroState.chunkIdx + 1) / Math.max(1, chunks.length)) /
            Math.max(1, steps.length)) *
            100
        )
      )
    );
    const fillEl = document.querySelector('.sprint-progress-fill');
    if (fillEl) fillEl.style.width = `${sprintPct}%`;
    return;
  }
  if (lessonMicroState.chunkIdx > 0) lessonMicroState.chunkIdx -= 1;
  else if (lessonMicroState.stepIdx > 0) {
    lessonMicroState.stepIdx -= 1;
    lessonMicroState.chunkIdx = 0;
  }
  saveLessonDraftState();
  render();
}

function handlePySkillChunkPrev(chunkPrevBtn) {
  const feedContainer = document.getElementById('py-theory-text');
  if (feedContainer && pySkillViewState.chunkIdx > 0) {
    feedContainer.querySelector(`[data-chunk-idx="${pySkillViewState.chunkIdx}"]`)?.remove();
    pySkillViewState.chunkIdx -= 1;
    pySkillViewState.stepCheckRevealed = false;
    pySkillViewState.stepCheckChosen = null;
    saveReadingPosition();
    const curLast = feedContainer.querySelector(`[data-chunk-idx="${pySkillViewState.chunkIdx}"]`);
    if (curLast) {
      curLast.classList.remove('feed-chunk-prev');
      curLast.classList.add('feed-chunk-new');
    }
    const beadsContainer = document.getElementById('py-quanta-beads');
    if (beadsContainer && !beadsContainer.querySelector('[data-py-jump-step]')) {
      const curNote = pySkillViewState.kId ? ALL_NOTES_COMBINED[pySkillViewState.kId] : null;
      const curStep = curNote?.steps?.[pySkillViewState.stepIdx || 0] || null;
      const prevChunks = curStep ? splitStepHtmlIntoChunks(curStep.html || '', curStep.title || '') : [];
      if (prevChunks.length > 1) {
        renderTrustedHtml(beadsContainer, buildSrsNoteChunkBeadsHTML(pySkillViewState.chunkIdx, prevChunks.length));
        beadsContainer.setAttribute('aria-label', `Часть ${pySkillViewState.chunkIdx + 1} из ${prevChunks.length}`);
      } else {
        beadsContainer.querySelectorAll('.dock-quantum-bead').forEach((b, idx) => {
          {
            const targetClass =
              idx < pySkillViewState.chunkIdx
                ? 'dock-quantum-bead done'
                : idx === pySkillViewState.chunkIdx
                  ? 'dock-quantum-bead active'
                  : 'dock-quantum-bead future';
            if (b.className !== targetClass) b.className = targetClass;
          }
        });
      }
    }
    const cardParent = feedContainer.closest('.interactive-step-card');
    if (cardParent) {
      if (pySkillViewState.chunkIdx === 0 && (pySkillViewState.stepIdx || 0) === 0) hideBackSlotBtn(chunkPrevBtn);
      const actBtn = cardParent.querySelector(
        '[data-py-next-step], [data-py-finish-note], [data-py-select-task], [data-py-to-next-note], [data-py-to-exam], [data-chunk-more]'
      );
      if (actBtn) {
        [
          'data-py-next-step',
          'data-py-finish-note',
          'data-py-select-task',
          'data-py-to-next-note',
          'data-py-to-exam',
        ].forEach((a) => {
          actBtn.removeAttribute(a);
        });
        actBtn.setAttribute('data-chunk-more', 'py');
        renderTrustedHtml(actBtn, '<span>Дальше</span>');
      }
    }
    return;
  }
  if (pySkillViewState.chunkIdx > 0) {
    pySkillViewState.chunkIdx -= 1;
  } else if (pySkillViewState.stepIdx > 0) {
    pySkillViewState.stepIdx -= 1;
    const sk = PY_SKILLS_BY_ID[pySkillViewState.sid] || {};
    const activeK = pySkillViewState.kId || sk.kIds?.[0];
    const prevStep = ALL_NOTES_COMBINED[activeK]?.steps?.[pySkillViewState.stepIdx];
    const purePrevTitle = prevStep
      ? (prevStep.title || `Шаг ${pySkillViewState.stepIdx + 1}`)
          .replace(/^К-\d+\s*[:·•-]\s*/i, '')
          .replace(/^\d+[.)\s\-·•]+\s*/, '')
          .trim()
      : '';
    const prevChunks = prevStep ? getStepChunks(prevStep, purePrevTitle) : [];
    pySkillViewState.chunkIdx = Math.max(0, prevChunks.length - 1);
  }
  saveReadingPosition();
  render();
}

export function handleClickGroup21(e) {
  const chunkPrevBtn = e.target.closest('[data-chunk-prev]');
  if (!chunkPrevBtn) return false;
  const mode = chunkPrevBtn.getAttribute('data-chunk-prev');
  if (mode === 'lesson') handleLessonChunkPrev(chunkPrevBtn);
  else handlePySkillChunkPrev(chunkPrevBtn);
  return true;
}

export function handleClickGroup22(e) {
  const tc = e.target.closest('[data-tap-chip-val]');
  if (tc) {
    const val = tc.getAttribute('data-tap-chip-val');

    const key = tc.getAttribute('data-tap-chip-key');

    const correct = tc.getAttribute('data-tap-chip-correct');

    if (!uiSession.tapExState) uiSession.tapExState = {};

    const prevVal = uiSession.tapExState[key];

    const newVal = prevVal === val ? null : val;

    uiSession.tapExState[key] = newVal;

    const isNowCorrect = newVal === correct;

    if (navigator && navigator.vibrate)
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

export function handleClickGroup23(e) {
  const ttfBtn = e.target.closest('[data-track-tier-filter]');
  if (ttfBtn) {
    set_trackTierFilter(ttfBtn.getAttribute('data-track-tier-filter') || 'all');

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

    const sk =
      p.nextSkill || (p.skills && p.skills[0]) || getFirstUnmasteredSkillInEchelon(targetEchId) || ALL_PY_SKILLS[0];

    if (sk) {
      const tr = getTrackForSkill(sk.id);

      location.hash = '#' + tr.routePrefix + '/skill/' + sk.id;

      render();
    }

    return true;
  }

  const bpf = e.target.closest('[data-backend-part-filter]');
  if (bpf) {
    set_backendPartFilter(bpf.getAttribute('data-backend-part-filter') || 'all');

    render();

    return true;
  }

  const optBtn = e.target.closest('[data-open-practice-task]');
  if (optBtn) {
    const tid = parseInt(optBtn.getAttribute('data-open-practice-task'), 10);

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

export function handleClickGroup24(e) {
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

    if (m) m.remove();

    return true;
  }

  if (e.target.closest('[data-copy-handover]')) {
    const box = document.getElementById('handover-md-box');

    if (box && navigator.clipboard) {
      navigator.clipboard.writeText(box.value);
    }

    e.target.closest('[data-copy-handover]').textContent = '✓ Скопировано в буфер обмена!';

    return true;
  }

  if (e.target.closest('[data-import-json]')) {
    const box = document.getElementById('handover-json-box');

    const stEl = document.getElementById('handover-import-status');

    try {
      importAndMergeBackupJsonString(box ? box.value : '');

      const m = document.getElementById('handover-modal');

      if (m) m.remove();

      render();
    } catch (err) {
      if (stEl) {
        stEl.style.color = '#ef4444';

        stEl.textContent = 'Ошибка формата JSON: ' + String(err && err.message ? err.message : err);
      } else {
        alert('Ошибка формата JSON: ' + err);
      }
    }

    return true;
  }
  return false;
}

export function handleClickGroup25(e) {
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
      const origHtml = btn.innerHTML;
      renderTrustedHtml(btn, '<span>✓</span> <span>Сохранено!</span>');
      btn.style.background = isLightThemeActive() ? '#6d28d9' : '#059669';
      setTimeout(function () {
        if (btn) {
          renderTrustedHtml(btn, origHtml);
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

export function handleClickGroup26(e) {
  if (e.target.closest('[data-restore-pre-reset]')) {
    try {
      const raw = localStorage.getItem(PRE_RESET_BACKUP_KEY);

      const snap = safeParseJsonObj(raw);

      if (snap) {
        if (snap.academyState) {
          set_state(mergeProgressStates(state, snap.academyState));
          saveState(state);
        }

        if (snap.ideStatus) {
          const mergedIde = mergeIdeStatusMaps(getIdeSolvedMap(), snap.ideStatus);

          const ideSer = JSON.stringify(mergedIde);

          localStorage.setItem('practice-ide-status', ideSer);

          try {
            localStorage.setItem('practice-ide-status-backup', ideSer);
          } catch (ignore) {
            logRuntimeWarning('events/click_main', ignore);
          }
        }

        if (snap.ideDrafts) {
          const curDr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

          const mergedDr = mergeIdeDraftMaps(curDr, snap.ideDrafts);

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
    togglePomodoro(parseInt(ps.getAttribute('data-pomo-set'), 10));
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

export function handleClickGroup27(e) {
  // Lesson micro-steps

  const lj = e.target.closest('[data-lstep-jump]');
  if (lj) {
    const nextIdx = parseInt(lj.getAttribute('data-lstep-jump'), 10);

    ensureExtendedState();

    if (!state.completedLessonSteps) state.completedLessonSteps = {};

    const curLid = lessonMicroState.lessonId || (lessonState ? lessonState.lessonId : 'unknown');

    const stepKey = `${curLid}:${nextIdx}`;

    if (nextIdx > lessonMicroState.stepIdx && !state.completedLessonSteps[stepKey]) {
      state.completedLessonSteps[stepKey] = true;

      awardXp(10);
    }

    lessonMicroState.stepIdx = nextIdx;

    lessonMicroState.chunkIdx = 0;

    saveLessonDraftState();

    render();

    return true;
  }

  if (e.target.closest('[data-lstep-toggle-full]')) {
    lessonMicroState.fullMode = !lessonMicroState.fullMode;

    saveLessonDraftState();

    render();

    return true;
  }

  // Mastery Matrix & Skill actions (Python, Web, Backend, Algorithms, Databases, Architecture, Infrastructure)

  const drt = e.target.closest('.dash-result-tile');
  if (drt) {
    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }
  }
  return false;
}

export function handleClickGroup28(e) {
  const hc = e.target.closest('[data-heat-day]');
  if (hc) {
    const hDay = hc.getAttribute('data-heat-day');

    const hXp = parseInt(hc.getAttribute('data-heat-xp'), 10) || 0;

    const isToday = hc.getAttribute('data-heat-today') === '1';

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    if (showTactileToast) {
      if (isToday) {
        if (hXp >= (state.dailyGoal || 50)) {
          showTactileToast(`🎉 Сегодня: ${hXp} XP! Дневная цель выполнена на 100%!`);
        } else if (hXp > 0) {
          showTactileToast(`⚡ Сегодня: ${hXp} из ${state.dailyGoal || 50} XP. Ещё один спринт до цели!`);
        } else {
          showTactileToast(`🔥 Сегодня пока 0 XP. Нажми «Начать спринт», чтобы зажечь огонёк!`);
        }
      } else {
        if (hXp >= (state.dailyGoal || 50)) {
          showTactileToast(`✓ ${hDay}: ${hXp} XP · Цель дня закрыта!`);
        } else if (hXp > 0) {
          showTactileToast(`⚡ ${hDay}: ${hXp} XP активности.`);
        } else {
          showTactileToast(`❄️ ${hDay}: день отдыха.`);
        }
      }
    }

    return true;
  }

  const pos = e.target.closest('[data-py-open-skill]');
  if (pos) {
    closeSilkSheet();

    const sid = pos.getAttribute('data-py-open-skill');

    const tr = getTrackForSkill(sid);

    try {
      playSound('tick');
    } catch (e) {
      logRuntimeWarning('events/click_main', e);
    }

    location.hash = '#' + tr.routePrefix + '/skill/' + sid;

    return true;
  }

  const pjn = e.target.closest('[data-py-jump-note]');
  if (pjn) {
    const parts = pjn.getAttribute('data-py-jump-note').split(':');

    const tr = getTrackForSkill(parts[0]);

    ensurePySkillState(parts[0]);

    pySkillViewState.tab = 'theory';

    pySkillViewState.kId = parts[1];

    pySkillViewState.stepIdx = 0;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    location.hash = '#' + tr.routePrefix + '/skill/' + parts[0];

    render();

    return true;
  }
  return false;
}

export function handleClickGroup29(e) {
  const pt = e.target.closest('[data-py-tab]');
  if (pt) {
    const ed = document.getElementById('py-skill-editor');

    if (ed && ed.value) {
      pySkillViewState.codeDraft = ed.value;

      if (pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, ed.value);
    }

    pySkillViewState.sprintCelebration = null;

    pySkillViewState.tab = pt.getAttribute('data-py-tab');

    saveReadingPosition();

    render();

    return true;
  }

  const pse = e.target.closest('[data-py-select-exam]');
  if (pse) {
    const unitId = pse.getAttribute('data-py-select-exam');

    const tr = getTrackForSkill(pySkillViewState.sid || '1.1.1');

    location.hash = '#' + tr.routePrefix + '/unittest/' + unitId;

    return true;
  }

  const psk = e.target.closest('[data-py-select-k]');
  if (psk) {
    const nextKId = psk.getAttribute('data-py-select-k');
    const explicitStepAttr = psk.getAttribute('data-py-select-step');
    const parsedStepIdx = explicitStepAttr !== null ? parseInt(explicitStepAttr, 10) : 0;
    const sameNoteTheory = pySkillViewState.tab === 'theory' && pySkillViewState.kId === nextKId;

    pySkillViewState.tab = 'theory';

    pySkillViewState.kId = nextKId;

    pySkillViewState.stepIdx = !Number.isNaN(parsedStepIdx) && parsedStepIdx >= 0 ? parsedStepIdx : 0;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.stepCheckRevealed = false;

    pySkillViewState.stepCheckChosen = null;

    pySkillViewState.stepPhaseCheck = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    if (sameNoteTheory && patchPySkillTheoryStepInPlace()) return true;

    render();

    return true;
  }

  const pst = e.target.closest('[data-py-step]');
  if (pst) {
    pySkillViewState.stepIdx = parseInt(pst.getAttribute('data-py-step'), 10);

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.stepCheckRevealed = false;

    pySkillViewState.stepCheckChosen = null;

    pySkillViewState.stepPhaseCheck = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    if (patchPySkillTheoryStepInPlace()) return true;

    render();

    return true;
  }
  return false;
}

export function handleClickGroup30(e) {
  const pns = e.target.closest('[data-py-next-step]');
  if (pns) {
    const nextStepIdx = parseInt(pns.getAttribute('data-py-next-step'), 10);

    ensureExtendedState();

    if (!state.completedNoteSteps) state.completedNoteSteps = {};

    const activeK = pySkillViewState.kId || 'unknown';

    const prevStepIdx = Math.max(0, Number(pySkillViewState.stepIdx) || 0);

    const stepKey = `${activeK}:${prevStepIdx}`;

    if (!state.completedNoteSteps[stepKey]) {
      state.completedNoteSteps[stepKey] = true;

      awardXp(10);
    }

    pySkillViewState.stepIdx = nextStepIdx;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.sprintCelebration = null;

    saveState(state);

    saveReadingPosition();

    if (patchPySkillTheoryStepInPlace()) return true;

    render();
    return true;
  }

  const pjc = e.target.closest('[data-py-jump-card]');
  if (pjc) {
    const targetIdx = parseInt(pjc.getAttribute('data-py-jump-card'), 10);
    if (!isNaN(targetIdx)) {
      pySkillViewState.sessionPos = targetIdx;
      pySkillViewState.cardIdx = targetIdx;
      pySkillViewState.cardFlipped = false;
      saveReadingPosition();
      render();
      return true;
    }
  }

  const pjs = e.target.closest('[data-py-jump-step]');
  if (pjs) {
    const targetIdx = parseInt(pjs.getAttribute('data-py-jump-step'), 10);

    if (!isNaN(targetIdx)) {
      pySkillViewState.stepIdx = targetIdx;

      pySkillViewState.chunkIdx = 0;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      if (patchPySkillTheoryStepInPlace()) return true;

      render();
    }

    return true;
  }

  if (e.target.closest('[data-py-toggle-fullnote]')) {
    pySkillViewState.fullNoteMode = !pySkillViewState.fullNoteMode;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    render();

    return true;
  }
  return false;
}
