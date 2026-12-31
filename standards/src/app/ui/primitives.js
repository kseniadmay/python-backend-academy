// @ts-check
/**
 * Переиспользуемые UI-примитивы Python Backend Academy (единый источник истины).
 * Все компоненты возвращают TrustedHtml.
 */

import { html, trustedHtml } from '../core/html.js';

/**
 * Полоса заполнения прогресс-бара (единая точка динамической ширины).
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
 * Единая модалка выбора целевого эшелона для `#/path` и Pro-маршрута.
 * @param {string | import('../core/html.js').TrustedHtml} echelonCardsHtml
 */
export function buildPathEchelonModalHTML(echelonCardsHtml) {
  const safeCards = typeof echelonCardsHtml === 'string' ? trustedHtml(echelonCardsHtml) : echelonCardsHtml;
  return html`
    <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div>
    <div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
      <div class="path-echelon-modal-handle"></div>
      <div class="path-echelon-modal-head">
        <div>
          <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
          <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
        </div>
        <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
      </div>
      <div class="path-echelon-cards-list">${safeCards}</div>
    </div>`;
}
