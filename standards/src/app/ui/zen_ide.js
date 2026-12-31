import { escapeHtmlStr, html } from '../core/html.js';
import { uiSession } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { pySkillViewState, state } from '../core/store.js';
import { ALL_NOTES_COMBINED, PY_SKILLS_BY_ID } from '../domain/tracks.js';

/**
 * @param {any} task
 * @param {string=} descHTML
 */
export function buildCanonicalExamplesHTML(task, descHTML) {
  if (!task || !Array.isArray(task.examples) || task.examples.length === 0) return '';
  if (/io-flow-block/i.test(String(descHTML || ''))) return '';
  const items = task.examples
    .slice(0, 3)
    .map((/** @type {any} */ ex) => {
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

// Helper: Build Code Editor with synchronized Line-Numbers Gutter and Sticky Python Accessory Bar

/**
 * @param {string} editorId
 * @param {string | null | undefined} codeStr
 * @param {number | string=} minHeightPx
 * @param {string[] | string | null | undefined=} customTokens
 * @param {boolean=} hideAccessoryBar
 */
export function buildCodeEditorWithGutterHTML(editorId, codeStr, minHeightPx, customTokens, hideAccessoryBar) {
  const raw = String(codeStr || '');

  const lineCount = Math.max(1, raw.split('\n').length);

  const nums = [];

  for (let i = 1; i <= lineCount; i++) nums.push(i);

  const mh =
    typeof minHeightPx === 'number' ? minHeightPx : parseInt(String(minHeightPx || '').replace(/\D+/g, ''), 10) || 200;

  /** @type {Array<{ label: string, val: string, isSpecial?: boolean }>} */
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

  const barBtns = tokens.map(
    (t) =>
      html`<button type="button" class="py-key-btn py-acc-btn ${t.isSpecial ? 'py-acc-btn--special' : ''}" data-insert-token="${t.val}" data-target-editor="${editorId}">${t.label}</button>`
  );

  const barHTML = hideAccessoryBar
    ? ''
    : html`<div class="py-accessory-bar" role="toolbar" aria-label="Быстрый ввод символов Python">${barBtns}</div>`;

  return html`

    <div class="py-editor-shell ${hideAccessoryBar ? 'py-editor-shell--clean' : ''}" data-editor-shell="${editorId}">

      ${barHTML}

      <div class="editor-with-gutter code-editor-shell">

        <div class="line-numbers-gutter" id="${editorId}-gutter" aria-hidden="true">${nums.join('\n')}</div>

        <textarea id="${editorId}" class="code-editor" spellcheck="false" style="min-height:${mh}px;">${raw}</textarea>

      </div>

    </div>`;
}

// Helper: Build Tap-to-Fill Chips Zero-Keyboard Exercise

/** @type {Record<string, { prompt: string, codePrefix: string, codeSuffix: string, options: string[], correct: string, explain: string }>} */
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

/**
 * @param {string | null | undefined} _activeK
 * @param {string} skillId
 */
export function buildTapToFillExerciseHTML(_activeK, skillId) {
  const uPrefix = String(skillId || '').slice(0, 3);
  const ex = TAP_TO_FILL_EXERCISES[skillId] || TAP_TO_FILL_EXERCISES[uPrefix] || TAP_TO_FILL_EXERCISES['1.1'];
  const exKey = 'tap_ex_' + skillId;
  const curVal = uiSession.tapExState ? /** @type {any} */ (uiSession.tapExState)[exKey] : null;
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
      <p class="zen-hint-copy">${ex.prompt}</p>
      <div class="tap-code-slot-container zen-block-gap">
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

/** @param {any} cel */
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

    <button type="button" class="btn-glass-emerald btn-lg zen-done-cta" data-py-select-k="${nextKid}" data-dismiss-celebration>📖 Продолжить чтение конспектов ➔</button>

    <button type="button" class="btn btn-ghost u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Перейти к карточкам</button>

  `
    : `

    <button type="button" class="btn-glass-emerald btn-lg u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Закрепить на карточках ➔</button>

  `;

  return `

    <div class="celebration-modal-overlay c-cel-modal-overlay" role="dialog" aria-modal="true" aria-label="Конспект закреплён">
      <div class="sprint-finish-card c-sprint-finish-card">

        <div class="sprint-finish-orb zen-done-emoji">✨</div>

        <div class="cocoon-focus-eyebrow u-mb-6">Конспект закреплён${xpBadge}</div>

        <h2 class="zen-done-title">«${escapeHtmlStr(cleanTitle)}» ${isAlreadyRead ? 'повторён' : 'усвоен'}!</h2>

        <p class="meta zen-done-desc">Отличный темп! Закрепи изученное или переходи к следующей теме:</p>

        <div class="zen-done-center">

          ${nextBtnHTML}

        </div>

      </div>

    </div>`;
}

/**
 * @param {string} activeK
 * @param {string} sid
 * @param {any} curStep
 * @param {number} stepIdx
 */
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

/** @param {string} sol */
function extractTaskQuickTokens(sol) {
  /** @type {string[]} */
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

/** @param {any} tObj */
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

/** @param {string | null | undefined} rawOutput */
export function buildSocraticDiffHTML(rawOutput) {
  const rep =
    (uiSession.ideRunReportsByOutput && rawOutput ? uiSession.ideRunReportsByOutput[String(rawOutput).trim()] : null) ||
    null;
  if (rep && rep.error) {
    const er = rep.error;
    const passedCases = Array.isArray(rep.cases)
      ? rep.cases.filter((/** @type {any} */ c) => c && c.status === 'pass')
      : [];
    const passedHtml =
      passedCases.length > 0
        ? `<div class="ide-case-list">${passedCases
            .slice(0, 4)
            .map((/** @type {any} */ c) => {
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
  return `<div class="ide-fail-card"><div class="ide-fail-diag zen-out-pre">${escapeHtmlStr(str)}</div></div>`;
}

export {
  _loadPracticeReviewTaskAt,
  closeIdeNoteModal,
  closeTechCheatModal,
  formatWholeStepHtml,
  openFloatingTheoryModal,
  openIdeNoteModal,
  openTechCheatModal,
} from './zen_ide_modals.js';
