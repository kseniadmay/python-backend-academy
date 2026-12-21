import { MODULE_BOSS_TASKS } from '../../data/boss_tasks.js';
import { formatPomo } from '../core/audio.js';
import { escapeHtmlStr } from '../core/html.js';
import { getIdeDraft, saveIdeDraft, saveState } from '../core/persistence.js';
import { ensureIdeTasksLoaded, IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import {
  bossViewState,
  cardsHubState,
  mockInterviewState,
  practiceHubState,
  pySkillViewState,
  state,
} from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import {
  getEchelonDisplayNum,
  getEchelonProgress,
  getOrderedEchelonIds,
  resolveEchelonId,
} from '../domain/echelons.js';
import { savePracticeHubPosState } from '../domain/lesson_engine.js';
import { findOwnerNoteForDeckId, getNoteSpacedRepetitionStats } from '../domain/note_srs.js';
import {
  _formatForecastSummary,
  _srsPlural,
  collectDueCardsQueue,
  computeRemNoteIntervals,
  getEffectiveSrsQueueResetAt,
  getNextSrsStream,
  getSpacedRepetitionStats,
  getSrsDailyProgressData,
  getSrsTomorrowForecast,
  getThermodynamicCooldownData,
  isCardRescuePrimed,
  isDeckAllowedInSrsQueue,
  syncStage1LessonsToSrs,
} from '../domain/srs.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  cleanUnitTitle,
  DECK_TO_SKILLS_MAP,
  getDeckEchelonId,
  getDeckInterviewTier,
  getDefaultActiveEchelonId,
  getEffectiveUnitTier,
  getOrderedEchelons,
  getTaskEchelonId,
  PY_SKILLS_BY_ID,
  pluralizeRu,
} from '../domain/tracks.js';
import {
  buildFlashcardTopFrontHTML,
  buildSrsDailyProgressBarHTML,
  buildSrsDeckContextBarHTML,
  buildSrsFlowTabsHTML,
  buildSrsHeaderBarHTML,
  buildSrsRatingDockHTML,
  formatDeckTopicTitle,
  getThermodynamicProgressStyle,
} from '../ui/beads_and_srs_ui.js';
import { buildActiveRescueScaffoldHTML, formatCardAnswerHTML, formatCardQuestionHTML } from '../ui/code_format.js';
import { getDominantHeroCardData, renderNav } from '../ui/navigation.js';
import { viewNotesSrsHub } from './notes_srs_hub.js';
import { render } from './router.js';

/* ================= GLOBAL FLASHCARDS HUB (#/cards) ================= */

export const _initCardsPos =
  state && state.cardsHubPos && typeof state.cardsHubPos === 'object' ? state.cardsHubPos : {};

export const _todayKey = dateIsoKey();

// Проверяем актуальность сохранения: если день сменился, сбрасываем завершённость очереди на сегодня

export const _isSameDay = _initCardsPos.savedDate === _todayKey;

export const _initCardsResetAt = getEffectiveSrsQueueResetAt();

export const _rawDueQueue =
  _isSameDay &&
  Array.isArray(_initCardsPos.dueQueue) &&
  _initCardsPos.dueQueue.length > 0 &&
  !_initCardsPos.completed &&
  (Number(_initCardsPos.updatedAt) || 0) >= _initCardsResetAt
    ? (function () {
        const seen = new Set();
        const srsMap = (state && state.cardSrs) || {};
        return _initCardsPos.dueQueue.filter((item) => {
          if (!item || typeof item.deckId !== 'string' || typeof item.cardIdx !== 'number') return false;
          if (!isDeckAllowedInSrsQueue(item.deckId, item.deckId + ':' + item.cardIdx)) return false;
          if (
            !ALL_DECKS_COMBINED[item.deckId] ||
            !ALL_DECKS_COMBINED[item.deckId].cards ||
            !ALL_DECKS_COMBINED[item.deckId].cards[item.cardIdx]
          )
            return false;
          const ck = item.deckId + ':' + item.cardIdx;
          if (seen.has(ck)) return false;
          seen.add(ck);
          const srsEntry = srsMap[ck];
          if (srsEntry && srsEntry.lastReview === _todayKey) return false;
          return true;
        });
      })()
    : [];

export const _hasDrainedSavedQueue = Boolean(
  _isSameDay && Array.isArray(_initCardsPos.dueQueue) && _initCardsPos.dueQueue.length > 0 && _rawDueQueue.length === 0
);

export const _savedDueQueue = _rawDueQueue;

export const _initReviewedDue = {};

export const _initReviewedCard = {};

function renderSrsTodayFillHTML(widthPct, bg) {
  return `<div class="srs-today-fill" style="width:${widthPct}%;background:${bg};background-size:100cqw 100%;background-position:left top;"></div>`;
}

function renderSrsTodayZenComplete(daily, thermo, nextLessonHref) {
  const fc = getSrsTomorrowForecast();
  const carriedOverPractice = daily.practiceTotalDue > 0 && daily.practiceDailyLimit > 0 ? daily.practiceTotalDue : 0;
  const tmrSummary = _formatForecastSummary({
    practice: fc.tmrPractice + carriedOverPractice,
    cards: fc.tmrCards,
    notes: fc.tmrNotes,
  });
  let forecastText = 'Ближайшие дни свободны – можно спокойно идти вперёд по Пути.';
  if (tmrSummary) {
    forecastText = `Завтра по графику: <b>${escapeHtmlStr(tmrSummary)}</b>`;
  } else if (fc.earliestDate && fc.earliestBucket) {
    const dParts = fc.earliestDate.split('-');
    const dLabel = dParts.length === 3 ? `${dParts[2]}.${dParts[1]}` : fc.earliestDate;
    const eSummary = _formatForecastSummary(fc.earliestBucket);
    if (eSummary) forecastText = `Ближайшее повторение ${dLabel}: <b>${escapeHtmlStr(eSummary)}</b>`;
  }
  const summaryPills = [];
  if (daily.practiceDoneToday > 0)
    summaryPills.push(`<span class="prac-review-pill">Практика: <b>${daily.practiceDoneToday}</b></span>`);
  if (daily.cardsDoneToday > 0)
    summaryPills.push(`<span class="prac-review-pill">Карточки: <b>${daily.cardsDoneToday}</b></span>`);
  if (daily.notesDoneToday > 0)
    summaryPills.push(`<span class="prac-review-pill">Конспекты: <b>${daily.notesDoneToday}</b></span>`);
  summaryPills.push(`<span class="prac-review-pill">🔥 Стрик: <b>${state.streak || 1} дн</b></span>`);

  return `
    <div class="srs-today-wrap">
      <div class="srs-today-head">
        <div>
          <div class="srs-today-eyebrow"><span class="srs-live-status-dot"></span><span>Интервальное повторение · сегодня</span></div>
          <h1 class="srs-today-title">План на день</h1>
        </div>
        ${daily.totalDoneToday > 0 ? `<div class="srs-today-tally"><div class="srs-today-tally__num">${daily.totalDoneToday} / ${daily.totalDoneToday}</div><div class="srs-today-tally__sub">закрыто за день</div></div>` : ''}
      </div>
      <div class="srs-today-track" title="Все повторения на сегодня выполнены">
        ${renderSrsTodayFillHTML(100, thermo.bg)}
      </div>
      <div class="prac-review-card">
        <div class="prac-review-spark" aria-hidden="true">✨</div>
        <h2 class="prac-review-card-h2">На сегодня всё повторено</h2>
        <p class="prac-review-card-p">Практика, карточки и конспекты на текущий день закрыты. Память в тонусе – можно двигаться к новым темам.</p>
        <div class="prac-review-pills">${summaryPills.join('')}</div>
        <div class="srs-today-forecast">${forecastText}</div>
        <a href="${nextLessonHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta srs-today-cta-btn">К следующему уроку на Пути</a>
        <div class="srs-today-zen-links">
          <a href="#/practice-review" class="srs-today-zen-link">Практика</a>
          <a href="#/cards" class="srs-today-zen-link">Карточки</a>
          <a href="#/notes-review" class="srs-today-zen-link">Конспекты</a>
        </div>
      </div>
    </div>`;
}

function buildSrsTodayStreamCardHTML(href, modCls, name, dueCount, descText) {
  const badgeHTML =
    dueCount > 0
      ? `<span class="srs-today-badge srs-today-badge--${modCls}">${dueCount}</span>`
      : `<span class="srs-today-badge srs-today-badge--done">Готово</span>`;
  return `
    <a href="${href}" class="srs-today-card srs-today-card--${modCls} ${dueCount === 0 ? 'is-done' : ''}">
      <div>
        <div class="srs-today-card__top"><span class="srs-today-card__name">${name}</span>${badgeHTML}</div>
        <div class="srs-today-card__desc u-mt-8">${escapeHtmlStr(descText)}</div>
      </div>
      <div class="srs-today-card__foot"><span>${dueCount > 0 ? 'Открыть' : 'Проверить'}</span></div>
    </a>`;
}

export function viewSrsToday() {
  ensureExtendedState();
  syncStage1LessonsToSrs();
  if (!runtimeCache.ideTasksReady && !runtimeCache.srsTodayTasksLoading) {
    const hasTaskSrs = state.taskSrs && Object.keys(state.taskSrs).length > 0;
    const hasSolvedIde = state.solvedIdeTasks && Object.keys(state.solvedIdeTasks).length > 0;
    if (hasTaskSrs || hasSolvedIde) {
      runtimeCache.srsTodayTasksLoading = true;
      ensureIdeTasksLoaded()
        .then(() => {
          runtimeCache.srsTodayTasksLoading = false;
          runtimeCache.srsDailyMemo = null;
          renderNav();
          render();
        })
        .catch(() => {
          runtimeCache.srsTodayTasksLoading = false;
        });
    }
  }
  const daily = getSrsDailyProgressData();
  const nextStream = getNextSrsStream(null);
  const hero = getDominantHeroCardData();
  const nextLessonHref = hero && hero.lessonDirectRoute ? hero.lessonDirectRoute : '#/path';
  const hasAnySrsHistory = Boolean(
    daily.totalTargetToday > 0 ||
      (state.cardSrs && Object.keys(state.cardSrs).length > 0) ||
      (state.noteSrs && Object.keys(state.noteSrs).length > 0) ||
      (state.taskSrs && Object.keys(state.taskSrs).length > 0) ||
      (state.readNotes && state.readNotes.length > 0) ||
      (state.reviewedDecks && state.reviewedDecks.length > 0)
  );
  const baseHeat = Math.max(0, Math.min(100, Number(getThermodynamicCooldownData().pct) || 0));
  const sessionRatio =
    daily.totalTargetToday > 0 ? Math.min(1, Math.max(0, daily.totalDoneToday / daily.totalTargetToday)) : 1;
  const currentHeatPct = daily.totalDueRemaining === 0 ? 100 : Math.round(baseHeat + (100 - baseHeat) * sessionRatio);
  const fillWidth = daily.totalTargetToday > 0 ? Math.max(6, Math.min(100, daily.pct)) : 100;
  const thermo = getThermodynamicProgressStyle(currentHeatPct);

  if (!hasAnySrsHistory) {
    return `
      <div class="srs-today-wrap">
        <div class="srs-today-head"><div><div class="srs-today-eyebrow"><span class="srs-live-status-dot"></span><span>Интервальное повторение</span></div><h1 class="srs-today-title">План на день</h1></div></div>
        <div class="prac-review-card u-mt-8">
          <div class="prac-review-spark" aria-hidden="true">✨</div>
          <h2 class="prac-review-card-h2">Очередь наполнится после первого урока</h2>
          <p class="prac-review-card-p">Пройдите первый конспект, колоду карточек и задачу – платформа сама распределит повторения по оптимальному графику.</p>
          <a href="${nextLessonHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta srs-today-cta-btn">Начать первый урок</a>
        </div>
      </div>`;
  }
  if (daily.totalDueRemaining === 0) return renderSrsTodayZenComplete(daily, thermo, nextLessonHref);

  const pracParts = [
    `${daily.practiceDueRemaining} ${_srsPlural(daily.practiceDueRemaining, 'задача', 'задачи', 'задач')} в Zen IDE`,
  ];
  if (daily.practiceNeededHelp > 0)
    pracParts.push(
      `${daily.practiceNeededHelp} ${_srsPlural(daily.practiceNeededHelp, 'контрольная', 'контрольные', 'контрольных')}`
    );
  else if (daily.practiceDoneToday > 0) pracParts.push(`${daily.practiceDoneToday} сделано`);
  const pracDesc =
    daily.practiceDueRemaining > 0
      ? pracParts.join(' · ')
      : daily.practiceDoneToday > 0
        ? `Выполнено сегодня: ${daily.practiceDoneToday}`
        : 'На сегодня задач нет';

  const cardsSprintsLeft = daily.cardsDueRemaining > 0 ? Math.max(1, Math.ceil(daily.cardsDueRemaining / 15)) : 0;
  const cardsParts = [];
  if (daily.cardsDoneToday > 0) cardsParts.push(`${daily.cardsDoneToday} пройдено`);
  cardsParts.push(`${cardsSprintsLeft} ${_srsPlural(cardsSprintsLeft, 'спринт', 'спринта', 'спринтов')}`);
  const cardsDesc =
    daily.cardsDueRemaining > 0
      ? cardsParts.join(' · ')
      : daily.cardsDoneToday > 0
        ? `Пройдено сегодня: ${daily.cardsDoneToday}`
        : 'На сегодня карточек нет';

  const notesDesc =
    daily.notesDueRemaining > 0
      ? `${daily.notesDueRemaining} ${_srsPlural(daily.notesDueRemaining, 'тема', 'темы', 'тем')} на закреплении`
      : daily.notesDoneToday > 0
        ? `Закреплено сегодня: ${daily.notesDoneToday}`
        : 'Разбор ошибок не требуется';

  return `
    <div class="srs-today-wrap">
      <div class="srs-today-head">
        <div>
          <div class="srs-today-eyebrow"><span class="srs-live-status-dot"></span><span>Интервальное повторение · сегодня</span></div>
          <h1 class="srs-today-title">План на день</h1>
        </div>
        <div class="srs-today-tally"><div class="srs-today-tally__num">${daily.totalDoneToday} / ${daily.totalTargetToday}</div><div class="srs-today-tally__sub">закрыто за день</div></div>
      </div>
      <div class="srs-today-track" title="${escapeHtmlStr(thermo.title)}">
        ${renderSrsTodayFillHTML(fillWidth, thermo.bg)}
      </div>
      <div class="srs-today-grid">
        ${buildSrsTodayStreamCardHTML('#/practice-review', 'practice', 'Практика', daily.practiceDueRemaining, pracDesc)}
        ${buildSrsTodayStreamCardHTML('#/cards', 'cards', 'Карточки', daily.cardsDueRemaining, cardsDesc)}
        ${buildSrsTodayStreamCardHTML('#/notes-review', 'notes', 'Конспекты', daily.notesDueRemaining, notesDesc)}
      </div>
      <div class="srs-today-cta-row">
        <a href="${nextStream ? nextStream.href : nextLessonHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta srs-today-cta-btn">${escapeHtmlStr(nextStream ? nextStream.cta : 'К следующему уроку на Пути')}</a>
      </div>
    </div>`;
}

export function buildFlashcardTopBackHTML(
  cardKey,
  idx,
  total,
  backBtnAttrs,
  showEscKbd,
  showCounter = true,
  showTheoryAnchor = true
) {
  const statusHTML = '';
  const safeKey = escapeHtmlStr(cardKey || '');
  const safeIdx = Math.max(0, Number(idx) || 0) + 1;
  const safeTotal = Math.max(1, Number(total) || 1);
  const escHtml = showEscKbd
    ? ` <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span>`
    : '';
  const linkedKid = showTheoryAnchor ? findOwnerNoteForDeckId(cardKey) : null;
  const linkedNote = linkedKid && ALL_NOTES_COMBINED !== undefined ? ALL_NOTES_COMBINED[linkedKid] : null;
  const rawNoteTitle = linkedNote && linkedNote.title ? linkedNote.title : '';
  const cleanNoteTitle = rawNoteTitle.replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
  const theoryBtnHTML = linkedKid
    ? `
                  <button type="button" class="srs-card-theory-anchor" data-srs-force-note="${linkedKid}" data-srs-force-card="${safeKey}" title="Конспект: ${escapeHtmlStr(cleanNoteTitle)}" aria-label="Открыть конспект «${escapeHtmlStr(cleanNoteTitle)}»">
                    <span class="theory-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg></span>
                    <span class="theory-text hide-on-mobile">Теория</span>
                  </button>`
    : '';
  const checkIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const flipIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';
  return `
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span>
                  ${statusHTML}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  ${theoryBtnHTML}
                  ${showCounter ? `<span class="fc-card-counter-badge">${safeIdx} / ${safeTotal}</span>` : ''}
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" ${backBtnAttrs}>${flipIconSvg}<span>К вопросу</span>${escHtml}</button>
                </div>
              </div>`;
}

export function buildSrsSprintFinishHTML(
  isZenPhase,
  sprintNumVal,
  remainingCount,
  remainingLabel,
  dueCountForHeader,
  noteDueCount
) {
  const safeSprintNum = Math.max(1, Number(sprintNumVal) || 1);
  const safeRem = Math.max(0, Number(remainingCount) || 0);
  const sprintXpBonus = Math.max(12, Math.min(24, Math.round(15 * 0.85 + safeSprintNum * 0.5)));
  return `
        <div class="container cards-hub-container u-note-shell">
          ${buildSrsHeaderBarHTML('cards', dueCountForHeader, noteDueCount)}
          ${
            isZenPhase
              ? `
          <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:20px;padding:44px 28px;text-align:center;border-radius:28px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <div style="position:relative;width:116px;height:116px;margin:8px auto 18px;display:flex;align-items:center;justify-content:center;">
              <div class="c-breath-ring"></div>
              <div class="c-breath-core">
                Вдох
              </div>
            </div>
            <div class="c-zen-pill-tag">
              Спринт ${safeSprintNum} завершён · 15 карточек пройдено
            </div>
            <h2 style="font-size:1.42rem;font-weight:800;color:var(--ink);margin:0 0 8px;">Дзен-пауза · Дайте глазам 20 секунд покоя</h2>
            <p style="font-size:0.92rem;color:var(--ink-muted);max-width:460px;margin:0 auto 24px;line-height:1.6;">
              Сделайте глубокий вдох и переведите взгляд вдаль. Короткий отдых помогает перевести разобранные 15 карточек в долговременную память.
            </p>
            <div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;width:100%;max-width:360px;">
              <button type="button" data-action="skip-srs-zen-pause" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-w100">Перейти к итогам спринта</button>
              <button type="button" data-action="start-next-srs-sprint" class="btn btn-ghost srs-notes-btn" style="padding:10px 18px;border-radius:12px;font-weight:600;font-size:0.86rem;cursor:pointer;">Следующий спринт без паузы</button>
            </div>
          </div>
          `
              : `
          <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-hero">
            <div class="c-zen-spark c-zen-spark--md">✨</div>
            <div class="c-zen-pill-tag">
              Спринт ${safeSprintNum} завершён · Память в тонусе
            </div>
            <h2 class="u-zen-title-xl">15 карточек закреплены в памяти</h2>
            <p style="font-size:0.92rem;color:var(--ink-muted);max-width:460px;margin:0 auto 20px;line-height:1.6;">
              Ровный темп микрообучения без перегрузки.
            </p>
            <div class="u-flex u-gap-10 u-justify-center u-mb-24 u-wrap">
              <span class="cocoon-pill u-inline-center-6"><span class="u-inline-icon-adj">⚡</span><span>${escapeHtmlStr(remainingLabel)}: <b>${safeRem}</b></span></span>
              <span class="cocoon-pill u-inline-center-6"><span class="u-inline-icon-adj">🔥</span><span>Стрик: <b>${state.streak || 1} дн</b></span></span>
            </div>
            <div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;width:100%;max-width:360px;margin:0 auto;">
              <button type="button" data-action="start-next-srs-sprint" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-w100">Следующий спринт (15 карточек)</button>
              <a href="#/srs" class="btn btn-ghost srs-notes-btn" style="padding:10px 18px;border-radius:12px;font-weight:600;font-size:0.86rem;text-decoration:none;display:inline-flex;align-items:center;gap:6px;">К плану на день</a>
            </div>
          </div>
          `
          }
        </div>`;
}

function buildCardsHubFlipStageHTML(curCardKey, idx, total, cardObj, isFlipped, showRescue) {
  const rescueHTML = showRescue ? buildActiveRescueScaffoldHTML(cardObj.a, cardObj.q, curCardKey) : '';
  const srsPrev = computeRemNoteIntervals(curCardKey);
  const isLight = isLightThemeActive();
  return `
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage u-w100-700-3d">
        <div class="fc-card demo-card ${isFlipped ? 'is-flipped fc-card--flipped' : ''} u-w100-700" id="srs-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-hub-flip data-action="flip-card">
          <div class="card-face card-front fc-card-front">
            ${buildFlashcardTopFrontHTML(curCardKey, idx, total, 'data-hub-rescue', showRescue, false)}
            <div class="fc-card-body fc-q u-card-prompt" id="srs-card-prompt">${formatCardQuestionHTML(cardObj.q)}</div>
            ${rescueHTML}
          </div>
          <div class="card-face card-back fc-card-back">
            ${buildFlashcardTopBackHTML(curCardKey, idx, total, 'data-action="flip-card"', true, false)}
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub">${formatCardQuestionHTML(cardObj.q)}</div>
              <div class="fc-divider c-fc-divider"></div>
              <div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${formatCardAnswerHTML(cardObj.a)}</div>
            </div>
          </div>
        </div>
      </main>
      ${buildSrsRatingDockHTML(srsPrev, isFlipped)}
    </div>`;
}

function buildCardsHubFilters() {
  const allDeckIds = Object.keys(ALL_DECKS_COMBINED).sort();
  if (!ALL_DECKS_COMBINED[cardsHubState.deckId]) cardsHubState.deckId = allDeckIds[0];
  const cardsEchVal =
    cardsHubState.echelonFilter !== 'all' && cardsHubState.echelonFilter !== 'gaps'
      ? resolveEchelonId(cardsHubState.echelonFilter)
      : cardsHubState.echelonFilter;
  const echelonOpts =
    `<option value="all" ${cardsEchVal === 'all' ? 'selected' : ''}>🎯 Все 4 эшелона</option>` +
    getOrderedEchelons()
      .map(
        (ech) =>
          `<option value="${ech.id}" ${cardsEchVal === ech.id ? 'selected' : ''}>${ech.icon} Эшелон ${ech.tier} · ${ech.shortTitle}</option>`
      )
      .join('') +
    `<option value="gaps" ${cardsEchVal === 'gaps' ? 'selected' : ''}>🎯 Пробелы диагностики</option>`;

  const unitPluralDecks = pluralizeRu(allDeckIds.length, 'колода', 'колоды', 'колод');
  const unitOpts =
    `<option value="all" ${cardsHubState.unitFilter === 'all' ? 'selected' : ''}>Все уроки и модули (${allDeckIds.length} ${unitPluralDecks})</option>` +
    ALL_UNITS_COMBINED.map(
      (u) =>
        `<option value="${u.id}" ${cardsHubState.unitFilter === u.id ? 'selected' : ''}>[Эшелон ${getEffectiveUnitTier(u.id)}] ${cleanUnitTitle(u.id, u.title)}</option>`
    ).join('');

  let filteredDecks = allDeckIds;
  if (cardsHubState.echelonFilter === 'gaps') {
    const gapSet = new Set();
    (state.diagnosticGaps || []).forEach((sid) => {
      {
        const sk = PY_SKILLS_BY_ID[sid];
        if (sk)
          (sk.fIds || []).forEach((fid) => {
            gapSet.add(fid);
          });
      }
    });
    if (gapSet.size > 0) filteredDecks = filteredDecks.filter((d) => gapSet.has(d));
  } else if (cardsHubState.echelonFilter !== 'all') {
    const targetEchId = resolveEchelonId(cardsHubState.echelonFilter);
    filteredDecks = filteredDecks.filter((d) => getDeckEchelonId(d) === targetEchId);
  }
  if (cardsHubState.unitFilter !== 'all') {
    const u = ALL_UNITS_COMBINED.find((x) => x.id === cardsHubState.unitFilter);
    if (u) {
      const setF = new Set();
      u.skills.forEach((s) => {
        s.fIds.forEach((f) => {
          setF.add(f);
        });
      });
      filteredDecks = filteredDecks.filter((d) => setF.has(d));
    }
  }
  if (!filteredDecks.length) filteredDecks = allDeckIds;
  if (filteredDecks.length && !filteredDecks.includes(cardsHubState.deckId)) cardsHubState.deckId = filteredDecks[0];

  const deckOpts = filteredDecks
    .map((id) => {
      const d = ALL_DECKS_COMBINED[id];
      const cleanTitle = (d.title || id).replace(/^Ф-\d+\s*[:·•-]\s*/i, '').trim();
      return `<option value="${id}" ${cardsHubState.deckId === id ? 'selected' : ''}>${escapeHtmlStr(cleanTitle)}</option>`;
    })
    .join('');

  return { allDeckIds, filteredDecks, echelonOpts, unitOpts, deckOpts };
}

function makeDeckPreviewGetter(deckId, cards) {
  return (i) => {
    const ck = deckId + ':' + i;
    const r = state.cardRatings && state.cardRatings[ck] ? Number(state.cardRatings[ck]) : 0;
    const cO = cards[i];
    const rawQ =
      cO && cO.q
        ? cO.q
            .replace(/<[^>]+>/g, '')
            .replace(/\s+/g, ' ')
            .trim()
        : '';
    return { rating: r, preview: rawQ ? ` · ${rawQ.slice(0, 50)}` : '' };
  };
}

function renderCardsHubDueComplete(srsGlobalStats, noteSrsStats) {
  const todayKey = dateIsoKey();
  const reviewedTodayCardsCount = Object.values(state.cardSrs || {}).filter(
    (it) => it && it.lastReview === todayKey
  ).length;
  const nextSrsAfterCards = getNextSrsStream('cards');
  const cardsDonePrimaryHref = nextSrsAfterCards ? nextSrsAfterCards.href : '#/path';
  const cardsDonePrimaryText = nextSrsAfterCards ? nextSrsAfterCards.nextLabel : 'К следующему уроку на Пути';
  const isLight = isLightThemeActive();
  return `
    <div class="container cards-hub-container u-note-shell">
      ${buildSrsHeaderBarHTML('cards', 0, noteSrsStats.dueCount || 0)}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-hero">
        <div class="c-zen-spark">✨</div>
        <div class="c-zen-pill-tag">Дзен-пауза · Память в тонусе</div>
        <h2 class="u-zen-title-xl">Очередь повторений чиста</h2>
        <p style="font-size:0.92rem;color:var(--ink-muted);max-width:480px;margin:0 auto 20px;line-height:1.6;">
          Все карточки на сегодня закреплены в долговременной памяти.${nextSrsAfterCards ? ' Можно перейти к следующему потоку или вернуться к плану дня.' : ' Время для нового материала на Пути!'}
        </p>
        <div style="display:flex;gap:10px;justify-content:center;margin-bottom:26px;flex-wrap:wrap;">
          <span class="cocoon-pill u-inline-center-6"><span class="u-inline-icon-adj">⚡</span><span>Повторено: <b>${reviewedTodayCardsCount || srsGlobalStats.dueTodayCardsCount || 1}</b></span></span>
          <span class="cocoon-pill u-inline-center-6"><span class="u-inline-icon-adj">🔥</span><span>Стрик: <b>${state.streak || 1} дн</b></span></span>
        </div>
        <div class="u-row-center u-gap-12 u-wrap">
          <a href="${cardsDonePrimaryHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" style="max-width:340px;">${escapeHtmlStr(cardsDonePrimaryText)}</a>
          <a href="#/srs" class="btn btn-ghost srs-notes-btn" style="padding:12px 20px;border-radius:12px;font-weight:600;font-size:0.86rem;text-decoration:none;display:inline-flex;align-items:center;gap:7px;transition:all .18s ease;">К плану на день</a>
          <button type="button" data-action="restart-cards-practice" class="btn btn-ghost srs-notes-btn" style="padding:12px 20px;border-radius:12px;font-weight:600;font-size:0.86rem;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:all .18s ease;"><span class="u-inline-icon-adj">🔄</span><span>Повторить ещё раз</span></button>
        </div>
      </div>
    </div>`;
}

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
  const dObj = ALL_DECKS_COMBINED[item.deckId] || { title: item.deckId, cards: [] };
  const cObj = (dObj.cards || [])[item.cardIdx] || { q: 'Карточка загружается...', a: 'Ответ загружается...' };
  const curCardKey = item.deckId + ':' + item.cardIdx;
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
    const tiTid = parseInt(tiEd.getAttribute('data-ti-ide-task'), 10);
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
        clearInterval(mockInterviewState.intervalId);
        mockInterviewState.intervalId = null;
        mockInterviewState.running = false;
        render();
      }
    }, 1000);
  }
  render();
}

export function resetMockTimer() {
  syncActiveEditorDrafts();
  mockInterviewState.running = false;
  if (mockInterviewState.intervalId) {
    clearInterval(mockInterviewState.intervalId);
    mockInterviewState.intervalId = null;
  }
  mockInterviewState.secondsLeft = 20 * 60;
  render();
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
        clearInterval(mockInterviewState.pitchIntervalId);
        mockInterviewState.pitchIntervalId = null;
        mockInterviewState.pitchRunning = false;
        render();
      }
    }, 1000);
  }
  render();
}

export function resetStarPitchTimer() {
  syncActiveEditorDrafts();
  mockInterviewState.pitchRunning = false;
  if (mockInterviewState.pitchIntervalId) {
    clearInterval(mockInterviewState.pitchIntervalId);
    mockInterviewState.pitchIntervalId = null;
  }
  mockInterviewState.pitchSecondsLeft = 120;
  render();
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
