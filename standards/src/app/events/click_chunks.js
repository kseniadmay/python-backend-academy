import { LESSONS } from '../../data/chunks_bridge.js';
import { playSound } from '../core/audio.js';
import { ICONS, NOTE_STEP_CHECKS } from '../core/constants.js';
import { html, renderHtml, trustedNoteHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { lessonMicroState, lessonState, pySkillViewState, set_dashStage, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import {
  getDefaultActiveEchelonId,
  getEchelonProgress,
  getOrderedEchelonIds,
  resolveEchelonId,
} from '../domain/echelons.js';
import { ensurePySkillState, saveLessonDraftState, saveReadingPosition } from '../domain/lesson_engine.js';
import { getNoteCompletionCta } from '../domain/note_matching.js';
import {
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  getSkillCompletionBreakdown,
  getSkillMP,
  getTrackForUnit,
  getUnitCompletionSummary,
  PY_SKILLS_BY_ID,
} from '../domain/tracks.js';
import { awardXp, todayXp } from '../domain/tracks_gamification.js';
import { buildSrsNoteChunkBeadsHTML } from '../ui/beads_and_srs_ui.js';
import { getStepChunks, splitHtmlIntoMicroSteps, splitStepHtmlIntoChunks } from '../ui/chunking.js';
import { getCurrentBugContextString, openBugReportModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';
import { followNoteChunkScroll } from './in_place_patches.js';
/** @param {any} e */
export function handleEchelonCycleAndProJumpClick(e) {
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
      const activeSkill =
        (u.skills || []).find((/** @type {any} */ s) => getSkillMP(s.id) < 80) || (u.skills && u.skills[0]);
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
        (u.skills || []).find((/** @type {any} */ s) => {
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

/** @param {any} e */
export function handleBugModalCloseClick(e) {
  if (e.target.closest('[data-close-bug-modal]') || e.target.id === 'bug-report-modal') {
    const bm = document.getElementById('bug-report-modal');

    if (bm) bm.remove();

    return true;
  }
  return false;
}

/** @param {any} e */
export function handleBugReportSaveClick(e) {
  if (e.target.closest('[data-save-bug-report]')) {
    const inp = document.getElementById('bug-report-input');

    const txt = inp && inp.value ? inp.value.trim() : '';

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
        fetch('/api/v1/feedback', {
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
        const gistToken = localStorage.getItem('academy_gist_token');

        const gistId = localStorage.getItem('academy_gist_id');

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

/** @param {any} e */
export function handleBugReportsExportClick(e) {
  if (e.target.closest('[data-copy-bug-reports]')) {
    const box = document.getElementById('bug-reports-export-box');

    if (box && navigator.clipboard) {
      navigator.clipboard.writeText(box.value || '');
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

/** @param {any} btn */
function revealBackSlotBtn(btn) {
  if (!btn) return;
  btn.style.visibility = 'visible';
  btn.style.opacity = '1';
  btn.style.pointerEvents = 'auto';
  btn.removeAttribute('disabled');
  btn.removeAttribute('aria-hidden');
}

/** @param {any} btn */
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

/** @param {any} chunkMoreBtn */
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
  renderHtml(newEl, trustedNoteHtml(chunks[nextCIdx]));
  feedContainer.appendChild(newEl);

  if (nextCIdx + 1 >= chunks.length) {
    chunkMoreBtn.removeAttribute('data-chunk-more');
    if (curSIdx + 1 < steps.length) {
      chunkMoreBtn.setAttribute('data-lstep-jump', String(curSIdx + 1));
      chunkMoreBtn.textContent = `Следующий шаг (${curSIdx + 2}/${steps.length}) (+5°C)`;
    } else {
      chunkMoreBtn.setAttribute('data-lesson-next', 'check');
      renderHtml(chunkMoreBtn, html`Дальше: мини-проверка (+5°C) ${ICONS.arrowRight}`);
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

/** @param {any} chunkMoreBtn */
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
  renderHtml(newEl, trustedNoteHtml(chunks[nextCIdx]));
  feedContainer.appendChild(newEl);

  if (nextCIdx + 1 >= chunks.length) {
    if (NOTE_STEP_CHECKS[/** @type {keyof typeof NOTE_STEP_CHECKS} */ (`${activeK}:${curSIdx}`)]) {
      saveReadingPosition();
      render();
      return;
    }
    chunkMoreBtn.removeAttribute('data-chunk-more');
    if (curSIdx + 1 < steps.length) {
      chunkMoreBtn.setAttribute('data-py-next-step', curSIdx + 1);
      renderHtml(chunkMoreBtn, html`<span>Следующий шаг</span>`);
    } else {
      const cta = getNoteCompletionCta(activeK, sk);
      chunkMoreBtn.setAttribute(cta.attrName, cta.attrVal);
      renderHtml(chunkMoreBtn, html`<span>${cta.text}</span>`);
    }
  }
  const cardParent =
    feedContainer.closest('.interactive-step-card') || feedContainer.closest('.cards-hub-container') || document;
  revealBackSlotBtn(cardParent?.querySelector('[data-chunk-prev]'));
  syncSprintXpPill();
  followNoteChunkScroll(newEl);
}

/** @param {any} e */
export function handleTheoryChunkMoreClick(e) {
  const chunkMoreBtn = e.target.closest('[data-chunk-more]');
  if (!chunkMoreBtn) return false;
  const mode = chunkMoreBtn.getAttribute('data-chunk-more');
  ensureExtendedState();
  if (!state.unlockedChunks) state.unlockedChunks = {};
  if (mode === 'lesson') handleLessonChunkMore(chunkMoreBtn);
  else handlePySkillChunkMore(chunkMoreBtn);
  return true;
}

/** @param {any} chunkPrevBtn */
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
    const cardParent = feedContainer.closest('.srs-note-card-clean');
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

/** @param {any} chunkPrevBtn */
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
        renderHtml(beadsContainer, buildSrsNoteChunkBeadsHTML(pySkillViewState.chunkIdx, prevChunks.length));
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
    const cardParent = feedContainer.closest('.srs-note-card-clean');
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
        renderHtml(actBtn, html`<span>Дальше</span>`);
      }
    }
    return;
  }
  if (pySkillViewState.chunkIdx > 0) {
    pySkillViewState.chunkIdx -= 1;
  } else if (pySkillViewState.stepIdx > 0) {
    pySkillViewState.stepIdx -= 1;
    const sk = (pySkillViewState.sid ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null) || {};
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

/** @param {any} e */
export function handleTheoryChunkPrevClick(e) {
  const chunkPrevBtn = e.target.closest('[data-chunk-prev]');
  if (!chunkPrevBtn) return false;
  const mode = chunkPrevBtn.getAttribute('data-chunk-prev');
  if (mode === 'lesson') handleLessonChunkPrev(chunkPrevBtn);
  else handlePySkillChunkPrev(chunkPrevBtn);
  return true;
}

export {
  handleBackupDownloadClick,
  handleLockedNoticeAndHandoverClick,
  handlePreResetRestoreClick,
  handleTapChipAndChunkRevealClick,
  handleTrackTierAndPartFilterClick,
} from './click_backup_and_filters.js';
export {
  handleHeatmapAndSkillOpenClick,
  handleLessonMicroStepControlClick,
  handleSkillNextStepAndCardJumpClick,
  handleSkillTabAndNoteSelectClick,
} from './click_skill_steps.js';
