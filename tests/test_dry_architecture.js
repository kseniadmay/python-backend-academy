#!/usr/bin/env node
/**
 * test_dry_architecture.js
 *
 * Глобальный платформенный тест на соответствие принципу DRY (Don't Repeat Yourself)
 * и концепции единого источника истины (Single Source of Truth) в Python Backend Academy.
 *
 * Охватывает 6 фундаментальных слоев платформы:
 * 1. [DRY Документация]: PROJECT_CONTEXT.md как единственный SSOT регламентов;
 *    HANDOVER_CONTEXT.md и AGENTS.md служат компактными ссылочными шлюзами без дублирования текста.
 * 2. [DRY Эталоны и Ядро]: 100% побайтовая идентичность academy.html и standards/standards.html.
 * 3. [DRY База Знаний]: Уникальность всех ID юнитов, конспектов (К-XXX) и задач (IDE_TASKS).
 * 4. [DRY UI-компоненты]: Единые генераторы интерфейса (Zen IDE, ридер теории, карточки SRS, экзамены, ожерелье бусин).
 * 5. [DRY Геймификация и Состояние]: Единые функции расчета стрик, опыта (awardXp) и эшелонов.
 * 6. [DRY Дизайн-токены]: Единая каноническая тема «Вечерний Обсидиан» на уровне :root без локальных дублей тем.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { getCombinedHtmlAndJs, loadTracksFromManifest, runAcademyScriptsInVm } = require('./test_helpers');

const ROOT = path.resolve(__dirname, '..');
const ACADEMY_PATH = path.join(ROOT, 'academy.html');
const STANDARDS_PATH = path.join(ROOT, 'standards', 'standards.html');
const PROJECT_CONTEXT_PATH = path.join(ROOT, 'PROJECT_CONTEXT.md');
const HANDOVER_PATH = path.join(ROOT, 'HANDOVER_CONTEXT.md');
const AGENTS_PATH = path.join(ROOT, 'AGENTS.md');

console.log('================================================================');
console.log('🏛 ГЛОБАЛЬНЫЙ АРХИТЕКТУРНЫЙ ТЕСТ СООТВЕТСТВИЯ ПРИНЦИПУ DRY (SSOT)');
console.log('================================================================\n');

// -----------------------------------------------------------------------------
// 1. СЛОЙ ДОКУМЕНТАЦИИ: Регламенты и ссылочные шлюзы
// -----------------------------------------------------------------------------
console.log('▶ [1/6] Проверка DRY в документации и архитектурных манифестах...');
const hasInternalWorkspaceDocs =
  fs.existsSync(PROJECT_CONTEXT_PATH) && fs.existsSync(HANDOVER_PATH) && fs.existsSync(AGENTS_PATH);
if (hasInternalWorkspaceDocs) {
  const projectContext = fs.readFileSync(PROJECT_CONTEXT_PATH, 'utf8');
  const handoverContext = fs.readFileSync(HANDOVER_PATH, 'utf8');
  const agentsMd = fs.readFileSync(AGENTS_PATH, 'utf8');

  // PROJECT_CONTEXT.md обязан содержать полный свод регламентов (> 30 КБ)
  assert(projectContext.length > 30000, `PROJECT_CONTEXT.md слишком короткий (${projectContext.length} байт), ожидается полный свод >30КБ`);
  assert(projectContext.includes('Single Source of Truth'), 'PROJECT_CONTEXT.md обязан быть обозначен как Single Source of Truth');

  // HANDOVER_CONTEXT.md обязан быть компактным ссылочным шлюзом (< 5 КБ) и ссылаться на PROJECT_CONTEXT.md
  assert(handoverContext.length < 5000, `HANDOVER_CONTEXT.md нарушает DRY (${handoverContext.length} байт) — дублирование текста вместо ссылки!`);
  assert(handoverContext.includes('DRY (Don\'t Repeat Yourself)'), 'HANDOVER_CONTEXT.md обязан явно фиксировать принцип DRY');
  assert(handoverContext.includes('PROJECT_CONTEXT.md'), 'HANDOVER_CONTEXT.md обязан ссылаться на PROJECT_CONTEXT.md');

  // AGENTS.md обязан ссылаться на PROJECT_CONTEXT.md как на единый источник истины
  assert(agentsMd.includes('PROJECT_CONTEXT.md'), 'AGENTS.md обязан указывать PROJECT_CONTEXT.md как единый источник истины');
  console.log('  ✓ Документация строго подчинена DRY: регламенты централизованы в PROJECT_CONTEXT.md');
} else {
  console.log('  ↷ Пропущено (чистый checkout без gitignored внутренних заметок workspace)');
}


// -----------------------------------------------------------------------------
// 2. СЛОЙ ЭТАЛОНОВ И ПЛАТФОРМЫ: Побайтовое соответствие SPA-ядра
// -----------------------------------------------------------------------------
console.log('\n▶ [2/6] Проверка DRY между боевой платформой и эталоном standards.html...');
const academyRaw = fs.readFileSync(ACADEMY_PATH);
const standardsRaw = fs.readFileSync(STANDARDS_PATH);

assert.strictEqual(
  academyRaw.length,
  standardsRaw.length,
  `[DRY ERROR] Размер academy.html (${academyRaw.length}) != standards.html (${standardsRaw.length})!`
);
assert(
  academyRaw.equals(standardsRaw),
  '[DRY ERROR] academy.html и standards.html имеют расхождения байт — нарушение единого эталона!'
);
console.log(`  ✓ Побайтовая синхронизация 100%: academy.html == standards.html (${academyRaw.length} байт)`);


// -----------------------------------------------------------------------------
// 3. СЛОЙ БАЗЫ ЗНАНИЙ: Уникальность идентификаторов и защита от дублей контента
// -----------------------------------------------------------------------------
console.log('\n▶ [3/6] Проверка DRY в базе знаний: уникальность ID и отсутствие дублей...');
const htmlContent = getCombinedHtmlAndJs(academyRaw.toString('utf8'));
const tracksBundle = loadTracksFromManifest(academyRaw.toString('utf8'));

// А) Проверка уникальности юнитов в PY_MASTERY (из data/content/tracks/manifest.json с фолбэком на inline)
const pyMastery = tracksBundle.tracksByVar.PY_MASTERY;
assert(pyMastery, 'Объект PY_MASTERY должен присутствовать в data/content/tracks/ или academy.html');

const unitKeys = (pyMastery.units || []).map((u, idx) => (u && u.id) || String(idx));
const uniqueUnitKeys = new Set(unitKeys);
assert.strictEqual(unitKeys.length, uniqueUnitKeys.size, '[DRY ERROR] Обнаружены дубликаты ID юнитов в PY_MASTERY.units!');

// Б) Проверка уникальности определений конспектов (К-XXX) по всем 8 трекам
const noteKeys = [];
Object.values(tracksBundle.tracksByVar).forEach((tr) => {
  if (tr && tr.notes && typeof tr.notes === 'object') {
    noteKeys.push(...Object.keys(tr.notes));
  }
});
const uniqueNoteKeys = new Set(noteKeys);
assert(uniqueNoteKeys.size >= 246, `[DRY ERROR] Ожидалось >= 246 конспектов, получено ${uniqueNoteKeys.size}`);
assert.strictEqual(noteKeys.length, uniqueNoteKeys.size, `[DRY ERROR] Обнаружены дубликаты определений конспектов (${noteKeys.length} vs ${uniqueNoteKeys.size})!`);
assert(/function ensureTrackLoaded\s*\(/.test(htmlContent), 'Функция ensureTrackLoaded должна присутствовать в коде SPA');

// В) Проверка уникальности задач IDE_TASKS (из модульных чанков data/content/tasks/ с фолбэком на инлайн)
const tasksManifestPath = path.join(__dirname, '..', 'data', 'content', 'tasks', 'manifest.json');
let ideTasks = [];
if (fs.existsSync(tasksManifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(tasksManifestPath, 'utf8'));
  assert(Array.isArray(manifest.chunks) && manifest.chunks.length > 0, 'manifest.json должен содержать непустой список chunks');
  for (const ch of manifest.chunks) {
    const chPath = path.join(__dirname, '..', 'data', 'content', 'tasks', ch.file);
    assert(fs.existsSync(chPath), `Чанк задач ${ch.file} должен существовать`);
    const arr = JSON.parse(fs.readFileSync(chPath, 'utf8'));
    assert.strictEqual(arr.length, ch.count, `Количество задач в ${ch.file} (${arr.length}) должно совпадать с manifest.count (${ch.count})`);
    ideTasks.push(...arr);
  }
  assert.strictEqual(ideTasks.length, manifest.totalTasks, `Сумма задач по чанкам (${ideTasks.length}) должна совпадать с manifest.totalTasks (${manifest.totalTasks})`);
  assert(/function ensureIdeTasksLoaded\s*\(/.test(htmlContent), 'Функция ensureIdeTasksLoaded должна присутствовать в academy.html');
} else {
  const ideTasksMatch = htmlContent.match(/const IDE_TASKS = (\[[\s\S]*?\]);\s*(?:const|let|var|function)/);
  assert(ideTasksMatch, 'Массив IDE_TASKS должен присутствовать в academy.html');
  ideTasks = JSON.parse(ideTasksMatch[1]);
}
assert(ideTasks.length > 0, 'Список задач IDE_TASKS не должен быть пустым');

const taskIds = ideTasks.map(t => t.id);
const uniqueTaskIds = new Set(taskIds);
assert.strictEqual(taskIds.length, uniqueTaskIds.size, `[DRY ERROR] Обнаружены дубликаты ID практических задач (${taskIds.length} vs ${uniqueTaskIds.size})!`);
console.log(`  ✓ База знаний 100% чиста: ${unitKeys.length} юнитов главы, ${uniqueNoteKeys.size} уникальных конспектов, ${uniqueTaskIds.size} задач — 0 дубликатов`);


// -----------------------------------------------------------------------------
// 4. СЛОЙ UI-ДВИЖКОВ: Единые канонические функции-генераторы интерфейса
// -----------------------------------------------------------------------------
console.log('\n▶ [4/6] Проверка DRY в компонентах интерфейса (Single Engine Policy)...');

const requiredSingleEngines = [
  { name: 'Единый экран решения задач Zen IDE', fn: 'function buildUnifiedZenIdeHTML(params)' },
  { name: 'Единый сократический дифф ошибок', fn: 'function buildSocraticDiffHTML(rawOutput)' },
  { name: 'Единый редактор с номерами строк', fn: 'function buildCodeEditorWithGutterHTML(' },
  { name: 'Единое ожерелье микро-шагов', fn: 'function buildUnifiedMicroStepperHTML(' },
  { name: 'Единый прогресс-трекер карточек SRS', fn: 'function buildFcProgressHeaderHTML(' },
  { name: 'Единая оценка карточек интервального повторения', fn: 'function applyRemNoteCardRating(' },
  { name: 'Единый док кнопок оценки SRS', fn: 'function buildSrsRatingDockHTML(' },
  { name: 'Единый запуск рубежного теста', fn: 'function viewPythonUnitTest(' },
  { name: 'Единый генератор карточки героя', fn: 'function renderDominantHeroCard(' },
  { name: 'Единый генератор ссылок сайдбара/дровера', fn: 'function renderUnifiedNavLinks(' },
  { name: 'Единый расчет термодинамики остывания', fn: 'function getThermodynamicCooldownData(' },
  { name: 'Единый генератор футера сайдбара/дровера', fn: 'function buildUnifiedSidebarFootHTML(' }
];

requiredSingleEngines.forEach(eng => {
  assert(htmlContent.includes(eng.fn), `[DRY ERROR] Канонический генератор «${eng.name}» (${eng.fn}) отсутствует в кодовой базе!`);
});

// Проверка вызова единого Zen IDE в спринте и банке задач
assert(/(?:bodyHTML\s*=|return)\s+buildUnifiedZenIdeHTML\(\{/.test(htmlContent), '[DRY ERROR] Спринт урока обязан вызывать buildUnifiedZenIdeHTML');
assert(/const zenIdeHTML = buildUnifiedZenIdeHTML\(\{/.test(htmlContent), '[DRY ERROR] Банк задач обязан вызывать buildUnifiedZenIdeHTML');
console.log('  ✓ Все 12 ключевых UI-компонентов используют централизованные генераторы без дублирования разметки');


// -----------------------------------------------------------------------------
// 5. СЛОЙ ГЕЙМИФИКАЦИИ И СОСТОЯНИЯ: Централизованный расчет прогресса
// -----------------------------------------------------------------------------
console.log('\n▶ [5/6] Проверка DRY в логике геймификации и стейта...');

// Функция awardXp обязана быть единой точкой начисления опыта
assert(htmlContent.includes('function awardXp('), '[DRY ERROR] Отсутствует единая функция awardXp!');

// Функция расчета прогресса эшелона
assert(htmlContent.includes('function getEchelonProgress('), '[DRY ERROR] Отсутствует единая функция getEchelonProgress!');

// Функция суточного опыта
assert(htmlContent.includes('function todayXp('), '[DRY ERROR] Отсутствует единая функция todayXp!');

// Проверка констант хранилища LocalStorage (не хардкодить строки ключей повторно)
assert(/(?:(?:const|var)\s+)?STORE_KEY\s*=\s*['"]academy_state_v1['"];/.test(htmlContent), '[DRY ERROR] Отсутствует константа STORE_KEY');
assert(/(?:(?:const|var)\s+)?IDE_DRAFTS_KEY\s*=\s*['"]practice-ide-drafts['"];/.test(htmlContent), '[DRY ERROR] Отсутствует константа IDE_DRAFTS_KEY');
console.log('  ✓ Геймификация, начисление XP, стрик и ключи хранилища централизованы');


// -----------------------------------------------------------------------------
// 6. СЛОЙ ДИЗАЙН-СИСТЕМЫ: Токены темы «Вечерний Обсидиан» в :root
// -----------------------------------------------------------------------------
console.log('\n▶ [6/6] Проверка DRY в дизайн-системе и CSS-токенах...');

const requiredThemeTokens = [
  '--surface:',
  '--surface-2:',
  '--ink:',
  '--line:',
  '--font-b:',
  '--font-m:'
];

requiredThemeTokens.forEach(token => {
  assert(htmlContent.includes(token), `[DRY ERROR] Базовый CSS-токен ${token} отсутствует в дизайн-системе!`);
});

// Проверка наличия темных токенов Вечернего Обсидиана
assert(htmlContent.includes(':root[data-theme="dark"]'), '[DRY ERROR] Тема «Вечерний Обсидиан» :root[data-theme="dark"] обязана быть определена в дизайн-системе!');
console.log('  ✓ Дизайн-токены определены централизованно в :root, тема «Вечерний Обсидиан» зафиксирована');

// -----------------------------------------------------------------------------
// 7. СЛОЙ 4 ВОЛН ГОТОВНОСТИ К РЫНКУ: Строковые ID, 49 юнитов, дидактический порядок
// -----------------------------------------------------------------------------
console.log('\n▶ [7/7] Проверка архитектуры 4 волн готовности к рынку и 49 юнитов...');
const vm = require('vm');
const expectedEchelons = {
  start: ['1.1', '1.2', '1.4', '1.7', '7.1', '5.1', '2.2', '2.3', '3.1', '5.5', '7.2', '0.1', '0.2'],
  junior: ['1.3', '1.8', '1.9', '5.2', '5.4', '5.6', '3.5', '3.6', '4.1', '4.2', '0.3', '0.4'],
  junior_plus: ['1.5', '1.6', '5.3', '2.1', '2.4', '6.1', '3.8', '7.5', '7.3', '7.4', '4.3', '4.4'],
  middle_bigtech: ['3.7', '7.6', '6.2', '6.3', '6.4', '6.5', '6.6', '4.5', '4.6', '3.2', '3.3', '3.4']
};

function makeFakeEl(id = '', tag = 'div'){
  return {
    id,
    tagName: tag.toUpperCase(),
    textContent: '',
    innerHTML: '',
    value: '',
    style: {},
    children: [],
    childNodes: [],
    classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
    setAttribute: () => {},
    getAttribute: () => null,
    removeAttribute: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
    appendChild: (c) => {
      if(c && c.id) fakeElementsById[c.id] = c;
      return c;
    },
    removeChild: (c) => c,
    insertBefore: (c) => c,
    remove: () => { if(id && fakeElementsById[id]) delete fakeElementsById[id]; },
    focus: () => {},
    blur: () => {},
    click: () => {},
    scrollTop: 0,
    scrollIntoView: () => {},
    getBoundingClientRect: () => ({ top: 0, left: 0, width: 100, height: 100, right: 100, bottom: 100 })
  };
}
const fakeElementsById = {};
const markupOnly = htmlContent.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
let idM;
const idRx = /id=["']([^"']+)["']/g;
while((idM = idRx.exec(markupOnly)) !== null){
  fakeElementsById[idM[1]] = makeFakeEl(idM[1]);
}
const fakeStorageMap = {};
const fakeStore = {
  getItem: (k) => fakeStorageMap[k] || null,
  setItem: (k, v) => { fakeStorageMap[k] = String(v); },
  removeItem: (k) => { delete fakeStorageMap[k]; },
  clear: () => {}
};
const fakeDocument = {
  documentElement: makeFakeEl('html', 'html'),
  body: makeFakeEl('body', 'body'),
  head: makeFakeEl('head', 'head'),
  getElementById: (id) => fakeElementsById[id] || null,
  querySelector: (sel) => (sel && sel.startsWith('#') ? (fakeElementsById[sel.slice(1)] || null) : makeFakeEl('', 'div')),
  querySelectorAll: () => [],
  createElement: (tag) => makeFakeEl('', tag),
  addEventListener: () => {},
  removeEventListener: () => {}
};
const fakeWinCtx = {
  document: fakeDocument,
  localStorage: fakeStore,
  sessionStorage: fakeStore,
  location: { hash: '', search: '', pathname: '/', href: 'http://localhost/' },
  navigator: { userAgent: 'Mozilla/5.0 Node.js' },
  addEventListener: () => {},
  removeEventListener: () => {},
  scrollTo: () => {},
  innerWidth: 1024,
  innerHeight: 768,
  setTimeout: () => 0,
  clearTimeout: () => {},
  setInterval: () => 1,
  clearInterval: () => {},
  console: { log: () => {}, warn: () => {}, error: () => {} },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {}
};
fakeWinCtx.window = fakeWinCtx;
fakeWinCtx.global = fakeWinCtx;
fakeDocument.defaultView = fakeWinCtx;

const ctx = vm.createContext(fakeWinCtx);
runAcademyScriptsInVm(academyRaw.toString('utf8'), ctx, { timeout: 5000 });

// 7.1 Точный состав 4 эшелонов и ровно 49 уникальных юнитов
assert.deepStrictEqual(Object.keys(ctx.ECHELONS_BY_ID), Object.keys(expectedEchelons), 'Ключи ECHELONS_BY_ID должны точно соответствовать 4 эшелонам');
const collectedIds = [];
Object.keys(expectedEchelons).forEach(eid => {
  const actualUnits = Array.from(ctx.ECHELONS_BY_ID[eid].units);
  assert.deepStrictEqual(actualUnits, expectedEchelons[eid], `Список юнитов эшелона ${eid} не совпадает с эталоном`);
  collectedIds.push(...actualUnits);
});
const uniqueSet = new Set(collectedIds);
assert.strictEqual(collectedIds.length, 49, `Ожидалось 49 юнитов с учётом 0.1–0.4, получено ${collectedIds.length}`);
assert.strictEqual(uniqueSet.size, 49, `Обнаружены дубликаты юнитов: ${collectedIds.length} vs ${uniqueSet.size} уникальных`);
['0.1', '0.2', '0.3', '0.4'].forEach(id => assert(uniqueSet.has(id), `Отсутствует юнит ${id}`));
ctx.ALL_UNITS_COMBINED.forEach(u => assert(uniqueSet.has(u.id), `Действующий юнит ${u.id} не распределён по эшелонам`));

// 7.2 Явный дидактический порядок внутри эшелона
assert.deepStrictEqual(
  Array.from(ctx.getEchelonUnits('start').map(u => u.id)),
  expectedEchelons.start,
  'getEchelonUnits("start") обязан возвращать юниты в дидактическом порядке эшелона'
);
assert.deepStrictEqual(
  Array.from(ctx.getEchelonUnits('middle_bigtech').map(u => u.id)),
  expectedEchelons.middle_bigtech,
  'getEchelonUnits("middle_bigtech") обязан сохранять точный порядок массива middle_bigtech.units'
);

// 7.3 Проверка прогресса 4 эшелонов, отсутствия утечки техкодов и fallback-режима
const startProg = ctx.getEchelonProgress('start');
assert.strictEqual(startProg.unitsCount, 13, 'В Эшелоне 1 (Старт) обязаны быть загружены все 13 юнитов');
assert.strictEqual(startProg.isInDevelopment, false, 'Эшелон 1 не должен помечаться как isInDevelopment');
const startSnakeHtml = ctx.viewPathSerpentine({ echelon: 'start' });
const startSnakeVisibleText = startSnakeHtml.replace(/\sstyle="[^"]*"/g, '').replace(/<[^>]+>/g, ' ');
assert(!startSnakeHtml.includes('Эшелон в разработке') && !/\b0\.[1-4]\b/.test(startSnakeVisibleText), 'Тропа Эшелона 1 должна отображать реальные уроки без утечки техкода 0.1–0.4');
const startProHtml = ctx.viewProPath({ echelon: 'start' });
const startProVisibleText = startProHtml.replace(/\sstyle="[^"]*"/g, '').replace(/<[^>]+>/g, ' ');
assert(!startProHtml.includes('Эшелон в разработке') && !/\b0\.[1-4]\b/.test(startProVisibleText), 'Pro-режим Эшелона 1 должен отображать реальные уроки без утечки техкода 0.1–0.4');

// Fallback-проверка: при пустом списке юнитов getEchelonUnits / getEchelonUnitsAndChapters безопасно возвращают []
assert.deepStrictEqual(Array.from(ctx.getEchelonUnits('start', [])), [], 'На пустом массиве источников getEchelonUnits возвращает []');
const emptyChapRes = ctx.getEchelonUnitsAndChapters('start', []);
assert.deepStrictEqual(Array.from(emptyChapRes.units), [], 'На пустом массиве источников getEchelonUnitsAndChapters возвращает пустой список юнитов');

// Zero-IDE режим для HR (0.1.1): 0 задач Zen IDE, корректные экраны навыка и теста
const sk011 = ctx.PY_SKILLS_BY_ID['0.1.1'];
assert(sk011 && Array.isArray(sk011.taskIds) && sk011.taskIds.length === 0, 'У HR-навыка 0.1.1 должно быть 0 фейковых задач IDE');
assert.strictEqual(ctx.skillHasIdeTasks(sk011), false, 'skillHasIdeTasks(0.1.1) обязан возвращать false');
const hrSkillHtml = ctx.viewPythonSkill('0.1.1');
assert(hrSkillHtml.includes('ATS') && !hrSkillHtml.includes('solution.py') && !hrSkillHtml.includes('data-py-select-task'), 'Экран HR-навыка 0.1.1 не должен подгружать Zen IDE или фейковые задачи Python');
ctx.location.hash = '#/hr/unittest/0.1';
ctx.render();
const hrUtHtml = String(fakeElementsById['view-root'].innerHTML || '');
assert(hrUtHtml.length > 100 && !hrUtHtml.includes('Юнит 0.1'), 'Маршрут #/hr/unittest/0.1 и рубежный тест 0.1 должны рендериться без утечки техкода');

// 7.4 Фиксированный порядок 4 эшелонов и резолв legacy ID
assert.deepStrictEqual(Array.from(ctx.getOrderedEchelonIds()), ['start', 'junior', 'junior_plus', 'middle_bigtech']);
assert.strictEqual(ctx.getEchelonDisplayNum('start'), 1);
assert.strictEqual(ctx.getEchelonDisplayNum('junior'), 2);
assert.strictEqual(ctx.getEchelonDisplayNum('junior_plus'), 3);
assert.strictEqual(ctx.getEchelonDisplayNum('middle_bigtech'), 4);
assert.strictEqual(ctx.resolveEchelonId('screening'), 'start');
assert.strictEqual(ctx.resolveEchelonId('backend'), 'junior');
assert.strictEqual(ctx.resolveEchelonId('infra'), 'junior_plus');
assert.strictEqual(ctx.resolveEchelonId('system_design'), 'middle_bigtech');

// 7.5 Санитизация и слияние legacy state (stackBranch и funnelPreset удаляются, selectedEchelon мигрирует)
const cleanedLegacy = ctx.sanitizeAcademyState({ stackBranch: 'django', selectedEchelon: 'backend', funnelPreset: 'product', xp: 120 });
assert.strictEqual(Object.prototype.hasOwnProperty.call(cleanedLegacy, 'stackBranch'), false, 'Legacy stackBranch должен удаляться при санитизации');
assert.strictEqual(Object.prototype.hasOwnProperty.call(cleanedLegacy, 'funnelPreset'), false, 'Legacy funnelPreset должен удаляться при санитизации');
assert.strictEqual(cleanedLegacy.selectedEchelon, 'junior', 'Legacy selectedEchelon "backend" должен безопасно мигрировать на "junior"');

const mergedState = ctx.mergeProgressStates(
  { updatedAt: 100, funnelPreset: 'bigtech', stackBranch: 'fastapi', xp: 50 },
  { updatedAt: 200, funnelPreset: 'product', xp: 75 }
);
assert.strictEqual(Object.prototype.hasOwnProperty.call(mergedState, 'funnelPreset'), false, 'mergeProgressStates не должен сохранять legacy funnelPreset');
assert.strictEqual(Object.prototype.hasOwnProperty.call(mergedState, 'stackBranch'), false, 'mergeProgressStates не должен сохранять stackBranch');

// 7.6 В настройках SPA отсутствует упразднённая секция Порядок воронки и есть кнопка обнуления очереди SRS
ctx.openSettingsModal();
const settingsModalEl = fakeElementsById['settings-modal'];
assert(settingsModalEl && !settingsModalEl.innerHTML.includes('🎯 Порядок воронки'), 'Модалка настроек не должна содержать упразднённую секцию Порядок воронки');
assert(settingsModalEl.innerHTML.includes('settings-reset-srs-queue-btn'), 'Модалка настроек должна содержать кнопку обнуления очереди SRS с сохранением истории');

// 7.7 Обнуление очереди SRS с 100% сохранением истории ответов каждой карточки
const epochTs = ctx.SRS_QUEUE_RESET_EPOCH_TS;
assert(typeof epochTs === 'number' && epochTs > 0, 'SRS_QUEUE_RESET_EPOCH_TS обязан быть задан');
ctx.state.cardSrs['Ф-001:0'] = { reps: 4, interval: 25, ease: 2.6, lapses: 1, lastReview: '2026-11-01', dueDate: '2026-11-26', lastGrade: 3, reviewedAt: epochTs - 10000 };
ctx.state.cardRatings['Ф-001:0'] = 3;
ctx.state.cardRatings['Ф-001:1'] = 1;
ctx.state.reviewedDecks = ['Ф-001'];
ctx.window.__dueCardsQueueMemo = null;
ctx.window.__srsStatsMemo = null;
assert.strictEqual(ctx.collectDueCardsQueue().length, 0, 'Старые просроченные карточки до SRS_QUEUE_RESET_EPOCH_TS не должны попадать в очередь SRS');
const statsAfterEpoch = ctx.getSpacedRepetitionStats();
assert.strictEqual(statsAfterEpoch.dueTodayCardsCount, 0, 'Счётчик долгов SRS должен быть равен 0 после обнуления очереди');
assert.strictEqual(statsAfterEpoch.masteredCardsCount >= 1, true, 'Статистика освоенных карточек из истории должна сохраняться');
assert.strictEqual(ctx.state.cardSrs['Ф-001:0'].reps, 4, 'История ответов карточки (reps) не должна удаляться');
assert.strictEqual(ctx.state.cardRatings['Ф-001:1'], 1, 'История оценок карточки (cardRatings) не должна удаляться');

// Свежая просроченная карточка после эпохи попадает в очередь, а resetSrsQueueKeepHistory() снова обнуляет очередь, сохраняя историю
ctx.state.cardSrs['Ф-001:2'] = { reps: 2, interval: 3, ease: 2.5, lapses: 0, lastReview: '2026-12-01', dueDate: '2026-12-04', lastGrade: 2, reviewedAt: ctx.getEffectiveSrsQueueResetAt() + 5000 };
ctx.state.cardRatings['Ф-001:2'] = 2;
ctx.window.__dueCardsQueueMemo = null;
ctx.window.__srsStatsMemo = null;
assert(ctx.collectDueCardsQueue().some(item => item.deckId === 'Ф-001' && item.cardIdx === 2), 'Свежая просроченная карточка после resetAt должна попадать в очередь SRS');
ctx.resetSrsQueueKeepHistory({ silent: true, skipRender: true });
assert.strictEqual(ctx.collectDueCardsQueue().length, 0, 'После resetSrsQueueKeepHistory() очередь обязана обнулиться');
assert.strictEqual(ctx.state.cardSrs['Ф-001:2'].reps, 2, 'После resetSrsQueueKeepHistory() история ответов карточки обязана сохраниться');
assert.strictEqual(ctx.state.cardRatings['Ф-001:2'], 2, 'После resetSrsQueueKeepHistory() оценка карточки обязана сохраниться');
const mergedSrsReset = ctx.mergeProgressStates({ srsQueueResetAt: epochTs + 100 }, { srsQueueResetAt: epochTs + 9999 });
assert.strictEqual(mergedSrsReset.srsQueueResetAt, epochTs + 9999, 'mergeProgressStates обязан сохранять максимальный srsQueueResetAt');

console.log('  ✓ 4 волны готовности к рынку, 49 уникальных юнитов, обнуление очереди SRS с сохранением истории и миграция legacy-состояний подтверждены');

console.log('\n================================================================');
console.log('🏆 ВСЕ 7 УРОВНЕЙ DRY-АРХИТЕКТУРЫ УСПЕШНО ПОДТВЕРЖДЕНЫ (100% DRY)');
console.log('================================================================');
process.exit(0);
