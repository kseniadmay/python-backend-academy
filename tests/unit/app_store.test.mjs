import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { installMemoryStorage } from './_env.mjs';

installMemoryStorage();
if (typeof globalThis.document?.addEventListener !== 'function') {
  globalThis.document.addEventListener = () => {};
  globalThis.document.removeEventListener = () => {};
}

let storageReadsDuringImport = 0;
const origGetItem = globalThis.localStorage.getItem.bind(globalThis.localStorage);
globalThis.localStorage.getItem = (key) => {
  storageReadsDuringImport += 1;
  return origGetItem(key);
};

const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const {
  appStore,
  cardsHubState,
  createAppStore,
  hydrateStoreFromStorage,
  mockInterviewState,
  practiceHubState,
  state,
  syncViewStoresFromState,
} = await import('../../standards/src/app/core/store.js');
const { installPublicBridge } = await import('../../standards/src/app/public_bridge.js');

globalThis.localStorage.getItem = origGetItem;

describe('core/store.js — фабрика createAppStore() и чистый импорт', () => {
  it('не читает localStorage при импорте модуля core/store.js', () => {
    assert.equal(storageReadsDuringImport, 0);
  });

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

  it('appStore.setState() обновляет state на месте и удаляет исчезнувшие ключи', () => {
    const prevRef = state;
    const prevXp = state.xp;
    const prevExtra = /** @type {any} */ (state).temporaryTestFlag;
    try {
      const next = /** @type {any} */ ({ ...state, xp: 123, temporaryTestFlag: true });
      appStore.setState(next);
      assert.equal(state, prevRef);
      assert.equal(state.xp, 123);
      assert.equal(Object.hasOwn(state, 'temporaryTestFlag'), true);

      const cleaned = /** @type {any} */ ({ ...state, xp: 45 });
      Reflect.deleteProperty(cleaned, 'temporaryTestFlag');
      appStore.setState(cleaned);
      assert.equal(state, prevRef);
      assert.equal(state.xp, 45);
      assert.equal(Object.hasOwn(state, 'temporaryTestFlag'), false);
    } finally {
      state.xp = prevXp;
      if (prevExtra !== undefined) /** @type {any} */ (state).temporaryTestFlag = prevExtra;
      else Reflect.deleteProperty(/** @type {any} */ (state), 'temporaryTestFlag');
    }
  });

  it('hydrateStoreFromStorage() и syncViewStoresFromState() переносят данные из хранилища', () => {
    globalThis.localStorage.setItem(
      'academy_state_v1',
      JSON.stringify({
        xp: 77,
        cardsHubPos: { deckId: 'Ф-002', cardIdx: 3, hubTab: 'notes' },
        practiceHubPos: { taskId: 301, tierFilter: '1' },
        starDrafts: { 'star-incident': { s: 'S1', t: 'T1', a: 'A1', r: 'R1' } },
      })
    );
    hydrateStoreFromStorage();
    assert.equal(state.xp, 77);
    assert.equal(cardsHubState.deckId, 'Ф-002');
    assert.equal(cardsHubState.cardIdx, 3);
    assert.equal(cardsHubState.hubTab, 'notes');
    assert.equal(practiceHubState.taskId, 301);
    assert.equal(practiceHubState.tierFilter, '1');
    assert.equal(mockInterviewState.starS, 'S1');
    assert.equal(mockInterviewState.starR, 'R1');

    syncViewStoresFromState(/** @type {any} */ ({ cardsHubPos: {}, practiceHubPos: {}, starDrafts: {} }));
    assert.equal(cardsHubState.deckId, 'Ф-001');
    assert.equal(practiceHubState.taskId, 240);
    assert.equal(mockInterviewState.starS, '');
    globalThis.localStorage.clear();
  });

  it('installPublicBridge публикует канонические resolveSkillOrUnit и getDominantHeroCardData на window', () => {
    const hadWindow = Object.hasOwn(globalThis, 'window');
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
        Reflect.deleteProperty(globalThis, 'window');
      }
    }
  });
});
