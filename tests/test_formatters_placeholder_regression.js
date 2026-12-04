'use strict';

const assert = require('assert');
const vm = require('vm');
const { getTestContext, assertCanonicalEtalonSync } = require('./test_helpers');

console.log('--- Запуск регрессионного теста форматтеров и плейсхолдеров ---');

assertCanonicalEtalonSync();
const { etalonyHtml } = getTestContext();
const lines = etalonyHtml.split('\n');

function sliceBetween(startMarker, endMarker) {
  const sIdx = lines.findIndex(l => l.includes(startMarker));
  const eIdx = lines.findIndex((l, i) => i > sIdx && l.includes(endMarker));
  assert(sIdx !== -1 && eIdx !== -1, `Markers not found: ${startMarker} .. ${endMarker}`);
  return lines.slice(sIdx, eIdx).join('\n');
}

// 1. В эталоне не должно оставаться уязвимых ASCII-плейсхолдеров вида @@...@@
assert(!/@@(?:TI_CODE_BLOCK|TI_QCODE|TI_ICODE|SRS_CODE)_/.test(etalonyHtml), 'Устаревшие @@...@@ плейсхолдеры не должны использоваться в коде форматтеров');

// 2. Изолированный прогон всех форматтеров
const sandbox = {
  window: {},
  console,
  Math, JSON, Array, Object, String, Number, Boolean, RegExp, Date, Error, Set, Map,
};
sandbox.window = sandbox;

const code = [
  sliceBetween('function formatRichInlineText(', 'function renderConsoleOutputHtml('),
  sliceBetween('function escapeHtmlStr(', 'function buildSocraticHintsForTask('),
  sliceBetween('function formatCardAnswerHTML(', 'function buildDockQuantaBeadsHTML('),
  sliceBetween('function formatTechCardRichHTML(', 'function getDefaultTechInterviewState('),
].join('\n\n');

vm.runInNewContext(code, sandbox);

const cases = [
  {
    fn: 'formatTechCardRichHTML',
    input: 'Декоратор:\n```python\n@app.get("/users")\ndef get_users():\n    return []\n```\nи текст после `user@example.com` и `**kwargs`.',
    mustNotContain: ['@@', 'TI_CODE_BLOCK', '\uE000', '\uE001', '<code class="notranslate" translate="no"><span class="tok-dec">@example.com'],
    mustContain: ['<span class="tok-dec">@app.get</span>', 'user@example.com'],
  },
  {
    fn: 'formatTechCardRichHTML',
    input: 'Bash:\n```bash\necho $1 $HOME $$\n```\nи `echo $USER $PATH` и `**a**` и `**kwargs` и `**args`',
    mustNotContain: ['math-formula', '<strong', '@@', '\uE000', '\uE001'],
    mustContain: ['<span class="tok-builtin">$HOME</span> $$', 'echo $USER $PATH'],
  },
  {
    fn: 'formatTechCardRichHTML',
    input: 'Сложность:\n```python\n# O(n) алгоритм\nfor i in range(n): pass\n```\nА в тексте O(n) и `O(1)` и **важно**',
    mustContain: ['<span class="math-formula">O(n)</span>', '<strong style="color:var(--ink);font-weight:700;">важно</strong>'],
    checkNoFormulaInCode: true,
  },
  {
    fn: 'formatTechCardRichHTML',
    input: '- **`@classmethod`:** получает класс `cls`',
    mustNotContain: ['**', '\uE000', '\uE001'],
    mustContain: ['<strong style="color:var(--ink);font-weight:700;"><code', '<span class="tok-dec">@classmethod</span></code>:</strong>'],
  },
  {
    fn: 'formatTechCardRichHTML',
    input: 'Оператор is проверяет адрес, а сравнивают через == и != или := (и in тоже).',
    mustNotContain: ['\uE000', '\uE001'],
    mustContain: ['<code class="notranslate" translate="no"><span class="tok-kw">is</span></code>', '<code class="notranslate" translate="no"><span class="tok-op">==</span></code>', '<code class="notranslate" translate="no"><span class="tok-op">!=</span></code>', '<code class="notranslate" translate="no"><span class="tok-op">:=</span></code>', '<code class="notranslate" translate="no"><span class="tok-kw">in</span></code>'],
  },
  {
    fn: 'formatRichInlineText',
    input: 'Проверка `$a + $b` и `O(n)` и ```sql\nSELECT $1, $2 FROM t;\n``` и user@example.com',
    mustNotContain: ['>sql\n', 'user<code', 'user@<code', '\uE000', '\uE001'],
    mustContain: ['<span class="tok-sql-kw">SELECT</span>', 'user@example.com'],
    checkNoFormulaInCode: true,
  },
  {
    fn: 'formatCardQuestionHTML',
    input: 'Первый блок:\n```sql\nSELECT 1;\n```\nВторой блок:\n```python\nx = 1\n```',
    mustNotContain: ['>sql\n', '```', '\uE000', '\uE001'],
    mustContain: ['<span class="tok-sql-kw">SELECT</span>'],
  },
  {
    fn: 'formatTaskRichHTML',
    input: 'Используйте `echo $1` и `$$` и `r"^test$"` и **важно**',
    mustNotContain: ['\x01', '\uE000', '\uE001'],
    mustContain: ['<code>echo $1</code>', '<code>$$</code>', '<code>r"^test$"</code>', '<strong>важно</strong>'],
  },
  {
    fn: 'formatTaskRichHTML',
    input: '<p>Задача: напишите `echo $1` и `$$`</p>',
    mustNotContain: ['\x01', '\uE000', '\uE001'],
    mustContain: ['<code>echo $1</code>', '<code>$$</code>'],
  },
  {
    fn: 'formatCardAnswerHTML',
    input: 'Ошибка 401 — нет токена (`$1`); ошибка 403 — нет прав (`$$`)',
    mustNotContain: ['___TK_', '\uE000', '\uE001'],
    mustContain: ['401', '403'],
    checkNoFormulaInCode: true,
  },
];

for (const c of cases) {
  const out = sandbox[c.fn](c.input);
  for (const bad of (c.mustNotContain || [])) {
    assert(!out.includes(bad), `[${c.fn}] Forbidden substring ${JSON.stringify(bad)} in:\n${out}`);
  }
  for (const good of (c.mustContain || [])) {
    assert(out.includes(good), `[${c.fn}] Missing substring ${JSON.stringify(good)} in:\n${out}`);
  }
  if (c.checkNoFormulaInCode) {
    const codeBlocks = out.match(/<code\b[^>]*>[\s\S]*?<\/code>/gi) || [];
    for (const cb of codeBlocks) {
      assert(!/<span\s+class="math-formula"|<strong\b/i.test(cb), `[${c.fn}] Corrupted <code>: ${cb}`);
    }
  }
}

console.log('ALL FORMATTER & PLACEHOLDER REGRESSION TESTS PASSED!');
