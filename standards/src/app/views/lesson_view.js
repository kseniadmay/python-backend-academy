import { LESSON_ORDER, LESSONS, NODES_BY_ID } from '../../data/curriculum_core.js';
import { ICONS } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { lessonMicroState, lessonState, set_lessonMicroState, state } from '../core/store.js';
import { getEchelonProgress } from '../domain/echelons.js';
import { ensureLessonState } from '../domain/lesson_engine.js';
import { getSkillMP, pluralRuTopics, resolveSkillOrUnit } from '../domain/tracks.js';
import { decorateCodeBlocksWithRunBtn, splitHtmlIntoMicroSteps, splitStepHtmlIntoChunks } from '../ui/chunking.js';
import { formatRichInlineText } from '../ui/code_format.js';
import { buildCodeEditorWithGutterHTML } from '../ui/zen_ide.js';
import { viewPythonSkill } from './python_skill.js';
import { lessonBackLink, lessonStageSequence } from './router.js';

export function viewLesson(id) {
  if (LESSONS[id]) {
    ensureLessonState(id);
    const stage = lessonState.stage;
    if (stage === 'theory') return lessonTheoryHTML();
    if (stage === 'check') return lessonCheckHTML();
    if (stage === 'practice') return lessonStageHTML('practice');
    if (stage === 'task') return lessonStageHTML('task');
    if (stage === 'practice2') return lessonStageHTML('practice2');
    if (stage === 'task2') return lessonStageHTML('task2');
    if (stage === 'debug') return lessonStageHTML('debug');
    return lessonDoneHTML();
  }
  const resolved = resolveSkillOrUnit(id);
  if (resolved) {
    return viewPythonSkill(resolved.id);
  }
  return `<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;
}

export function _v0_lessonTheoryHTML() {
  const l = LESSONS[lessonState.lessonId];
  return `
    <div class="container">
      ${lessonBackLink()}
      <div class="topic-badge">Урок · теория</div>
      <h1 class="u-mb-14">${l.title}</h1>
      ${l.theory}
      <button class="btn btn-primary u-mt-8" data-lesson-next="check">Дальше: мини-проверка ${ICONS.arrowRight}</button>
    </div>`;
}

export function _v0_lessonCheckHTML() {
  const l = LESSONS[lessonState.lessonId];
  const checks = l.checks;
  const idx = lessonState.checkIdx;
  const c = checks[idx];
  const sel = lessonState.checkAnswers[idx];
  const revealed = lessonState.checkRevealed;
  const optsHTML = c.options
    .map(function (opt, i) {
      let cls = 'quiz-opt';
      if (revealed) {
        if (i === c.correct) cls += ' quiz-opt--correct';
        else if (i === sel) cls += ' quiz-opt--wrong';
      }
      return `<button class="${cls}" data-lesson-check="${i}" ${revealed ? 'disabled' : ''}>${opt}</button>`;
    })
    .join('');
  const isLast = idx + 1 >= checks.length;
  const nextTarget = isLast ? 'practice' : 'next-check';
  const nextLabel = isLast ? 'Дальше: практика' : 'Следующий вопрос';
  const feedback = revealed
    ? `
    <div class="notice u-mt-14">${sel === c.correct ? 'Верно. ' : 'Не совсем. '}${c.explain}</div>
    <button class="btn btn-primary u-mt-14" data-lesson-next="${nextTarget}">${nextLabel} ${ICONS.arrowRight}</button>`
    : '';
  return `
    <div class="container">
      ${lessonBackLink()}
      <div class="topic-badge">Урок · мини-проверка ${idx + 1} из ${checks.length}</div>
      <h2 class="u-mb-16">${c.q}</h2>
      <div class="u-stack u-gap-9">${optsHTML}</div>
      ${feedback}
    </div>`;
}

export function _v0_lessonStageHTML(stage) {
  const l = LESSONS[lessonState.lessonId];
  const block = l[stage];
  const isCommand = block.kind === 'command';
  const code = lessonState[stage + 'Code'];
  const hintLevel = lessonState[stage + 'HintLevel'];
  const status = lessonState[stage + 'Status'];
  const output = lessonState[stage + 'Output'];
  const message = lessonState[stage + 'Message'];
  const labels = {
    practice: 'практика',
    task: 'итоговое задание',
    practice2: 'практика — часть 2',
    task2: 'итоговое задание — часть 2',
    debug: 'найди и почини ошибку',
  };
  const label = labels[stage];
  let hintsHTML = '';
  for (let i = 0; i < hintLevel; i++) {
    const isSolution = i === block.hints.length - 1;
    hintsHTML += `<div class="hint-box">${isSolution ? '<strong>Решение:</strong>' : '<strong>Подсказка ' + (i + 1) + ':</strong>'}<pre>${block.hints[i]}</pre></div>`;
  }
  let resultHTML = '';
  if (status === 'running') resultHTML = `<p class="meta u-mt-12">Загружаю Python и проверяю…</p>`;
  else if (status === 'pass')
    resultHTML = `<div class="result-box--pass">${ICONS.check} Готово, тест пройден!${output ? '\n\n' + output : ''}</div>`;
  else if (status === 'fail')
    resultHTML = `<div class="result-box--fail">Пока не проходит: ${message}${output ? '\n\n' + output : ''}</div>`;
  else if (status === 'error') resultHTML = `<div class="result-box--fail">${output}</div>`;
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
  const editorHTML = isCommand
    ? `<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${block.placeholder || ''}">${code}</textarea>`
    : `<textarea id="lesson-code" class="code-editor" spellcheck="false">${code}</textarea>`;
  return `
    <div class="container">
      ${lessonBackLink()}
      <div class="topic-badge">Урок · ${label}</div>
      <p style="font-size:1.05rem;">${block.prompt}</p>
      ${editorHTML}
      <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <button class="btn btn-primary" ${verifyAttr}="${stage}">${ICONS.play} Проверить</button>
        <button class="btn btn-ghost" data-lesson-hint="${stage}" ${hintLevel >= block.hints.length ? 'disabled' : ''}>Подсказка</button>
      </div>
      ${resultHTML}
      ${hintsHTML}
      <div class="u-mt-18">${nextBtn}</div>
    </div>`;
}

export function _v0_lessonDoneHTML() {
  const l = LESSONS[lessonState.lessonId];
  const order = LESSON_ORDER[l.nodeId] || [];
  const idx = order.indexOf(lessonState.lessonId);
  const nextId = idx >= 0 && idx + 1 < order.length ? order[idx + 1] : null;
  return `
    <div class="container">
      <div class="topic-badge">Урок пройден</div>
      <h1 class="u-mb-12">${ICONS.check} «${l.title}» — готово!</h1>
      <p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        ${nextId ? `<a href="#/lesson/${nextId}" class="btn btn-primary">Следующий урок ${ICONS.arrowRight}</a>` : ''}
        <a href="#/topic/${l.nodeId}" class="btn btn-ghost">К теме «${NODES_BY_ID[l.nodeId].title}»</a>
      </div>
    </div>`;
}

// Override lessonTheoryHTML so every lesson on the Skill Tree has interactive micro-step cards + Coddy-style chunk feed + inline Python runner!

export function lessonTheoryHTML() {
  const l = LESSONS[lessonState.lessonId];
  if (lessonMicroState.lessonId !== lessonState.lessonId) {
    const saved = (state.lessonDrafts && state.lessonDrafts[lessonState.lessonId]) || {};
    set_lessonMicroState({
      lessonId: lessonState.lessonId,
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
  const remE1 = e1.skills.filter((s) => getSkillMP(s.id) < 100).length;
  const streakVal = state && state.streak ? state.streak : 1;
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
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-weight:800;font-size:.9rem;">
          <span>🎯 Готовность: ${e1.pct}% ➔ ${Math.min(100, e1.pct + 2)}%</span>
          <span style="color:var(--moss);">⏳ Осталось ${remE1} ${pluralRuTopics(remE1)}!</span>
        </div>
        <div class="cd-bar cd-bar-track"><div class="cd-fill cd-bar-fill" style="width:${Math.max(8, Math.min(100, e1.pct + 2))}%;"></div></div>
      </div>
    </div>`
    : '';
  const primaryLessonActionHTML = `
    <div class="floating-step-nav" style="display:flex;align-items:center;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--glass-border);flex-wrap:nowrap;flex:none;box-shadow:none;background:transparent;border-left:none;border-right:none;border-bottom:none;border-radius:0;padding-left:0;padding-right:0;">
      ${backBtnHTML}
      <div style="display:flex;gap:10px;align-items:center;flex:1;justify-content:center;min-width:0;">
        ${primaryActionHTML}
      </div>
    </div>`;
  const navDrawerHTML = `
    <details class="cocoon-details cocoon-details--compact u-mt-12">
      <summary><span>🧭 Навигация: ${escapeHtmlStr(NODES_BY_ID[l.nodeId].title)}</span><span class="meta">Все шаги (${steps.length}) ▾</span></summary>
      <div class="sprint-step-header">
        <div class="microstep-dots">${dots}</div>
        <span class="meta" style="font-size:.73rem;white-space:nowrap;">Шаг ${sIdx + 1}/${steps.length}<span class="sr-only"> Микро-шаг ${sIdx + 1} из ${steps.length}</span></span>
      </div>
      ${lessonBackLink()}
      <h1 style="font-size:1.15rem;margin:6px 0 8px;">${l.title}</h1>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <button class="link-quiet" data-lstep-toggle-full>${lessonMicroState.fullMode ? 'По шагам' : 'Показать весь текст'}</button>
        <button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${ICONS.arrowRight}</button>
      </div>
    </details>`;
  const body = lessonMicroState.fullMode
    ? `${navDrawerHTML}<div class="microstep-card"><div class="lesson-theory">${decorateCodeBlocksWithRunBtn(l.theory)}</div></div>`
    : `<div class="card interactive-step-card" style="margin-top:0;display:flex;flex-direction:column;justify-content:space-between;min-height:280px;">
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

function renderSprintProgressTrackHTML(pct) {
  return `<div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${pct}%;"></div></div>`;
}

export function buildLessonStageTopbarHTML(l, rightLabel, pct, xpLabel) {
  return `
    <div class="sprint-focus-topbar sprint-topbar">
      <a href="#/topic/${l.nodeId}" class="sprint-close-btn" title="${escapeHtmlStr(NODES_BY_ID[l.nodeId].title)}">✕</a>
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

export const _origLessonCheckHTML = _v0_lessonCheckHTML;

export function lessonCheckHTML() {
  const l = LESSONS[lessonState.lessonId];
  const checks = l.checks || [];
  const idx = lessonState.checkIdx || 0;
  const c = checks[idx] || { q: '', options: [], correct: 0, explain: '' };
  const sel =
    lessonState.checkAnswers && typeof lessonState.checkAnswers[idx] === 'number'
      ? lessonState.checkAnswers[idx]
      : undefined;
  const revealed = !!lessonState.checkRevealed;
  const isCorrect = sel === c.correct;
  const pct = Math.min(95, Math.max(45, Math.round(45 + ((idx + 1) / Math.max(1, checks.length)) * 20)));
  const topbar = buildLessonStageTopbarHTML(l, `Мини-проверка ${idx + 1}/${checks.length}`, pct, '🔥 +10°C');
  const isTokenChips =
    c.chips ||
    (c.options.length <= 6 &&
      c.options.every((o) => o.length <= 22 && !o.includes('\n')) &&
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
    let promptText = c.q;
    if (promptText.includes('`')) {
      promptText = promptText.replace(/`([^`]+)`/g, '<span class="inline-code-pill">$1</span>');
    }
    const chipsHTML = c.options
      .map(function (opt, i) {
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
        <p style="font-size:1.02rem;line-height:1.52;margin-bottom:12px;color:var(--ink);">${promptText}</p>
        <div class="tap-code-slot-container">
          <span style="color:var(--ink-soft);font-size:.84rem;">Подстановка: </span>
          <span class="tap-code-slot ${slotClass}">${slotText}</span>
        </div>
        <div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div>
        <div class="tap-chips-row">${chipsHTML}</div>
      </div>`;
  } else {
    const optsHTML = c.options
      .map(function (opt, i) {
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
  const nextLabel = isLast ? 'Дальше: практика' : 'Следующий вопрос';
  const bottomSheetHTML = revealed
    ? `
    <div class="academy-bottom-sheet lesson-drawer ${isCorrect ? 'academy-bottom-sheet--correct' : 'academy-bottom-sheet--wrong'}">
      <div class="bs-title-row">
        <span>${isCorrect ? '✓ Правильно!' : '✕ Не совсем.'}</span>
        <span class="bs-badge">${isCorrect ? '✓ Верно' : 'Разбор'}</span>
      </div>
      <div class="bs-explain-text">${formatRichInlineText(c.explain)}</div>
      <button class="${isCorrect ? 'btn-3d-emerald btn-action-emerald' : 'btn-3d-ruby btn-action-ruby'} btn-sprint-cta" data-lesson-next="${nextTarget}">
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

export const _origLessonStageHTML = _v0_lessonStageHTML;

export function lessonStageHTML(stage) {
  const l = LESSONS[lessonState.lessonId];
  const seq = lessonStageSequence(l);
  const seqIdx = Math.max(0, seq.indexOf(stage));
  const pct = Math.min(98, Math.round(70 + ((seqIdx + 1) / Math.max(1, seq.length)) * 25));
  const labels = {
    practice: 'Практика',
    task: 'Задание',
    practice2: 'Практика 2',
    task2: 'Задание 2',
    debug: 'Отладка',
  };
  const topbar = buildLessonStageTopbarHTML(l, labels[stage] || 'Практика', pct, '');
  let raw = _origLessonStageHTML(stage).replace('<div class="container">', '<div class="container">\n      ' + topbar);
  raw = raw.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/, function (_, inner) {
    const unesc = inner
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&');
    return buildCodeEditorWithGutterHTML('lesson-code', unesc, 200);
  });
  return raw;
}

export const _origLessonDoneHTML = _v0_lessonDoneHTML;

export function lessonDoneHTML() {
  const l = LESSONS[lessonState.lessonId];
  const topbar = buildLessonStageTopbarHTML(l, 'Завершено', 100, '✨ Готово');
  const streakVal = state && state.streak ? state.streak : 1;
  const activeCount = Math.min(6, Math.max(1, streakVal % 6 || 6));
  const finishCard = `
    <div class="sprint-finish-card u-mt-16">
      <div class="sprint-finish-orb">👑</div>
      <h2 style="font-size:1.45rem;font-weight:800;margin-bottom:8px;">Урок завершён!</h2>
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
  const base = _origLessonDoneHTML();
  return base
    .replace('<div class="container">', '<div class="container">\n      ' + topbar)
    .replace(
      '<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>',
      '<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>\n' + finishCard
    );
}
