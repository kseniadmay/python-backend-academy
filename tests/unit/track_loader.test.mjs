import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { installMemoryStorage } from './_env.mjs';

installMemoryStorage();

const {
  ensureChunkLoaded,
  ensureTrackLoaded,
  getDeckCardCount,
  hasDeckCardAt,
  isTrackLoaded,
  normalizeTrackId,
  resolveRequiredChunksForRoute,
  resolveRequiredTracksForRoute,
  TRACK_OBJECTS_BY_ID,
} = await import('../../standards/src/app/domain/track_loader.js');
const { ALL_NOTES_COMBINED, PY_SKILLS_BY_ID } = await import('../../standards/src/app/domain/tracks.js');
const { BRYTHON_PRELUDE, isLazyChunkHydrated } = await import('../../standards/src/data/chunks_bridge.js');

describe('domain/track_loader.js — дедупликация промисов, кэширование и ошибки сети', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.__TRACKS_MODE__ = 'thin';
    globalThis.__TRACKS_MANIFEST__ = {
      tracks: {
        web: { file: 'web.json', sha256: 'abc123' },
        databases: { file: 'databases.json', sha256: 'db999' },
      },
      chunks: {
        py_runtime: { file: 'py_runtime.json', sha256: 'rt1' },
      },
    };
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('normalizeTrackId, getDeckCardCount и hasDeckCardAt обрабатывают алиасы и stub-метаданные', () => {
    assert.equal(normalizeTrackId('PY'), 'python');
    assert.equal(normalizeTrackId('algo'), 'algorithms');
    assert.equal(normalizeTrackId('db'), 'databases');
    assert.equal(normalizeTrackId('infrastructure'), 'infra');
    assert.equal(normalizeTrackId('unknown_track'), null);

    const stubDeck = { _stub: true, cardCount: 5, cards: [] };
    assert.equal(getDeckCardCount(stubDeck), 5);
    assert.equal(hasDeckCardAt(stubDeck, 4), true);
    assert.equal(hasDeckCardAt(stubDeck, 5), false);
    assert.equal(hasDeckCardAt(stubDeck, -1), false);
  });

  it('resolveRequiredTracksForRoute и resolveRequiredChunksForRoute корректно определяют зависимости маршрутов', () => {
    assert.deepEqual(resolveRequiredTracksForRoute('/python/skill/1.1.1'), ['python']);
    assert.deepEqual(resolveRequiredTracksForRoute('/mock/tech'), ['hr']);
    assert.deepEqual(resolveRequiredChunksForRoute('/mock'), ['tech_interview', 'hr_screening', 'boss_tasks']);
    assert.deepEqual(resolveRequiredChunksForRoute('/python/boss'), ['boss_tasks']);
    assert.deepEqual(resolveRequiredChunksForRoute('/diagnostic'), ['curriculum']);
    assert.deepEqual(resolveRequiredChunksForRoute('/'), []);
  });

  it('resolveRequiredTracksForRoute догружает трек-владелец межтрековой колоды навыка', () => {
    const prevCatalog = globalThis.__TRACKS_CATALOG__;
    const prevSkill = PY_SKILLS_BY_ID['7.5.3'];
    try {
      globalThis.__TRACKS_CATALOG__ = {
        tracks: {
          backend: { deckMeta: { 'Ф-097': { id: 'Ф-097', cardCount: 47 } }, noteMeta: {}, units: [] },
          infra: { deckMeta: { 'Ф-214': { id: 'Ф-214', cardCount: 20 } }, noteMeta: {}, units: [] },
        },
      };
      PY_SKILLS_BY_ID['7.5.3'] = {
        id: '7.5.3',
        unitId: '7.5',
        trackKey: 'infra',
        kIds: [],
        fIds: ['Ф-214', 'Ф-097'],
      };
      assert.deepEqual(resolveRequiredTracksForRoute('/infra/skill/7.5.3'), ['infra', 'backend']);
      assert.deepEqual(resolveRequiredTracksForRoute('/skill/7.5.3'), ['infra', 'backend']);
    } finally {
      globalThis.__TRACKS_CATALOG__ = prevCatalog;
      if (prevSkill === undefined) Reflect.deleteProperty(PY_SKILLS_BY_ID, '7.5.3');
      else PY_SKILLS_BY_ID['7.5.3'] = prevSkill;
    }
  });

  it('ensureTrackLoaded дедуплицирует параллельные запросы и кэширует загруженный трек', async () => {
    TRACK_OBJECTS_BY_ID.web._loaded = false;
    TRACK_OBJECTS_BY_ID.web.notes = {};
    TRACK_OBJECTS_BY_ID.web.decks = {};

    let fetchCalls = 0;
    let releaseFetch;
    const gate = new Promise((resolve) => {
      releaseFetch = resolve;
    });

    globalThis.fetch = async (url) => {
      fetchCalls += 1;
      assert.ok(String(url).includes('web.json?v=abc123'));
      await gate;
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            notes: { 'К-090': { id: 'К-090', title: 'HTTP', steps: [] } },
            decks: {},
            unitTests: {},
          };
        },
      };
    };

    const p1 = ensureTrackLoaded('web');
    const p2 = ensureTrackLoaded('web');
    const p3 = ensureTrackLoaded('WEB');
    assert.strictEqual(p1, p2);
    assert.strictEqual(p2, p3);
    assert.equal(fetchCalls, 1);

    releaseFetch();
    const results = await Promise.all([p1, p2, p3]);
    assert.deepEqual(results, [true, true, true]);
    assert.equal(isTrackLoaded('web'), true);
    assert.equal(ALL_NOTES_COMBINED['К-090'].title, 'HTTP');

    // Повторный вызов обслуживается из кэша без fetch
    const cached = await ensureTrackLoaded('web');
    assert.equal(cached, true);
    assert.equal(fetchCalls, 1);
  });

  it('ensureTrackLoaded сбрасывает in-flight кэш при ошибке сети и допускает повторную загрузку', async () => {
    TRACK_OBJECTS_BY_ID.databases._loaded = false;
    TRACK_OBJECTS_BY_ID.databases.notes = {};

    let attempts = 0;
    globalThis.fetch = async () => {
      attempts += 1;
      if (attempts <= 2) {
        return { ok: false, status: 503, async json() { return {}; } };
      }
      return {
        ok: true,
        status: 200,
        async json() {
          return { notes: { 'К-140': { id: 'К-140', title: 'SQL', steps: [] } }, decks: {}, unitTests: {} };
        },
      };
    };

    const origWarn = console.warn;
    console.warn = () => {};
    let firstTry;
    try {
      firstTry = await ensureTrackLoaded('db');
    } finally {
      console.warn = origWarn;
    }
    assert.equal(firstTry, false);
    assert.equal(attempts, 2); // обе базы проверены и обе дали 503
    assert.equal(isTrackLoaded('databases'), false);

    const secondTry = await ensureTrackLoaded('databases');
    assert.equal(secondTry, true);
    assert.equal(isTrackLoaded('databases'), true);
    assert.equal(ALL_NOTES_COMBINED['К-140'].title, 'SQL');
  });

  it('ensureChunkLoaded гидрирует ленивый чанк и отклоняет неизвестные идентификаторы', async () => {
    assert.equal(await ensureChunkLoaded('unknown_chunk'), false);

    let chunkFetches = 0;
    globalThis.fetch = async () => {
      chunkFetches += 1;
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            BRYTHON_PRELUDE: '# prelude ok',
            IDE_VERIFIER_TEMPLATE: 'run(__U__, __T__)',
            U_MARKER: '__U__',
            T_MARKER: '__T__',
          };
        },
      };
    };

    const [a, b] = await Promise.all([ensureChunkLoaded('py_runtime'), ensureChunkLoaded('py_runtime')]);
    assert.equal(a, true);
    assert.equal(b, true);
    assert.equal(chunkFetches, 1);
    assert.equal(isLazyChunkHydrated('py_runtime'), true);
    assert.equal(typeof BRYTHON_PRELUDE, 'string');
  });
});
