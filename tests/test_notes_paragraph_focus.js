#!/usr/bin/env node
'use strict';
/**
 * test_notes_paragraph_focus.js
 *
 * Регрессионный тест точечного повторения конкретного параграфа в #/notes-review
 * после ошибок в карточках и практических задачах (защита от когнитивного скольжения).
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const academyPath = path.join(rootDir, 'academy.html');
const standardsPath = path.join(rootDir, 'standards', 'standards.html');

const academyHtml = fs.readFileSync(academyPath, 'utf8');
const standardsHtml = fs.readFileSync(standardsPath, 'utf8');

assert.strictEqual(academyHtml, standardsHtml, 'Invariant 0: academy.html должен быть побайтово равен standards/standards.html');

// Извлекаем главный inline-скрипт и исполняем в изолированном VM-окружении
function bootAcademySandbox(){
  const elements = {};
  function makeEl(id = '', tag = 'div'){
    const attrs = {};
    return {
      id,
      tagName: tag.toUpperCase(),
      innerHTML: '',
      textContent: '',
      value: '',
      style: { setProperty(){} },
      dataset: {},
      classList: {
        _s: new Set(),
        add(...c){ c.forEach(x => this._s.add(x)); },
        remove(...c){ c.forEach(x => this._s.delete(x)); },
        toggle(x, f){ if(f === undefined) this._s.has(x) ? this._s.delete(x) : this._s.add(x); else if(f) this._s.add(x); else this._s.delete(x); },
        contains(x){ return this._s.has(x); }
      },
      children: [],
      setAttribute(k, v){ attrs[k] = String(v); },
      getAttribute(k){ return k in attrs ? attrs[k] : null; },
      removeAttribute(k){ delete attrs[k]; },
      hasAttribute(k){ return k in attrs; },
      appendChild(c){ this.children.push(c); return c; },
      removeChild(){},
      remove(){},
      addEventListener(){},
      removeEventListener(){},
      querySelector(){ return null; },
      querySelectorAll(){ return []; },
      closest(){ return null; },
      getBoundingClientRect(){ return { top: 0, left: 0, width: 100, height: 40 }; },
      scrollIntoView(){},
      focus(){}
    };
  }

  const listeners = {};
  const storage = {};
  const sandbox = {
    console,
    Math, Date, JSON, RegExp, Map, Set, Array, Object, Number, String, Boolean, Error, Promise, parseInt, parseFloat, isNaN,
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    location: { hash: '#/notes-review', href: 'http://localhost/academy.html#/notes-review', search: '', pathname: '/academy.html', origin: 'http://localhost' },
    history: { replaceState(){}, pushState(){} },
    navigator: { userAgent: 'node-test', clipboard: { writeText: async () => {} } },
    localStorage: {
      getItem: k => (k in storage ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: k => { delete storage[k]; }
    },
    sessionStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {}
    },
    innerWidth: 1280,
    innerHeight: 800,
    scrollTo(){},
    matchMedia: () => ({ matches: false, addEventListener(){} }),
    addEventListener(ev, fn){ (listeners[ev] = listeners[ev] || []).push(fn); },
    removeEventListener(){},
    fetch: () => Promise.resolve({ ok: false, status: 404, json: async () => ({}), text: async () => '' }),
    document: {
      documentElement: makeEl('html', 'html'),
      body: makeEl('body', 'body'),
      head: makeEl('head', 'head'),
      title: 'Academy',
      readyState: 'complete',
      createElement: tag => makeEl('', tag),
      getElementById(id){ if(!elements[id]) elements[id] = makeEl(id); return elements[id]; },
      querySelector(){ return null; },
      querySelectorAll(){ return []; },
      addEventListener(ev, fn){ (listeners['doc:' + ev] = listeners['doc:' + ev] || []).push(fn); },
      removeEventListener(){}
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while((m = scriptRe.exec(academyHtml)) !== null){
    const code = m[1].trim();
    if(!code) continue;
    vm.runInContext(code, ctx);
  }
  return { ctx, listeners, elements };
}

const { ctx, listeners } = bootAcademySandbox();

// Загружаем реальные данные notes/cards/tasks из data/content
const notesJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'content', 'notes.json'), 'utf8'));
const cardsJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'content', 'cards.json'), 'utf8'));
const pyTasks = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'content', 'tasks', 'py.json'), 'utf8'));

const sliceNegTask = pyTasks.find(t => t.noteId === 'К-003' && t.noteStepIndex === 1);
assert(sliceNegTask, 'Ожидалась задача для К-003 с noteStepIndex === 1');

const canonMatch = academyHtml.match(/(?:const|var)\s+CANONICAL_NOTE_DECKS_MAP\s*=\s*(\{[\s\S]*?\});/);
const canonMap = canonMatch ? new Function('return ' + canonMatch[1])() : {};
const k003DeckId = (canonMap['К-003'] || [])[0] || '';
assert(k003DeckId && cardsJson[k003DeckId], 'Не найдена каноническая колода для К-003');

vm.runInContext(`
  if(typeof ALL_NOTES_COMBINED === 'object' && ALL_NOTES_COMBINED){
    Object.assign(ALL_NOTES_COMBINED, ${JSON.stringify({ 'К-001': notesJson['К-001'], 'К-003': notesJson['К-003'] })});
  }
  if(typeof ALL_DECKS_COMBINED === 'object' && ALL_DECKS_COMBINED){
    ALL_DECKS_COMBINED[${JSON.stringify(k003DeckId)}] = ${JSON.stringify(cardsJson[k003DeckId])};
  }
  if(typeof IDE_TASKS_BY_ID === 'object' && IDE_TASKS_BY_ID){
    const _tSlice = ${JSON.stringify(sliceNegTask)};
    if(_tSlice) IDE_TASKS_BY_ID[_tSlice.id] = _tSlice;
  }
`, ctx);

// 1. Проверка точной привязки задачи по noteStepIndex (К-003, параграф 1 «Отрицательные индексы и реверс»)
vm.runInContext(`
  state.noteSrs = {};
  state.readNotes = ['К-003'];
  syncNoteSrsFromTaskFailure(${sliceNegTask.id}, { failedAttempts: 2 });
`, ctx);

const norm = v => JSON.parse(JSON.stringify(v));

const taskRem = norm(vm.runInContext(`buildNoteRemediationContext('К-003', ALL_NOTES_COMBINED['К-003'])`, ctx));
assert.deepStrictEqual(taskRem.focusSteps, [1], 'Задача с noteStepIndex=1 должна фокусировать строго параграф [1]');
assert.strictEqual(taskRem.reason, 'task', 'Причина фокуса должна быть task');

const taskEntryFocus = norm(vm.runInContext(`state.noteSrs['К-003'].focusSteps`, ctx));
assert.deepStrictEqual(taskEntryFocus, [1], 'focusSteps должен сохраняться в state.noteSrs при ошибке в задаче');

// 2. Проверка viewNotesSrsHub в фокус-режиме: 1 бусина вместо 7 и корректный заголовок параграфа
const taskViewHtml = vm.runInContext(`
  cardsHubState.hubTab = 'notes';
  cardsHubState.forcedNoteId = null;
  cardsHubState.forcedCardKey = null;
  cardsHubState.noteFullMode = false;
  cardsHubState._autoFocusedNoteId = null;
  cardsHubState.notePos = 0;
  cardsHubState.noteStepIdx = 0;
  cardsHubState.noteChunkIdx = 0;
  cardsHubState.noteCompleted = false;
  viewNotesSrsHub();
`, ctx);

const beadMatches = taskViewHtml.match(/data-srs-note-step="/g) || [];
assert.strictEqual(beadMatches.length, 1, 'В фокус-режиме для 1 параграфа должна рендериться строго 1 бусина (а не 7)');
assert(taskViewHtml.includes('data-srs-note-step="1"'), 'Единственная бусина должна ссылаться на параграф 1');
assert(taskViewHtml.includes('Параграф 2 из 7'), 'Индикатор должен показывать «Параграф 2 из 7»');
assert(taskViewHtml.includes('после ошибки в задаче'), 'Индикатор должен объяснять причину «после ошибки в задаче»');
assert(taskViewHtml.includes('Весь конспект'), 'Должна присутствовать опциональная кнопка «Весь конспект»');
assert(taskViewHtml.includes('Отрицательные индексы и реверс'), 'Должен рендериться именно целевой параграф');
assert(!taskViewHtml.includes('data-srs-note-next-step="2"'), 'Не должно быть перехода на нецелевой следующий шаг 2');

// 3. Проверка resolveSrsNoteSessionContext: после последнего кванта параграфа nextStepIdx === -1 (НЕТ скольжения к шагу 2)
const taskSession = vm.runInContext(`
  resolveSrsNoteSessionContext({ noteId: 'К-003', noteObj: ALL_NOTES_COMBINED['К-003'] }, ALL_NOTES_COMBINED['К-003'], false, null)
`, ctx);
assert.strictEqual(taskSession.isFocusedNoteMode, true, 'isFocusedNoteMode должен быть true');
assert.strictEqual(taskSession.sIdx, 1, 'Текущий шаг должен быть 1');
assert.strictEqual(taskSession.nextStepIdx, -1, 'После целевого параграфа nextStepIdx должен быть -1 (без скольжения к шагу 2)');
assert.strictEqual(taskSession.isLastStep, true, 'Единственный целевой параграф должен быть последним шагом');

// 4. Проверка сохранения focusSteps при нажатии «Не помню» (applyNoteReview(..., 'reset'))
vm.runInContext(`applyNoteReview('К-003', 'reset');`, ctx);
const afterReset = norm(vm.runInContext(`({ entry: state.noteSrs['К-003'], rem: buildNoteRemediationContext('К-003', ALL_NOTES_COMBINED['К-003']) })`, ctx));
assert.strictEqual(afterReset.entry.errorTriggered, true, 'После «Не помню» errorTriggered должен остаться true');
assert.deepStrictEqual(afterReset.entry.focusSteps, [1], 'После «Не помню» focusSteps должен сохраниться [1]');
assert.deepStrictEqual(afterReset.rem.focusSteps, [1], 'При возврате после «Не помню» должен снова открываться параграф [1]');

// 5. Проверка очистки при нажатии «Всё» (applyNoteReview(..., 'easy'))
vm.runInContext(`applyNoteReview('К-003', 'easy');`, ctx);
const afterEasy = norm(vm.runInContext(`state.noteSrs['К-003']`, ctx));
assert.strictEqual(afterEasy.errorTriggered, false, 'После «Всё» errorTriggered должен сброситься');
assert.deepStrictEqual(afterEasy.focusSteps, [], 'После «Всё» focusSteps должен очиститься');

// 6. Проверка точечного подбора параграфа по ошибкам в карточках (К-003: карточки про присваивание срезу)
const cardMatchPick = norm(vm.runInContext(`
  selectBestNoteStepForCard(ALL_NOTES_COMBINED['К-003'].steps, ALL_DECKS_COMBINED[${JSON.stringify(k003DeckId)}].cards[5]);
`, ctx));
assert.strictEqual(cardMatchPick.stepIdx, 4, 'Карточка про slice assignment должна точно маппиться на параграф 4 («Присваивание через срез»)');

const cardObjPick = norm(vm.runInContext(`
  selectBestNoteStepForCard(ALL_NOTES_COMBINED['К-003'].steps, ALL_DECKS_COMBINED[${JSON.stringify(k003DeckId)}].cards[7]);
`, ctx));
assert.strictEqual(cardObjPick.stepIdx, 5, 'Карточка про объект slice должна с IDF-весами маппиться на параграф 5 («Объект slice»)');

// Ошибка в двух карточках из одного параграфа (5 и 6 про slice assignment) -> строго 1 параграф [4]
vm.runInContext(`
  state.noteSrs = {};
  state.cardSrs = {};
  state.cardRatings = {};
  syncNoteSrsFromCardRating(${JSON.stringify(k003DeckId + ':5')}, 1);
  syncNoteSrsFromCardRating(${JSON.stringify(k003DeckId + ':6')}, 1);
`, ctx);
const cardRem = norm(vm.runInContext(`buildNoteRemediationContext('К-003', ALL_NOTES_COMBINED['К-003'])`, ctx));
assert.deepStrictEqual(cardRem.focusSteps, [4], 'Две ошибки в карточках одного параграфа должны давать строго 1 параграф [4]');
assert.strictEqual(cardRem.reason, 'card', 'Причина должна быть card');

// 7. Проверка самоисцеления после чистого решения задачи (healNoteSrsFromTaskSuccess)
vm.runInContext(`
  state.noteSrs = {};
  syncNoteSrsFromTaskFailure(${sliceNegTask.id}, { failedAttempts: 2 });
  healNoteSrsFromTaskSuccess(${sliceNegTask.id}, {});
`, ctx);
const healedEntry = norm(vm.runInContext(`state.noteSrs['К-003']`, ctx));
assert.strictEqual(healedEntry.errorTriggered, false, 'Чистое решение задачи должно снимать errorTriggered при отсутствии других ошибок');
assert.deepStrictEqual(healedEntry.failedTasks, [], 'failedTasks должен очиститься');

// 8. Проверка перехода «Теория» из карточки (forcedNoteId + forcedCardKey -> целевой параграф)
const forcedSession = norm(vm.runInContext(`
  cardsHubState.forcedNoteId = 'К-003';
  cardsHubState.forcedCardKey = ${JSON.stringify(k003DeckId + ':5')};
  cardsHubState.noteFullMode = false;
  cardsHubState.noteStepIdx = 4;
  resolveSrsNoteSessionContext({ noteId: 'К-003', noteObj: ALL_NOTES_COMBINED['К-003'] }, ALL_NOTES_COMBINED['К-003'], false, 'К-003');
`, ctx));
assert.strictEqual(forcedSession.isFocusedNoteMode, true, 'Открытие теории по карточке должно включать фокус на её параграфе');
assert.deepStrictEqual(forcedSession.activeStepIndices, [4], 'Фокус должен быть на параграфе 4');

// 9. Проверка отсутствия старого бага sIdx + 1 в обработчике data-srs-note-chunk-more
const chunkMoreStart = academyHtml.search(/const srsChunkMoreBtn = e\.target\.closest\(['"]\[data-srs-note-chunk-more\]['"]\);/);
const chunkMoreEnd = academyHtml.slice(chunkMoreStart).search(/const srsNoteFinishBtn = e\.target\.closest\(['"]\[data-srs-note-finish\]['"]\);/) + chunkMoreStart;
assert(chunkMoreStart > 0 && chunkMoreEnd > chunkMoreStart, 'Обработчик srsChunkMoreBtn не найден');
const chunkMoreBlock = academyHtml.slice(chunkMoreStart, chunkMoreEnd);
assert(chunkMoreBlock.includes('resolveSrsNoteSessionContext'), 'srsChunkMoreBtn обязан использовать resolveSrsNoteSessionContext');
assert(chunkMoreBlock.includes('srsCtx.nextStepIdx >= 0'), 'srsChunkMoreBtn обязан проверять srsCtx.nextStepIdx >= 0 вместо sIdx + 1 < steps.length');
assert(!chunkMoreBlock.includes('sIdx + 1 < steps.length'), 'Старый баг скольжения sIdx + 1 < steps.length должен быть устранён');

// 10. Проверка замкнутости круга по ВСЕЙ базе: 0 карточек с нулевым пересечением и точный выбор конспекта для разделяемых колод
vm.runInContext(`
  Object.assign(ALL_NOTES_COMBINED, ${JSON.stringify(notesJson)});
  Object.assign(ALL_DECKS_COMBINED, ${JSON.stringify(cardsJson)});
  window.__cardOwnerNoteCache = {};
`, ctx);
const findOwnerFn = vm.runInContext(`(function(k){ return findOwnerNoteForDeckId(k); })`, ctx);
const pickCardFn = vm.runInContext(`(function(steps, card, nid){ return selectBestNoteStepForCard(steps, card, nid ? { noteId: nid } : undefined); })`, ctx);

assert.strictEqual(findOwnerFn('Ф-206:0'), 'К-189', 'Ф-206 (Docker сети) должен резолвиться в К-189');
assert.strictEqual(findOwnerFn('Ф-097:8'), 'К-086', 'Ф-097 (Middleware) должен резолвиться в К-086');
assert.strictEqual(findOwnerFn('Ф-215:0'), 'К-223', 'Ф-215 (pytest) должен резолвиться в К-223');
assert.strictEqual(findOwnerFn('Ф-216:0'), 'К-208', 'Ф-216 (unittest) должен резолвиться в К-208');
assert.strictEqual(findOwnerFn('Ф-225:0'), 'К-213', 'Ф-225:0 (Метрики в мониторинге) должен резолвиться в профильный конспект К-213');
assert.strictEqual(pickCardFn(notesJson['К-007'].steps, cardsJson['Ф-001'].cards[0], 'К-007').stepIdx, 5, 'Ф-001 (comprehension) должен вести в параграф 5 К-007');
assert.strictEqual(pickCardFn(notesJson['К-013'].steps, cardsJson['Ф-007'].cards[10], 'К-013').stepIdx, 5, 'Ф-007 (split/join) должен вести в параграф 5 К-013');
assert.strictEqual(pickCardFn(notesJson['К-013'].steps, cardsJson['Ф-084'].cards[11], 'К-013').stepIdx, 6, 'Ф-084 (системы счисления) должен вести в параграф 6 К-013');
assert.strictEqual(pickCardFn(notesJson['К-003'].steps, cardsJson['Ф-003'].cards[7], 'К-003').stepIdx, 1, 'Ф-003:7 (a[-1]) должен вести в параграф 1 К-003');
assert.strictEqual(pickCardFn(notesJson['К-001'].steps, cardsJson['Ф-004'].cards[4], 'К-001').stepIdx, 2, 'Ф-004:4 (конкатенация +) должен вести в параграф 2 К-001');
assert.strictEqual(pickCardFn(notesJson['К-003'].steps, cardsJson['Ф-006'].cards[11], 'К-003').stepIdx, 5, 'Ф-006:11 (slice(None, stop)) должен вести в параграф 5 К-003');
assert.strictEqual(pickCardFn(notesJson['К-005'].steps, cardsJson['Ф-011'].cards[13], 'К-005').stepIdx, 0, 'Ф-011:13 (имена args/kwargs) должен вести в параграф 0 К-005');
assert.strictEqual(pickCardFn(notesJson['К-005'].steps, cardsJson['Ф-079'].cards[6], 'К-005').stepIdx, 4, 'Ф-079:6 (x, y = 1, 2) должен вести в параграф 4 К-005');
assert.strictEqual(pickCardFn(notesJson['К-010'].steps, cardsJson['Ф-021'].cards[17], 'К-010').stepIdx, 2, 'Ф-021:17 (bytearray) должен вести в параграф 2 К-010');
assert.strictEqual(pickCardFn(notesJson['К-011'].steps, cardsJson['Ф-018'].cards[7], 'К-011').stepIdx, 0, 'Ф-018:7 (версия :=) должен вести в параграф 0 К-011');
assert.strictEqual(pickCardFn(notesJson['К-189'].steps, cardsJson['Ф-206'].cards[0], 'К-189').stepIdx, 1, 'Ф-206:0 (host network) должен вести в параграф 1 К-189');

let zeroScoreCards = 0;
let verifiedCards = 0;
for(const fid of Object.keys(cardsJson)){
  const deckCards = (cardsJson[fid] && cardsJson[fid].cards) || [];
  for(let ci = 0; ci < deckCards.length; ci++){
    const card = deckCards[ci];
    assert(card.noteId && notesJson[card.noteId], `Карточка ${fid}:${ci} обязана иметь явный валидный noteId`);
    assert(Number.isInteger(card.noteStepIndex) && card.noteStepIndex >= 0 && card.noteStepIndex < notesJson[card.noteId].steps.length,
      `Карточка ${fid}:${ci} обязана иметь валидный noteStepIndex`);
    const nid = findOwnerFn(`${fid}:${ci}`);
    assert.strictEqual(nid, card.noteId, `findOwnerNoteForDeckId('${fid}:${ci}') обязан совпадать с card.noteId`);
    const pick = pickCardFn(notesJson[nid].steps, card, nid);
    assert.strictEqual(pick.exact, true, `selectBestNoteStepForCard для ${fid}:${ci} обязан использовать точный SSOT-индекс`);
    assert.strictEqual(pick.stepIdx, card.noteStepIndex, `stepIdx для ${fid}:${ci} обязан совпадать с card.noteStepIndex`);
    if(!pick || pick.score <= 0) zeroScoreCards++;
    verifiedCards++;
  }
}
assert.strictEqual(zeroScoreCards, 0, `Не должно оставаться карточек с нулевым пересечением по параграфу (найдено: ${zeroScoreCards})`);
assert(verifiedCards >= 6032, `Ожидалось >= 6032 карточек, проверено ${verifiedCards}`);

// 11. Проверка валидности noteId + noteStepIndex для всех 1 063 задач и точечных исправлений
const taskFiles = ['py.json', 'web.json', 'backend.json', 'algo.json', 'db.json', 'arch.json', 'infra.json'];
const tasksById = {};
let verifiedTasks = 0;
for(const tf of taskFiles){
  const list = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'content', 'tasks', tf), 'utf8'));
  for(const t of list){
    assert(t.noteId && notesJson[t.noteId], `Задача #${t.id} (${tf}) обязана ссылаться на существующий конспект`);
    assert(Number.isInteger(t.noteStepIndex) && t.noteStepIndex >= 0 && t.noteStepIndex < notesJson[t.noteId].steps.length,
      `Задача #${t.id} (${tf}) обязана иметь валидный noteStepIndex`);
    tasksById[t.id] = t;
    verifiedTasks++;
  }
}
assert(verifiedTasks >= 1063, `Ожидалось >= 1063 задач, проверено ${verifiedTasks}`);
assert.strictEqual(tasksById[2049].noteStepIndex, 2, 'Задача #2049 (zip(*matrix)) должна вести в К-013[2]');
assert.strictEqual(tasksById[2038].noteStepIndex, 5, 'Задача #2038 (приоритет **kwargs) должна вести в К-005[5]');
assert.strictEqual(tasksById[256].noteStepIndex, 0, 'Задача #256 (map) должна вести в К-015[0]');
assert.strictEqual(tasksById[720].noteStepIndex, 1, 'Задача #720 (filter) должна вести в К-015[1]');
assert.strictEqual(tasksById[260].noteStepIndex, 1, 'Задача #260 (re.search) должна вести в К-055[1]');
assert.strictEqual(tasksById[237].noteStepIndex, 2, 'Задача #237 (дескриптор __get__/__set__) должна вести в К-035[2]');
assert.strictEqual(tasksById[235].noteStepIndex, 1, 'Задача #235 (non-data descriptor) должна вести в К-035[1]');
assert.strictEqual(tasksById[241].noteStepIndex, 1, 'Задача #241 (cached_property) должна вести в К-035[1]');
assert.strictEqual(tasksById[243].noteStepIndex, 3, 'Задача #243 (хранение в __dict__) должна вести в К-035[3]');

// 12. Проверка агрегации в buildNoteRemediationContext: задача + карточка + 3-й параграф НЕ теряются
vm.runInContext(`
  state.noteSrs = {};
  state.cardSrs = {};
  state.cardRatings = {};
  syncNoteSrsFromTaskFailure(${sliceNegTask.id}, { failedAttempts: 2 });
  syncNoteSrsFromCardRating(${JSON.stringify(k003DeckId + ':5')}, 1);
  syncNoteSrsFromCardRating(${JSON.stringify(k003DeckId + ':7')}, 1);
`, ctx);
const multiRem = norm(vm.runInContext(`buildNoteRemediationContext('К-003', ALL_NOTES_COMBINED['К-003'])`, ctx));
assert.deepStrictEqual(multiRem.focusSteps, [1, 4, 5], 'Ошибки в задаче [1] и двух карточках [4], [5] обязаны сохранять ВСЕ 3 параграфа [1, 4, 5] без отбрасывания');
assert.strictEqual(multiRem.reason, 'mixed', 'Причина должна быть mixed');

// 13. Проверка полного удаления рантайм-эвристики угадывания (только чистый SSOT-резолв)
assert(!academyHtml.includes('function _extractCardMatchTokens'), 'Эвристика _extractCardMatchTokens должна быть удалена');
assert(!academyHtml.includes('function _extractTaskMatchTokens'), 'Эвристика _extractTaskMatchTokens должна быть удалена');
assert(!academyHtml.includes('function extractBestParagraphForTask'), 'Эвристика extractBestParagraphForTask должна быть удалена');
assert(!academyHtml.includes('function findMatchingNoteStepIndices'), 'Эвристика findMatchingNoteStepIndices должна быть удалена');
assert(!academyHtml.includes('function extractSmartMatchTokens'), 'Эвристика extractSmartMatchTokens должна быть удалена');
assert(!academyHtml.includes('Math.floor(fIdx * kIds.length / fIds.length)'), 'Формульный делитель колод в getMatchingDecksForNote должен быть удалён');
assert(!academyHtml.includes('Math.floor(tIdx * kIds.length / tIds.length)'), 'Формульный делитель задач в getMatchingTasksForNote должен быть удалён');
assert(!academyHtml.includes('Тактический ориентир — проверь сигнатуру'), 'Шаблонный генератор подсказок в buildSocraticHintsForTask должен быть удалён');
assert(!academyHtml.includes('theory:${st.id}:0'), 'Слепой сброс на theoryIdx: 0 в resolveTechTheoryTarget должен быть удалён');
assert(academyHtml.includes('function _resolveExactNoteStepIndex'), 'Должен присутствовать детерминированный SSOT-резолвер _resolveExactNoteStepIndex');

// 14. Проверка boostNoteCardsIntoSrsQueue: поднимает строго карточки целевого параграфа с lastReview=null
const boostedCheck = norm(vm.runInContext(`(function(){
  state.cardSrs = {};
  state.cardRatings = {};
  const cnt = boostNoteCardsIntoSrsQueue('К-003', ${sliceNegTask.id});
  const keys = Object.keys(state.cardSrs);
  return {
    cnt,
    keys,
    allMatchStep: keys.every(k => {
      const c = _resolveCardObjectByKey(k);
      return c && c.noteId === 'К-003' && c.noteStepIndex === 1;
    }),
    allDueToday: keys.every(k => state.cardSrs[k].lastReview === null && state.cardSrs[k].dueDate === dateIsoKey())
  };
})()`, ctx));
assert.strictEqual(boostedCheck.cnt, 3, 'boostNoteCardsIntoSrsQueue должен поднимать ровно 3 карточки');
assert.strictEqual(boostedCheck.allMatchStep, true, 'Все 3 поднятые карточки должны принадлежать целевому параграфу К-003[1]');
assert.strictEqual(boostedCheck.allDueToday, true, 'Поднятые карточки обязаны иметь lastReview=null, чтобы сразу появиться в сегодняшней очереди');

// 15. Проверка Active Rescue SSOT (rescueTerm для всех текстовых карточек)
let rescueCount = 0;
for(const fid of Object.keys(cardsJson)){
  for(let ci = 0; ci < (cardsJson[fid].cards || []).length; ci++){
    const c = cardsJson[fid].cards[ci];
    if(typeof c.rescueTerm === 'string' && c.rescueTerm.trim().length >= 2){
      rescueCount++;
    }
  }
}
assert(rescueCount >= 5990, `Ожидалось >= 5990 карточек с явным rescueTerm, найдено ${rescueCount}`);
const sampleRescueHtml = vm.runInContext(`
  if (typeof uiSession !== 'undefined') uiSession.rescueMaskRevealed = { 'Ф-009:31': true };
  buildActiveRescueScaffoldHTML(ALL_DECKS_COMBINED['Ф-009'].cards[31].a, ALL_DECKS_COMBINED['Ф-009'].cards[31].q, 'Ф-009:31');
`, ctx);
assert(sampleRescueHtml.includes('✓ ' + cardsJson['Ф-009'].cards[31].rescueTerm), 'Active Rescue обязан использовать явный card.rescueTerm');

console.log(`✅ ALL 15 PARAGRAPH-FOCUS & ZERO-HEURISTICS CHECKS PASSED (${verifiedTasks} tasks, ${verifiedCards} cards, ${rescueCount} rescueTerms)!`);
