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

  get length() {
    return this.raw.length;
  }

  toString() {
    return this.raw;
  }

  valueOf() {
    return this.raw;
  }

  /** @param {string} search @param {number} [pos] */
  includes(search, pos) {
    return this.raw.includes(search, pos);
  }

  /** @param {string} search @param {number} [pos] */
  indexOf(search, pos) {
    return this.raw.indexOf(search, pos);
  }

  /** @param {string} search @param {number} [pos] */
  startsWith(search, pos) {
    return this.raw.startsWith(search, pos);
  }

  /** @param {string} search @param {number} [pos] */
  endsWith(search, pos) {
    return this.raw.endsWith(search, pos);
  }

  /** @param {string | RegExp} rx */
  match(rx) {
    return this.raw.match(rx);
  }

  /** @param {string | RegExp} search @param {string | ((substring: string, ...args: unknown[]) => string)} repl */
  replace(search, repl) {
    if (typeof repl === 'string') return this.raw.replace(search, repl);
    return this.raw.replace(search, repl);
  }

  /** @param {number} [start] @param {number} [end] */
  slice(start, end) {
    return this.raw.slice(start, end);
  }

  trim() {
    return this.raw.trim();
  }
}

/**
 * Явно помечает доверенный фрагмент HTML (внутренний конструктор для 3 доверенных источников).
 * @param {unknown} raw
 * @returns {TrustedHtml}
 */
export function trustedHtml(raw) {
  if (raw instanceof TrustedHtml) return raw;
  return new TrustedHtml(String(raw ?? ''));
}

/**
 * Точка 1 доверенного HTML: тело конспекта / микро-квант теории.
 * @param {unknown} raw
 * @returns {TrustedHtml}
 */
export function trustedNoteHtml(raw) {
  return trustedHtml(raw);
}

/**
 * Точка 2 доверенного HTML: отформатированный блок кода / rich-текст карточки.
 * @param {unknown} raw
 * @returns {TrustedHtml}
 */
export function trustedCodeHtml(raw) {
  return trustedHtml(raw);
}

/**
 * Точка 3 доверенного HTML: SVG-иконка из канонического реестра ICONS.
 * @param {unknown} raw
 * @returns {TrustedHtml}
 */
export function trustedIconHtml(raw) {
  return trustedHtml(raw);
}

const _URL_ATTRS = new Set(['href', 'src', 'action', 'formaction', 'xlink:href', 'poster']);
const _SAFE_URL_RE = /^(?:https?:|mailto:|tel:|#|\/(?!\/)|\.{1,2}\/)/i;
const _FORBIDDEN_ATTRS = new Set(['style', 'srcdoc', 'formaction']);

/**
 * Проверяет безопасность имени и значения HTML-атрибута.
 * @param {string} name
 * @param {string | undefined} rawValue
 * @returns {boolean}
 */
function isSafeHtmlAttr(name, rawValue) {
  const lower = name.toLowerCase();
  if (lower.startsWith('on') || _FORBIDDEN_ATTRS.has(lower)) return false;
  if (rawValue !== undefined && _URL_ATTRS.has(lower)) {
    const trimmed = String(rawValue).trim();
    if (trimmed && !_SAFE_URL_RE.test(trimmed)) return false;
  }
  return true;
}

/**
 * Безопасная сериализация валидного HTML-атрибута (имя по белому списку, значение экранируется).
 * @param {string} name
 * @param {string | number | boolean | null | undefined} value
 * @returns {TrustedHtml}
 */
export function safeAttr(name, value) {
  if (!name || !/^[a-zA-Z0-9_:-]+$/.test(name)) return trustedHtml('');
  if (value === undefined || value === null || value === false) return trustedHtml('');
  if (!isSafeHtmlAttr(name, value === true ? undefined : String(value))) return trustedHtml('');
  if (value === true) return trustedHtml(` ${name}`);
  return trustedHtml(` ${name}="${escapeHtmlStr(value)}"`);
}

/**
 * Безопасная сериализация строки атрибутов вида `data-a="1" data-b` (белый список имён).
 * @param {string | null | undefined} attrStr
 * @returns {TrustedHtml}
 */
export function safeAttrList(attrStr) {
  const s = String(attrStr || '').trim();
  if (!s) return trustedHtml('');
  const parts = [];
  const rx = /([a-zA-Z0-9_:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (let m = rx.exec(s); m !== null; m = rx.exec(s)) {
    const name = m[1];
    const val = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
    if (!isSafeHtmlAttr(name, val)) continue;
    parts.push(val === undefined ? ` ${name}` : ` ${name}="${escapeHtmlStr(val)}"`);
  }
  return trustedHtml(parts.join(''));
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
