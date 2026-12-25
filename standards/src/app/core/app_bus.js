/**
 * Лёгкая шина инверсии зависимостей (IoC) для строгого DAG слоёв:
 * core -> domain -> ui -> views -> events.
 * Нижние слои вызывают верхние исключительно через зарегистрированные хуки.
 */

import { logRuntimeWarning } from './safe_runtime.js';

/** @type {(() => import('../types.d.ts').AcademyState) | null} */
let _stateGetter = null;
/** @type {(() => unknown) | null} */
let _renderer = null;
/** @type {(() => unknown) | null} */
let _navRenderer = null;
/** @type {((amount: number, opts?: Record<string, unknown>) => unknown) | null} */
let _awardXpHandler = null;
/**
 * @type {{
 *   showToast: ((msg: string, durationMs?: number) => unknown) | null,
 *   showTactileToast: ((msg: string, durationMs?: number) => unknown) | null,
 *   triggerSparksBurst: ((x: number, y: number, count?: number) => unknown) | null,
 * }}
 */
const _toastHandlers = {
  showToast: null,
  showTactileToast: null,
  triggerSparksBurst: null,
};
/** @type {(() => import('../types.d.ts').TechInterviewState | null) | null} */
let _techInterviewStateGetter = null;
/** @type {((incoming: Record<string, any> | null | undefined, opts?: { replace?: boolean }) => boolean) | null} */
let _techInterviewStateMerger = null;
/** @type {(() => void) | null} */
let _techInterviewStateResetter = null;
/** @type {((tasks: import('../types.d.ts').IdeTaskObj[], tasksById: Record<number, import('../types.d.ts').IdeTaskObj>) => unknown) | null} */
let _ideTasksLoadedHook = null;
/**
 * @type {{
 *   scheduleProgressSync: (() => unknown) | null,
 *   applyProgressSyncUiUpdate: (() => unknown) | null,
 * }}
 */
const _progressSyncHooks = {
  scheduleProgressSync: null,
  applyProgressSyncUiUpdate: null,
};
/** @type {(() => unknown) | null} */
let _authUiUpdater = null;
/** @type {(() => Promise<boolean> | boolean) | null} */
let _pyRuntimeChunkLoader = null;
/** @type {Array<() => void>} */
const _beforeSaveHooks = [];
/** @type {Array<(bundleId: string) => unknown>} */
const _routeBundleLoadedHooks = [];

export function currentRoute() {
  const h = globalThis.location ? location.hash.replace(/^#/, '') || '/' : '/';
  return h;
}

export function fallbackCopyText(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) {
    logRuntimeWarning('core/app_bus', e);
  }
}

export function registerStateGetter(fn) {
  _stateGetter = fn || null;
}

export function getActiveState() {
  return _stateGetter ? _stateGetter() : null;
}

export function registerRenderer(fn) {
  _renderer = fn || null;
}

export function hasRegisteredRenderer() {
  return Boolean(_renderer);
}

export function requestRender() {
  if (_renderer) return _renderer();
  return undefined;
}

export function runSilentUiRerender() {
  if (!_renderer) return;
  const rootEl = document.documentElement;
  const prevScrollY = globalThis.window && typeof window.scrollY === 'number' ? window.scrollY : 0;
  try {
    if (rootEl) rootEl.classList.add('is-silent-rerender');
  } catch (e) {
    logRuntimeWarning('core/app_bus', e);
  }
  try {
    _renderer();
    if (prevScrollY > 0 && globalThis.window && 'scrollTo' in window) {
      window.scrollTo({ top: prevScrollY, behavior: 'instant' });
    }
  } finally {
    const clearSilent = function () {
      try {
        if (rootEl) rootEl.classList.remove('is-silent-rerender');
      } catch (e) {
        logRuntimeWarning('core/app_bus', e);
      }
    };
    if ('requestAnimationFrame' in globalThis) {
      requestAnimationFrame(() => requestAnimationFrame(clearSilent));
    } else {
      setTimeout(clearSilent, 60);
    }
  }
}

export function registerNavRenderer(fn) {
  _navRenderer = fn || null;
}

export function requestRenderNav() {
  if (_navRenderer) return _navRenderer();
  return undefined;
}

export function registerAwardXp(fn) {
  _awardXpHandler = fn || null;
}

export function emitAwardXp(amount, opts) {
  if (_awardXpHandler) return _awardXpHandler(amount, opts);
  return undefined;
}

export function registerToastHandlers(handlers) {
  if (!handlers || typeof handlers !== 'object') return;
  if (handlers.showToast) _toastHandlers.showToast = handlers.showToast;
  if (handlers.showTactileToast) _toastHandlers.showTactileToast = handlers.showTactileToast;
  if (handlers.triggerSparksBurst) _toastHandlers.triggerSparksBurst = handlers.triggerSparksBurst;
}

export function notifyToast(msg, durationMs) {
  if (_toastHandlers.showToast) return _toastHandlers.showToast(msg, durationMs);
  return undefined;
}

export function notifyTactileToast(msg, durationMs) {
  if (_toastHandlers.showTactileToast) return _toastHandlers.showTactileToast(msg, durationMs);
  return undefined;
}

export function emitSparksBurst(x, y, count) {
  if (_toastHandlers.triggerSparksBurst) return _toastHandlers.triggerSparksBurst(x, y, count);
  return undefined;
}

export function registerBeforeSaveHook(fn) {
  if (fn && !_beforeSaveHooks.includes(fn)) {
    _beforeSaveHooks.push(fn);
  }
}

export function runBeforeSaveHooks() {
  for (let i = 0; i < _beforeSaveHooks.length; i++) {
    try {
      _beforeSaveHooks[i]();
    } catch (e) {
      logRuntimeWarning('core/app_bus:beforeSave', e);
    }
  }
}

export function registerTechInterviewStateGetter(fn) {
  _techInterviewStateGetter = fn || null;
}

export function registerTechInterviewStateHooks(hooks) {
  if (!hooks || typeof hooks !== 'object') return;
  if (hooks.getSnapshot) _techInterviewStateGetter = hooks.getSnapshot;
  if (hooks.mergeIncoming) _techInterviewStateMerger = hooks.mergeIncoming;
  if (hooks.reset) _techInterviewStateResetter = hooks.reset;
}

export function getTechInterviewStateSnapshot() {
  return _techInterviewStateGetter ? _techInterviewStateGetter() : null;
}

export function mergeIncomingTechInterviewState(incoming, opts) {
  if (_techInterviewStateMerger && incoming && typeof incoming === 'object') {
    return Boolean(_techInterviewStateMerger(incoming, opts));
  }
  return false;
}

export function resetTechInterviewStateStore() {
  if (_techInterviewStateResetter) _techInterviewStateResetter();
}

export function registerIdeTasksLoadedHook(fn) {
  _ideTasksLoadedHook = fn || null;
}

export function emitIdeTasksLoaded(tasks, tasksById) {
  if (_ideTasksLoadedHook) return _ideTasksLoadedHook(tasks, tasksById);
  return undefined;
}

export function registerProgressSyncHooks(hooks) {
  if (!hooks || typeof hooks !== 'object') return;
  if (hooks.scheduleProgressSync) _progressSyncHooks.scheduleProgressSync = hooks.scheduleProgressSync;
  if (hooks.applyProgressSyncUiUpdate) _progressSyncHooks.applyProgressSyncUiUpdate = hooks.applyProgressSyncUiUpdate;
}

export function emitScheduleProgressSync() {
  if (_progressSyncHooks.scheduleProgressSync) return _progressSyncHooks.scheduleProgressSync();
  return undefined;
}

export function emitApplyProgressSyncUiUpdate() {
  if (_progressSyncHooks.applyProgressSyncUiUpdate) return _progressSyncHooks.applyProgressSyncUiUpdate();
  return undefined;
}

export function registerAuthUiUpdater(fn) {
  _authUiUpdater = fn || null;
}

export function emitUpdateAuthButtonsUI() {
  if (_authUiUpdater) return _authUiUpdater();
  return undefined;
}

export function registerPyRuntimeChunkLoader(fn) {
  _pyRuntimeChunkLoader = fn || null;
}

export function ensurePyRuntimeChunkLoaded() {
  if (_pyRuntimeChunkLoader) return Promise.resolve(_pyRuntimeChunkLoader());
  return Promise.resolve(true);
}

export function registerRouteBundleLoadedHook(fn) {
  if (fn && !_routeBundleLoadedHooks.includes(fn)) {
    _routeBundleLoadedHooks.push(fn);
  }
}

export function emitRouteBundleLoaded(bundleId) {
  if (_routeBundleLoadedHooks.length === 0) return Promise.resolve();
  return Promise.all(
    _routeBundleLoadedHooks.map((fn) => {
      try {
        return Promise.resolve(fn(bundleId));
      } catch (e) {
        logRuntimeWarning('core/app_bus:routeBundle', e);
        return Promise.resolve();
      }
    })
  ).then(() => undefined);
}
