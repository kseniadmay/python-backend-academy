// Изолированный Execution Watchdog (2000 мс) через переиспользуемый тёплый Web Worker.
import { BRYTHON_CORE_SRI, BRYTHON_CORE_URL, BRYTHON_STDLIB_SRI, BRYTHON_STDLIB_URL } from './constants.js';

export const EXECUTION_WATCHDOG_MS = 2000;
export const WORKER_INIT_TIMEOUT_MS = 15000;

/**
 * Возвращает конфигурацию URL и SRI-хэшей Brython для Web Worker.
 */
export function getBrythonWorkerConfig() {
  return {
    coreUrl: BRYTHON_CORE_URL,
    coreSri: BRYTHON_CORE_SRI,
    stdlibUrl: BRYTHON_STDLIB_URL,
    stdlibSri: BRYTHON_STDLIB_SRI,
  };
}

/** @type {Worker | null} */
let _warmWorker = null;
let _warmWorkerBlobUrl = '';
let _warmWorkerReady = false;
let _workerRunSeq = 0;
/** @type {Promise<unknown>} */
let _workerQueue = Promise.resolve();

/**
 * Создаёт исходник изолированного Worker для исполнения Python-скрипта (Brython 3.13.0)
 * с обязательной SRI-верификацией перед `importScripts`.
 * @param {string} brythonCoreUrl
 * @param {string} brythonCoreSri
 * @param {string} brythonStdlibUrl
 * @param {string} brythonStdlibSri
 */
export function buildVerifiedWorkerSource(brythonCoreUrl, brythonCoreSri, brythonStdlibUrl, brythonStdlibSri) {
  return [
    'self.window = self;',
    'self.document = undefined;',
    'let __brythonLoaded = false;',
    'async function fetchVerifiedBlobUrl(url, expectedSri) {',
    '  const res = await fetch(url, { mode: "cors", credentials: "omit", integrity: expectedSri });',
    '  if (!res.ok) throw new Error("fetch-failed-" + res.status);',
    '  const buf = await res.arrayBuffer();',
    '  if (expectedSri && expectedSri.startsWith("sha384-")) {',
    '    if (!self.crypto || !self.crypto.subtle) throw new Error("subtle-crypto-unavailable");',
    '    const digest = await self.crypto.subtle.digest("SHA-384", buf);',
    '    const bytes = new Uint8Array(digest);',
    '    let bin = "";',
    '    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);',
    '    if (btoa(bin) !== expectedSri.slice(7)) throw new Error("sri-mismatch");',
    '  }',
    '  return URL.createObjectURL(new Blob([buf], { type: "application/javascript" }));',
    '}',
    'async function loadRt() {',
    '  if (__brythonLoaded) return true;',
    '  let coreBlobUrl = "";',
    '  let stdlibBlobUrl = "";',
    '  try {',
    `    [coreBlobUrl, stdlibBlobUrl] = await Promise.all([`,
    `      fetchVerifiedBlobUrl(${JSON.stringify(brythonCoreUrl)}, ${JSON.stringify(brythonCoreSri)}),`,
    `      fetchVerifiedBlobUrl(${JSON.stringify(brythonStdlibUrl)}, ${JSON.stringify(brythonStdlibSri)}),`,
    '    ]);',
    '    importScripts(coreBlobUrl, stdlibBlobUrl);',
    '    if (self.__BRYTHON__ && self.brython) {',
    '      if (!self.__BRYTHON__.builtins) self.brython({ debug: 0 });',
    '      __brythonLoaded = !!self.__BRYTHON__.builtins;',
    '    }',
    '  } catch (_e) {',
    '    return false;',
    '  } finally {',
    '    try { if (coreBlobUrl) URL.revokeObjectURL(coreBlobUrl); } catch (_r1) { self.console?.warn?.("[py_worker]", _r1); }',
    '    try { if (stdlibBlobUrl) URL.revokeObjectURL(stdlibBlobUrl); } catch (_r2) { self.console?.warn?.("[py_worker]", _r2); }',
    '  }',
    '  return __brythonLoaded;',
    '}',
    'self.onmessage = async function (ev) {',
    '  const data = ev && ev.data ? ev.data : {};',
    '  const id = data.id;',
    '  if (data.type === "warmup") {',
    '    const ok = await loadRt();',
    '    self.postMessage({ id, ready: ok, fallback: !ok });',
    '    return;',
    '  }',
    '  const out = [];',
    '  if (!(await loadRt()) || !self.__BRYTHON__ || !self.__BRYTHON__.runPythonSource) {',
    "    self.postMessage({ id, fallback: true, error: 'worker-brython-unavailable' });",
    '    return;',
    '  }',
    '  self.pba_stdout_cb = function (s) { out.push(String(s)); };',
    '  self.pba_stderr_cb = function (s) { out.push(String(s)); };',
    '  self.pba_result_bridge = {};',
    '  const modName = "__main_w_" + Math.random().toString(36).slice(2);',
    '  try {',
    '    self.__BRYTHON__.runPythonSource(String(data.script || ""), modName);',
    '    const b = self.pba_result_bridge || {};',
    '    self.postMessage({',
    '      id,',
    '      ok: true,',
    '      stdout: out.join(""),',
    '      res: !!b.res,',
    '      msg: String(b.msg || ""),',
    '      rep: String(b.rep || ""),',
    '    });',
    '  } catch (err) {',
    '    self.postMessage({',
    '      id,',
    '      ok: false,',
    '      stdout: out.join(""),',
    '      error: String(err),',
    '    });',
    '  } finally {',
    '    self.pba_stdout_cb = undefined;',
    '    self.pba_stderr_cb = undefined;',
    '    self.pba_result_bridge = undefined;',
    '    try { if (self.__BRYTHON__.imported) delete self.__BRYTHON__.imported[modName]; } catch (_e) { self.console?.warn?.("[py_worker]", _e); }',
    '  }',
    '};',
  ].join('\n');
}

function disposeWarmWorker() {
  if (_warmWorker) {
    try {
      _warmWorker.terminate();
    } catch (_e) {
      globalThis.console?.warn?.('[py_worker]', _e);
    }
    _warmWorker = null;
  }
  if (_warmWorkerBlobUrl) {
    try {
      globalThis.URL.revokeObjectURL(_warmWorkerBlobUrl);
    } catch (_e) {
      globalThis.console?.warn?.('[py_worker]', _e);
    }
    _warmWorkerBlobUrl = '';
  }
  _warmWorkerReady = false;
}

function ensureWarmWorker() {
  if (_warmWorker) return _warmWorker;
  const workerSrc = buildVerifiedWorkerSource(
    BRYTHON_CORE_URL,
    BRYTHON_CORE_SRI,
    BRYTHON_STDLIB_URL,
    BRYTHON_STDLIB_SRI
  );
  const blob = new Blob([workerSrc], { type: 'application/javascript' });
  _warmWorkerBlobUrl = URL.createObjectURL(blob);
  _warmWorker = new Worker(_warmWorkerBlobUrl);
  _warmWorkerReady = false;
  return _warmWorker;
}

/**
 * Выполняет одиночный скрипт на общем тёплом Web Worker (вызывается строго через очередь).
 * @param {string} script
 * @param {number} timeoutMs
 * @returns {Promise<{ timedOut?: boolean, ok?: boolean, stdout?: string, res?: boolean, msg?: string, rep?: string, error?: string } | null>}
 */
function _runSingleOnWarmWorker(script, timeoutMs) {
  if (
    typeof globalThis.Worker !== 'function' ||
    typeof globalThis.Blob !== 'function' ||
    !globalThis.URL ||
    typeof globalThis.URL.createObjectURL !== 'function'
  ) {
    return Promise.resolve(null);
  }

  let worker;
  try {
    worker = ensureWarmWorker();
  } catch (_err) {
    disposeWarmWorker();
    return Promise.resolve(null);
  }

  const runId = ++_workerRunSeq;
  const activeTimeout = _warmWorkerReady ? timeoutMs : WORKER_INIT_TIMEOUT_MS;

  return new Promise((resolve) => {
    let settled = false;
    /** @type {ReturnType<typeof setTimeout> | null} */
    let timer = null;

    const cleanup = () => {
      if (timer) clearTimeout(timer);
      if (worker) {
        worker.onmessage = null;
        worker.onerror = null;
      }
    };

    /**
     * @param {Record<string, unknown> | null} result
     * @param {boolean} [shouldTerminate]
     */
    const finish = (result, shouldTerminate = false) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (shouldTerminate) disposeWarmWorker();
      resolve(result);
    };

    /** @param {number} ms */
    const armTimer = (ms) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        finish(
          {
            timedOut: true,
            ok: false,
            stdout: '',
            error: `Превышен лимит времени выполнения (${timeoutMs} мс). Проверьте, нет ли бесконечного цикла.`,
          },
          true
        );
      }, ms);
    };

    worker.onmessage = (ev) => {
      const msg = ev && ev.data ? ev.data : {};
      if (msg.id !== runId) return;
      if (msg.fallback) {
        finish(null, true);
        return;
      }
      if (msg.ready === true) {
        _warmWorkerReady = true;
        armTimer(timeoutMs);
        worker.postMessage({ id: runId, script });
        return;
      }
      _warmWorkerReady = true;
      finish(msg, false);
    };

    worker.onerror = () => {
      finish(null, true);
    };

    armTimer(activeTimeout);
    if (_warmWorkerReady) {
      worker.postMessage({ id: runId, script });
    } else {
      worker.postMessage({ id: runId, type: 'warmup' });
    }
  });
}

/**
 * Запускает Python-скрипт в переиспользуемом Web Worker через FIFO-очередь
 * с раздельными таймаутами инициализации (15 с) и исполнения (2 с).
 *
 * @param {string} script
 * @param {number} [timeoutMs]
 * @returns {Promise<{ timedOut?: boolean, ok?: boolean, stdout?: string, res?: boolean, msg?: string, rep?: string, error?: string } | null>}
 */
export function runPythonInWorkerWatchdog(script, timeoutMs = EXECUTION_WATCHDOG_MS) {
  const runPromise = _workerQueue.then(
    () => _runSingleOnWarmWorker(script, timeoutMs),
    () => _runSingleOnWarmWorker(script, timeoutMs)
  );
  _workerQueue = runPromise.then(
    () => undefined,
    () => undefined
  );
  return runPromise;
}
