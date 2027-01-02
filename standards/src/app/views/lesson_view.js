import { LESSON_ORDER, LESSONS, NODES_BY_ID } from '../../data/chunks_bridge.js';
import { ICONS } from '../core/constants.js';
import { escapeHtmlStr, html, trustedNoteHtml } from '../core/html.js';
import { lessonMicroState, sessionViewState, state } from '../core/store.js';
import { getEchelonProgress } from '../domain/echelons.js';
import { ensureLessonState, lessonStageSequence } from '../domain/lesson_engine.js';
import { getSkillMP, resolveSkillOrUnit } from '../domain/tracks.js';
import { pluralRuTopics } from '../domain/tracks_utils.js';
import { decorateCodeBlocksWithRunBtn, splitHtmlIntoMicroSteps, splitStepHtmlIntoChunks } from '../ui/chunking.js';
import { formatRichInlineText } from '../ui/code_format.js';
import { uiProgressFill } from '../ui/primitives.js';
import { buildCodeEditorWithGutterHTML } from '../ui/zen_ide.js';
import { viewPythonSkill } from './python_skill.js';

function lessonBackLink() {
  if (!sessionViewState.lesson) return '';
  const l = LESSONS[sessionViewState.lesson.lessonId];
  return `<a href="#/topic/${l.nodeId}" class="back-link">${ICONS.chevronLeft} К теме «${NODES_BY_ID[l.nodeId].title}»</a>`;
}

/** @param {string} id */
export function viewLesson(id) {
  if (LESSONS[id]) {
    ensureLessonState(id);
    const stage = sessionViewState.lesson ? sessionViewState.lesson.stage : 'theory';
    if (stage === 'theory') return trustedNoteHtml(lessonTheoryHTML());
    if (stage === 'check') return trustedNoteHtml(lessonCheckHTML());
    if (stage === 'practice') return trustedNoteHtml(lessonStageHTML('practice'));
    if (stage === 'task') return trustedNoteHtml(lessonStageHTML('task'));
    if (stage === 'practice2') return trustedNoteHtml(lessonStageHTML('practice2'));
    if (stage === 'task2') return trustedNoteHtml(lessonStageHTML('task2'));
    if (stage === 'debug') return trustedNoteHtml(lessonStageHTML('debug'));
    return trustedNoteHtml(lessonDoneHTML());
  }
  const resolved = resolveSkillOrUnit(id);
  if (resolved) {
    return viewPythonSkill(resolved.id);
  }
  return html`<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;
}

/** @param {string} stage */
function buildBaseLessonStageHTML(stage) {
  if (!sessionViewState.lesson) return '';
  const l = LESSONS[sessionViewState.lesson.lessonId];
  const block = l[stage];
  const isCommand = block.kind === 'command';
  const code = sessionViewState.lesson[stage + 'Code'];
  const hintLevel = Number(sessionViewState.lesson[stage + 'HintLevel']) || 0;
  const status = sessionViewState.lesson[stage + 'Status'];
  const output = sessionViewState.lesson[stage + 'Output'];
  const message = sessionViewState.lesson[stage + 'Message'];
  /** @type {Record<string, string>} */
  const labels = {
    practice: 'практика',
    task: 'итоговое задание',
    practice2: 'практика – часть 2',
    task2: 'итоговое задание – часть 2',
    debug: 'найди и почини ошибку',
  };
  const label = labels[stage];
  let hintsHTML = '';
  for (let i = 0; i < hintLevel; i++) {
    const isSolution = i === block.hints.length - 1;
    hintsHTML += `<div class="hint-box">${isSolution ? '<strong>Решение:</strong>' : '<strong>Подсказка ' + (i + 1) + ':</strong>'}<pre>${escapeHtmlStr(block.hints[i])}</pre></div>`;
  }
  const safeOutput = output ? escapeHtmlStr(output) : '';
  const safeMessage = message ? escapeHtmlStr(message) : '';
  let resultHTML = '';
  if (status === 'running') resultHTML = `<p class="meta u-mt-12">Загружаю Python и проверяю…</p>`;
  else if (status === 'pass')
    resultHTML = `<div class="result-box--pass">${ICONS.check} Готово, тест пройден!${safeOutput ? '\n\n' + safeOutput : ''}</div>`;
  else if (status === 'fail')
    resultHTML = `<div class="result-box--fail">Пока не проходит: ${safeMessage}${safeOutput ? '\n\n' + safeOutput : ''}</div>`;
  else if (status === 'error') resultHTML = `<div class="result-box--fail">${safeOutput}</div>`;
  const canAdvance = status === 'pass';
  const seq = lessonStageSequence(l);
  const seqIdx = seq.indexOf(stage);
  const isLastOfSeq = seqIdx === seq.length - 1;
  const nextStage = isLastOfSeq ? 'done' : seq[seqIdx + 1];
  const nextLabel = isLastOfSeq
    ? 'Завершить урок'
    : nextStage === 'practice2'
      ? 'Дальше: ещё практика'
      : 'Дальше: итоговое задание';
  const nextBtn = `<button class="btn btn-primary" data-lesson-next="${nextStage}" ${canAdvance ? '' : 'disabled'}>${nextLabel} ${ICONS.arrowRight}</button>`;
  const verifyAttr = isCommand ? 'data-lesson-verify-cmd' : 'data-lesson-verify';
  const safeCode = escapeHtmlStr(code || '');
  const safePlaceholder = escapeHtmlStr(block.placeholder || '');
  const editorHTML = isCommand
    ? `<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${safePlaceholder}">${safeCode}</textarea>`
    : `<textarea id="lesson-code" class="code-editor" spellcheck="false">${safeCode}</textarea>`;
  return `
    <div class="container">
      ${lessonBackLink()}
      <div class="topic-badge">Урок · ${label}</div>
      <p class="lsn-icon-lg">${block.prompt}</p>
      ${editorHTML}
      <div class="lsn-actions-row">
        <button class="btn btn-primary" ${verifyAttr}="${stage}">${ICONS.play} Проверить</button>
        <button class="btn btn-ghost" data-lesson-hint="${stage}" ${hintLevel >= block.hints.length ? 'disabled' : ''}>Подсказка</button>
      </div>
      ${resultHTML}
      ${hintsHTML}
      <div class="u-mt-18">${nextBtn}</div>
    </div>`;
}

function buildBaseLessonDoneHTML() {
  if (!sessionViewState.lesson) return '';
  const l = LESSONS[sessionViewState.lesson.lessonId];
  const order = LESSON_ORDER[l.nodeId] || [];
  const idx = order.indexOf(sessionViewState.lesson.lessonId);
  const nextId = idx >= 0 && idx + 1 < order.length ? order[idx + 1] : null;
  return `
    <div class="container">
      <div class="topic-badge">Урок пройден</div>
      <h1 class="u-mb-12">${ICONS.check} «${l.title}» – готово!</h1>
      <p>Теория, мини-проверка, практика и итоговое задание – всё пройдено.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        ${nextId ? `<a href="#/lesson/${nextId}" class="btn btn-primary">Следующий урок ${ICONS.arrowRight}</a>` : ''}
        <a href="#/topic/${l.nodeId}" class="btn btn-ghost">К теме «${NODES_BY_ID[l.nodeId].title}»</a>
      </div>
    </div>`;
}

// Микро-шаговая подача теории урока с пошаговой лентой и встроенным рантаймом Python

function lessonTheoryHTML() {
  if (!sessionViewState.lesson) return '';
  const l = LESSONS[sessionViewState.lesson.lessonId];
  if (lessonMicroState.lessonId !== sessionViewState.lesson.lessonId) {
    const saved = state.lessonDrafts?.[sessionViewState.lesson.lessonId] || {};
    Object.assign(lessonMicroState, {
      lessonId: sessionViewState.lesson.lessonId,
      stepIdx: typeof saved.stepIdx === 'number' ? saved.stepIdx : 0,
      chunkIdx: typeof saved.chunkIdx === 'number' ? saved.chunkIdx : 0,
      fullMode: !!saved.fullMode,
    });
  }
  const steps = splitHtmlIntoMicroSteps(l.theory, l.title);
  const sIdx = Math.min(lessonMicroState.stepIdx, Math.max(0, steps.length - 1));
  const curStep = steps[sIdx];
  const dots = steps
    .map(
      (st, i) =>
        `<button class="microstep-dot ${i === sIdx ? 'active' : i < sIdx ? 'done' : ''}" data-lstep-jump="${i}" title="${escapeHtmlStr(st.title)}"></button>`
    )
    .join('');
  const chunks = splitStepHtmlIntoChunks(curStep.html);
  const totalChunks = chunks.length;
  const curChunkIdx = Math.min(lessonMicroState.chunkIdx || 0, Math.max(0, totalChunks - 1));
  const sprintPct = Math.min(
    100,
    Math.max(10, Math.round(((sIdx + (curChunkIdx + 1) / Math.max(1, totalChunks)) / Math.max(1, steps.length)) * 100))
  );
  const feedHTML =
    `<div class="scroll-feed" id="lesson-theory-text">` +
    chunks
      .slice(0, curChunkIdx + 1)
      .map(
        (ch, ci) =>
          `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory" data-chunk-idx="${ci}">${ch}</div>`
      )
      .join('') +
    `</div>`;
  const hasMoreChunks = curChunkIdx + 1 < totalChunks;
  const canGoBack = curChunkIdx > 0 || sIdx > 0;
  const backBtnHTML = `<button type="button" class="btn btn-ghost c-lesson-back-btn${canGoBack ? ' is-visible' : ''}" data-chunk-prev="lesson" ${canGoBack ? '' : 'disabled aria-hidden="true"'}>← Назад</button>`;
  let primaryActionHTML = '';
  if (hasMoreChunks) {
    primaryActionHTML = `<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>`;
  } else if (sIdx + 1 < steps.length) {
    primaryActionHTML = `<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${sIdx + 1}">Следующий шаг (${sIdx + 2}/${steps.length}) (+5°C)</button>`;
  } else {
    primaryActionHTML = `<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${ICONS.arrowRight}</button>`;
  }
  const isLastStepAndChunk = sIdx + 1 >= steps.length && !hasMoreChunks;
  const e1 = getEchelonProgress(1);
  const remE1 = e1.skills.filter((/** @type {import('../types.d.ts').SkillObj} */ s) => getSkillMP(s.id) < 100).length;
  const streakVal = state?.streak ? state.streak : 1;
  const activeCount = Math.min(6, Math.max(1, streakVal % 6 || 6));
  const finishSprintBanner = isLastStepAndChunk
    ? `
    <div class="sprint-finish-card u-mt-12">
      <div class="sprint-finish-orb">👑</div>
      <h3 class="u-mb-6">Минус 1 тема до скрининга!</h3>
      <div class="daily-activity-strip">
        <div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${activeCount} / 6</span>
        </div>
        <div class="daily-week-segments">
          ${[1, 2, 3, 4, 5, 6].map((i) => `<div class="day-seg ${i <= activeCount ? 'done' : ''}"></div>`).join('')}
        </div>
      </div>
      <div class="stats-grid-2x2">
        <div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>
          <div class="stat-val">+10°C</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ДО СКРИНИНГА</div>
          <div class="stat-val">${remE1} ${pluralRuTopics(remE1)} (-1)</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ТОЧНОСТЬ</div>
          <div class="stat-val">100 %</div>
        </div>
        <div class="stat-card">
          <div class="stat-head">ВРЕМЯ СЕССИИ</div>
          <div class="stat-val">01:45</div>
        </div>
      </div>
      <div class="countdown-shift-card">
        <div class="lsn-section-head">
          <span>🎯 Готовность: ${e1.pct}% ➔ ${Math.min(100, e1.pct + 2)}%</span>
          <span class="lsn-moss-text">⏳ Осталось ${remE1} ${pluralRuTopics(remE1)}!</span>
        </div>
        <div class="cd-bar cd-bar-track">${uiProgressFill('cd-fill cd-bar-fill', Math.max(8, Math.min(100, e1.pct + 2)))}</div>
      </div>
    </div>`
    : '';
  const primaryLessonActionHTML = `
    <div class="floating-step-nav lsn-foot-bar">
      ${backBtnHTML}
      <div class="lsn-mid-cluster">
        ${primaryActionHTML}
      </div>
    </div>`;
  const navDrawerHTML = `
    <details class="cocoon-details cocoon-details--compact u-mt-12">
      <summary><span>🧭 Навигация: ${escapeHtmlStr(NODES_BY_ID[l.nodeId].title)}</span><span class="meta">Все шаги (${steps.length}) ▾</span></summary>
      <div class="sprint-step-header">
        <div class="microstep-dots">${dots}</div>
        <span class="meta lsn-badge-nowrap">Шаг ${sIdx + 1}/${steps.length}<span class="sr-only"> Микро-шаг ${sIdx + 1} из ${steps.length}</span></span>
      </div>
      ${lessonBackLink()}
      <h1 class="lsn-sub-title">${l.title}</h1>
      <div class="lsn-head-row">
        <button class="link-quiet" data-lstep-toggle-full>${lessonMicroState.fullMode ? 'По шагам' : 'Показать весь текст'}</button>
        <button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${ICONS.arrowRight}</button>
      </div>
    </details>`;
  const body = lessonMicroState.fullMode
    ? `${navDrawerHTML}<div class="microstep-card"><div class="lesson-theory">${decorateCodeBlocksWithRunBtn(l.theory)}</div></div>`
    : `<div class="card interactive-step-card lsn-card-flex">
        <div class="u-flex-1">${feedHTML}</div>
        ${primaryLessonActionHTML}
      </div>
      ${finishSprintBanner}${navDrawerHTML}`;
  return `
    <div class="container">
      <div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${l.nodeId}" class="sprint-close-btn" title="${escapeHtmlStr(NODES_BY_ID[l.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap">
          <div class="sprint-progress-meta">
            <span>${escapeHtmlStr(l.title)}</span>
            <span>Шаг ${sIdx + 1}/${steps.length}<span class="sr-only"> Микро-шаг ${sIdx + 1} из ${steps.length}</span></span>
          </div>
          ${renderSprintProgressTrackHTML(sprintPct)}
        </div>
        <span class="sprint-xp-pill">🔥 +10°C</span>
      </div>
      <div id="theory-audio-bar" class="theory-audio-bar ${state.audioBarOpen ? 'u-is-flex' : 'u-is-hidden'}">
        <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
        <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
        <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
        <span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
      </div>
      ${body}
    </div>`;
}

/** @param {number} pct */
function renderSprintProgressTrackHTML(pct) {
  return `<div class="sprint-progress-track">${uiProgressFill('sprint-progress-fill', pct)}</div>`;
}

/**
 * @param {import('../types.d.ts').InteractiveLessonObj & { nodeId?: string, title?: string }} l
 * @param {string} rightLabel
 * @param {number} pct
 * @param {string} xpLabel
 */
function buildLessonStageTopbarHTML(l, rightLabel, pct, xpLabel) {
  const nodeId = l.nodeId || '';
  const nodeTitle = nodeId && NODES_BY_ID[nodeId] ? NODES_BY_ID[nodeId].title : '';
  return `
    <div class="sprint-focus-topbar sprint-topbar">
      <a href="#/topic/${nodeId}" class="sprint-close-btn" title="${escapeHtmlStr(nodeTitle)}">✕</a>
      <div class="sprint-progress-wrap">
        <div class="sprint-progress-meta">
          <span>${escapeHtmlStr(l.title)}</span>
          <span>${rightLabel}</span>
        </div>
        ${renderSprintProgressTrackHTML(pct)}
      </div>
      ${xpLabel ? `<span class="sprint-xp-pill">${xpLabel}</span>` : ''}
    </div>
    <div id="theory-audio-bar" class="theory-audio-bar ${state.audioBarOpen ? 'u-is-flex' : 'u-is-hidden'}">
      <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
      <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
      <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
      <span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
    </div>`;
}

function lessonCheckHTML() {
  if (!sessionViewState.lesson) return '';
  const l = LESSONS[sessionViewState.lesson.lessonId];
  const checks = l.checks || [];
  const idx = sessionViewState.lesson.checkIdx || 0;
  const c = checks[idx] || { q: '', options: [], correct: 0, explain: '' };
  const sel =
    sessionViewState.lesson.checkAnswers && typeof sessionViewState.lesson.checkAnswers[idx] === 'number'
      ? sessionViewState.lesson.checkAnswers[idx]
      : undefined;
  const revealed = !!sessionViewState.lesson.checkRevealed;
  const isCorrect = sel === c.correct;
  const pct = Math.min(95, Math.max(45, Math.round(45 + ((idx + 1) / Math.max(1, checks.length)) * 20)));
  const topbar = buildLessonStageTopbarHTML(l, `Мини-проверка ${idx + 1}/${checks.length}`, pct, '🔥 +10°C');
  const isTokenChips =
    c.chips ||
    (c.options.length <= 6 &&
      c.options.every((/** @type {string} */ o) => o.length <= 22 && !o.includes('\n')) &&
      (/\[|`|%|==|\+=|def|hash|len|index/.test(c.q) || c.options.length <= 4));
  let questionBodyHTML = '';
  if (isTokenChips) {
    const slotValue = sel !== undefined ? c.options[sel] : null;
    const slotClass =
      sel !== undefined
        ? revealed
          ? isCorrect
            ? 'filled selected-correct'
            : 'filled selected-wrong'
          : 'filled'
        : 'empty';
    const slotText = slotValue ? escapeHtmlStr(slotValue) : '[ ? ]';
    let promptText = escapeHtmlStr(c.q);
    if (promptText.includes('`')) {
      promptText = promptText.replace(/`([^`]+)`/g, '<span class="inline-code-pill">$1</span>');
    }
    const chipsHTML = c.options
      .map(function (/** @type {string} */ opt, /** @type {number} */ i) {
        let cls = 'tap-chip';
        if (revealed) {
          if (i === c.correct) cls += ' selected-correct';
          else if (i === sel) cls += ' selected-wrong';
        } else if (i === sel) {
          cls += ' selected';
        }
        return `<button type="button" class="${cls}" data-lesson-check="${i}" ${revealed ? 'disabled' : ''}>${escapeHtmlStr(opt)}</button>`;
      })
      .join('');
    questionBodyHTML = `
      <div class="tap-chip-card">
        <p class="lsn-body-lead">${promptText}</p>
        <div class="tap-code-slot-container">
          <span class="lsn-soft-sm">Подстановка: </span>
          <span class="tap-code-slot ${slotClass}">${slotText}</span>
        </div>
        <div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div>
        <div class="tap-chips-row">${chipsHTML}</div>
      </div>`;
  } else {
    const optsHTML = c.options
      .map(function (/** @type {string} */ opt, /** @type {number} */ i) {
        let cls = 'quiz-opt';
        if (revealed) {
          if (i === c.correct) cls += ' quiz-opt--correct';
          else if (i === sel) cls += ' quiz-opt--wrong';
        } else if (i === sel) {
          cls += ' quiz-opt--selected';
        }
        return `<button class="${cls}" data-lesson-check="${i}" ${revealed ? 'disabled' : ''}>${formatRichInlineText(opt)}</button>`;
      })
      .join('');
    questionBodyHTML = `
      <h2 class="u-mb-16">${formatRichInlineText(c.q)}</h2>
      <div class="u-stack u-gap-9">${optsHTML}</div>`;
  }
  const isLast = idx + 1 >= checks.length;
  const nextTarget = isLast ? 'practice' : 'next-check';
  const bottomSheetHTML = revealed
    ? `
    <div class="academy-bottom-sheet lesson-drawer ${isCorrect ? 'academy-bottom-sheet--correct' : 'academy-bottom-sheet--wrong'}">
      <div class="bs-title-row">
        <span>${isCorrect ? '✓ Правильно!' : '✕ Не совсем.'}</span>
        <span class="bs-badge">${isCorrect ? '✓ Верно' : 'Разбор'}</span>
      </div>
      <div class="bs-explain-text">${formatRichInlineText(c.explain)}</div>
      <button class="${isCorrect ? 'btn-tactile-emerald btn-action-emerald' : 'btn-tactile-ruby btn-action-ruby'} btn-sprint-cta" data-lesson-next="${nextTarget}">
        ${isCorrect ? 'ПРОДОЛЖИТЬ ➔' : isLast ? 'ПРОДОЛЖИТЬ (ПРАКТИКА) ➔' : 'ПРОДОЛЖИТЬ ➔'}
      </button>
    </div>`
    : '';
  return `
    <div class="container ${revealed ? 'u-pb-200' : 'u-pb-32'}">
      ${topbar}
      ${lessonBackLink()}
      <div class="topic-badge">Урок · мини-проверка ${idx + 1} из ${checks.length}</div>
      ${questionBodyHTML}
      ${bottomSheetHTML}
    </div>`;
}

/** @param {string} stage */
function lessonStageHTML(stage) {
  if (!sessionViewState.lesson) return '';
  const l = LESSONS[sessionViewState.lesson.lessonId];
  const seq = lessonStageSequence(l);
  const seqIdx = Math.max(0, seq.indexOf(stage));
  const pct = Math.min(98, Math.round(70 + ((seqIdx + 1) / Math.max(1, seq.length)) * 25));
  /** @type {Record<string, string>} */
  const labels = {
    practice: 'Практика',
    task: 'Задание',
    practice2: 'Практика 2',
    task2: 'Задание 2',
    debug: 'Отладка',
  };
  const topbar = buildLessonStageTopbarHTML(l, labels[stage] || 'Практика', pct, '');
  let raw = buildBaseLessonStageHTML(stage).replace(
    '<div class="container">',
    '<div class="container">\n      ' + topbar
  );
  raw = raw.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/, function (_, inner) {
    const unesc = inner
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&');
    return String(buildCodeEditorWithGutterHTML('lesson-code', unesc, 200));
  });
  return raw;
}

function lessonDoneHTML() {
  if (!sessionViewState.lesson) return '';
  const l = LESSONS[sessionViewState.lesson.lessonId];
  const topbar = buildLessonStageTopbarHTML(l, 'Завершено', 100, '✨ Готово');
  const streakVal = state?.streak ? state.streak : 1;
  const activeCount = Math.min(6, Math.max(1, streakVal % 6 || 6));
  const finishCard = `
    <div class="sprint-finish-card u-mt-16">
      <div class="sprint-finish-orb">👑</div>
      <h2 class="lsn-hero-title">Урок завершён!</h2>
      <div class="daily-activity-strip">
        <div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${activeCount} / 6</span>
        </div>
        <div class="daily-week-segments">
          ${[1, 2, 3, 4, 5, 6].map((i) => `<div class="day-seg ${i <= activeCount ? 'done' : ''}"></div>`).join('')}
        </div>
      </div>
      <div class="stats-grid-2x2">
        <div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>
          <div class="stat-val">+30°C</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ДО СКРИНИНГА</div>
          <div class="stat-val">-1 урок</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ТОЧНОСТЬ</div>
          <div class="stat-val">100 %</div>
        </div>
        <div class="stat-card">
          <div class="stat-head">ВРЕМЯ СЕССИИ</div>
          <div class="stat-val">03:20</div>
        </div>
      </div>
    </div>`;
  const base = buildBaseLessonDoneHTML();
  return base
    .replace('<div class="container">', '<div class="container">\n      ' + topbar)
    .replace(
      '<p>Теория, мини-проверка, практика и итоговое задание – всё пройдено.</p>',
      '<p>Теория, мини-проверка, практика и итоговое задание – всё пройдено.</p>\n' + finishCard
    );
}
