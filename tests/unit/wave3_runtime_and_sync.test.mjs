/**
 * Unit-тесты Волны 3: P1-12 (SRI + ленивая загрузка), P1-22(б) (srs_thermo.js),
 * валидация endpoint/content-type в sync.js и focus trap в ui/modal_focus.js.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { clearPendingSaveTimer, installMemoryStorage } from './_env.mjs';

const storage = installMemoryStorage();
const { resolveSafeSyncEndpoint, BRYTHON_CORE_SRI, BRYTHON_STDLIB_SRI, PYODIDE_SCRIPT_SRI } = await import(
  '../../standards/src/app/core/constants.js'
);
const { buildVerifiedWorkerSource, getBrythonWorkerConfig } = await import('../../standards/src/app/core/py_worker.js');
const { copySnippetCode, isCodeExecutionRoute } = await import('../../standards/src/app/core/py_runtime.js');
const { progressSyncRequest } = await import('../../standards/src/app/core/sync.js');
const { getThermodynamicCooldownData } = await import('../../standards/src/app/domain/srs_thermo.js');
const { ALL_DECKS_COMBINED } = await import('../../standards/src/app/domain/tracks.js');
const { state } = await import('../../standards/src/app/core/store.js');
const { runtimeCache } = await import('../../standards/src/app/core/runtime_cache.js');
const { dateIsoKey } = await import('../../standards/src/app/core/time_and_streak.js');
const { activateModalFocusTrap, releaseModalFocusTrap } = await import('../../standards/src/app/ui/modal_focus.js');

describe('P1-12 — SRI и ленивая загрузка Brython/Pyodide', () => {
  it('константы SRI содержат валидные sha384-хэши и попадают в исходник Web Worker', () => {
    for (const sri of [BRYTHON_CORE_SRI, BRYTHON_STDLIB_SRI, PYODIDE_SCRIPT_SRI]) {
      assert.match(sri, /^sha384-[A-Za-z0-9+/=]{64}$/);
    }
    const cfg = getBrythonWorkerConfig();
    const src = buildVerifiedWorkerSource(cfg.coreUrl, cfg.coreSri, cfg.stdlibUrl, cfg.stdlibSri);
    assert.ok(src.includes('fetchVerifiedBlobUrl'));
    assert.ok(src.includes('subtle.digest("SHA-384"'));
    assert.ok(src.includes(BRYTHON_CORE_SRI));
    assert.ok(src.includes(BRYTHON_STDLIB_SRI));
    assert.ok(src.includes('revokeObjectURL'));
  });

  it('isCodeExecutionRoute разрешает прогрев Python строго на маршрутах с кодом', () => {
    assert.equal(isCodeExecutionRoute('/'), false);
    assert.equal(isCodeExecutionRoute('/path'), false);
    assert.equal(isCodeExecutionRoute('/cards'), false);
    assert.equal(isCodeExecutionRoute('/notes-review'), false);
    assert.equal(isCodeExecutionRoute('/map'), false);
    assert.equal(isCodeExecutionRoute('/practice'), true);
    assert.equal(isCodeExecutionRoute('/practice-review'), true);
    assert.equal(isCodeExecutionRoute('/sandbox'), true);
    assert.equal(isCodeExecutionRoute('/mock/tech'), true);
    assert.equal(isCodeExecutionRoute('/python/skill/1.1.1'), true);
    assert.equal(isCodeExecutionRoute('/lesson/1.1'), true);
  });

  it('copySnippetCode сохраняет исходную подпись кнопки при двойном клике', async () => {
    const origNav = globalThis.navigator;
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { clipboard: { writeText: () => Promise.resolve() } },
    });
    const codeEl = { textContent: 'print(1)', querySelectorAll: () => [] };
    const wrapEl = { querySelector: () => codeEl };
    const btn = {
      textContent: 'Копировать',
      dataset: {},
      classList: { add() {}, remove() {} },
      closest: () => wrapEl,
    };
    copySnippetCode(btn);
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(btn.textContent, '✓ Скопировано');
    copySnippetCode(btn);
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(btn.dataset.copyOrigText, 'Копировать');
    if (btn._copyTimer) clearTimeout(btn._copyTimer);
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: origNav });
  });
});

describe('P1-22(б) — getThermodynamicCooldownData в srs_thermo.js', () => {
  it('учитывает hasDeckCardAt, resetAt (и memoKey) и lastReview === today', () => {
    clearPendingSaveTimer(runtimeCache);
    storage.clear();
    const deckId = '__TEST_THERMO_DECK__';
    ALL_DECKS_COMBINED[deckId] = {
      cards: [
        { q: 'Q1?', a: 'A1' },
        { q: 'Q2?', a: 'A2' },
      ],
    };
    const today = dateIsoKey();
    const nowTs = Date.now() + 10000;
    try {
      state.cardSrs = {
        [`${deckId}:0`]: { dueDate: '2020-01-01', lastReview: today, reviewedAt: nowTs },
        [`${deckId}:1`]: { dueDate: '2020-01-01', lastReview: '2020-01-01', reviewedAt: nowTs - 50000 },
        [`${deckId}:99`]: { dueDate: '2020-01-01', lastReview: '2020-01-01', reviewedAt: nowTs },
      };
      state.cardRatings = {};
      state.noteSrs = {};
      state.readNotes = [];
      state.srsQueueResetAt = nowTs - 10000;
      runtimeCache.thermoCooldownMemo = null;
      runtimeCache.stateRevision = (runtimeCache.stateRevision || 1) + 1;

      const d1 = getThermodynamicCooldownData();
      // Карточка :0 повторена сегодня, карточка :1 старше resetAt, :99 отсутствует в колоде -> 0 долга
      assert.equal(d1.pct, 100);

      // Сдвигаем resetAt ниже :1 -> долг появляется, кэш сбрасывается за счёт resetAt в memoKey
      state.srsQueueResetAt = nowTs - 90000;
      const d2 = getThermodynamicCooldownData();
      assert.equal(d2.pct, 50);
    } finally {
      delete ALL_DECKS_COMBINED[deckId];
      state.cardSrs = {};
      state.srsQueueResetAt = 0;
      runtimeCache.thermoCooldownMemo = null;
    }
  });
});

describe('core/constants.js + core/sync.js — безопасность endpoint и content-type', () => {
  it('resolveSafeSyncEndpoint пропускает относительные пути и same-origin, отклоняет чужие URL', () => {
    assert.equal(resolveSafeSyncEndpoint('/api/v1/sync', 'https://app.test'), '/api/v1/sync');
    assert.equal(resolveSafeSyncEndpoint('/custom/sync', 'https://app.test'), '/custom/sync');
    assert.equal(
      resolveSafeSyncEndpoint('https://app.test/api/v1/sync', 'https://app.test'),
      'https://app.test/api/v1/sync'
    );
    assert.equal(resolveSafeSyncEndpoint('//evil.com/sync', 'https://app.test'), '/api/v1/sync');
    assert.equal(resolveSafeSyncEndpoint('https://evil.com/sync', 'https://app.test'), '/api/v1/sync');
    assert.equal(resolveSafeSyncEndpoint('javascript:alert(1)', 'https://app.test'), '/api/v1/sync');
    assert.equal(resolveSafeSyncEndpoint('', 'https://app.test'), '/api/v1/sync');
  });

  it('progressSyncRequest отклоняет HTTP 200 с не-JSON content-type', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'text/html; charset=utf-8' },
      text: async () => '<html>login</html>',
      json: async () => {
        throw new Error('should-not-parse-json');
      },
    });
    try {
      await assert.rejects(() => progressSyncRequest('GET'), /invalid-content-type/);
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});

describe('ui/modal_focus.js — focus trap и возврат фокуса', () => {
  it('переносит фокус в модалку, циклит Tab и возвращает фокус при закрытии', () => {
    const origDoc = globalThis.document;
    const origHTMLElement = globalThis.HTMLElement;
    const listeners = new Map();
    let activeEl = null;

    class MockHTMLElement {
      constructor(name) {
        this.name = name;
        this.isConnected = true;
        this.attrs = new Map();
        this.classList = { contains: () => false };
      }
      hasAttribute(k) {
        return this.attrs.has(k);
      }
      getAttribute(k) {
        return this.attrs.get(k) || null;
      }
      setAttribute(k, v) {
        this.attrs.set(k, v);
      }
      getClientRects() {
        return [{ width: 10, height: 10 }];
      }
      focus() {
        activeEl = this;
      }
    }

    const triggerBtn = new MockHTMLElement('trigger');
    const firstBtn = new MockHTMLElement('first');
    const lastBtn = new MockHTMLElement('last');
    const modal = new MockHTMLElement('modal');
    modal.querySelectorAll = () => [firstBtn, lastBtn];
    modal.contains = (el) => el === firstBtn || el === lastBtn || el === modal;

    activeEl = triggerBtn;
    globalThis.HTMLElement = MockHTMLElement;
    globalThis.document = {
      get activeElement() {
        return activeEl;
      },
      addEventListener(type, fn) {
        listeners.set(type, fn);
      },
      removeEventListener(type, fn) {
        if (listeners.get(type) === fn) listeners.delete(type);
      },
    };

    try {
      activateModalFocusTrap(modal);
      assert.equal(activeEl, firstBtn);

      activeEl = lastBtn;
      const tabHandler = listeners.get('keydown');
      assert.equal(typeof tabHandler, 'function');
      let prevented = false;
      tabHandler({
        key: 'Tab',
        shiftKey: false,
        preventDefault() {
          prevented = true;
        },
      });
      assert.equal(prevented, true);
      assert.equal(activeEl, firstBtn);

      releaseModalFocusTrap(modal);
      assert.equal(activeEl, triggerBtn);
      assert.equal(listeners.size, 0);
    } finally {
      globalThis.document = origDoc;
      globalThis.HTMLElement = origHTMLElement;
    }
  });
});
