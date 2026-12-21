'use strict';
/**
 * test_helpers.js
 * Единый модуль общих путей, кэшированного чтения артефактов и инвариантов (DRY)
 * для всех регрессионных и архитектурных сьютов в директории tests/.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const remnoteDir = path.join(rootDir, 'knowledge_base');
const academyPath = path.join(rootDir, 'academy.html');
const etalonyPath = path.join(rootDir, 'standards', 'standards.html');
const cardsJsonPath = path.join(rootDir, 'data', 'content', 'cards.json');
const projectContextPath = path.join(rootDir, 'PROJECT_CONTEXT.md');
const agentsMdPath = path.join(rootDir, 'AGENTS.md');
const fixturesDir = path.join(rootDir, 'tests', 'fixtures');
const schemaSqlPath = path.join(fixturesDir, 'test_db_schema.sql');

let _cache = null;
let _pyMasteryCache = null;
let _cardsBundleCache = null;

function getTestContext() {
  if (!_cache) {
    assert(fs.existsSync(academyPath), `academy.html missing at ${academyPath}`);
    assert(fs.existsSync(etalonyPath), `standards.html missing at ${etalonyPath}`);
    const academyHtmlRaw = fs.readFileSync(academyPath, 'utf-8');
    const etalonyHtmlRaw = fs.readFileSync(etalonyPath, 'utf-8');
    const academyHtml = academyHtmlRaw.replace(/\r\n/g, '\n');
    const etalonyHtml = etalonyHtmlRaw.replace(/\r\n/g, '\n');
    _cache = {
      rootDir,
      remnoteDir,
      academyPath,
      etalonyPath,
      projectContextPath,
      agentsMdPath,
      fixturesDir,
      schemaSqlPath,
      academyHtmlRaw,
      etalonyHtmlRaw,
      academyHtml,
      etalonyHtml,
      projectContext: fs.existsSync(projectContextPath) ? fs.readFileSync(projectContextPath, 'utf-8') : '',
      agentsMd: fs.existsSync(agentsMdPath) ? fs.readFileSync(agentsMdPath, 'utf-8') : '',
      viewPythonSkillSlice: academyHtml.slice(
        academyHtml.indexOf('function viewPythonSkill('),
        academyHtml.indexOf('function viewCardsHub(')
      ),
      cardsDueModeSlice: academyHtml.slice(
        academyHtml.indexOf('function renderCardsHubDueMode('),
        academyHtml.indexOf('function renderCardsHubFreeDeckMode(')
      )
    };
  }
  return _cache;
}

function getPyMastery() {
  if (!_pyMasteryCache) {
    const { academyHtml } = getTestContext();
    const m = academyHtml.match(/const PY_MASTERY = ({[\s\S]*?});\s*(?:const|let|var|function)/);
    assert(m, 'PY_MASTERY must be present in academy.html');
    _pyMasteryCache = JSON.parse(m[1]);
  }
  return _pyMasteryCache;
}

function assertCanonicalEtalonSync(message) {
  const ctx = getTestContext();
  assert.strictEqual(
    ctx.academyHtmlRaw.length,
    ctx.etalonyHtmlRaw.length,
    `Invariant 0: academy.html (${ctx.academyHtmlRaw.length} bytes) must match standards.html (${ctx.etalonyHtmlRaw.length} bytes) length`
  );
  assert.strictEqual(
    ctx.academyHtmlRaw,
    ctx.etalonyHtmlRaw,
    message || 'academy.html и standards.html обязаны быть строго побайтово идентичны!'
  );
}

function extractBraceBlock(text, startIdx) {
  let i = startIdx;
  while (i < text.length && text[i] !== '{' && text[i] !== '[') i++;
  const openCh = text[i];
  const closeCh = openCh === '{' ? '}' : ']';
  let depth = 0;
  let inS = false, inD = false, inT = false, inLC = false, inBC = false, esc = false, rxOk = true, inRx = false, inRxC = false;
  for (let p = i; p < text.length; p++) {
    const c = text[p];
    const n = text[p + 1] || '';
    if (inLC) { if (c === '\n') inLC = false; continue; }
    if (inBC) { if (c === '*' && n === '/') { inBC = false; p++; } continue; }
    if (inRx) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === '[') inRxC = true;
      else if (c === ']') inRxC = false;
      else if (c === '/' && !inRxC) { inRx = false; rxOk = false; }
      continue;
    }
    if (inS) { if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === "'") { inS = false; rxOk = false; } continue; }
    if (inD) { if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === '"') { inD = false; rxOk = false; } continue; }
    if (inT) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === '`') { inT = false; rxOk = false; }
      else if (c === '$' && n === '{') {
        let td = 1;
        p += 2;
        let ts = false, tdd = false, tb = false, te = false;
        while (p < text.length && td > 0) {
          const tc = text[p];
          if (te) { te = false; p++; continue; }
          if (tc === '\\') { te = true; p++; continue; }
          if (ts) { if (tc === "'") ts = false; }
          else if (tdd) { if (tc === '"') tdd = false; }
          else if (tb) { if (tc === '`') tb = false; }
          else {
            if (tc === "'") ts = true;
            else if (tc === '"') tdd = true;
            else if (tc === '`') tb = true;
            else if (tc === '{') td++;
            else if (tc === '}') td--;
          }
          if (td > 0) p++;
        }
      }
      continue;
    }
    if (c === '/' && n === '/') { inLC = true; p++; continue; }
    if (c === '/' && n === '*') { inBC = true; p++; continue; }
    if (c === "'") { inS = true; continue; }
    if (c === '"') { inD = true; continue; }
    if (c === '`') { inT = true; continue; }
    if (c === '/' && rxOk) { inRx = true; continue; }
    if (c === '{' || c === '[') { depth++; rxOk = true; }
    else if (c === '}' || c === ']') {
      depth--;
      rxOk = false;
      if (depth === 0 && c === closeCh) return text.slice(i, p + 1);
    } else if ('=(:,;!&|?+-*%^~<>'.includes(c)) {
      rxOk = true;
    } else if (!/\s/.test(c)) {
      if (/[A-Za-z0-9_$]/.test(c)) {
        const tail = text.slice(Math.max(0, p - 8), p + 1);
        rxOk = /\b(?:return|typeof|delete|void|throw|case|in|of|else|await|yield)$/.test(tail);
      } else {
        rxOk = false;
      }
    }
  }
  throw new Error('Не найдена закрывающая скобка блока');
}

function loadCardRenderersAndDecks() {
  if (_cardsBundleCache) return _cardsBundleCache;
  assertCanonicalEtalonSync('Invariant 0: academy.html должен совпадать со standards/standards.html');
  const { etalonyHtmlRaw: html } = getTestContext();

  function extractConst(name) {
    const re = new RegExp('(?:^|[\\n>])\\s*(?:const|var|let)\\s+' + name + '\\s*=\\s*(?=[\\{\\[])');
    const m = re.exec(html);
    assert(m, 'Не найдена константа ' + name);
    return 'var ' + name + ' = ' + extractBraceBlock(html, m.index + m[0].length) + ';';
  }

  function extractFunc(name) {
    const re = new RegExp('(?:^|\\n)\\s*function\\s+' + name + '\\s*\\(');
    const m = re.exec(html);
    assert(m, 'Не найдена функция ' + name);
    const bodyStart = html.indexOf('{', m.index + m[0].length);
    return html.slice(m.index, bodyStart).trim() + ' ' + extractBraceBlock(html, bodyStart);
  }

  const sandbox = {
    window: {},
    uiSession: { rescueMaskRevealed: Object.create(null) },
    console, RegExp, Set, Map, Array, Object, String, Number, Boolean, Math, JSON
  };
  sandbox.window = sandbox;
  ['BIG_O_PATTERNS', 'PY_KEYWORDS', 'PY_BUILTINS', 'SQL_KEYWORDS', 'BASH_COMMANDS'].forEach((cn) => {
    const re = new RegExp('(?:^|\\n)\\s*(?:const|var|let)\\s+' + cn + '\\s*=');
    const m = re.exec(html);
    if (m) {
      const start = m.index + m[0].length;
      const tail = html.slice(start).trimStart();
      if (tail.startsWith('[') || tail.startsWith('{')) {
        vm.runInNewContext('var ' + cn + ' = ' + extractBraceBlock(html, start) + ';', sandbox);
      } else {
        const lineEnd = html.indexOf(';\n', start);
        if (lineEnd !== -1) vm.runInNewContext('var ' + cn + ' = ' + html.slice(start, lineEnd) + ';', sandbox);
      }
    }
  });
  [
    'escapeHtmlStr', '_escCodeHtml', '_decodeCodeEntities', 'detectCodeLang',
    'normalizeMathFormulaInner', 'tagInlineCodeAtoms', 'highlightWithRegex',
    'capitalizeSentenceStart', 'hasTerminalPunctuation', 'formatSemicolonAnswerParts',
    'highlightPythonTokens', 'highlightSyntax', 'autoWrapInlineCodeSegments',
    'formatRichInlineText', 'formatCardQuestionHTML', 'formatCardAnswerHTML',
    'formatTechCardRichHTML', 'formatTaskRichHTML', '_resolveCardObjectByKey',
    'buildActiveRescueScaffoldHTML'
  ].forEach(fn => vm.runInNewContext(extractFunc(fn), sandbox));

  const masteryNames = [
    'HR_MASTERY', 'PY_MASTERY', 'WEB_MASTERY', 'BACKEND_MASTERY',
    'ALGO_MASTERY', 'DB_MASTERY', 'ARCH_MASTERY', 'INFRA_MASTERY'
  ];
  masteryNames.forEach(mn => vm.runInNewContext(extractConst(mn), sandbox));
  vm.runInNewContext(extractConst('HR_KEYWORD_CARDS'), sandbox);
  vm.runInNewContext(extractConst('TECH_INTERVIEW_CARDS'), sandbox);

  const allDecks = {};
  masteryNames.forEach(mn => Object.assign(allDecks, sandbox[mn].decks || {}));
  sandbox.ALL_DECKS_COMBINED = allDecks;
  const cardsJson = JSON.parse(fs.readFileSync(cardsJsonPath, 'utf8'));

  _cardsBundleCache = {
    html,
    sandbox,
    masteryNames,
    allDecks,
    cardsJson,
    hrCards: sandbox.HR_KEYWORD_CARDS,
    techCards: sandbox.TECH_INTERVIEW_CARDS
  };
  return _cardsBundleCache;
}

module.exports = {
  rootDir,
  remnoteDir,
  academyPath,
  etalonyPath,
  cardsJsonPath,
  projectContextPath,
  agentsMdPath,
  fixturesDir,
  schemaSqlPath,
  getTestContext,
  getPyMastery,
  assertCanonicalEtalonSync,
  extractBraceBlock,
  loadCardRenderersAndDecks
};
