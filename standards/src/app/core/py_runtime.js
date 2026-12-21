import { BRYTHON_PRELUDE } from '../../data/brython_prelude.js';
import { buildIdeVerificationScript } from '../../data/ide_verifier_prelude.js';
import {
  ALGO_MASTERY,
  ARCH_MASTERY,
  BACKEND_MASTERY,
  DB_MASTERY,
  HR_MASTERY,
  INFRA_MASTERY,
  PY_MASTERY,
  WEB_MASTERY,
} from '../../data/tracks_bridge.js';
import { awardXp, fallbackCopyText, PY_SKILLS_BY_ID, TASK_TO_SKILLS_MAP } from '../domain/tracks.js';
import { renderNav } from '../ui/navigation.js';
import { getPyodide } from '../views/router.js';
import { runtimeCache, uiSession } from './runtime_cache.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { practiceHubState, state } from './store.js';

export let pyodidePromise = null;

export function set_pyodidePromise(nextVal) {
  pyodidePromise = nextVal;
  return pyodidePromise;
}

export const IDE_TASKS = [];

export const IDE_TASKS_BY_ID = {};

export let _ideTasksLoadPromise = null;

export function applyLoadedIdeTasks(merged) {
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
  syncIdeTasksToSkills();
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
  if (renderNav) {
    try {
      renderNav();
    } catch (_e) {
      globalThis.console?.warn?.('[academy]', _e);
    }
  }
  return IDE_TASKS;
}

export function loadIdeTasksViaScript(baseCandidates) {
  if (Array.isArray(window.__IDE_TASKS_BUNDLE__) && window.__IDE_TASKS_BUNDLE__.length > 0) {
    return Promise.resolve(applyLoadedIdeTasks(window.__IDE_TASKS_BUNDLE__.slice()));
  }
  if (!globalThis.document || !document.head) {
    return Promise.resolve(IDE_TASKS);
  }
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
    _ideTasksLoadPromise = loadIdeTasksViaScript(baseCandidates).catch(function (err) {
      _ideTasksLoadPromise = null;
      runtimeCache.ideTasksReady = false;
      console.error('[IDE_TASKS] Failed to load bundle script:', err);
      return IDE_TASKS;
    });
    return _ideTasksLoadPromise;
  }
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
  _ideTasksLoadPromise = fetchManifestFrom(0)
    .then(function (payload) {
      const base = payload.base;
      const manifest = payload.manifest;
      const chunks = Array.isArray(manifest && manifest.chunks) ? manifest.chunks : [];
      return Promise.all(
        chunks.map(function (ch) {
          return fetch(base + ch.file, { cache: 'no-cache' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status + ' loading ' + base + ch.file);
            return r.json();
          });
        })
      );
    })
    .then(function (chunkArrays) {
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
      return loadIdeTasksViaScript(baseCandidates).catch(function (err) {
        _ideTasksLoadPromise = null;
        runtimeCache.ideTasksReady = false;
        console.error('[IDE_TASKS] Failed to load chunks and bundle:', err);
        return IDE_TASKS;
      });
    });
  return _ideTasksLoadPromise;
}

export function syncIdeTasksToSkills() {
  if (IDE_TASKS === undefined || !Array.isArray(IDE_TASKS) || IDE_TASKS.length === 0) return;
  const skillById = {};
  const masteryObjects = [
    HR_MASTERY !== undefined ? HR_MASTERY : null,
    PY_MASTERY !== undefined ? PY_MASTERY : null,
    WEB_MASTERY !== undefined ? WEB_MASTERY : null,
    BACKEND_MASTERY !== undefined ? BACKEND_MASTERY : null,
    ALGO_MASTERY !== undefined ? ALGO_MASTERY : null,
    DB_MASTERY !== undefined ? DB_MASTERY : null,
    ARCH_MASTERY !== undefined ? ARCH_MASTERY : null,
    INFRA_MASTERY !== undefined ? INFRA_MASTERY : null,
  ];
  for (let m = 0; m < masteryObjects.length; m++) {
    const mo = masteryObjects[m];
    if (!mo || !Array.isArray(mo.units)) continue;
    for (let u = 0; u < mo.units.length; u++) {
      const unit = mo.units[u];
      if (!unit || !Array.isArray(unit.skills)) continue;
      for (let s = 0; s < unit.skills.length; s++) {
        const sk = unit.skills[s];
        if (sk && sk.id) skillById[sk.id] = sk;
      }
    }
  }
  if (PY_SKILLS_BY_ID) {
    Object.keys(PY_SKILLS_BY_ID).forEach(function (k) {
      if (!skillById[k]) skillById[k] = PY_SKILLS_BY_ID[k];
    });
  }
  for (let i = 0; i < IDE_TASKS.length; i++) {
    const t = IDE_TASKS[i];
    if (!t || !t.skillId || t.id === undefined || t.id === null) continue;
    const sk = skillById[t.skillId];
    if (!sk) continue;
    if (!Array.isArray(sk.taskIds)) sk.taskIds = [];
    if (
      !sk.taskIds.some(function (id) {
        return String(id) === String(t.id);
      })
    ) {
      sk.taskIds.push(t.id);
    }
    if (TASK_TO_SKILLS_MAP) {
      if (!Array.isArray(TASK_TO_SKILLS_MAP[t.id])) TASK_TO_SKILLS_MAP[t.id] = [];
      if (
        !TASK_TO_SKILLS_MAP[t.id].some(function (item) {
          return item && item.id === sk.id;
        })
      ) {
        TASK_TO_SKILLS_MAP[t.id].push(sk);
      }
    }
  }
}

/* ================= PYTHON EXECUTION ENGINE (BRYTHON 3.13 + PYODIDE 0.26.4) ================= */

export let brythonReady = false;

export let pyodidePreludeLoaded = false;

export let pyodideSqliteLoaded = false;

export function getPyodidePreludeWithoutSqliteShim() {
  return BRYTHON_PRELUDE.replace(
    /\nif "sqlite3" not in _sys\.modules:[\s\S]*?_sys\.modules\["sqlite3"\] = _sq\n/,
    '\n'
  ).replace(/\n# Enhance Brython fallback sqlite3 mock[\s\S]*$/, '\n');
}

export function ensureBrythonInit() {
  if (brythonReady) return true;

  if (window.__BRYTHON__ && globalThis.window?.brython) {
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

export async function getFastPythonRunner(opts) {
  const forcePyodide = !!(opts && opts.forcePyodide);

  if (!forcePyodide && ensureBrythonInit() && window.__BRYTHON__ && window.__BRYTHON__.runPythonSource) {
    let stdoutFn = null,
      stderrFn = null;

    let lastGlobals = {};

    return {
      setStdout: function (o) {
        stdoutFn = o && o.batched;
      },

      setStderr: function (o) {
        stderrFn = o && o.batched;
      },

      runPython: function (src) {
        window.pba_stdout_cb = function (s) {
          if (typeof s !== 'string') {
            try {
              s = s && s?.$js ? String(s.$js()) : String(s);
            } catch (_e) {
              s = String(s);
            }
          }

          if (stdoutFn) stdoutFn(String(s));
        };

        window.pba_stderr_cb = function (s) {
          if (typeof s !== 'string') {
            try {
              s = s && s?.$js ? String(s.$js()) : String(s);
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

        window.__BRYTHON__.runPythonSource(wrapped, '__main_' + Math.random().toString(36).slice(2));

        lastGlobals = {
          __result__: window.pba_result_bridge.res,

          __message__: window.pba_result_bridge.msg || '',

          __report_json__: window.pba_result_bridge.rep || '',
        };
      },

      globals: {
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
  if (!uiSession.snippetOutputs) return;

  try {
    document.querySelectorAll('.snippet-wrap, .code-snippet-wrap').forEach(function (wrap) {
      const codeEl = wrap.querySelector('code');

      if (!codeEl) return;

      const key = (codeEl.textContent || '').trim();

      if (uiSession.snippetOutputs[key]) {
        let outEl = wrap.querySelector('.snippet-out');

        if (!outEl) {
          outEl = wrap.nextElementSibling;

          if (!outEl || !outEl.classList.contains('inline-code-out')) {
            outEl = document.createElement('pre');

            outEl.className = 'inline-code-out';

            wrap.insertAdjacentElement('afterend', outEl);
          }
        }

        if (outEl) {
          outEl.classList.remove('hidden');

          outEl.textContent = uiSession.snippetOutputs[key];
        }
      }
    });
  } catch (e) {
    logRuntimeWarning('core/py_runtime', e);
  }
}

// Инвариант: быстрое копирование сниппета кода в буфер обмена
export function copySnippetCode(btnEl) {
  if (!btnEl) return;
  const wrap = btnEl.closest('.snippet-wrap, .code-snippet-wrap') || btnEl.parentElement.parentElement;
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
    const origText = btnEl.textContent;
    btnEl.classList.add('is-copied');
    btnEl.textContent = '✓ Скопировано';
    setTimeout(function () {
      btnEl.classList.remove('is-copied');
      btnEl.textContent = origText;
    }, 1600);
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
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

export async function runInlineSnippet(btnEl) {
  const wrap = btnEl.closest('.snippet-wrap, .code-snippet-wrap');

  if (!wrap) return;

  const codeEl = wrap.querySelector('code');

  if (!codeEl) return;

  let outEl = wrap.querySelector('.snippet-out');

  if (!outEl) {
    outEl = wrap.nextElementSibling;

    if (!outEl || !outEl.classList.contains('inline-code-out')) {
      outEl = document.createElement('pre');

      outEl.className = 'inline-code-out';

      wrap.insertAdjacentElement('afterend', outEl);
    }
  } else {
    outEl.classList.remove('hidden');
  }

  outEl.textContent = 'Выполняю…';

  let buf = '';

  try {
    const ctxCode = btnEl.getAttribute('data-ctx') || '';

    const rawCode = codeEl.textContent || '';

    const usePyodideSqlite = /\bsqlite3\b/.test(rawCode) || /\bsqlite3\b/.test(ctxCode);

    const runner = await getFastPythonRunner({ forcePyodide: usePyodideSqlite });

    const isPyodide = usePyodideSqlite || !(brythonReady && window.__BRYTHON__ && window.__BRYTHON__.runPythonSource);

    const appendOut = isPyodide
      ? function (s) {
          buf += (s != null ? String(s) : '') + '\n';
        }
      : function (s) {
          buf += s != null ? String(s) : '';
        };

    runner.setStdout({ batched: appendOut });

    runner.setStderr({ batched: appendOut });

    const nonComment = rawCode
      .split('\n')
      .filter((l) => !l.trim().startsWith('#'))
      .join('\n');

    let bodyToRun = rawCode;

    if (/\bawait\s+/.test(nonComment) && !/\basync\s+def\s+/.test(nonComment)) {
      const ind = rawCode
        .split('\n')
        .map((l) => '    ' + l)
        .join('\n');

      bodyToRun = 'import asyncio\nasync def __top_snip():\n' + ind + '\n    pass\nasyncio.run(__top_snip())';
    } else if (/\basync\s+def\s+main\s*\(/.test(nonComment) && !/\basyncio\.run\s*\(/.test(nonComment)) {
      bodyToRun = rawCode + '\nimport asyncio\nasyncio.run(main())';
    }

    const indBody = bodyToRun
      .split('\n')
      .map((l) => '    ' + l)
      .join('\n');

    let fullScript = 'import sys, io as _io\n';

    if (ctxCode) {
      const indCtx = ctxCode
        .split('\n')
        .map((l) => '    ' + l)
        .join('\n');

      fullScript += `_orig_out, _orig_err = sys.stdout, sys.stderr\nsys.stdout = sys.stderr = _io.StringIO()\ntry:\n${indCtx}\nexcept Exception:\n    pass\nfinally:\n    sys.stdout, sys.stderr = _orig_out, _orig_err\n`;
    }

    fullScript += `__SNIP_SRC__ = ${JSON.stringify(rawCode)}\n_before_keys = set(globals().keys())\ntry:\n${indBody}\nexcept Exception as _snip_e:\n    _ename = type(_snip_e).__name__\n    if _ename in __SNIP_SRC__:\n        print(f"{_ename}: {_snip_e}")\n    else:\n        raise\n`;

    runner.runPython(fullScript);

    if (!buf.trim()) {
      const defMatches = Array.from(rawCode.matchAll(/^\s*(?:async\s+)?def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/gm)).map(
        (m) => m[1]
      );

      const clsMatches = Array.from(rawCode.matchAll(/^\s*class\s+([a-zA-Z_][a-zA-Z0-9_]*)/gm)).map((m) => m[1]);

      if (defMatches.length || clsMatches.length) {
        const items = defMatches.map((fn) => `${fn}()`).concat(clsMatches.map((cn) => `class ${cn}`));

        outEl.textContent = '✓ Определено в памяти Python: ' + items.join(', ');
      } else {
        outEl.textContent = '✓ Код выполнен без ошибок';
      }
    } else {
      outEl.textContent = buf.trim();
    }

    uiSession.snippetOutputs = uiSession.snippetOutputs || {};

    const codeKeyToCache = (codeEl.textContent || '').trim();

    if (codeKeyToCache) {
      uiSession.snippetOutputs[codeKeyToCache] = outEl.textContent;
    }

    awardXp(2);
  } catch (err) {
    outEl.textContent = 'Ошибка: ' + String(err);

    uiSession.snippetOutputs = uiSession.snippetOutputs || {};

    const codeKeyToCache = (codeEl.textContent || '').trim();

    if (codeKeyToCache) {
      uiSession.snippetOutputs[codeKeyToCache] = outEl.textContent;
    }
  }
}

export async function runIdeTaskVerification(taskObj, codeStr) {
  let buf = '';

  let passed = false;

  const userCode = String(codeStr || '');

  const testCode = String((taskObj && taskObj.tests) || '');

  const usePyodideSqlite = /\bsqlite3\b/.test(userCode) || /\bsqlite3\b/.test(testCode);

  try {
    const runner = await getFastPythonRunner({ forcePyodide: usePyodideSqlite });

    const isPyodide = usePyodideSqlite || !(brythonReady && window.__BRYTHON__ && window.__BRYTHON__.runPythonSource);

    const appendOut = isPyodide
      ? function (s) {
          buf += (s != null ? String(s) : '') + '\n';
        }
      : function (s) {
          buf += s != null ? String(s) : '';
        };

    runner.setStdout({ batched: appendOut });

    runner.setStderr({ batched: appendOut });

    const uJsonLit = JSON.stringify(JSON.stringify(String(codeStr || '')));

    const tJsonLit = JSON.stringify(JSON.stringify(String((taskObj && taskObj.tests) || '')));

    const fullTestScript = buildIdeVerificationScript(uJsonLit, tJsonLit);

    runner.runPython(fullTestScript);

    passed = !!runner.globals.get('__result__');

    const msg = String(runner.globals.get('__message__') || '');
    const repRaw = runner.globals.get('__report_json__') || '';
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
      if (reportObj && reportObj.error) {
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

export function preloadIdeTasksIfSupported() {
  if (globalThis.fetch) {
    ensureIdeTasksLoaded();
  }
}
