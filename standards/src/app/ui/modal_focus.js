import { logRuntimeWarning } from '../core/safe_runtime.js';

const FOCUSABLE_SELECTOR =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary';

/** @type {Array<{ modalEl: HTMLElement, prevFocus: HTMLElement | null, keydownHandler: (e: KeyboardEvent) => void }>} */
const _modalFocusStack = [];

/**
 * Безопасная проверка, что значение является HTMLElement (включая Node VM без глобального HTMLElement).
 * @param {unknown} el
 * @returns {el is HTMLElement}
 */
function isHtmlEl(el) {
  if (!el || typeof el !== 'object') return false;
  if ('HTMLElement' in globalThis && globalThis.HTMLElement) {
    return el instanceof globalThis.HTMLElement;
  }
  const duckEl = /** @type {Record<string, unknown>} */ (el);
  return Boolean(duckEl.classList && duckEl.querySelectorAll && duckEl.hasAttribute && duckEl.setAttribute);
}

/**
 * Возвращает видимые фокусируемые элементы внутри контейнера.
 * @param {HTMLElement} container
 * @returns {HTMLElement[]}
 */
function getFocusableElements(container) {
  if (!container || typeof container.querySelectorAll !== 'function') return [];
  const nodes = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
  return /** @type {HTMLElement[]} */ (
    nodes.filter((el) => {
      if (!isHtmlEl(el)) return false;
      if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false;
      if (el.classList.contains('u-hidden')) return false;
      if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
      return true;
    })
  );
}

/**
 * @param {HTMLElement | null} el
 */
function safeFocus(el) {
  if (!el?.isConnected || typeof el.focus !== 'function') return;
  try {
    el.focus({ preventScroll: true });
  } catch (err) {
    logRuntimeWarning('ui/modal_focus', err);
  }
}

/**
 * Очищает закрытые или удалённые из DOM записи сверху стека.
 */
function pruneDetachedEntries() {
  for (let i = _modalFocusStack.length - 1; i >= 0; i--) {
    const item = _modalFocusStack[i];
    if (!item.modalEl.isConnected || item.modalEl.classList.contains('u-hidden')) {
      document.removeEventListener?.('keydown', item.keydownHandler, true);
      _modalFocusStack.splice(i, 1);
    }
  }
}

/**
 * Активирует удержание фокуса (`Tab`/`Shift+Tab`) внутри открытой модалки или шторки
 * и запоминает элемент для возврата фокуса при закрытии.
 * @param {Element | null | undefined} modalEl
 * @param {{ initialFocusEl?: HTMLElement | null, returnFocusEl?: HTMLElement | null }} [opts]
 */
export function activateModalFocusTrap(modalEl, opts) {
  if (!globalThis.document || !isHtmlEl(modalEl)) return;
  pruneDetachedEntries();

  const existingIdx = _modalFocusStack.findIndex((item) => item.modalEl === modalEl);
  if (existingIdx !== -1) {
    const [existing] = _modalFocusStack.splice(existingIdx, 1);
    _modalFocusStack.push(existing);
    if (opts?.initialFocusEl) safeFocus(opts.initialFocusEl);
    return;
  }

  const prevFocus =
    opts && isHtmlEl(opts.returnFocusEl)
      ? opts.returnFocusEl
      : isHtmlEl(document.activeElement)
        ? document.activeElement
        : null;

  /** @param {KeyboardEvent} e */
  const keydownHandler = (e) => {
    if (e.key !== 'Tab') return;
    pruneDetachedEntries();
    const top = _modalFocusStack[_modalFocusStack.length - 1];
    if (!top || top.modalEl !== modalEl) return;

    const focusables = getFocusableElements(modalEl);
    if (focusables.length === 0) {
      e.preventDefault();
      if (!modalEl.hasAttribute('tabindex')) modalEl.setAttribute('tabindex', '-1');
      safeFocus(modalEl);
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !modalEl.contains(active)) {
        e.preventDefault();
        safeFocus(last);
      }
    } else if (active === last || !modalEl.contains(active)) {
      e.preventDefault();
      safeFocus(first);
    }
  };

  _modalFocusStack.push({ modalEl, prevFocus, keydownHandler });
  document.addEventListener?.('keydown', keydownHandler, true);

  const initialEl = opts?.initialFocusEl ? opts.initialFocusEl : null;
  if (initialEl) {
    safeFocus(initialEl);
  } else {
    const focusables = getFocusableElements(modalEl);
    if (focusables.length > 0) {
      safeFocus(focusables[0]);
    } else {
      if (!modalEl.hasAttribute('tabindex')) modalEl.setAttribute('tabindex', '-1');
      safeFocus(modalEl);
    }
  }
}

/**
 * Снимает focus trap с модалки и возвращает фокус на элемент-триггер.
 * @param {Element | null | undefined} modalEl
 */
export function releaseModalFocusTrap(modalEl) {
  if (!globalThis.document || !modalEl) return;
  const idx = _modalFocusStack.findIndex((item) => item.modalEl === modalEl);
  if (idx === -1) return;
  const [entry] = _modalFocusStack.splice(idx, 1);
  document.removeEventListener?.('keydown', entry.keydownHandler, true);
  if (entry.prevFocus) safeFocus(entry.prevFocus);
}
