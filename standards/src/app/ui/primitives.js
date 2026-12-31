// @ts-check
/**
 * Каноническая библиотека чистых UI-примитивов Python Backend Academy.
 * Все компоненты возвращают TrustedHtml (автоэкранирование пользовательских строк).
 */

import { html, joinHtml, trustedHtml } from '../core/html.js';

/**
 * Сериализует объект HTML-атрибутов в безопасную строку атрибутов.
 * @param {Record<string, string | number | boolean | null | undefined>} [attrs]
 * @returns {import('../core/html.js').TrustedHtml}
 */
function renderAttrs(attrs) {
  if (!attrs) return trustedHtml('');
  /** @type {import('../core/html.js').TrustedHtml[]} */
  const parts = [];
  for (const [key, val] of Object.entries(attrs)) {
    if (val === undefined || val === null || val === false) continue;
    if (!/^[a-zA-Z0-9_:-]+$/.test(key)) continue;
    if (val === true) {
      parts.push(html` ${trustedHtml(key)}`);
    } else {
      parts.push(html` ${trustedHtml(key)}="${String(val)}"`);
    }
  }
  return joinHtml(parts);
}

/**
 * 1. Кнопка интерфейса.
 * @param {{
 *   label: string | import('../core/html.js').TrustedHtml,
 *   icon?: string | import('../core/html.js').TrustedHtml,
 *   variant?: 'primary' | 'ghost' | 'emerald' | 'danger' | 'glass',
 *   size?: 'sm' | 'md' | 'lg',
 *   className?: string,
 *   id?: string,
 *   disabled?: boolean,
 *   type?: 'button' | 'submit',
 *   attrs?: Record<string, string | number | boolean | null | undefined>
 * }} opts
 */
export function uiButton(opts) {
  const variantClass = opts.variant ? `btn-${opts.variant}` : 'btn-ghost';
  const sizeClass = opts.size && opts.size !== 'md' ? `btn-${opts.size}` : '';
  const cls = ['btn', variantClass, sizeClass, opts.className || ''].filter(Boolean).join(' ');
  const extraAttrs = {
    type: opts.type || 'button',
    id: opts.id,
    disabled: opts.disabled ? true : undefined,
    ...(opts.attrs || {}),
  };
  return html`<button class="${cls}"${renderAttrs(extraAttrs)}>${opts.icon ? trustedHtml(opts.icon) : ''}${opts.label}</button>`;
}

/**
 * 2. Бейдж / пилюля статуса.
 * @param {{
 *   label: string | import('../core/html.js').TrustedHtml,
 *   tone?: 'neutral' | 'emerald' | 'amber' | 'violet' | 'danger',
 *   className?: string,
 *   attrs?: Record<string, string | number | boolean | null | undefined>
 * }} opts
 */
export function uiBadge(opts) {
  const toneCls = opts.tone ? `ui-badge--${opts.tone}` : '';
  const cls = ['topic-badge', toneCls, opts.className || ''].filter(Boolean).join(' ');
  return html`<span class="${cls}"${renderAttrs(opts.attrs)}>${opts.label}</span>`;
}

/**
 * 3. Карточка-контейнер.
 * @param {{
 *   body: string | import('../core/html.js').TrustedHtml,
 *   header?: string | import('../core/html.js').TrustedHtml,
 *   footer?: string | import('../core/html.js').TrustedHtml,
 *   className?: string,
 *   attrs?: Record<string, string | number | boolean | null | undefined>
 * }} opts
 */
export function uiCard(opts) {
  const cls = ['microstep-card', opts.className || ''].filter(Boolean).join(' ');
  return html`<div class="${cls}"${renderAttrs(opts.attrs)}>${opts.header ? html`<div class="ui-card__head">${opts.header}</div>` : ''}<div class="ui-card__body">${opts.body}</div>${opts.footer ? html`<div class="ui-card__foot">${opts.footer}</div>` : ''}</div>`;
}

/**
 * 4. Выдвижная шторка (Bottom/Side Silk Sheet).
 * @param {{
 *   id?: string,
 *   title: string,
 *   body: string | import('../core/html.js').TrustedHtml,
 *   footer?: string | import('../core/html.js').TrustedHtml,
 *   closeAttr?: string,
 *   className?: string
 * }} opts
 */
export function uiSheet(opts) {
  const cls = ['silk-sheet', opts.className || ''].filter(Boolean).join(' ');
  const closeAttrs = opts.closeAttr ? { [opts.closeAttr]: '1' } : {};
  return html`<div class="${cls}"${renderAttrs({ id: opts.id })}><div class="silk-sheet__head"><h3 class="silk-sheet__title">${opts.title}</h3>${opts.closeAttr ? html`<button type="button" class="btn btn-ghost btn-sm" aria-label="Закрыть"${renderAttrs(closeAttrs)}>✕</button>` : ''}</div><div class="silk-sheet__body">${opts.body}</div>${opts.footer ? html`<div class="silk-sheet__foot">${opts.footer}</div>` : ''}</div>`;
}

/**
 * 5. Модальное окно.
 * @param {{
 *   id: string,
 *   title: string,
 *   body: string | import('../core/html.js').TrustedHtml,
 *   footer?: string | import('../core/html.js').TrustedHtml,
 *   closeAttr?: string,
 *   className?: string
 * }} opts
 */
export function uiModal(opts) {
  const cls = ['modal-card', opts.className || ''].filter(Boolean).join(' ');
  const closeAttrs = opts.closeAttr ? { [opts.closeAttr]: '1' } : {};
  return html`<div class="modal-backdrop" id="${opts.id}" role="dialog" aria-modal="true"><div class="${cls}"><div class="modal-head"><h3>${opts.title}</h3>${opts.closeAttr ? html`<button type="button" class="btn btn-ghost btn-sm" aria-label="Закрыть"${renderAttrs(closeAttrs)}>✕</button>` : ''}</div><div class="modal-body">${opts.body}</div>${opts.footer ? html`<div class="modal-foot">${opts.footer}</div>` : ''}</div></div>`;
}

/**
 * 6. Пустое состояние (Дзен-заглушка).
 * @param {{
 *   icon?: string,
 *   title: string,
 *   subtitle?: string,
 *   action?: import('../core/html.js').TrustedHtml | string,
 *   className?: string
 * }} opts
 */
export function uiEmptyState(opts) {
  const cls = ['empty-state-zen', opts.className || ''].filter(Boolean).join(' ');
  return html`<div class="${cls}">${opts.icon ? html`<div class="empty-state-zen__icon" aria-hidden="true">${opts.icon}</div>` : ''}<h3 class="empty-state-zen__title">${opts.title}</h3>${opts.subtitle ? html`<p class="meta empty-state-zen__sub">${opts.subtitle}</p>` : ''}${opts.action ? html`<div class="empty-state-zen__action">${opts.action}</div>` : ''}</div>`;
}

/**
 * 7. Капсула дидактического кода (с шапкой копирования и консолью вывода).
 * @param {{
 *   lang?: string,
 *   codeHtml: import('../core/html.js').TrustedHtml,
 *   consoleHtml?: import('../core/html.js').TrustedHtml,
 *   copyable?: boolean,
 *   className?: string
 * }} opts
 */
export function uiCodeCapsule(opts) {
  const lang = opts.lang || 'python';
  const cls = ['snippet-wrap', opts.className || ''].filter(Boolean).join(' ');
  const copyBtn =
    opts.copyable === false
      ? ''
      : html`<button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать код">Копировать</button>`;
  return html`<div class="${cls}"><div class="code-run-bar"><span class="code-lang-tag">${lang}</span>${copyBtn}</div><pre><code>${opts.codeHtml}</code></pre>${opts.consoleHtml || ''}</div>`;
}

/**
 * 8. Ожерелье бусин (Zero-Jitter канонический контейнер 28px).
 * @param {{
 *   items: Array<{ status: 'done' | 'active' | 'future', title?: string, milestone?: boolean, attrs?: Record<string, string | number | boolean> }>,
 *   id?: string,
 *   className?: string
 * }} opts
 */
export function uiBeadsTrail(opts) {
  const cls = ['dock-quanta-beads-row', opts.className || ''].filter(Boolean).join(' ');
  const beads = opts.items.map((item) => {
    const bCls = [
      'dot-jewel',
      item.status === 'done' ? 'done' : '',
      item.status === 'active' ? 'active' : '',
      item.milestone ? 'milestone' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return html`<span class="${bCls}"${renderAttrs({ title: item.title, ...(item.attrs || {}) })}></span>`;
  });
  return html`<div class="${cls}"${renderAttrs({ id: opts.id })}>${beads}</div>`;
}

/**
 * 9a. Полоса заполнения прогресс-бара (единая точка динамической ширины).
 * @param {string} className
 * @param {number} percent
 */
export function uiProgressFill(className, percent) {
  const pct = Math.max(0, Math.min(100, Number(percent) || 0));
  return html`<div class="${className}" style="width:${pct}%"></div>`;
}

/** @param {number} pct */
export function renderDashProgressBarHTML(pct) {
  return html`<div class="dash-progress">${uiProgressFill(`dash-progress__fill${pct <= 0 ? ' is-zero' : ''}`, pct)}</div>`;
}

/**
 * 9. Прогресс-бар (динамическая ширина передаётся через % для визуальной точности).
 * @param {{
 *   percent: number,
 *   className?: string,
 *   trackClass?: string,
 *   fillClass?: string
 * }} opts
 */
export function uiProgressBar(opts) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(opts.percent) || 0)));
  const trackCls = opts.trackClass || 'progress-track';
  const fillCls = opts.fillClass || 'progress-fill';
  const wrapCls = opts.className || '';
  return html`<div class="${trackCls} ${wrapCls}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">${uiProgressFill(fillCls, pct)}</div>`;
}

/**
 * 10. Заголовок секции с опциональным бейджем и правой группой.
 * @param {{
 *   title: string,
 *   subtitle?: string,
 *   badge?: import('../core/html.js').TrustedHtml,
 *   right?: import('../core/html.js').TrustedHtml,
 *   className?: string
 * }} opts
 */
export function uiSectionHeader(opts) {
  const cls = ['ui-section-header', opts.className || ''].filter(Boolean).join(' ');
  return html`<div class="${cls}"><div><h2>${opts.title}</h2>${opts.subtitle ? html`<p class="meta">${opts.subtitle}</p>` : ''}</div><div class="ui-section-header__right">${opts.badge || ''}${opts.right || ''}</div></div>`;
}
