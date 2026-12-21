import { PY_MASTERY } from '../../data/tracks_bridge.js';
import { ICONS } from '../core/constants.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { set_unitTestState, state, unitTestState } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  ALL_UNIT_TESTS_COMBINED,
  ALL_UNITS_COMBINED,
  cleanUnitTitle,
  getSkillCompletionBreakdown,
  getTrackForUnit,
  getUnitCompletionSummary,
} from '../domain/tracks.js';
import { formatQuizQuestionPromptHTML, formatRichInlineText } from '../ui/code_format.js';

function renderUnitTestFinishedHTML(tr, unitId, isCourse, title, questions) {
  const score = questions.filter((q, i) => unitTestState.answers[i] === q.correct).length;
  const pct = Math.round((score / questions.length) * 100);
  const passed = pct >= 75;
  const finishedUnitObj = !isCourse ? ALL_UNITS_COMBINED.find((x) => x.id === unitId) : null;
  const finishedUnitSum = finishedUnitObj ? getUnitCompletionSummary(finishedUnitObj) : null;
  const remParts = [];
  if (finishedUnitSum && !finishedUnitSum.allMaterialsDone) {
    if (finishedUnitSum.remainingNotes > 0) remParts.push(`конспектов: ${finishedUnitSum.remainingNotes}`);
    if (finishedUnitSum.remainingDecks > 0) remParts.push(`колод карточек: ${finishedUnitSum.remainingDecks}`);
    if (finishedUnitSum.remainingTasks > 0) remParts.push(`задач: ${finishedUnitSum.remainingTasks}`);
  }
  const nextUnfinishedSkill =
    finishedUnitObj && finishedUnitObj.skills
      ? finishedUnitObj.skills.find((s) => !getSkillCompletionBreakdown(s.id).allMaterialsDone)
      : null;
  let passedStatusMsg = 'Для зачёта нужно набрать не менее 75%.';
  if (passed) {
    if (isCourse) {
      passedStatusMsg =
        'Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.';
    } else if (finishedUnitSum && finishedUnitSum.fullyCompleted) {
      passedStatusMsg = 'Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!';
    } else {
      const curPctTxt = finishedUnitSum ? `${finishedUnitSum.unitPct}%` : '20%';
      const remTxt = remParts.length ? ` Осталось закрыть: ${remParts.join(', ')}.` : '';
      passedStatusMsg = `Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${curPctTxt}</b>.${remTxt} 100% появится после прохождения всех материалов темы.`;
    }
  }
  return `
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${ICONS.chevronLeft} На Путь</a>
        <div class="topic-badge">${title}</div>
      </div>
      <div class="microstep-card">
        <h1>${passed ? (finishedUnitSum && finishedUnitSum.fullyCompleted ? '👑 Тема освоена на 100%!' : '✓ Рубежный зачёт сдан!') : 'Почти получилось — попробуй ещё раз'}</h1>
        <p style="font-size:1.04rem;line-height:1.55;margin-top:8px;">Результат: <b>${score} из ${questions.length}</b> (${pct}%). ${passedStatusMsg}</p>
        <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;">
          ${passed && nextUnfinishedSkill ? `<a href="#${tr.routePrefix}/skill/${nextUnfinishedSkill.id}" class="btn btn-primary">Допройти материалы темы</a>` : `<a href="#${tr.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${unitId}">Пройти ещё раз</button>
        </div>
      </div>
    </div>`;
}

function buildUnitTestStartModalHTML(qn) {
  const qWord =
    qn % 10 === 1 && qn % 100 !== 11
      ? 'вопрос'
      : [2, 3, 4].includes(qn % 10) && ![12, 13, 14].includes(qn % 100)
        ? 'вопроса'
        : 'вопросов';
  return `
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

export function viewPythonUnitTest(unitId, trackKey) {
  const tr = getTrackForUnit(unitId, trackKey);
  const isCourse = unitId === 'course';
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
  if (!unitTestState || unitTestState.stateKey !== stateKey) {
    ensureExtendedState();
    const savedUt = state.unitTestDrafts && state.unitTestDrafts[stateKey];
    if (savedUt && typeof savedUt === 'object') {
      set_unitTestState({
        stateKey,
        unitId,
        trackKey: tr.key,
        idx: Math.min(Math.max(0, Number(savedUt.idx) || 0), Math.max(0, questions.length - 1)),
        answers: Array.isArray(savedUt.answers) ? savedUt.answers.slice() : [],
        revealed: !!savedUt.revealed,
        finished: !!savedUt.finished,
      });
    } else {
      set_unitTestState({ stateKey, unitId, trackKey: tr.key, idx: 0, answers: [], revealed: false, finished: false });
    }
  }
  const answeredCount = (unitTestState.answers || []).filter((a) => a !== undefined && a !== null).length;
  const isRetake = !isCourse && (state.passedUnitTests || []).includes(unitId);
  const showStartModal =
    !unitTestState.finished && !unitTestState.started && answeredCount === 0 && !isRetake && !state.utSkipStartModal;
  if (unitTestState.finished) {
    return renderUnitTestFinishedHTML(tr, unitId, isCourse, title, questions);
  }
  const q = questions[unitTestState.idx];
  const answeredSel = unitTestState.answers[unitTestState.idx];
  const pendingSel = typeof unitTestState.pending === 'number' ? unitTestState.pending : answeredSel;
  const rev = unitTestState.revealed;
  const optsHTML = q.options
    .map((opt, i) => {
      let cls = 'quiz-opt';
      if (rev) {
        if (i === q.correct) cls += ' quiz-opt--correct';
        else if (i === answeredSel) cls += ' quiz-opt--wrong';
      } else if (i === pendingSel) {
        cls += ' quiz-opt--pending';
      }
      return `<button type="button" class="${cls}" data-ut-ans="${i}" ${rev ? 'disabled' : ''}>${i + 1}. ${formatRichInlineText(opt)}</button>`;
    })
    .join('');
  return (
    `
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${ICONS.chevronLeft} На Путь</a>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:nowrap;min-width:0;">
          ${(state.passedUnitTests || []).includes(unitId) && !isCourse ? '<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>' : ''}
          <div class="topic-badge">${title} · Вопрос ${unitTestState.idx + 1} из ${questions.length}</div>
        </div>
      </div>
      <div class="quiz-progress"><div class="quiz-progress__bar" style="width:${Math.round((unitTestState.idx / questions.length) * 100)}%;"></div></div>
      <div class="microstep-card">
        <h2 class="u-mb-16">${formatQuizQuestionPromptHTML(q.q)}</h2>
        <div class="u-stack u-gap-9">${optsHTML}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;">
          ${unitTestState.idx > 0 ? `<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>` : `<span></span>`}
          ${rev ? `<button type="button" class="btn btn-primary" data-ut-next>${unitTestState.idx + 1 >= questions.length ? 'Завершить зачёт' : 'Следующий вопрос'} ${ICONS.arrowRight}</button>` : typeof pendingSel === 'number' ? `<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>` : `<span></span>`}
        </div>
        ${rev && state.utShowExplanations ? `<div class="notice u-mt-14">${answeredSel === q.correct ? '✓ Верно! ' : '✗ Обрати внимание: '}${formatRichInlineText(q.explain)}</div>` : ''}
      </div>
    </div>` + (showStartModal ? buildUnitTestStartModalHTML(questions.length) : '')
  );
}
