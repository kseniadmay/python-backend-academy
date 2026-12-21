/**
 * Лёгкая шина инверсии зависимостей (IoC) для строгого DAG слоёв:
 * core -> domain -> ui -> views -> events.
 * Нижние слои вызывают верхние исключительно через зарегистрированные хуки.
 */

import { logRuntimeWarning } from './safe_runtime.js';

let _stateGetter = null;
let _renderer = null;
let _navRenderer = null;
let _awardXpHandler = null;
const _toastHandlers = {
  showToast: null,
  showTactileToast: null,
  triggerSparksBurst: null,
};
let _techInterviewStateGetter = null;
let _ideTasksLoadedHook = null;
const _progressSyncHooks = {
  scheduleProgressSync: null,
  applyProgressSyncUiUpdate: null,
};
let _authUiUpdater = null;
let _pyRuntimeChunkLoader = null;
const _beforeSaveHooks = [];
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
    if (prevScrollY > 0 && globalThis.window && globalThis.window?.scrollTo) {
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
    if (globalThis.requestAnimationFrame) {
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

export function getTechInterviewStateSnapshot() {
  return _techInterviewStateGetter ? _techInterviewStateGetter() : null;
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
