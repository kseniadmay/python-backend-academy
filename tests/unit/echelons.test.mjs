/**
 * Unit-тесты для domain/echelons.js — эшелоны, нормализация ID и граф навыков.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

const storage = installMemoryStorage();
const {
  getEchelonDisplayNum,
  getEchelonMeta,
  getOrderedEchelonIds,
  isMastered,
  nodeState,
  resolveEchelonId,
  toggleMastered,
  unmetPrereqs,
} = await import('../../standards/src/app/domain/echelons.js');
const { state } = await import('../../standards/src/app/core/store.js');
const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');

function resetState() {
  clearPendingSaveTimer(runtimeCache);
  storage.clear();
  state.mastered = [];
}

describe('domain/echelons.js — эшелоны и статусы узлов', () => {
  it('getOrderedEchelonIds возвращает непустой упорядоченный список без дублей', () => {
    const ids = getOrderedEchelonIds();
    assert.ok(Array.isArray(ids) && ids.length >= 4);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('resolveEchelonId и getEchelonDisplayNum согласованно маппятся туда и обратно', () => {
    const ids = getOrderedEchelonIds();
    for (const id of ids) {
      const resolved = resolveEchelonId(id);
      assert.equal(resolved, id);
      const disp = getEchelonDisplayNum(id);
      assert.ok(Number.isInteger(disp) && disp >= 1);
      assert.equal(resolveEchelonId(disp), id);
    }
  });

  it('getEchelonMeta возвращает метаданные с человеческим заголовком', () => {
    const firstId = getOrderedEchelonIds()[0];
    const meta = getEchelonMeta(firstId);
    assert.ok(meta && typeof meta === 'object');
    assert.ok(meta.title && String(meta.title).length > 0);
  });

  it('toggleMastered, isMastered, unmetPrereqs и nodeState корректно работают с графом', () => {
    resetState();
    assert.equal(isMastered('node_a'), false);
    const nodeB = { id: 'node_b', prereqs: ['node_a'] };
    assert.deepEqual(unmetPrereqs(nodeB), ['node_a']);
    assert.equal(nodeState(nodeB), 'locked');

    toggleMastered('node_a', true);
    assert.equal(isMastered('node_a'), true);
    assert.deepEqual(unmetPrereqs(nodeB), []);
    assert.equal(nodeState(nodeB), 'available');

    toggleMastered('node_b', true);
    assert.equal(nodeState(nodeB), 'mastered');

    toggleMastered('node_a', false);
    assert.equal(isMastered('node_a'), false);
  });
});
