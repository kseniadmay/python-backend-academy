import { html, joinHtml, renderHtml, safeAttr, trustedCodeHtml, trustedNoteHtml } from '../core/html.js';
import { getIdeDraft, getIdeSolvedMap } from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { cardsHubState, practiceHubState, practiceReviewState, pySkillViewState, state } from '../core/store.js';
import { resolveEchelonId } from '../domain/echelons.js';
import { ensurePySkillState, savePracticeHubPosState, saveReadingPosition } from '../domain/lesson_engine.js';
import { getNoteCompletionCta } from '../domain/note_matching.js';
import { findOwnerNoteForTask, getMatchingTasksForNote } from '../domain/note_srs.js';
import { collectDuePracticeTasksQueue } from '../domain/practical_srs.js';
import { getSrsDailyProgressData } from '../domain/srs.js';
import { getThermodynamicCooldownData, isCardRescuePrimed } from '../domain/srs_thermo.js';
import { ALL_DECKS_COMBINED, ALL_NOTES_COMBINED, PY_SKILLS_BY_ID } from '../domain/tracks.js';
import { getTaskEchelonId } from '../domain/tracks_echelon_meta.js';
import {
  buildDockQuantaRowHTML,
  buildFlashcardTopFrontHTML,
  buildPySkillCardBeadsHTML,
  buildPySkillTheoryBeadsHTML,
  getSrsDueSprintWindow,
  getThermodynamicProgressStyle,
} from '../ui/beads_and_srs_ui.js';
import { buildActiveRescueScaffoldHTML, formatCardAnswerHTML } from '../ui/card_answer_format.js';
import { getStepChunks } from '../ui/chunking.js';
import { formatCardQuestionHTML, formatRichInlineText } from '../ui/code_format.js';
import { renderNav } from '../ui/navigation.js';
import { _loadPracticeReviewTaskAt } from '../ui/zen_ide.js';
import { buildFlashcardTopBackHTML } from '../views/cards_hub.js';
import { render } from '../views/router.js';
// Точечный патчинг DOM на месте (Zero-Jitter & Mobile INP Guard)

/** @param {boolean} willBeFlipped */
export function transitionSrsActionDock(willBeFlipped) {
  const showBtn =
    document.getElementById('btn-show-answer') || document.querySelector('[data-py-flip-card].btn-cta-dominant');
  const ratingPanel = document.getElementById('srs-rating-panel') || document.querySelector('.card-rating-grid');
  if (!showBtn && !ratingPanel) return;

  if (willBeFlipped) {
    if (showBtn) {
      showBtn.style.setProperty('display', 'none', 'important');
      showBtn.style.removeProperty('opacity');
      showBtn.style.removeProperty('transform');
      showBtn.style.removeProperty('transition');
      showBtn.style.removeProperty('pointer-events');
    }
    if (ratingPanel) {
      ratingPanel.style.setProperty('display', 'grid', 'important');
      ratingPanel.style.removeProperty('opacity');
      ratingPanel.style.removeProperty('transform');
      ratingPanel.style.removeProperty('animation');
    }
  } else {
    if (ratingPanel) {
      ratingPanel.style.setProperty('display', 'none', 'important');
      ratingPanel.style.removeProperty('opacity');
      ratingPanel.style.removeProperty('transform');
      ratingPanel.style.removeProperty('transition');
      ratingPanel.style.removeProperty('pointer-events');
    }
    if (showBtn) {
      showBtn.style.setProperty('display', 'flex', 'important');
      showBtn.style.removeProperty('opacity');
      showBtn.style.removeProperty('transform');
      showBtn.style.removeProperty('animation');
    }
  }
}

/** @param {any} cardEl */
export function clearCardFlipTimer(cardEl) {
  if (cardEl && cardEl._flipTimer) {
    clearTimeout(cardEl._flipTimer);
    cardEl._flipTimer = null;
  }
}

/** @param {any} cardEl */
export function resetCardFlipInstant(cardEl) {
  clearCardFlipTimer(cardEl);
  cardEl._isAnimatingFlip = false;
  cardEl.classList.add('srs-instant-reset');
  cardEl.style.setProperty('transition', 'none', 'important');
  cardEl.style.height = '';
  cardEl.classList.remove('is-flipped', 'fc-card--flipped');
  cardEl.setAttribute('data-flipped', 'false');
  transitionSrsActionDock(false);
}

/**
 * @param {any} cardEl
 * @param {boolean} willBeFlipped
 * @param {(() => void)} [onComplete]
 */
export function animateCardFlip(cardEl, willBeFlipped, onComplete) {
  if (!cardEl) {
    if (onComplete) onComplete();
    return;
  }
  const frontFace = cardEl.querySelector('.card-front, .fc-card-front');
  const backFace = cardEl.querySelector('.card-back, .fc-card-back');
  if (!frontFace || !backFace) {
    if (onComplete) onComplete();
    return;
  }

  clearCardFlipTimer(cardEl);
  cardEl._isAnimatingFlip = true;

  // Плавный кросс-фейд кнопок в доке
  transitionSrsActionDock(willBeFlipped);

  if (willBeFlipped) {
    cardEl.classList.add('is-flipped', 'fc-card--flipped');
    cardEl.setAttribute('data-flipped', 'true');
  } else {
    cardEl.classList.remove('is-flipped', 'fc-card--flipped');
    cardEl.setAttribute('data-flipped', 'false');
  }

  cardEl.style.setProperty('transition', 'transform 150ms cubic-bezier(0.2, 0.85, 0.35, 1)', 'important');

  cardEl._flipTimer = setTimeout(function () {
    cardEl._flipTimer = null;
    cardEl.style.height = '';
    cardEl.style.removeProperty('transition');
    cardEl._isAnimatingFlip = false;
    if (onComplete) onComplete();
  }, 155);
}

function patchSrsHeaderProgressInPlace() {
  const daily = getSrsDailyProgressData();
  if (!daily) return;
  const hubDoneToday = typeof cardsHubState.hubDoneToday === 'number' ? Math.max(0, cardsHubState.hubDoneToday) : 0;
  const cardsDueRem = daily.cardsDueRemaining || 0;
  const SPRINT_SIZE = 15;
  const totalSprintsToday = Math.max(1, Math.ceil((hubDoneToday + cardsDueRem) / SPRINT_SIZE));
  const computedSprint = Math.min(totalSprintsToday, Math.max(1, Math.floor(hubDoneToday / SPRINT_SIZE) + 1));
  cardsHubState.sprintNum = computedSprint;
  const curEl = document.querySelector('.srs-unified-header-bar .zen-counter-cur');
  const totEl = document.querySelector('.srs-unified-header-bar .zen-counter-tot');
  if (curEl) curEl.textContent = String(computedSprint);
  if (totEl) totEl.textContent = String(totalSprintsToday);
  const cdData = getThermodynamicCooldownData();
  const baseHeat = Math.max(0, Math.min(100, Number(cdData.pct) || 0));
  const totalToday = hubDoneToday + cardsDueRem;
  const sessionRatio = totalToday > 0 ? Math.min(1, Math.max(0, hubDoneToday / totalToday)) : 1;
  const currentHeatPct = sessionRatio >= 1 ? 100 : Math.round(baseHeat + (100 - baseHeat) * sessionRatio);
  const fillW = Math.max(8, Math.min(100, currentHeatPct)) + '%';
  const thermo = getThermodynamicProgressStyle(currentHeatPct);
  const trackEl = document.querySelector('.srs-unified-header-bar .srs-header-progress-track');
  if (trackEl) {
    trackEl.style.setProperty('--p-w', fillW);
    if (thermo) trackEl.style.setProperty('--p-bg', thermo.bg);
  }
  const fillEl = document.querySelector('.srs-header-progress-fill');
  const glowEl = document.querySelector('.srs-header-progress-glow');
  if (fillEl) {
    fillEl.style.width = fillW;
    if (thermo) fillEl.style.background = thermo.bg;
  }
  if (glowEl) {
    glowEl.style.width = fillW;
    if (thermo) glowEl.style.background = thermo.bg;
  }
}

/** @param {boolean} isDueStream */
export function patchSrsActiveCardInPlace(isDueStream) {
  const cardEl = document.getElementById('srs-active-card');
  if (!cardEl) return false;
  const frontFace = cardEl.querySelector('.fc-card-front');
  const backFace = cardEl.querySelector('.fc-card-back');
  if (!frontFace || !backFace) return false;

  let curCardKey = '';
  /** @type {import('../types.d.ts').CardObj | null} */
  let curCard = null;
  let curIdx = 0;
  let total = 1;
  const showCounter = false;

  if (isDueStream) {
    const q = cardsHubState.dueQueue || [];
    const duePos = Math.min(cardsHubState.duePos || 0, Math.max(0, q.length - 1));
    const item = q[duePos];
    if (!item || !item.deckId) return false;
    const dObj = ALL_DECKS_COMBINED[item.deckId] || { cards: [] };
    curCard = (dObj.cards || [])[item.cardIdx];
    if (!curCard) return false;
    curCardKey = item.deckId + ':' + item.cardIdx;
    curIdx = duePos;
    total = q.length;
  } else {
    const deck = ALL_DECKS_COMBINED[cardsHubState.deckId] || { cards: [] };
    const cards = deck.cards || [];
    const cIdx = Math.min(cardsHubState.cardIdx || 0, Math.max(0, cards.length - 1));
    curCard = cards[cIdx];
    if (!curCard) return false;
    curCardKey = cardsHubState.deckId + ':' + cIdx;
    curIdx = cIdx;
    total = cards.length;
  }

  resetCardFlipInstant(cardEl);
  const showRescue = !!(cardsHubState.rescueCardKey === curCardKey || isCardRescuePrimed(curCardKey));
  const rescueHTML = showRescue ? buildActiveRescueScaffoldHTML(curCard.a, curCard.q, curCardKey) : '';
  const qHTML = formatCardQuestionHTML(curCard.q);
  const aHTML = formatCardAnswerHTML(curCard.a);

  renderHtml(
    frontFace,
    html`${buildFlashcardTopFrontHTML(curCardKey, curIdx, total, 'data-hub-rescue', showRescue, showCounter)}<div class="fc-card-body fc-q u-card-prompt-top" id="srs-card-prompt">${trustedCodeHtml(qHTML)}</div>${rescueHTML ? trustedCodeHtml(rescueHTML) : ''}`
  );

  renderHtml(
    backFace,
    html`${buildFlashcardTopBackHTML(curCardKey, curIdx, total, 'data-action="flip-card"', true, showCounter)}<div class="fc-card-body u-card-pad-y"><div class="fc-q-sub c-fc-q-sub">${trustedCodeHtml(qHTML)}</div><div class="fc-divider c-fc-divider"></div><div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${trustedCodeHtml(aHTML)}</div></div>`
  );

  void cardEl.offsetWidth;
  cardEl.classList.remove('srs-instant-reset');
  cardEl.style.removeProperty('transition');

  const necklace = document.querySelector('.srs-beads-necklace');
  if (necklace) {
    const SPRINT_SIZE = 15;
    let startIdx = 0;
    let endIdx = total;
    if (isDueStream) {
      const win = getSrsDueSprintWindow(total, curIdx);
      startIdx = win.startIdx;
      endIdx = win.endIdx;
    } else if (total > SPRINT_SIZE) {
      const half = Math.floor(SPRINT_SIZE / 2);
      startIdx = Math.max(0, Math.min(total - SPRINT_SIZE, curIdx - half));
      endIdx = Math.min(total, startIdx + SPRINT_SIZE);
    }
    const attrName = isDueStream ? 'data-hub-goto-due' : 'data-hub-goto-card';
    const qArr = cardsHubState.dueQueue || [];
    const jewels = [];
    for (let i = startIdx; i < endIdx; i++) {
      let cls = 'dot-jewel';
      const isPreReloadDone = isDueStream && i < 0;
      const isCur = !isPreReloadDone && i === curIdx;
      let isDone = false;
      if (isDueStream) {
        const it = !isPreReloadDone ? qArr[i] : null;
        isDone =
          isPreReloadDone ||
          Boolean(
            (it && (it.reviewed === true || it.answered === true)) ||
              (cardsHubState.reviewedDueIndices && cardsHubState.reviewedDueIndices[i])
          );
      } else {
        isDone = Boolean(cardsHubState.reviewedCardIndices && cardsHubState.reviewedCardIndices[i]);
      }
      cls += isDone ? ' done bead-done rating-easy' : ' future bead-future';
      if (isCur) cls += ' active bead-active-leading';
      const stepDisp = isDueStream ? i - startIdx + 1 : i + 1;
      const titleText = isPreReloadDone
        ? `Шаг ${stepDisp} из ${endIdx - startIdx} · Пройдено в этом спринте`
        : `Шаг ${stepDisp} из ${endIdx - startIdx} (Карточка ${i + 1})`;
      jewels.push(
        isPreReloadDone
          ? html`<span class="${cls}" aria-disabled="true" title="${titleText}"></span>`
          : html`<span class="${cls}"${safeAttr(attrName, i)} role="button" tabindex="0" title="${titleText}"></span>`
      );
    }
    renderHtml(necklace, joinHtml(jewels));
  }

  patchSrsHeaderProgressInPlace();
  return true;
}

export function patchPySkillCardInPlace() {
  if (pySkillViewState.sessionDone) return false;
  const cardEl = document.getElementById('srs-active-card');
  if (!cardEl) return false;
  const frontFace = cardEl.querySelector('.fc-card-front');
  const backFace = cardEl.querySelector('.fc-card-back');
  if (!frontFace || !backFace) return false;

  const activeF = pySkillViewState.fId;
  const deck = activeF && ALL_DECKS_COMBINED[activeF] ? ALL_DECKS_COMBINED[activeF] : { cards: [] };
  const cards = deck.cards || [];
  if (!cards.length) return false;

  const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];
  const qLen = curQueue.length > 0 ? curQueue.length : cards.length;
  const qPos = Math.max(0, Math.min(pySkillViewState.sessionPos || 0, Math.max(0, qLen - 1)));
  const curCardRealIdx = curQueue[qPos] !== undefined ? curQueue[qPos] : Math.min(qPos, Math.max(0, cards.length - 1));
  const curCard = cards[curCardRealIdx];
  if (!curCard) return false;

  const pyCardKey = activeF + ':' + curCardRealIdx;
  const pyRescueOpen = !!(pySkillViewState.rescueCardKey === pyCardKey || isCardRescuePrimed(pyCardKey));
  const pyRescueHTML = pyRescueOpen ? buildActiveRescueScaffoldHTML(curCard.a, curCard.q, pyCardKey) : '';
  const qHTML = formatCardQuestionHTML(curCard.q);
  const aHTML = formatCardAnswerHTML(curCard.a);

  resetCardFlipInstant(cardEl);

  renderHtml(
    frontFace,
    html`${buildFlashcardTopFrontHTML(pyCardKey, qPos, qLen, 'data-py-rescue-card', pyRescueOpen, true, false)}<div class="fc-card-body fc-q u-card-prompt-alt" id="srs-card-prompt">${trustedCodeHtml(qHTML)}</div>${pyRescueHTML ? trustedCodeHtml(pyRescueHTML) : ''}`
  );

  renderHtml(
    backFace,
    html`${buildFlashcardTopBackHTML(pyCardKey, qPos, qLen, 'data-py-flip-card', true, true, false)}<div class="fc-card-body u-card-pad-y"><div class="fc-q-sub c-fc-q-sub">${trustedCodeHtml(qHTML)}</div><div class="fc-divider c-fc-divider"></div><div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${trustedCodeHtml(aHTML)}</div></div>`
  );

  const cardBeadsEl = document.getElementById('py-card-quanta-beads');
  if (cardBeadsEl) {
    renderHtml(cardBeadsEl, buildPySkillCardBeadsHTML(qPos, qLen));
    cardBeadsEl.setAttribute('aria-label', `Карточка ${qPos + 1} из ${qLen}`);
  }

  void cardEl.offsetWidth;
  cardEl.classList.remove('srs-instant-reset');
  cardEl.style.removeProperty('transition');
  return true;
}

export function patchPySkillTheoryStepInPlace() {
  if (pySkillViewState === undefined || pySkillViewState.tab !== 'theory') return false;
  if (document.querySelector('.sprint-finish-celebration, .sprint-celebration-banner, .step-check-box')) return false;
  const feedContainer = document.getElementById('py-theory-text');
  if (!feedContainer) return false;
  const cardClean = feedContainer.closest ? feedContainer.closest('.srs-note-card-clean') : null;
  if (!cardClean) return false;
  const ctaBtn =
    cardClean.querySelector('.btn-dock-cta-single') ||
    document.querySelector(
      '.srs-note-fixed-dock .btn-dock-cta-single, .srs-action-dock-container .btn-dock-cta-single'
    );
  if (!ctaBtn) return false;

  const sk = ensurePySkillState(pySkillViewState.sid);
  const activeK = pySkillViewState.kId || (sk.kIds && sk.kIds[0]);
  if (!activeK) return false;
  const noteObj = ALL_NOTES_COMBINED[activeK]
    ? ALL_NOTES_COMBINED[activeK]
    : { id: activeK, title: activeK, steps: [{ title: activeK, html: '<p>Конспект загружается.</p>' }] };
  const steps = noteObj.steps || [];
  const stepIdx = Math.min(Math.max(0, Number(pySkillViewState.stepIdx) || 0), Math.max(0, steps.length - 1));
  const curStep = steps[stepIdx] || { title: noteObj.title, html: '' };

  const cleanStepTitle = (curStep.title || 'Шаг ' + (stepIdx + 1)).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
  const pureStepTitle = cleanStepTitle.replace(/^\d+[.)\s\-·•]+\s*/, '').trim();
  const cleanNoteTitle = (noteObj && noteObj.title ? noteObj.title : activeK).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();

  const chunks = getStepChunks(curStep, pureStepTitle);
  const totalChunks = chunks.length;
  const curChunkIdx = Math.min(Math.max(0, Number(pySkillViewState.chunkIdx) || 0), Math.max(0, totalChunks - 1));

  const titleText = pureStepTitle || cleanStepTitle || cleanNoteTitle;
  const h2El = cardClean.querySelector('h2 > span') || cardClean.querySelector('h2');
  if (h2El) {
    renderHtml(h2El, trustedCodeHtml(formatRichInlineText(titleText)));
  }

  renderHtml(
    feedContainer,
    joinHtml(
      chunks
        .slice(0, curChunkIdx + 1)
        .map(
          (ch, ci) =>
            html`<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'}" data-chunk-idx="${ci}">${trustedNoteHtml(ch)}</div>`
        )
    )
  );

  const isRead = Array.isArray(state.readNotes) ? state.readNotes.includes(activeK) : false;
  const topNecklace = document.getElementById('radar-dots-necklace');
  if (topNecklace) {
    topNecklace.querySelectorAll('.dot-jewel[data-py-select-k]').forEach((dot) => {
      {
        const dotK = dot.getAttribute('data-py-select-k');
        if (dotK !== activeK) return;
        dot.classList.toggle('done', isRead);
        dot.classList.toggle('bead-done', isRead);
        dot.classList.toggle('future', !isRead);
        dot.classList.toggle('bead-future', !isRead);
        dot.classList.add('active', 'bead-active-leading');
      }
    });
  }

  const dockWrap = ctaBtn.closest ? ctaBtn.closest('.srs-dock-action-wrapper') : null;
  const beadsContainer = document.getElementById('py-quanta-beads');
  if (steps.length > 1) {
    if (!beadsContainer && dockWrap) {
      const tpl = document.createElement('div');
      renderHtml(
        tpl,
        trustedNoteHtml(
          buildDockQuantaRowHTML({
            id: 'py-quanta-beads',
            ariaLabel: `Параграф ${stepIdx + 1} из ${steps.length}`,
            beadsHTML: buildPySkillTheoryBeadsHTML(steps, activeK, stepIdx, isRead),
          })
        )
      );
      dockWrap.prepend(...Array.from(tpl.childNodes));
    } else if (beadsContainer) {
      renderHtml(beadsContainer, buildPySkillTheoryBeadsHTML(steps, activeK, stepIdx, isRead));
      beadsContainer.setAttribute('aria-label', `Параграф ${stepIdx + 1} из ${steps.length}`);
    }
  } else if (beadsContainer) {
    const spacer = beadsContainer.closest ? beadsContainer.closest('.dock-quanta-spacer') : null;
    if (spacer) spacer.remove();
    else beadsContainer.remove();
  }

  ctaBtn.removeAttribute('data-chunk-more');
  ctaBtn.removeAttribute('data-py-next-step');
  ctaBtn.removeAttribute('data-py-finish-note');
  ctaBtn.removeAttribute('data-py-select-task');
  ctaBtn.removeAttribute('data-py-to-next-note');
  ctaBtn.removeAttribute('data-py-to-exam');

  const hasMoreChunks = curChunkIdx + 1 < totalChunks;
  let finishBtnText = 'Дальше';
  if (hasMoreChunks) {
    ctaBtn.setAttribute('data-chunk-more', 'py');
    finishBtnText = 'Дальше';
  } else if (stepIdx + 1 < steps.length) {
    ctaBtn.setAttribute('data-py-next-step', String(stepIdx + 1));
    finishBtnText = 'Следующий шаг';
  } else {
    const cta = getNoteCompletionCta(activeK, sk);
    ctaBtn.setAttribute(cta.attrName, cta.attrVal);
    finishBtnText = cta.text;
  }
  renderHtml(ctaBtn, html`<span>${finishBtnText}</span>`);

  const srStep = document.querySelector('.echelon-clean-meta .sr-only');
  if (srStep) {
    srStep.textContent = `Шаг ${stepIdx + 1}/${steps.length}`;
  }

  if (globalThis.window?.scrollY > 80 && 'scrollTo' in window) {
    window.scrollTo(0, 0);
  }
  return true;
}

/** @param {any} el */
export function followNoteChunkScroll(el) {
  if (!el || !globalThis.window || typeof window.scrollBy !== 'function') return;
  const runScroll = () => {
    if (!el || !el.isConnected) return;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const topPad = window.innerWidth <= 640 ? 72 : 84;
    let safeBottom = vh - 28;
    let targetBottom = rect.bottom + 24;

    const dock = document.querySelector('.srs-note-fixed-dock, .srs-action-dock, .sprint-actions-bar');
    if (dock) {
      const dockStyle = window.getComputedStyle(dock);
      const dockRect = dock.getBoundingClientRect();
      if (dockStyle.position === 'fixed' && dockRect.height > 0) {
        safeBottom = Math.max(topPad + 80, Math.min(vh, dockRect.top) - 16);
        targetBottom = rect.bottom + 16;
      } else if (
        dockRect.height > 0 &&
        dockRect.top >= rect.bottom - 8 &&
        dockRect.bottom - rect.top <= safeBottom - topPad
      ) {
        targetBottom = dockRect.bottom + 16;
      }
    }

    if (targetBottom > safeBottom) {
      const needBottom = targetBottom - safeBottom;
      const maxToKeepTop = Math.max(0, rect.top - topPad);
      const delta = Math.min(needBottom, maxToKeepTop);
      if (delta > 6) {
        const reduced =
          Boolean(globalThis.window?.matchMedia) && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollBy({ top: Math.round(delta), behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  };
  if ('requestAnimationFrame' in globalThis) {
    requestAnimationFrame(runScroll);
  } else {
    setTimeout(runScroll, 16);
  }
}

export function advancePracticeReviewNextTask() {
  const freshNext = collectDuePracticeTasksQueue(practiceReviewState.domain, false);
  if (freshNext.length > 0) {
    _loadPracticeReviewTaskAt(freshNext, 0, practiceReviewState.domain);
  } else {
    practiceReviewState.active = false;
    practiceReviewState.runStatus = null;
    practiceReviewState.queue = [];
  }
  renderNav();
  render();
}

export function advancePracticeHubNextTask() {
  const solvedMap = getIdeSolvedMap();
  const gapTaskIds = new Set();
  (state.diagnosticGaps || []).forEach((sid) => {
    {
      const sk = PY_SKILLS_BY_ID[sid];
      if (sk)
        (sk.taskIds || []).forEach((/** @type {any} */ tid) => {
          gapTaskIds.add(tid);
        });
    }
  });
  const pracEchFilter =
    practiceHubState.echelonFilter !== 'all' && practiceHubState.echelonFilter !== 'gaps'
      ? resolveEchelonId(practiceHubState.echelonFilter)
      : practiceHubState.echelonFilter;
  const filtered = IDE_TASKS.filter((t) => {
    if (pracEchFilter === 'gaps') {
      if (gapTaskIds.size > 0 && !gapTaskIds.has(t.id)) return false;
      if (gapTaskIds.size === 0 && getTaskEchelonId(t.id) !== 'start') return false;
    } else if (pracEchFilter !== 'all') {
      if (getTaskEchelonId(t.id) !== pracEchFilter) return false;
    }
    if (practiceHubState.tierFilter !== 'all' && t.tier !== practiceHubState.tierFilter) return false;
    const isPyCore = (t.id >= 240 && t.id <= 381) || String(t.topic).includes('Python Core');
    if (practiceHubState.catFilter === 'python' && !isPyCore) return false;
    if (practiceHubState.catFilter === 'backend' && isPyCore) return false;
    if (practiceHubState.statusFilter === 'solved' && solvedMap[t.id] !== 'solved') return false;
    if (practiceHubState.statusFilter === 'unsolved' && solvedMap[t.id] === 'solved') return false;
    if (practiceHubState.search) {
      const q = practiceHubState.search.toLowerCase();
      if (
        !String(t.id).includes(q) &&
        !t.title.toLowerCase().includes(q) &&
        !String(t.topic || '')
          .toLowerCase()
          .includes(q)
      )
        return false;
    }
    return true;
  });
  const curIdx = filtered.findIndex((t) => t.id === practiceHubState.taskId);
  if (curIdx >= 0 && curIdx + 1 < filtered.length) {
    const nextTask = filtered[curIdx + 1];
    practiceHubState.taskId = nextTask.id;
    practiceHubState.codeDraft = getIdeDraft(nextTask.id, nextTask.initialCode);
    practiceHubState.hintLevel = 0;
    practiceHubState.runStatus = null;
    practiceHubState.runOutput = '';
    practiceHubState.lastSrsResult = null;
  } else {
    practiceHubState.viewMode = 'catalog';
    practiceHubState.runStatus = null;
    practiceHubState.lastSrsResult = null;
  }
  savePracticeHubPosState();
  renderNav();
  render();
}

/** @param {any} explicitTid */
export function advancePySkillFromTask(explicitTid) {
  const tid = parseInt(explicitTid, 10);
  const sk = ensurePySkillState(pySkillViewState.sid);
  const kIds = sk.kIds || [];

  if (!isNaN(tid) && IDE_TASKS_BY_ID[tid] && tid !== pySkillViewState.taskId) {
    const nextTObj = IDE_TASKS_BY_ID[tid];
    pySkillViewState.tab = 'code';
    pySkillViewState.taskId = tid;
    pySkillViewState.codeDraft = nextTObj ? getIdeDraft(tid, nextTObj.initialCode) : '';
    pySkillViewState.hintLevel = 0;
    pySkillViewState.runStatus = null;
    pySkillViewState.runOutput = '';
    pySkillViewState.lastSrsResult = null;
    saveReadingPosition();
    renderNav();
    render();
    return;
  }

  const ownerKid = findOwnerNoteForTask
    ? findOwnerNoteForTask(pySkillViewState.taskId, sk) || pySkillViewState.kId
    : pySkillViewState.kId;
  const noteTasks = getMatchingTasksForNote(ownerKid, sk);
  const curTaskIdxInNote = pySkillViewState.taskId !== null ? noteTasks.indexOf(pySkillViewState.taskId) : -1;

  if (curTaskIdxInNote >= 0 && curTaskIdxInNote + 1 < noteTasks.length) {
    const nextTid = noteTasks[curTaskIdxInNote + 1];
    const nextTObj = IDE_TASKS_BY_ID[nextTid];
    pySkillViewState.tab = 'code';
    pySkillViewState.taskId = nextTid;
    pySkillViewState.codeDraft = nextTObj ? getIdeDraft(nextTid, nextTObj.initialCode) : '';
    pySkillViewState.hintLevel = 0;
    pySkillViewState.runStatus = null;
    pySkillViewState.runOutput = '';
    pySkillViewState.lastSrsResult = null;
    saveReadingPosition();
    renderNav();
    render();
    return;
  }

  const curKidx = kIds.indexOf(ownerKid);
  if (curKidx >= 0 && curKidx + 1 < kIds.length) {
    const nextKid = kIds[curKidx + 1];
    pySkillViewState.tab = 'theory';
    pySkillViewState.kId = nextKid;
    pySkillViewState.stepIdx = 0;
    pySkillViewState.chunkIdx = 0;
    pySkillViewState.sprintCelebration = null;
    pySkillViewState.runStatus = null;
    pySkillViewState.lastSrsResult = null;
    saveReadingPosition();
    renderNav();
    render();
    return;
  }

  pySkillViewState.tab = 'exam';
  pySkillViewState.sprintCelebration = null;
  pySkillViewState.runStatus = null;
  pySkillViewState.lastSrsResult = null;
  saveReadingPosition();
  renderNav();
  render();
}
