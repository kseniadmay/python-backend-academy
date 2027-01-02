import {
  HR_GENERAL_QUESTIONS,
  HR_KEYWORD_CARDS,
  HR_QUESTIONS_TO_COMPANY,
  HR_SCREENING_PATH,
  HR_UNCOMFORTABLE_QUESTIONS,
} from '../../data/chunks_bridge.js';
import { formatPomo } from '../core/audio.js';
import { escapeHtmlStr } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, state } from '../core/store.js';
import { getHrStageFilterKey } from '../domain/tech_interview_helpers.js';
import { getHrTermPoolCards } from '../domain/tech_interview_lessons.js';
import {
  getHrOfferSalary,
  getHrOfferSalaryPhrase,
  getHrPitchTemplate,
  isCardKnownViaPath,
} from '../domain/tech_interview_sync.js';
import { buildMockBeadsBarHTML, buildUnifiedMicroStepperHTML } from '../ui/beads_and_srs_ui.js';
import { formatCardQuestionHTML, formatRichInlineText } from '../ui/code_format.js';
import { buildInterviewCardsTopBarHTML } from './tech_interview_lesson_view.js';
import { buildHrOfferTaxBreakdownHTML } from './tech_interview_tasks_view.js';
export function renderHrQuestionsTabHTML() {
  mockInterviewState.hrQIndex = mockInterviewState.hrQIndex || 0;
  mockInterviewState.hrQShowIdeal = !!mockInterviewState.hrQShowIdeal;
  state.hrQDrafts = state.hrQDrafts || {};
  const qList = HR_GENERAL_QUESTIONS;
  let curIdx = mockInterviewState.hrQIndex || 0;
  if (curIdx >= qList.length) curIdx = 0;
  mockInterviewState.hrQIndex = curIdx;
  const curQ = qList[curIdx] || qList[0];
  const hrQDrafts = state.hrQDrafts || {};
  const myDraft = hrQDrafts[curQ.id] || '';
  const stepperHTML = buildUnifiedMicroStepperHTML(curIdx, qList.length, 'Вопрос', 'data-hr-q-select');

  const beadsHTML = buildMockBeadsBarHTML(
    qList.map((q, idx) => ({
      isDone: (hrQDrafts[q.id] || '').trim().length > 0,
      title: `${idx + 1}. ${q.title}`,
      attrs: `data-hr-q-select="${idx}"`,
    })),
    curIdx,
    0
  );

  return `
    <div class="container srs-notes-container u-stage-wrap">
      ${beadsHTML}
      <main class="srs-card-stage u-stage-shell">
        <div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar">
            <nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь вопросов HR">
              <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">HR-скрининг</button>
              <span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Вопрос ${curIdx + 1} из ${qList.length}</span>
              <span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">⏱ ${escapeHtmlStr(curQ.timing || '')}</span>
            </nav>
          </div>
          <h2 class="srs-note-step-title u-my-bar">${escapeHtmlStr(curQ.title)}</h2>
          <div class="note-canvas-body">
            <div class="hrt-grid-auto">
              <div class="hr-criteria-box">
                <b class="hrt-emerald-block">Что ищет рекрутер</b>
                ${escapeHtmlStr(curQ.whatHrWants)}
              </div>
              <div class="hr-redflag-box">
                <b class="hrt-rose-label">Красные флаги</b>
                ${escapeHtmlStr(curQ.redFlags)}
              </div>
            </div>
            <div class="u-mb-12">
              <label class="hrt-field-label">Ваш ответ своими словами (автосохранение):</label>
              <textarea id="hr-q-editor" class="code-editor hrt-textarea-sm" data-q-id="${escapeHtmlStr(curQ.id)}"
                placeholder="Напишите ключевые тезисы вашего ответа на этот вопрос...">${escapeHtmlStr(myDraft)}</textarea>
            </div>
            <div class="u-mb-12">
              <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--lg" data-hr-q-toggle-ideal="true">
                ${mockInterviewState.hrQShowIdeal ? 'Скрыть эталонный ответ' : 'Показать эталонный ответ'}
              </button>
            </div>
            ${
              mockInterviewState.hrQShowIdeal
                ? `
              <div class="hr-ideal-answer-box">
                <b class="hrt-emerald-label">✓ Эталонный ответ:</b>
                ${escapeHtmlStr(curQ.ideal)}
              </div>
            `
                : ''
            }
          </div>
          <div class="hr-note-action-dock">
            <div class="hr-dock-left">
              <button type="button" class="btn btn-ghost hr-dock-back-btn" data-hr-q-prev="true" ${curIdx === 0 ? 'disabled' : ''}>← Назад</button>
            </div>
            <div class="hr-dock-center">${stepperHTML}</div>
            <div class="hr-dock-right">
              <button type="button" class="btn btn-primary dominant-btn hr-dock-dominant-btn" data-hr-q-next="true" ${curIdx === qList.length - 1 ? 'disabled' : ''}>Следующий ➔</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;
}

export function renderHrPitchTabHTML() {
  const ringCircum = 2 * Math.PI * 46;
  const totalSec = 120;
  const secLeft = mockInterviewState.pitchSecondsLeft !== undefined ? mockInterviewState.pitchSecondsLeft : totalSec;
  const ringOffset = (ringCircum * (1 - secLeft / totalSec)).toFixed(1);
  const isWarn = secLeft <= 40;
  const isDang = secLeft <= 15;
  const ringColor = isDang ? 'var(--danger)' : isWarn ? '#f59e0b' : 'var(--emerald)';

  const currentPhase = secLeft > 100 ? 1 : secLeft > 60 ? 2 : secLeft > 30 ? 3 : 4;

  const userText = mockInterviewState.hrPitchText || '';
  const wordCount = userText.trim().length ? userText.trim().split(/\s+/).length : 0;
  const estSeconds = Math.round((wordCount / 120) * 60);

  /** @param {number} stepNum */
  const getStepClass = (stepNum) => {
    if (stepNum < currentPhase) return 'teleprompter-step done';
    if (stepNum === currentPhase) return 'teleprompter-step current';
    return 'teleprompter-step';
  };

  return `
    <div class="mock-flat-split hrt-sidebar-grid">
      <aside class="mock-split-rail mock-split-rail--keep-mobile hrt-head-pad">
        <div class="u-row-between u-gap-8">
          <div>
            <div class="hrt-item-title-lg">⏱ Elevator Pitch</div>
            <div class="u-fs-74 u-muted">Норматив: 90–120с</div>
          </div>
          <div class="u-inline-center-6">
            <button type="button" class="btn btn-primary dominant-btn hrt-btn-sm" data-star-pitch-toggle>
              ${mockInterviewState.pitchRunning ? '⏸ Пауза' : '▶ Старт'}
            </button>
            <button type="button" class="btn btn-ghost hrt-chip-outline" data-star-pitch-reset title="Сбросить таймер">↺</button>
          </div>
        </div>

        <div class="hrt-center-pad">
          <div class="hrt-ring-box">
            <svg width="104" height="104" viewBox="0 0 110 110" class="hrt-ring-svg">
              <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6" />
              <circle id="star-pitch-ring" cx="55" cy="55" r="46" fill="none" stroke="${ringColor}" stroke-width="6"
                stroke-dasharray="${ringCircum}" stroke-dashoffset="${ringOffset}" stroke-linecap="round"
                class="hrt-ring-stroke" />
            </svg>
            <div id="star-pitch-display" class="c-timer-display c-timer-display--pitch${ringColor === 'var(--danger)' ? ' c-timer-display--danger' : ringColor === '#f59e0b' ? ' c-timer-display--warn' : ''}">
              ${formatPomo(secLeft)}
            </div>
          </div>
        </div>

        <div class="mock-glass-box hrt-list-item">
          <span class="hrt-caption-muted">Форма речи:</span>
          <div class="u-flex u-gap-5">
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-hr-pitch-persona="fem">👩 Она</button>
            <button type="button" class="btn btn-ghost hrt-chip-xs" data-hr-pitch-persona="masc">👨 Он</button>
          </div>
        </div>

        <div class="hrt-stack-sm">
          <div class="hrt-split-row">
            <span class="hrt-kicker-muted">Суфлёр 4 фаз</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--xs" data-hr-filter-pitch="true">🗂️ Карточки ➔</button>
          </div>
          <div class="${getStepClass(1)}"><span class="step-time">00–20с</span> <b>Кто вы:</b> Python/FastAPI бэкенд</div>
          <div class="${getStepClass(2)}"><span class="step-time">20–60с</span> <b>Проект:</b> REST API, БД, JWT</div>
          <div class="${getStepClass(3)}"><span class="step-time">60–90с</span> <b>Факты:</b> Redis, Docker, pytest</div>
          <div class="${getStepClass(4)}"><span class="step-time">90–120с</span> <b>Финал:</b> интерес к задачам</div>
        </div>
      </aside>

      <div class="mock-split-main hrt-stack-md">
        <div class="hrt-split-wrap">
          <div>
            <h3 class="hrt-panel-title">📝 Черновик самопрезентации</h3>
            <div class="u-fs-76 u-muted">Автосохранение при наборе текста</div>
          </div>
          <div id="hr-pitch-stats" class="hrt-muted-sm">
            <span>Слов: <b class="u-ink">${wordCount}</b></span> · <span>~<b class="u-ink">${estSeconds}</b> сек</span>
          </div>
        </div>

        <textarea id="hr-pitch-editor" class="code-editor hrt-textarea-lg"
          placeholder="Напишите ваш рассказ: Кто вы ➔ Стек и проект ➔ Факты ➔ Почему эта вакансия...">${escapeHtmlStr(userText)}</textarea>

        <div class="mock-glass-box mock-glass-box--emerald">
          <div class="hrt-head-wrap">
            <span class="hrt-emerald-kicker">⭐ Эталонный питч</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-paste-pitch-template="true">Скопировать в блокнот 📋</button>
          </div>
          <div class="hrt-prose-sm">
            ${escapeHtmlStr(getHrPitchTemplate(false)).replace(/\n\n/g, '<br><br>')}
          </div>
        </div>

        <div class="mock-glass-box hrt-text-sm">
          <b class="hrt-block-ink">💡 Чек-лист перед звонком:</b>
          <div>✓ Стек: Python 3.11+, FastAPI, PostgreSQL, SQLAlchemy, Docker, pytest, Git.</div>
          <div>✓ Реальный сервис и ваша личная роль в нём без пустых клише.</div>
        </div>
      </div>
    </div>
  `;
}

/**
 * @param {import('../types.d.ts').TechInterviewCardObj[]} allCards
 * @param {import('../types.d.ts').TechInterviewCardObj[]} weakCards
 * @param {string} filter
 * @param {number} knownCount
 * @param {number} pct
 */
function buildHrTermsControlsBarHTML(allCards, weakCards, filter, knownCount, pct) {
  const activeCats = filter && filter !== 'all' && filter !== 'weak' ? filter.split(',') : [];
  const categories = [
    { key: 'all', label: `Все (${allCards.length})` },
    { key: 'pitch', label: `🎙️ 1. Питч (${allCards.filter((c) => c.cat === 'pitch').length})` },
    { key: 'fastapi', label: `⚡ 2. FastAPI (${allCards.filter((c) => c.cat === 'fastapi').length})` },
    { key: 'py', label: `🐍 3. Core (${allCards.filter((c) => c.cat === 'py').length})` },
    { key: 'db', label: `🗄️ 4. SQL (${allCards.filter((c) => c.cat === 'db').length})` },
    { key: 'general', label: `💬 5. Общие (${allCards.filter((c) => c.cat === 'general').length})` },
    { key: 'web', label: `🌐 Сети (${allCards.filter((c) => c.cat === 'web').length})` },
    { key: 'infra', label: `🚀 Инфра (${allCards.filter((c) => c.cat === 'infra').length})` },
    { key: 'test', label: `🧪 Тесты (${allCards.filter((c) => c.cat === 'test').length})` },
    { key: 'puzzles', label: `🧩 Загадки (${allCards.filter((c) => c.cat === 'puzzles').length})` },
    { key: 'weak', label: `⚠️ Риск (${weakCards.length})` },
  ];
  const catChipsHTML = categories
    .map((cat) => {
      const isWeak = cat.key === 'weak';
      const isAct = filter === cat.key || (activeCats.length > 0 && activeCats.includes(cat.key));
      const weakMod = isWeak
        ? weakCards.length > 0
          ? ' c-hr-filter-pill--weak c-hr-filter-pill--weak-has'
          : ' c-hr-filter-pill--weak'
        : '';
      return `<button type="button" class="btn btn-ghost c-hr-filter-pill${weakMod} ${isAct ? 'active' : ''}" data-hr-filter="${escapeHtmlStr(cat.key)}">${escapeHtmlStr(cat.label)}</button>`;
    })
    .join('');

  return buildInterviewCardsTopBarHTML({
    catChipsHTML,
    hidePath: !!mockInterviewState.hrHidePathKnown,
    hidePathAttr: 'data-hr-toggle-hide-path',
    shuffleAttr: 'data-hr-shuffle-cards',
    knownCount,
    totalCount: allCards.length,
    pct,
  });
}

/**
 * @param {string} topControlsBar
 * @param {import('../types.d.ts').HrScreeningStageObj | null} currentStage
 */
function renderHrTermsFinishedHTML(topControlsBar, currentStage) {
  const nextStage = currentStage ? HR_SCREENING_PATH.find((st) => st.stepNum === currentStage.stepNum + 1) : null;
  let primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="path">Вернуться на Путь скрининга ➔</button>`;
  if (currentStage?.taskIds && currentStage.taskIds.length > 0) {
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-path-open-task="${escapeHtmlStr(currentStage.taskIds[0])}">Перейти к задачам этапа в Zen IDE (${currentStage.taskIds.length}) ➔</button>`;
  } else if (currentStage && currentStage.practiceTab === 'pitch') {
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="pitch">Перейти к тренажёру питча (120с) ➔</button>`;
  } else if (currentStage && currentStage.practiceTab === 'offer') {
    const lbl = runtimeCache.privateProfileData?.ui?.termsOfferCtaLabel || 'Перейти к условиям оффера ➔';
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="offer">${escapeHtmlStr(lbl)}</button>`;
  } else if (nextStage) {
    primaryCta = `<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-filter="${escapeHtmlStr(getHrStageFilterKey(nextStage))}">Перейти к карточкам следующего этапа ➔</button>`;
  }
  return `
    <div class="hr-terms-wrapper">${topControlsBar}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty-lg">
        <div class="c-zen-spark c-zen-spark--sm">✨</div>
        <div class="c-zen-pill-tag">
          ${currentStage ? `Этап «${escapeHtmlStr(currentStage.shortTitle)}» закреплён` : 'Спринт завершён · Память в тонусе'}
        </div>
        <h2 class="u-zen-title-lg">${currentStage ? 'Карточки этапа успешно отработаны' : 'Карточки закреплены в долговременной памяти'}</h2>
        <p class="u-zen-sub-muted-tall">Ключевые формулировки проработаны.</p>
        <div class="hrt-actions-center">
          ${primaryCta}
          <button type="button" class="btn btn-ghost hrt-btn-outline" data-hr-restart-cards="true">Повторить карточки ещё раз ↺</button>
        </div>
      </div>
    </div>`;
}

/**
 * @param {import('../types.d.ts').TechInterviewCardObj[]} filteredCards
 * @param {number} curIdx
 * @param {Record<string, boolean>} knownMap
 */
function buildHrTermsBeadsHTML(filteredCards, curIdx, knownMap) {
  const totalInFilter = filteredCards.length;
  const SPRINT_SIZE = 15;
  let startIdx = 0;
  let endIdx = totalInFilter;
  if (totalInFilter > SPRINT_SIZE) {
    startIdx = Math.max(0, Math.min(totalInFilter - SPRINT_SIZE, curIdx - Math.floor(SPRINT_SIZE / 2)));
    endIdx = Math.min(totalInFilter, startIdx + SPRINT_SIZE);
  }
  const jewelsHTML = [];
  for (let i = startIdx; i < endIdx; i++) {
    const cItem = filteredCards[i];
    const cls = `dot-jewel ${knownMap[cItem.id] === true ? 'done bead-done rating-easy' : 'future bead-future'}${i === curIdx ? ' active bead-active-leading' : ''}`;
    const cleanTitleQ = String(cItem.q || '')
      .replace(/```(?:python)?/g, '')
      .replace(/`/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    jewelsHTML.push(
      `<span class="${cls}" data-hr-goto-card="${i}" role="button" tabindex="0" title="Карточка ${i + 1} из ${totalInFilter}: ${escapeHtmlStr(cleanTitleQ.slice(0, 45))}..."></span>`
    );
  }
  return `<div class="srs-deck-beads-bar srs-beads-pure-floating u-stage-dots-mb"><div class="srs-beads-necklace fc-beads-necklace u-stage-dots">${jewelsHTML.join('')}</div></div>`;
}

export function renderHrTermsTabHTML() {
  const filter = mockInterviewState.hrTermFilter || 'all';
  const allCards = HR_KEYWORD_CARDS;
  const knownMap = state.hrKnownTerms || {};
  const ratingsMap = state.hrTermRatings || {};
  const weakCards = allCards.filter((c) => knownMap[c.id] === false || (ratingsMap[c.id] && ratingsMap[c.id] <= 2));
  const filteredCards = getHrTermPoolCards(false);
  const knownCount = allCards.filter((c) => knownMap[c.id] === true).length;
  const pct = allCards.length > 0 ? Math.round((knownCount / allCards.length) * 100) : 0;
  const currentStage =
    HR_SCREENING_PATH.find((st) => getHrStageFilterKey(st) === filter || st.cardCat === filter) || null;
  const topControlsBar = buildHrTermsControlsBarHTML(allCards, weakCards, filter, knownCount, pct);

  if (filter === 'weak' && weakCards.length === 0) {
    return `<div class="hr-terms-wrapper">${topControlsBar}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">✨</div><h3 class="hrt-done-title">В «Зоне риска» пусто!</h3><p class="u-zen-sub-soft">Все разобранные карточки закреплены в памяти. Нажмите «Все», чтобы повторить колоду целиком.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-filter="all">Показать все карточки (${allCards.length})</button></div></div>`;
  }
  if (filteredCards.length === 0) {
    return `<div class="hr-terms-wrapper">${topControlsBar}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">🧭</div><h3 class="hrt-modal-title">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы прогнать устные формулировки даже по знакомым темам.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-toggle-hide-path="true">Показать все карточки</button></div></div>`;
  }
  if (mockInterviewState.hrTermFinished) return renderHrTermsFinishedHTML(topControlsBar, currentStage);

  let curIdx = mockInterviewState.hrTermIndex || 0;
  if (curIdx >= filteredCards.length) curIdx = 0;
  mockInterviewState.hrTermIndex = curIdx;
  const card = filteredCards[curIdx] || allCards[0];
  const isFlipped = !!mockInterviewState.hrTermFlipped;
  if (!mockInterviewState.hrShowTheses) mockInterviewState.hrShowTheses = {};
  const showThesesMap = mockInterviewState.hrShowTheses;
  const showTheses = !!showThesesMap[card.id];

  const cardStatusBadge = knownMap[card.id]
    ? `<span class="srs-card-status-badge c-card-badge c-card-badge--ok">✓ Закреплено</span>`
    : knownMap[card.id] === false
      ? `<span class="srs-card-status-badge c-card-badge c-card-badge--risk">⚠️ Зона риска</span>`
      : '';
  const pathKnownBadge = isCardKnownViaPath(card)
    ? `<span class="srs-card-status-badge srs-badge-path-known c-card-badge c-card-badge--known">🧭 Знакомо по Пути</span>`
    : '';

  const formattedQ = formatCardQuestionHTML(card.q);
  const thesesHTML = showTheses
    ? `<div class="hr-theses-card hrt-reveal-panel"><div class="hrt-kicker-gap">4 опорных тезиса для ответа:</div><div class="hrt-stack-xs">${(card.keywords || []).map((/** @type {string} */ kw) => `<div class="hr-theses-item hrt-bullet-row"><span class="hr-theses-bullet u-emerald u-fw-700">•</span><span>${formatRichInlineText(kw)}</span></div>`).join('')}</div></div>`
    : '';

  return `
    <div class="hr-terms-wrapper">${topControlsBar}${buildHrTermsBeadsHTML(filteredCards, curIdx, knownMap)}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-bold">
          <div class="fc-card demo-card ${isFlipped ? 'is-flipped fc-card--flipped' : ''} u-w100-700" id="hr-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-hr-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-status-badge hrt-pill-badge">${escapeHtmlStr(card.catLabel)}</span>
                  ${cardStatusBadge}${pathKnownBadge}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <div class="fc-actions-dock">
                    <button type="button" class="fc-top-rescue-btn hr-top-theses-btn ${showTheses ? 'is-active' : ''}" data-toggle-theses="${escapeHtmlStr(card.id)}" title="💡 4 тезиса (H)" aria-pressed="${showTheses ? 'true' : 'false'}">
                      <span class="rescue-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">4 тезиса</span>
                    </button>
                  </div>
                  <span class="fc-card-counter-badge">${curIdx + 1} / ${filteredCards.length}</span>
                </div>
              </div>
              <div class="fc-card-body fc-q u-card-prompt-top">${formattedQ}</div>
              ${thesesHTML}
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-otvet-chip c-otvet-chip">✓ Ответ</span>
                  ${cardStatusBadge}${pathKnownBadge}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <span class="fc-card-counter-badge">${curIdx + 1} / ${filteredCards.length}</span>
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn fc-back-link-btn" data-hr-flip="true">← К вопросу <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body u-card-pad-y">
                <div class="fc-q-sub c-fc-q-sub">${formattedQ}</div>
                <div class="fc-divider c-fc-divider"></div>
                <div class="fc-a-mastery u-prompt-body">${formatRichInlineText(card.ideal)}</div>
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="btn-show-answer" data-hr-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="srs-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-hr-rate="1" data-card-id="${escapeHtmlStr(card.id)}"><span class="srs-btn-title">Плохо</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-hr-rate="3" data-card-id="${escapeHtmlStr(card.id)}"><span class="srs-btn-title">Хорошо</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
        <div class="hrt-foot-split">
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-prev="true" ${curIdx === 0 ? 'disabled' : ''}>← Предыдущая</button>
          <div class="hide-on-mobile u-fs-76 u-muted">Горячие клавиши: <b>Пробел</b> – оборот · <b>1–2</b> – оценка · <b>H</b> – тезисы</div>
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-next="true" ${curIdx === filteredCards.length - 1 ? 'disabled' : ''}>Следующая →</button>
        </div>
      </div>
    </div>`;
}

export function renderHrOfferTabHTML() {
  const ui = runtimeCache.privateProfileData?.ui || {};
  const lvl = mockInterviewState.hrOfferLvl || ui.defaultOfferLvl || 'junior';
  const salary = getHrOfferSalary();
  const lvlLabels = ui.offerLevelLabels && typeof ui.offerLevelLabels === 'object' ? ui.offerLevelLabels : {};

  const phraseText = getHrOfferSalaryPhrase(salary);
  const offerTitle = ui.offerSectionTitle || 'Формат оформления и условия оффера';
  const offerDesc =
    ui.offerSectionDesc ||
    'На старте важно уточнить формат договора (штат по ТК РФ или B2B-контракт) и соотнести суммы «на руки» (net) и «до налогов» (gross).';
  const offerSafeAnswer =
    ui.offerSafeAnswer ||
    '«Подходит как оформление в штат, так и B2B-формат. Подскажите, какой вариант принят в вашей команде?»';

  const uncomfortableHTML = HR_UNCOMFORTABLE_QUESTIONS.map(
    (uq) => `
    <div class="mock-glass-box u-mb-10">
      <h4 class="hrt-amber-sub">${escapeHtmlStr(uq.q)}</h4>
      <div class="hrt-rose-note"><b>Ловушка:</b> ${escapeHtmlStr(uq.trap)}</div>
      <div class="hrt-emerald-note"><b>Формула:</b> ${escapeHtmlStr(uq.formula)}</div>
      <div class="mock-glass-box mock-glass-box--emerald u-input-box">
        ${escapeHtmlStr(uq.answer)}
      </div>
    </div>
  `
  ).join('');

  const companyQuestionsHTML = HR_QUESTIONS_TO_COMPANY.map(
    (qc) => `
    <div class="mock-glass-box hrt-item-card">
      <div class="hrt-mono-kicker-sm">${escapeHtmlStr(qc.title)}</div>
      <div class="hrt-item-heading">${escapeHtmlStr(qc.q)}</div>
      <div class="hrt-muted-copy"><i>Зачем задавать:</i> ${escapeHtmlStr(qc.why)}</div>
    </div>
  `
  ).join('');

  return `
    <div class="mock-flat-split hrt-grid-wide">
      <div class="mock-split-pane-sep hrt-stack-lg">
        <div class="mock-glass-box mock-glass-box--amber">
          <div class="u-row u-gap-8 u-mb-8">
            <span class="hrt-emoji-md">📑</span>
            <h3 class="hrt-amber-heading">${escapeHtmlStr(offerTitle)}</h3>
          </div>
          <div class="hrt-soft-desc">
            ${escapeHtmlStr(offerDesc)}
          </div>
          <div class="mock-glass-box mock-glass-box--emerald u-input-box">
            <b class="u-emerald">Спокойный ответ на скрининге:</b><br>
            <i>${escapeHtmlStr(offerSafeAnswer)}</i>
          </div>
        </div>

        <div>
          <h3 class="hrt-section-title">💰 Конструктор вилки</h3>
          <div class="hrt-chips-gap">
            <button type="button" class="mock-subtab-btn ${lvl === 'junior' ? 'active' : ''}" data-hr-lvl="junior">${escapeHtmlStr(lvlLabels.junior || 'Junior')}</button>
            <button type="button" class="mock-subtab-btn ${lvl === 'junior_plus' ? 'active' : ''}" data-hr-lvl="junior_plus">${escapeHtmlStr(lvlLabels.junior_plus || 'Junior+')}</button>
            <button type="button" class="mock-subtab-btn ${lvl === 'middle' ? 'active' : ''}" data-hr-lvl="middle">${escapeHtmlStr(lvlLabels.middle || 'Middle-')}</button>
          </div>

          <div class="u-mb-12">
            <label class="hrt-label-sm">Сумма «на руки» (руб.):</label>
            <input type="number" id="hr-salary-input" value="${salary}" step="5000" min="35000" max="300000"
              class="hrt-input-bold">
          </div>

          <div id="hr-tax-breakdown-box" class="mock-glass-box u-mb-12">
            ${buildHrOfferTaxBreakdownHTML(salary)}
          </div>

          <div class="mock-glass-box mock-glass-box--emerald u-mb-10">
            <div class="hrt-mono-kicker-lg">Готовая фраза для HR:</div>
            <div id="hr-salary-phrase-text" class="hrt-prose-md">${escapeHtmlStr(phraseText)}</div>
          </div>

          <button type="button" class="btn btn-primary dominant-btn hrt-btn-full" data-copy-salary-phrase>📋 Скопировать фразу</button>
        </div>

        <div class="mock-flat-section">
          <h3 class="hrt-card-title-md">🙋 Топ-5 вопросов к компании</h3>
          ${companyQuestionsHTML}
        </div>
      </div>

      <div class="mock-split-main">
        <h3 class="hrt-card-title-sm">🛡️ 4 неудобных вопроса HR</h3>
        <div class="hrt-note-gap">Разбор ловушек и дипломатичные формулировки</div>
        ${uncomfortableHTML}
      </div>
    </div>
  `;
}
