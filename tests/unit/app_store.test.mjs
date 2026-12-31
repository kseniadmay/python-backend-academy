import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { installMemoryStorage } from './_env.mjs';

installMemoryStorage();
if (typeof globalThis.document?.addEventListener !== 'function') {
  globalThis.document.addEventListener = () => {};
  globalThis.document.removeEventListener = () => {};
}

const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { createAppStore } = await import('../../standards/src/app/core/store.js');
const { installPublicBridge } = await import('../../standards/src/app/public_bridge.js');

describe('core/store.js — фабрика createAppStore()', () => {
  it('создаёт изолированный стор, инкрементирует revision и уведомляет подписчиков', () => {
    const initial = /** @type {any} */ ({ xp: 10 });
    const store = createAppStore(initial);
    assert.equal(store.getState(), initial);
    assert.equal(store.getRevision(), 0);

    const calls = [];
    const unsub = store.subscribe((next, prev) => calls.push({ next, prev }));

    runtimeCache.dueCardsQueueMemo = /** @type {any} */ ({ key: 'x', queue: [] });
    runtimeCache.srsStatsMemo = /** @type {any} */ ({ key: 'x', stats: {} });

    const next = /** @type {any} */ ({ xp: 25 });
    store.setState(next);

    assert.equal(store.getState(), next);
    assert.equal(store.getRevision(), 1);
    assert.equal(runtimeCache.dueCardsQueueMemo, null);
    assert.equal(runtimeCache.srsStatsMemo, null);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].prev, initial);
    assert.equal(calls[0].next, next);

    unsub();
    store.setState(/** @type {any} */ ({ xp: 30 }));
    assert.equal(store.getRevision(), 2);
    assert.equal(calls.length, 1);
  });

  it('installPublicBridge публикует канонические resolveSkillOrUnit и getDominantHeroCardData на window', () => {
    const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
    const prevWindow = globalThis.window;
    const fakeWindow = /** @type {any} */ ({});
    globalThis.window = fakeWindow;
    try {
      installPublicBridge();
      assert.equal(typeof fakeWindow.resolveSkillOrUnit, 'function');
      assert.equal(typeof fakeWindow.getDominantHeroCardData, 'function');
      assert.equal(typeof fakeWindow.__ACADEMY_API__?.resolveSkillOrUnit, 'function');
      assert.equal(typeof fakeWindow.__ACADEMY_API__?.getDominantHeroCardData, 'function');
      assert.equal(typeof fakeWindow.__ACADEMY_API__?.migrateReadNotesToNoteSrs, 'function');
    } finally {
      if (hadWindow) {
        globalThis.window = prevWindow;
      } else {
        delete globalThis.window;
      }
    }
  });
});
