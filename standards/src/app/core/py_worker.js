// Изолированный Execution Watchdog (2000 мс) через Web Worker с принудительным terminate()

export const EXECUTION_WATCHDOG_MS = 2000;

/**
 * Создаёт исходник изолированного Worker для исполнения Python-скрипта (Brython 3.13.0).
 * @param {string} brythonCdnUrl
 * @param {string} brythonStdlibUrl
 */
function buildWorkerSource(brythonCdnUrl, brythonStdlibUrl) {
  return [
    'self.window = self;',
    'self.document = undefined;',
    'let __brythonLoaded = false;',
    'function loadRt() {',
    '  if (__brythonLoaded) return true;',
    '  try {',
    `    importScripts(${JSON.stringify(brythonCdnUrl)}, ${JSON.stringify(brythonStdlibUrl)});`,
    '    if (self.__BRYTHON__ && self.brython) {',
    '      if (!self.__BRYTHON__.builtins) self.brython({ debug: 0 });',
    '      __brythonLoaded = !!self.__BRYTHON__.builtins;',
    '    }',
    '  } catch (_e) {',
    '    return false;',
    '  }',
    '  return __brythonLoaded;',
    '}',
    'self.onmessage = function (ev) {',
    '  const data = ev && ev.data ? ev.data : {};',
    '  const out = [];',
    '  if (!loadRt() || !self.__BRYTHON__ || !self.__BRYTHON__.runPythonSource) {',
    "    self.postMessage({ fallback: true, error: 'worker-brython-unavailable' });",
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
    '      ok: true,',
    '      stdout: out.join(""),',
    '      res: !!b.res,',
    '      msg: String(b.msg || ""),',
    '      rep: String(b.rep || ""),',
    '    });',
    '  } catch (err) {',
    '    self.postMessage({',
    '      ok: false,',
    '      stdout: out.join(""),',
    '      error: String(err),',
    '    });',
    '  } finally {',
    '    try { if (self.__BRYTHON__.imported) delete self.__BRYTHON__.imported[modName]; } catch (_e) { self.console?.warn?.("[py_worker]", _e); }',
    '  }',
    '};',
  ].join('\n');
}

/**
 * Запускает Python-скрипт в Web Worker с принудительным прерыванием через timeoutMs.
 * Возвращает null, если Worker недоступен или не смог инициализировать Brython (нужен fallback).
 *
 * @param {string} script
 * @param {number} [timeoutMs]
 * @returns {Promise<{ timedOut?: boolean, ok?: boolean, stdout?: string, res?: boolean, msg?: string, rep?: string, error?: string } | null>}
 */
export function runPythonInWorkerWatchdog(script, timeoutMs = EXECUTION_WATCHDOG_MS) {
  if (
    typeof globalThis.Worker !== 'function' ||
    typeof globalThis.Blob !== 'function' ||
    !globalThis.URL ||
    typeof globalThis.URL.createObjectURL !== 'function'
  ) {
    return Promise.resolve(null);
  }
  const brythonBase = 'https://cdnjs.cloudflare.com/ajax/libs/brython/3.13.0/';
  const workerSrc = buildWorkerSource(brythonBase + 'brython.min.js', brythonBase + 'brython_stdlib.js');
  let blobUrl = '';
  /** @type {Worker | null} */
  let worker = null;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (worker) {
        try {
          worker.terminate();
        } catch (_e) {
          globalThis.console?.warn?.('[py_worker]', _e);
        }
      }
      if (blobUrl) {
        try {
          globalThis.URL.revokeObjectURL(blobUrl);
        } catch (_e) {
          globalThis.console?.warn?.('[py_worker]', _e);
        }
      }
      resolve(result);
    };

    const timer = setTimeout(() => {
      finish({
        timedOut: true,
        ok: false,
        stdout: '',
        error: `Превышен лимит времени выполнения (${timeoutMs} мс). Проверьте, нет ли бесконечного цикла.`,
      });
    }, timeoutMs);

    try {
      const blob = new Blob([workerSrc], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
      worker.onmessage = (ev) => {
        const msg = ev && ev.data ? ev.data : {};
        if (msg.fallback) {
          finish(null);
          return;
        }
        finish(msg);
      };
      worker.onerror = () => {
        finish(null);
      };
      worker.postMessage({ script });
    } catch (_err) {
      finish(null);
    }
  });
}
