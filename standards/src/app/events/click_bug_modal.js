import { playSound } from '../core/audio.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { shellUiState, state } from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { releaseModalFocusTrap } from '../ui/modal_focus.js';
import { getCurrentBugContextString, openBugReportModal } from '../views/lazy_modals.js';
import { render } from '../views/router.js';

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleBugModalCloseClick(e) {
  if (e.target.closest('[data-close-bug-modal]') || e.target.id === 'bug-report-modal') {
    const bm = document.getElementById('bug-report-modal');
    if (bm) {
      releaseModalFocusTrap(bm);
      bm.remove();
    }
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleBugReportSaveClick(e) {
  if (e.target.closest('[data-save-bug-report]')) {
    const inp = /** @type {HTMLInputElement | HTMLTextAreaElement | null} */ (
      document.getElementById('bug-report-input')
    );
    const txt = inp?.value ? inp.value.trim() : '';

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

      try {
        fetch('/api/v1/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reportItem),
        }).catch(function (err) {
          console.warn('[BugReport] Local server offline, saved in localStorage:', err);
        });
      } catch (err) {
        logRuntimeWarning('events/click_bug_modal', err);
      }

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
          }).catch((err) => logRuntimeWarning('events/click_bug_modal', err));
        }
      } catch (err) {
        logRuntimeWarning('events/click_bug_modal', err);
      }

      openBugReportModal();
    }
    return true;
  }
  return false;
}

/** @param {import('../types.d.ts').DelegatedClickEvent} e */
export function handleBugReportsExportClick(e) {
  if (e.target.closest('[data-copy-bug-reports]')) {
    const box = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('bug-reports-export-box'));
    if (box && navigator.clipboard) {
      navigator.clipboard.writeText(box.value || '');
    }
    const copyBugBtn = e.target.closest('[data-copy-bug-reports]');
    if (copyBugBtn) copyBugBtn.textContent = '✓ Скопировано!';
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
      logRuntimeWarning('events/click_bug_modal', err);
    }
    return true;
  }

  const dsBtn = e.target.closest('[data-dash-stage]');
  if (dsBtn) {
    shellUiState.dashStage = parseInt(dsBtn.getAttribute('data-dash-stage') || '', 10) || 1;
    try {
      playSound('tick');
    } catch (err) {
      logRuntimeWarning('events/click_bug_modal', err);
    }
    render();
    return true;
  }
  return false;
}
