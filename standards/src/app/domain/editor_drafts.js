import { MODULE_BOSS_TASKS } from '../../data/chunks_bridge.js';
import { getIdeDraft, saveIdeDraft, saveState } from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { bossViewState, mockInterviewState, practiceHubState, pySkillViewState, state } from '../core/store.js';
import { savePracticeHubPosState } from './lesson_engine.js';

/** @param {number} tid */
export function selectPracticeTask(tid) {
  const ed = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('prac-code-editor'));
  if (ed && ed.value && practiceHubState.taskId) {
    saveIdeDraft(practiceHubState.taskId, ed.value);
  }
  const t = IDE_TASKS_BY_ID[tid] || IDE_TASKS[0];
  if (!t) return;
  practiceHubState.taskId = t.id;
  practiceHubState.codeDraft = getIdeDraft(t.id, t.initialCode);
  if (ed) ed.value = practiceHubState.codeDraft;
  practiceHubState.hintLevel = 0;
  practiceHubState.runStatus = null;
  practiceHubState.runOutput = '';
  savePracticeHubPosState();
}

export function syncActiveEditorDrafts() {
  const labEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('skill-lab-scratchpad'));
  if (labEd && typeof labEd.value === 'string' && pySkillViewState && pySkillViewState.sid) {
    if (!pySkillViewState.labDrafts) pySkillViewState.labDrafts = {};
    const activeK = pySkillViewState.kId || 'unknown';
    const stepIdx = pySkillViewState.stepIdx || 0;
    const dKey = `${pySkillViewState.sid}:${activeK}:${stepIdx}`;
    pySkillViewState.labDrafts[dKey] = labEd.value;
  }
  const pyEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('py-skill-editor'));
  if (pyEd && typeof pyEd.value === 'string') {
    pySkillViewState.codeDraft = pyEd.value;
    if (pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, pyEd.value);
  }
  const pracEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('prac-code-editor'));
  if (pracEd && typeof pracEd.value === 'string') {
    practiceHubState.codeDraft = pracEd.value;
    if (practiceHubState.taskId) saveIdeDraft(practiceHubState.taskId, pracEd.value);
  }
  const bossEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('boss-code-editor'));
  if (bossEd && typeof bossEd.value === 'string') {
    bossViewState.codeDraft = bossEd.value;
    const boss = bossViewState.trackKey ? MODULE_BOSS_TASKS[bossViewState.trackKey] : null;
    if (boss) saveIdeDraft(boss.id, bossEd.value);
  }
  const hrTaskEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('hr-task-editor'));
  if (hrTaskEd && typeof hrTaskEd.value === 'string' && mockInterviewState && mockInterviewState.hrTaskId) {
    mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
    mockInterviewState.hrTaskDrafts[mockInterviewState.hrTaskId] = hrTaskEd.value;
  }
  const hrQEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('hr-q-editor'));
  if (hrQEd && typeof hrQEd.value === 'string') {
    const qId = hrQEd.getAttribute('data-q-id');
    if (qId) {
      ensureExtendedState();
      state.hrQDrafts = state.hrQDrafts || {};
      state.hrQDrafts[qId] = hrQEd.value;
      saveState(state);
    }
  }
  const mockEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('mock-code-editor'));
  if (mockEd && typeof mockEd.value === 'string') {
    mockInterviewState.codeDraft = mockEd.value;
    if (mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, mockEd.value);
  }
  const tiEd = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('ti-ide-editor'));
  if (tiEd && typeof tiEd.value === 'string') {
    const tiTid = parseInt(tiEd.getAttribute('data-ti-ide-task') || '', 10);
    if (!isNaN(tiTid)) {
      saveIdeDraft(tiTid, tiEd.value);
    }
  }
  const sEl = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('star-s-input'));
  const tEl = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('star-t-input'));
  const aEl = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('star-a-input'));
  const rEl = /** @type {HTMLTextAreaElement | null} */ (document.getElementById('star-r-input'));
  if (sEl && typeof sEl.value === 'string') mockInterviewState.starS = sEl.value;
  if (tEl && typeof tEl.value === 'string') mockInterviewState.starT = tEl.value;
  if (aEl && typeof aEl.value === 'string') mockInterviewState.starA = aEl.value;
  if (rEl && typeof rEl.value === 'string') mockInterviewState.starR = rEl.value;
  if (mockInterviewState.starScenarioId) {
    ensureExtendedState();
    const curStar = {
      s: mockInterviewState.starS || '',
      t: mockInterviewState.starT || '',
      a: mockInterviewState.starA || '',
      r: mockInterviewState.starR || '',
    };
    mockInterviewState.starDraftsByScenario[mockInterviewState.starScenarioId] = curStar;
    state.starDrafts[mockInterviewState.starScenarioId] = curStar;
    saveState(state);
  }
}
