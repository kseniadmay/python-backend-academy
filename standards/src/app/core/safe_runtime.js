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
 * Показывает неразрушающий баннер диагностики при необработанной ошибке (без белого экрана).
 * @param {string} message
 */
function showRuntimeErrorBanner(message) {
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
    const msg = event?.message || err?.message || 'Ошибка выполнения скрипта';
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
