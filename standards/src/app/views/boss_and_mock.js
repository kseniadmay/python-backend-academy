import { MOCK_CURATED_TASK_IDS, MODULE_BOSS_TASKS } from '../../data/chunks_bridge.js';
import { formatPomo } from '../core/audio.js';
import { ICONS } from '../core/constants.js';
import { escapeHtmlStr, html, safeAttr, trustedCodeHtml } from '../core/html.js';
import { getIdeDraft } from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { bossViewState, mockInterviewState, sessionViewState, state } from '../core/store.js';
import { loadAuthAndPrivateProfile } from '../domain/auth_profile.js';
import { getEchelonMeta, getEchelonProgress, getOrderedEchelons, resolveEchelonId } from '../domain/echelons.js';
import { getHrOverallSprintStats } from '../domain/tech_interview_lessons.js';
import { getTechInterviewStats } from '../domain/tech_interview_sync.js';
import { MASTERY_TRACKS } from '../domain/tracks.js';
import { getTaskEchelonId } from '../domain/tracks_echelon_meta.js';
import { formatTaskRichHTML } from '../ui/card_answer_format.js';
import { uiProgressFill } from '../ui/primitives.js';
import { buildCanonicalExamplesHTML, buildCodeEditorWithGutterHTML } from '../ui/zen_ide.js';
import {
  buildCanonicalIdeSplitHTML,
  buildSocraticHintsForTask,
  buildSocraticHintsListHTML,
  buildZenTerminalDrawerHTML,
} from '../ui/zen_ide_shell.js';
import { getActiveMockEchelonId, getMockCandidateTasks } from './cards_hub_modes.js';
import { renderHrSprintRoomHTML } from './hr_interview_view.js';
import { buildMockEventEditorHTML, buildMockSlimHeaderHTML } from './tech_interview_path_view.js';
import { renderUnifiedStarSplitHTML } from './tech_interview_tasks_view.js';
/** @param {string} trackKey */
export function viewModuleBoss(trackKey) {
  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;

  const boss = MODULE_BOSS_TASKS[tr.key] || MODULE_BOSS_TASKS.python;

  if (bossViewState.trackKey !== tr.key) {
    Object.assign(bossViewState, {
      trackKey: tr.key,

      codeDraft: getIdeDraft(boss.id, boss.initialCode),

      hintLevel: 0,

      runStatus: null,

      runOutput: '',
    });
  }

  const isPassed = (state.passedBosses || []).includes(tr.key) || bossViewState.runStatus === 'pass';

  const bossHpPct = isPassed ? 0 : bossViewState.runStatus === 'running' ? 35 : 100;

  const socraticHints = buildSocraticHintsForTask(boss);

  const socraticLabels = [
    'Уровень 0 (Zero Hint – Граничные условия)',

    'Уровень 1 (Conceptual Hint – Концепция)',

    'Уровень 2 (Structural Hint – Декомпозиция)',

    'Уровень 3 (Tactical Hint – Сигнатура и контракт)',
  ];

  const shownHints = socraticHints
    .slice(0, bossViewState.hintLevel)
    .map(
      (/** @type {any} */ h, /** @type {number} */ idx) =>
        html`<div class="hint-box"><strong>${socraticLabels[idx] || 'Уровень опоры ' + idx}:</strong> ${trustedCodeHtml(h)}</div>`
    );

  /** @type {import('../core/html.js').TrustedHtml | string} */
  let runFeedback = '';

  if (bossViewState.runStatus === 'running')
    runFeedback = html`<div class="test-running-shimmer u-mt-10">⚔️ Атака на Босса: прогоняю боевые тесты модуля…</div>`;
  else if (bossViewState.runStatus === 'pass')
    runFeedback = html`<div class="result-box--pass correct-pulse-anim">${ICONS.check} 👑 Босс модуля «${tr.title}» повержен! Все навыки модуля повышены до 100 MP!\n${bossViewState.runOutput || ''}</div>`;
  else if (bossViewState.runStatus === 'fail')
    runFeedback = html`<div class="result-box--fail">Испытание Босса пока не пройдено:\n${bossViewState.runOutput || ''}</div>`;

  const victoryBannerHTML = isPassed
    ? html`

    <div class="boss-victory-banner">

      <div class="bmk-hero-icon">🏆👑✨</div>

      <div>

        <div class="bmk-card-title">Босс модуля «${tr.title}» повержен!</div>

        <div class="meta bmk-text-sm">Все навыки трека получили ранг Мастерства (100 MP).</div>

      </div>

    </div>`
    : '';

  return html`

    <div class="container">

      <a href="#${tr.routePrefix}" class="back-link">${ICONS.chevronLeft} ${tr.backLabel}</a>

      <div class="microstep-card boss-arena-card">

        <div class="bmk-head-row">

          <span class="topic-badge u-m0">${boss.tier} · ${boss.topic}</span>

          ${isPassed ? html`<span class="state-tag state-tag--mastered u-m0">👑 Босс взят</span>` : html`<span class="state-tag state-tag--available u-m0">Финальное испытание модуля</span>`}

        </div>

        <div class="boss-hp-wrap boss-hp-bar">

          <div class="boss-hp-header boss-hp-bar__label">

            <span>🐉 HP Босса модуля «${tr.title}»</span>

            <span class="boss-hp-val">${bossHpPct}% HP</span>

          </div>

          <div class="boss-hp-track">${uiProgressFill('boss-hp-fill boss-hp-bar__fill', bossHpPct)}</div>

        </div>

        ${victoryBannerHTML}

        <h1 class="u-mb-10">👑 ${boss.title}</h1>

        <div class="lesson-theory u-mb-14">${trustedCodeHtml(formatTaskRichHTML(boss.desc))}</div>

        ${buildCodeEditorWithGutterHTML('boss-code-editor', bossViewState.codeDraft, 'min-height:240px;', 'boss-code-editor')}

        <div class="bmk-actions-row">

          <button class="btn btn-primary" data-boss-run="${tr.key}">${ICONS.play} Проверить решение Босса (Ctrl+Enter)</button>

          <button class="btn btn-ghost" data-boss-hint${safeAttr('disabled', bossViewState.hintLevel >= socraticHints.length)}>💡 Сократовская наводка (${bossViewState.hintLevel}/${socraticHints.length})</button>

          <button class="btn btn-ghost" data-boss-reset="${tr.key}">Сбросить шаблон</button>

        </div>

        ${runFeedback}

        ${shownHints}

      </div>

    </div>`;
}

function renderMockLiveCodingHTML() {
  const curTask = IDE_TASKS_BY_ID[mockInterviewState.taskId] || IDE_TASKS[0];
  if (!mockInterviewState.codeDraft) {
    mockInterviewState.codeDraft = getIdeDraft(curTask.id, curTask.initialCode);
  }
  const socraticHints = buildSocraticHintsForTask(curTask);
  const shownHints = buildSocraticHintsListHTML(socraticHints, mockInterviewState.hintLevel, { mode: 'count' });
  const mockDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus: mockInterviewState.runStatus,
    runOutput: mockInterviewState.runOutput,
    drawerTab: mockInterviewState.liveDrawerTab || 'tests',
    drawerCollapsed: mockInterviewState.liveDrawerCollapsed,
    tabAttr: 'data-mock-drawer-tab',
    toggleAttr: 'data-mock-drawer-toggle="1"',
    dataAttr: 'data-mock-drawer="live"',
    passSubtitle: 'Live-Coding раунд успешно пройден (+40 XP).',
  });
  const effEchId = getActiveMockEchelonId();
  const effEchelonMeta =
    effEchId !== 'all' ? getEchelonMeta(effEchId) : { tier: 'all', icon: '🌐', shortTitle: 'Все 4 эшелона' };
  const stagePool = getMockCandidateTasks()
    .slice(0, 25)
    .map((t) => t.id);
  const baseCurated =
    mockInterviewState.echelonFilter === 'auto' || effEchId === 'all'
      ? MOCK_CURATED_TASK_IDS
      : MOCK_CURATED_TASK_IDS.filter((id) => getTaskEchelonId(id) === effEchId);
  const poolIds = Array.from(new Set([curTask.id].concat(baseCurated).concat(stagePool))).filter(
    (id) => IDE_TASKS_BY_ID[id]
  );
  const taskOpts = poolIds
    .map((id) => {
      const t = IDE_TASKS_BY_ID[id];
      const eMeta = getEchelonMeta(getTaskEchelonId(t.id));
      return `<option value="${escapeHtmlStr(t.id)}" ${t.id === curTask.id ? 'selected' : ''}>#${escapeHtmlStr(t.id)} [${escapeHtmlStr(eMeta.shortLabel)} · ${escapeHtmlStr(t.tier)}] ${escapeHtmlStr(t.title)} (${escapeHtmlStr(t.topic)})</option>`;
    })
    .join('');
  const curEchMeta = getEchelonMeta(getTaskEchelonId(curTask.id));
  const mockDescText = String(curTask.desc || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const mockDescClean = mockDescText.replace(/^(?:Задание|Задача)\s*[:·\-–—]?\s*/i, '').replace(/[.]\s*$/, '');
  const mockTitleClean = String(curTask.title || '').replace(/[.]\s*$/, '');
  const mockDescRedundant = !mockDescClean || mockDescClean === mockTitleClean;
  const totalSec = 20 * 60;
  const ringCircum = 138.2;
  const ringOffset = (ringCircum * (1 - mockInterviewState.secondsLeft / totalSec)).toFixed(1);
  const isWarningTime = mockInterviewState.secondsLeft <= 600;
  const isDangerTime = mockInterviewState.secondsLeft <= 180;
  const ringColor = isDangerTime ? '#ef4444' : isWarningTime ? '#d97706' : 'var(--moss)';
  const timerStateCls = isDangerTime ? ' mock-timer--danger' : isWarningTime ? ' mock-timer--warn' : '';
  const mockOrderedEchelons = getOrderedEchelons().filter((e) => !getEchelonProgress(e.id).isInDevelopment);
  const mockFilterVal =
    mockInterviewState.echelonFilter === 'auto' || mockInterviewState.echelonFilter === 'all'
      ? mockInterviewState.echelonFilter
      : resolveEchelonId(mockInterviewState.echelonFilter);
  const mockStageBadgeHTML = `
    <span class="topic-badge u-m0">Live-Coding #${curTask.id} · ${curTask.tier} · ${curTask.topic}</span>
    <span class="echelon-badge ${curEchMeta.badgeClass}">${curEchMeta.shortLabel}</span>
  `;
  const mockInterviewerBubbleHTML = `
    <div class="chat-bubble chat-bubble--interviewer u-mt-12">
      <div class="chat-bubble__author">🎙️ Tech Lead · Сократический интервьюер</div>
      <div>Оцени контракт функции, граничные случаи и асимптотику <span class="math-formula">O(n)</span> до написания кода.</div>
    </div>
  `;
  return `
    <div class="mock-live-ide-wrap">
      <div class="mock-live-toolbar bmk-toolbar-card">
        <div class="mock-timer-ring-wrap mock-timer-wrap${timerStateCls} bmk-gap-md">
          <svg class="mock-timer-svg circular-progress-ring" width="42" height="42" viewBox="0 0 54 54" aria-hidden="true">
            <circle class="mock-timer-ring-bg mock-timer-circle-bg" cx="27" cy="27" r="22" fill="none" stroke-width="4"></circle>
            <circle id="mock-timer-ring-fg" class="mock-timer-ring-fg mock-timer-circle-fg" cx="27" cy="27" r="22" fill="none" stroke="${ringColor}" stroke-width="4" stroke-dasharray="${ringCircum}" stroke-dashoffset="${ringOffset}"></circle>
          </svg>
          <div>
            <div class="bmk-caption-muted">Регламент 20 мин</div>
            <div id="mock-timer-display" class="c-timer-display${isDangerTime ? ' c-timer-display--danger' : isWarningTime ? ' c-timer-display--warn' : ''}">${formatPomo(mockInterviewState.secondsLeft)}</div>
          </div>
        </div>
        <div class="bmk-chips-row">
          <select id="mock-echelon-select" class="code-editor bmk-chip-auto">
            <option value="auto" ${mockFilterVal === 'auto' ? 'selected' : ''}>🎯 Авто (${effEchelonMeta.icon} Эшелон ${effEchelonMeta.tier})</option>
            ${mockOrderedEchelons.map((e) => `<option value="${e.id}" ${mockFilterVal === e.id ? 'selected' : ''}>${e.icon} Эшелон ${e.tier} · ${e.shortTitle}</option>`).join('')}
            <option value="all" ${mockFilterVal === 'all' ? 'selected' : ''}>🌐 Все 4 эшелона</option>
          </select>
          <button type="button" class="btn ${mockInterviewState.running ? 'btn-clay' : 'btn-primary'} bmk-pill-plain" data-mock-timer-toggle>${mockInterviewState.running ? '⏸ Пауза' : '▶ Старт 20:00'}</button>
          <button type="button" class="btn btn-ghost bmk-pill-sm" data-mock-timer-reset title="Сброс таймера">↺</button>
          <button type="button" class="btn btn-ghost bmk-pill-md" data-mock-random-task>🎲 Случайная</button>
        </div>
      </div>
      <div class="u-mb-14">
        <select id="mock-task-select" class="code-editor bmk-opt-btn">${taskOpts}</select>
      </div>
      ${buildCanonicalIdeSplitHTML({
        stageBadgeHTML: mockStageBadgeHTML,
        title: curTask.title,
        socraticHints,
        hintLevel: mockInterviewState.hintLevel,
        hintAttr: 'data-mock-hint',
        descHTML: !mockDescRedundant ? formatTaskRichHTML(String(curTask.desc || '')) : '',
        examplesHTML: buildCanonicalExamplesHTML(curTask, String(curTask.desc || '')),
        leftExtraHTML: mockInterviewerBubbleHTML,
        hintsHTML: shownHints,
        editorId: 'mock-code-editor',
        codeDraft: mockInterviewState.codeDraft,
        minHeight: 260,
        resetAttr: `data-mock-reset="${curTask.id}"`,
        drawerHTML: mockDrawerHTML,
        isPassed: mockInterviewState.runStatus === 'pass',
        runAttr: `data-mock-run="${curTask.id}"`,
        runStatus: mockInterviewState.runStatus,
        nextAttr: 'data-mock-random-task',
        nextLabel: 'Другая задача',
      })}
    </div>
  `;
}

export function viewMockInterview() {
  if (
    !runtimeCache.authStatus?.checked ||
    (runtimeCache.authStatus.authenticated && !runtimeCache.privateProfileData)
  ) {
    loadAuthAndPrivateProfile();
  }
  if (
    mockInterviewState.tab === 'hr' &&
    (mockInterviewState.hrSubTab === 'star' || mockInterviewState.hrRehearsalSubTab === 'star')
  ) {
    mockInterviewState.hrRehearsalSubTab = 'questions';
    mockInterviewState.tab = 'star';
  }
  const tiActive = Boolean(sessionViewState.techInterview && sessionViewState.techInterview.activeMode === 'tech');
  const curTab = mockInterviewState.tab || 'hr';
  const curHrSub = mockInterviewState.hrSubTab || 'path';
  const isWideMock =
    curTab === 'live' ||
    curTab === 'star' ||
    (curTab === 'hr' && !tiActive && ['notes', 'tasks', 'rehearsal'].includes(curHrSub));
  const tiSubView =
    tiActive &&
    sessionViewState.techInterview &&
    ['lesson', 'cards', 'tasks', 'srs'].includes(sessionViewState.techInterview.subView)
      ? sessionViewState.techInterview.subView
      : 'path';
  const isCanvasRouteMock =
    curTab === 'live' ||
    (curTab === 'hr' &&
      ((tiActive && ['path', 'lesson', 'cards', 'tasks', 'srs'].includes(tiSubView)) ||
        (!tiActive && ['path', 'notes', 'tasks'].includes(curHrSub))));
  const sprintStats = getHrOverallSprintStats();
  const tiHeaderStats = curTab === 'hr' && tiActive ? getTechInterviewStats() : null;
  const activePct = tiHeaderStats ? tiHeaderStats.overallPct : sprintStats.overallPct;
  const activeMetaStat = tiHeaderStats
    ? `${tiHeaderStats.doneUnits}/${tiHeaderStats.totalUnits}`
    : `${sprintStats.doneUnits}/${sprintStats.totalUnits}`;
  const isTechScreenFocus = curTab === 'hr' && tiActive;
  const hideSlimHeaderForTiSub =
    (isTechScreenFocus && tiSubView !== 'path') || (curTab === 'hr' && !tiActive && curHrSub === 'notes');
  const slimHeaderHTML = hideSlimHeaderForTiSub
    ? ''
    : buildMockSlimHeaderHTML(activePct, activeMetaStat, isCanvasRouteMock);
  const eventEditorHTML =
    hideSlimHeaderForTiSub || (isTechScreenFocus && tiSubView === 'path') ? '' : buildMockEventEditorHTML();
  let bodyHTML = '';
  if (curTab === 'hr') bodyHTML = renderHrSprintRoomHTML();
  else if (curTab === 'live') bodyHTML = renderMockLiveCodingHTML();
  else bodyHTML = renderUnifiedStarSplitHTML();
  return html`
    <div class="container cards-hub-container lesson-monolith-shell ${isWideMock ? 'lesson-monolith-shell--wide' : ''} mock-monolith-shell${isCanvasRouteMock ? ' mock-monolith-shell--canvas' : ''}">
      ${trustedCodeHtml(slimHeaderHTML)}
      ${trustedCodeHtml(eventEditorHTML)}
      ${trustedCodeHtml(bodyHTML)}
    </div>
  `;
}
