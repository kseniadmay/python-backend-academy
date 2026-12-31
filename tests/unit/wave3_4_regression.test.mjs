import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

import { installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const { IDE_DRAFTS_META_KEY, dropIdeDraftTimestamps, pickOldestIdeDraftKeys, touchIdeDraftTimestamp } = await import(
  '../../standards/src/app/core/persistence_idb.js'
);
const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { runPythonInWorkerWatchdog } = await import('../../standards/src/app/core/py_worker.js');
const { getDeckMaxReviewedAt } = await import('../../standards/src/app/domain/srs_filters.js');

describe('Волна 3–4: LRU черновиков и O(1)-индекс cardSrs', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
  });

  it('P1-17: pickOldestIdeDraftKeys выбирает самые старые черновики (LRU) и удаляет их мета-ключи', () => {
    const base = Date.now();
    globalThis.localStorage.setItem(
      IDE_DRAFTS_META_KEY,
      JSON.stringify({
        10: base - 3000,
        20: base - 1000,
        30: base - 5000,
      })
    );
    // Ключ '40' без метки считается самым старым (ts = 0)
    assert.deepEqual(pickOldestIdeDraftKeys(['10', '20', '30', '40'], 2), ['40', '30']);
    dropIdeDraftTimestamps(['40', '30']);
    const metaAfter = JSON.parse(globalThis.localStorage.getItem(IDE_DRAFTS_META_KEY) || '{}');
    assert.equal('30' in metaAfter, false);
    assert.equal('10' in metaAfter, true);
    assert.equal('20' in metaAfter, true);

    touchIdeDraftTimestamp(99);
    const metaTouched = JSON.parse(globalThis.localStorage.getItem(IDE_DRAFTS_META_KEY) || '{}');
    assert.ok(typeof metaTouched['99'] === 'number' && metaTouched['99'] >= base);
  });

  it('Волна 4: getDeckMaxReviewedAt возвращает максимум по deckId и сбрасывается при смене stateRevision', () => {
    const srsMap = {
      'Ф-001:0': { reviewedAt: 1000 },
      'Ф-001:1': { reviewedAt: 5000 },
      'Ф-002:0': { reviewedAt: 2000 },
      badKeyWithoutColon: { reviewedAt: 9999 },
    };
    assert.equal(getDeckMaxReviewedAt('Ф-001', srsMap), 5000);
    assert.equal(getDeckMaxReviewedAt('Ф-002', srsMap), 2000);
    assert.equal(getDeckMaxReviewedAt('Ф-999', srsMap), 0);

    // Мутация без смены stateRevision отдаёт закэшированное значение
    srsMap['Ф-001:1'].reviewedAt = 7000;
    assert.equal(getDeckMaxReviewedAt('Ф-001', srsMap), 5000);

    // После инкремента stateRevision индекс пересчитывается
    runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;
    assert.equal(getDeckMaxReviewedAt('Ф-001', srsMap), 7000);
  });

  it('P1-13: runPythonInWorkerWatchdog сериализует параллельные вызовы через FIFO-очередь на одном воркере', async () => {
    const origWorker = globalThis.Worker;
    const origBlob = globalThis.Blob;
    const origUrl = globalThis.URL;
    let instancesCreated = 0;
    let inFlight = 0;
    let maxInFlight = 0;
    /** @type {string[]} */
    const execOrder = [];

    class FakeWorker {
      constructor() {
        instancesCreated++;
        this.onmessage = null;
        this.onerror = null;
      }
      postMessage(msg) {
        if (msg.type === 'warmup') {
          setTimeout(() => this.onmessage?.({ data: { id: msg.id, ready: true } }), 5);
          return;
        }
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        execOrder.push(msg.script);
        setTimeout(() => {
          inFlight--;
          this.onmessage?.({ data: { id: msg.id, ok: true, stdout: msg.script, res: true, msg: 'ok', rep: '' } });
        }, 15);
      }
      terminate() {
        inFlight = 0;
      }
    }

    globalThis.Worker = /** @type {any} */ (FakeWorker);
    globalThis.Blob = /** @type {any} */ (
      class FakeBlob {
        constructor(parts, opts) {
          this.parts = parts;
          this.opts = opts;
        }
      }
    );
    const patchedUrl = Object.assign(Object.create(origUrl), {
      createObjectURL: () => 'blob:fake-worker',
      revokeObjectURL: () => undefined,
    });
    globalThis.URL = /** @type {any} */ (patchedUrl);

    try {
      const [res1, res2] = await Promise.all([
        runPythonInWorkerWatchdog('script_1', 500),
        runPythonInWorkerWatchdog('script_2', 500),
      ]);
      assert.equal(instancesCreated, 1);
      assert.equal(maxInFlight, 1);
      assert.deepEqual(execOrder, ['script_1', 'script_2']);
      assert.equal(res1?.stdout, 'script_1');
      assert.equal(res2?.stdout, 'script_2');
    } finally {
      globalThis.Worker = origWorker;
      globalThis.Blob = origBlob;
      globalThis.URL = origUrl;
    }
  });
});
