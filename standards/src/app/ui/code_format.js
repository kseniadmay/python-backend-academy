import { escapeHtmlStr } from '../core/html.js';
import { _decodeCodeEntities, highlightPythonTokens, highlightSyntax } from './code_highlight.js';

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

/** @param {string | null | undefined} inner */
function normalizeMathFormulaInner(inner) {
  return String(inner || '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\times\b/g, '×')
    .replace(/\\(?:min|max|log)\b/g, (fn) => fn.slice(1))
    .replace(/\\/g, '')
    .trim();
}

/** @param {string} s */
function tagInlineCodeAtoms(s) {
  /** @type {string[]} */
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

/** @param {string | null | undefined} rawStr */
export function formatRichInlineText(rawStr) {
  let s = String(rawStr || '');
  if (!s) return '';

  s = s
    .replace(/<\/code>\s+([,.;:?!])/g, '</code>$1')
    .replace(/\(\s+<code>/g, '(<code>')
    .replace(/<\/code>\s+\)/g, '</code>)');
  s = s.replace(/&#x27;|&#039;|&apos;/gi, "'").replace(/&quot;/gi, '"');

  /** @type {string[]} */
  const fencedVault = [];
  s = s.replace(/```([a-z0-9_+-]+)?\s*([\s\S]*?)```/gi, (_, lang, codeInner) => {
    const tok = '\uE000FENCEDCODE' + fencedVault.length + '\uE001';
    const highlighted = highlightSyntax(
      escapeHtmlStr(_decodeCodeEntities(String(codeInner || '').replace(/^\n+|\n+$/g, ''))),
      lang || ''
    );
    fencedVault.push(
      `<pre class="quiz-question-code fc-code-block notranslate code-fmt-block" translate="no"><code class="notranslate" translate="no">${highlighted}</code></pre>`
    );
    return tok;
  });

  /** @type {string[]} */
  const safeTagVault = [];
  const allowedTagAttrs = new Set(['class', 'title', 'colspan', 'rowspan', 'dir', 'translate']);
  s = s.replace(
    /<(\/?)(code|strong|b|em|i|span|pre|br|p|div|ul|ol|li|h[1-6]|table|thead|tbody|tr|td|th|sup|sub|small)(\s+[^<>]*)?(\/?)>/gi,
    (_, slash, tagName, rawAttrs, selfClose) => {
      let cleanAttrs = '';
      if (!slash && rawAttrs) {
        const attrParts = [];
        const attrRx = /([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
        for (let m = attrRx.exec(rawAttrs); m !== null; m = attrRx.exec(rawAttrs)) {
          const aname = m[1].toLowerCase();
          if (!allowedTagAttrs.has(aname)) continue;
          const aval = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
          attrParts.push(aval === undefined ? ` ${aname}` : ` ${aname}="${escapeHtmlStr(aval)}"`);
        }
        cleanAttrs = attrParts.join('');
      }
      const rebuilt = `<${slash}${tagName.toLowerCase()}${cleanAttrs}${selfClose ? '/' : ''}>`;
      const tok = '\uE000SAFETAG' + safeTagVault.length + '\uE001';
      safeTagVault.push(rebuilt);
      return tok;
    }
  );
  s = s
    .replace(/&(?!([a-zA-Z0-9]+|#[0-9]{1,6}|#x[0-9a-fA-F]{1,6});)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  if (safeTagVault.length > 0) {
    s = s.replace(/\uE000SAFETAG(\d+)\uE001/g, (_, idx) => safeTagVault[Number(idx)] || '');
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

  /** @type {string[]} */
  const richCodeVault = [];
  s = s.replace(
    /<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>/gi,
    (match) => {
      const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';
      const normalized = /^<span\s+class="math-formula"/i.test(match)
        ? match.replace(
            /<span\s+class="math-formula"[^>]*>([^<]*)<\/span>/gi,
            (_, inner) => '<span class="math-formula">' + normalizeMathFormulaInner(inner) + '</span>'
          )
        : match;
      richCodeVault.push(normalized);
      return tok;
    }
  );

  s = s.replace(/\$([^$\n]+)\$/g, (_, inner) => {
    const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';
    richCodeVault.push('<span class="math-formula">' + normalizeMathFormulaInner(inner) + '</span>');
    return tok;
  });

  for (const [pattern, repl] of BIG_O_PATTERNS) {
    s = s.replace(/** @type {RegExp} */ (pattern), (match) => {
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

/** @param {string | null | undefined} html */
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

/** @param {string | null | undefined} rawText */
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

/** @param {string | null | undefined} rawText */
export function formatCardQuestionHTML(rawText) {
  const s = String(rawText || '')
    .trim()
    .replace(/^<p>\s*/i, '')
    .replace(/\s*<\/p>$/i, '')
    .replace(/&#x27;|&#039;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"');

  if (!s) return '';

  /** @param {string | null | undefined} codeLinesStr */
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
      ? `<div class="fc-q-statement code-fmt-lead">${formatRichInlineText(trailText)}</div>`
      : '';

    return `${leadHTML}<pre class="quiz-question-code fc-code-block notranslate code-fmt-left" translate="no"><code class="notranslate" translate="no">${highlighted}</code></pre>${trailHTML}`;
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

export {
  _decodeCodeEntities,
  _escCodeHtml,
  detectCodeLang,
  highlightPythonTokens,
  highlightSyntax,
} from './code_highlight.js';
