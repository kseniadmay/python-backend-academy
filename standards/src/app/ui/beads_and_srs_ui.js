import { escapeHtmlStr } from '../core/html.js';
import { cardsHubState, state } from '../core/store.js';
import { findOwnerNoteForDeckId } from '../domain/note_srs.js';
import { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED } from '../domain/tracks.js';

// Helper: Build Segmented Stories-style Flashcard Progress Bar

// Адаптивный гибридный трекер прогресса карточек: Режим A (до 12 карточек — бусины) и Режим B (> 12 карточек — непрерывная шкала)

// Адаптивный гибридный трекер прогресса карточек: Режим A (до 12 карточек — бусины) и Режим B (> 12 карточек — непрерывная шкала)

export function buildFcProgressHeaderHTML(total, currentIdx, getRatingOrItems, clickAttr) {
  const count = Math.max(1, Number(total) || 1);

  const curIdx = Math.max(0, Math.min(count - 1, Number(currentIdx) || 0));

  const attrName = clickAttr || 'data-hub-goto-card';

  // Интерактивное ожерелье из круглых бусин по числу карточек в колоде

  const jewels = [];

  for (let i = 0; i < count; i++) {
    let _r = 0;

    let previewText = '';

    if (getRatingOrItems instanceof Function) {
      const res = getRatingOrItems(i);

      if (typeof res === 'object' && res !== null) {
        _r = Number(res.rating) || 0;

        previewText = res.preview || '';
      } else {
        _r = Number(res) || 0;
      }
    } else if (Array.isArray(getRatingOrItems)) {
      const item = getRatingOrItems[i];

      if (item) {
        const ck = item.deckId && typeof item.cardIdx === 'number' ? item.deckId + ':' + item.cardIdx : null;

        if (ck && state.cardRatings) _r = Number(state.cardRatings[ck]) || 0;

        const dObj = item.deckId ? ALL_DECKS_COMBINED[item.deckId] : null;

        const cObj = dObj && dObj.cards ? dObj.cards[item.cardIdx] : null;

        if (cObj && cObj.q) {
          previewText =
            ' · ' +
            String(cObj.q)
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 45);
        }
      }
    }

    let cls = 'dot-jewel';

    const itemObj = Array.isArray(getRatingOrItems) ? getRatingOrItems[i] : null;
    const isCardDone =
      Boolean(itemObj && (itemObj.reviewed || itemObj.answered)) ||
      Boolean(cardsHubState && cardsHubState.reviewedCardIndices && cardsHubState.reviewedCardIndices[i]);

    if (isCardDone) {
      // Пройденные карточки текущей сессии — все светятся изумрудно-зеленым независимо от ответа
      cls += ' done bead-done rating-easy';
    } else {
      // Ожидающие будущие карточки: приглушённо-обсидиановые rgba(255,255,255,0.16)
      cls += ' future bead-future';
    }
    if (i === curIdx) {
      // Активная бусина: квантовый маяк поверх статуса
      cls += ' active bead-active-leading';
    }

    const titleAttr = `Карточка ${i + 1}${previewText ? escapeHtmlStr(previewText) : ''}`;

    const gotoAttr = attrName === 'data-hub-goto-due' ? `data-hub-goto-due="${i}"` : `data-hub-goto-card="${i}"`;

    jewels.push(`<span class="${cls}" ${gotoAttr} role="button" tabindex="0" title="${titleAttr}"></span>`);
  }

  // Справа от ряда бусин ровно на расстоянии 12px - числовой счётчик

  const stepCounter = `<span class="fc-beads-counter">${curIdx + 1} / ${count}</span>`;

  return `

    <div class="fc-progress-header" aria-label="Прогресс сессии карточек">

      <div class="dots-necklace">

        ${jewels.join('')}

      </div>

      ${stepCounter}

    </div>

  `;
}

export function buildSrsDailyProgressBarHTML() {
  return '';
}

export function buildDockQuantaBeadsHTML(opts) {
  const cfg = opts || {};
  const total = Math.max(0, Number(cfg.total) || 0);
  if (total <= 0) return '';
  const cur = Math.max(0, Math.min(Number(cfg.currentIdx) || 0, total - 1));
  let startIdx = 0;
  let endIdx = total;
  if (cfg.slidingWindow && total > 8) {
    startIdx = Math.max(0, Math.min(cur - 3, total - 7));
    endIdx = startIdx + 7;
  }
  const dots = [];
  for (let i = startIdx; i < endIdx; i++) {
    let cls = 'dock-quantum-bead';
    const done = cfg.isDoneAt ? Boolean(cfg.isDoneAt(i)) : i < cur;
    if (i === cur) cls += ' active';
    else if (done) cls += ' done';
    else cls += ' future';
    if (cfg.slidingWindow && total > 8 && ((i === startIdx && startIdx > 0) || (i === endIdx - 1 && endIdx < total))) {
      cls += ' dock-quantum-bead--edge';
    }
    const title = cfg.getTitle ? String(cfg.getTitle(i, total) || '') : `${i + 1} / ${total}`;
    const safeTitle = escapeHtmlStr(title);
    if (cfg.jumpAttr) {
      dots.push(
        `<span class="${cls}" ${cfg.jumpAttr}="${i}" role="button" tabindex="0" title="${safeTitle}" aria-label="${safeTitle}"></span>`
      );
    } else {
      dots.push(`<span class="${cls}" title="${safeTitle}" aria-hidden="true"></span>`);
    }
  }
  return dots.join('');
}

export function buildDockQuantaRowHTML(opts) {
  const cfg = opts || {};
  const beadsHTML = cfg.beadsHTML || '';
  if (!beadsHTML) return '';
  const isCards = cfg.variant === 'cards';
  const spacerCls = isCards ? 'dock-quanta-spacer dock-quanta-spacer--cards' : 'dock-quanta-spacer';
  const rowCls = isCards ? 'dock-quanta-beads-row dock-quanta-beads-row--cards' : 'dock-quanta-beads-row';
  const idAttr = cfg.id ? ` id="${escapeHtmlStr(cfg.id)}"` : '';
  const roleAttrs = cfg.ariaLabel ? ` role="status" aria-label="${escapeHtmlStr(cfg.ariaLabel)}"` : '';
  return `<div class="${spacerCls}"><div class="${rowCls}"${idAttr}${roleAttrs}>${beadsHTML}</div></div>`;
}

export function buildNoteParagraphBeadsHTML(opts) {
  const cfg = opts || {};
  const list = Array.isArray(cfg.items) ? cfg.items : [];
  if (list.length <= 1) return '';
  const curIdx = Math.max(0, Math.min(Number(cfg.currentIdx) || 0, list.length - 1));
  return buildDockQuantaBeadsHTML({
    total: list.length,
    currentIdx: curIdx,
    slidingWindow: true,
    jumpAttr: cfg.jumpAttr || '',
    isDoneAt: cfg.isDoneAt,
    getTitle: (i) => {
      const stObj = list[i] || {};
      const rawTitle = stObj.title || `Параграф ${i + 1}`;
      return String(rawTitle)
        .replace(/^К-\d+\s*[:·•-]\s*/i, '')
        .replace(/`/g, '')
        .trim();
    },
  });
}

export function buildNoteParagraphBeadsRowHTML(opts) {
  const cfg = opts || {};
  const list = Array.isArray(cfg.items) ? cfg.items : [];
  if (list.length <= 1) return '';
  const curIdx = Math.max(0, Math.min(Number(cfg.currentIdx) || 0, list.length - 1));
  return buildDockQuantaRowHTML({
    id: cfg.id,
    ariaLabel: `Параграф ${curIdx + 1} из ${list.length}`,
    beadsHTML: buildNoteParagraphBeadsHTML(cfg),
  });
}

export function buildPySkillTheoryBeadsHTML(steps, activeK, curStepPos, isRead) {
  return buildNoteParagraphBeadsHTML({
    items: steps,
    currentIdx: curStepPos,
    jumpAttr: 'data-py-jump-step',
    isDoneAt: (i) => Boolean(isRead || (state.completedNoteSteps && state.completedNoteSteps[`${activeK}:${i}`])),
  });
}

export function buildPySkillCardBeadsHTML(qPos, qLen) {
  return buildDockQuantaBeadsHTML({
    total: qLen,
    currentIdx: qPos,
    slidingWindow: false,
    getTitle: (i, total) => `Карточка ${i + 1} из ${total}`,
  });
}

export function buildSrsNoteChunkBeadsHTML(curChunkIdx, totalChunks) {
  return buildDockQuantaBeadsHTML({
    total: totalChunks,
    currentIdx: curChunkIdx,
    slidingWindow: true,
    getTitle: (i, total) => `Часть ${i + 1} из ${total}`,
  });
}

export function buildSrsRatingDockHTML(
  srsInfo,
  isFlipped,
  rateAttr = 'data-hub-rate',
  flipAttr = 'data-action="flip-card" data-hub-flip',
  topSlotHTML = ''
) {
  const info = srsInfo || { again: { days: 1 }, hard: { days: 2 }, good: { days: 3 }, easy: { days: 7 } };

  const _hardDays = info.hard && info.hard.days ? info.hard.days : 2;

  const _goodDays = info.good && info.good.days ? info.good.days : 3;

  const _easyDays = info.easy && info.easy.days ? info.easy.days : 7;

  const rateAttrName = rateAttr || 'data-hub-rate';
  const flipAttrPart = flipAttr || 'data-action="flip-card" data-hub-flip';

  return `

    <footer class="srs-action-dock u-mt-14">

      ${topSlotHTML || ''}

      <!-- Фаза 1: Доминирующая изумрудная кнопка переворота (Показать ответ) во всю ширину 700px -->

      <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="btn-show-answer" ${flipAttrPart} >

        <span>Показать ответ</span>

      </button>

      <!-- Фаза 2: Каноническая 4-кнопочная сетка оценок SRS (Премиальные градиенты, чистые кристаллы наград без хоткеев) -->

      <div class="srs-rating-grid card-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="srs-rating-panel" >

        <!-- Кнопка 1: Не знаю (Повтор сегодня, кармин) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" ${rateAttrName}="1">

          <span class="srs-btn-title">Не знаю</span>

        </button>

        <!-- Кнопка 2: Частично (янтарь) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--hard fc-rate-btn--hard" ${rateAttrName}="2">

          <span class="srs-btn-title">Частично</span>

        </button>

        <!-- Кнопка 3: Помню (изумруд) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" ${rateAttrName}="3">

          <span class="srs-btn-title">Почти</span>

        </button>

        <!-- Кнопка 4: Легко (циан) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--easy fc-rate-btn--easy" ${rateAttrName}="4">

          <span class="srs-btn-title">Всё</span>

        </button>

      </div>

    </footer>

  `;
}

export function buildSrsFlowTabsHTML(activeTab, dueCardsCount, dueNotesCount) {
  const isCards = activeTab !== 'notes';

  const cCount = Number(dueCardsCount) || 0;

  const nCount = Number(dueNotesCount) || 0;

  return `

    <div class="srs-flow-selector" role="tablist" aria-label="Потоки повторения" style="display:inline-flex;align-items:center;gap:4px;height:30px;background:transparent;border:none;padding:0;margin:0;box-sizing:border-box;">

      <button type="button" class="srs-flow-tab-btn c-srs-tab ${isCards ? 'srs-flow-tab-active is-active' : ''}" data-srs-switch-tab="cards" role="tab" aria-selected="${isCards ? 'true' : 'false'}" >
        <span>Карточки</span>
        <span class="c-srs-tab-cnt c-srs-tab-cnt--cards ${isCards ? 'is-active' : ''}">${cCount}</span>
      </button>
      <button type="button" class="srs-flow-tab-btn c-srs-tab c-srs-tab--notes ${!isCards ? 'srs-flow-tab-active is-active' : ''}" data-srs-switch-tab="notes" role="tab" aria-selected="${!isCards ? 'true' : 'false'}" >
        <span>Конспекты</span>
        <span class="c-srs-tab-cnt c-srs-tab-cnt--notes ${!isCards ? 'is-active' : ''}">${nCount}</span>

      </button>

    </div>`;
}

export function buildFlashcardNoteFooterHTML(cardKey) {
  const kId = findOwnerNoteForDeckId(cardKey);
  if (!kId) return '';
  const noteObj = ALL_NOTES_COMBINED[kId] ? ALL_NOTES_COMBINED[kId] : null;
  const rawTitle = noteObj && noteObj.title ? noteObj.title : '';
  const cleanNoteTitle = rawTitle.replace(/^К-\d+\s*[:·•-]\s*/i, '').trim() || 'Конспект теории';

  return `
              <div class="fc-card-footer c-fc-footer">
                <button type="button" class="srs-card-note-link-btn" data-srs-force-note="${kId}" data-srs-force-card="${escapeHtmlStr(cardKey || '')}" title="Открыть параграф конспекта «${escapeHtmlStr(cleanNoteTitle)}»" style="display:inline-flex;align-items:center;gap:7px;max-width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);padding:5px 12px;border-radius:999px;color:var(--ink-muted);font-size:0.75rem;font-weight:600;text-decoration:none;cursor:pointer;transition:all .18s ease;box-sizing:border-box;overflow:hidden;">
                  <span style="font-size:0.84rem;flex-shrink:0;line-height:1;display:inline-flex;align-items:center;transform:translateY(-0.5px);">📖</span>
                  <span style="color:var(--ink-soft);opacity:0.75;flex-shrink:0;">Конспект:</span>
                  <span class="srs-card-note-link-title c-fc-note-title">${escapeHtmlStr(cleanNoteTitle)}</span>
                  <span class="c-fc-note-arrow">➔</span>
                </button>
              </div>`;
}

export function buildFlashcardTopFrontHTML(
  cardKey,
  idx,
  total,
  rescueAttrName,
  isRescueOpen,
  showCounter = true,
  showTheoryAnchor = true
) {
  const statusHTML = '';
  const safeKey = escapeHtmlStr(cardKey || '');
  const safeIdx = Math.max(0, Number(idx) || 0) + 1;
  const safeTotal = Math.max(1, Number(total) || 1);
  const linkedKid = showTheoryAnchor ? findOwnerNoteForDeckId(cardKey) : null;
  const linkedNote = linkedKid && ALL_NOTES_COMBINED !== undefined ? ALL_NOTES_COMBINED[linkedKid] : null;
  const rawNoteTitle = linkedNote && linkedNote.title ? linkedNote.title : '';
  const cleanNoteTitle = rawNoteTitle.replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
  const theoryBtnHTML = linkedKid
    ? `
                  <button type="button" class="srs-card-theory-anchor" data-srs-force-note="${linkedKid}" data-srs-force-card="${safeKey}" title="Конспект: ${escapeHtmlStr(cleanNoteTitle)}" aria-label="Открыть конспект «${escapeHtmlStr(cleanNoteTitle)}»">
                    <span class="theory-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg></span>
                    <span class="theory-text hide-on-mobile">Теория</span>
                  </button>`
    : '';
  return `
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-vopros-chip">Вопрос</span>
                  ${statusHTML}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <div class="fc-actions-dock">
                    ${theoryBtnHTML}
                    ${linkedKid ? `<div class="fc-action-divider hide-on-mobile"></div>` : ''}
                    <button type="button" class="fc-top-rescue-btn ${isRescueOpen ? 'is-active' : ''}" ${rescueAttrName}="${safeKey}" title="💡 Зацепка (H)" aria-pressed="${isRescueOpen ? 'true' : 'false'}">
                      <span class="rescue-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">Зацепка</span>
                    </button>
                  </div>
                  ${showCounter ? `<span class="fc-card-counter-badge">${safeIdx} / ${safeTotal}</span>` : ''}
                </div>
              </div>`;
}

export function buildUnifiedMicroStepperHTML(currentIdx, totalCount, itemPrefix, stepClickAttr, rightChipText) {
  const total = Math.max(1, Number(totalCount) || 1);

  const cur = Math.min(Math.max(0, Number(currentIdx) || 0), total - 1);

  const prefix = itemPrefix || 'Шаг';

  // Инвариант 1.8: Скользящее 7-точечное окно фокуса при total > 8 (гарантирует ширину <= 68px без переноса строк)

  let startIdx = 0;

  let endIdx = total;

  if (total > 8) {
    startIdx = Math.max(0, Math.min(cur - 3, total - 7));

    endIdx = startIdx + 7;
  }

  const dots = [];

  for (let i = startIdx; i < endIdx; i++) {
    let cls = 'sub-step-dot step-micro-dot';

    if (i < cur) cls += ' done';
    else if (i === cur) cls += ' active';

    if (total > 8 && ((i === startIdx && startIdx > 0) || (i === endIdx - 1 && endIdx < total))) {
      cls += ' sub-step-dot--edge';
    }

    const attrPart = stepClickAttr ? `${stepClickAttr}="${i}"` : '';

    dots.push(
      `<button type="button" class="${cls}" ${attrPart} title="${escapeHtmlStr(prefix + ' ' + (i + 1) + ' из ' + total)}" aria-label="${escapeHtmlStr(prefix + ' ' + (i + 1) + ' из ' + total)}"></button>`
    );
  }

  return `

    <div class="step-footer-stepper unified-micro-stepper" role="group" aria-label="${escapeHtmlStr(prefix + ' ' + (cur + 1) + ' из ' + total)}">

      <div class="sub-step-dots-wrap step-footer-dots" role="tablist">

        ${dots.join('')}

      </div>

      <span class="unified-stepper-label">${escapeHtmlStr(prefix)} ${cur + 1} из ${total}</span>

      ${rightChipText ? `<span class="unified-stepper-chip">${rightChipText}</span>` : `<span class="unified-stepper-chip"></span>`}

    </div>`;
}

export function buildMockBeadsBarHTML(items, curIdx, maxWindow = 15, necklaceId = '') {
  const list = Array.isArray(items) ? items : [];
  let startIdx = 0;
  let endIdx = list.length;
  const isWindowed = maxWindow > 0 && list.length > maxWindow;
  if (isWindowed) {
    const half = Math.floor(maxWindow / 2);
    startIdx = Math.max(0, Math.min(list.length - maxWindow, curIdx - half));
    endIdx = Math.min(list.length, startIdx + maxWindow);
  }
  const beadsHTML = [];
  for (let idx = startIdx; idx < endIdx; idx++) {
    const it = list[idx];
    const isAct = typeof it.isActive === 'boolean' ? it.isActive : idx === curIdx;
    let cls = 'dot-jewel' + (it.extraCls ? ' ' + it.extraCls : '');
    if (it.isDone) cls += ' done bead-done rating-easy';
    else cls += ' future bead-future';
    if (isAct) cls += ' active bead-active-leading';
    if (isWindowed && !isAct && ((idx === startIdx && startIdx > 0) || (idx === endIdx - 1 && endIdx < list.length))) {
      cls += ' dot-jewel--edge';
    }
    beadsHTML.push(
      `<span class="${cls}" ${it.attrs || ''} role="button" tabindex="0" title="${escapeHtmlStr(it.title || 'Шаг ' + (idx + 1))}"></span>`
    );
  }
  const idAttr = necklaceId ? ` id="${escapeHtmlStr(necklaceId)}"` : '';
  return `
    <div class="srs-deck-beads-bar srs-beads-pure-floating" style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0 auto 14px;padding:0;background:transparent;border:none;box-shadow:none;width:100%;">
      <div${idAttr} class="srs-beads-necklace fc-beads-necklace u-stage-dots">
        ${beadsHTML.join('')}
      </div>
    </div>
  `;
}

export {
  buildSrsDeckContextBarHTML,
  buildSrsHeaderBarHTML,
  buildThermoProgressTrackHTML,
  formatDeckTopicTitle,
  getSrsDueSprintWindow,
  getThermodynamicProgressStyle,
} from './srs_header_ui.js';
