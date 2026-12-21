import { ADVANCED_QUESTIONS, CORE_QUESTIONS } from '../../data/curriculum_core.js';
import { ICONS } from '../core/constants.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { diagState, set_diagState, state } from '../core/store.js';
import { applyDiagnosticCalibration, diagCategories } from '../domain/diagnostic.js';
import { isMastered } from '../domain/echelons.js';
import { PY_SKILLS_BY_ID } from '../domain/tracks.js';
import { formatQuizQuestionPromptHTML, formatRichInlineText } from '../ui/code_format.js';
import { diagOfferHTML } from './router.js';

export function _v0_viewDiagnostic() {
  if (!diagState) return diagIntroHTML();
  if (diagState.stage === 'core') return diagQuestionHTML(CORE_QUESTIONS, 'Диагностика');
  if (diagState.stage === 'offer') return diagOfferHTML();
  if (diagState.stage === 'advanced') return diagQuestionHTML(ADVANCED_QUESTIONS, 'Диагностика · продвинутый блок');
  return diagResultsHTML();
}

export function _v0_diagIntroHTML() {
  return `
    <div class="container">
      <a href="#/map" class="back-link">${ICONS.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика</div>
      <h1 class="u-mb-12">Прежде чем начать</h1>
      <p>${CORE_QUESTIONS.length} вопросов по основам — Python, git, SQL и HTTP, где-то 15–20 минут. Сразу видно правильный ответ и короткое объяснение. В конце можно по желанию пройти ещё ${ADVANCED_QUESTIONS.length} вопросов посложнее — про ООП и алгоритмы, для тех, кто уже что-то знает.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-start>Начать</button>
        <a href="#/map" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div>
    </div>`;
}

export function _v0_diagQuestionHTML(list, answers, badge) {
  const total = list.length;
  const idx = diagState.idx;
  const q = list[idx];
  const sel = answers[idx];
  const revealed = diagState.revealed;
  const pct = Math.round((idx / total) * 100);
  const optsHTML = q.options
    .map(function (opt, i) {
      let cls = 'quiz-opt';
      if (revealed) {
        if (i === q.correct) cls += ' quiz-opt--correct';
        else if (i === sel) cls += ' quiz-opt--wrong';
      }
      return `<button class="${cls}" data-diag-answer="${i}" ${revealed ? 'disabled' : ''}>${opt}</button>`;
    })
    .join('');
  const isLast = idx + 1 >= total;
  const nextLabel = isLast ? (diagState.stage === 'core' ? 'Дальше' : 'Смотреть результат') : 'Следующий вопрос';
  const feedback = revealed
    ? `
    <div class="notice" style="margin-top:14px;white-space:pre-line;">${sel === q.correct ? 'Верно. ' : 'Не совсем. '}${q.explain}</div>
    <button class="btn btn-primary u-mt-14" data-diag-next>${nextLabel}</button>`
    : '';
  return `
    <div class="container">
      <a href="#/map" class="back-link">${ICONS.chevronLeft} К карте навыков</a>
      <div class="topic-badge">${badge} · вопрос ${idx + 1} из ${total}</div>
      <div class="quiz-progress"><div class="quiz-progress__bar" style="width:${pct}%;"></div></div>
      <h2 style="margin-bottom:16px;white-space:pre-line;">${q.text}</h2>
      <div class="u-stack u-gap-9">${optsHTML}</div>
      ${feedback}
    </div>`;
}

export function _v0_diagResultsHTML() {
  const cats = diagCategories();
  const totalScore = cats.reduce(function (a, c) {
    return a + c.score;
  }, 0);
  const totalQ = cats.reduce(function (a, c) {
    return a + c.total;
  }, 0);
  const catsHTML = cats
    .map(function (c) {
      let action;
      if (c.perfect && isMastered(c.id))
        action = `<p class="meta u-moss-deep">${ICONS.check} отмечено как известная</p>`;
      else if (c.perfect)
        action = `<button class="btn btn-clay u-mt-6" data-diag-mark="${c.id}">Отметить как известную</button>`;
      else if (c.optional) action = `<p class="meta">Не страшно — эта тема ещё впереди по программе.</p>`;
      else action = `<p class="meta">Стоит пройти по плану.</p>`;
      return `<div class="panel u-mb-0"><h3>${c.title}</h3><p class="meta">${c.score} из ${c.total} верно</p>${action}</div>`;
    })
    .join('');
  return `
    <div class="container">
      <a href="#/map" class="back-link">${ICONS.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · результат</div>
      <h1 class="u-mb-6">Готово: ${totalScore} из ${totalQ}</h1>
      <p class="meta u-mb-18">Это не экзамен, а ориентир — вот что можно сделать с каждой веткой.</p>
      <div class="node-grid">${catsHTML}</div>
      <div class="u-flex u-gap-10 u-mt-22 u-wrap">
        <a href="#/map" class="btn btn-primary">К карте навыков ${ICONS.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button>
      </div>
    </div>`;
}

export function diagIntroHTML() {
  ensureExtendedState();
  return `
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div>
      </div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1>
      <p>${CORE_QUESTIONS.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p>
      <ul style="margin:8px 0 16px 20px;line-height:1.55;">
        <li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li>
        <li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li>
        <li>В конце по желанию можно открыть продвинутый блок (${ADVANCED_QUESTIONS.length} вопросов по ООП и алгоритмам).</li>
      </ul>
      <div class="panel" style="margin-bottom:18px;padding:14px 16px;">
        <div style="font-weight:700;margin-bottom:6px;">4 волны готовности к рынку:</div>
        <p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p>
      </div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-start>Начать калибровку (${CORE_QUESTIONS.length} вопросов)</button>
        <a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div>
    </div>`;
}

export const _origViewDiagnostic = _v0_viewDiagnostic;

export function viewDiagnostic() {
  ensureExtendedState();
  if (!diagState && state.diagDraft && typeof state.diagDraft === 'object' && state.diagDraft.stage) {
    set_diagState({
      stage: state.diagDraft.stage,
      idx: typeof state.diagDraft.idx === 'number' ? state.diagDraft.idx : 0,
      coreAnswers: Array.isArray(state.diagDraft.coreAnswers) ? state.diagDraft.coreAnswers.slice() : [],
      advAnswers: Array.isArray(state.diagDraft.advAnswers) ? state.diagDraft.advAnswers.slice() : [],
      revealed: !!state.diagDraft.revealed,
    });
  }
  return _origViewDiagnostic();
}

export function diagQuestionHTML(pool, label) {
  const q = pool[diagState.idx];
  const pct = Math.round(((diagState.idx + 1) / pool.length) * 100);
  const ansArr = diagState.stage === 'advanced' ? diagState.advAnswers : diagState.coreAnswers;
  const chosen = ansArr && typeof ansArr[diagState.idx] === 'number' ? ansArr[diagState.idx] : undefined;
  const hasSelection = chosen !== undefined && chosen !== null;
  const isRevealed = !!diagState.revealed;
  const isCorrect = chosen === q.correct;
  const optsHTML = q.options
    .map(function (opt, i) {
      let cls = 'quiz-opt';
      if (isRevealed) {
        if (i === q.correct) cls += ' quiz-opt--correct';
        else if (i === chosen) cls += ' quiz-opt--wrong';
      } else if (i === chosen) {
        cls += ' quiz-opt--selected';
      }
      return `<button class="${cls}" data-diag-answer="${i}" ${isRevealed ? 'disabled' : ''}><b>${String.fromCharCode(65 + i)}.</b> ${formatRichInlineText(opt)}</button>`;
    })
    .join('');
  const idkSelected = chosen === -1;
  const idkBtnHTML = `<button class="quiz-opt ${isRevealed && idkSelected ? 'quiz-opt--wrong' : idkSelected ? 'quiz-opt--selected' : ''}" style="margin-top:4px;border-style:dashed;opacity:.92;" data-diag-answer="-1" ${isRevealed ? 'disabled' : ''}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`;
  const prevBtnHTML =
    diagState.idx > 0 ? `<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>` : `<span></span>`;
  const actionRowHTML = hasSelection
    ? `<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${prevBtnHTML}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;">
          ${!isRevealed ? `<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>` : ''}
          <button class="btn btn-primary" data-diag-next>${diagState.idx + 1 < pool.length ? 'Следующий вопрос' : 'Завершить блок'} ${ICONS.arrowRight}</button>
        </div>
      </div>`
    : `<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${prevBtnHTML}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`;
  const bottomSheetHTML = isRevealed
    ? `
    <div class="academy-bottom-sheet ${isCorrect ? 'academy-bottom-sheet--correct' : 'academy-bottom-sheet--wrong'}">
      <div class="bs-title-row">
        <span>${isCorrect ? '✓ Правильно! (Ответ уровня Senior)' : chosen === -1 ? '🤷 Честный выбор — тема добавлена в маршрут' : '✕ Не совсем.'}</span>
        <span class="bs-badge">${isCorrect ? '✓ Верно' : 'Диагностика'}</span>
      </div>
      <div class="bs-explain-text">${formatRichInlineText(q.explain)}</div>
      <div style="display:flex;gap:10px;align-items:center;width:100%;">
        ${diagState.idx > 0 ? `<button class="btn btn-ghost" style="padding:12px 16px;color:var(--ink-soft);" data-diag-prev>← Назад</button>` : ''}
        <button class="${isCorrect ? 'btn-action-emerald' : 'btn-action-ruby'} btn-sprint-cta u-flex-1" data-diag-next>
          ${diagState.idx + 1 < pool.length ? 'Следующий вопрос ➔' : 'Завершить блок ➔'}
        </button>
      </div>
    </div>`
    : '';
  return `
    <div class="container ${isRevealed ? 'u-pb-200' : 'u-pb-32'}">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>
        <div class="topic-badge">${label} · вопрос ${diagState.idx + 1} из ${pool.length}</div>
      </div>
      <div class="progress-bar"><div class="progress-bar__fill" style="width:${pct}%"></div></div>
      <div class="panel">
        <div class="quiz-question-prompt">${formatQuizQuestionPromptHTML(q.text)}</div>
        <div>${optsHTML}${idkBtnHTML}</div>
        ${!isRevealed ? actionRowHTML : ''}
      </div>
      ${bottomSheetHTML}
    </div>`;
}

export function diagResultsHTML() {
  const cal = applyDiagnosticCalibration();
  const cats = diagCategories();
  const totalScore = cats.reduce(function (a, c) {
    return a + c.score;
  }, 0);
  const totalQ = cats.reduce(function (a, c) {
    return a + c.total;
  }, 0);
  const catsHTML = cats
    .map(function (c) {
      const pctCat = c.total > 0 ? Math.round((c.score / c.total) * 100) : 0;
      let action;
      if (c.perfect && isMastered(c.id))
        action = `<p class="meta u-moss-deep">${ICONS.check} Подтверждено (100% без ошибок)</p>`;
      else if (c.perfect)
        action = `<p class="meta u-moss-deep">✓ Отличный результат (${c.score}/${c.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`;
      else if (c.score === 0)
        action = `<p class="meta" style="color:var(--Danger);">🚨 Тема не пройдена (${c.score}/${c.total}) — добавлена в приоритет №1 с самого начала.</p>`;
      else if (c.optional)
        action = `<p class="meta">Частичное знакомство (${pctCat}%) — тема включена в программу с разбором пробелов.</p>`;
      else
        action = `<p class="meta">Есть пробелы (${c.score}/${c.total}) — добавлено в персональный маршрут Эшелона 1.</p>`;
      return `<div class="panel u-mb-0"><h3>${c.title}</h3><p class="meta">${c.score} из ${c.total} верно (${pctCat}%)</p>${action}</div>`;
    })
    .join('');
  const gapButtons = (cal.gaps || [])
    .slice(0, 8)
    .map((sid) => {
      const sk = PY_SKILLS_BY_ID[sid];
      if (!sk) return '';
      return `<button class="btn btn-clay" style="padding:6px 11px;font-size:.8rem;" data-py-open-skill="${sid}">🚨 ${sid.replace('s-', '')} · ${sk.title}</button>`;
    })
    .join('');
  const calibratedNotice = `
    <div class="panel" style="margin-top:18px;border-left:4px solid var(--moss);">
      <div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div>
      <h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${cal.passedSkills.length} · Пробелов в Очереди №1: ${cal.gaps.length}</h3>
      <p class="meta u-mb-10">${cal.gaps.length > 0 ? 'Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:' : 'Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты.'}</p>
      ${gapButtons ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${gapButtons}</div>` : ''}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button>
    </div>`;
  return `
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
