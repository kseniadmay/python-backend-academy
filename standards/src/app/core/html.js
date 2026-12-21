// @ts-check
/**
 * Безопасный шаблонизатор HTML с автоэкранированием по умолчанию (XSS-by-default).
 * Все обычные интерполяции внутри html`...` экранируются автоматически;
 * заведомо проверенная HTML-разметка передаётся явно через trustedHtml(...).
 */

/**
 * Экранирует HTML-спецсимволы в строке.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtmlStr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Маркер проверенной HTML-строки (не экранируется повторно внутри html`...`).
 */
export class TrustedHtml {
  /** @param {string} raw */
  constructor(raw) {
    /** @type {string} */
    this.raw = String(raw ?? '');
  }

  toString() {
    return this.raw;
  }
}

/**
 * Явно помечает доверенный фрагмент HTML (конспекты, SVG-иконки, готовые компоненты).
 * @param {unknown} raw
 * @returns {TrustedHtml}
 */
export function trustedHtml(raw) {
  if (raw instanceof TrustedHtml) return raw;
  return new TrustedHtml(String(raw ?? ''));
}

/**
 * Сериализует одиночное или списочное значение интерполяции с автоэкранированием.
 * @param {unknown} val
 * @returns {string}
 */
function serializePart(val) {
  if (val === null || val === undefined || val === false) return '';
  if (val instanceof TrustedHtml) return val.raw;
  if (Array.isArray(val)) return val.map(serializePart).join('');
  return escapeHtmlStr(val);
}

/**
 * Теговый шаблон с автоэкранированием всех строковых подстановок.
 * @param {TemplateStringsArray} strings
 * @param {...unknown} values
 * @returns {TrustedHtml}
 */
export function html(strings, ...values) {
  let out = '';
  for (let i = 0; i < strings.length; i++) {
    out += strings[i];
    if (i < values.length) {
      out += serializePart(values[i]);
    }
  }
  return new TrustedHtml(out);
}

/**
 * Соединяет массив фрагментов HTML (экранируя немаркированные строки).
 * @param {unknown[]} items
 * @param {string} [separator]
 * @returns {TrustedHtml}
 */
export function joinHtml(items, separator = '') {
  return new TrustedHtml(items.map(serializePart).join(separator));
}

/**
 * Единая безопасная точка рендера в DOM-контейнер вместо сырого присваивания разметки.
 * Принимает TrustedHtml (рендерится как разметка) либо обычную строку (экранируется).
 * Для плавной миграции существующих шаблонов используйте trustedHtml(...) или html`...`.
 * @param {Element | null | undefined} el
 * @param {TrustedHtml | string} content
 */
export function renderHtml(el, content) {
  if (!el) return;
  if (content instanceof TrustedHtml) {
    el.innerHTML = content.raw;
    return;
  }
  el.innerHTML = escapeHtmlStr(content);
}

/**
 * Безопасная обёртка для рендера доверенной разметки генераторов в DOM-элемент.
 * @param {Element | null | undefined} el
 * @param {string | TrustedHtml} markup
 */
export function renderTrustedHtml(el, markup) {
  renderHtml(el, trustedHtml(markup));
}
