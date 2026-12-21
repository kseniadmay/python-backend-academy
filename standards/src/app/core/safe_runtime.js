// @ts-check
/**
 * Безопасные обёртки над Web API (storage, JSON, vibration, async) и глобальный перехватчик ошибок UI.
 * Устраняет пустые блоки перехвата исключений и предотвращает белый экран при необработанных сбоях.
 */

/** @type {boolean} */
let errorHandlersInstalled = false;
/** @type {number} */
let lastBannerAt = 0;

/**
 * Логирует некритичный сбой без остановки интерфейса.
 * @param {string} scope
 * @param {unknown} err
 */
export function logRuntimeWarning(scope, err) {
  if (globalThis.console && 'warn' in globalThis.console) {
    console.warn(`[Academy:${scope}]`, err);
  }
}

/**
 * Безопасное чтение из Web Storage (localStorage / sessionStorage).
 * @param {Storage | null | undefined} storage
 * @param {string} key
 * @param {string | null} [fallback]
 * @returns {string | null}
 */
export function safeStorageGet(storage, key, fallback = null) {
  if (!storage) return fallback;
  try {
    const val = storage.getItem(key);
    return val === null ? fallback : val;
  } catch (err) {
    logRuntimeWarning('storage:get', err);
    return fallback;
  }
}

/**
 * Безопасная запись в Web Storage.
 * @param {Storage | null | undefined} storage
 * @param {string} key
 * @param {string} value
 * @returns {boolean}
 */
export function safeStorageSet(storage, key, value) {
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch (err) {
    logRuntimeWarning('storage:set', err);
    return false;
  }
}

/**
 * Безопасное удаление ключа из Web Storage.
 * @param {Storage | null | undefined} storage
 * @param {string} key
 * @returns {boolean}
 */
export function safeStorageRemove(storage, key) {
  if (!storage) return false;
  try {
    storage.removeItem(key);
    return true;
  } catch (err) {
    logRuntimeWarning('storage:remove', err);
    return false;
  }
}

/**
 * Безопасный разбор JSON с возвратом fallback при повреждении данных.
 * @template T
 * @param {string | null | undefined} raw
 * @param {T} fallback
 * @returns {T}
 */
export function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return /** @type {T} */ (JSON.parse(raw));
  } catch (err) {
    logRuntimeWarning('json:parse', err);
    return fallback;
  }
}

/**
 * Безопасный тактильный отклик на мобильных устройствах.
 * @param {number | number[]} pattern
 */
export function safeVibrate(pattern) {
  try {
    if (globalThis.navigator && 'vibrate' in globalThis.navigator) {
      navigator.vibrate(pattern);
    }
  } catch (err) {
    logRuntimeWarning('vibrate', err);
  }
}

/**
 * Безопасное выполнение вспомогательной операции без падения UI.
 * @template T
 * @param {string} scope
 * @param {() => T} fn
 * @param {T} [fallback]
 * @returns {T | undefined}
 */
export function safeRun(scope, fn, fallback) {
  try {
    return fn();
  } catch (err) {
    logRuntimeWarning(scope, err);
    return fallback;
  }
}

/**
 * Показывает неразрушающий баннер диагностики при необработанной ошибке (без белого экрана).
 * @param {string} message
 */
export function showRuntimeErrorBanner(message) {
  if (!globalThis.document || !document.body) return;
  const now = Date.now();
  if (now - lastBannerAt < 4000) return;
  lastBannerAt = now;

  let banner = document.getElementById('academy-runtime-error-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'academy-runtime-error-banner';
    banner.setAttribute('role', 'alert');
    banner.className = 'academy-runtime-error-banner';
    document.body.appendChild(banner);
  }
  const safeText = String(message || 'Непредвиденная ошибка интерфейса').slice(0, 180);
  banner.textContent = '';

  const textSpan = document.createElement('span');
  textSpan.textContent = `Сбой интерфейса: ${safeText}`;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn-ghost btn-sm';
  closeBtn.textContent = 'Закрыть';
  closeBtn.addEventListener('click', () => {
    banner?.remove();
  });

  banner.appendChild(textSpan);
  banner.appendChild(closeBtn);
}

/**
 * Устанавливает глобальные обработчики window.onerror / error и unhandledrejection.
 */
export function installGlobalErrorHandlers() {
  if (errorHandlersInstalled || !globalThis.window) return;
  errorHandlersInstalled = true;

  window.addEventListener('error', (event) => {
    const err = event && ('error' in event ? event.error : null);
    const msg = (event && event.message) || (err && err.message) || 'Ошибка выполнения скрипта';
    logRuntimeWarning('window.onerror', err || msg);
    showRuntimeErrorBanner(String(msg));
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event && 'reason' in event ? event.reason : null;
    const msg =
      reason && typeof reason === 'object' && 'message' in reason
        ? String(reason.message)
        : String(reason || 'Необработанный асинхронный сбой');
    logRuntimeWarning('unhandledrejection', reason);
    showRuntimeErrorBanner(msg);
  });
}
