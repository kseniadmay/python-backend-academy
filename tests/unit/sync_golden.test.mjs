import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const { mergeProgressStates } = await import('../../standards/src/app/core/state_merge.js');

const here = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.resolve(here, '..', 'fixtures', 'sync_golden_cases.json');
const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf-8'));

describe('sync_golden_cases.json — паритет mergeProgressStates (JS)', () => {
  for (const tc of fixture.cases) {
    it(tc.name, () => {
      const merged = mergeProgressStates(tc.base, tc.incoming);
      const exp = tc.expected;
      if (exp.noReplacementChar) {
        assert.equal(JSON.stringify(merged).includes('\uFFFD'), false);
      }
      for (const scalar of [
        'xp',
        'streak',
        'bestStreak',
        'resetEpoch',
        'theme',
        'selectedEchelon',
        'pathViewMode',
        'dayCutoffHour',
        'lastRoute',
        'utShowExplanations',
        'srsSolvedResetAt',
        'stage1Unit11CardsSeeded',
        'stage1Unit11TasksSeeded',
        'hrPitchDraft',
      ]) {
        if (scalar in exp) assert.equal(merged[scalar], exp[scalar]);
      }
      for (const mapKey of ['hrReadNotes', 'hrNoteChunkPos', 'hrTermRatings', 'hrQDrafts']) {
        if (mapKey in exp) assert.deepEqual(merged[mapKey], exp[mapKey]);
      }
      for (const deadKey of exp.removedKeys || []) {
        assert.equal(Object.prototype.hasOwnProperty.call(merged, deadKey), false);
      }
      if ('readNotes' in exp) assert.deepEqual(merged.readNotes, exp.readNotes);
      if ('reviewedDecks' in exp) assert.deepEqual(merged.reviewedDecks, exp.reviewedDecks);
      if ('completedTasks' in exp) assert.deepEqual(merged.completedTasks, exp.completedTasks);
      for (const item of exp.readNotesContains || []) assert.ok(merged.readNotes.includes(item));
      for (const item of exp.reviewedDecksContains || []) assert.ok(merged.reviewedDecks.includes(item));
      for (const item of exp.completedTasksContains || []) assert.ok(merged.completedTasks.includes(item));
      if (exp.skillMastery) {
        for (const [k, v] of Object.entries(exp.skillMastery)) assert.equal(merged.skillMastery[k], v);
      }
      if (exp.dailyXpByDate) {
        for (const [k, v] of Object.entries(exp.dailyXpByDate)) assert.equal(merged.dailyXpByDate[k], v);
      }
      if (exp.cardSrsIntervals) {
        for (const [k, v] of Object.entries(exp.cardSrsIntervals)) assert.equal(merged.cardSrs[k]?.interval, v);
      }
      if (exp.noteSrsSteps) {
        for (const [k, v] of Object.entries(exp.noteSrsSteps)) assert.equal(merged.noteSrs[k]?.step, v);
      }
      if ('bugReportsCount' in exp) assert.equal(merged.bugReports.length, exp.bugReportsCount);
    });
  }
});
