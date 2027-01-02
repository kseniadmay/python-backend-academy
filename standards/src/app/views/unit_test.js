import { PY_MASTERY } from '../../data/tracks_bridge.js';
import { ICONS } from '../core/constants.js';
import { html, safeAttr, trustedCodeHtml } from '../core/html.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { sessionViewState, state } from '../core/store.js';
import {
  ALL_UNIT_TESTS_COMBINED,
  ALL_UNITS_COMBINED,
  getSkillCompletionBreakdown,
  getTrackForUnit,
  getUnitCompletionSummary,
} from '../domain/tracks.js';
import { cleanUnitTitle } from '../domain/tracks_utils.js';
import { formatQuizQuestionPromptHTML, formatRichInlineText } from '../ui/code_format.js';
import { uiProgressFill } from '../ui/primitives.js';

/**
 * @param {import('../types.d.ts').TrackConfig} tr
 * @param {string} unitId
 * @param {boolean} isCourse
 * @param {string} title
 * @param {import('../types.d.ts').UnitTestQuestionObj[]} questions
 */
function renderUnitTestFinishedHTML(tr, unitId, isCourse, title, questions) {
  const answers = sessionViewState.unitTest ? sessionViewState.unitTest.answers : [];
  const score = questions.filter((q, i) => answers[i] === q.correct).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const passed = questions.length > 0 && pct >= 75;
  const wrongCount = questions.length - score;
  const isDelta = Boolean(sessionViewState.unitTest?.isDeltaRetest);
  const finishedUnitObj = !isCourse ? ALL_UNITS_COMBINED.find((x) => x.id === unitId) : null;
  const finishedUnitSum = finishedUnitObj ? getUnitCompletionSummary(finishedUnitObj) : null;
  const remParts = [];
  if (finishedUnitSum && !finishedUnitSum.allMaterialsDone) {
    if (finishedUnitSum.remainingNotes > 0) remParts.push(`конспектов: ${finishedUnitSum.remainingNotes}`);
    if (finishedUnitSum.remainingDecks > 0) remParts.push(`колод карточек: ${finishedUnitSum.remainingDecks}`);
    if (finishedUnitSum.remainingTasks > 0) remParts.push(`задач: ${finishedUnitSum.remainingTasks}`);
  }
  const nextUnfinishedSkill = finishedUnitObj?.skills
    ? finishedUnitObj.skills.find((s) => !getSkillCompletionBreakdown(s.id).allMaterialsDone)
    : null;
  /** @type {import('../core/html.js').TrustedHtml | string} */
  let passedStatusMsg = 'Для зачёта нужно набрать не менее 75%. Пройдите дельта-ретест только по ошибочным вопросам.';
  if (passed) {
    if (isCourse) {
      passedStatusMsg =
        'Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.';
    } else if (finishedUnitSum?.fullyCompleted) {
      passedStatusMsg = 'Все конспекты, карточки, задачи и рубежный зачёт пройдены – тема освоена на 100%!';
    } else {
      const curPctTxt = finishedUnitSum ? `${finishedUnitSum.unitPct}%` : '20%';
      const remTxt = remParts.length ? ` Осталось закрыть: ${remParts.join(', ')}.` : '';
      passedStatusMsg = html`Рубежный зачёт засчитан (+20%), текущий прогресс темы – <b>${curPctTxt}</b>.${remTxt} 100% появится после прохождения всех материалов темы.`;
    }
  }
  return html`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${ICONS.chevronLeft} На Путь</a>
        <div class="topic-badge">${title}${isDelta ? ' · дельта-ретест' : ''}</div>
      </div>
      <div class="microstep-card">
        <h1>${passed ? (finishedUnitSum?.fullyCompleted ? '👑 Тема освоена на 100%!' : '✓ Рубежный зачёт сдан!') : 'Почти получилось – попробуй ещё раз'}</h1>
        <p class="ut-finish-score">Результат: <b>${score} из ${questions.length}</b> (${pct}%). ${passedStatusMsg}</p>
        <div class="ut-finish-actions">
          ${!passed && wrongCount > 0 ? html`<button type="button" class="btn btn-primary" data-ut-delta-retry="${unitId}">Закрыть пробелы (${wrongCount} вопр.)</button>` : passed && nextUnfinishedSkill ? html`<a href="#${tr.routePrefix}/skill/${nextUnfinishedSkill.id}" class="btn btn-primary">Допройти материалы темы</a>` : html`<a href="#${tr.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${unitId}">Пройти ещё раз</button>
        </div>
      </div>
    </div>`;
}

/** @param {number} qn */
function buildUnitTestStartModalHTML(qn) {
  const qWord =
    qn % 10 === 1 && qn % 100 !== 11
      ? 'вопрос'
      : [2, 3, 4].includes(qn % 10) && ![12, 13, 14].includes(qn % 100)
        ? 'вопроса'
        : 'вопросов';
  return html`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?">
      <div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div>
        <h2 class="ut-start-title">Готовы начать тест?</h2>
        <p class="ut-start-sub">${qn} ${qWord} · порог 75%</p>
        <button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button>
        <a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${state.utShowExplanations ? 'true' : 'false'}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${state.utShowExplanations ? 'ut-switch--on' : ''}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button>
        <button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button>
        <p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p>
      </div>
    </div>`;
}

/**
 * @param {string} unitId
 * @param {string} [trackKey]
 */
export function viewPythonUnitTest(unitId, trackKey) {
  const tr = getTrackForUnit(unitId, trackKey);
  const isCourse = unitId === 'course';
  /** @type {import('../types.d.ts').UnitTestQuestionObj[]} */
  let questions = [];
  let title = '';
  if (isCourse) {
    title = `🏆 Итоговый зачёт курса (Course Challenge · ${tr.courseUnitRange})`;
    Object.values(tr.data.unitTests).forEach((ut) => {
      questions = questions.concat(ut.questions.slice(0, 2));
    });
  } else {
    const ut = ALL_UNIT_TESTS_COMBINED[unitId] || tr.data.unitTests[unitId] || PY_MASTERY.unitTests['1.1'];
    title = `Рубежный зачёт: ${cleanUnitTitle(unitId, ut.title)}`;
    questions = ut.questions;
  }
  const stateKey = tr.key + ':' + unitId;
  if (!sessionViewState.unitTest || sessionViewState.unitTest.stateKey !== stateKey) {
    ensureExtendedState();
    const savedUt = state.unitTestDrafts?.[stateKey];
    if (savedUt && typeof savedUt === 'object') {
      sessionViewState.unitTest = {
        stateKey,
        unitId,
        trackKey: tr.key,
        idx: Math.min(Math.max(0, Number(savedUt.idx) || 0), Math.max(0, questions.length - 1)),
        answers: Array.isArray(savedUt.answers) ? savedUt.answers.slice() : [],
        revealed: !!savedUt.revealed,
        finished: !!savedUt.finished,
      };
    } else {
      sessionViewState.unitTest = {
        stateKey,
        unitId,
        trackKey: tr.key,
        idx: 0,
        answers: [],
        revealed: false,
        finished: false,
      };
    }
  }
  const ut = sessionViewState.unitTest;
  if (!ut) return html``;
  const activeQuestions =
    ut.isDeltaRetest && Array.isArray(ut.retryIndices) && ut.retryIndices.length > 0
      ? ut.retryIndices.map((idx) => questions[idx]).filter(Boolean)
      : questions;
  const answeredCount = (ut.answers || []).filter((a) => a !== undefined && a !== null).length;
  const isRetake = !isCourse && (state.passedUnitTests || []).includes(unitId);
  const showStartModal = !ut.finished && !ut.started && answeredCount === 0 && !isRetake && !state.utSkipStartModal;
  if (ut.finished) {
    return renderUnitTestFinishedHTML(tr, unitId, isCourse, title, activeQuestions);
  }
  const q = activeQuestions[ut.idx];
  if (!activeQuestions.length || !q) {
    return html`
      <div class="container">
        <div class="diag-header-row">
          <a href="#/path" class="back-link">${ICONS.chevronLeft} На Путь</a>
          <div class="topic-badge">${title}</div>
        </div>
        <div class="microstep-card">
          <h1>Вопросы для этого зачёта пока не загружены</h1>
          <div class="ut-finish-actions"><a href="#/path" class="btn btn-primary">Вернуться к маршруту</a></div>
        </div>
      </div>`;
  }
  const answeredSel = ut.answers[ut.idx];
  const pendingSel = typeof ut.pending === 'number' ? ut.pending : answeredSel;
  const rev = ut.revealed;
  const optsHTML = q.options.map((/** @type {string} */ opt, /** @type {number} */ i) => {
    let cls = 'quiz-opt';
    if (rev) {
      if (i === q.correct) cls += ' quiz-opt--correct';
      else if (i === answeredSel) cls += ' quiz-opt--wrong';
    } else if (i === pendingSel) {
      cls += ' quiz-opt--pending';
    }
    return html`<button type="button" class="${cls}" data-ut-ans="${i}"${safeAttr('disabled', rev)}>${i + 1}. ${trustedCodeHtml(formatRichInlineText(opt))}</button>`;
  });
  return html`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${ICONS.chevronLeft} На Путь</a>
        <div class="ut-badges-row">
          ${ut.isDeltaRetest ? html`<span class="topic-badge c-ut-retake-badge">Дельта-ретест</span>` : (state.passedUnitTests || []).includes(unitId) && !isCourse ? html`<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>` : ''}
          <div class="topic-badge">${title} · Вопрос ${ut.idx + 1} из ${activeQuestions.length}</div>
        </div>
      </div>
      <div class="quiz-progress">${uiProgressFill('quiz-progress__bar', Math.round((ut.idx / activeQuestions.length) * 100))}</div>
      <div class="microstep-card">
        <h2 class="u-mb-16">${trustedCodeHtml(formatQuizQuestionPromptHTML(q.q))}</h2>
        <div class="u-stack u-gap-9">${optsHTML}</div>
        <div class="ut-actions-row">
          ${ut.idx > 0 ? html`<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>` : html`<span></span>`}
          ${rev ? html`<button type="button" class="btn btn-primary" data-ut-next>${ut.idx + 1 >= activeQuestions.length ? 'Завершить зачёт' : 'Следующий вопрос'} ${ICONS.arrowRight}</button>` : typeof pendingSel === 'number' ? html`<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>` : html`<span></span>`}
        </div>
        ${rev && state.utShowExplanations ? html`<div class="notice u-mt-14">${answeredSel === q.correct ? '✓ Верно! ' : '✗ Обрати внимание: '}${trustedCodeHtml(formatRichInlineText(q.explain))}</div>` : ''}
      </div>
    </div>${showStartModal ? buildUnitTestStartModalHTML(activeQuestions.length) : ''}`;
}
