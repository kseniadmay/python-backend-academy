import { escapeHtmlStr } from '../core/html.js';
import { ensureIdeTasksLoaded } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { resolveEchelonId } from '../domain/echelons.js';
import { findOwnerNoteForDeckId } from '../domain/note_srs.js';
import {
  _formatForecastSummary,
  _srsPlural,
  computeRemNoteIntervals,
  getEffectiveSrsQueueResetAt,
  getNextSrsStream,
  getSrsDailyProgressData,
  getSrsTomorrowForecast,
  getThermodynamicCooldownData,
  isDeckAllowedInSrsQueue,
  syncStage1LessonsToSrs,
} from '../domain/srs.js';
import { hasDeckCardAt } from '../domain/track_loader.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  cleanUnitTitle,
  getDeckEchelonId,
  getEffectiveUnitTier,
  getOrderedEchelons,
  PY_SKILLS_BY_ID,
  pluralizeRu,
} from '../domain/tracks.js';
import {
  buildFlashcardTopFrontHTML,
  buildSrsHeaderBarHTML,
  buildSrsRatingDockHTML,
  getThermodynamicProgressStyle,
} from '../ui/beads_and_srs_ui.js';
import { buildActiveRescueScaffoldHTML, formatCardAnswerHTML, formatCardQuestionHTML } from '../ui/code_format.js';
import { getDominantHeroCardData, renderNav } from '../ui/navigation.js';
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
          if (!hasDeckCardAt(ALL_DECKS_COMBINED[item.deckId], item.cardIdx)) return false;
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
  const _sprintXpBonus = Math.max(12, Math.min(24, Math.round(15 * 0.85 + safeSprintNum * 0.5)));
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

export function buildCardsHubFlipStageHTML(curCardKey, idx, total, cardObj, isFlipped, showRescue) {
  const rescueHTML = showRescue ? buildActiveRescueScaffoldHTML(cardObj.a, cardObj.q, curCardKey) : '';
  const srsPrev = computeRemNoteIntervals(curCardKey);
  const _isLight = isLightThemeActive();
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

export function buildCardsHubFilters() {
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

export function makeDeckPreviewGetter(deckId, cards) {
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

export function renderCardsHubDueComplete(srsGlobalStats, noteSrsStats) {
  const todayKey = dateIsoKey();
  const reviewedTodayCardsCount = Object.values(state.cardSrs || {}).filter(
    (it) => it && it.lastReview === todayKey
  ).length;
  const nextSrsAfterCards = getNextSrsStream('cards');
  const cardsDonePrimaryHref = nextSrsAfterCards ? nextSrsAfterCards.href : '#/path';
  const cardsDonePrimaryText = nextSrsAfterCards ? nextSrsAfterCards.nextLabel : 'К следующему уроку на Пути';
  const _isLight = isLightThemeActive();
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

export {
  _initPracPos,
  evaluateStarResponse,
  getActiveMockEchelon,
  getActiveMockEchelonId,
  getMockCandidateTasks,
  resetMockTimer,
  resetStarPitchTimer,
  selectPracticeTask,
  syncActiveEditorDrafts,
  toggleMockTimer,
  toggleStarPitchTimer,
  viewCardsHub,
} from './cards_hub_modes.js';
