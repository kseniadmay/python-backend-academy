import { escapeHtmlStr, html, renderHtml, safeAttr } from '../core/html.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState } from '../core/store.js';
import { getSrsDailyProgressData } from '../domain/srs.js';
import { getThermodynamicCooldownData } from '../domain/srs_thermo.js';
import { ALL_DECKS_COMBINED } from '../domain/tracks.js';
import { todayXp } from '../domain/tracks_gamification.js';

export function updateThermodynamicPills() {
  if (!getThermodynamicCooldownData) return;
  const cdData = getThermodynamicCooldownData();
  ['sidebar', 'drawer'].forEach((pfx) => {
    const cdLabel = document.getElementById(`${pfx}-cooldown-label`);
    const cdPill = document.getElementById(`${pfx}-cooldown-pill`);
    if (cdLabel && cdPill) {
      const nextClass = cdData.cssClass
        ? `cooldown-pill sidebar-deck-cell ${cdData.cssClass}`
        : 'cooldown-pill sidebar-deck-cell';
      const nextTipHtml = html`<div class="tooltip-tag" style="color:${cdData.tagColor};">${cdData.tooltipTag}</div>${cdData.tooltipDesc ? html`<div class="tooltip-body">${cdData.tooltipDesc}</div>` : ''}`;
      const styleKey = `${nextClass}|${cdData.bgGrad}|${cdData.borderCol}|${cdData.shadowGlow}|${cdData.textCol}`;
      const cdPillEl = /** @type {HTMLElement & { __lastThermoStyleKey?: string }} */ (cdPill);
      if (cdPillEl.__lastThermoStyleKey !== styleKey) {
        cdPillEl.__lastThermoStyleKey = styleKey;
        cdPill.className = nextClass;
        cdPill.style.background = cdData.bgGrad;
        cdPill.style.borderColor = cdData.borderCol;
        cdPill.style.boxShadow = cdData.shadowGlow;
        cdPill.style.color = cdData.textCol;
        cdPill.style.opacity = '1';
        cdPill.style.cursor = 'default';
      }
      const nextLabelStr = String(cdData.labelHtml);
      const cdLabelEl = /** @type {HTMLElement & { __lastHtml?: string }} */ (cdLabel);
      if (cdLabelEl.__lastHtml !== nextLabelStr) {
        cdLabelEl.__lastHtml = nextLabelStr;
        renderHtml(cdLabel, cdData.labelHtml);
      }
      let tipEl = cdPill.querySelector('.glass-hud-tooltip');
      if (!tipEl) {
        tipEl = document.createElement('div');
        tipEl.className = 'glass-hud-tooltip';
        cdPill.appendChild(tipEl);
      }
      const nextTipStr = String(nextTipHtml);
      const tipElTyped = /** @type {Element & { __lastHtml?: string }} */ (tipEl);
      if (tipElTyped.__lastHtml !== nextTipStr) {
        tipElTyped.__lastHtml = nextTipStr;
        renderHtml(tipEl, nextTipHtml);
      }
    }
  });
  try {
    ensureExtendedState();
    const dayVal = todayXp();
    document.querySelectorAll('.sprint-xp-pill').forEach(function (el) {
      renderHtml(el, html`🔥 +${dayVal}°C<span class="sprint-xp-subtext"> за сутки</span>`);
      /** @type {HTMLElement} */ (el).title = `Прогрев горна за сутки: ${dayVal}°C`;
    });
  } catch (_e) {
    logRuntimeWarning('ui/srs_header_ui', _e);
  }
}

/** @param {number} pct */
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

  /** @param {number} val */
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

/**
 * @param {string} activeTab
 * @param {number} dueCardsCount
 * @param {number} dueNotesCount
 * @param {import('../types.d.ts').SrsHeaderNoteProgress | null | undefined} noteProgress
 * @param {import('../types.d.ts').SrsHeaderDailyData | null | undefined} daily
 */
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
        : daily?.practiceDoneToday || 0;
    const pRemToday =
      noteProgress && typeof noteProgress.remaining === 'number'
        ? Math.max(0, noteProgress.remaining)
        : daily?.practiceDueRemaining || 0;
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
    const notesDoneToday = daily?.notesDoneToday || 0;
    const notesDueRemaining = typeof dueNotesCount === 'number' ? dueNotesCount : daily?.notesDueRemaining || 0;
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
    const cardsDueRemaining = typeof dueCardsCount === 'number' ? dueCardsCount : daily?.cardsDueRemaining || 0;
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

/**
 * @param {boolean} isPractice
 * @param {boolean} isNotes
 * @param {boolean} isForcedNote
 * @param {import('../types.d.ts').SrsHeaderNoteProgress | null | undefined} noteProgress
 * @param {import('../types.d.ts').SrsHeaderMetrics} m
 */
function buildSrsHeaderRightClusterHTML(isPractice, isNotes, isForcedNote, noteProgress, m) {
  const closeSvg = html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
  if (isPractice) {
    return html`${m.pracTotal > 0 ? html`<div class="zen-counter-3a srs-hdr-counter-lg" title="${m.goalTitle}"><span class="zen-counter-cur u-ink u-fw-800">${m.pracStep}</span><span class="zen-counter-sep u-counter-sep">/</span><span class="zen-counter-tot u-muted u-fw-600 u-fs-78">${m.pracTotal}</span></div>` : ''}<a href="#/srs" class="srs-header-close-btn zen-vector-btn srs-hdr-close" title="К плану на день" aria-label="К плану на день">${closeSvg}</a>`;
  }
  const closeLink = html`<a href="${isForcedNote ? '#/cards' : '#/srs'}" class="srs-header-close-btn zen-vector-btn srs-hdr-close"${safeAttr('data-srs-exit-force-note', isForcedNote)} title="${isForcedNote ? 'Вернуться к текущей карточке' : 'К плану на день'}">${closeSvg}</a>`;
  if (isNotes) {
    if (isForcedNote || !(noteProgress && typeof noteProgress.total === 'number' && noteProgress.total > 0))
      return closeLink;
    const isFull = Boolean(noteProgress.isFullMode);
    const fullTitle = isFull
      ? noteProgress.hasFocusTarget
        ? 'Вернуться к нужному параграфу'
        : 'Свернуть в пошаговый режим'
      : 'Показать весь конспект';
    return html`<div class="zen-counter-3a srs-hdr-counter-lg" title="${m.goalTitle}"><span class="zen-counter-cur u-ink u-fw-800">${m.noteStep}</span><span class="zen-counter-sep u-counter-sep">/</span><span class="zen-counter-tot u-muted u-fw-600 u-fs-78">${m.noteTotal}</span></div><button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${isFull ? 'is-active' : ''}" data-srs-note-toggle-full title="${fullTitle}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg></button>${closeLink}`;
  }
  const boltSvg = html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>`;
  const counterHTML = !isForcedNote
    ? html`<div class="zen-counter-3a srs-hdr-counter" title="${m.goalTitle}"><span class="srs-emoji-kern srs-header-bolt-icon u-ink u-inline-row u-lh-1">${String(m.iconStr).includes('⚡') ? boltSvg : m.iconStr}</span><span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${m.displaySprintNum}</span><span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span><span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${m.totalSprintsToday}</span></div>`
    : '';
  return html`${counterHTML}${closeLink}`;
}

/**
 * @param {number} pct
 * @param {string} bg
 * @param {{ echelon?: boolean, thin?: boolean, title?: string }=} opts
 */
export function buildThermoProgressTrackHTML(pct, bg, opts = {}) {
  const fillCls = opts.echelon ? 'srs-header-progress-fill-echelon' : 'srs-header-progress-fill';
  const trackMod = opts.thin ? ' c-srs-track--thin' : '';
  const titleAttr = opts.title ? safeAttr('title', opts.title) : '';
  return html`<div class="srs-header-progress-track c-srs-track${trackMod}" style="--p-w:${pct}%;--p-bg:${bg};"${titleAttr}><div class="srs-header-progress-glow c-srs-glow"></div><div class="${fillCls} c-srs-fill"${titleAttr}></div></div>`;
}

/**
 * @param {string} activeTab
 * @param {number} dueCardsCount
 * @param {number} dueNotesCount
 * @param {import('../types.d.ts').SrsHeaderNoteProgress | null | undefined=} noteProgress
 */
export function buildSrsHeaderBarHTML(activeTab, dueCardsCount, dueNotesCount, noteProgress) {
  const isNotes = activeTab === 'notes';
  const isPractice = activeTab === 'practice';
  const isForcedNote = isNotes && Boolean(noteProgress?.isForced || cardsHubState.forcedNoteId);
  const daily = getSrsDailyProgressData();
  const m = computeSrsHeaderMetrics(activeTab, dueCardsCount, dueNotesCount, noteProgress, daily);
  const progressFillWidth = Math.max(8, Math.min(100, m.currentHeatPct));
  const thermo = getThermodynamicProgressStyle(m.currentHeatPct);
  const progressFillTitle = `${thermo.title} (Исходный накал: ${m.baseHeat}%)`;

  return html`
    <header class="srs-unified-header-bar srs-hdr-bar-sm">
      <div class="srs-hdr-left"><span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>${isNotes ? 'Конспекты SRS' : isPractice ? 'Практика SRS' : 'Карточки SRS'}</span></div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">${buildSrsHeaderRightClusterHTML(isPractice, isNotes, isForcedNote, noteProgress, m)}</div>
      ${buildThermoProgressTrackHTML(progressFillWidth, thermo.bg, { title: progressFillTitle })}
    </header>`;
}

/** @param {string | null | undefined} rawTitle */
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

/**
 * @param {number} total
 * @param {number} currentIdx
 */
export function getSrsDueSprintWindow(total, currentIdx) {
  const SPRINT_SIZE = 15;
  const count = Math.max(1, Number(total) || 1);
  const cur = Math.max(0, Math.min(count - 1, Number(currentIdx) || 0));
  const sprintStep =
    typeof cardsHubState.sprintStep === 'number'
      ? Math.max(0, Math.min(SPRINT_SIZE - 1, cardsHubState.sprintStep))
      : cur % SPRINT_SIZE;

  let startIdx =
    cardsHubState && typeof cardsHubState.sprintStartPos === 'number' && !Number.isNaN(cardsHubState.sprintStartPos)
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

/**
 * @param {number} i
 * @param {boolean} isPreReloadDone
 * @param {((idx: number) => unknown) | Array<{ deckId?: string, cardIdx: number, reviewed?: boolean, answered?: boolean }> | null | undefined} getRatingOrItems
 */
function getSrsContextBeadPreview(i, isPreReloadDone, getRatingOrItems) {
  if (isPreReloadDone) return '';
  if (getRatingOrItems instanceof Function) {
    const res = getRatingOrItems(i);
    return typeof res === 'object' && res !== null && 'preview' in res ? String(res.preview || '') : '';
  }
  if (Array.isArray(getRatingOrItems)) {
    const item = getRatingOrItems[i];
    if (!item) return '';
    const dObj = item.deckId ? ALL_DECKS_COMBINED[item.deckId] : null;
    const cObj = dObj?.cards ? dObj.cards[item.cardIdx] : null;
    if (cObj?.q) {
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

/**
 * @param {unknown} _deckTitle
 * @param {number} total
 * @param {number} currentIdx
 * @param {((idx: number) => unknown) | Array<{ deckId?: string, cardIdx: number, reviewed?: boolean, answered?: boolean }> | null | undefined} getRatingOrItems
 * @param {string=} clickAttr
 * @param {string=} echelonOpts
 * @param {string=} unitOpts
 * @param {string=} deckOpts
 */
export function buildSrsDeckContextBarHTML(
  _deckTitle,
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
          (curItem && (curItem.reviewed === true || curItem.answered === true)) || cardsHubState.reviewedDueIndices?.[i]
        );
    } else {
      isSprintDone = Boolean(cardsHubState.reviewedCardIndices?.[i]);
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
