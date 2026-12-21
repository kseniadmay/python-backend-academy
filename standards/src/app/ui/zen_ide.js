import { MODULE_BOSS_TASKS } from '../../data/boss_tasks.js';
import { HR_PRACTICE_TASKS } from '../../data/hr_screening_data.js';
import { TECH_INTERVIEW_STAGES } from '../../data/tech_interview_data.js';
import { escapeHtmlStr, renderTrustedHtml } from '../core/html.js';
import { getIdeDraft, localSaveState, saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache, uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { practiceHubState, practiceReviewState, pySkillViewState, state, techInterviewState } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { getMatchingDecksForNote, getMatchingTasksForNote } from '../domain/note_srs.js';
import { getTaskCanonicalNoteId } from '../domain/practical_srs.js';
import { ensureTrackLoaded, resolveTrackIdForNote } from '../domain/track_loader.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  getEffectiveSkillTier,
  getSkillBeadsPlan,
  PY_SKILLS_BY_ID,
} from '../domain/tracks.js';
import { decorateCodeBlocksWithRunBtn, resolveTechTheorySteps } from './chunking.js';
import { formatTaskRichHTML, formatTechCardRichHTML, highlightPythonTokens } from './code_format.js';

// Helper: Build Code Editor with synchronized Line-Numbers Gutter and Sticky Python Accessory Bar

export function buildCodeEditorWithGutterHTML(editorId, codeStr, minHeightPx, customTokens, hideAccessoryBar) {
  const raw = String(codeStr || '');

  const lineCount = Math.max(1, raw.split('\n').length);

  const nums = [];

  for (let i = 1; i <= lineCount; i++) nums.push(i);

  const mh =
    typeof minHeightPx === 'number' ? minHeightPx : parseInt(String(minHeightPx || '').replace(/\D+/g, ''), 10) || 200;

  const tokens = [];

  if (Array.isArray(customTokens) && customTokens.length > 0) {
    customTokens.forEach((ct) => {
      if (ct && typeof ct === 'string') tokens.push({ label: ct, val: ct, isSpecial: true });
    });
  }

  const defaultTokens = [
    { label: 'Tab ⇥', val: '    ' },

    { label: ':', val: ':' },

    { label: '_', val: '_' },

    { label: '( )', val: '()' },

    { label: '[ ]', val: '[]' },

    { label: '{ }', val: '{}' },

    { label: 'def', val: 'def ' },

    { label: 'return', val: 'return ' },

    { label: 'self.', val: 'self.' },

    { label: 'in', val: 'in ' },

    { label: '==', val: ' == ' },

    { label: '->', val: ' -> ' },
  ];

  defaultTokens.forEach((dt) => {
    if (!tokens.some((t) => t.val === dt.val)) {
      tokens.push(dt);
    }
  });

  const barBtns = tokens
    .map(
      (t) =>
        `<button type="button" class="py-key-btn py-acc-btn ${t.isSpecial ? 'py-acc-btn--special' : ''}" data-insert-token="${escapeHtmlStr(t.val)}" data-target-editor="${editorId}">${escapeHtmlStr(t.label)}</button>`
    )
    .join('');

  const barHTML = hideAccessoryBar
    ? ''
    : `<div class="py-accessory-bar" role="toolbar" aria-label="Быстрый ввод символов Python">${barBtns}</div>`;

  return `

    <div class="py-editor-shell ${hideAccessoryBar ? 'py-editor-shell--clean' : ''}" data-editor-shell="${editorId}">

      ${barHTML}

      <div class="editor-with-gutter code-editor-shell">

        <div class="line-numbers-gutter" id="${editorId}-gutter" aria-hidden="true">${nums.join('\n')}</div>

        <textarea id="${editorId}" class="code-editor" spellcheck="false" style="min-height:${mh}px;">${escapeHtmlStr(raw)}</textarea>

      </div>

    </div>`;
}

// Helper: Build Tap-to-Fill Chips Zero-Keyboard Exercise

const TAP_TO_FILL_EXERCISES = {
  1.1: {
    prompt: 'In-place мутация существующего списка без аллокации нового объекта:',
    codePrefix: 'a = [1, 2]; b = a; b ',
    codeSuffix: ' [3]  # a и b ссылаются на один и тот же список',
    options: ['=', '+=', '+', '=='],
    correct: '+=',
    explain: 'Оператор += вызывает метод __iadd__, модифицирующий список по месту за O(k).',
  },
  1.2: {
    prompt: 'Вычислите номер корзины для ключа <code>emp_id</code> в хеш-таблице из 16 ячеек:',
    codePrefix: 'bucket = ',
    codeSuffix: '(emp_id) % 16  # Переход к корзине за O(1)',
    options: ['len', 'id', 'hash', 'type'],
    correct: 'hash',
    explain: 'Функция hash() вычисляет 64-битный хеш неизменяемого ключа за O(1).',
  },
  1.3: {
    prompt: 'Каноническое строковое представление объекта для отладки и REPL:',
    codePrefix: 'def ',
    codeSuffix: '(self): return f"Item({self.name!r})"',
    options: ['__str__', '__repr__', '__name__', '__init__'],
    correct: '__repr__',
    explain: 'Метод __repr__ возвращает однозначное, воспроизводимое строковое представление для логов.',
  },
  1.4: {
    prompt: 'Сохранение метаданных оригинальной функции внутри декоратора:',
    codePrefix: '@functools.',
    codeSuffix: '(func)\ndef wrapper(*args, **kwargs): return func(*args, **kwargs)',
    options: ['cache', 'lru_cache', 'wraps', 'partial'],
    correct: 'wraps',
    explain: 'Декоратор @functools.wraps копирует __name__, __doc__ и __annotations__ с целевой функции.',
  },
  1.5: {
    prompt: 'Делегирование генерации значений во вложенный генератор:',
    codePrefix: '',
    codeSuffix: ' sub_generator()  # Прозрачное проксирование yield',
    options: ['return', 'yield', 'yield from', 'await'],
    correct: 'yield from',
    explain: 'Конструкция yield from прозрачно проксирует yield, send() и throw() во внутренний генератор.',
  },
  1.6: {
    prompt: 'Подавление исключения внутри контекстного менеджера (__exit__):',
    codePrefix: 'def __exit__(self, exc_type, exc_val, exc_tb):\n    return ',
    codeSuffix: '  # Подавить исключение без проброса выше',
    options: ['True', 'False', 'None', 'pass'],
    correct: 'True',
    explain: 'Возврат True из __exit__ сообщает Python, что исключение перехвачено и обработано.',
  },
  1.7: {
    prompt: 'Освобождение GIL на время блокирующего системного ввода/вывода в C-extension:',
    codePrefix: 'Py_',
    codeSuffix: '_ALLOW_THREADS  # Освобождение GIL',
    options: ['BEGIN', 'SET', 'ENABLE', 'START'],
    correct: 'BEGIN',
    explain: 'Макрос Py_BEGIN_ALLOW_THREADS временно отпускает GIL перед блокирующим вызовом I/O.',
  },
  1.8: {
    prompt: 'Конкурентный запуск нескольких задач с получением упорядоченного результата:',
    codePrefix: 'results = await asyncio.',
    codeSuffix: '(*tasks)  # Конкурентный запуск',
    options: ['wait', 'gather', 'run', 'create_task'],
    correct: 'gather',
    explain: 'asyncio.gather(*tasks) запускает переданные задачи конкурентно и возвращает список ответов.',
  },
  1.9: {
    prompt: 'Отключение динамического __dict__ экземпляра для радикальной экономии RAM:',
    codePrefix: '__',
    codeSuffix: '__ = ("x", "y")  # Фиксация дескрипторов атрибутов',
    options: ['slots', 'all', 'dict', 'fields'],
    correct: 'slots',
    explain: '__slots__ резервирует статический массив указателей в CPython struct вместо словаря.',
  },
};

export function buildTapToFillExerciseHTML(activeK, skillId) {
  const uPrefix = String(skillId || '').slice(0, 3);
  const ex = TAP_TO_FILL_EXERCISES[skillId] || TAP_TO_FILL_EXERCISES[uPrefix] || TAP_TO_FILL_EXERCISES['1.1'];
  const exKey = 'tap_ex_' + skillId;
  const curVal = uiSession.tapExState ? uiSession.tapExState[exKey] : null;
  const isDone = curVal === ex.correct;
  const chipsHTML = ex.options
    .map((opt) => {
      const cls = curVal === opt ? `tap-chip ${isDone ? 'selected-correct' : 'selected-wrong'}` : 'tap-chip';
      return `<button type="button" class="${cls}" data-tap-chip-val="${escapeHtmlStr(opt)}" data-tap-chip-key="${exKey}" data-tap-chip-correct="${escapeHtmlStr(ex.correct)}">${escapeHtmlStr(opt)}</button>`;
    })
    .join('');

  return `
    <div class="tap-chip-card u-mt-10">
      <div class="topic-badge u-mb-6">Zero-Keyboard Scaffolding · Интерактив</div>
      <p style="font-size:.88rem;line-height:1.48;margin-bottom:8px;color:var(--ink);">${ex.prompt}</p>
      <div class="tap-code-slot-container" style="margin:8px 0;">
        <code>${ex.codePrefix}<span class="tap-code-slot ${curVal ? (isDone ? 'filled selected-correct' : 'filled selected-wrong') : 'empty'}">${curVal ? escapeHtmlStr(curVal) : '[ ? ]'}</span>${ex.codeSuffix}</code>
      </div>
      <div class="tap-chips-bank-label">Банк токенов (тапни для выбора):</div>
      <div class="tap-chips-row">${chipsHTML}</div>
      ${
        curVal
          ? `<div class="bottom-sheet-correct c-tap-feedback${isDone ? ' is-done' : ''}">
          <span class="c-tap-feedback-txt${isDone ? ' is-done' : ''}">${isDone ? '✓ Верно!' : '✕ Попробуй другой токен.'} ${ex.explain}</span>
        </div>`
          : ''
      }
    </div>`;
}

export function buildSprintFinishCelebrationHTML(cel) {
  if (!cel) return '';

  const isAlreadyRead = Boolean(cel.wasAlreadyRead || (state.readNotes && state.readNotes.includes(cel.kid)));

  const xpBadge = '';

  const noteObj = ALL_NOTES_COMBINED[cel.kid] || {};

  const rawTitle = (noteObj && noteObj.title) || cel.kid || 'Тема';

  const cleanTitle = rawTitle.replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();

  let nextKid = null;

  try {
    const sk = pySkillViewState && pySkillViewState.sid ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null;

    if (sk && sk.kIds) {
      const idx = sk.kIds.indexOf(cel.kid);

      if (idx >= 0 && idx + 1 < sk.kIds.length) {
        nextKid = sk.kIds[idx + 1];
      }
    }
  } catch (e) {
    logRuntimeWarning('ui/zen_ide', e);
  }

  const nextBtnHTML = nextKid
    ? `

    <button type="button" class="btn-glass-emerald btn-lg" style="width:100%;max-width:380px;justify-content:center;margin-bottom:8px;" data-py-select-k="${nextKid}" data-dismiss-celebration>📖 Продолжить чтение конспектов ➔</button>

    <button type="button" class="btn btn-ghost u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Перейти к карточкам</button>

  `
    : `

    <button type="button" class="btn-glass-emerald btn-lg u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Закрепить на карточках ➔</button>

  `;

  return `

    <div class="celebration-modal-overlay c-cel-modal-overlay">
      <div class="sprint-finish-card c-sprint-finish-card">

        <div class="sprint-finish-orb" style="font-size:2.2rem;margin-bottom:6px;">✨</div>

        <div class="cocoon-focus-eyebrow u-mb-6">Конспект закреплён${xpBadge}</div>

        <h2 style="font-size:1.35rem;margin-bottom:8px;">«${escapeHtmlStr(cleanTitle)}» ${isAlreadyRead ? 'повторён' : 'усвоен'}!</h2>

        <p class="meta" style="max-width:440px;margin:0 auto 14px;font-size:.9rem;">Отличный темп! Закрепи изученное или переходи к следующей теме:</p>

        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-top:14px;">

          ${nextBtnHTML}

        </div>

      </div>

    </div>`;
}

export function getStepDefaultScratchpadCode(activeK, sid, curStep, stepIdx) {
  if (curStep && curStep.html) {
    const m = curStep.html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/i);

    if (m && m[1]) {
      const raw = m[1]
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .trim();

      const lines = raw.split('\n');

      if (lines.length >= 1 && lines.length <= 15 && !/^(SELECT|INSERT|docker|git)/i.test(lines[0])) {
        return raw;
      }
    }
  }

  if (/1\.1\.[1-4]|К-00[1-4]/.test(String(sid) + ' ' + String(activeK))) {
    if (stepIdx === 0 || stepIdx === 1) {
      return `# Быстрый эксперимент со списками (Шаг ${stepIdx + 1})\nitems = [1, 2, 3, 4, 5]\nitems.append(6)\nprint("Список:", items, "Срез:", items[1:4])`;
    } else if (stepIdx === 2) {
      return `# Быстрый эксперимент со словарем (Шаг 3)\nuser = {"id": 42, "role": "admin"}\nprint("Ключи:", list(user.keys()), "Значения:", list(user.values()))`;
    } else if (stepIdx === 3) {
      return `# Быстрый эксперимент с множеством (Шаг 4)\na = {1, 2, 3}\nb = {3, 4, 5}\nprint("Пересечение:", a & b, "Объединение:", a | b)`;
    }
  }

  const cleanNoteTitle =
    ALL_NOTES_COMBINED[activeK] && ALL_NOTES_COMBINED[activeK].title
      ? ALL_NOTES_COMBINED[activeK].title.replace(/^К-\d+\s*[:·•-]\s*/i, '').trim()
      : '';

  const topicLabel = cleanNoteTitle ? `«${cleanNoteTitle}»` : 'теории';

  return `# Проверь идею из конспекта ${topicLabel} (Шаг ${stepIdx + 1})\nitems = [10, 20, 30]\nprint("Длина:", len(items), "Первый элемент:", items[0])`;
}

function buildSliceAnatomyWidgetHTML() {
  return `
    <div class="slice-anatomy-widget">
      <div class="slice-anatomy-header"><span>📐 Анатомия среза [start:stop:step]</span><span class="slice-step-badge">step = -1 (реверс)</span></div>
      <div class="slice-grid">
        <div class="slice-col"><span class="slice-pos-idx">0</span><span class="slice-cell">1</span><span class="slice-neg-idx">-5</span></div>
        <div class="slice-col"><span class="slice-pos-idx">1</span><span class="slice-cell">2</span><span class="slice-neg-idx">-4</span></div>
        <div class="slice-col"><span class="slice-pos-idx">2</span><span class="slice-cell">3</span><span class="slice-neg-idx">-3</span></div>
        <div class="slice-col"><span class="slice-pos-idx">3</span><span class="slice-cell">4</span><span class="slice-neg-idx">-2</span></div>
        <div class="slice-col"><span class="slice-pos-idx">4</span><span class="slice-cell">5</span><span class="slice-neg-idx">-1</span></div>
      </div>
      <div class="slice-flow-cue">⟵ Обход справа налево от конца списка: original[::-1]</div>
    </div>`;
}

function extractTaskQuickTokens(sol) {
  const tokens = [];
  if (sol) {
    if (sol.includes('[::-1]')) tokens.push('[::-1]');
    (sol.match(/\[[^\]]+\]/g) || []).forEach((sm) => {
      if (sm.length <= 16 && !sm.includes(',') && !tokens.includes(sm)) tokens.push(sm);
    });
    (sol.match(/\.[a-zA-Z_][a-zA-Z0-9_]*\(\)/g) || []).forEach((mm) => {
      if (!tokens.includes(mm)) tokens.push(mm);
    });
  }
  if (tokens.length === 0) tokens.push('[::-1]', 'original', 'reversed()', 'list()');
  return Array.from(new Set(tokens)).slice(0, 5);
}

export function buildTaskSpecDetails(tObj) {
  if (!tObj) return { ioCard: '', quickTokens: [] };
  const canonicalEx = buildCanonicalExamplesHTML(tObj, String(tObj.desc || ''));
  if (canonicalEx) return { ioCard: canonicalEx, quickTokens: [], sliceVisual: '' };

  let inputVal = '';
  let outputVal = '';
  const desc = String(tObj.desc || '');
  const sol = String(tObj.solution || '');

  const printCommentMatch = sol.match(/print\([^)]+\)\s*#\s*([^\n]+)/);
  const commentMatch = sol.match(
    /#\s*(?:Результат|Вывод|Output|Реверс|Пример|Expected|Ожидание)?\s*[:=-]?\s*([[{"'\d].*)$/m
  );
  if (printCommentMatch && printCommentMatch[1]) outputVal = printCommentMatch[1].trim();
  else if (commentMatch && commentMatch[1]) outputVal = commentMatch[1].trim();

  const inputAssignMatch = sol.match(
    /(?:original|numbers|nums|items|data|lst|s|text|a|b|val)\s*=\s*([[{"'\d].*?)(?:\n|$)/
  );
  if (inputAssignMatch && inputAssignMatch[1]) inputVal = inputAssignMatch[1].trim().replace(/#.*$/, '').trim();

  if (!inputVal && !outputVal) {
    if (/реверс|срез|\[::-1\]/i.test(tObj.title + ' ' + desc)) {
      inputVal = '[1, 2, 3, 4, 5]';
      outputVal = '[5, 4, 3, 2, 1]';
    } else if (/join|inner join/i.test(tObj.title)) {
      inputVal = 'users JOIN orders';
      outputVal = 'id, name, order_id';
    }
  }

  let ioCard = '';
  let sliceVisual = '';
  if (inputVal || outputVal) {
    if (/реверс|\[::-1\]|reverse/i.test(tObj.title + ' ' + desc) || (sol && sol.includes('[::-1]'))) {
      sliceVisual = buildSliceAnatomyWidgetHTML();
    }
    ioCard =
      inputVal && outputVal
        ? `<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Поток данных (I/O Flow)</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">Вход</span><span class="df-val input-val">${escapeHtmlStr(inputVal)}</span></div><div class="df-arrow">➔</div><div class="df-box"><span class="df-label">Ожидание (результат)</span><span class="df-val">${escapeHtmlStr(outputVal)}</span></div></div></div>${sliceVisual}`
        : `<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Контракт задачи</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">${inputVal ? 'Входные данные' : 'Ожидаемый результат'}</span><span class="df-val">${escapeHtmlStr(inputVal || outputVal)}</span></div></div></div>${sliceVisual}`;
  }
  return { ioCard, quickTokens: extractTaskQuickTokens(sol), sliceVisual };
}

/* =========================================================================
   CANONICAL UNIFIED ZEN IDE COMPONENT (DRY Single Source of Truth)
   ========================================================================= */

export function buildSocraticDiffHTML(rawOutput) {
  const runReport = arguments.length > 1 ? arguments[1] : null;
  const rep =
    runReport ||
    (uiSession.ideRunReportsByOutput && rawOutput ? uiSession.ideRunReportsByOutput[String(rawOutput).trim()] : null) ||
    null;
  if (rep && rep.error) {
    const er = rep.error;
    const passedCases = Array.isArray(rep.cases) ? rep.cases.filter((c) => c && c.status === 'pass') : [];
    const passedHtml =
      passedCases.length > 0
        ? `<div class="ide-case-list">${passedCases
            .slice(0, 4)
            .map((c) => {
              const valPart =
                c.op === 'bool'
                  ? ''
                  : `<span class="ide-case-arrow">→</span><span class="ide-case-val">${escapeHtmlStr(c.actual || c.expected || '')}</span>`;
              return `<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${escapeHtmlStr(c.expr || 'Проверка')}</span>${valPart}</span></div>`;
            })
            .join('')}</div>`
        : '';

    let cardInner = '';
    if (er.phase === 'assert') {
      const isStruct = !!er.structural;
      const diagText = er.diagnosis || er.rawMsg || 'Результат не совпал с ожидаемым.';
      const exprRow =
        !isStruct && er.expr
          ? `<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">Проверка:</span>${escapeHtmlStr(er.expr)}</div>`
          : '';
      let diffHtml = '';
      if (!isStruct && er.op && er.op !== 'bool') {
        const typeMismatch =
          er.actualType &&
          er.expectedType &&
          er.actualType !== er.expectedType &&
          !(er.op === 'in' || er.op === 'not in');
        const userLabel = er.op === 'in' || er.op === 'not in' ? '− Ваш результат' : '− Ваш результат';
        const expLabel =
          er.op === 'in' ? '+ Должно содержать' : er.op === 'not in' ? '+ Не должно содержать' : '+ Ожидалось';
        const userVal = er.op === 'in' || er.op === 'not in' ? er.expected || '' : er.actual || '';
        const expVal = er.op === 'in' || er.op === 'not in' ? er.actual || '' : er.expected || '';
        const uTypeBadge = typeMismatch ? `<span class="ide-diff-type">${escapeHtmlStr(er.actualType)}</span>` : '';
        const eTypeBadge = typeMismatch ? `<span class="ide-diff-type">${escapeHtmlStr(er.expectedType)}</span>` : '';
        diffHtml = `
          <div class="ide-diff-grid">
            <div class="ide-diff-col ide-diff-col--user">
              <div class="ide-diff-k"><span>${userLabel}</span>${uTypeBadge}</div>
              <code class="ide-diff-v">${escapeHtmlStr(userVal)}</code>
            </div>
            <div class="ide-diff-col ide-diff-col--exp">
              <div class="ide-diff-k"><span>${expLabel}</span>${eTypeBadge}</div>
              <code class="ide-diff-v">${escapeHtmlStr(expVal)}</code>
            </div>
          </div>`;
      }
      cardInner = `
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${isStruct ? 'Структура решения' : 'Тест не пройден'}</span>
        </div>
        <div class="ide-fail-diag">${escapeHtmlStr(diagText)}</div>
        ${exprRow}
        ${diffHtml}
      `;
    } else {
      const lineBadge = er.lineno ? ` · строка ${er.lineno}` : '';
      const testRow = er.testLine
        ? `<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">При проверке:</span>${escapeHtmlStr(er.testLine)}</div>`
        : '';
      let codeSnippet = '';
      if (er.codeLine) {
        const lnPrefix = er.lineno ? `${String(er.lineno).padStart(2, ' ')} | ` : '   | ';
        let caretLine = '';
        if (er.col && er.col > 0) {
          caretLine = '\n' + ' '.repeat(lnPrefix.length + Math.max(0, er.col - 1)) + '^';
        }
        codeSnippet = `<pre class="ide-fail-code">${escapeHtmlStr(lnPrefix + er.codeLine + caretLine)}</pre>`;
      }
      const showRaw = er.rawMsg && er.rawMsg !== er.diagnosis && !String(er.diagnosis || '').includes(er.rawMsg);
      cardInner = `
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${escapeHtmlStr((er.excType || 'Ошибка') + lineBadge)}</span>
        </div>
        <div class="ide-fail-diag">${escapeHtmlStr(er.diagnosis || er.rawMsg || 'Ошибка выполнения кода.')}</div>
        ${testRow}
        ${codeSnippet}
        ${showRaw ? `<div class="ide-fail-raw">${escapeHtmlStr(er.excType + ': ' + er.rawMsg)}</div>` : ''}
      `;
    }
    const stdoutHtml = rep.stdout
      ? `<div class="ide-stdout-box"><div class="ide-stdout-k">Вывод print()</div><pre>${escapeHtmlStr(rep.stdout)}</pre></div>`
      : '';
    return `${passedHtml}<div class="ide-fail-card">${cardInner}</div>${stdoutHtml}`;
  }

  if (!rawOutput) return '';
  const str = String(rawOutput);
  const assertMatch = str.match(/assert\s+(.+?)\s*==\s*([^\n,]+)/);
  if (assertMatch) {
    const userVal = assertMatch[1].trim();
    const expVal = assertMatch[2].trim();
    return `
      <div class="ide-diff-grid u-mt-6">
        <div class="ide-diff-col ide-diff-col--user">
          <div class="ide-diff-k"><span>− Ваш результат</span></div>
          <code class="ide-diff-v">${escapeHtmlStr(userVal)}</code>
        </div>
        <div class="ide-diff-col ide-diff-col--exp">
          <div class="ide-diff-k"><span>+ Ожидалось</span></div>
          <code class="ide-diff-v">${escapeHtmlStr(expVal)}</code>
        </div>
      </div>
    `;
  }
  return `<div class="ide-fail-card"><div class="ide-fail-diag" style="white-space:pre-wrap;font-family:var(--font-m, monospace);font-size:0.78rem;">${escapeHtmlStr(str)}</div></div>`;
}

export function closeTechCheatModal() {
  const el = document.getElementById('ti-cheat-backdrop');
  if (el) el.remove();
  if (runtimeCache.tiCheatEscHandler) {
    document.removeEventListener('keydown', runtimeCache.tiCheatEscHandler);
    runtimeCache.tiCheatEscHandler = null;
  }
}

export function formatWholeStepHtml(stepObj, decorateFn) {
  if (!stepObj) return '';
  const fn = decorateFn instanceof Function ? decorateFn : (h) => h;
  const bodyHtml = fn(String(stepObj.html || '')).trim();
  const titleStr = String(stepObj.title || '').trim();
  if (titleStr && !/^<h[1-5]\b/i.test(bodyHtml)) {
    return `<h3 class="ide-note-step-heading" style="margin:0 0 10px;font-size:1.04rem;font-weight:800;">${escapeHtmlStr(titleStr)}</h3>\n${bodyHtml}`;
  }
  return bodyHtml;
}

// Единый детерминированный резолвер параграфа по явному SSOT (noteId + noteStepIndex), без рантайм-эвристики
export function _resolveExactNoteStepIndex(steps, itemObj, opts) {
  const list = Array.isArray(steps) ? steps : [];
  if (list.length <= 1) return { stepIdx: 0, score: list.length ? 1 : 0, exact: true };
  const cfg = opts || {};
  if (itemObj && Number.isInteger(itemObj.noteStepIndex) && itemObj.noteStepIndex >= 0) {
    const targetNoteId = itemObj.noteId || '';
    const targetIdx = itemObj.noteStepIndex;
    const hasSourceMeta = list.some(
      (s) => s && typeof s.sourceNoteId === 'string' && Number.isInteger(s.sourceStepIndex)
    );
    if (hasSourceMeta && targetNoteId) {
      const exactPos = list.findIndex((s) => s && s.sourceNoteId === targetNoteId && s.sourceStepIndex === targetIdx);
      if (exactPos >= 0) return { stepIdx: exactPos, score: 999, exact: true };
    } else if ((!cfg.noteId || !targetNoteId || cfg.noteId === targetNoteId) && targetIdx < list.length) {
      return { stepIdx: targetIdx, score: 999, exact: true };
    }
  }
  return { stepIdx: 0, score: 0, exact: false };
}

export function selectBestNoteStepForTask(steps, taskObj, opts) {
  return _resolveExactNoteStepIndex(steps, taskObj, opts);
}

export function _resolveTaskObjectById(taskId) {
  if (taskId === null || typeof taskId === 'undefined' || taskId === '') return null;
  let tObj = null;
  if (IDE_TASKS_BY_ID) {
    tObj = IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null;
  }
  if (!tObj && Array.isArray(HR_PRACTICE_TASKS)) {
    tObj = HR_PRACTICE_TASKS.find((t) => t && String(t.id) === String(taskId)) || null;
  }
  if (!tObj && MODULE_BOSS_TASKS) {
    tObj = Object.values(MODULE_BOSS_TASKS).find((t) => t && String(t.id) === String(taskId)) || null;
  }
  return tObj;
}

export function selectBestNoteStepForCard(steps, cardObj, opts) {
  return _resolveExactNoteStepIndex(steps, cardObj, opts);
}

export function openTechCheatModal(stageId, theoryIdx, taskId) {
  const st = Array.isArray(TECH_INTERVIEW_STAGES) ? TECH_INTERVIEW_STAGES.find((s) => s && s.id === stageId) : null;
  if (!st || !Array.isArray(st.cheatsheet) || !st.cheatsheet[theoryIdx]) return;

  const tObj =
    taskId && IDE_TASKS_BY_ID ? IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null : null;

  const getSteps = (cItem) => {
    const resolvedSteps = resolveTechTheorySteps(cItem);
    if (Array.isArray(resolvedSteps) && resolvedSteps.length > 0) {
      return resolvedSteps.filter((s) => s && (s.html || s.title));
    }
    const fallbackHtml = formatTechCardRichHTML(cItem.detail || '');
    return [{ title: cItem.title || '', html: fallbackHtml }];
  };

  let chosenIdx = theoryIdx;
  let item = st.cheatsheet[chosenIdx];
  let steps = getSteps(item);
  let pick = selectBestNoteStepForTask(steps, tObj);

  if (tObj && !pick.exact && st.cheatsheet.length > 1) {
    let bestAltIdx = chosenIdx;
    let bestAltSteps = steps;
    let bestAltPick = pick;
    st.cheatsheet.forEach((candItem, idx) => {
      {
        if (idx === theoryIdx || !candItem) return;
        const candSteps = getSteps(candItem);
        const candPick = selectBestNoteStepForTask(candSteps, tObj);
        if (
          (candPick.exact && !bestAltPick.exact) ||
          (candPick.exact === bestAltPick.exact && candPick.score > bestAltPick.score)
        ) {
          bestAltIdx = idx;
          bestAltSteps = candSteps;
          bestAltPick = candPick;
        }
      }
    });
    if (bestAltPick.exact || (pick.score <= 0 && bestAltPick.score > 0)) {
      chosenIdx = bestAltIdx;
      item = st.cheatsheet[chosenIdx];
      steps = bestAltSteps;
      pick = bestAltPick;
    }
  }

  const decorateFn = decorateCodeBlocksWithRunBtn ? decorateCodeBlocksWithRunBtn : (h) => h;
  const focusStepIdx = Math.max(0, Math.min(steps.length - 1, pick.stepIdx || 0));
  const focusedStepHtml = formatWholeStepHtml(steps[focusStepIdx], decorateFn);
  const fullStepsHtml =
    steps.length > 1
      ? steps
          .map((s, idx) => {
            const isFocus = idx === focusStepIdx;
            return `
          <div ${isFocus ? 'id="ide-note-modal-focus-step" ' : ''}class="${isFocus ? 'ide-note-focus-step ' : ''}c-ide-step-row${idx > 0 ? ' c-ide-step-row--sep' : ''}">
            <div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${idx + 1} из ${steps.length}${isFocus ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</div>
            <div class="lesson-theory">${formatWholeStepHtml(s, decorateFn)}</div>
          </div>
        `;
          })
          .join('')
      : focusedStepHtml;

  openFloatingTheoryModal({
    kicker:
      steps.length > 1
        ? `${st.shortTitle || st.title || 'Техсобес'} · параграф ${chosenIdx + 1} · шаг ${focusStepIdx + 1} из ${steps.length}`
        : `${st.shortTitle || st.title || 'Техсобес'} · параграф ${chosenIdx + 1}`,
    title: item.title || 'Конспект параграфа',
    excerptHtml: focusedStepHtml,
    fullHtml: fullStepsHtml,
    hasMore: steps.length > 1,
    excerptPillText: 'Нужный параграф для решения',
    expandLabel: 'Показать весь конспект',
    collapseLabel: 'Свернуть до нужного параграфа',
    focusStepSelector: '#ide-note-modal-focus-step',
  });
}

function bindFloatingModalControlsAndDrag(backdrop, panel, mem) {
  const pinBtn = panel.querySelector('[data-ti-cheat-pin]');
  const closeBtn = panel.querySelector('[data-ti-cheat-close]');
  const header = panel.querySelector('.ti-cheat-float__header');

  pinBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    mem.pinned = !mem.pinned;
    backdrop.classList.toggle('is-pinned', mem.pinned);
    panel.classList.toggle('is-pinned', mem.pinned);
    pinBtn.classList.toggle('is-active', mem.pinned);
    const pinTitle = mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора';
    pinBtn.title = pinTitle;
    pinBtn.setAttribute('aria-label', pinTitle);
    pinBtn.setAttribute('aria-pressed', mem.pinned ? 'true' : 'false');
  });
  closeBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    closeTechCheatModal();
  });
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop && !mem.pinned) closeTechCheatModal();
  });

  runtimeCache.tiCheatEscHandler = (ev) => {
    if (ev.key === 'Escape' && !mem.pinned) closeTechCheatModal();
  };
  document.addEventListener('keydown', runtimeCache.tiCheatEscHandler);

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;
  header.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('button')) return;
    dragging = true;
    const r = panel.getBoundingClientRect();
    startX = ev.clientX;
    startY = ev.clientY;
    origLeft = r.left;
    origTop = r.top;
    if (header.setPointerCapture) header.setPointerCapture(ev.pointerId);
  });
  header.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const w = panel.offsetWidth || 320;
    const maxL = Math.max(8, (window.innerWidth || 1280) - Math.min(w, 120));
    const maxT = Math.max(8, (window.innerHeight || 800) - 56);
    const nextL = Math.max(8 - w + 120, Math.min(maxL, origLeft + (ev.clientX - startX)));
    const nextT = Math.max(8, Math.min(maxT, origTop + (ev.clientY - startY)));
    panel.style.left = nextL + 'px';
    panel.style.top = nextT + 'px';
    mem.left = nextL;
    mem.top = nextT;
  });
  const stopDrag = () => {
    dragging = false;
  };
  header.addEventListener('pointerup', stopDrag);
  header.addEventListener('pointercancel', stopDrag);
}

export function openFloatingTheoryModal(opts) {
  const cfg = opts || {};
  closeTechCheatModal();

  const mem =
    runtimeCache.tiCheatFloatState || (runtimeCache.tiCheatFloatState = { pinned: false, left: null, top: null });
  const showExcerptFirst = Boolean(cfg.hasMore && cfg.excerptHtml);

  const backdrop = document.createElement('div');
  backdrop.id = 'ti-cheat-backdrop';
  backdrop.className = 'ti-cheat-backdrop' + (mem.pinned ? ' is-pinned' : '');

  const panel = document.createElement('div');
  panel.className = 'ti-cheat-float' + (mem.pinned ? ' is-pinned' : '');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', cfg.title || 'Конспект параграфа');

  const pillText = cfg.excerptPillText || 'Нужный параграф для решения';
  const expandLabel = cfg.expandLabel || 'Показать весь конспект';
  const collapseLabel = cfg.collapseLabel || 'Свернуть до нужного параграфа';
  const bodyInitialHtml = showExcerptFirst
    ? `<div class="ide-note-excerpt-pill">${escapeHtmlStr(pillText)}</div><div data-ti-cheat-view="excerpt">${cfg.excerptHtml}</div><div data-ti-cheat-view="full" class="u-hidden">${cfg.fullHtml}</div><button type="button" class="ide-note-expand-btn" data-ti-cheat-toggle-full="1"><span>${escapeHtmlStr(expandLabel)}</span><span>▾</span></button>`
    : cfg.fullHtml || '';

  renderTrustedHtml(
    panel,
    `<div class="ti-cheat-float__header" title="Потяните, чтобы переместить окно">
      <div class="ti-cheat-float__title-wrap">
        <div class="ti-cheat-float__kicker">${escapeHtmlStr(cfg.kicker || 'Конспект')}</div>
        <div class="ti-cheat-float__title">${escapeHtmlStr(cfg.title || '')}</div>
      </div>
      <div class="ti-cheat-float__actions">
        <button type="button" class="ti-ide-icon-chip ${mem.pinned ? 'is-active' : ''}" data-ti-cheat-pin="1" title="${mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора'}" aria-label="${mem.pinned ? 'Открепить окно' : 'Закрепить поверх редактора'}" aria-pressed="${mem.pinned ? 'true' : 'false'}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
        </button>
        <button type="button" class="ti-ide-icon-chip" data-ti-cheat-close="1" title="Закрыть" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    </div>
    <div class="ti-cheat-float__body lesson-theory">${cfg.headerExtraHtml || ''}${bodyInitialHtml}</div>`
  );

  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);

  const toggleFullBtn = panel.querySelector('[data-ti-cheat-toggle-full]');
  if (toggleFullBtn) {
    let expanded = false;
    toggleFullBtn.setAttribute('data-expanded', '0');
    toggleFullBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      expanded = !expanded;
      toggleFullBtn.setAttribute('data-expanded', expanded ? '1' : '0');
      const exEl = panel.querySelector('[data-ti-cheat-view="excerpt"]');
      const fullEl = panel.querySelector('[data-ti-cheat-view="full"]');
      const pillEl = panel.querySelector('.ide-note-excerpt-pill');
      if (exEl) exEl.style.display = expanded ? 'none' : '';
      if (fullEl) fullEl.style.display = expanded ? '' : 'none';
      if (pillEl) pillEl.style.display = expanded ? 'none' : '';
      renderTrustedHtml(
        toggleFullBtn,
        expanded
          ? `<span>${escapeHtmlStr(collapseLabel)}</span><span>▴</span>`
          : `<span>${escapeHtmlStr(expandLabel)}</span><span>▾</span>`
      );
      if (expanded && cfg.focusStepSelector) {
        const el = panel.querySelector(cfg.focusStepSelector);
        if (el && el.scrollIntoView) {
          try {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (_e) {
            logRuntimeWarning('ui/zen_ide', _e);
          }
        }
      }
    });
  }

  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const rect = panel.getBoundingClientRect();
  panel.style.left =
    (typeof mem.left === 'number'
      ? Math.max(8, Math.min(vw - rect.width - 8, mem.left))
      : Math.max(12, Math.round(vw - rect.width - 24))) + 'px';
  panel.style.top =
    (typeof mem.top === 'number'
      ? Math.max(8, Math.min(vh - 80, mem.top))
      : Math.max(16, Math.round((vh - rect.height) * 0.18))) + 'px';

  bindFloatingModalControlsAndDrag(backdrop, panel, mem);
}

function bindIdeNoteRefTabs(validNoteRefs, noteId, taskId) {
  const modalPanel = document.querySelector('#ti-cheat-backdrop .ti-cheat-float');
  if (!modalPanel) return;
  const tabButtons = modalPanel.querySelectorAll('[data-note-ref-tab]');
  const refPanels = modalPanel.querySelectorAll('[data-note-ref-panel]');
  const primaryWrapEls = modalPanel.querySelectorAll(
    '.ide-note-excerpt-pill:not(.ide-note-ref-panel .ide-note-excerpt-pill), [data-ti-cheat-view="excerpt"], [data-ti-cheat-view="full"], [data-ti-cheat-toggle-full]'
  );
  const boostBtn = modalPanel.querySelector('[data-boost-note-cards]');
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const key = btn.getAttribute('data-note-ref-tab');
      tabButtons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (key === 'primary') {
        refPanels.forEach((p) => {
          p.style.display = 'none';
        });
        const toggleBtnEl = modalPanel.querySelector('[data-ti-cheat-toggle-full]');
        const isFullExpanded = Boolean(toggleBtnEl && toggleBtnEl.getAttribute('data-expanded') === '1');
        primaryWrapEls.forEach((el) => {
          {
            const view = el.getAttribute('data-ti-cheat-view');
            if (view === 'full') el.style.display = isFullExpanded ? '' : 'none';
            else if (view === 'excerpt' || el.classList.contains('ide-note-excerpt-pill'))
              el.style.display = isFullExpanded ? 'none' : '';
            else el.style.display = '';
          }
        });
        if (boostBtn) {
          boostBtn.setAttribute('data-boost-note-cards', noteId);
          boostBtn.setAttribute('data-boost-task-id', taskId || '');
          boostBtn.removeAttribute('data-boost-note-step');
          boostBtn.disabled = false;
          boostBtn.textContent = '🃏 Поднять 3 карточки в SRS';
        }
        return;
      }
      const idx = Number(key);
      primaryWrapEls.forEach((el) => {
        el.style.display = 'none';
      });
      refPanels.forEach((p) => {
        p.style.display = Number(p.getAttribute('data-note-ref-panel')) === idx ? '' : 'none';
      });
      const ref = validNoteRefs[idx];
      if (ref) {
        _recordOpenedNoteRef(taskId, ref.noteId, ref.stepIndex);
        if (boostBtn) {
          boostBtn.setAttribute('data-boost-note-cards', ref.noteId);
          boostBtn.setAttribute('data-boost-task-id', '');
          boostBtn.setAttribute(
            'data-boost-note-step',
            String(Number.isInteger(ref.stepIndex) && ref.stepIndex >= 0 ? ref.stepIndex : 0)
          );
          boostBtn.disabled = false;
          boostBtn.textContent = '🃏 Поднять 3 карточки в SRS';
        }
      }
    });
  });
}

export function openIdeNoteModal(noteId, taskId) {
  const noteObj = ALL_NOTES_COMBINED[noteId] || null;
  if (!noteObj) return;
  if (noteObj._stub && globalThis.fetch) {
    const tid = resolveTrackIdForNote(noteId);
    if (tid) {
      ensureTrackLoaded(tid).then((ok) => {
        if (ok) openIdeNoteModal(noteId, taskId);
      });
      return;
    }
  }

  const isTechLesson = techInterviewState && techInterviewState.subView === 'lesson';
  if (!isTechLesson) {
    if (practiceReviewState && practiceReviewState.active) practiceReviewState.usedHelp = true;
    else if (pySkillViewState && pySkillViewState.tab === 'code') pySkillViewState.usedHelp = true;
    else if (practiceHubState) practiceHubState.usedHelp = true;
  }

  let tObj = null;
  if (taskId) {
    tObj = IDE_TASKS_BY_ID[Number(taskId)] || IDE_TASKS_BY_ID[String(taskId)] || null;
    if (!tObj && Array.isArray(HR_PRACTICE_TASKS))
      tObj = HR_PRACTICE_TASKS.find((t) => String(t.id) === String(taskId)) || null;
    if (!tObj && MODULE_BOSS_TASKS)
      tObj = Object.values(MODULE_BOSS_TASKS).find((t) => t && String(t.id) === String(taskId)) || null;
  }

  const allSteps = Array.isArray(noteObj.steps) ? noteObj.steps : [];
  const stepPick = selectBestNoteStepForTask(allSteps, tObj, { noteId });
  const focusStepIdx = Math.max(
    0,
    Math.min(Math.max(0, allSteps.length - 1), tObj && stepPick && stepPick.exact ? stepPick.stepIdx || 0 : 0)
  );
  const focusedStepHtml = allSteps[focusStepIdx]
    ? formatWholeStepHtml(allSteps[focusStepIdx], decorateCodeBlocksWithRunBtn)
    : '';
  const stepsHTML = allSteps
    .map((st, idx) => {
      const isFocus = idx === focusStepIdx;
      return `<div ${isFocus ? 'id="ide-note-modal-focus-step" ' : ''}class="${isFocus ? 'ide-note-focus-step ' : ''}c-ide-step-row${idx > 0 ? ' c-ide-step-row--sep' : ''}"><div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${idx + 1} из ${allSteps.length}${isFocus ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</div><div class="lesson-theory">${formatWholeStepHtml(st, decorateCodeBlocksWithRunBtn)}</div></div>`;
    })
    .join('');

  const srsBoostBannerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.09);margin-bottom:12px;">
      <span style="font-size:0.78rem;color:var(--ink-soft);">Закрепить теорию перед попыткой?</span>
      <button type="button" class="btn btn-ghost" data-boost-note-cards="${escapeHtmlStr(noteId)}" data-boost-task-id="${taskId || ''}" style="min-height:36px;padding:4px 10px;font-size:0.78rem;font-weight:700;">🃏 Поднять 3 карточки в SRS</button>
    </div>`;

  const validNoteRefs =
    tObj && Array.isArray(tObj.noteRefs)
      ? tObj.noteRefs.filter(
          (r) =>
            r &&
            r.noteId &&
            ALL_NOTES_COMBINED[r.noteId] &&
            Array.isArray(ALL_NOTES_COMBINED[r.noteId].steps) &&
            ALL_NOTES_COMBINED[r.noteId].steps[r.stepIndex]
        )
      : [];
  let refTabsHtml = '';
  if (validNoteRefs.length > 0) {
    const tabBtns = [
      `<button type="button" class="ide-note-ref-tab is-active" data-note-ref-tab="primary">1. Основной (${escapeHtmlStr(noteId)})</button>`,
    ];
    validNoteRefs.forEach((r, idx) => {
      tabBtns.push(
        `<button type="button" class="ide-note-ref-tab" data-note-ref-tab="${idx}">${idx + 2}. ${escapeHtmlStr(r.label || ALL_NOTES_COMBINED[r.noteId].title || r.noteId)}</button>`
      );
    });
    const refPanels = validNoteRefs
      .map((r, idx) => {
        const rn = ALL_NOTES_COMBINED[r.noteId];
        return `<div class="ide-note-ref-panel u-hidden" data-note-ref-panel="${idx}"><div class="ide-note-excerpt-pill">${escapeHtmlStr(rn.title || r.noteId)} · Шаг ${r.stepIndex + 1}</div><div class="lesson-theory">${formatWholeStepHtml(rn.steps[r.stepIndex], decorateCodeBlocksWithRunBtn)}</div></div>`;
      })
      .join('');
    refTabsHtml = `<div class="ide-note-ref-tabs" role="tablist">${tabBtns.join('')}</div>${refPanels}`;
  }

  openFloatingTheoryModal({
    kicker:
      allSteps.length > 1 ? `Конспект темы · Параграф ${focusStepIdx + 1} из ${allSteps.length}` : 'Конспект темы',
    title: noteObj.title || 'Конспект',
    excerptHtml: focusedStepHtml,
    fullHtml: stepsHTML,
    hasMore: allSteps.length > 1,
    excerptPillText: 'Нужный параграф для решения',
    expandLabel: 'Показать весь конспект',
    collapseLabel: 'Свернуть до нужного параграфа',
    headerExtraHtml: refTabsHtml + srsBoostBannerHTML,
    focusStepSelector: '#ide-note-modal-focus-step',
  });
  if (validNoteRefs.length > 0) bindIdeNoteRefTabs(validNoteRefs, noteId, taskId);
}

export function closeIdeNoteModal() {
  closeTechCheatModal();
  const m = document.getElementById('ide-note-modal');
  if (m) m.remove();
}

export function boostNoteCardsIntoSrsQueue(noteId, taskId, overrideStepIdx) {
  ensureExtendedState();
  const today = dateIsoKey();
  const nowTs = Date.now();
  const hasOverride = typeof overrideStepIdx === 'number' && Number.isInteger(overrideStepIdx) && overrideStepIdx >= 0;
  const tObj = hasOverride
    ? null
    : _resolveTaskObjectById
      ? _resolveTaskObjectById(taskId)
      : taskId && IDE_TASKS_BY_ID
        ? IDE_TASKS_BY_ID[Number(taskId)]
        : null;
  const targetNoteId =
    !hasOverride && tObj && tObj.noteId && ALL_NOTES_COMBINED[tObj.noteId] ? tObj.noteId : String(noteId || '');
  const targetStepIdx = hasOverride
    ? overrideStepIdx
    : tObj && Number.isInteger(tObj.noteStepIndex) && tObj.noteStepIndex >= 0
      ? tObj.noteStepIndex
      : -1;

  // 1. Точный отбор карточек по SSOT: сначала строго этого параграфа, затем резерв того же конспекта
  const exactStepKeys = [];
  const sameNoteKeys = [];
  if (targetNoteId && ALL_DECKS_COMBINED) {
    const deckIds = Object.keys(ALL_DECKS_COMBINED);
    for (let i = 0; i < deckIds.length; i++) {
      const fid = deckIds[i];
      const deck = ALL_DECKS_COMBINED[fid];
      if (!deck || !Array.isArray(deck.cards)) continue;
      for (let c = 0; c < deck.cards.length; c++) {
        const card = deck.cards[c];
        if (!card || card.noteId !== targetNoteId) continue;
        const ck = fid + ':' + c;
        if (targetStepIdx >= 0 && card.noteStepIndex === targetStepIdx) {
          exactStepKeys.push(ck);
        } else {
          sameNoteKeys.push(ck);
        }
      }
    }
  }

  const orderedKeys = exactStepKeys.concat(sameNoteKeys);
  if (!state.cardSrs || typeof state.cardSrs !== 'object') state.cardSrs = {};
  let boosted = 0;
  for (let i = 0; i < orderedKeys.length && boosted < 3; i++) {
    const ck = orderedKeys[i];
    const cur = state.cardSrs[ck] || {};
    if (cur.dueDate && cur.dueDate <= today && cur.lastReview !== today && Number(cur.lastGrade) === 1) continue;
    state.cardSrs[ck] = Object.assign({}, cur, {
      dueDate: today,
      lastGrade: 1,
      interval: 0,
      lastReview: null,
      reviewedAt: nowTs,
    });
    boosted++;
  }
  state.updatedAt = nowTs;
  if (globalThis.window) {
    runtimeCache.dueCardsQueueMemo = null;
    runtimeCache.srsStatsMemo = null;
    runtimeCache.srsDailyMemo = null;
    runtimeCache.stateRevision = (Number(runtimeCache.stateRevision) || 1) + 1;
  }
  localSaveState(state);
  return boosted;
}

export function _recordOpenedNoteRef(taskId, noteId, stepIdx) {
  if (!taskId || !noteId) return;
  const store = runtimeCache.ideOpenedNoteRefs || (runtimeCache.ideOpenedNoteRefs = {});
  const key = String(taskId);
  if (!store[key]) store[key] = new Set();
  store[key].add(String(noteId) + ':' + (Number.isInteger(stepIdx) ? stepIdx : 0));
}

export function _boostPeekedNoteRefsForTask(taskId, clearAfter) {
  const store = runtimeCache.ideOpenedNoteRefs;
  if (!store || !taskId) return 0;
  const key = String(taskId);
  const set = store[key];
  if (!set || !set.size) return 0;
  let total = 0;
  set.forEach((entry) => {
    {
      const idx = entry.lastIndexOf(':');
      if (idx <= 0) return;
      const nid = entry.slice(0, idx);
      const si = Number(entry.slice(idx + 1));
      try {
        total += boostNoteCardsIntoSrsQueue(nid, null, Number.isInteger(si) && si >= 0 ? si : 0);
      } catch (_e) {
        globalThis.console?.warn?.('[zen-srs]', _e);
      }
    }
  });
  if (clearAfter) delete store[key];
  return total;
}

export function _clearOpenedNoteRefsForTask(taskId) {
  if (runtimeCache.ideOpenedNoteRefs && taskId) {
    delete runtimeCache.ideOpenedNoteRefs[String(taskId)];
  }
}

export function _loadPracticeReviewTaskAt(queue, idx, domain) {
  const list = Array.isArray(queue) ? queue : [];
  const t = list[idx];
  if (!t) {
    practiceReviewState.active = false;
    practiceReviewState.queue = [];
    practiceReviewState.idx = 0;
    practiceReviewState._activeDomain = domain || practiceReviewState.domain || 'all';
    return false;
  }
  practiceReviewState.queue = list;
  practiceReviewState.idx = idx;
  practiceReviewState.active = true;
  practiceReviewState._activeDomain = domain || practiceReviewState.domain || 'all';
  practiceReviewState.codeDraft = getIdeDraft(t.id, t.initialCode);
  practiceReviewState.runStatus = null;
  practiceReviewState.runOutput = '';
  practiceReviewState.hintLevel = 0;
  practiceReviewState.failedAttempts = 0;
  practiceReviewState.usedHelp = false;
  practiceReviewState.lastSrsResult = null;
  return true;
}

// Единый DRY-конструктор встроенного лотка «Тесты + Терминал» для всех Zen IDE экранов
export function buildZenTerminalDrawerHTML(opts) {
  const runStatus = opts.runStatus || null;
  const runOutput = String(opts.runOutput || '');
  const drawerTab = opts.drawerTab === 'stdout' ? 'stdout' : 'tests';
  const drawerCollapsed =
    opts.drawerCollapsed === undefined || opts.drawerCollapsed === null ? !runStatus : !!opts.drawerCollapsed;
  const tabAttr = opts.tabAttr || 'data-zen-drawer-tab';
  const toggleAttr = opts.toggleAttr || 'data-zen-toggle-drawer';
  const dataAttr = opts.dataAttr || 'data-zen-drawer="ide"';
  const isLight = isLightThemeActive();

  const statusDotClass =
    runStatus === 'pass'
      ? 'drawer-status-dot--pass'
      : runStatus === 'fail'
        ? 'drawer-status-dot--fail'
        : runStatus === 'running'
          ? 'drawer-status-dot--running'
          : '';

  const testsTabTitle =
    runStatus === 'pass'
      ? 'Тесты пройдены'
      : runStatus === 'fail'
        ? 'Есть ошибки'
        : runStatus === 'running'
          ? 'Проверка…'
          : drawerCollapsed
            ? 'Тесты · ожидание запуска'
            : 'Тесты';
  const testsTabColor =
    runStatus === 'pass'
      ? isLight
        ? '#5b21b6'
        : '#34d399'
      : runStatus === 'fail'
        ? isLight
          ? '#be123c'
          : '#fb7185'
        : 'inherit';

  const cachedRep =
    opts.runReport ||
    (uiSession.ideRunReportsByOutput && runOutput ? uiSession.ideRunReportsByOutput[runOutput.trim()] : null) ||
    (runStatus === 'pass' && uiSession.ideRunReportsByOutput ? uiSession.ideRunReportsByOutput['__PASS__'] : null) ||
    null;

  let drawerBody = '';
  if (drawerTab === 'stdout') {
    const termText =
      cachedRep && cachedRep.stdout
        ? cachedRep.stdout
        : runOutput || '[Python 3.12 Sandboxed Session]\n>>> Вывод print() появится здесь после запуска.';
    drawerBody = `<pre style="margin:0;font-family:var(--font-m, monospace);font-size:0.78rem;white-space:pre-wrap;color:inherit;">${escapeHtmlStr(termText)}</pre>`;
  } else if (runStatus === 'running') {
    drawerBody = `<div class="test-running-shimmer" style="color:var(--amber);font-size:0.80rem;">⚡ Выполняю проверки в песочнице…</div>`;
  } else if (runStatus === 'pass') {
    const passCases =
      cachedRep && cachedRep.passed && Array.isArray(cachedRep.cases)
        ? cachedRep.cases.filter((c) => c && c.status === 'pass')
        : [];
    const casesListHtml =
      passCases.length > 0
        ? `<div class="ide-case-list">${passCases
            .slice(0, 5)
            .map((c) => {
              const valPart =
                c.op === 'bool'
                  ? ''
                  : `<span class="ide-case-arrow">→</span><span class="ide-case-val">${escapeHtmlStr(c.actual || c.expected || '')}</span>`;
              return `<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${escapeHtmlStr(c.expr || 'Проверка')}</span>${valPart}</span></div>`;
            })
            .join('')}</div>`
        : '';
    const countLabel = passCases.length > 0 ? ` (${passCases.length} из ${passCases.length})` : '';
    drawerBody =
      opts.passHTML ||
      `
      <div class="c-ide-tests-pass">✓ Все тесты пройдены${countLabel}</div>
      <div style="font-size:0.74rem;opacity:0.85;margin-top:2px;">${opts.passSubtitle || 'Задание успешно решено и закреплено.'}</div>
      ${casesListHtml}
      ${opts.passExtraHTML || ''}
    `;
  } else if (runStatus === 'fail') {
    drawerBody =
      opts.failHTML ||
      `
      ${buildSocraticDiffHTML(runOutput)}
      ${opts.failExtraHTML !== undefined ? opts.failExtraHTML : `<div style="margin-top:8px;font-size:0.74rem;color:var(--amber);display:flex;align-items:center;gap:6px;"><span>💡</span> <span>Нужна подсказка? Нажмите иконку лампочки рядом с условием.</span></div>`}
    `;
  } else {
    drawerBody = `<div style="color:var(--ink-muted);font-size:0.78rem;">Готов к проверке. Нажмите «Проверить решение» или Ctrl+Enter.</div>`;
  }

  return `
    <div class="vscode-mini-drawer ${drawerCollapsed ? 'is-collapsed' : ''}" ${dataAttr}>
      <div class="drawer-nav-bar">
        <div class="drawer-tabs-group">
          <button type="button" class="drawer-tab-btn ${drawerTab !== 'stdout' ? 'is-active ' : ''}${runStatus === 'pass' ? 'c-drawer-tab--pass' : runStatus === 'fail' ? 'c-drawer-tab--fail' : 'c-drawer-tab--idle'}" ${tabAttr}="tests">
            <span class="drawer-status-dot ${statusDotClass}"></span>
            <span>${testsTabTitle}</span>
          </button>
          <button type="button" class="drawer-tab-btn ${drawerTab === 'stdout' ? 'is-active' : ''}" ${tabAttr}="stdout">Терминал</button>
        </div>
        ${drawerCollapsed ? '' : `<button type="button" class="drawer-toggle-btn" ${toggleAttr} title="Свернуть терминал">Свернуть</button>`}
      </div>
      <div class="drawer-body-panel${drawerCollapsed ? ' u-is-hidden' : ''}">
        ${drawerBody}
      </div>
    </div>
  `;
}

export function buildSocraticHintsListHTML(hints, hintLevel, opts) {
  const list = Array.isArray(hints) ? hints : [];
  const lvl = Math.max(0, Math.min(Number(hintLevel) || 0, list.length));
  if (lvl === 0) return '';
  const cfg = opts || {};
  const fmt = cfg.formatFn instanceof Function ? cfg.formatFn : (v) => v;
  return list
    .slice(0, lvl)
    .map(
      (h, i) => `
    <div class="socratic-hint ti-socratic-hint">
      <div class="ti-socratic-hint__head">Подсказка ${i + 1} / ${list.length}</div>
      <div>${fmt(h)}</div>
    </div>`
    )
    .join('');
}

export function buildCanonicalExamplesHTML(task, descHTML) {
  if (!task || !Array.isArray(task.examples) || task.examples.length === 0) return '';
  if (/io-flow-block/i.test(String(descHTML || ''))) return '';
  const items = task.examples
    .slice(0, 3)
    .map((ex) => {
      const setupStr = String(ex.setup || '').trim();
      const inStr = String(ex.input !== undefined ? ex.input : ex.in !== undefined ? ex.in : '').trim();
      const outStr = String(ex.output !== undefined ? ex.output : ex.out !== undefined ? ex.out : '').trim();
      const noteStr = String(ex.note || '').trim();
      if (!inStr && !outStr) return '';
      const inLabel = ex.kind === 'sql' ? 'Запрос' : ex.kind === 'var' ? 'Проверка' : 'Вызов';
      const outLabel = ex.kind === 'error' ? 'Ошибка' : 'Результат';
      return `
      <div class="task-io-item">
        ${noteStr ? `<div class="task-io-note">${escapeHtmlStr(noteStr)}</div>` : ''}
        ${setupStr ? `<div class="task-io-line task-io-setup"><span class="task-io-tag">Дано</span><code>${escapeHtmlStr(setupStr)}</code></div>` : ''}
        ${inStr ? `<div class="task-io-line task-io-in"><span class="task-io-tag">${inLabel}</span><code>${escapeHtmlStr(inStr)}</code></div>` : ''}
        ${outStr ? `<div class="task-io-line task-io-out"><span class="task-io-tag">${outLabel}</span><code>${escapeHtmlStr(outStr)}</code></div>` : ''}
      </div>`;
    })
    .filter(Boolean)
    .join('');
  if (!items) return '';
  return `
    <div class="task-io-examples" role="region" aria-label="Примеры входа и выхода">
      <div class="task-io-header">Примеры входа и выхода</div>
      <div class="task-io-list">${items}</div>
    </div>`;
}

export function buildZenEditorTopbarHTML(opts) {
  const cfg = opts || {};
  const barClass = cfg.barClass || 'zen-editor-topbar';
  const filename = cfg.filename || 'solution.py';
  const dotClass = cfg.dotClass || 'zen-editor-file-dot';
  const toolsClass = cfg.toolsClass || 'zen-editor-top-tools';
  const kbdClass = cfg.kbdClass || 'zen-editor-kbd-hint hide-on-mobile';
  const resetBtnClass = cfg.resetBtnClass || 'zen-editor-reset-btn btn-reset-code';
  const resetAttr = cfg.resetAttr || '';
  const resetTitle = cfg.resetTitle || 'Сбросить код к исходному шаблону';
  const resetAria = cfg.resetAriaLabel ? ` aria-label="${escapeHtmlStr(cfg.resetAriaLabel)}"` : '';
  const resetText = cfg.resetLabel !== undefined ? cfg.resetLabel : ' <span>Сбросить</span>';
  const toolsExtra = cfg.toolsExtraHTML || '';
  const nameHTML =
    cfg.customFileHTML ||
    `
    <div class="zen-editor-filename">
      <span class="${dotClass}"></span>
      <span>${escapeHtmlStr(filename)}</span>
    </div>`;
  return `
    <div class="${barClass}">
      ${nameHTML}
      <div class="${toolsClass}">
        ${toolsExtra}
        <span class="${kbdClass}">Ctrl+Enter</span>
        <button type="button" class="${resetBtnClass}" ${resetAttr} title="${escapeHtmlStr(resetTitle)}"${resetAria}>↺${resetText}</button>
      </div>
    </div>`;
}

export function buildZenEditorFrameHTML(opts) {
  const cfg = opts || {};
  const tag = cfg.tag || 'div';
  const frameClass = cfg.frameClass || 'zen-editor-frame';
  const topbarHTML = buildZenEditorTopbarHTML(cfg);
  const editorBodyHTML = buildCodeEditorWithGutterHTML(
    cfg.editorId || 'py-skill-editor',
    cfg.codeDraft || '',
    cfg.minHeight || 270,
    null,
    true
  );
  const drawerHTML = cfg.drawerHTML || '';
  const afterDrawerHTML = cfg.afterDrawerHTML || '';
  return `
    <${tag} class="${frameClass}">
      ${topbarHTML}
      ${editorBodyHTML}
      ${drawerHTML}
      ${afterDrawerHTML}
    </${tag}>`;
}

export function buildCanonicalIdeDockHTML(opts) {
  const cfg = opts || {};
  if (cfg.customDockHTML) return cfg.customDockHTML;
  const isPassed = !!cfg.isPassed;
  const runAttr = cfg.runAttr || '';
  const runStatus = cfg.runStatus || null;
  const isRunning = runStatus === 'running';
  const nextAttr = cfg.nextAttr || '';
  const nextLabel = cfg.nextLabel || 'Далее';
  const nextDisabled = cfg.nextDisabled ? ' disabled' : '';
  const nextBtnHTML = nextAttr
    ? `<button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec ${nextAttr}${nextDisabled}><span>${escapeHtmlStr(nextLabel)}</span></button>`
    : '';
  const passedTopHTML = cfg.passedTopHTML || '';

  if (isPassed) {
    if (cfg.passedDockHTML) return cfg.passedDockHTML;
    return `
      <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
        ${passedTopHTML}
        <div class="ti-ide-dock" ${!nextBtnHTML ? 'u-grid-1' : ''}">
          <button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec u-flex-1" ${runAttr}>
            <span>${isRunning ? 'Проверяю...' : 'Проверить снова'}</span>
          </button>
          ${nextBtnHTML}
        </div>
      </div>`;
  }
  return `
    <div class="ti-ide-dock ${!nextBtnHTML ? 'u-grid-1' : ''}">
      <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" ${runAttr}>
        <span>${isRunning ? 'Проверяю...' : 'Проверить решение'}</span>
      </button>
      ${nextBtnHTML}
    </div>`;
}

export function buildCanonicalIdeSplitHTML(opts) {
  const cfg = opts || {};
  const socraticHints = Array.isArray(cfg.socraticHints) ? cfg.socraticHints : [];
  const hintLevel = Number(cfg.hintLevel) || 0;
  const hintAttr = cfg.hintAttr || '';
  const noteBtnAttr = cfg.noteBtnAttr || '';
  const noteBtnTitle = cfg.noteBtnTitle || 'Открыть конспект темы';
  const stageBadgeHTML = cfg.stageBadgeHTML || '';
  const isSolved = !!cfg.isSolved;
  const topRightExtraHTML = cfg.topRightExtraHTML || '';
  const topRowHTML =
    isSolved || stageBadgeHTML || topRightExtraHTML
      ? `<div class="ti-ide-spec-top" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
         <div class="u-inline-row u-gap-8 u-wrap">${stageBadgeHTML}</div>
         <div class="u-inline-row u-gap-8 u-wrap">
           ${isSolved ? '<span class="ti-ide-spec-badge">✓ Решена</span>' : ''}
           ${topRightExtraHTML}
         </div>
       </div>`
      : '';

  const hasHintChip = socraticHints.length > 0 && hintAttr;
  const hasNoteChip = Boolean(noteBtnAttr);
  const iconClusterHTML =
    hasHintChip || hasNoteChip
      ? `<div class="ti-ide-icon-cluster">
         ${
           hasHintChip
             ? `
           <button type="button" class="ti-ide-icon-chip ${hintLevel > 0 ? 'is-active' : ''}" ${hintAttr} title="Наставник Сократ (${hintLevel}/${socraticHints.length})" aria-label="Наставник Сократ (${hintLevel} из ${socraticHints.length})" ${hintLevel >= socraticHints.length ? 'disabled' : ''}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
           </button>
         `
             : ''
         }
         ${
           hasNoteChip
             ? `
           <button type="button" class="ti-ide-icon-chip" ${noteBtnAttr} title="${escapeHtmlStr(noteBtnTitle)}" aria-label="${escapeHtmlStr(noteBtnTitle)}">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
           </button>
         `
             : ''
         }
       </div>`
      : '';

  const editorFrameHTML = buildZenEditorFrameHTML({
    tag: 'section',
    frameClass: 'zen-editor-frame ti-ide-editor-frame',
    barClass: 'ti-ide-editor-bar',
    customFileHTML: `<span style="display:inline-flex;align-items:center;gap:8px;font-family:var(--font-m);font-size:0.80rem;font-weight:700;color:var(--ink);"><span class="srs-live-status-dot"></span>solution.py</span>`,
    toolsClass: 'ti-ide-editor-tools',
    toolsExtraHTML: cfg.toolsExtraHTML || '',
    kbdClass: 'ti-ide-kbd-hint hide-on-mobile',
    resetBtnClass: 'ti-ide-reset-icon',
    resetAttr: cfg.resetAttr || '',
    resetTitle: 'Сбросить код',
    resetAriaLabel: 'Сбросить код',
    resetLabel: '',
    editorId: cfg.editorId || 'py-skill-editor',
    codeDraft: cfg.codeDraft || '',
    minHeight: cfg.minHeight || 270,
    drawerHTML: cfg.drawerHTML || '',
    afterDrawerHTML: cfg.afterDrawerHTML || '',
  });

  const dockHTML = buildCanonicalIdeDockHTML({
    customDockHTML: cfg.customDockHTML,
    passedDockHTML: cfg.passedDockHTML,
    isPassed: cfg.isPassed,
    runAttr: cfg.runAttr,
    runStatus: cfg.runStatus,
    nextAttr: cfg.nextAttr,
    nextLabel: cfg.nextLabel,
    nextDisabled: cfg.nextDisabled,
    passedTopHTML: cfg.passedTopHTML,
  });

  return `
    ${cfg.mobileSheetHTML || ''}
    <div class="ti-ide-split">
      <div class="ti-ide-col-left">
        <section class="ti-ide-spec-card">
          ${cfg.breadcrumbsHTML || ''}
          ${topRowHTML}
          <div class="ti-ide-head-row">
            <h2 class="ti-ide-spec-title">${escapeHtmlStr(cfg.title || 'Задача')}</h2>
            ${iconClusterHTML}
          </div>
          <div class="ti-ide-spec-desc">${cfg.descHTML || ''}</div>
          ${cfg.examplesHTML || ''}
          ${cfg.leftExtraHTML || ''}
          ${cfg.hintsHTML ? `<div class="ti-ide-socrat-wrap">${cfg.hintsHTML}</div>` : ''}
        </section>
      </div>
      <div class="ti-ide-col-right">
        ${editorFrameHTML}
        ${dockHTML}
      </div>
    </div>`;
}

function buildZenTaskBreadcrumbsHTML(tObj) {
  const skId = String(tObj.skillId || '').trim();
  const sk = skId && PY_SKILLS_BY_ID ? PY_SKILLS_BY_ID[skId] : null;
  let unit = null;
  if (skId && Array.isArray(ALL_UNITS_COMBINED)) {
    unit =
      ALL_UNITS_COMBINED.find((u) => u && Array.isArray(u.skills) && u.skills.some((s) => s && s.id === skId)) || null;
    if (!unit && skId.includes('.')) {
      const uid = skId.split('.').slice(0, 2).join('.');
      unit = ALL_UNITS_COMBINED.find((u) => u && u.id === uid) || null;
    }
  }
  const tier = skId ? getEffectiveSkillTier(skId) || (unit && unit.tier) || 1 : (unit && unit.tier) || 1;
  const shieldSvg =
    '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const cleanUnit = (unit ? String(unit.title || '') : '')
    .replace(/^Юнит\s+[\d.]+\s*[·•–—:-]\s*/i, '')
    .replace(/^Часть\s+[IVX]+\s*[—–-]\s*/i, '')
    .trim();
  const cleanSkill = (sk ? String(sk.title || '') : String(tObj.topic || ''))
    .replace(/^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}|\uFE0F|\s)+/u, '')
    .replace(/^\d+\.\d+(?:\.\d+)?\s*[·•–—:-]?\s*/, '')
    .replace(/^К-\d+\s*[·•–—:-]\s*/i, '')
    .trim();
  const shortSkill = (cleanSkill.split(/\s*[·•–—]\s*|:\s+/)[0] || cleanSkill).trim();
  const showUnit = Boolean(cleanUnit && cleanUnit !== cleanSkill && cleanUnit !== shortSkill);
  const taskUnitsHref = '#' + ((sk && sk.routePrefix) || (unit && unit.routePrefix) || '/path');
  if (!showUnit && !shortSkill) return '';
  return `
    <nav class="srs-note-breadcrumbs zen-task-breadcrumbs" aria-label="Путь задачи" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;font-family:var(--font-d, 'Onest', sans-serif);font-size:0.78rem;line-height:1.4;white-space:normal;overflow:visible;letter-spacing:-0.01em;margin:0 0 10px;padding:0;">
      <a href="${taskUnitsHref}" class="srs-breadcrumb-track u-plat-07" title="К юнитам">${shieldSvg}<span>Эшелон ${tier}</span></a>
      ${showUnit ? `<span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span><a href="${taskUnitsHref}" class="srs-breadcrumb-topic u-plat-08" title="К юнитам: ${escapeHtmlStr(cleanUnit)}">${escapeHtmlStr(cleanUnit)}</a>` : ''}
      ${shortSkill ? `<span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span><span class="srs-breadcrumb-skill u-plat-09" title="${escapeHtmlStr(cleanSkill)}">${escapeHtmlStr(shortSkill)}</span>` : ''}
    </nav>`;
}

function buildZenSolutionCardHTML(tObj, params, runStatus, isZenSurrendered, nextBtnAttr) {
  if (params.context === 'mock' || (runStatus !== 'pass' && !isZenSurrendered)) return '';
  const explanationText = tObj && typeof tObj.explanation === 'string' ? tObj.explanation.trim() : '';
  let cleanSolution = tObj && typeof tObj.solution === 'string' ? tObj.solution.replace(/\r\n/g, '\n').trim() : '';
  if (cleanSolution) {
    const solLines = cleanSolution.split('\n');
    const firstSolLine = solLines[0].trim();
    const titleNorm = String(tObj.title || '')
      .trim()
      .toLowerCase();
    if (
      solLines.length > 1 &&
      firstSolLine.startsWith('#') &&
      titleNorm &&
      firstSolLine
        .replace(/^#+\s*/, '')
        .trim()
        .toLowerCase() === titleNorm
    ) {
      cleanSolution = solLines.slice(1).join('\n').trim();
    }
  }
  if (!cleanSolution && !explanationText) return '';
  const _solNextMatch =
    params.context === 'sprint' ? String(nextBtnAttr || '').match(/data-py-next-task-btn="([^"]+)"/) : null;
  const _solNextHintAttr = _solNextMatch ? `data-rate-next-tid="${escapeHtmlStr(_solNextMatch[1])}"` : '';
  const _solNextLabel =
    params.nextBtnLabel && String(params.nextBtnLabel).trim() ? String(params.nextBtnLabel).trim() : 'Следующая задача';
  const _solFooterHTML =
    isZenSurrendered && runStatus !== 'pass'
      ? `<div class="zen-solution-actions"><button type="button" class="btn btn-zen-sol-again" data-rate-task-srs="${tObj.id}:again" data-rate-ctx="${escapeHtmlStr(params.context || 'sprint')}" ${_solNextHintAttr}>Не знаю</button><button type="button" class="btn btn-zen-sol-next" ${nextBtnAttr}>${escapeHtmlStr(_solNextLabel)}</button></div>`
      : '';
  return `
    <div class="snippet-wrap zen-solution-card" role="region" aria-label="Эталонное решение">
      <div class="code-run-bar zen-solution-bar">
        <span class="zen-solution-title"><span>Эталон решения</span></span>
        ${cleanSolution ? `<button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать эталон">Копировать</button>` : ''}
      </div>
      ${cleanSolution ? `<pre class="zen-solution-pre" data-code-decorated="1"><code>${highlightPythonTokens(escapeHtmlStr(cleanSolution))}</code></pre>` : ''}
      ${explanationText ? `<div class="zen-solution-explain">${formatTaskRichHTML(explanationText)}</div>` : ''}
      ${_solFooterHTML}
    </div>`;
}

function buildZenPassedRateDockHTML(tid, context, runBtnAttr, nextBtnAttr) {
  const isLightMode = isLightThemeActive();
  const ratePromptText =
    context === 'practice_review' ? 'Оцени задачу – и сразу к следующей' : 'Оцени задачу, чтобы перейти дальше';
  const nextHintMatch =
    context === 'sprint' ? String(nextBtnAttr || '').match(/data-py-next-task-btn="([^"]+)"/) : null;
  const nextHintAttr =
    nextHintMatch && nextHintMatch[1] ? `data-rate-next-tid="${escapeHtmlStr(nextHintMatch[1])}"` : '';
  return `
    <div class="zen-rate-dock finish-rating-panel" role="group" aria-label="Оценка сложности задачи">
      <div class="zen-rate-meta"><span>${ratePromptText}</span><button type="button" class="zen-rate-retry-btn" ${runBtnAttr}>Проверить снова</button></div>
      <div class="fc-rate-row note-rate-row rating-buttons-grid u-grid-3">
        <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again u-rate-btn-fail" data-rate-task-srs="${tid}:again" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr}><span class="srs-btn-title rate-label u-title-sm">Сложно</span></button>
        <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good u-rate-btn-ok" data-rate-task-srs="${tid}:good" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr}><span class="srs-btn-title rate-label u-title-sm">Нормально</span></button>
        <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy c-btn-easy" data-rate-task-srs="${tid}:easy" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr} ><span class="srs-btn-title rate-label u-title-sm">Легко</span></button>
      </div>
    </div>`;
}

export function buildUnifiedZenIdeHTML(params) {
  const tObj = params.task || {};
  const tid = tObj.id;
  const editorId = params.editorId || 'py-skill-editor';
  let codeDraft = String(params.codeDraft || '');
  if (codeDraft.includes('\uFFFD')) {
    const sane = codeDraft
      .split('\n')
      .filter((l) => !l.includes('\uFFFD'))
      .join('\n')
      .trim();
    codeDraft = sane || String(tObj.initialCode || '');
  }
  const socraticHints = params.socraticHints || [];
  const hintLevel = params.hintLevel || 0;
  const runStatus = params.runStatus;
  const runOutput = params.runOutput || '';
  const isSolved = !!params.isSolved;
  const context = params.context || 'sprint';
  const nextBtnLabel = (params.nextBtnLabel || 'Следующая задача').replace(/\s*[➔→]+$/u, '');
  const nextBtnAttr = params.nextBtnAttr || `data-py-next-task-btn="${tid}"`;
  const runBtnAttr = params.runBtnAttr || `data-py-run-task="${tid}"`;
  const resetBtnAttr = params.resetBtnAttr || `data-py-reset-task="${tid}"`;
  const hintBtnAttr = params.hintBtnAttr || `data-py-task-hint`;
  const swiperHTML = params.swiperHTML || '';
  const backBtnHTML = params.backBtnHTML || '';
  const drawerTab = params.drawerTab || 'tests';
  const drawerCollapsed =
    params.drawerCollapsed === undefined || params.drawerCollapsed === null ? !runStatus : !!params.drawerCollapsed;
  const accSliceOpen = !!params.accSliceOpen;
  const spec = buildTaskSpecDetails(tObj);

  let cleanDesc = String(tObj.desc || '')
    .replace(/^<p>\s*<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i, '<p>')
    .replace(/^<p>\s*Задание\s*[:.-]?\s*/i, '<p>')
    .replace(/^<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i, '')
    .replace(/^Задание\s*[:.-]?\s*/i, '')
    .trim();
  if (
    /^<p>[\s\S]*<\/p>$/i.test(cleanDesc) &&
    !/<\/p>[\s\S]*<p\b/i.test(cleanDesc) &&
    !/<(?:ul|ol|pre|div|table)\b/i.test(cleanDesc)
  ) {
    cleanDesc = cleanDesc
      .replace(/^<p>/i, '')
      .replace(/<\/p>$/i, '')
      .trim();
  }
  cleanDesc = formatTaskRichHTML(cleanDesc);
  const ioCardHtml = /io-flow-block|io-flow-row|dataflow-card/i.test(cleanDesc) ? '' : spec.ioCard || '';
  const cleanTierLabel =
    String(tObj.tier || 'Уровень 1')
      .replace(/^[^\p{L}\p{N}]+/u, '')
      .trim() || 'Уровень 1';
  const shortNextLabel = /^(?:Следующая задача|К следующему конспекту)/i.test(nextBtnLabel)
    ? 'Далее'
    : String(nextBtnLabel || '').replace(/\s*[➔→]+$/u, '');
  const shownHints = buildSocraticHintsListHTML(socraticHints, hintLevel, { mode: 'count' });
  const taskNoteId = context !== 'mock' ? getTaskCanonicalNoteId(tObj, params.ownerKid) : '';
  const failedAttempts = Number(params.failedAttempts) || 0;
  const showTaskBreadcrumbs = context !== 'mock' && !(context === 'sprint' && editorId === 'py-skill-editor');
  const taskBreadcrumbsHTML = showTaskBreadcrumbs ? buildZenTaskBreadcrumbsHTML(tObj) : '';

  const conditionHTML = `<div class="lesson-theory zen-task-desc"><h3 class="zen-task-title">${escapeHtmlStr(tObj.title || 'Задание')}</h3>${cleanDesc ? `<div>${cleanDesc}</div>` : ''}</div>${ioCardHtml || buildCanonicalExamplesHTML(tObj, cleanDesc)}`;
  const sliceAccordionHTML = spec.sliceVisual
    ? `<div class="zen-accordion ${accSliceOpen ? 'is-open' : ''}" data-zen-accordion="slice"><div class="zen-accordion-header" data-zen-toggle-acc="slice"><span>📐 Анатомия среза <span style="font-family:var(--font-m, monospace);opacity:0.65;font-weight:500;">[start:stop:step]</span></span><span class="acc-meta-right"><span class="acc-icon">${accSliceOpen ? '▲' : '▾'}</span></span></div><div class="zen-accordion-content ${accSliceOpen ? 'u-is-block' : 'u-is-hidden'}">${spec.sliceVisual}</div></div>`
    : '';
  const miniDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus,
    runOutput,
    drawerTab,
    drawerCollapsed,
    tabAttr: 'data-zen-drawer-tab',
    toggleAttr: 'data-zen-toggle-drawer',
    dataAttr: `data-zen-drawer="${editorId}"`,
  });

  const isZenSurrendered =
    context !== 'mock' && !!((uiSession && uiSession.zenSurrenderedTasks) || {})[String(tObj.id)];
  const twoFailBannerHTML =
    context !== 'mock' && runStatus === 'fail' && failedAttempts >= 2 && !isZenSurrendered
      ? `<div class="ide-note-ref-banner ide-note-ref-banner--minimal" role="region" aria-label="Показать эталонное решение"><div class="ide-note-ref-actions"><button type="button" class="btn btn-zen-surrender" data-zen-surrender-task="${tObj.id}" data-zen-surrender-skill="${escapeHtmlStr(tObj.skillId || '')}" data-zen-surrender-fails="${failedAttempts}">Сдаюсь</button></div></div>`
      : '';
  const solutionCardHTML = buildZenSolutionCardHTML(tObj, params, runStatus, isZenSurrendered, nextBtnAttr);
  const taskPassedDockHTML =
    context !== 'mock' && runStatus === 'pass' ? buildZenPassedRateDockHTML(tid, context, runBtnAttr, nextBtnAttr) : '';
  const triumphBannerHTML =
    context === 'mock'
      ? `<div class="triumph-celebration-banner ${runStatus === 'pass' ? 'is-active' : ''}"><div><div class="triumph-text-title">🏆 Задача решена чисто!</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px;">Задание решено и добавлено в прогресс эшелона</div></div><button type="button" class="btn-triumph-next" ${nextBtnAttr} title="${escapeHtmlStr(nextBtnLabel)}">${escapeHtmlStr(shortNextLabel)}</button></div>`
      : '';
  const mobileProblemSheetHTML = `<div class="zen-problem-sheet-backdrop" id="zen-problem-sheet" data-close-zen-problem-sheet role="dialog" aria-modal="true" aria-label="Условие задачи"><div class="zen-problem-sheet" data-ui-stop="1"><div class="zen-problem-sheet-head"><span>📋 Условие задачи</span><button type="button" class="btn btn-ghost zen-problem-sheet-close" data-close-zen-problem-sheet aria-label="Закрыть">✕ Закрыть</button></div><div class="zen-problem-sheet-body">${conditionHTML}${sliceAccordionHTML}</div></div></div>`;

  const noteBtnAttr = taskNoteId
    ? `data-open-ide-note-modal="${escapeHtmlStr(taskNoteId)}" data-note-task-id="${tObj.id}"`
    : params.ownerKid
      ? `data-zen-open-cheatsheet="${escapeHtmlStr(params.ownerKid)}"`
      : '';
  const isPracticeReviewCtx = context === 'practice_review';
  return buildCanonicalIdeSplitHTML({
    mobileSheetHTML: mobileProblemSheetHTML,
    breadcrumbsHTML: taskBreadcrumbsHTML,
    stageBadgeHTML: isPracticeReviewCtx
      ? ''
      : `${backBtnHTML}<span class="u-fs-74 u-fw-700 u-muted">${escapeHtmlStr(cleanTierLabel)}</span>`,
    isSolved: isPracticeReviewCtx ? false : isSolved,
    topRightExtraHTML: swiperHTML,
    title: tObj.title || 'Задание',
    socraticHints,
    hintLevel,
    hintAttr: hintBtnAttr,
    noteBtnAttr,
    noteBtnTitle: taskNoteId ? 'Открыть конспект темы без потери кода' : 'Открыть конспект текущей темы в шпаргалке',
    descHTML: cleanDesc,
    examplesHTML: ioCardHtml || buildCanonicalExamplesHTML(tObj, cleanDesc),
    leftExtraHTML: sliceAccordionHTML,
    hintsHTML: shownHints,
    editorId,
    codeDraft,
    minHeight: 270,
    resetAttr: resetBtnAttr,
    drawerHTML: miniDrawerHTML,
    afterDrawerHTML: `${twoFailBannerHTML}${solutionCardHTML}`,
    isPassed: runStatus === 'pass',
    passedDockHTML: taskPassedDockHTML,
    passedTopHTML: triumphBannerHTML,
    runAttr: runBtnAttr,
    runStatus,
    nextAttr: nextBtnAttr,
    nextLabel: shortNextLabel,
  });
}

export function getNoteCompletionCta(activeK, sk) {
  const plan = getSkillBeadsPlan(sk);
  const cluster = plan.find((c) => c.kId === activeK);
  const noteDecks = cluster ? cluster.deckIds : getMatchingDecksForNote(activeK, sk);
  if (noteDecks.length > 0) {
    return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Закрепить в карточках' };
  }
  const noteTasks = cluster ? cluster.taskIds : getMatchingTasksForNote(activeK, sk);
  if (noteTasks.length > 0) {
    return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Перейти к практике' };
  }
  const kList = (sk && sk.kIds) || [];
  const curKidx = kList.indexOf(activeK);
  if (curKidx >= 0 && curKidx + 1 < kList.length) {
    return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'К следующему конспекту' };
  }
  return { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Рубежный зачёт' };
}

export function escapeHtml(s) {
  return escapeHtmlStr(s);
}

export function buildSocraticHintsForTask(tObj) {
  const customSteps =
    tObj && Array.isArray(tObj.socraticSteps) && tObj.socraticSteps.length
      ? tObj.socraticSteps.map((s) => String(s || '').trim()).filter(Boolean)
      : tObj && Array.isArray(tObj.hints) && tObj.hints.length
        ? tObj.hints.map((s) => String(s || '').trim()).filter(Boolean)
        : [];
  if (customSteps.length > 0) {
    return customSteps.slice(0, 4).map((s) => formatTaskRichHTML(s, { inline: true }));
  }
  const rawHint = String((tObj && tObj.hint) || '').trim();
  if (!rawHint) return [];
  const parsed = rawHint
    .split(/(?:^|\s+)Шаг\s+\d+\s*:\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (parsed.length ? parsed : [rawHint]).slice(0, 4).map((s) => formatTaskRichHTML(s, { inline: true }));
}
