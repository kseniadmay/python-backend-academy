import { escapeHtmlStr, html } from '../core/html.js';
import { uiSession } from '../core/runtime_cache.js';
import { ALL_DECKS_COMBINED } from '../domain/tracks.js';

// Helper to format Big-O math formulas and inline code tokens in quiz questions, options, explanations, and flashcards

const BIG_O_PATTERNS = [
  [/\bO\((?:n\^2|n²)\)/g, 'O(n²)'],
  [/\bO\((?:N\^2|N²)\)/g, 'O(N²)'],
  [/\bO\((?:V\^2|V²)\)/g, 'O(V²)'],
  [/\bO\(1\)/g, 'O(1)'],
  [/\bO\(n\)/g, 'O(n)'],
  [/\bO\(log\s*n\)/g, 'O(log n)'],
  [/\bO\(n\s*\*?\s*log\s*n\)/g, 'O(n log n)'],
  [/\bO\((?:k|m|2\^n|n!)\)/g, '$&'],
  [/\bO\(V\s*\+\s*E\)/g, 'O(V + E)'],
  [/\bO\(min\([^)]+\)\)/gi, 'O(min(n, m))'],
  [/\bO\(max\([^)]+\)\)/gi, 'O(max(n, m))'],
  [/\bO\(len\([^)]+\)\)/gi, '$&'],
  [/\bO\(n\s*\+\s*m\)/gi, 'O(n + m)'],
  [/\bO\((?:N|K|M|V|E|h|u|RC|2\^N|N!|128)\)/g, '$&'],
  [/\bO\(log\s*(?:N|K|M|V|k)\)/g, '$&'],
  [/\bO\((?:N|n|K|k|M|m)\s*\*?\s*log\s*(?:N|n|K|k|M|m|\([A-Za-z_][A-Za-z0-9_]*\))\)/g, '$&'],
  [/\bO\((?:N|n|M|m|K|k|V|E)\s*(?:\+|\*|×)\s*(?:N|n|M|m|K|k|V|E|u\s+log\s+k)\)/g, '$&'],
  [
    /\bO\((?:E\s+log\s+V|N\s*\*\s*L\s+log\s+L|N\s*\*\s*Target|Q\s*\*\s*N|N\s*\+\s*Q|length|limit|chunk_size|file_size)\)/g,
    '$&',
  ],
  [/\bO\((?:N|n)\s+log\([^)]+\)\)/g, '$&'],
  [/\bO\([a-z_]+\s*\*\s*len\([^)]+\)\)/g, '$&'],
];

function normalizeMathFormulaInner(inner) {
  return String(inner || '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\times\b/g, '×')
    .replace(/\\(?:min|max|log)\b/g, (fn) => fn.slice(1))
    .replace(/\\/g, '')
    .trim();
}

function tagInlineCodeAtoms(s) {
  const preMask = [];
  let res = s.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, (m) => {
    const tok = '\uE000ATOMPRE' + preMask.length + '\uE001';
    preMask.push(m);
    return tok;
  });
  res = res.replace(/<code(\b[^>]*)>([\s\S]*?)<\/code>/gi, (full, attrs, inner) => {
    if (/fc-code-primary|fc-code-atom/i.test(attrs) || inner.includes('\n')) return full;
    const plain = inner
      .replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#0?39;/g, "'");
    if (plain.length > 0 && plain.length <= 28) {
      if (/\bclass="/i.test(attrs))
        return '<code' + attrs.replace(/\bclass="([^"]*)"/i, 'class="$1 fc-code-atom"') + '>' + inner + '</code>';
      return '<code class="fc-code-atom"' + attrs + '>' + inner + '</code>';
    }
    return full;
  });
  if (preMask.length > 0) res = res.replace(/\uE000ATOMPRE(\d+)\uE001/g, (_, idx) => preMask[Number(idx)] || '');
  return res;
}

export function formatRichInlineText(rawStr) {
  let s = String(rawStr || '');
  if (!s) return '';

  s = s
    .replace(/<\/code>\s+([,.;:?!])/g, '</code>$1')
    .replace(/\(\s+<code>/g, '(<code>')
    .replace(/<\/code>\s+\)/g, '</code>)');
  s = s.replace(/&#x27;|&#039;|&apos;/gi, "'").replace(/&quot;/gi, '"');

  const fencedVault = [];
  s = s.replace(/```([a-z0-9_+-]+)?\s*([\s\S]*?)```/gi, (_, lang, codeInner) => {
    const tok = '\uE000FENCEDCODE' + fencedVault.length + '\uE001';
    const highlighted = highlightSyntax(
      escapeHtmlStr(_decodeCodeEntities(String(codeInner || '').replace(/^\n+|\n+$/g, ''))),
      lang || ''
    );
    fencedVault.push(
      `<pre class="quiz-question-code fc-code-block notranslate" translate="no" style="margin:10px 0;text-align:left;"><code class="notranslate" translate="no">${highlighted}</code></pre>`
    );
    return tok;
  });

  if (!/<(code|strong|b|em|i|span|pre|br|p|div|ul|ol|li|h[1-6]|table|tr|td|th)\b/i.test(s)) {
    s = s
      .replace(/&(?!([a-zA-Z0-9]+|#[0-9]{1,6}|#x[0-9a-fA-F]{1,6});)/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  s = s.replace(/`([^`\n]+)`/g, (_, codeInner) => {
    const clean = String(codeInner || '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'");
    return `<code class="notranslate" translate="no">${escapeHtmlStr(clean)}</code>`;
  });

  const richCodeVault = [];
  s = s.replace(
    /<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>/gi,
    (m) => {
      const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';
      if (/^<span\s+class="math-formula"/i.test(m)) {
        m = m.replace(
          /<span\s+class="math-formula"[^>]*>([^<]*)<\/span>/gi,
          (_, inner) => '<span class="math-formula">' + normalizeMathFormulaInner(inner) + '</span>'
        );
      }
      richCodeVault.push(m);
      return tok;
    }
  );

  s = s.replace(/\$([^$\n]+)\$/g, (_, inner) => {
    const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';
    richCodeVault.push('<span class="math-formula">' + normalizeMathFormulaInner(inner) + '</span>');
    return tok;
  });

  for (const [pattern, repl] of BIG_O_PATTERNS) {
    s = s.replace(pattern, (match) => {
      const out = String(repl).replace(/\$&/g, match);
      const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';
      richCodeVault.push('<span class="math-formula">' + normalizeMathFormulaInner(out) + '</span>');
      return tok;
    });
  }

  if (richCodeVault.length > 0)
    s = s.replace(/\uE000RICHCODE(\d+)\uE001/g, (_, idx) => richCodeVault[Number(idx)] || '');
  s = tagInlineCodeAtoms(autoWrapInlineCodeSegments(s));
  if (fencedVault.length > 0) s = s.replace(/\uE000FENCEDCODE(\d+)\uE001/g, (_, idx) => fencedVault[Number(idx)] || '');
  return s;
}

export function autoWrapInlineCodeSegments(html) {
  if (!html) return '';
  const parts = String(html).split(
    /(<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>|\uE000FENCEDCODE\d+\uE001|(?<=(?:Error|Exception|Warning)(?:<\/code>)?)\s*:\s*[^а-яА-ЯёЁ—–\n]*[A-Za-z][^а-яА-ЯёЁ—–\n]*\s+[A-Za-z][^а-яА-ЯёЁ—–\n]*\s+[A-Za-z][^а-яА-ЯёЁ—–\n.,;!?]*|"(?:[A-Za-z][A-Za-z0-9'_-]*\s+){2,}[A-Za-z][A-Za-z0-9'_-]*"|«[^»\nа-яА-ЯёЁ]*[A-Za-z][^»\nа-яА-ЯёЁ]*\s+[A-Za-z][^»\nа-яА-ЯёЁ]*\s+[A-Za-z][^»\nа-яА-ЯёЁ]*»|https?:\/\/[^\s<>"'»)]+|application\/(?!json\b)[A-Za-z0-9_.+-]+)/gi
  );
  const operand =
    '(?:[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Za-z_][A-Za-z0-9_]*)*(?:\\([^)\\n]{0,40}\\)|(?:\\[[^\\]\\n]{0,24}\\])+)?|\\d+(?:\\.\\d+)?|\'[^\'\\n]{0,24}\'|"[^"\\n]{0,24}")';
  const binOp = '(?:===|!==|==|!=|:=|\\+=|-=|\\*=|\\/=|\\/\\/=|\\*\\*=|&lt;=|&gt;=|&lt;&lt;|&gt;&gt;|->|=>)';
  const exprRe = operand + '(?:\\s*' + binOp + '\\s*' + operand + ')+';
  const standaloneOpRe =
    '(?<=^|[\\s(«"\'])(?:===|!==|==|!=|:=|\\+=|-=|\\*=|\\/=|\\/\\/=|\\*\\*=|\\/\\/|&lt;=|&gt;=|&lt;&lt;|&gt;&gt;|-&gt;|=&gt;)(?=[\\s.,;:!?)"\'»]|$)';
  const ruWordOpRe = '(?<=^|[\\s(«"\'])(?:is\\s+not|not\\s+in|is|in)(?=\\s+[а-яА-ЯёЁ]|[.,;:!?)"\'»]|$)';
  const isNoneRe = '(?:\\b[A-Za-z_][A-Za-z0-9_.]*\\s+)?\\bis(?:\\s+not)?\\s+(?:None|True|False)\\b';
  const shortInRe =
    '(?<![A-Za-z0-9_"\'«])\\b[a-z_][a-z0-9_]{0,2}\\s+(?:is(?:\\s+not)?|(?:not\\s+)?in)\\s+(?!a\\b|an\\b|the\\b|pending\\b|valid\\b|invalid\\b|defined\\b|looked\\b)[A-Za-z_][A-Za-z0-9_]*(?:\\((?:[^()\\n]|\\([^()\\n]*\\)){0,24}\\)|\\[[^\\]\\n]{0,16}\\]|\\b)';
  const importRe = '\\bfrom\\s+\\.*[A-Za-z_][A-Za-z0-9_.]*\\s+import\\s+[A-Za-z_*][A-Za-z0-9_]*\\b';
  const raiseRe = '\\braise\\s+[A-Z][A-Za-z0-9]*(?:Error|Exception|Warning)(?:\\([^)\\n]{0,36}\\))?';
  const kwargRe =
    '(?<![A-Za-z0-9_."\'«\\/])\\b[A-Za-z_][A-Za-z0-9_.-]*=(?:True|False|None|\\d+(?:\\.\\d+)?|\'[^\'\\n]{0,24}\'|"[^"\\n]{0,24}"|\\[\\]|\\{\\}|[A-Za-z_][A-Za-z0-9_.]*(?:\\([^()\\n]{0,24}\\))?)(?![A-Za-z0-9_=])';
  const decoratorRe = '(?<![A-Za-z0-9_@.])@[A-Za-z_][A-Za-z0-9_.]*(?:\\([^)\\n]{0,36}\\))?';
  const cliRe =
    '\\b(?:git\\s+(?:commit|push|pull|clone|init|rebase|merge|cherry-pick|reset|revert|stash|bisect|checkout|switch|branch|log|diff|status|fetch)|docker(?:\\s+compose)?\\s+[a-z-]+|alembic\\s+(?:upgrade|downgrade|revision|history|current|heads)|pytest(?:\\s+--?[a-z0-9-]+)+)(?:\\s+--?[a-z0-9-]+)*\\b';
  const callRe =
    '(?:\\{\\}(?:\\.[a-z_][a-z0-9_]*)+|\\b[A-Za-z_][A-Za-z0-9_]*\\([^()\\n]{0,24}\\)(?:\\.[a-z_][a-z0-9_]*)+|\\.[a-z_][a-z0-9_]*|\\b(?:COUNT|SUM|AVG|MIN|MAX|COALESCE|NOW|EXPLAIN)\\b|\\b(?![A-Z]{1,6}\\()[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Za-z_][A-Za-z0-9_]*)*)\\((?:[^()\\n]|\\([^()\\n]*\\)){0,48}\\)';
  const subRe = '\\b[A-Za-z_][A-Za-z0-9_]*(?:\\[[^\\]\\n]{1,32}\\])+';
  const dunderRe = '\\b__[a-z][a-z0-9_]*__(?:\\.py)?\\b';
  const wildcardHostRe = '(?<![A-Za-z0-9_])\\*\\.[a-z0-9_-]+(?:\\.[a-z0-9_-]+)+\\b';
  const dottedRe =
    '(?<![A-Za-z0-9_@.\\)\\]\\}*])(?:\\.[a-z_][a-z0-9_]*(?:\\.[a-z0-9_]+)*|[a-z_][a-z0-9_]*(?:\\.[a-z_][a-z0-9_]*)*\\.[A-Z][A-Za-z0-9_]*|[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Z0-9_]+)*(?:\\.[a-z_][a-z0-9_]*)+)\\b';
  const snakeRe = '\\b[a-z][a-z0-9]*(?:_{1,2}[a-z0-9]+)+\\b';
  const pyTokRe =
    '(?<![A-Za-z0-9_\\/])(?:True|False|None|NotImplemented|Ellipsis|NaN|StopIteration|GeneratorExit|SystemExit|KeyboardInterrupt|async\\s+def|yield\\s+from|yield|await|lambda|elif|nonlocal|except|finally|isinstance|issubclass|staticmethod|classmethod|dataclass|\\*\\*kwargs|\\*args|kwargs|args|[A-Z][A-Za-z0-9]*(?:Error|Exception|Warning))(?![A-Za-z0-9_\\/])';
  const sqlRe =
    '(?<![A-Za-z0-9_\\/])(?:SELECT|INSERT\\s+INTO|UPDATE|DELETE\\s+FROM(?:\\s+[a-z_][a-z0-9_]*;?)?|TRUNCATE\\s+TABLE|DROP\\s+TABLE|CREATE\\s+TABLE|ALTER\\s+TABLE|WITH\\s+RECURSIVE|PRIMARY\\s+KEY|FOREIGN\\s+KEY|GROUP\\s+BY|ORDER\\s+BY|HAVING|WHERE|LEFT\\s+JOIN|RIGHT\\s+JOIN|INNER\\s+JOIN|FULL\\s+JOIN|CROSS\\s+JOIN|JOIN|UNION\\s+ALL|UNION|COMMIT|ROLLBACK|SAVEPOINT|EXPLAIN\\s+ANALYZE|CREATE\\s+INDEX|FOR\\s+UPDATE|SKIP\\s+LOCKED|ON\\s+CONFLICT|RETURNING|IS\\s+NOT\\s+NULL|IS\\s+NULL|NOT\\s+NULL|NULL)(?![A-Za-z0-9_\\/])';
  const headerRe =
    '(?:Content-Type|Authorization|Cache-Control|Set-Cookie|application\\/json|text\\/html|multipart\\/form-data)';
  const combined = new RegExp(
    [
      exprRe,
      isNoneRe,
      shortInRe,
      importRe,
      raiseRe,
      kwargRe,
      standaloneOpRe,
      ruWordOpRe,
      decoratorRe,
      cliRe,
      callRe,
      subRe,
      dunderRe,
      wildcardHostRe,
      dottedRe,
      snakeRe,
      pyTokRe,
      sqlRe,
      headerRe,
    ].join('|'),
    'g'
  );

  for (let i = 0; i < parts.length; i += 2) {
    if (!parts[i]) continue;
    parts[i] = parts[i].replace(combined, function (match) {
      const highlighted = highlightPythonTokens(match);
      return `<code class="notranslate" translate="no">${highlighted}</code>`;
    });
  }
  return parts.join('');
}

export function formatQuizQuestionPromptHTML(rawText) {
  const s = String(rawText || '').trim();

  const nlIdx = s.indexOf('\n');

  if (nlIdx !== -1) {
    const lead = s.slice(0, nlIdx).trim();

    const codePart = s.slice(nlIdx + 1).trim();

    const highlighted = highlightPythonTokens(escapeHtmlStr(codePart));

    return `<div>${formatRichInlineText(lead)}</div><pre class="quiz-question-code"><code>${highlighted}</code></pre>`;
  }

  const colonCodeMatch = s.match(/^(Что выведет(?: код)?[:?])\s*(.+)$/i);

  if (colonCodeMatch) {
    const codePart = colonCodeMatch[2].replace(/;\s*/g, '\n').replace(/\?$/, '').trim();

    const highlighted = highlightPythonTokens(escapeHtmlStr(codePart));

    return `<div>${escapeHtmlStr(colonCodeMatch[1])}</div><pre class="quiz-question-code"><code>${highlighted}</code></pre>`;
  }

  return formatRichInlineText(s);
}

// Системный движок форматирования вопросов карточек (Bug 82)

export function formatCardQuestionHTML(rawText) {
  const s = String(rawText || '')
    .trim()
    .replace(/^<p>\s*/i, '')
    .replace(/\s*<\/p>$/i, '')
    .replace(/&#x27;|&#039;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"');

  if (!s) return '';

  const safeHighlight = function (codeLinesStr) {
    const clean = String(codeLinesStr || '')

      .replace(/&amp;/g, '&')

      .replace(/&lt;/g, '<')

      .replace(/&gt;/g, '>')

      .replace(/&quot;/g, '"')

      .replace(/&#x27;/g, "'")

      .replace(/&#39;/g, "'");

    const reescaped = escapeHtmlStr(clean);

    return highlightPythonTokens(reescaped);
  };

  // 0. Если в вопросе есть fenced code block ```
  const fencedMatch = s.match(/^([\s\S]*?)\n*```([a-z0-9_+-]+)?\s*([\s\S]*?)```([\s\S]*)$/i);
  if (fencedMatch) {
    const leadText = fencedMatch[1].trim();
    const lang = fencedMatch[2] || '';
    const codePart = fencedMatch[3].trim();
    const trailText = fencedMatch[4].trim();
    const escaped = escapeHtmlStr(_decodeCodeEntities(codePart));

    const highlighted = highlightSyntax(escaped, lang);

    const leadHTML = leadText
      ? `<div class="fc-q-statement u-question-title">${formatRichInlineText(leadText)}</div>`
      : '';

    const trailHTML = trailText
      ? `<div class="fc-q-statement" style="font-size:1.05rem;font-weight:600;margin-top:10px;line-height:1.45;">${formatRichInlineText(trailText)}</div>`
      : '';

    return `${leadHTML}<pre class="quiz-question-code fc-code-block notranslate" translate="no" style="text-align:left;"><code class="notranslate" translate="no">${highlighted}</code></pre>${trailHTML}`;
  }

  // 1. Паттерн "При <code>...</code>: <вопрос>?" или "При `...`: <вопрос>?"

  const priMatch = s.match(/^При\s+(?:<code>\s*([\s\S]*?)\s*<\/code>|`([^`]+)`)\s*:\s*([\s\S]+)$/i);

  if (priMatch) {
    const rawCode = (priMatch[1] || priMatch[2] || '').trim();

    const decodedCode = _decodeCodeEntities(rawCode);

    const rawQText = priMatch[3].trim();

    const questionText = rawQText ? rawQText.charAt(0).toUpperCase() + rawQText.slice(1) : '';

    const codeLines = decodedCode
      .split(/\s*;\s*/)
      .map((l) => l.trim())
      .filter(Boolean)
      .join('\n');

    const highlighted = safeHighlight(codeLines);

    return `<div class="u-question-title">${formatRichInlineText(questionText)}</div><pre class="quiz-question-code fc-code-block u-lead-copy"><code>${highlighted}</code></pre>`;
  }

  // 2. Паттерн "<вопрос>: <code>...; ...</code>" или "<вопрос>: `...; ...`"

  const colonCodeMatch = s.match(
    /^([^:\n]+?):\s*(?:<code>\s*([\s\S]*?;\s*[\s\S]*?)\s*<\/code>|`([^`]+;[^`]+)`)\s*(\??)$/i
  );

  if (colonCodeMatch) {
    const rawCode = (colonCodeMatch[2] || colonCodeMatch[3] || '').trim();

    const rawCodeNoEnt = rawCode.replace(/&[a-zA-Z0-9#]+;/g, '');

    if (rawCodeNoEnt.includes(';')) {
      const promptText = (colonCodeMatch[1].trim() + (colonCodeMatch[4] || '')).trim();

      const decodedCode = _decodeCodeEntities(rawCode);

      const codeLines = decodedCode
        .split(/\s*;\s*/)
        .map((l) => l.trim())
        .filter(Boolean)
        .join('\n');

      const highlighted = safeHighlight(codeLines);

      return `<div class="u-question-title">${formatRichInlineText(promptText)}</div><pre class="quiz-question-code fc-code-block u-lead-copy"><code>${highlighted}</code></pre>`;
    }
  }

  // 3. Если в вопросе уже есть перенос строки и код

  const nlIdx = s.indexOf('\n');

  if (nlIdx !== -1 && !s.includes('```')) {
    const lead = s.slice(0, nlIdx).trim();

    const codePart = s.slice(nlIdx + 1).trim();

    if (/[=()[\]]/.test(codePart)) {
      const decodedCode = _decodeCodeEntities(codePart);

      const codeLines = decodedCode
        .split(/\s*;\s*/)
        .map((l) => l.trim())
        .filter(Boolean)
        .join('\n');

      const highlighted = safeHighlight(codeLines);

      return `<div class="u-question-title">${formatRichInlineText(lead)}</div><pre class="quiz-question-code fc-code-block u-lead-copy"><code>${highlighted}</code></pre>`;
    }
  }

  return formatRichInlineText(s);
}

// Lightweight client-side Python syntax highlighter (keywords, strings, comments, numbers, built-in calls)
export function _escCodeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function _decodeCodeEntities(s) {
  return String(s || '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

const PY_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

const PY_BUILTINS = new Set([
  'abs',
  'all',
  'any',
  'ascii',
  'bin',
  'bool',
  'breakpoint',
  'bytearray',
  'bytes',
  'callable',
  'chr',
  'classmethod',
  'compile',
  'complex',
  'delattr',
  'dict',
  'dir',
  'divmod',
  'enumerate',
  'eval',
  'exec',
  'filter',
  'float',
  'format',
  'frozenset',
  'getattr',
  'globals',
  'hasattr',
  'hash',
  'help',
  'hex',
  'id',
  'input',
  'int',
  'isinstance',
  'issubclass',
  'iter',
  'len',
  'list',
  'locals',
  'map',
  'max',
  'memoryview',
  'min',
  'next',
  'object',
  'oct',
  'open',
  'ord',
  'pow',
  'print',
  'property',
  'range',
  'repr',
  'reversed',
  'round',
  'set',
  'setattr',
  'slice',
  'sorted',
  'staticmethod',
  'str',
  'sum',
  'super',
  'tuple',
  'type',
  'vars',
  'zip',
  'Exception',
  'BaseException',
  'ValueError',
  'TypeError',
  'KeyError',
  'IndexError',
  'AttributeError',
  'RuntimeError',
  'StopIteration',
  'ZeroDivisionError',
  'FileNotFoundError',
  'OSError',
  'NotImplementedError',
  'AssertionError',
  'ImportError',
  'MemoryError',
  'RecursionError',
  'LookupError',
]);

export function highlightPythonTokens(codeHtml) {
  const s = String(codeHtml || '');
  if (!s || /<span\s+class=["']tok-/i.test(s)) return s;
  const raw = _decodeCodeEntities(s.replace(/<br\s*\/?>/gi, '\n'));

  const strRe =
    /(?:[furbFURB]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\[\s\S]|[^"\\\n])*(?:"|$)|'(?:\\[\s\S]|[^'\\\n])*(?:'|$))/y;
  const idRe = /[A-Za-z_][A-Za-z0-9_]*/y;
  const decRe = /@[A-Za-z_][A-Za-z0-9_.]*/y;
  const numRe = /(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?[jJ]?)/y;
  const opRe = /(?:==|!=|<=|>=|:=|->|\*\*|\/\/|<<|>>|[+\-*/%=<>!&|^~])/y;
  const callAheadRe = /^[ \t]*\(/;

  const out = [];
  let i = 0;
  let atLineStart = true;
  let expectName = '';

  while (i < raw.length) {
    const ch = raw[i];
    if (ch === '#') {
      const nl = raw.indexOf('\n', i);
      const end = nl === -1 ? raw.length : nl;
      out.push('<span class="tok-com">', _escCodeHtml(raw.slice(i, end)), '</span>');
      i = end;
      atLineStart = false;
      expectName = '';
      continue;
    }
    if (atLineStart && ch === '@') {
      decRe.lastIndex = i;
      const m = decRe.exec(raw);
      if (m) {
        out.push('<span class="tok-dec">', _escCodeHtml(m[0]), '</span>');
        i += m[0].length;
        atLineStart = false;
        expectName = '';
        continue;
      }
    }
    strRe.lastIndex = i;
    const ms = strRe.exec(raw);
    if (ms) {
      out.push('<span class="tok-str">', _escCodeHtml(ms[0]), '</span>');
      i += ms[0].length;
      atLineStart = false;
      expectName = '';
      continue;
    }
    idRe.lastIndex = i;
    const mi = idRe.exec(raw);
    if (mi) {
      const word = mi[0];
      const nextSlice = raw.slice(i + word.length, i + word.length + 12);
      i += word.length;
      atLineStart = false;
      if (expectName === 'fn') {
        out.push('<span class="tok-fn">', _escCodeHtml(word), '</span>');
        expectName = '';
      } else if (expectName === 'cls') {
        out.push('<span class="tok-cls">', _escCodeHtml(word), '</span>');
        expectName = '';
      } else if (PY_KEYWORDS.has(word)) {
        out.push('<span class="tok-kw">', _escCodeHtml(word), '</span>');
        if (word === 'def') expectName = 'fn';
        else if (word === 'class') expectName = 'cls';
      } else if (word === 'self' || word === 'cls') {
        out.push('<span class="tok-self">', _escCodeHtml(word), '</span>');
      } else if (PY_BUILTINS.has(word)) {
        out.push(
          '<span class="',
          word[0] >= 'A' && word[0] <= 'Z' ? 'tok-cls' : 'tok-builtin',
          '">',
          _escCodeHtml(word),
          '</span>'
        );
      } else if (/^[A-Z][A-Za-z0-9_]*[a-z][A-Za-z0-9_]*$/.test(word)) {
        out.push('<span class="tok-cls">', _escCodeHtml(word), '</span>');
      } else if (callAheadRe.test(nextSlice)) {
        out.push('<span class="tok-fn">', _escCodeHtml(word), '</span>');
      } else {
        out.push(_escCodeHtml(word));
      }
      continue;
    }
    numRe.lastIndex = i;
    const mn = numRe.exec(raw);
    if (mn) {
      out.push('<span class="tok-num">', _escCodeHtml(mn[0]), '</span>');
      i += mn[0].length;
      atLineStart = false;
      expectName = '';
      continue;
    }
    opRe.lastIndex = i;
    const mo = opRe.exec(raw);
    if (mo) {
      out.push('<span class="tok-op">', _escCodeHtml(mo[0]), '</span>');
      i += mo[0].length;
      atLineStart = false;
      expectName = '';
      continue;
    }
    out.push(_escCodeHtml(ch));
    if (ch === '\n') {
      atLineStart = true;
      expectName = '';
    } else if (ch !== ' ' && ch !== '\t' && ch !== '\r') {
      atLineStart = false;
      expectName = '';
    }
    i++;
  }
  return out.join('');
}

export function detectCodeLang(codeHtml, explicitLang) {
  const exp = String(explicitLang || '')
    .trim()
    .toLowerCase();
  const clean = _decodeCodeEntities(String(codeHtml || '').replace(/<[^>]+>/g, '')).trim();

  if (exp === 'diagram' || exp === 'ascii' || exp === 'mermaid' || /[┌┐└┘├┤│─┬┴┼►◄▲▼╔╗╚╝║═]/.test(clean)) {
    return { langLabel: exp && exp !== 'python' && exp !== 'code' ? exp : 'text', dotClass: '', normLang: 'text' };
  }

  const fixedMap = {
    sql: { langLabel: 'sql', dotClass: 'code-lang-tag--sql', normLang: 'sql' },
    bash: { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    sh: { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    shell: { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    zsh: { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    dockerfile: { langLabel: 'dockerfile', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    http: { langLabel: 'http', dotClass: 'code-lang-tag--http', normLang: 'http' },
    json: { langLabel: 'json', dotClass: 'code-lang-tag--json', normLang: 'json' },
    yaml: { langLabel: 'yaml', dotClass: 'code-lang-tag--http', normLang: 'yaml' },
    yml: { langLabel: 'yaml', dotClass: 'code-lang-tag--http', normLang: 'yaml' },
    nginx: { langLabel: 'nginx', dotClass: 'code-lang-tag--http', normLang: 'nginx' },
    ini: { langLabel: 'ini', dotClass: '', normLang: 'yaml' },
    toml: { langLabel: 'toml', dotClass: '', normLang: 'yaml' },
    text: { langLabel: 'text', dotClass: '', normLang: 'text' },
    txt: { langLabel: 'text', dotClass: '', normLang: 'text' },
    plain: { langLabel: 'text', dotClass: '', normLang: 'text' },
  };
  if (fixedMap[exp]) return fixedMap[exp];

  const hasStrongPy =
    /^\s*(?:def|class|async\s+def|import|from|try|except|with|for|while|if|elif|else|print|return|yield|raise|@)\b/m.test(
      clean
    ) || /:=/.test(clean);
  if (!hasStrongPy) {
    if (
      /^\s*(?:--|\/\*|\b(?:SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+(?:TABLE|INDEX|VIEW)|ALTER\s+TABLE|DROP\s+(?:TABLE|INDEX)|EXPLAIN\s+(?:ANALYZE|SELECT))\b)/im.test(
        clean
      )
    ) {
      return fixedMap.sql;
    }
    if (/^\s*(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+\/[^\s]*\s+HTTP\/|^HTTP\/[\d.]+\s+\d{3}/im.test(clean)) {
      return fixedMap.http;
    }
    if (/^\s*[{[][\s\S]*[}\]]\s*$/.test(clean) && /"[\w-]+"\s*:/.test(clean)) {
      return fixedMap.json;
    }
    if (
      /^\s*(?:\$\s+)?(?:docker|docker-compose|git|curl|pytest|uvicorn|gunicorn|alembic|pip|pip3|cat|export|npm|npx|celery|psql|redis-cli|systemctl|chmod|mkdir)\b/m.test(
        clean
      )
    ) {
      return fixedMap.bash;
    }
  }

  if (exp === 'code') return { langLabel: 'python', dotClass: '', normLang: 'python' };
  return { langLabel: 'python', dotClass: '', normLang: 'python' };
}

const SQL_KEYWORDS = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
  'CREATE',
  'ALTER',
  'DROP',
  'TABLE',
  'INDEX',
  'VIEW',
  'JOIN',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'OUTER',
  'CROSS',
  'ON',
  'AS',
  'AND',
  'OR',
  'NOT',
  'IN',
  'IS',
  'NULL',
  'LIKE',
  'ILIKE',
  'BETWEEN',
  'GROUP',
  'BY',
  'HAVING',
  'ORDER',
  'ASC',
  'DESC',
  'LIMIT',
  'OFFSET',
  'DISTINCT',
  'UNION',
  'ALL',
  'EXISTS',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'PRIMARY',
  'KEY',
  'FOREIGN',
  'REFERENCES',
  'UNIQUE',
  'CHECK',
  'DEFAULT',
  'CONSTRAINT',
  'BEGIN',
  'COMMIT',
  'ROLLBACK',
  'SAVEPOINT',
  'EXPLAIN',
  'ANALYZE',
  'RETURNING',
  'WITH',
  'COUNT',
  'SUM',
  'AVG',
  'MIN',
  'MAX',
  'COALESCE',
  'SERIAL',
  'INTEGER',
  'INT',
  'BIGINT',
  'VARCHAR',
  'TEXT',
  'BOOLEAN',
  'TIMESTAMP',
  'JSONB',
  'IF',
  'USING',
  'CONCURRENTLY',
]);

const BASH_COMMANDS = new Set([
  'docker',
  'docker-compose',
  'git',
  'curl',
  'pytest',
  'uvicorn',
  'gunicorn',
  'alembic',
  'pip',
  'pip3',
  'python',
  'python3',
  'export',
  'echo',
  'cat',
  'ls',
  'cd',
  'mkdir',
  'rm',
  'sudo',
  'systemctl',
  'nginx',
  'celery',
  'psql',
  'redis-cli',
  'npm',
  'npx',
  'chmod',
  'grep',
  'ssh',
  'scp',
  'FROM',
  'RUN',
  'COPY',
  'ADD',
  'WORKDIR',
  'CMD',
  'ENTRYPOINT',
  'ENV',
  'EXPOSE',
]);

function highlightWithRegex(raw, tokRe, mapMatch) {
  let out = '';
  let last = 0;
  let m;
  while ((m = tokRe.exec(raw)) !== null) {
    if (m.index > last) out += _escCodeHtml(raw.slice(last, m.index));
    out += mapMatch(m);
    last = tokRe.lastIndex;
  }
  return out + _escCodeHtml(raw.slice(last));
}

export function highlightSyntax(codeHtml, explicitLang) {
  const s = String(codeHtml || '');
  if (!s || /<span\s+class=["']tok-/i.test(s)) return s;
  const info = detectCodeLang(s, explicitLang);
  if (info.normLang === 'python') return highlightPythonTokens(s);
  const raw = _decodeCodeEntities(s.replace(/<br\s*\/?>/gi, '\n'));
  if (info.normLang === 'text') return _escCodeHtml(raw);

  if (info.normLang === 'sql') {
    return highlightWithRegex(
      raw,
      /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|''|[^'\n])*')|(\b[A-Za-z_][A-Za-z0-9_]*\b)|(\b\d+(?:\.\d+)?\b)/g,
      (m) =>
        m[1]
          ? '<span class="tok-com">' + _escCodeHtml(m[1]) + '</span>'
          : m[2]
            ? '<span class="tok-str">' + _escCodeHtml(m[2]) + '</span>'
            : m[3]
              ? SQL_KEYWORDS.has(m[3].toUpperCase())
                ? '<span class="tok-sql-kw">' + _escCodeHtml(m[3]) + '</span>'
                : _escCodeHtml(m[3])
              : '<span class="tok-num">' + _escCodeHtml(m[4]) + '</span>'
    );
  }
  if (info.normLang === 'json') {
    return highlightWithRegex(
      raw,
      /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
      (m) =>
        m[1]
          ? '<span class="' +
            (m[2] ? 'tok-fn' : 'tok-str') +
            '">' +
            _escCodeHtml(m[1]) +
            '</span>' +
            _escCodeHtml(m[2] || '')
          : m[3]
            ? '<span class="tok-kw">' + _escCodeHtml(m[3]) + '</span>'
            : '<span class="tok-num">' + _escCodeHtml(m[4]) + '</span>'
    );
  }
  if (info.normLang === 'bash') {
    return highlightWithRegex(
      raw,
      /(#[^\n]*)|("(?:\\[\s\S]|[^"\\])*"|'[^']*')|(\$\{?[A-Za-z_][A-Za-z0-9_]*\}?)|((?:^|(?<=\s))--?[A-Za-z0-9][A-Za-z0-9_-]*)|(\b[A-Za-z0-9_-]+\b)/gm,
      (m) =>
        m[1]
          ? '<span class="tok-com">' + _escCodeHtml(m[1]) + '</span>'
          : m[2]
            ? '<span class="tok-str">' + _escCodeHtml(m[2]) + '</span>'
            : m[3]
              ? '<span class="tok-builtin">' + _escCodeHtml(m[3]) + '</span>'
              : m[4]
                ? '<span class="tok-flag">' + _escCodeHtml(m[4]) + '</span>'
                : BASH_COMMANDS.has(m[5])
                  ? '<span class="tok-cmd">' + _escCodeHtml(m[5]) + '</span>'
                  : _escCodeHtml(m[5])
    );
  }
  if (info.normLang === 'http') {
    return highlightWithRegex(
      raw,
      /(\b(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b|HTTP\/[\d.]+)|(\b[1-5]\d{2}\b)|("(?:\\.|[^"\\])*")|(^[A-Za-z][A-Za-z0-9-]*(?=:))/gm,
      (m) =>
        m[1]
          ? '<span class="tok-kw">' + _escCodeHtml(m[1]) + '</span>'
          : m[2]
            ? '<span class="tok-num">' + _escCodeHtml(m[2]) + '</span>'
            : m[3]
              ? '<span class="tok-str">' + _escCodeHtml(m[3]) + '</span>'
              : '<span class="tok-fn">' + _escCodeHtml(m[4]) + '</span>'
    );
  }
  if (info.normLang === 'yaml') {
    return highlightWithRegex(
      raw,
      /(#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|((?:^[ \t-]*)([A-Za-z0-9_.-]+)(?=:))|\b(true|false|null|on|off)\b|(\b\d+(?:\.\d+)?\b)/gm,
      (m) =>
        m[1]
          ? '<span class="tok-com">' + _escCodeHtml(m[1]) + '</span>'
          : m[2]
            ? '<span class="tok-str">' + _escCodeHtml(m[2]) + '</span>'
            : m[3]
              ? _escCodeHtml(m[3].slice(0, m[3].length - m[4].length)) +
                '<span class="tok-fn">' +
                _escCodeHtml(m[4]) +
                '</span>'
              : m[5]
                ? '<span class="tok-kw">' + _escCodeHtml(m[5]) + '</span>'
                : '<span class="tok-num">' + _escCodeHtml(m[6]) + '</span>'
    );
  }
  return _escCodeHtml(raw);
}

export function _decodeCodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'");
}

export function _resolveCardObjectByKey(cardKey) {
  const rawKey = String(cardKey || '');
  const cIdx = rawKey.indexOf(':');
  if (cIdx <= 0 || ALL_DECKS_COMBINED === undefined) return null;
  const dId = rawKey.slice(0, cIdx);
  const idx = parseInt(rawKey.slice(cIdx + 1), 10);
  const deck = ALL_DECKS_COMBINED[dId];
  return deck && Array.isArray(deck.cards) && !isNaN(idx) ? deck.cards[idx] || null : null;
}

// 4-Level Socratic Scaffolding (Zero -> Conceptual -> Structural -> Tactical, strictly 0 solution code, <=70 words, 1 question per turn)

export function formatTaskRichHTML(rawStr, opts) {
  const inlineOnly = !!(opts && opts.inline);
  let s = String(rawStr || '').replace(/\r\n/g, '\n');
  if (!s) return '';
  const hasHtml = /<(?:p|ul|ol|li|code|pre|strong|b|em|i|br|div|span|h[1-6]|table|tr|td|th)\b/i.test(s);
  if (formatRichInlineText) {
    s = formatRichInlineText(s);
  } else if (!hasHtml) {
    s = escapeHtmlStr(s);
  }
  const maskVault = [];
  s = s.replace(
    /<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>/gi,
    function (m) {
      const tok = '\uE000TASKMASK' + maskVault.length + '\uE001';
      maskVault.push(m);
      return tok;
    }
  );
  s = s.replace(/(^|[^A-Za-z0-9_'"*])\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*(?![A-Za-z0-9_'"*])/g, '$1<strong>$2</strong>');
  if (!hasHtml && !inlineOnly) {
    s = s.replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
  }
  for (let i = 0; i < maskVault.length; i++) {
    s = s.split('\uE000TASKMASK' + i + '\uE001').join(maskVault[i]);
  }
  return s;
}

function capitalizeSentenceStart(text) {
  if (!text) return '';
  const t = text.trim();
  if (t.startsWith('<') && !t.startsWith('<code>') && !t.startsWith('<pre')) {
    return t.replace(/(<[^>]+>)(.)/, (_, tag, char) => tag + char.toUpperCase());
  }
  if (t.startsWith('«') || t.startsWith('"') || t.startsWith("'")) {
    return t.charAt(0) + t.charAt(1).toUpperCase() + t.slice(2);
  }
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function hasTerminalPunctuation(str) {
  if (!str) return false;
  const t = String(str).trim();
  if (
    t.endsWith('.') ||
    t.endsWith('!') ||
    t.endsWith('?') ||
    t.endsWith('…') ||
    t.endsWith(':') ||
    t.endsWith('</div>') ||
    t.endsWith('</pre>') ||
    (t.endsWith('»') && (t.includes('?') || t.includes('!')))
  ) {
    return true;
  }
  if (/(?:<\/code>|<\/span>|<\/strong>|<\/b>|<\/em>|<\/i>)\s*$/i.test(t)) {
    return /[.!?:…]$/.test(t.replace(/<[^>]+>/g, '').trim());
  }
  return false;
}

function formatSemicolonAnswerParts(s) {
  const tokenMap = {};
  let tokenCounter = 0;
  const createToken = (val) => {
    const key = `\uE000TK_${tokenCounter++}\uE001`;
    tokenMap[key] = val;
    return key;
  };
  const masked = s
    .replace(/<code[\s\S]*?<\/code>/gi, createToken)
    .replace(/<pre[\s\S]*?<\/pre>/gi, createToken)
    .replace(/`[^`\n]+`/g, createToken)
    .replace(/<[^>]+>/g, createToken)
    .replace(/«[^»\n]*»/g, createToken)
    .replace(/\([^()\n]{1,90}\)/g, createToken)
    .replace(/&[a-zA-Z0-9#]+;/g, createToken);

  const rawParts = masked
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean);
  if (rawParts.length <= 1) return null;

  const restoreTokens = (text) => {
    let res = text;
    let changed = true;
    let limit = 10;
    while (changed && limit-- > 0) {
      changed = false;
      res = res.replace(/\uE000TK_\d+\uE001/g, (m) => {
        if (tokenMap[m] !== undefined) {
          changed = true;
          return tokenMap[m];
        }
        return m;
      });
    }
    return res;
  };

  const parts = rawParts.map(restoreTokens);
  const p1 = (parts[0] || '').trim();
  const p2 = (parts[1] || '').trim();
  const stripCodeForDash = (str) =>
    String(str || '')
      .replace(/<code[\s\S]*?<\/code>/gi, '')
      .replace(/<[^>]+>/g, '');
  const isComparisonPair = /\s(?:—|–|-)\s/.test(stripCodeForDash(p1)) && /\s(?:—|–|-)\s/.test(stripCodeForDash(p2));

  if (parts.length === 2 && !isComparisonPair && !p1.includes(':') && !p1.includes('\n') && !p2.includes('\n')) {
    let cleanP1 = capitalizeSentenceStart(
      p1
        .replace(/(?<!<\/code>|<\/span>)[\s,;—–-]+$/g, '')
        .replace(/(?<!<\/code>|<\/span>):+$/g, '')
        .trim()
    );
    if (!hasTerminalPunctuation(cleanP1)) cleanP1 += '.';
    let cleanP2 = capitalizeSentenceStart(p2.replace(/^\s*(?:—|–|-)\s*/g, '').trim());
    if (!hasTerminalPunctuation(cleanP2)) cleanP2 += '.';
    return `<div class="fc-answer-multiline"><div class="fc-answer-item"><span class="fc-answer-text">${formatRichInlineText(cleanP1 + ' ' + cleanP2)}</span></div></div>`;
  }

  const itemsHtml = parts
    .map((part) => {
      let normalized = capitalizeSentenceStart(part.replace(/^\s*(?:—|–|-|•|\*)\s*/, '').trim()).replace(
        /\s+(?:—|–|-)\s+/g,
        ' — '
      );
      if (!hasTerminalPunctuation(normalized) && !normalized.endsWith(';') && !normalized.endsWith(':'))
        normalized += '.';
      return `<div class="fc-answer-item"><span class="fc-answer-bullet" style="display:none !important;"></span><span class="fc-answer-text">${formatRichInlineText(normalized)}</span></div>`;
    })
    .join('');
  return `<div class="fc-answer-multiline">${itemsHtml}</div>`;
}

export function formatCardAnswerHTML(rawAnswer) {
  if (!rawAnswer) return '';
  let s = String(rawAnswer).trim();

  if (
    s.includes('&lt;div class=&quot;fc-chips-row') ||
    s.includes('&lt;span class=&quot;fc-chip') ||
    s.includes('&lt;div class=&quot;fc-code-box')
  ) {
    s = s
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&');
  }
  s = s.replace(/&#x27;|&#039;|&apos;/gi, "'").replace(/&quot;/gi, '"');

  if (
    s.startsWith('<div class="fc-chips-row') ||
    s.startsWith('<div class="fc-code-capsule') ||
    (s.includes('class="fc-code-box"') && !s.includes(';'))
  ) {
    let finalAns = s;
    const plainTail = finalAns.replace(/<[^>]+>/g, '').trim();
    if (
      !finalAns.endsWith('</div>') &&
      !/[.!?:…]$/.test(plainTail) &&
      !/[.!?…]$/.test(finalAns) &&
      !(finalAns.endsWith('»') && (finalAns.includes('?') || finalAns.includes('!')))
    ) {
      finalAns += '.';
    }
    return formatRichInlineText(finalAns);
  }

  if (s.includes(';') && !s.includes('```')) {
    const cleanForCheck = s
      .replace(/<code[\s\S]*?<\/code>/gi, '')
      .replace(/<pre[\s\S]*?<\/pre>/gi, '')
      .replace(/`[^`\n]+`/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&[a-zA-Z0-9#]+;/g, '');
    if (cleanForCheck.includes(';')) {
      const multi = formatSemicolonAnswerParts(s);
      if (multi) return multi;
    }
  }

  const soloCodeMatch = s.match(/^(?:<code>((?:(?!<\/code>)[\s\S])*)<\/code>|`([^`\n]+)`)\s*\.?\s*$/i);
  if (soloCodeMatch) {
    const trimmedSolo = _decodeCodeEntities(soloCodeMatch[1] || soloCodeMatch[2] || '').trim();
    const isSimpleSoloToken =
      /^[A-Za-z_@.$][A-Za-z0-9_.-]*(\(\))?$/.test(trimmedSolo) ||
      /^\d+$/.test(trimmedSolo) ||
      /^O\([^)]+\)$/.test(trimmedSolo) ||
      /^[<>&|=+\-*/:~!]+$/.test(trimmedSolo);
    if (
      !isSimpleSoloToken &&
      (trimmedSolo.includes(' ') || trimmedSolo.includes('→') || trimmedSolo.includes('->') || trimmedSolo.length >= 16)
    ) {
      return `<div class="fc-code-capsule fc-code-capsule--solo"><code class="fc-code-primary">${escapeHtmlStr(trimmedSolo)}</code></div>`;
    }
    return `<code>${escapeHtmlStr(trimmedSolo)}</code>`;
  }

  let finalAns = s;
  const endsWithCodeOrBlock = /(?:<\/code>|<\/pre>|<\/div>|`)\s*$/i.test(finalAns);
  const plainAnsTail = finalAns.replace(/<[^>]+>/g, '').trim();
  if (
    !endsWithCodeOrBlock &&
    !/[.!?:…]$/.test(plainAnsTail) &&
    !/[.!?…]$/.test(finalAns) &&
    !(finalAns.endsWith('»') && (finalAns.includes('?') || finalAns.includes('!')))
  ) {
    finalAns += '.';
  }
  return formatRichInlineText(finalAns);
}

/* ================= TECH INTERVIEW MODE (6 STAGES & BLITZ CARDS) ================= */

export function formatTechCardRichHTML(rawStr) {
  const s = String(rawStr || '');
  if (!s) return '';
  const jvsMatch = s.trim().match(/^❌\s*Подход Junior:\s*([\s\S]+?)\n\s*✅\s*Подход Senior:\s*([\s\S]+)$/i);
  if (jvsMatch) {
    const jrHtml = formatTechCardRichHTML(jvsMatch[1].trim());
    const srHtml = formatTechCardRichHTML(jvsMatch[2].trim());
    return `<div class="jvs-grid"><div class="jvs-card jvs-card--junior"><div class="jvs-title"><span class="jvs-icon jvs-icon--jr" aria-hidden="true">✕</span>Подход Junior</div><div>${jrHtml}</div></div><div class="jvs-card jvs-card--senior"><div class="jvs-title"><span class="jvs-icon jvs-icon--sr" aria-hidden="true">✓</span>Подход Senior</div><div>${srHtml}</div></div></div>`;
  }
  const blocks = [];
  const withPlaceholders = s.replace(/```([a-z0-9_+-]+)?\s*([\s\S]*?)```/gi, function (_, lang, codeInner) {
    const token = '\uE000TICODEBLOCK' + blocks.length + '\uE001';
    const trimmed = String(codeInner || '').replace(/^\n+|\n+$/g, '');
    const decoded = _decodeCodeEntities(trimmed);
    const escaped = escapeHtmlStr(decoded);
    const highlighted = highlightSyntax(escaped, lang || '');
    blocks.push(
      `<pre class="quiz-question-code fc-code-block notranslate" translate="no" style="margin:10px 0 4px;text-align:left;"><code class="notranslate" translate="no">${highlighted}</code></pre>`
    );
    return token;
  });
  let html = formatRichInlineText(withPlaceholders);
  const boldVault = [];
  html = html.replace(
    /<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>/gi,
    function (m) {
      const tok = '\uE000TIBOLDMASK' + boldVault.length + '\uE001';
      boldVault.push(m);
      return tok;
    }
  );
  html = html.replace(/\*\*([^*\n]+)\*\*/g, '<strong style="color:var(--ink);font-weight:700;">$1</strong>');
  boldVault.forEach((mHtml, idx) => {
    html = html.split('\uE000TIBOLDMASK' + idx + '\uE001').join(mHtml);
  });
  html = html.replace(/\n/g, '<br>');
  blocks.forEach((bHtml, idx) => {
    html = html.split('\uE000TICODEBLOCK' + idx + '\uE001').join(bHtml);
  });
  return html;
}

export function buildActiveRescueScaffoldHTML(rawAnswer, rawQuestion, cardKey, explicitRescueTerm) {
  const _rescueUi = uiSession ? uiSession : { rescueMaskRevealed: Object.create(null) };
  if (!_rescueUi.rescueMaskRevealed) _rescueUi.rescueMaskRevealed = Object.create(null);

  const isMaskOpen = !!(cardKey && _rescueUi.rescueMaskRevealed[cardKey]);

  const decodeEntities = function (str) {
    return _decodeCodeEntities(str);
  };

  const plain = decodeEntities(
    String(rawAnswer || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();

  if (!plain) {
    return '';
  }

  // Выделяем первое смысловое предложение (до 160 символов)
  const sentenceMatch = plain.match(/^(.{12,160}?[.!?])(?:\s|$)/);
  const firstSentence = sentenceMatch ? sentenceMatch[1].trim() : plain.slice(0, 140).trim();

  // Берём явный SSOT-термин rescueTerm из карточки (без эвристического перебора слов)
  let targetTerm = String(explicitRescueTerm || '').trim();
  if (!targetTerm && cardKey) {
    const cardObj = _resolveCardObjectByKey(cardKey);
    if (cardObj && typeof cardObj.rescueTerm === 'string' && cardObj.rescueTerm.trim()) {
      targetTerm = cardObj.rescueTerm.trim();
    }
  }
  if (!targetTerm) {
    const words = firstSentence.split(/\s+/).filter(Boolean);
    targetTerm = words[words.length - 1] || 'концепт';
  }

  const safeSentence = escapeHtmlStr(firstSentence);
  const safeTerm = escapeHtmlStr(targetTerm);
  const pillHTML = isMaskOpen
    ? `<span class="rescue-mask-pill rescue-mask-pill--revealed">✓ ${safeTerm}</span>`
    : `<button type="button" class="rescue-mask-pill" data-reveal-rescue-mask="${escapeHtmlStr(cardKey || '')}" title="Нажмите, чтобы проверить замаскированный ключевой термин">🔒 [ Вспомнить термин ]</button>`;

  let bodyWithMask = safeSentence;
  if (safeTerm && safeSentence.includes(safeTerm)) {
    bodyWithMask = safeSentence.replace(safeTerm, pillHTML);
  } else {
    bodyWithMask = safeSentence + ' – ' + pillHTML;
  }

  return `
    <div class="active-rescue-box" role="region" aria-label="Активное спасение памяти">
      <div class="active-rescue-head">
        <span>🛟 Зацепка для памяти</span>
        <span>${isMaskOpen ? 'Термин открыт' : 'Попробуйте вспомнить'}</span>
      </div>
      <div class="active-rescue-body">${bodyWithMask}</div>
    </div>`;
}
