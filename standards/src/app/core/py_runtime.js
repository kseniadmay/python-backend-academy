import { BRYTHON_PRELUDE, buildIdeVerificationScript } from '../../data/chunks_bridge.js';
import { emitIdeTasksLoaded, ensurePyRuntimeChunkLoaded, fallbackCopyText, requestRenderNav } from './app_bus.js';
import {
  BRYTHON_CORE_SRI,
  BRYTHON_CORE_URL,
  BRYTHON_STDLIB_SRI,
  BRYTHON_STDLIB_URL,
  PYODIDE_CDN_BASE,
  PYODIDE_SCRIPT_SRI,
  PYODIDE_SCRIPT_URL,
} from './constants.js';
import { EXECUTION_WATCHDOG_MS, runPythonInWorkerWatchdog } from './py_worker.js';
import { runtimeCache, uiSession } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { practiceHubState, state } from './store.js';

/** @type {Promise<import('../types.d.ts').PyodideRuntime> | null} */
let pyodidePromise = null;

/**
 * @param {Promise<import('../types.d.ts').PyodideRuntime> | null} nextVal
 * @returns {Promise<import('../types.d.ts').PyodideRuntime> | null}
 */
function set_pyodidePromise(nextVal) {
  pyodidePromise = nextVal;
  return pyodidePromise;
}

/** @type {Promise<boolean> | null} */
let brythonLoadPromise = null;

/**
 * Загружает внешний скрипт с обязательной проверкой SRI и удалением тега при ошибке.
 * @param {string} src
 * @param {string} integrity
 * @returns {Promise<void>}
 */
function loadExternalScriptWithSri(src, integrity) {
  return new Promise(function (resolve, reject) {
    if (!globalThis.document || !document.head) {
      reject(new Error('dom-unavailable'));
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.crossOrigin = 'anonymous';
    s.integrity = integrity;
    s.async = true;
    s.onload = function () {
      resolve();
    };
    s.onerror = function () {
      try {
        s.remove();
      } catch (_e) {
        logRuntimeWarning('core/py_runtime', _e);
      }
      reject(new Error('cdn-load-failed'));
    };
    document.head.appendChild(s);
  });
}

/**
 * Лениво загружает Brython (core + stdlib) с проверкой SHA-384 SRI.
 * @returns {Promise<boolean>}
 */
function ensureBrythonLoaded() {
  if (ensureBrythonInit()) return Promise.resolve(true);
  if (brythonLoadPromise) return brythonLoadPromise;
  if (!globalThis.document || !document.head) return Promise.resolve(false);
  const p = loadExternalScriptWithSri(BRYTHON_CORE_URL, BRYTHON_CORE_SRI)
    .then(function () {
      return loadExternalScriptWithSri(BRYTHON_STDLIB_URL, BRYTHON_STDLIB_SRI);
    })
    .then(function () {
      return ensureBrythonInit();
    })
    .catch(function (err) {
      brythonLoadPromise = null;
      logRuntimeWarning('core/py_runtime', err);
      return false;
    });
  brythonLoadPromise = p;
  return p;
}

/** @returns {Promise<import('../types.d.ts').PyodideRuntime>} */
function getPyodide() {
  if (!pyodidePromise) {
    set_pyodidePromise(
      loadExternalScriptWithSri(PYODIDE_SCRIPT_URL, PYODIDE_SCRIPT_SRI)
        .then(function () {
          if (!window.loadPyodide) {
            throw new Error('loadPyodide-missing');
          }
          return window.loadPyodide({ indexURL: PYODIDE_CDN_BASE });
        })
        .catch(function (err) {
          set_pyodidePromise(null);
          throw err;
        })
    );
  }
  return /** @type {Promise<import('../types.d.ts').PyodideRuntime>} */ (pyodidePromise);
}

/** @type {import('../types.d.ts').IdeTaskObj[]} */
export const IDE_TASKS = [];

/** @type {Record<number, import('../types.d.ts').IdeTaskObj>} */
export const IDE_TASKS_BY_ID = {};

/** @type {Promise<import('../types.d.ts').IdeTaskObj[]> | null} */
let _ideTasksLoadPromise = null;

/** @param {import('../types.d.ts').IdeTaskObj[]} merged */
function applyLoadedIdeTasks(merged) {
  if (!Array.isArray(merged) || merged.length === 0) return IDE_TASKS;
  merged.sort(function (a, b) {
    return (a.id || 0) - (b.id || 0);
  });
  IDE_TASKS.length = 0;
  for (let k = 0; k < merged.length; k++) {
    IDE_TASKS.push(merged[k]);
    IDE_TASKS_BY_ID[merged[k].id] = merged[k];
  }
  runtimeCache.ideTasksReady = IDE_TASKS.length > 0;
  emitIdeTasksLoaded(IDE_TASKS, IDE_TASKS_BY_ID);
  if (typeof practiceHubState === 'object' && practiceHubState) {
    const savedId =
      typeof state === 'object' && state && state.practiceHubPos && typeof state.practiceHubPos.taskId === 'number'
        ? state.practiceHubPos.taskId
        : null;
    if (savedId && IDE_TASKS_BY_ID[savedId]) {
      practiceHubState.taskId = savedId;
    } else if (!IDE_TASKS_BY_ID[practiceHubState.taskId]) {
      practiceHubState.taskId = IDE_TASKS_BY_ID[240] ? 240 : IDE_TASKS[0] ? IDE_TASKS[0].id : 240;
    }
  }
  try {
    requestRenderNav();
  } catch (_e) {
    globalThis.console?.warn?.('[academy]', _e);
  }
  return IDE_TASKS;
}

/** @param {string[]} baseCandidates @returns {Promise<import('../types.d.ts').IdeTaskObj[]>} */
function loadIdeTasksViaScript(baseCandidates) {
  if (Array.isArray(window.__IDE_TASKS_BUNDLE__) && window.__IDE_TASKS_BUNDLE__.length > 0) {
    return Promise.resolve(applyLoadedIdeTasks(window.__IDE_TASKS_BUNDLE__.slice()));
  }
  if (!globalThis.document || !document.head) {
    return Promise.resolve(IDE_TASKS);
  }
  /** @param {number} idx @returns {Promise<import('../types.d.ts').IdeTaskObj[]>} */
  const tryIdx = function (idx) {
    if (idx >= baseCandidates.length) return Promise.reject(new Error('No tasks_bundle.js found'));
    return new Promise(function (resolve, reject) {
      const sc = document.createElement('script');
      sc.src = baseCandidates[idx] + 'tasks_bundle.js';
      sc.async = true;
      sc.onload = function () {
        if (Array.isArray(window.__IDE_TASKS_BUNDLE__) && window.__IDE_TASKS_BUNDLE__.length > 0) {
          resolve(applyLoadedIdeTasks(window.__IDE_TASKS_BUNDLE__.slice()));
        } else {
          reject(new Error('Empty tasks_bundle.js'));
        }
      };
      sc.onerror = function () {
        try {
          sc.remove();
        } catch (_e) {
          logRuntimeWarning('core/py_runtime', _e);
        }
        reject(new Error('Failed to load ' + sc.src));
      };
      document.head.appendChild(sc);
    }).catch(function (err) {
      if (idx + 1 < baseCandidates.length) return tryIdx(idx + 1);
      throw err;
    });
  };
  return tryIdx(0);
}

/** @returns {Promise<import('../types.d.ts').IdeTaskObj[]>} */
export function ensureIdeTasksLoaded() {
  if (runtimeCache.ideTasksReady && IDE_TASKS.length > 0) {
    return Promise.resolve(IDE_TASKS);
  }
  if (_ideTasksLoadPromise) return _ideTasksLoadPromise;
  const inStandardsDir = typeof location === 'object' && /\/standards\//i.test(location.pathname || '');
  const baseCandidates = inStandardsDir
    ? ['../data/content/tasks/', 'data/content/tasks/']
    : ['data/content/tasks/', '../data/content/tasks/'];
  const isHttpProto = typeof location === 'object' && /^https?:$/i.test(location.protocol || '');
  if (!isHttpProto || typeof fetch !== 'function') {
    const fallbackPromise = loadIdeTasksViaScript(baseCandidates).catch(function (/** @type {unknown} */ err) {
      _ideTasksLoadPromise = null;
      runtimeCache.ideTasksReady = false;
      console.error('[IDE_TASKS] Failed to load bundle script:', err);
      return IDE_TASKS;
    });
    _ideTasksLoadPromise = fallbackPromise;
    return fallbackPromise;
  }
  /** @param {number} idx @returns {Promise<{ base: string, manifest: any }>} */
  const fetchManifestFrom = function (idx) {
    const base = baseCandidates[idx];
    return fetch(base + 'manifest.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status + ' loading ' + base + 'manifest.json');
        return res.json().then(function (manifest) {
          return { base: base, manifest: manifest };
        });
      })
      .catch(function (err) {
        if (idx + 1 < baseCandidates.length) return fetchManifestFrom(idx + 1);
        throw err;
      });
  };
  const loadPromise = fetchManifestFrom(0)
    .then(function (/** @type {{ base: string, manifest: any }} */ payload) {
      const base = payload.base;
      const manifest = payload.manifest;
      const chunks = Array.isArray(manifest?.chunks) ? manifest.chunks : [];
      return Promise.all(
        chunks.map(function (/** @type {{ file: string }} */ ch) {
          return fetch(base + ch.file, { cache: 'no-cache' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status + ' loading ' + base + ch.file);
            return r.json();
          });
        })
      );
    })
    .then(function (/** @type {unknown[]} */ chunkArrays) {
      const merged = [];
      for (let i = 0; i < chunkArrays.length; i++) {
        const arr = chunkArrays[i];
        if (Array.isArray(arr)) {
          for (let j = 0; j < arr.length; j++) {
            merged.push(arr[j]);
          }
        }
      }
      return applyLoadedIdeTasks(merged);
    })
    .catch(function () {
      return loadIdeTasksViaScript(baseCandidates).catch(function (/** @type {unknown} */ err) {
        _ideTasksLoadPromise = null;
        runtimeCache.ideTasksReady = false;
        console.error('[IDE_TASKS] Failed to load chunks and bundle:', err);
        return IDE_TASKS;
      });
    });
  _ideTasksLoadPromise = loadPromise;
  return loadPromise;
}

/* ================= PYTHON EXECUTION ENGINE (BRYTHON 3.13 + PYODIDE 0.26.4) ================= */

let brythonReady = false;

let pyodidePreludeLoaded = false;

let pyodideSqliteLoaded = false;

function getPyodidePreludeWithoutSqliteShim() {
  return BRYTHON_PRELUDE.replace(
    /\nif "sqlite3" not in _sys\.modules:[\s\S]*?_sys\.modules\["sqlite3"\] = _sq\n/,
    '\n'
  ).replace(/\n# Enhance Brython fallback sqlite3 mock[\s\S]*$/, '\n');
}

function ensureBrythonInit() {
  if (brythonReady) return true;

  if (window.__BRYTHON__ && window.brython) {
    try {
      if (!window.__BRYTHON__.builtins) {
        window.brython({ debug: 0 });
      }

      brythonReady = !!window.__BRYTHON__.builtins;
    } catch (e) {
      logRuntimeWarning('core/py_runtime', e);
    }
  }

  return brythonReady;
}

// Provide a Pyodide-compatible wrapper backed by instant Brython 3.13.0 (or Pyodide 0.26.4 fallback)

/** @param {{ forcePyodide?: boolean }} [opts] */
export async function getFastPythonRunner(opts) {
  await ensurePyRuntimeChunkLoaded();
  const forcePyodide = !!opts?.forcePyodide;
  if (!forcePyodide) {
    await ensureBrythonLoaded();
  }

  if (!forcePyodide && ensureBrythonInit() && window.__BRYTHON__?.runPythonSource) {
    const brythonRt = window.__BRYTHON__;
    /** @type {((s: string) => void) | null} */
    let stdoutFn = null;
    /** @type {((s: string) => void) | null} */
    let stderrFn = null;

    /** @type {Record<string, unknown>} */
    let lastGlobals = {};

    return {
      /** @param {{ batched?: ((s: string) => void) | null }} [o] */
      setStdout: function (o) {
        stdoutFn = o?.batched || null;
      },

      /** @param {{ batched?: ((s: string) => void) | null }} [o] */
      setStderr: function (o) {
        stderrFn = o?.batched || null;
      },

      /** @param {string} src */
      runPython: function (src) {
        window.pba_stdout_cb = function (/** @type {unknown} */ raw) {
          let s = raw;
          if (typeof s !== 'string') {
            try {
              const obj = /** @type {{ $js?: () => unknown } | null} */ (s && typeof s === 'object' ? s : null);
              s = obj && typeof obj.$js === 'function' ? String(obj.$js()) : String(s);
            } catch (_e) {
              s = String(s);
            }
          }

          if (stdoutFn) stdoutFn(String(s));
        };

        window.pba_stderr_cb = function (/** @type {unknown} */ raw) {
          let s = raw;
          if (typeof s !== 'string') {
            try {
              const obj = /** @type {{ $js?: () => unknown } | null} */ (s && typeof s === 'object' ? s : null);
              s = obj && typeof obj.$js === 'function' ? String(obj.$js()) : String(s);
            } catch (_e) {
              s = String(s);
            }
          }

          if (stderrFn) stderrFn(String(s));
        };

        window.pba_result_bridge = {};

        const wrapped =
          BRYTHON_PRELUDE +
          `\nimport sys, io as _io\nfrom browser import window as _bw\nclass _PBAOut:\n    def write(self, s):\n        if s is not None:\n            _bw.pba_stdout_cb(str(s))\n    def flush(self): pass\nclass _PBAErr:\n    def write(self, s):\n        if s is not None:\n            _bw.pba_stderr_cb(str(s))\n    def flush(self): pass\nsys.stdout = _PBAOut()\nsys.stderr = _PBAErr()\n` +
          src +
          `\ntry:\n    _bw.pba_result_bridge.res = bool(__result__)\n    _bw.pba_result_bridge.msg = str(__message__)\n    _bw.pba_result_bridge.rep = str(__report_json__) if '__report_json__' in globals() else ''\nexcept Exception:\n    pass\n`;

        const modName = '__main_' + Math.random().toString(36).slice(2);
        /** @type {Record<string, unknown>} */
        let bridge = {};
        try {
          brythonRt.runPythonSource?.(wrapped, modName);
          bridge = window.pba_result_bridge || {};
        } finally {
          window.pba_stdout_cb = undefined;
          window.pba_stderr_cb = undefined;
          window.pba_result_bridge = undefined;
          try {
            if (brythonRt.imported) delete (/** @type {Record<string, unknown>} */ (brythonRt.imported)[modName]);
          } catch (_e) {
            logRuntimeWarning('core/py_runtime', _e);
          }
        }

        lastGlobals = {
          __result__: bridge.res,

          __message__: bridge.msg || '',

          __report_json__: bridge.rep || '',
        };
      },

      globals: {
        /** @param {string} k */
        get: function (k) {
          return lastGlobals[k];
        },
      },
    };
  }

  const py = await getPyodide();

  if (forcePyodide) {
    try {
      if (!pyodideSqliteLoaded && py?.loadPackage) {
        await py.loadPackage('sqlite3');

        pyodideSqliteLoaded = true;
      }
    } catch (e) {
      logRuntimeWarning('core/py_runtime', e);
    }
  }

  if (!pyodidePreludeLoaded) {
    try {
      py.runPython(getPyodidePreludeWithoutSqliteShim() + '\nimport sys, io as _io\n');
      pyodidePreludeLoaded = true;
    } catch (e) {
      logRuntimeWarning('core/py_runtime', e);
    }
  }

  if (forcePyodide) {
    try {
      py.runPython(
        'import sys as _sys\nif "sqlite3" in _sys.modules and not hasattr(_sys.modules["sqlite3"], "sqlite_version"):\n    del _sys.modules["sqlite3"]\nimport sqlite3\n'
      );
    } catch (e) {
      logRuntimeWarning('core/py_runtime', e);
    }
  }

  return py;
}

export function restoreSnippetOutputs() {
  const snippetOutputs = uiSession.snippetOutputs;
  if (!snippetOutputs) return;

  try {
    document.querySelectorAll('.snippet-wrap, .code-snippet-wrap').forEach(function (wrap) {
      const codeEl = wrap.querySelector('code');

      if (!codeEl) return;

      const key = (codeEl.textContent || '').trim();

      if (snippetOutputs[key]) {
        let outEl = wrap.querySelector('.snippet-out');

        if (!outEl) {
          outEl = wrap.nextElementSibling;

          if (!outEl?.classList.contains('inline-code-out')) {
            outEl = document.createElement('pre');

            outEl.className = 'inline-code-out';

            wrap.insertAdjacentElement('afterend', outEl);
          }
        }

        if (outEl) {
          outEl.classList.remove('hidden');

          outEl.textContent = snippetOutputs[key];
        }
      }
    });
  } catch (e) {
    logRuntimeWarning('core/py_runtime', e);
  }
}

// Инвариант: быстрое копирование сниппета кода в буфер обмена
/** @param {Element | null | undefined} btnEl */
export function copySnippetCode(btnEl) {
  if (!btnEl) return;
  const targetBtn = btnEl;
  const wrap = targetBtn.closest('.snippet-wrap, .code-snippet-wrap') || targetBtn.parentElement?.parentElement;
  const codeEl = wrap ? wrap.querySelector('pre code, code') : null;
  let rawText = '';
  if (codeEl) {
    const spotLines = codeEl.querySelectorAll('.code-line');
    if (spotLines && spotLines.length > 0) {
      rawText = Array.from(spotLines)
        .map((el) => el.textContent.replace(/\u00a0$/, ''))
        .join('\n');
    } else {
      rawText = codeEl.textContent || codeEl.textContent || '';
    }
  }
  if (!rawText) return;

  function markCopied() {
    const btnAny =
      /** @type {HTMLElement & { _copyOrigText?: string, _copyTimer?: ReturnType<typeof setTimeout> | null }} */ (
        targetBtn
      );
    if (!btnAny.dataset) {
      btnAny._copyOrigText = btnAny._copyOrigText ?? targetBtn.textContent ?? '';
    } else if (btnAny.dataset.copyOrigText === undefined) {
      btnAny.dataset.copyOrigText = targetBtn.textContent ?? '';
    }
    const origText = (btnAny.dataset ? btnAny.dataset.copyOrigText : btnAny._copyOrigText) ?? '';
    if (btnAny._copyTimer) {
      clearTimeout(btnAny._copyTimer);
      btnAny._copyTimer = null;
    }
    targetBtn.classList.add('is-copied');
    targetBtn.textContent = '✓ Скопировано';
    btnAny._copyTimer = setTimeout(function () {
      btnAny._copyTimer = null;
      targetBtn.classList.remove('is-copied');
      targetBtn.textContent = origText;
    }, 1600);
  }

  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(rawText)
      .then(markCopied)
      .catch(function () {
        fallbackCopyText(rawText);
        markCopied();
      });
  } else {
    fallbackCopyText(rawText);
    markCopied();
  }
}

/**
 * @param {import('../types.d.ts').IdeTaskObj | null | undefined} taskObj
 * @param {string} codeStr
 */
export async function runIdeTaskVerification(taskObj, codeStr) {
  await ensurePyRuntimeChunkLoaded();
  let buf = '';

  let passed = false;

  const userCode = String(codeStr || '');

  const testCode = String(taskObj?.tests || '');

  const usePyodideSqlite = /\bsqlite3\b/.test(userCode) || /\bsqlite3\b/.test(testCode);

  try {
    const uJsonLit = JSON.stringify(JSON.stringify(String(codeStr || '')));
    const tJsonLit = JSON.stringify(JSON.stringify(String(taskObj?.tests || '')));
    const fullTestScript = buildIdeVerificationScript(uJsonLit, tJsonLit);
    let msg = '';
    let repRaw = '';

    // Настоящий Execution Watchdog 2000ms через изолированный Web Worker (для Brython)
    const workerRes = !usePyodideSqlite ? await runPythonInWorkerWatchdog(fullTestScript, EXECUTION_WATCHDOG_MS) : null;
    if (workerRes?.timedOut) {
      return { passed: false, output: String(workerRes.error || 'Timeout 2000ms'), report: null };
    }
    if (workerRes?.ok) {
      buf = String(workerRes.stdout || '');
      passed = !!workerRes.res;
      msg = String(workerRes.msg || '');
      repRaw = String(workerRes.rep || '');
    } else if (workerRes && workerRes.ok === false && workerRes.error) {
      throw new Error(workerRes.error);
    } else {
      const runner = await getFastPythonRunner({ forcePyodide: usePyodideSqlite });
      const isPyodide = usePyodideSqlite || !(brythonReady && window.__BRYTHON__?.runPythonSource);
      const appendOut = isPyodide
        ? function (/** @type {unknown} */ s) {
            buf += (s != null ? String(s) : '') + '\n';
          }
        : function (/** @type {unknown} */ s) {
            buf += s != null ? String(s) : '';
          };
      runner.setStdout({ batched: appendOut });
      runner.setStderr({ batched: appendOut });
      const t0 = Date.now();
      runner.runPython(fullTestScript);
      if (Date.now() - t0 > EXECUTION_WATCHDOG_MS) {
        buf += `\n(Внимание: выполнение заняло более ${EXECUTION_WATCHDOG_MS} мс)`;
      }
      passed = !!runner.globals.get('__result__');
      msg = String(runner.globals.get('__message__') || '');
      repRaw = String(runner.globals.get('__report_json__') || '');
    }
    /** @type {import('../types.d.ts').IdeRunReport | null} */
    let reportObj = null;
    if (repRaw) {
      try {
        reportObj = JSON.parse(String(repRaw));
      } catch (_pe) {
        reportObj = null;
      }
    }
    const rawStdout = buf.trim();
    if (reportObj) {
      reportObj.stdout = rawStdout;
    }

    if (!passed) {
      const linesOut = [];
      if (reportObj?.error) {
        const er = reportObj.error;
        if (er.phase === 'assert') {
          if (er.diagnosis) linesOut.push(er.diagnosis);
          if (er.expr && !er.structural) linesOut.push('Проверка: ' + er.expr);
          if (!er.structural && er.op && er.op !== 'bool') {
            if (er.op === 'in') {
              linesOut.push('Ваш результат: ' + er.expected);
              linesOut.push('Должно содержать: ' + er.actual);
            } else {
              linesOut.push('Ваш результат: ' + er.actual);
              linesOut.push('Ожидалось: ' + er.expected);
            }
          }
        } else {
          const loc = er.lineno ? ' (строка ' + er.lineno + ')' : '';
          linesOut.push(er.excType + loc + ': ' + (er.diagnosis || er.rawMsg));
          if (er.codeLine) linesOut.push('  ' + (er.lineno || '') + ' | ' + er.codeLine);
          if (er.testLine) linesOut.push('При проверке: ' + er.testLine);
        }
      } else if (msg) {
        linesOut.push(msg);
      }
      if (rawStdout) linesOut.push('--- Вывод print ---\n' + rawStdout);
      buf = linesOut.join('\n');
    }

    if (reportObj) {
      uiSession.ideRunReportsByOutput = uiSession.ideRunReportsByOutput || {};
      const cacheKey = buf.trim() || (passed ? '__PASS__' : '__FAIL__');
      const keys = Object.keys(uiSession.ideRunReportsByOutput);
      if (keys.length > 30) delete uiSession.ideRunReportsByOutput[keys[0]];
      uiSession.ideRunReportsByOutput[cacheKey] = reportObj;
      runtimeCache.lastIdeRunReport = reportObj;
    }

    return { passed: passed, output: buf.trim(), report: reportObj };
  } catch (err) {
    passed = false;

    buf = String(err);
  }

  return { passed: passed, output: buf.trim(), report: null };
}

/**
 * Возвращает `true`, если маршрут может исполнять Python-код в браузере.
 * @param {string | null | undefined} route
 * @returns {boolean}
 */
export function isCodeExecutionRoute(route) {
  if (!route || typeof route !== 'string') return false;
  const clean = route.split('?')[0];
  if (
    clean === '/practice' ||
    clean === '/practice-review' ||
    clean === '/sandbox' ||
    clean === '/mock' ||
    clean.startsWith('/mock/') ||
    clean === '/interview-sim' ||
    clean.startsWith('/skill/') ||
    clean.startsWith('/lesson/') ||
    clean.startsWith('/unit/')
  ) {
    return true;
  }
  return /^\/(?:hr|python|web|backend|algorithms|databases|architecture|infra|infrastructure)\/(?:skill|lesson|unit)\//.test(
    clean
  );
}

/**
 * Лениво прогревает задачи IDE и рантайм Python строго на маршрутах с кодом.
 * @param {string | null | undefined} route
 */
export function preloadPythonRuntimeForRoute(route) {
  if (!isCodeExecutionRoute(route)) return;
  if ('fetch' in globalThis) {
    ensureIdeTasksLoaded();
  }
  const isFileProto = typeof location === 'object' && location.protocol === 'file:';
  if (!isFileProto && globalThis.document && document.head) {
    ensureBrythonLoaded().catch(function (err) {
      logRuntimeWarning('core/py_runtime', err);
    });
  }
}
