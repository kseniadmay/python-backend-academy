import { MODULE_BOSS_TASKS } from '../../data/chunks_bridge.js';
import { registerBeforeSaveHook, requestRender } from '../core/app_bus.js';
import { formatPomo } from '../core/audio.js';
import { getIdeDraft, saveIdeDraft, saveState } from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  bossViewState,
  cardsHubState,
  mockInterviewState,
  practiceHubState,
  pySkillViewState,
  state,
} from '../core/store.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import {
  getDefaultActiveEchelonId,
  getEchelonDisplayNum,
  getEchelonProgress,
  getOrderedEchelonIds,
  resolveEchelonId,
} from '../domain/echelons.js';
import { savePracticeHubPosState } from '../domain/lesson_engine.js';
import { getNoteSpacedRepetitionStats } from '../domain/note_srs.js';
import { collectDueCardsQueue, getSpacedRepetitionStats } from '../domain/srs.js';
import { isCardRescuePrimed } from '../domain/srs_thermo.js';
import { ALL_DECKS_COMBINED, ALL_PY_SKILLS } from '../domain/tracks.js';
import { getTaskEchelonId } from '../domain/tracks_echelon_meta.js';
import { DECK_TO_SKILLS_MAP, pluralizeRu } from '../domain/tracks_utils.js';
import {
  buildSrsDailyProgressBarHTML,
  buildSrsDeckContextBarHTML,
  buildSrsFlowTabsHTML,
  buildSrsHeaderBarHTML,
  formatDeckTopicTitle,
} from '../ui/beads_and_srs_ui.js';
import {
  buildCardsHubFilters,
  buildCardsHubFlipStageHTML,
  buildSrsSprintFinishHTML,
  makeDeckPreviewGetter,
  renderCardsHubDueComplete,
} from './cards_hub.js';
import { viewNotesSrsHub } from './notes_srs_hub.js';

function renderCardsHubDueMode(filters, srsGlobalStats, noteSrsStats) {
  if (cardsHubState.completed) {
    const freshDueCheck = collectDueCardsQueue();
    if (freshDueCheck.length > 0) {
      cardsHubState.completed = false;
      cardsHubState.dueQueue = freshDueCheck;
      cardsHubState.duePos = 0;
      cardsHubState.reviewedDueIndices = {};
      cardsHubState.sprintStartPos = -Math.max(0, Math.min(14, Number(cardsHubState.sprintStep) || 0));
    }
  } else if (!Array.isArray(cardsHubState.dueQueue) || cardsHubState.dueQueue.length === 0) {
    cardsHubState.dueQueue = collectDueCardsQueue();
    cardsHubState.duePos = 0;
  }

  const qLen = cardsHubState.dueQueue.length;
  const duePos = Math.min(cardsHubState.duePos || 0, Math.max(0, qLen - 1));
  if (!cardsHubState.completed && cardsHubState.sprintFinished) {
    const dueRem = Math.max(0, qLen - duePos);
    return buildSrsSprintFinishHTML(
      cardsHubState.sprintPhase === 'zen',
      (Number(cardsHubState.sprintNum) || 2) - 1,
      dueRem,
      'В очереди',
      dueRem,
      noteSrsStats.dueCount || 0
    );
  }

  if (cardsHubState.completed || qLen === 0 || cardsHubState.duePos >= qLen) {
    const hasAnyStudiedCards =
      (state.reviewedDecks && state.reviewedDecks.length > 0) ||
      Object.keys(state.cardSrs || {}).length > 0 ||
      Object.keys(state.cardRatings || {}).some((k) => Number(state.cardRatings[k]) > 0);
    const wasCompletedToday = Boolean(
      cardsHubState.completed || (cardsHubState.duePos >= qLen && qLen > 0) || (qLen === 0 && hasAnyStudiedCards)
    );
    if (wasCompletedToday) {
      cardsHubState.completed = true;
      return renderCardsHubDueComplete(srsGlobalStats, noteSrsStats);
    }
    const freeDeckId = cardsHubState.deckId || filters.allDeckIds[0] || '1.1.1';
    const freeDeck = ALL_DECKS_COMBINED[freeDeckId] || { title: 'Основы Python', cards: [] };
    const freeCards = freeDeck.cards || [];
    const freeIdx = Math.max(0, Math.min(cardsHubState.cardIdx || 0, Math.max(0, freeCards.length - 1)));
    const curCard = freeCards[freeIdx] || { q: 'Карточка загружается...', a: 'Ответ загружается...' };
    const curKey = freeDeckId + ':' + freeIdx;
    const isFlipped = !!cardsHubState.flipped;
    const showFreeRescue = !isFlipped && (cardsHubState.rescueCardKey === curKey || isCardRescuePrimed(curKey));
    return `
      <div class="container cards-hub-container u-mw-700 u-mx-auto">
        ${buildSrsHeaderBarHTML('cards', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0)}
        ${buildSrsDeckContextBarHTML(formatDeckTopicTitle(freeDeck.title || freeDeckId), freeCards.length, freeIdx, makeDeckPreviewGetter(freeDeckId, freeCards), 'data-hub-goto-card', filters.echelonOpts, filters.unitOpts, filters.deckOpts)}
        ${buildCardsHubFlipStageHTML(curKey, freeIdx, freeCards.length, curCard, isFlipped, showFreeRescue)}
      </div>`;
  }

  let item = (cardsHubState.dueQueue && cardsHubState.dueQueue[duePos]) || null;
  if (!item) {
    cardsHubState.dueQueue = collectDueCardsQueue();
    cardsHubState.duePos = 0;
    item = (cardsHubState.dueQueue && cardsHubState.dueQueue[0]) || null;
    if (!item) {
      cardsHubState.completed = true;
      return viewCardsHub();
    }
  }
  const itemDeckId = item.deckId || '';
  const dObj = ALL_DECKS_COMBINED[itemDeckId] || { title: itemDeckId, cards: [] };
  const cObj = (dObj.cards || [])[item.cardIdx] || { q: 'Карточка загружается...', a: 'Ответ загружается...' };
  const curCardKey = itemDeckId + ':' + item.cardIdx;
  const showActiveRescue =
    !cardsHubState.flipped && (cardsHubState.rescueCardKey === curCardKey || isCardRescuePrimed(curCardKey));
  return `
    <div class="container cards-hub-container u-mw-700 u-mx-auto">
      ${buildSrsHeaderBarHTML('cards', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0)}
      ${buildSrsDeckContextBarHTML(formatDeckTopicTitle(dObj.title || item.deckId), qLen, duePos, cardsHubState.dueQueue || [], 'data-hub-goto-due', filters.echelonOpts, filters.unitOpts, filters.deckOpts)}
      ${buildCardsHubFlipStageHTML(curCardKey, duePos, qLen, cObj, !!cardsHubState.flipped, showActiveRescue)}
    </div>`;
}

function renderCardsHubFreeDeckMode(filters, srsGlobalStats, noteSrsStats, flowTabsHTML) {
  const allDeckIds = Object.keys(ALL_DECKS_COMBINED);
  const deck = ALL_DECKS_COMBINED[cardsHubState.deckId];
  const cards = deck.cards || [];
  const cIdx = Math.min(cardsHubState.cardIdx, Math.max(0, cards.length - 1));
  const cur = cards[cIdx] || { q: '', a: '' };
  const curCardKey = cardsHubState.deckId + ':' + cIdx;
  const primarySkill = (DECK_TO_SKILLS_MAP[deck.id] || [])[0] || ALL_PY_SKILLS[0];
  const cleanCurDeckTitle = formatDeckTopicTitle(deck.title || cardsHubState.deckId);
  const deckOpts = filters.filteredDecks
    .map((fid) => {
      const d = ALL_DECKS_COMBINED[fid];
      const done = state.reviewedDecks.includes(fid);
      const cleanDeckTitle = (d.title || fid).replace(/^Ф-\d+\s*[:·•-]\s*/i, '').trim();
      const cardsCount = (d.cards || []).length;
      return `<option value="${fid}" ${fid === cardsHubState.deckId ? 'selected' : ''}>${done ? '✓ ' : ''}${cleanDeckTitle} · ${cardsCount} ${pluralizeRu(cardsCount, 'карточка', 'карточки', 'карточек')}</option>`;
    })
    .join('');

  if (!cardsHubState.completed && cardsHubState.sprintFinished && cards.length > 0) {
    return buildSrsSprintFinishHTML(
      cardsHubState.sprintPhase === 'zen',
      (Number(cardsHubState.sprintNum) || 2) - 1,
      Math.max(0, cards.length - cIdx),
      'Осталось в колоде',
      srsGlobalStats.dueTodayCardsCount || 0,
      noteSrsStats.dueCount || 0
    );
  }

  if (cardsHubState.completed && cards.length > 0) {
    const curDeckIdx = filters.filteredDecks.indexOf(cardsHubState.deckId);
    const nextDeckId =
      curDeckIdx >= 0 && curDeckIdx + 1 < filters.filteredDecks.length ? filters.filteredDecks[curDeckIdx + 1] : null;
    const nextDeck = nextDeckId ? ALL_DECKS_COMBINED[nextDeckId] : null;
    const cleanNextDeckTitle = nextDeck ? (nextDeck.title || nextDeckId).replace(/^Ф-\d+\s*[:·•-]\s*/i, '').trim() : '';
    const dueBtn =
      srsGlobalStats.dueTodayCardsCount > 0
        ? `<button type="button" class="btn btn-burgundy" data-hub-review-due style="padding:6px 12px;font-size:.78rem;font-weight:700;" title="Запустить повторение карточек, запланированных на сегодня">🔥 Повторить на сегодня (<b>${srsGlobalStats.dueTodayCardsCount}</b>)</button>`
        : `<button type="button" class="btn btn-ghost u-pad-sm u-fs-78" data-hub-review-due title="Вернуться к суточной очереди повторения">⚡ Суточная очередь</button>`;
    const revPill =
      state.reviewedDecks.length > 0
        ? `<span class="cocoon-pill u-fs-78">Изучено: <b>${state.reviewedDecks.length} / ${allDeckIds.length}</b></span>`
        : `<span class="cocoon-pill u-fs-78">🌱 <b>0 изучено</b> · Старт повторения</span>`;
    return `
      <div class="container cards-hub-container" style="padding-bottom:84px;max-width:760px;margin:0 auto;">
        ${buildSrsDailyProgressBarHTML()}${flowTabsHTML}
        <div class="cards-hub-header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <span class="sr-only">Интервальное повторение RemNote · 287 колод · 6 135 карточек</span>
            <h1 style="margin:0;font-size:1.45rem;font-weight:800;">🎉 Колода изучена!</h1>
            <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">Тема: <span style="color:var(--gold);font-weight:600;">${cleanCurDeckTitle}</span></div>
          </div>
          <div class="cards-hub-header-actions" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${dueBtn}${revPill}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tight" data-hub-cheatsheet title="Открыть инженерный справочник">💡 Шпаргалка</a>
            ${primarySkill ? `<a href="#${primarySkill.routePrefix}/skill/${primarySkill.id}" class="btn btn-ghost u-btn-sm-tight">💻 К практике темы</a>` : ''}
            <a href="#/" class="btn btn-ghost" style="padding:6px 11px;font-size:.78rem;text-decoration:none;" title="Вернуться к карте обучения">🗺️ На Путь</a>
          </div>
        </div>
        <div class="cards-hub-controls">
          <div class="cards-hub-subfilters">
            <select id="cards-echelon-filter" class="srs-deck-filter-select u-btn-auto-sm">${filters.echelonOpts}</select>
            <select id="cards-unit-select" class="srs-deck-filter-select u-btn-auto-sm">${filters.unitOpts}</select>
          </div>
          <select id="cards-deck-select" class="srs-deck-filter-select" style="min-height:auto;padding:8px 10px;font-size:.85rem;font-weight:600;">${deckOpts}</select>
        </div>
        <div class="panel srs-zen-rest-screen" style="padding:32px 24px;text-align:center;margin-top:20px;border-radius:24px;">
          <div style="font-size:3rem;margin-bottom:12px;">🏆</div>
          <h2 style="margin:0 0 10px;">Все ${cards.length} ${pluralizeRu(cards.length, 'карточка', 'карточки', 'карточек')} колоды «${cleanCurDeckTitle}» успешно пройдены!</h2>
          <p class="meta" style="max-width:540px;margin:0 auto 24px;line-height:1.55;">Колода успешно добавлена в интервальное повторение. Теперь закрепите теорию практическим написанием кода в тренажёре или переходите к следующей теме.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;align-items:center;">
            ${primarySkill ? `<a href="#${primarySkill.routePrefix}/skill/${primarySkill.id}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" style="max-width:300px;">💻 Перейти к практике темы</a>` : ''}
            ${nextDeckId ? `<button class="btn btn-clay btn-lg u-radius-12" data-hub-next-deck="${nextDeckId}">Следующая колода: ${cleanNextDeckTitle}</button>` : ''}
            <button class="btn btn-ghost btn-lg u-radius-12" data-hub-restart-deck>🔄 Повторить колоду сначала</button>
          </div>
        </div>
      </div>`;
  }

  const showActiveRescue =
    !cardsHubState.flipped && (cardsHubState.rescueCardKey === curCardKey || isCardRescuePrimed(curCardKey));
  return `
    <div class="container cards-hub-container" style="max-width:700px;margin:0 auto;padding-bottom:84px;">
      ${buildSrsHeaderBarHTML('cards', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0)}
      ${buildSrsDeckContextBarHTML(cleanCurDeckTitle, cards.length, cIdx, makeDeckPreviewGetter(cardsHubState.deckId, cards), 'data-hub-goto-card', filters.echelonOpts, filters.unitOpts, deckOpts)}
      ${buildCardsHubFlipStageHTML(curCardKey, cIdx, cards.length, cur, !!cardsHubState.flipped, showActiveRescue)}
    </div>`;
}

export function viewCardsHub() {
  const _curTodayKey = dateIsoKey();
  if (cardsHubState.savedDate !== _curTodayKey) {
    Object.assign(cardsHubState, {
      savedDate: _curTodayKey,
      completed: false,
      dueQueue: [],
      duePos: 0,
      reviewedDueIndices: {},
      reviewedCardIndices: {},
      reviewedNoteSteps: {},
      sprintNum: 1,
      hubDoneToday: 0,
      sprintStep: 0,
      sprintStartPos: 0,
      sprintFinished: false,
      sprintPhase: null,
      flipped: false,
      rescueCardKey: null,
    });
  }
  const noteSrsStats = getNoteSpacedRepetitionStats();
  const srsGlobalStats = getSpacedRepetitionStats();
  if (cardsHubState.hubTab === 'notes') return viewNotesSrsHub(noteSrsStats);

  const filters = buildCardsHubFilters();
  if (cardsHubState.dueMode !== false) cardsHubState.dueMode = true;
  const flowTabsHTML = buildSrsFlowTabsHTML(
    'cards',
    srsGlobalStats.dueTodayCardsCount || 0,
    noteSrsStats.dueCount || 0
  );
  if (cardsHubState.dueMode) {
    return renderCardsHubDueMode(filters, srsGlobalStats, noteSrsStats);
  }
  return renderCardsHubFreeDeckMode(filters, srsGlobalStats, noteSrsStats, flowTabsHTML);
}

/* ================= 401-TASK CODING TRAINER HUB (#/practice) ================= */

export const _initPracPos =
  state && state.practiceHubPos && typeof state.practiceHubPos === 'object' ? state.practiceHubPos : {};

export function selectPracticeTask(tid) {
  const ed = document.getElementById('prac-code-editor');
  if (ed && ed.value && practiceHubState.taskId) {
    saveIdeDraft(practiceHubState.taskId, ed.value);
  }
  const t = IDE_TASKS_BY_ID[tid] || IDE_TASKS[0];
  practiceHubState.taskId = t.id;
  practiceHubState.codeDraft = getIdeDraft(t.id, t.initialCode);
  if (ed) ed.value = practiceHubState.codeDraft;
  practiceHubState.hintLevel = 0;
  practiceHubState.runStatus = null;
  practiceHubState.runOutput = '';
  savePracticeHubPosState();
}

export function getActiveMockEchelonId() {
  if (mockInterviewState.echelonFilter && mockInterviewState.echelonFilter !== 'auto') {
    if (mockInterviewState.echelonFilter === 'all') return 'all';
    return resolveEchelonId(mockInterviewState.echelonFilter);
  }
  const orderedIds = getOrderedEchelonIds();
  for (let i = 0; i < orderedIds.length; i++) {
    const ep = getEchelonProgress(orderedIds[i]);
    if (!ep.isInDevelopment && ep.pct < 60) {
      return ep.id;
    }
  }
  return getDefaultActiveEchelonId();
}

export function getActiveMockEchelon() {
  const echId = getActiveMockEchelonId();
  return echId === 'all' ? 'all' : getEchelonDisplayNum(echId);
}

export function getMockCandidateTasks() {
  const echId = getActiveMockEchelonId();
  if (echId === 'all') return IDE_TASKS;
  const matching = IDE_TASKS.filter((t) => getTaskEchelonId(t.id) === echId);
  return matching.length > 0 ? matching : IDE_TASKS;
}

export function syncActiveEditorDrafts() {
  const labEd = document.getElementById('skill-lab-scratchpad');
  if (labEd && typeof labEd.value === 'string' && pySkillViewState && pySkillViewState.sid) {
    if (!pySkillViewState.labDrafts) pySkillViewState.labDrafts = {};
    const activeK = pySkillViewState.kId || 'unknown';
    const stepIdx = pySkillViewState.stepIdx || 0;
    const dKey = `${pySkillViewState.sid}:${activeK}:${stepIdx}`;
    pySkillViewState.labDrafts[dKey] = labEd.value;
  }
  const pyEd = document.getElementById('py-skill-editor');
  if (pyEd && typeof pyEd.value === 'string' && pyEd.value.length > 0) {
    pySkillViewState.codeDraft = pyEd.value;
    if (pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, pyEd.value);
  }
  const pracEd = document.getElementById('prac-code-editor');
  if (pracEd && typeof pracEd.value === 'string' && pracEd.value.length > 0) {
    practiceHubState.codeDraft = pracEd.value;
    if (practiceHubState.taskId) saveIdeDraft(practiceHubState.taskId, pracEd.value);
  }
  const bossEd = document.getElementById('boss-code-editor');
  if (bossEd && typeof bossEd.value === 'string' && bossEd.value.length > 0) {
    bossViewState.codeDraft = bossEd.value;
    const boss = MODULE_BOSS_TASKS[bossViewState.trackKey];
    if (boss) saveIdeDraft(boss.id, bossEd.value);
  }
  const hrTaskEd = document.getElementById('hr-task-editor');
  if (hrTaskEd && typeof hrTaskEd.value === 'string' && mockInterviewState && mockInterviewState.hrTaskId) {
    mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
    mockInterviewState.hrTaskDrafts[mockInterviewState.hrTaskId] = hrTaskEd.value;
  }
  const mockEd = document.getElementById('mock-code-editor');
  if (mockEd && typeof mockEd.value === 'string' && mockEd.value.length > 0) {
    mockInterviewState.codeDraft = mockEd.value;
    if (mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, mockEd.value);
  }
  const tiEd = document.getElementById('ti-ide-editor');
  if (tiEd && typeof tiEd.value === 'string') {
    const tiTid = parseInt(tiEd.getAttribute('data-ti-ide-task') || '', 10);
    if (!isNaN(tiTid)) {
      saveIdeDraft(tiTid, tiEd.value);
    }
  }
  const sEl = document.getElementById('star-s-input');
  const tEl = document.getElementById('star-t-input');
  const aEl = document.getElementById('star-a-input');
  const rEl = document.getElementById('star-r-input');
  if (sEl && typeof sEl.value === 'string' && sEl.value.length > 0) mockInterviewState.starS = sEl.value;
  if (tEl && typeof tEl.value === 'string' && tEl.value.length > 0) mockInterviewState.starT = tEl.value;
  if (aEl && typeof aEl.value === 'string' && aEl.value.length > 0) mockInterviewState.starA = aEl.value;
  if (rEl && typeof rEl.value === 'string' && rEl.value.length > 0) mockInterviewState.starR = rEl.value;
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

export function toggleMockTimer() {
  syncActiveEditorDrafts();
  if (mockInterviewState.running) {
    mockInterviewState.running = false;
    if (mockInterviewState.intervalId) {
      clearInterval(mockInterviewState.intervalId);
      mockInterviewState.intervalId = null;
    }
  } else {
    mockInterviewState.running = true;
    mockInterviewState.intervalId = setInterval(function () {
      if (mockInterviewState.secondsLeft > 0) {
        mockInterviewState.secondsLeft--;
        const isWarn = mockInterviewState.secondsLeft <= 600;
        const isDang = mockInterviewState.secondsLeft <= 180;
        const rCol = isDang ? '#ef4444' : isWarn ? '#d97706' : 'var(--moss)';
        const el = document.getElementById('mock-timer-display');
        if (el) {
          el.textContent = formatPomo(mockInterviewState.secondsLeft);
          el.style.color = rCol;
        }
        const wrapEl = document.querySelector('.mock-timer-ring-wrap');
        if (wrapEl) {
          wrapEl.classList.toggle('mock-timer--warn', isWarn && !isDang);
          wrapEl.classList.toggle('mock-timer--danger', isDang);
        }
        const ringEl = document.getElementById('mock-timer-ring-fg');
        if (ringEl) {
          const totalSec = 20 * 60;
          const circum = 138.2;
          const offset = circum * (1 - mockInterviewState.secondsLeft / totalSec);
          ringEl.setAttribute('stroke-dashoffset', String(offset.toFixed(1)));
          ringEl.setAttribute('stroke', rCol);
        }
      } else {
        if (mockInterviewState.intervalId !== null) clearInterval(mockInterviewState.intervalId);
        mockInterviewState.intervalId = null;
        mockInterviewState.running = false;
        requestRender();
      }
    }, 1000);
  }
  requestRender();
}

export function resetMockTimer() {
  syncActiveEditorDrafts();
  mockInterviewState.running = false;
  if (mockInterviewState.intervalId) {
    clearInterval(mockInterviewState.intervalId);
    mockInterviewState.intervalId = null;
  }
  mockInterviewState.secondsLeft = 20 * 60;
  requestRender();
}

export function toggleStarPitchTimer() {
  syncActiveEditorDrafts();
  if (mockInterviewState.pitchRunning) {
    mockInterviewState.pitchRunning = false;
    if (mockInterviewState.pitchIntervalId) {
      clearInterval(mockInterviewState.pitchIntervalId);
      mockInterviewState.pitchIntervalId = null;
    }
  } else {
    mockInterviewState.pitchRunning = true;
    mockInterviewState.pitchIntervalId = setInterval(function () {
      if (mockInterviewState.pitchSecondsLeft > 0) {
        mockInterviewState.pitchSecondsLeft--;
        const el = document.getElementById('star-pitch-display');
        if (el) el.textContent = formatPomo(mockInterviewState.pitchSecondsLeft);
      } else {
        if (mockInterviewState.pitchIntervalId !== null) clearInterval(mockInterviewState.pitchIntervalId);
        mockInterviewState.pitchIntervalId = null;
        mockInterviewState.pitchRunning = false;
        requestRender();
      }
    }, 1000);
  }
  requestRender();
}

export function resetStarPitchTimer() {
  syncActiveEditorDrafts();
  mockInterviewState.pitchRunning = false;
  if (mockInterviewState.pitchIntervalId) {
    clearInterval(mockInterviewState.pitchIntervalId);
    mockInterviewState.pitchIntervalId = null;
  }
  mockInterviewState.pitchSecondsLeft = 120;
  requestRender();
}

export function evaluateStarResponse(s, t, a, r) {
  const actionVerbRe =
    /(^|[\s,.!?;:«"([])(я|мной|мною|лично|самостоятельно|реализовал[аи]?|настроил[аи]?|проверил[аи]?|провел[аи]?|выявил[аи]?|локализовал[аи]?|устранил[аи]?|заменил[аи]?|написал[аи]?|добавил[аи]?|оптимизировал[аи]?|внедрил[аи]?|исправил[аи]?|проанализировал[аи]?|спроектировал[аи]?|переписал[аи]?|развернул[аи]?|замерил[аи]?|покрыл[аи]?|изолировал[аи]?|выделил[аи]?|сократил[аи]?|ускорил[аи]?|диагностировал[аи]?|автоматизировал[аи]?)(?=$|[\s,.!?;:»")\]])/i;
  const checks = [
    {
      ok: String(s || '').trim().length >= 25,
      label: 'Situation: описан конкретный технический контекст системы и масштаб',
    },
    {
      ok: String(t || '').trim().length >= 20,
      label: 'Task: чётко сформулирована инженерная цель и ограничения (SLA / срок / ресурсы)',
    },
    {
      ok: String(a || '').trim().length >= 35 && actionVerbRe.test(String(a || '')),
      label: 'Action: фокус на твоих личных инженерных действиях («я диагностировал / внедрил»), а не размытом «мы»',
    },
    {
      ok: String(r || '').trim().length >= 25 && /(\d+|%|мс|ms|сек|раз|x|нуля|0)/i.test(String(r || '')),
      label: 'Result: результат оцифрован измеримыми метриками (время ответа, % покрытия, число ошибок)',
    },
  ];
  const score = checks.filter((c) => c.ok).length;
  return { score: score, total: checks.length, checks: checks, passed: score >= 3 };
}

registerBeforeSaveHook(syncActiveEditorDrafts);
