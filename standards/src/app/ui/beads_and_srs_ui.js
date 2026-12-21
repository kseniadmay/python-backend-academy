import { escapeHtmlStr } from '../core/html.js';
import { cardsHubState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { findOwnerNoteForDeckId } from '../domain/note_srs.js';
import { getSrsDailyProgressData, getThermodynamicCooldownData } from '../domain/srs.js';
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
    let r = 0;

    let previewText = '';

    if (getRatingOrItems instanceof Function) {
      const res = getRatingOrItems(i);

      if (typeof res === 'object' && res !== null) {
        r = Number(res.rating) || 0;

        previewText = res.preview || '';
      } else {
        r = Number(res) || 0;
      }
    } else if (Array.isArray(getRatingOrItems)) {
      const item = getRatingOrItems[i];

      if (item) {
        const ck = item.deckId && typeof item.cardIdx === 'number' ? item.deckId + ':' + item.cardIdx : null;

        if (ck && state.cardRatings) r = Number(state.cardRatings[ck]) || 0;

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

  const hardDays = info.hard && info.hard.days ? info.hard.days : 2;

  const goodDays = info.good && info.good.days ? info.good.days : 3;

  const easyDays = info.easy && info.easy.days ? info.easy.days : 7;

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

export function getThermodynamicProgressStyle(pct) {
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  const stops = [
    { p: 0, r: 136, g: 19, b: 55 },
    { p: 25, r: 225, g: 29, b: 72 },
    { p: 50, r: 244, g: 63, b: 94 },
    { p: 75, r: 249, g: 115, b: 22 },
    { p: 90, r: 253, g: 224, b: 71 },
    { p: 100, r: 255, g: 255, b: 255 },
  ];

  function interpolate(val) {
    const c = Math.max(0, Math.min(100, val));
    let l = stops[0],
      r = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (c >= stops[i].p && c <= stops[i + 1].p) {
        l = stops[i];
        r = stops[i + 1];
        break;
      }
    }
    const t = (c - l.p) / (r.p - l.p || 1);
    return {
      r: Math.round(l.r + (r.r - l.r) * t),
      g: Math.round(l.g + (r.g - l.g) * t),
      b: Math.round(l.b + (r.b - l.b) * t),
    };
  }

  const head = interpolate(p);
  const tail = interpolate(Math.max(0, p - 35));
  const tailStr = `rgb(${tail.r}, ${tail.g}, ${tail.b})`;
  const headStr = `rgb(${head.r}, ${head.g}, ${head.b})`;

  if (p >= 98) {
    return {
      bg: 'linear-gradient(90deg, #f59e0b 0%, #fef08a 30%, #ffffff 70%, #ffffff 100%)',
      glow: '0 0 16px #ffffff, 0 0 32px rgba(254, 240, 138, 0.95)',
      boxShadow: '0 0 14px #ffffff, 0 0 5px #ffffff',
      title: `Белое каление (${Math.round(p)}% · 1350°C)`,
    };
  }

  return {
    bg: `linear-gradient(90deg, ${tailStr} 0%, ${headStr} 100%)`,
    glow: `0 0 12px rgba(${head.r}, ${head.g}, ${head.b}, 0.65)`,
    boxShadow: `0 0 8px rgba(${head.r}, ${head.g}, ${head.b}, 0.8)`,
    title: `Накал памяти: ${Math.round(p)}%`,
  };
}

function computeSrsHeaderMetrics(activeTab, dueCardsCount, dueNotesCount, noteProgress, daily) {
  const isNotes = activeTab === 'notes';
  const isPractice = activeTab === 'practice';
  const baseHeat = Math.max(0, Math.min(100, Number(getThermodynamicCooldownData().pct) || 0));

  let currentHeatPct = baseHeat;
  let iconStr = '⚡';
  let goalTitle = '';
  let noteStep = 1;
  let noteTotal = 1;
  let pracStep = 0;
  let pracTotal = 0;
  let displaySprintNum = 1;
  let totalSprintsToday = 1;

  if (isPractice) {
    const pDoneToday =
      noteProgress && typeof noteProgress.current === 'number'
        ? Math.max(0, noteProgress.current)
        : (daily && daily.practiceDoneToday) || 0;
    const pRemToday =
      noteProgress && typeof noteProgress.remaining === 'number'
        ? Math.max(0, noteProgress.remaining)
        : (daily && daily.practiceDueRemaining) || 0;
    pracTotal =
      noteProgress && typeof noteProgress.total === 'number' ? Math.max(0, noteProgress.total) : pDoneToday + pRemToday;
    pracStep = pracTotal > 0 ? Math.min(pracTotal, pDoneToday + 1) : 0;
    const sessionRatio = pracTotal > 0 ? Math.min(1, Math.max(0, pDoneToday / pracTotal)) : 1;
    currentHeatPct =
      sessionRatio >= 1
        ? 100
        : Math.max(
            12,
            Math.round(
              baseHeat > 0
                ? baseHeat + (100 - baseHeat) * sessionRatio
                : Math.round(sessionRatio * 100 || (pracStep / Math.max(1, pracTotal)) * 100)
            )
          );
    goalTitle =
      pracTotal > 0
        ? `Задача ${pracStep} из ${pracTotal} · Решено за день: ${pDoneToday} из ${pracTotal}`
        : 'Очередь практики чиста';
  } else if (isNotes) {
    iconStr = '📖';
    const notesDoneToday = (daily && daily.notesDoneToday) || 0;
    const notesDueRemaining =
      typeof dueNotesCount === 'number' ? dueNotesCount : (daily && daily.notesDueRemaining) || 0;
    const totalNotesToday = notesDoneToday + notesDueRemaining;
    noteTotal = noteProgress ? noteProgress.total || 1 : Math.max(1, totalNotesToday);
    noteStep = noteProgress ? Math.min(noteTotal, (noteProgress.current || 0) + 1) : 1;
    const sessionRatio =
      totalNotesToday > 0
        ? Math.min(1, Math.max(0, notesDoneToday / totalNotesToday))
        : Math.min(1, Math.max(0, (noteStep - 1) / noteTotal));
    currentHeatPct =
      sessionRatio >= 1
        ? 100
        : Math.max(
            12,
            Math.round(
              baseHeat > 0
                ? baseHeat + (100 - baseHeat) * sessionRatio
                : Math.round(sessionRatio * 100 || (noteStep / noteTotal) * 100)
            )
          );
    goalTitle = `Конспект ${noteStep} из ${noteTotal} · Сдано за день: ${notesDoneToday} из ${totalNotesToday}`;
  } else {
    const hubDoneToday = typeof cardsHubState.hubDoneToday === 'number' ? Math.max(0, cardsHubState.hubDoneToday) : 0;
    const cardsDueRemaining =
      typeof dueCardsCount === 'number' ? dueCardsCount : (daily && daily.cardsDueRemaining) || 0;
    const totalToday = hubDoneToday + cardsDueRemaining;
    const sessionRatio = totalToday > 0 ? Math.min(1, Math.max(0, hubDoneToday / totalToday)) : 1;
    currentHeatPct = sessionRatio >= 1 ? 100 : Math.round(baseHeat + (100 - baseHeat) * sessionRatio);

    const SPRINT_SIZE = 15;
    totalSprintsToday = Math.max(1, Math.ceil(totalToday / SPRINT_SIZE));
    if (cardsDueRemaining === 0 && hubDoneToday > 0) {
      displaySprintNum = totalSprintsToday;
      cardsHubState.sprintNum = totalSprintsToday;
    } else {
      const computedSprint = Math.min(totalSprintsToday, Math.max(1, Math.floor(hubDoneToday / SPRINT_SIZE) + 1));
      cardsHubState.sprintNum = computedSprint;
      displaySprintNum = cardsHubState.sprintFinished ? Math.max(1, computedSprint - 1) : computedSprint;
    }
    goalTitle = `Спринт-сессия ${displaySprintNum} из ${totalSprintsToday} на сегодня (по ${SPRINT_SIZE} карточек) · В очереди: ${cardsDueRemaining} · Пройдено в SRS сегодня: ${hubDoneToday}`;
  }
  return {
    baseHeat,
    currentHeatPct,
    iconStr,
    goalTitle,
    noteStep,
    noteTotal,
    pracStep,
    pracTotal,
    displaySprintNum,
    totalSprintsToday,
  };
}

function buildSrsHeaderRightClusterHTML(isPractice, isNotes, isForcedNote, noteProgress, m) {
  const closeSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  if (isPractice) {
    return `${m.pracTotal > 0 ? `<div class="zen-counter-3a u-plat-11" title="${m.goalTitle}"><span class="zen-counter-cur u-ink u-fw-800">${m.pracStep}</span><span class="zen-counter-sep u-counter-sep">/</span><span class="zen-counter-tot u-muted u-fw-600 u-fs-78">${m.pracTotal}</span></div>` : ''}<a href="#/srs" class="srs-header-close-btn zen-vector-btn u-plat-01" title="К плану на день" aria-label="К плану на день">${closeSvg}</a>`;
  }
  const closeLink = `<a href="${isForcedNote ? '#/cards' : '#/srs'}" class="srs-header-close-btn zen-vector-btn u-plat-01" ${isForcedNote ? 'data-srs-exit-force-note' : ''} title="${isForcedNote ? 'Вернуться к текущей карточке' : 'К плану на день'}">${closeSvg}</a>`;
  if (isNotes) {
    if (isForcedNote || !(noteProgress && typeof noteProgress.total === 'number' && noteProgress.total > 0))
      return closeLink;
    const isFull = Boolean(noteProgress.isFullMode);
    const fullTitle = isFull
      ? noteProgress.hasFocusTarget
        ? 'Вернуться к нужному параграфу'
        : 'Свернуть в пошаговый режим'
      : 'Показать весь конспект';
    return `<div class="zen-counter-3a u-plat-11" title="${m.goalTitle}"><span class="zen-counter-cur u-ink u-fw-800">${m.noteStep}</span><span class="zen-counter-sep u-counter-sep">/</span><span class="zen-counter-tot u-muted u-fw-600 u-fs-78">${m.noteTotal}</span></div><button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${isFull ? 'is-active' : ''}" data-srs-note-toggle-full title="${fullTitle}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg></button>${closeLink}`;
  }
  const boltSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>';
  const counterHTML = !isForcedNote
    ? `<div class="zen-counter-3a u-plat-06" title="${m.goalTitle}"><span class="srs-emoji-kern srs-header-bolt-icon u-ink u-inline-row u-lh-1">${String(m.iconStr).includes('⚡') ? boltSvg : m.iconStr}</span><span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${m.displaySprintNum}</span><span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span><span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${m.totalSprintsToday}</span></div>`
    : '';
  return `${counterHTML}${closeLink}`;
}

export function buildThermoProgressTrackHTML(pct, bg, opts = {}) {
  const fillCls = opts.echelon ? 'srs-header-progress-fill-echelon' : 'srs-header-progress-fill';
  const trackMod = opts.thin ? ' c-srs-track--thin' : '';
  const titleAttr = opts.title ? ` title="${escapeHtmlStr(opts.title)}"` : '';
  return `<div class="srs-header-progress-track c-srs-track${trackMod}" style="--p-w:${pct}%;--p-bg:${bg};"${titleAttr}><div class="srs-header-progress-glow c-srs-glow"></div><div class="${fillCls} c-srs-fill"${titleAttr}></div></div>`;
}

export function buildSrsHeaderBarHTML(activeTab, dueCardsCount, dueNotesCount, noteProgress) {
  const isNotes = activeTab === 'notes';
  const isPractice = activeTab === 'practice';
  const isForcedNote = isNotes && Boolean((noteProgress && noteProgress.isForced) || cardsHubState.forcedNoteId);
  const daily = getSrsDailyProgressData();
  const m = computeSrsHeaderMetrics(activeTab, dueCardsCount, dueNotesCount, noteProgress, daily);
  const progressFillWidth = Math.max(8, Math.min(100, m.currentHeatPct));
  const thermo = getThermodynamicProgressStyle(m.currentHeatPct);
  const progressFillTitle = `${thermo.title} (Исходный накал: ${m.baseHeat}%)`;

  return `
    <header class="srs-unified-header-bar u-plat-10">
      <div class="u-plat-05"><span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>${isNotes ? 'Конспекты SRS' : isPractice ? 'Практика SRS' : 'Карточки SRS'}</span></div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">${buildSrsHeaderRightClusterHTML(isPractice, isNotes, isForcedNote, noteProgress, m)}</div>
      ${buildThermoProgressTrackHTML(progressFillWidth, thermo.bg, { title: progressFillTitle })}
    </header>`;
}

export function formatDeckTopicTitle(rawTitle) {
  if (!rawTitle) return '';

  const s = String(rawTitle)
    .replace(/^Ф-\d+\s*[:·•-]\s*/i, '')
    .trim();

  if (/^list comprehension,\s*dict comprehension\s*(?:и|&)?\s*set/i.test(s)) {
    return 'List, Dict & Set Comprehensions';
  }

  return s;
}

export function getSrsDueSprintWindow(total, currentIdx) {
  const SPRINT_SIZE = 15;
  const count = Math.max(1, Number(total) || 1);
  const cur = Math.max(0, Math.min(count - 1, Number(currentIdx) || 0));
  const sprintStep =
    typeof cardsHubState.sprintStep === 'number'
      ? Math.max(0, Math.min(SPRINT_SIZE - 1, cardsHubState.sprintStep))
      : cur % SPRINT_SIZE;

  let startIdx =
    cardsHubState && typeof cardsHubState.sprintStartPos === 'number' && !isNaN(cardsHubState.sprintStartPos)
      ? cardsHubState.sprintStartPos
      : cur - sprintStep;

  if (cur < startIdx || cur >= startIdx + SPRINT_SIZE) {
    startIdx = cur - sprintStep;
    if (cardsHubState) {
      cardsHubState.sprintStartPos = startIdx;
    }
  }
  const endIdx = Math.min(count, startIdx + SPRINT_SIZE);
  return { SPRINT_SIZE, startIdx, endIdx, sprintStep, cur };
}

function getSrsContextBeadPreview(i, isPreReloadDone, getRatingOrItems) {
  if (isPreReloadDone) return '';
  if (getRatingOrItems instanceof Function) {
    const res = getRatingOrItems(i);
    return typeof res === 'object' && res !== null ? res.preview || '' : '';
  }
  if (Array.isArray(getRatingOrItems)) {
    const item = getRatingOrItems[i];
    if (!item) return '';
    const dObj = item.deckId ? ALL_DECKS_COMBINED[item.deckId] : null;
    const cObj = dObj && dObj.cards ? dObj.cards[item.cardIdx] : null;
    if (cObj && cObj.q) {
      return (
        ' · ' +
        String(cObj.q)
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 45)
      );
    }
  }
  return '';
}

export function buildSrsDeckContextBarHTML(
  deckTitle,
  total,
  currentIdx,
  getRatingOrItems,
  clickAttr,
  echelonOpts,
  unitOpts,
  deckOpts
) {
  const count = Math.max(1, Number(total) || 1);
  const cur = Math.max(0, Math.min(count - 1, Number(currentIdx) || 0));
  const attrName = clickAttr || 'data-hub-goto-card';
  const SPRINT_SIZE = 15;
  let startIdx = 0;
  let endIdx = count;

  if (attrName === 'data-hub-goto-due') {
    const win = getSrsDueSprintWindow(count, cur);
    startIdx = win.startIdx;
    endIdx = win.endIdx;
  } else if (count > SPRINT_SIZE) {
    startIdx = Math.max(0, Math.min(count - SPRINT_SIZE, cur - Math.floor(SPRINT_SIZE / 2)));
    endIdx = Math.min(count, startIdx + SPRINT_SIZE);
  }

  const jewels = [];
  for (let i = startIdx; i < endIdx; i++) {
    const isPreReloadDone = attrName === 'data-hub-goto-due' && i < 0;
    const previewText = getSrsContextBeadPreview(i, isPreReloadDone, getRatingOrItems);
    const isSprintCurrent = !isPreReloadDone && i === cur;
    let isSprintDone = false;
    if (attrName === 'data-hub-goto-due') {
      const curItem = !isPreReloadDone && Array.isArray(getRatingOrItems) ? getRatingOrItems[i] : null;
      isSprintDone =
        isPreReloadDone ||
        Boolean(
          (curItem && (curItem.reviewed === true || curItem.answered === true)) ||
            (cardsHubState.reviewedDueIndices && cardsHubState.reviewedDueIndices[i])
        );
    } else {
      isSprintDone = Boolean(cardsHubState.reviewedCardIndices && cardsHubState.reviewedCardIndices[i]);
    }
    const cls = `dot-jewel ${isSprintDone ? 'done bead-done rating-easy' : 'future bead-future'}${isSprintCurrent ? ' active bead-active-leading' : ''}`;
    const sprintStepDisplay = attrName === 'data-hub-goto-due' ? i - startIdx + 1 : i + 1;
    const titleAttr = isPreReloadDone
      ? `Шаг ${sprintStepDisplay} из ${endIdx - startIdx} · Пройдено в этом спринте`
      : `Шаг ${sprintStepDisplay} из ${endIdx - startIdx} (Карточка ${i + 1})${previewText ? escapeHtmlStr(previewText) : ''}`;
    const interactiveAttrs = isPreReloadDone
      ? 'aria-disabled="true"'
      : `${attrName === 'data-hub-goto-due' ? `data-hub-goto-due="${i}"` : `data-hub-goto-card="${i}"`} role="button" tabindex="0"`;
    jewels.push(`<span class="${cls}" ${interactiveAttrs} title="${titleAttr}"></span>`);
  }

  return `
    <div class="srs-deck-beads-bar srs-beads-pure-floating u-stage-dots-mb">
      <div class="srs-beads-necklace fc-beads-necklace u-stage-dots">${jewels.join('')}</div>
      <div class="u-hidden">
        ${echelonOpts ? `<select id="cards-echelon-filter">${echelonOpts}</select>` : ''}
        ${unitOpts ? `<select id="cards-unit-select">${unitOpts}</select>` : ''}
        ${deckOpts ? `<select id="cards-deck-select">${deckOpts}</select>` : ''}
      </div>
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
