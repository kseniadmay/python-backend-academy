
/**
 * test_helpers.js
 * Единый модуль общих путей, кэшированного чтения артефактов и инвариантов (DRY)
 * для всех регрессионных и архитектурных сьютов в директории tests/.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const remnoteDir = path.join(rootDir, 'knowledge_base');
const academyPath = path.join(rootDir, 'academy.html');
const etalonyPath = path.join(rootDir, 'standards', 'standards.html');
const cardsJsonPath = path.join(rootDir, 'data', 'content', 'cards.json');
const tracksDir = path.join(rootDir, 'data', 'content', 'tracks');
const chunksDir = path.join(rootDir, 'data', 'content', 'chunks');
const tracksManifestPath = path.join(tracksDir, 'manifest.json');
const appBundlePath = path.join(tracksDir, 'app.bundle.js');
const appEntryPath = path.join(rootDir, 'standards', 'src', 'app', 'standalone_entry.js');
const LAZY_CHUNK_IDS = ['tech_interview', 'hr_screening', 'boss_tasks', 'curriculum', 'py_runtime'];
const projectContextPath = path.join(rootDir, 'PROJECT_CONTEXT.md');
const agentsMdPath = path.join(rootDir, 'AGENTS.md');
const fixturesDir = path.join(rootDir, 'tests', 'fixtures');
const schemaSqlPath = path.join(fixturesDir, 'test_db_schema.sql');

const MASTERY_TRACK_SPECS = [
  { id: 'hr', varName: 'HR_MASTERY' },
  { id: 'python', varName: 'PY_MASTERY' },
  { id: 'web', varName: 'WEB_MASTERY' },
  { id: 'backend', varName: 'BACKEND_MASTERY' },
  { id: 'algorithms', varName: 'ALGO_MASTERY' },
  { id: 'databases', varName: 'DB_MASTERY' },
  { id: 'architecture', varName: 'ARCH_MASTERY' },
  { id: 'infra', varName: 'INFRA_MASTERY' }
];

let _cache = null;
let _pyMasteryCache = null;
let _tracksBundleCache = null;
let _lazyChunksCache = null;
let _readableAppSrcCache = null;
let _readableStylesCache = null;
let _cardsBundleCache = null;

function loadLazyChunksFromDisk() {
  if (_lazyChunksCache) return _lazyChunksCache;
  const out = {};
  for (const cid of LAZY_CHUNK_IDS) {
    const fp = path.join(chunksDir, `${cid}.json`);
    if (fs.existsSync(fp)) {
      out[cid] = JSON.parse(fs.readFileSync(fp, 'utf-8'));
    }
  }
  _lazyChunksCache = out;
  return _lazyChunksCache;
}

function getReadableAppSourceFromEsm() {
  if (_readableAppSrcCache) return _readableAppSrcCache;
  const esbuildBin = path.join(
    rootDir,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'esbuild.cmd' : 'esbuild'
  );
  if (fs.existsSync(esbuildBin) && fs.existsSync(appEntryPath)) {
    const esbuildArgs = [appEntryPath, '--bundle', '--format=iife', '--target=es2020', '--charset=utf8'];
    const res =
      process.platform === 'win32'
        ? execFileSync('cmd.exe', ['/d', '/s', '/c', esbuildBin, ...esbuildArgs], {
            cwd: rootDir,
            encoding: 'utf-8',
            maxBuffer: 32 * 1024 * 1024,
          })
        : execFileSync(esbuildBin, esbuildArgs, {
            cwd: rootDir,
            encoding: 'utf-8',
            maxBuffer: 32 * 1024 * 1024,
          });
    _readableAppSrcCache = res.replace(/\r\n/g, '\n');
    return _readableAppSrcCache;
  }
  return null;
}

function getAppBundleSource(htmlText) {
  const srcHtml = typeof htmlText === 'string' ? htmlText : getTestContext().academyHtml;
  if (srcHtml.includes('function renderCardsHubDueMode(') && srcHtml.includes('function viewPythonSkill(')) {
    return srcHtml;
  }
  if (fs.existsSync(appBundlePath)) {
    const raw = fs.readFileSync(appBundlePath, 'utf-8').replace(/\r\n/g, '\n');
    if (raw.includes('function renderCardsHubDueMode(') && raw.includes('function viewPythonSkill(')) {
      return raw;
    }
    const readable = getReadableAppSourceFromEsm();
    if (readable) return readable;
    return raw;
  }
  return srcHtml;
}

function getReadableStylesSource() {
  if (_readableStylesCache !== null) return _readableStylesCache;
  const stylesDir = path.join(rootDir, 'standards', 'src', 'styles');
  if (!fs.existsSync(stylesDir)) {
    _readableStylesCache = '';
    return _readableStylesCache;
  }
  const files = fs.readdirSync(stylesDir).filter((f) => f.endsWith('.css')).sort();
  _readableStylesCache = files
    .map((f) => fs.readFileSync(path.join(stylesDir, f), 'utf-8').replace(/\r\n/g, '\n'))
    .join('\n');
  return _readableStylesCache;
}

function getCombinedHtmlAndJs(htmlText) {
  const srcHtml = typeof htmlText === 'string' ? htmlText : getTestContext().academyHtml;
  const stylesCss = getReadableStylesSource();
  const baseHtml = stylesCss
    ? srcHtml.replace(/<style\b[^>]*>[\s\S]*?<\/style>/i, () => `<style>\n${stylesCss}\n</style>`)
    : srcHtml;
  const appJs = getAppBundleSource(srcHtml);
  return appJs === srcHtml ? baseHtml : baseHtml + '\n' + appJs;
}

function loadTracksFromManifest(htmlFallback) {
  if (_tracksBundleCache) return _tracksBundleCache;
  const tracksById = {};
  const tracksByVar = {};
  const allNotes = {};
  const allDecks = {};
  const allUnitTests = {};
  const allUnits = [];
  let manifest = null;

  if (fs.existsSync(tracksManifestPath)) {
    manifest = JSON.parse(fs.readFileSync(tracksManifestPath, 'utf-8'));
    for (const spec of MASTERY_TRACK_SPECS) {
      const entry = manifest.tracks?.[spec.id];
      const filePath = path.join(tracksDir, (entry?.file) || `${spec.id}.json`);
      assert(fs.existsSync(filePath), `Отсутствует чанк трека: ${filePath}`);
      const obj = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      tracksById[spec.id] = obj;
      tracksByVar[spec.varName] = obj;
      Object.assign(allNotes, obj.notes || {});
      Object.assign(allDecks, obj.decks || {});
      Object.assign(allUnitTests, obj.unitTests || {});
      if (Array.isArray(obj.units)) allUnits.push(...obj.units);
    }
    const extraEntry = manifest.tracks?.extra;
    const extraPath = path.join(tracksDir, (extraEntry?.file) || 'extra.json');
    if (fs.existsSync(extraPath)) {
      const extraObj = JSON.parse(fs.readFileSync(extraPath, 'utf-8'));
      tracksById.extra = extraObj;
      tracksByVar.EXTRA_LESSONS = extraObj;
    }
  } else {
    const src = htmlFallback || getTestContext().etalonyHtmlRaw;
    for (const spec of MASTERY_TRACK_SPECS) {
      const re = new RegExp('(?:^|[\\n>])\\s*(?:const|var|let)\\s+' + spec.varName + '\\s*=\\s*(?=[\\{\\[])');
      const m = re.exec(src);
      assert(m, 'Не найдена константа ' + spec.varName + ' (ни в manifest.json, ни inline)');
      const obj = JSON.parse(extractBraceBlock(src, m.index + m[0].length));
      tracksById[spec.id] = obj;
      tracksByVar[spec.varName] = obj;
      Object.assign(allNotes, obj.notes || {});
      Object.assign(allDecks, obj.decks || {});
      Object.assign(allUnitTests, obj.unitTests || {});
      if (Array.isArray(obj.units)) allUnits.push(...obj.units);
    }
  }

  _tracksBundleCache = {
    manifest,
    tracksById,
    tracksByVar,
    allNotes,
    allDecks,
    allUnitTests,
    allUnits
  };
  return _tracksBundleCache;
}

function runAcademyScriptsInVm(htmlText, context, opts) {
  const options = opts || {};
  const scriptRegex = /<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/gi;
  for (let m = scriptRegex.exec(htmlText); m !== null; m = scriptRegex.exec(htmlText)) {
    const attrs = m[1] || '';
    if (/\bsrc\s*=|\btype\s*=\s*["']application\/json["']/i.test(attrs)) continue;
    const code = m[2].trim();
    if (!code) continue;
    vm.runInContext(code, context, { timeout: options.timeout || 5000 });
  }
  const isThin = context.__TRACKS_MODE__ === 'thin' && !context.__ACADEMY_APP_BOOTED__;
  if (isThin && fs.existsSync(appBundlePath)) {
    if (options.hydrateTracks !== false) {
      const bundle = loadTracksFromManifest(htmlText);
      if (!context.__TRACKS_DATA__) context.__TRACKS_DATA__ = {};
      const td = context.__TRACKS_DATA__;
      Object.keys(bundle.tracksByVar).forEach((vn) => {
        const cloned = JSON.parse(JSON.stringify(bundle.tracksByVar[vn]));
        if (cloned && typeof cloned === 'object') cloned._loaded = true;
        td[vn] = cloned;
      });
    }
    if (options.hydrateChunks !== false) {
      const lazyChunks = loadLazyChunksFromDisk();
      if (!context.__LAZY_CHUNKS_DATA__) context.__LAZY_CHUNKS_DATA__ = {};
      const cd = context.__LAZY_CHUNKS_DATA__;
      Object.keys(lazyChunks).forEach((cid) => {
        cd[cid] = JSON.parse(JSON.stringify(lazyChunks[cid]));
      });
    }
    const appCode = getReadableAppSourceFromEsm() || fs.readFileSync(appBundlePath, 'utf-8');
    vm.runInContext(appCode, context, { timeout: options.timeout || 5000 });
    // В тестовой VM-песочнице разворачиваем единый namespace __ACADEMY_API__ для обратной совместимости
    if (context.window?.__ACADEMY_API__) {
      Object.defineProperties(context.window, Object.getOwnPropertyDescriptors(context.window.__ACADEMY_API__));
    }
  }
}

function getTestContext() {
  if (!_cache) {
    assert(fs.existsSync(academyPath), `academy.html missing at ${academyPath}`);
    assert(fs.existsSync(etalonyPath), `standards.html missing at ${etalonyPath}`);
    const academyHtmlRaw = fs.readFileSync(academyPath, 'utf-8');
    const etalonyHtmlRaw = fs.readFileSync(etalonyPath, 'utf-8');
    const academyHtml = academyHtmlRaw.replace(/\r\n/g, '\n');
    const etalonyHtml = etalonyHtmlRaw.replace(/\r\n/g, '\n');
    const appJs = getAppBundleSource(academyHtml);
    const combinedSource = appJs === academyHtml ? academyHtml : academyHtml + '\n' + appJs;
    _cache = {
      rootDir,
      remnoteDir,
      academyPath,
      etalonyPath,
      tracksDir,
      tracksManifestPath,
      appBundlePath,
      projectContextPath,
      agentsMdPath,
      fixturesDir,
      schemaSqlPath,
      academyHtmlRaw,
      etalonyHtmlRaw,
      academyHtml,
      etalonyHtml,
      appJs,
      combinedSource,
      projectContext: fs.existsSync(projectContextPath) ? fs.readFileSync(projectContextPath, 'utf-8') : '',
      agentsMd: fs.existsSync(agentsMdPath) ? fs.readFileSync(agentsMdPath, 'utf-8') : '',
      cardsDueModeSlice: appJs.slice(
        appJs.indexOf('function renderCardsHubDueMode('),
        appJs.indexOf('function renderCardsHubFreeDeckMode(')
      )
    };
  }
  return _cache;
}

function getPyMastery() {
  if (!_pyMasteryCache) {
    const bundle = loadTracksFromManifest();
    assert(bundle.tracksByVar.PY_MASTERY, 'PY_MASTERY must be present in manifest.json or academy.html');
    _pyMasteryCache = bundle.tracksByVar.PY_MASTERY;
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
  const { etalonyHtmlRaw: html, appJs } = getTestContext();
  const codeSrc = appJs || html;

  function extractConst(name) {
    const re = new RegExp('(?:^|[\\n>])\\s*(?:const|var|let)\\s+' + name + '\\s*=\\s*(?=[\\{\\[])');
    const m = re.exec(codeSrc);
    assert(m, 'Не найдена константа ' + name);
    return 'var ' + name + ' = ' + extractBraceBlock(codeSrc, m.index + m[0].length) + ';';
  }

  function extractFunc(name) {
    const re = new RegExp('(?:^|\\n)\\s*function\\s+' + name + '\\s*\\(');
    const m = re.exec(codeSrc);
    assert(m, 'Не найдена функция ' + name);
    const bodyStart = codeSrc.indexOf('{', m.index + m[0].length);
    return codeSrc.slice(m.index, bodyStart).trim() + ' ' + extractBraceBlock(codeSrc, bodyStart);
  }

  const sandbox = {
    window: {},
    uiSession: { rescueMaskRevealed: Object.create(null) },
    console, RegExp, Set, Map, Array, Object, String, Number, Boolean, Math, JSON
  };
  sandbox.window = sandbox;
  ['BIG_O_PATTERNS', 'PY_KEYWORDS', 'PY_BUILTINS', 'SQL_KEYWORDS', 'BASH_COMMANDS'].forEach((cn) => {
    const re = new RegExp('(?:^|\\n)\\s*(?:(?:const|var|let)\\s+)?' + cn + '\\s*=');
    const m = re.exec(codeSrc);
    if (m) {
      const start = m.index + m[0].length;
      const tail = codeSrc.slice(start).trimStart();
      if (tail.startsWith('[') || tail.startsWith('{')) {
        vm.runInNewContext('var ' + cn + ' = ' + extractBraceBlock(codeSrc, start) + ';', sandbox);
      } else {
        const lineEnd = codeSrc.indexOf(';\n', start);
        if (lineEnd !== -1) vm.runInNewContext('var ' + cn + ' = ' + codeSrc.slice(start, lineEnd) + ';', sandbox);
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

  const masteryNames = MASTERY_TRACK_SPECS.map(s => s.varName);
  const tracksBundle = loadTracksFromManifest(html);
  masteryNames.forEach(mn => {
    sandbox[mn] = tracksBundle.tracksByVar[mn];
  });
  const lazyChunks = loadLazyChunksFromDisk();
  if (lazyChunks.hr_screening && Array.isArray(lazyChunks.hr_screening.HR_KEYWORD_CARDS)) {
    sandbox.HR_KEYWORD_CARDS = lazyChunks.hr_screening.HR_KEYWORD_CARDS;
  } else {
    vm.runInNewContext(extractConst('HR_KEYWORD_CARDS'), sandbox);
  }
  if (lazyChunks.tech_interview && Array.isArray(lazyChunks.tech_interview.TECH_INTERVIEW_CARDS)) {
    sandbox.TECH_INTERVIEW_CARDS = lazyChunks.tech_interview.TECH_INTERVIEW_CARDS;
  } else {
    vm.runInNewContext(extractConst('TECH_INTERVIEW_CARDS'), sandbox);
  }

  const allDecks = {};
  masteryNames.forEach(mn => Object.assign(allDecks, sandbox[mn].decks || {}));
  sandbox.ALL_DECKS_COMBINED = allDecks;
  const cardsJson = JSON.parse(fs.readFileSync(cardsJsonPath, 'utf8'));

  _cardsBundleCache = {
    html: getCombinedHtmlAndJs(html),
    codeSrc,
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
  tracksDir,
  chunksDir,
  tracksManifestPath,
  appBundlePath,
  MASTERY_TRACK_SPECS,
  LAZY_CHUNK_IDS,
  projectContextPath,
  agentsMdPath,
  fixturesDir,
  schemaSqlPath,
  getAppBundleSource,
  getCombinedHtmlAndJs,
  loadTracksFromManifest,
  loadLazyChunksFromDisk,
  runAcademyScriptsInVm,
  getTestContext,
  getPyMastery,
  assertCanonicalEtalonSync,
  extractBraceBlock,
  loadCardRenderersAndDecks
};
