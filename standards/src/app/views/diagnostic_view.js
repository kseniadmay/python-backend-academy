import { ADVANCED_QUESTIONS, CORE_QUESTIONS } from '../../data/chunks_bridge.js';
import { ICONS } from '../core/constants.js';
import { html, safeAttr, trustedCodeHtml } from '../core/html.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { sessionViewState, state } from '../core/store.js';
import { applyDiagnosticCalibration, diagCategories } from '../domain/diagnostic.js';
import { isMastered } from '../domain/echelons.js';
import { PY_SKILLS_BY_ID } from '../domain/tracks.js';
import { formatQuizQuestionPromptHTML, formatRichInlineText } from '../ui/code_format.js';
import { uiProgressFill } from '../ui/primitives.js';

function diagOfferHTML() {
  return html`
    <div class="container">
      <a href="#/map" class="back-link">${ICONS.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div>
      <h1 class="u-mb-12">Основная часть готова</h1>
      <p>Можно сразу увидеть результат. А можно пройти ещё ${ADVANCED_QUESTIONS.length} вопросов посложнее – про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button>
        <button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button>
      </div>
    </div>`;
}

function diagIntroHTML() {
  ensureExtendedState();
  return html`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div>
      </div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1>
      <p>${CORE_QUESTIONS.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> – Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p>
      <ul class="diag-bullet-list">
        <li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> – ты не тратишь время на очевидное;</li>
        <li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li>
        <li>В конце по желанию можно открыть продвинутый блок (${ADVANCED_QUESTIONS.length} вопросов по ООП и алгоритмам).</li>
      </ul>
      <div class="panel diag-summary-card">
        <div class="diag-box-title">4 волны готовности к рынку:</div>
        <p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p>
      </div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-start>Начать калибровку (${CORE_QUESTIONS.length} вопросов)</button>
        <a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div>
    </div>`;
}

export function viewDiagnostic() {
  ensureExtendedState();
  if (!sessionViewState.diag && state.diagDraft && typeof state.diagDraft === 'object' && state.diagDraft.stage) {
    sessionViewState.diag = {
      stage: state.diagDraft.stage,
      idx: typeof state.diagDraft.idx === 'number' ? state.diagDraft.idx : 0,
      coreAnswers: Array.isArray(state.diagDraft.coreAnswers) ? state.diagDraft.coreAnswers.slice() : [],
      advAnswers: Array.isArray(state.diagDraft.advAnswers) ? state.diagDraft.advAnswers.slice() : [],
      revealed: !!state.diagDraft.revealed,
    };
  }
  if (!sessionViewState.diag) return diagIntroHTML();
  if (sessionViewState.diag.stage === 'core') return diagQuestionHTML(CORE_QUESTIONS, 'Диагностика');
  if (sessionViewState.diag.stage === 'offer') return diagOfferHTML();
  if (sessionViewState.diag.stage === 'advanced')
    return diagQuestionHTML(ADVANCED_QUESTIONS, 'Диагностика · продвинутый блок');
  return diagResultsHTML();
}

/**
 * @param {import('../types.d.ts').DiagnosticQuestionObj[]} pool
 * @param {string} label
 */
function diagQuestionHTML(pool, label) {
  if (!sessionViewState.diag) return diagIntroHTML();
  const ds = sessionViewState.diag;
  const q = pool[ds.idx];
  const pct = Math.round(((ds.idx + 1) / pool.length) * 100);
  const ansArr = ds.stage === 'advanced' ? ds.advAnswers : ds.coreAnswers;
  const chosen = ansArr && typeof ansArr[ds.idx] === 'number' ? ansArr[ds.idx] : undefined;
  const hasSelection = chosen !== undefined && chosen !== null;
  const isRevealed = !!ds.revealed;
  const isCorrect = chosen === q.correct;
  const optsHTML = q.options.map(function (/** @type {string} */ opt, /** @type {number} */ i) {
    let cls = 'quiz-opt';
    if (isRevealed) {
      if (i === q.correct) cls += ' quiz-opt--correct';
      else if (i === chosen) cls += ' quiz-opt--wrong';
    } else if (i === chosen) {
      cls += ' quiz-opt--selected';
    }
    return html`<button class="${cls}" data-diag-answer="${i}"${safeAttr('disabled', isRevealed)}><b>${String.fromCharCode(65 + i)}.</b> ${trustedCodeHtml(formatRichInlineText(opt))}</button>`;
  });
  const idkSelected = chosen === -1;
  const idkBtnHTML = html`<button class="quiz-opt ${isRevealed && idkSelected ? 'quiz-opt--wrong' : idkSelected ? 'quiz-opt--selected' : ''} diag-dashed-box" data-diag-answer="-1"${safeAttr('disabled', isRevealed)}><b>🤷</b> Не знаю – разобрать эту тему с нуля (без угадывания)</button>`;
  const prevBtnHTML =
    ds.idx > 0 ? html`<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>` : html`<span></span>`;
  const actionRowHTML = hasSelection
    ? html`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${prevBtnHTML}
        <div class="diag-item-actions">
          ${!isRevealed ? html`<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>` : ''}
          <button class="btn btn-primary" data-diag-next>${ds.idx + 1 < pool.length ? 'Следующий вопрос' : 'Завершить блок'} ${ICONS.arrowRight}</button>
        </div>
      </div>`
    : html`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${prevBtnHTML}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`;
  const bottomSheetHTML = isRevealed
    ? html`
    <div class="academy-bottom-sheet ${isCorrect ? 'academy-bottom-sheet--correct' : 'academy-bottom-sheet--wrong'}">
      <div class="bs-title-row">
        <span>${isCorrect ? '✓ Правильно! (Ответ уровня Senior)' : chosen === -1 ? '🤷 Честный выбор – тема добавлена в маршрут' : '✕ Не совсем.'}</span>
        <span class="bs-badge">${isCorrect ? '✓ Верно' : 'Диагностика'}</span>
      </div>
      <div class="bs-explain-text">${trustedCodeHtml(formatRichInlineText(q.explain))}</div>
      <div class="diag-item-row">
        ${ds.idx > 0 ? html`<button class="btn btn-ghost diag-muted-pad" data-diag-prev>← Назад</button>` : ''}
        <button class="${isCorrect ? 'btn-action-emerald' : 'btn-action-ruby'} btn-sprint-cta u-flex-1" data-diag-next>
          ${ds.idx + 1 < pool.length ? 'Следующий вопрос ➔' : 'Завершить блок ➔'}
        </button>
      </div>
    </div>`
    : '';
  return html`
    <div class="container ${isRevealed ? 'u-pb-200' : 'u-pb-32'}">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>
        <div class="topic-badge">${label} · вопрос ${ds.idx + 1} из ${pool.length}</div>
      </div>
      <div class="progress-bar">${uiProgressFill('progress-bar__fill', pct)}</div>
      <div class="panel">
        <div class="quiz-question-prompt">${trustedCodeHtml(formatQuizQuestionPromptHTML(String(q.text || q.q || '')))}</div>
        <div>${optsHTML}${idkBtnHTML}</div>
        ${!isRevealed ? actionRowHTML : ''}
      </div>
      ${bottomSheetHTML}
    </div>`;
}

function diagResultsHTML() {
  const cal = applyDiagnosticCalibration();
  const cats = diagCategories();
  const totalScore = cats.reduce(function (a, c) {
    return a + c.score;
  }, 0);
  const totalQ = cats.reduce(function (a, c) {
    return a + c.total;
  }, 0);
  const catsHTML = cats.map(function (c) {
    const pctCat = c.total > 0 ? Math.round((c.score / c.total) * 100) : 0;
    let action;
    if (c.perfect && isMastered(c.id))
      action = html`<p class="meta u-moss-deep">${ICONS.check} Подтверждено (100% без ошибок)</p>`;
    else if (c.perfect)
      action = html`<p class="meta u-moss-deep">✓ Отличный результат (${c.score}/${c.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`;
    else if (c.score === 0)
      action = html`<p class="meta diag-danger-text">🚨 Тема не пройдена (${c.score}/${c.total}) – добавлена в приоритет №1 с самого начала.</p>`;
    else if (c.optional)
      action = html`<p class="meta">Частичное знакомство (${pctCat}%) – тема включена в программу с разбором пробелов.</p>`;
    else
      action = html`<p class="meta">Есть пробелы (${c.score}/${c.total}) – добавлено в персональный маршрут Эшелона 1.</p>`;
    return html`<div class="panel u-mb-0"><h3>${c.title}</h3><p class="meta">${c.score} из ${c.total} верно (${pctCat}%)</p>${action}</div>`;
  });
  const gapButtons = (cal.gaps || [])
    .slice(0, 8)
    .map((sid) => {
      const sk = PY_SKILLS_BY_ID[sid];
      if (!sk) return '';
      return html`<button class="btn btn-clay diag-mini-btn" data-py-open-skill="${sid}">🚨 ${sid.replace('s-', '')} · ${sk.title}</button>`;
    })
    .filter(Boolean);
  const calibratedNotice = html`
    <div class="panel diag-result-box">
      <div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div>
      <h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${cal.passedSkills.length} · Пробелов в Очереди №1: ${cal.gaps.length}</h3>
      <p class="meta u-mb-10">${cal.gaps.length > 0 ? 'Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:' : 'Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты.'}</p>
      ${gapButtons.length > 0 ? html`<div class="diag-chips-row">${gapButtons}</div>` : ''}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button>
    </div>`;
  return html`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div>
      </div>
      <h1 class="u-mb-6">Результат: ${totalScore} из ${totalQ} верно</h1>
      <p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p>
      <div class="node-grid">${catsHTML}</div>
      ${calibratedNotice}
      <div class="u-flex u-gap-10 u-mt-22 u-wrap">
        <a href="#/" class="btn btn-primary">К результатам ${ICONS.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button>
      </div>
    </div>`;
}
