'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const { loadTracksFromManifest } = require('./test_helpers');
const tracksBundle = loadTracksFromManifest();
const notes = Object.keys(tracksBundle.allNotes || {}).length > 0
  ? tracksBundle.allNotes
  : JSON.parse(fs.readFileSync(path.join(rootDir, 'data/content/notes.json'), 'utf8'));
const decks = Object.keys(tracksBundle.allDecks || {}).length > 0
  ? tracksBundle.allDecks
  : JSON.parse(fs.readFileSync(path.join(rootDir, 'data/content/cards.json'), 'utf8'));

// 1. Deck count & alias invariants
const deckIds = Object.keys(decks);
assert.strictEqual(deckIds.length, 295, `Ожидалось 295 колод, получено ${deckIds.length}`);
assert(decks['Ф-229'] && decks['Ф-231'], 'Отсутствуют alias-колоды Ф-229 / Ф-231');

// 2. Tasks -> notes / steps integrity
const tasksDir = path.join(rootDir, 'data/content/tasks');
const taskFiles = fs.readdirSync(tasksDir).filter(f => f.endsWith('.json') && f !== 'manifest.json');
const taskSteps = new Set();
let taskCount = 0;
let noteRefsCount = 0;

for (const tf of taskFiles) {
  const arr = JSON.parse(fs.readFileSync(path.join(tasksDir, tf), 'utf8'));
  if (!Array.isArray(arr)) continue;
  for (const t of arr) {
    taskCount++;
    const nid = String(t.noteId || '');
    assert(notes[nid], `Задача #${t.id} (${tf}): невалидный noteId "${nid}"`);
    assert(Number.isInteger(t.noteStepIndex), `Задача #${t.id} (${tf}): отсутствует integer noteStepIndex`);
    const maxSteps = (notes[nid].steps || []).length;
    assert(t.noteStepIndex >= 0 && t.noteStepIndex < maxSteps,
      `Задача #${t.id} (${tf}): noteStepIndex=${t.noteStepIndex} вне [0..${maxSteps - 1}] для ${nid}`);
    taskSteps.add(`${nid}:${t.noteStepIndex}`);

    // 2b. Optional noteRefs integrity
    if (Object.prototype.hasOwnProperty.call(t, 'noteRefs') && t.noteRefs !== undefined) {
      assert(Array.isArray(t.noteRefs), `Задача #${t.id} (${tf}): noteRefs должен быть массивом`);
      const seenRefs = new Set([`${nid}:${t.noteStepIndex}`]);
      for (let ri = 0; ri < t.noteRefs.length; ri++) {
        const ref = t.noteRefs[ri];
        assert(ref && typeof ref === 'object' && !Array.isArray(ref),
          `Задача #${t.id} (${tf}): noteRefs[${ri}] должен быть объектом`);
        const rnid = String(ref.noteId || '');
        assert(notes[rnid], `Задача #${t.id} (${tf}): noteRefs[${ri}] невалидный noteId "${rnid}"`);
        assert(Number.isInteger(ref.stepIndex), `Задача #${t.id} (${tf}): noteRefs[${ri}] отсутствует integer stepIndex`);
        const rMax = (notes[rnid].steps || []).length;
        assert(ref.stepIndex >= 0 && ref.stepIndex < rMax,
          `Задача #${t.id} (${tf}): noteRefs[${ri}] stepIndex=${ref.stepIndex} вне [0..${rMax - 1}] для ${rnid}`);
        assert(typeof ref.label === 'string' && ref.label.trim().length > 0,
          `Задача #${t.id} (${tf}): noteRefs[${ri}] пустой label`);
        const rKey = `${rnid}:${ref.stepIndex}`;
        assert(!seenRefs.has(rKey),
          `Задача #${t.id} (${tf}): noteRefs[${ri}] дублирует основную или уже указанную ссылку ${rKey}`);
        seenRefs.add(rKey);
        noteRefsCount++;
      }
    }
  }
}

// 3. Cards -> notes / steps integrity
const cardNotes = new Set();
const cardSteps = new Set();
let cardCount = 0;

for (const [did, deck] of Object.entries(decks)) {
  const cards = deck.cards || [];
  for (let i = 0; i < cards.length; i++) {
    cardCount++;
    const c = cards[i];
    const nid = String(c.noteId || '');
    assert(notes[nid], `Карточка ${did}:${i}: невалидный noteId "${nid}"`);
    assert(Number.isInteger(c.noteStepIndex), `Карточка ${did}:${i}: отсутствует integer noteStepIndex`);
    const maxSteps = (notes[nid].steps || []).length;
    assert(c.noteStepIndex >= 0 && c.noteStepIndex < maxSteps,
      `Карточка ${did}:${i}: noteStepIndex=${c.noteStepIndex} вне [0..${maxSteps - 1}] для ${nid}`);
    cardNotes.add(nid);
    cardSteps.add(`${nid}:${c.noteStepIndex}`);
  }
}

// 4. Note-level coverage: 100% of notes must have >= 1 card
const noteIds = Object.keys(notes);
const uncoveredNotes = noteIds.filter(nid => !cardNotes.has(nid));
assert.strictEqual(uncoveredNotes.length, 0,
  `Конспекты без карточек (${uncoveredNotes.length}): ${uncoveredNotes.join(', ')}`);

// 5. Step-level closed loop: 0 steps may have neither card nor task
let totalSteps = 0;
const uncoveredSteps = [];
for (const nid of noteIds) {
  const steps = notes[nid].steps || [];
  for (let i = 0; i < steps.length; i++) {
    totalSteps++;
    const key = `${nid}:${i}`;
    if (!cardSteps.has(key) && !taskSteps.has(key)) {
      uncoveredSteps.push(key);
    }
  }
}
assert.strictEqual(uncoveredSteps.length, 0,
  `Параграфы без карточек и задач (${uncoveredSteps.length}): ${uncoveredSteps.slice(0, 15).join(', ')}`);

console.log(`✓ [Pre-Commit] Замкнутость контура и 100% покрытие подтверждены (${noteIds.length} конспектов, ${totalSteps} шагов, ${cardCount} карточек, ${taskCount} задач, ${noteRefsCount} noteRefs, 0 пустых).`);
