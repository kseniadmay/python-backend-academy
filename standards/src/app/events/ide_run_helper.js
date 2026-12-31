/**
 * Единый защищённый раннер задач Zen IDE (защита от двойного клика, гонок и зависания 'running').
 */
import { runIdeTaskVerification } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';

const _runSeqByKey = new Map();
const _inFlightByKey = new Set();

/**
 * Запускает проверку задачи IDE с защитой от двойного клика, stale-ответов и сбросом статуса при ошибке.
 *
 * @param {object} opts
 * @param {string} opts.runnerKey - уникальный ключ слота ('skill' | 'practice' | 'review' | 'boss' | 'mock' | 'hr' | 'ti')
 * @param {object} opts.taskObj - объект задачи IDE
 * @param {string} opts.code - исходный код из редактора
 * @param {string} opts.logScope - имя модуля для logRuntimeWarning
 * @param {() => void} opts.onStart - синхронный коллбэк установки статуса 'running' и рендера
 * @param {(res: { passed: boolean, output: string }) => void} opts.onResult - коллбэк обработки результата (если запрос не устарел)
 * @param {(err: unknown) => void} opts.onError - коллбэк сброса статуса 'running' и показа ошибки
 * @param {() => boolean} [opts.isStillActive] - проверка, что пользователь не ушёл с задачи
 */
export function executeIdeTaskRun(opts) {
  const { runnerKey, taskObj, code, logScope, onStart, onResult, onError, isStillActive } = opts;
  if (_inFlightByKey.has(runnerKey)) return false;
  const seq = (_runSeqByKey.get(runnerKey) || 0) + 1;
  _runSeqByKey.set(runnerKey, seq);
  _inFlightByKey.add(runnerKey);
  onStart();
  runIdeTaskVerification(/** @type {import('../types.d.ts').IdeTaskObj} */ (taskObj), code)
    .then((res) => {
      if (_runSeqByKey.get(runnerKey) !== seq) return;
      if (isStillActive && !isStillActive()) return;
      onResult(res || { passed: false, output: '' });
    })
    .catch((err) => {
      logRuntimeWarning(logScope, err);
      if (_runSeqByKey.get(runnerKey) !== seq) return;
      if (isStillActive && !isStillActive()) return;
      onError(err);
    })
    .finally(() => {
      if (_runSeqByKey.get(runnerKey) === seq) {
        _inFlightByKey.delete(runnerKey);
      }
    });
  return true;
}
