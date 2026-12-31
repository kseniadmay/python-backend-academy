/** @param {string | null | undefined} s */
export function _escCodeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** @param {string | null | undefined} s */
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

/** @param {string | null | undefined} codeHtml */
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

/**
 * @param {string | null | undefined} codeHtml
 * @param {string=} explicitLang
 */
export function detectCodeLang(codeHtml, explicitLang) {
  const exp = String(explicitLang || '')
    .trim()
    .toLowerCase();
  const clean = _decodeCodeEntities(String(codeHtml || '').replace(/<[^>]+>/g, '')).trim();

  if (exp === 'diagram' || exp === 'ascii' || exp === 'mermaid' || /[┌┐└┘├┤│─┬┴┼►◄▲▼╔╗╚╝║═]/.test(clean)) {
    return { langLabel: exp && exp !== 'python' && exp !== 'code' ? exp : 'text', dotClass: '', normLang: 'text' };
  }

  /** @type {Record<string, { langLabel: string, dotClass: string, normLang: string }>} */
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

/**
 * @param {string} raw
 * @param {RegExp} tokRe
 * @param {(m: RegExpExecArray) => string} mapMatch
 */
function highlightWithRegex(raw, tokRe, mapMatch) {
  let out = '';
  let last = 0;
  for (let m = tokRe.exec(raw); m !== null; m = tokRe.exec(raw)) {
    if (m.index > last) out += _escCodeHtml(raw.slice(last, m.index));
    out += mapMatch(m);
    last = tokRe.lastIndex;
  }
  return out + _escCodeHtml(raw.slice(last));
}

/**
 * @param {string | null | undefined} codeHtml
 * @param {string=} explicitLang
 */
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
