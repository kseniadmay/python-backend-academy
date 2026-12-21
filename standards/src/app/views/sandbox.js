import { ICONS, SANDBOX_DEFAULT } from '../core/constants.js';
import { saveState } from '../core/persistence.js';
import { getFastPythonRunner } from '../core/py_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { awardXp } from '../domain/tracks.js';
import { buildCodeEditorWithGutterHTML } from '../ui/zen_ide.js';
import { getPyodide } from './router.js';

export function _v0_viewSandbox() {
  return `
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide sandbox-aura-shell u-mw-1180 u-mx-auto u-w-full u-box">
      <h1 class="u-mb-6">Песочница</h1>
      <p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p>
      <div class="sandbox-grid">
        <div>
          <textarea id="code-input" spellcheck="false">${SANDBOX_DEFAULT}</textarea>
          <div class="u-mt-10 u-row u-gap-10">
            <button class="btn-cta-dominant btn-glass-emerald" id="run-btn" style="height:42px;padding:0 18px;border-radius:10px;width:auto;">${ICONS.play} Запустить</button>
            <span class="meta" id="run-status"></span>
          </div>
        </div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div>
    </div>`;
}

export async function _v0_runSandbox() {
  const btn = document.getElementById('run-btn');
  const out = document.getElementById('code-output');
  const status = document.getElementById('run-status');
  const code = document.getElementById('code-input').value;
  btn.setAttribute('disabled', 'disabled');
  status.textContent = 'Загружаю Python…';
  out.textContent = '';
  try {
    const pyodide = await getPyodide();
    status.textContent = 'Выполняю…';
    let buf = '';
    pyodide.setStdout({
      batched: function (s) {
        buf += s + String.fromCharCode(10);
      },
    });
    pyodide.setStderr({
      batched: function (s) {
        buf += s + String.fromCharCode(10);
      },
    });
    try {
      pyodide.runPython(code);
    } catch (err) {
      buf += String(err);
    }
    out.textContent = buf || '(программа ничего не вывела)';
    status.textContent = '';
  } catch (e) {
    out.textContent = 'Не получилось загрузить песочницу. Проверь соединение и попробуй ещё раз.';
    status.textContent = '';
  }
  btn.removeAttribute('disabled');
}

export function viewSandbox() {
  ensureExtendedState();
  const savedCode =
    typeof state.sandboxDraft === 'string' && state.sandboxDraft.length > 0 ? state.sandboxDraft : SANDBOX_DEFAULT;
  return `
    <div class="container">
      <h1 class="u-mb-6">Песочница</h1>
      <p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p>
      <div class="sandbox-grid">
        <div>
          ${buildCodeEditorWithGutterHTML('code-input', savedCode, 'min-height:240px;', '')}
          <div class="u-mt-10 u-row u-gap-10">
            <button class="btn btn-primary" id="run-btn">${ICONS.play} Запустить</button>
            <span class="meta" id="run-status"></span>
          </div>
        </div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div>
    </div>`;
}

// Also upgrade runSandbox to use getFastPythonRunner()

export async function runSandbox() {
  const btn = document.getElementById('run-btn');
  const out = document.getElementById('code-output');
  const status = document.getElementById('run-status');
  const code = document.getElementById('code-input').value;
  ensureExtendedState();
  state.sandboxDraft = code;
  saveState(state);
  btn.setAttribute('disabled', 'disabled');
  status.textContent = 'Выполняю…';
  out.textContent = '';
  try {
    const runner = await getFastPythonRunner({ forcePyodide: /\bsqlite3\b/.test(String(code || '')) });
    let buf = '';
    runner.setStdout({
      batched: function (s) {
        buf += s + '\n';
      },
    });
    runner.setStderr({
      batched: function (s) {
        buf += s + '\n';
      },
    });
    try {
      runner.runPython(code);
    } catch (err) {
      buf += String(err);
    }
    out.textContent = buf.trim() || '(программа ничего не вывела)';
    status.textContent = '';
    awardXp(2);
  } catch (e) {
    out.textContent = 'Не получилось загрузить Python-движок: ' + String(e);
    status.textContent = '';
  }
  btn.removeAttribute('disabled');
}
