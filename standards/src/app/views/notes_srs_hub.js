import { NOTE_SRS_SCHEDULE } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { cardsHubState, state } from '../core/store.js';
import { findLinkedSkillAndDeckForNote } from '../domain/note_resolvers.js';
import { getNoteSpacedRepetitionStats, getNoteSrsInfo } from '../domain/note_srs.js';
import { resolveSrsNoteSessionContext } from '../domain/note_srs_sync.js';
import { getSpacedRepetitionStats, isNoteAllowedInSrsQueue } from '../domain/srs.js';
import { getNextSrsStream } from '../domain/srs_thermo.js';
import { ALL_NOTES_COMBINED, ALL_UNITS_COMBINED } from '../domain/tracks.js';
import { getEffectiveSkillTier } from '../domain/tracks_echelon_meta.js';
import { cleanStepTitle, cleanUnitTitle } from '../domain/tracks_utils.js';
import { buildDockQuantaRowHTML, buildSrsHeaderBarHTML, buildSrsNoteChunkBeadsHTML } from '../ui/beads_and_srs_ui.js';
import { decorateCodeBlocksWithRunBtn, getStepChunks, normalizeHeadingForCompare } from '../ui/chunking.js';
import { formatRichInlineText } from '../ui/code_format.js';

/**
 * @param {string} headerBarHTML
 * @param {import('../types.d.ts').NoteSrsStatsObj} stats
 */
function renderNotesSrsEmptyHTML(headerBarHTML, stats) {
  const nextSrsAfterNotes = getNextSrsStream('notes');
  const notesDonePrimaryHref = nextSrsAfterNotes ? nextSrsAfterNotes.href : '#/path';
  const notesDonePrimaryText = nextSrsAfterNotes ? nextSrsAfterNotes.nextLabel : 'К следующему уроку на Пути';
  return `
    <div class="container cards-hub-container u-note-shell">
      ${headerBarHTML}
      <div class="card srs-empty-glow-card srs-zen-rest-screen c-zen-rest-card">
        <div class="c-zen-spark">✨</div>
        <div class="c-zen-pill-tag">Точечный разбор ошибок</div>
        <h2 class="nsh-empty-title">Параграфов на разбор ошибок нет</h2>
        <p class="nsh-empty-desc">
          Конспекты не повторяются целиком по таймеру – сюда автоматически попадают только конкретные параграфы по ошибкам в карточках или задачах.
        </p>
        <div class="u-flex u-gap-10 u-justify-center u-mb-24 u-wrap">
          <span class="cocoon-pill">📖 Прочитано: <b>${stats.totalRead || 0} консп.</b></span>
          <span class="cocoon-pill">🔥 Стрик: <b>${state.streak || 1} дн</b></span>
        </div>
        <div class="u-row-center u-gap-12 u-wrap">
          <a href="${notesDonePrimaryHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta nsh-link-cap">${escapeHtmlStr(notesDonePrimaryText)}</a>
          <a href="#/srs" class="btn btn-ghost srs-notes-btn nsh-link-primary">К плану на день</a>
        </div>
      </div>
    </div>`;
}

/**
 * @param {import('../types.d.ts').NoteSrsInfoObj} curItem
 * @param {import('../types.d.ts').NotesSrsActionOpts} opts
 */
function buildNotesSrsActionAreaHTML(curItem, opts) {
  const {
    isCompleted,
    hasMoreChunks,
    isLastStep,
    isFocusedNoteMode,
    nextFocusStepIdx,
    sIdx,
    isFullMode,
    curChunkIdx,
    totalChunks,
  } = opts;
  if (isCompleted) {
    return `
      <div class="finish-rating-panel nsh-narrow-col">
        <div class="fc-rate-row note-rate-row rating-buttons-grid u-grid-3">
          <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again u-rate-btn-fail" data-srs-note-reset="${curItem.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Сложно</span>
          </button>
          <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good u-rate-btn-ok" data-srs-note-pass="${curItem.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Нормально</span>
          </button>
          <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy c-btn-easy" data-srs-note-easy="${curItem.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Легко</span>
          </button>
        </div>
      </div>
    `;
  }
  let finishBtnAttr = 'data-srs-note-finish="1"';
  let finishBtnText = 'Дальше';
  if (hasMoreChunks) {
    finishBtnAttr = 'data-srs-note-chunk-more="1"';
  } else if (!isLastStep) {
    const targetNextStep = isFocusedNoteMode ? nextFocusStepIdx : sIdx + 1;
    finishBtnAttr = `data-srs-note-next-step="${targetNextStep}"`;
    finishBtnText = isFocusedNoteMode ? 'К следующему параграфу' : 'Следующий шаг';
  }
  const srsChunkBeadsRowHTML = !isFullMode
    ? buildDockQuantaRowHTML({
        id: 'srs-note-quanta-beads',
        ariaLabel: `Часть ${curChunkIdx + 1} из ${totalChunks}`,
        beadsHTML: buildSrsNoteChunkBeadsHTML(curChunkIdx, totalChunks),
      })
    : '';
  return `
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${srsChunkBeadsRowHTML}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${finishBtnAttr}>
        <span>${finishBtnText}</span>
      </button>
    </div>
  `;
}

/**
 * @param {import('../types.d.ts').NoteSrsInfoObj} curItem
 * @param {import('../types.d.ts').NoteStepObj[]} steps
 * @param {number[]} activeStepIndices
 * @param {number} activePos
 * @param {number} sIdx
 * @param {boolean} isFocusedNoteMode
 */
function buildNotesSrsFloatingBeadsHTML(curItem, steps, activeStepIndices, activePos, sIdx, isFocusedNoteMode) {
  const displayIndices = activeStepIndices.length > 0 ? activeStepIndices : [0];
  const totalSrsSteps = Math.max(1, displayIndices.length);
  const curSrsPos = Math.min(Math.max(0, activePos), totalSrsSteps - 1);
  let startPos = 0;
  let endPos = totalSrsSteps;
  if (totalSrsSteps > 8) {
    startPos = Math.max(0, Math.min(curSrsPos - 3, totalSrsSteps - 7));
    endPos = startPos + 7;
  }
  const noteKey = curItem?.noteId ? curItem.noteId : cardsHubState.forcedNoteId || 'note';
  const beadsHTML = [];
  for (let pos = startPos; pos < endPos; pos++) {
    const idx = displayIndices[pos];
    let cls = 'dot-jewel';
    const isNoteStepDone = Boolean(
      cardsHubState.reviewedNoteSteps?.[`${noteKey}:${idx}`] ||
        (!isFocusedNoteMode && state.completedNoteSteps && state.completedNoteSteps[`${noteKey}:${idx}`]) ||
        pos < curSrsPos
    );
    cls += isNoteStepDone ? ' done bead-done rating-easy' : ' future bead-future';
    if (idx === sIdx) cls += ' active bead-active-leading';
    const isEdge =
      totalSrsSteps > 8 && ((pos === startPos && startPos > 0) || (pos === endPos - 1 && endPos < totalSrsSteps));
    if (isEdge) cls += ' dot-jewel--edge';
    const st = steps[idx] || { title: '' };
    const stTitle = String(st.pureTitle || st.title || 'Шаг ' + (idx + 1))
      .replace(/^К-\d+\s*[:·•-]/i, '')
      .replace(/`([^`]*)`/g, '$1')
      .replace(/\$([^$]*)\$/g, '$1')
      .trim();
    beadsHTML.push(
      `<span class="${cls}" data-srs-note-step="${idx}" role="button" tabindex="0" title="${escapeHtmlStr(stTitle)}"></span>`
    );
  }
  return `
    <div class="srs-deck-beads-bar srs-beads-pure-floating nsh-center-stack">
      <div class="srs-beads-necklace fc-beads-necklace u-stage-dots">
        ${beadsHTML.join('')}
      </div>
    </div>
  `;
}

/**
 * @param {import('../types.d.ts').NoteStepObj[]} steps
 * @param {import('../types.d.ts').NoteRemediationContext} remCtx
 */
function buildNotesSrsFullModeBodyHTML(steps, remCtx) {
  const inner = steps
    .map((st, i) => {
      const sTitle = (st.title || '').replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
      let sHtml = decorateCodeBlocksWithRunBtn(st.html || '');
      const sTitleNorm = normalizeHeadingForCompare(sTitle);
      if (sTitleNorm) {
        sHtml = sHtml
          .replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i, (m, innerH) => {
            const plain = normalizeHeadingForCompare(innerH);
            if (
              plain &&
              (plain === sTitleNorm ||
                plain.includes(sTitleNorm) ||
                sTitleNorm.includes(plain) ||
                (Math.min(plain.length, sTitleNorm.length) >= 4 && plain.slice(0, 15) === sTitleNorm.slice(0, 15)))
            ) {
              return '';
            }
            return m;
          })
          .trim();
      }
      const isFocusStepInFull = Array.isArray(remCtx.focusSteps) && remCtx.focusSteps.includes(i);
      return `
        <div class="${isFocusStepInFull ? 'ide-note-focus-step ' : ''}c-note-step-block${i < steps.length - 1 ? ' c-note-step-block--sep' : ''}">
          ${
            sTitle
              ? `<h4 class="nsh-sub-heading">${formatRichInlineText(
                  sTitle
                    .replace(/^[✦✧★\s]+/g, '')
                    .replace(/[✦✧★]/g, '')
                    .trim()
                )}${isFocusStepInFull ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</h4>`
              : ''
          }
          <div class="lesson-theory nsh-prose-text">${sHtml}</div>
        </div>`;
    })
    .join('');
  return `<div class="note-review-body nsh-prose-copy">${inner}</div>`;
}

/**
 * @param {import('../types.d.ts').NoteSrsInfoObj} curItem
 * @param {string} cleanTitle
 * @param {import('../types.d.ts').NoteRemediationContext} remCtx
 * @param {import('../types.d.ts').NotesSrsTopMetaOpts} opts
 */
function buildNotesSrsTopMetaHTML(curItem, cleanTitle, remCtx, opts) {
  const { hasFocusTarget, isFocusedNoteMode, sIdx, steps, activeStepIndices, activePos, forcedId } = opts;
  const linkedSkill = findLinkedSkillAndDeckForNote(curItem.noteId).skill;
  const rawTopicTitle = linkedSkill?.title || cleanTitle.split(/[:·•-]/)[0] || cleanTitle;
  const topicTitle = rawTopicTitle
    .replace(/^К-\d+\s*[:·•-]/i, '')
    .replace(/^(?:🗺️|⚙️|[🐍🚀🌐📊])+\s*/u, '')
    .replace(/\s*\([^)]*\)\s*$/, '')
    .trim();
  const linkedUnit = linkedSkill
    ? ALL_UNITS_COMBINED.find((u) => u.id === linkedSkill.unitId) ||
      (linkedSkill.unitId
        ? { id: linkedSkill.unitId, title: linkedSkill.unitTitle || linkedSkill.title, name: '', tier: 1 }
        : null)
    : null;
  const rawLessonTitle =
    (linkedUnit && (linkedUnit.title || linkedUnit.name)) ||
    (linkedSkill && (linkedSkill.unitTitle || linkedSkill.title)) ||
    rawTopicTitle;
  const displayLessonTitle = cleanUnitTitle(linkedUnit ? linkedUnit.id : null, rawLessonTitle) || topicTitle;
  const effTier = linkedSkill ? getEffectiveSkillTier(linkedSkill.id) : linkedUnit?.tier ? linkedUnit.tier : 1;
  const echelonLabel = `Эшелон ${effTier}`;
  const noteShieldSvg =
    '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const focusReasonText =
    remCtx.reason === 'task'
      ? 'после ошибки в задаче'
      : remCtx.reason === 'card'
        ? remCtx.failedCardsCount > 1
          ? 'после ошибок в карточках'
          : 'после ошибки в карточке'
        : remCtx.reason === 'mixed'
          ? 'после ошибок в карточках и задачах'
          : remCtx.reason === 'forced_card'
            ? 'по текущей карточке'
            : 'целевой параграф';
  const focusMetaStripHTML = hasFocusTarget
    ? `
      <div class="srs-note-focus-strip nsh-tools-row" data-srs-focus-mode="${isFocusedNoteMode ? 'paragraph' : 'full'}">
        <span class="ide-note-focus-badge nsh-flush-left">
          ${
            isFocusedNoteMode
              ? `Параграф ${sIdx + 1} из ${steps.length}${activeStepIndices.length > 1 ? ` · ${activePos + 1} из ${activeStepIndices.length}` : ''} · ${focusReasonText}`
              : 'Весь конспект · нужный параграф отмечен ниже'
          }
        </span>
        <button type="button" class="btn btn-ghost srs-note-toggle-scope-btn c-note-scope-btn" data-srs-note-toggle-full>
          ${isFocusedNoteMode ? 'Весь конспект' : 'Только нужный параграф'}
        </button>
      </div>`
    : '';
  return `
    <div class="srs-note-top-row nsh-top-bar">
      <nav class="srs-note-breadcrumbs nsh-crumb-bar" aria-label="Путь конспекта">
        <a href="#/path" class="srs-breadcrumb-track nsh-crumb-pill" title="К юнитам">${noteShieldSvg}<span>${escapeHtmlStr(echelonLabel)}</span></a>
        <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
        ${
          displayLessonTitle && displayLessonTitle !== cleanTitle
            ? `<a href="#/path" class="srs-breadcrumb-topic nsh-crumb-ink" title="К юнитам: ${escapeHtmlStr(displayLessonTitle)}">${escapeHtmlStr(displayLessonTitle)}</a><span class="srs-breadcrumb-sep u-crumb-sep">/</span>`
            : ''
        }
        <span class="srs-breadcrumb-skill nsh-crumb-emerald" title="${escapeHtmlStr(cleanTitle)}">${escapeHtmlStr(cleanStepTitle(cleanTitle) || cleanTitle)}</span>
      </nav>
      ${
        forcedId
          ? `<div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0"><button type="button" class="btn btn-ghost srs-return-to-card-btn c-note-return-btn" data-srs-exit-force-note title="Вернуться к текущей карточке">← К карточке</button></div>`
          : ''
      }
    </div>
    ${focusMetaStripHTML}`;
}

/** @param {string} forcedId */
function buildForcedNoteItem(forcedId) {
  const base = getNoteSrsInfo(forcedId) || {
    noteId: forcedId,
    step: 0,
    interval: 1,
    nextInterval: 3,
    jumpInterval: 7,
    dueDate: '',
    daysDiff: 0,
    reviewCount: 0,
    mastered: false,
    isDue: true,
  };
  return Object.assign({}, base, {
    title: (ALL_NOTES_COMBINED[forcedId].title || forcedId).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim(),
    noteObj: ALL_NOTES_COMBINED[forcedId],
  });
}

/** @param {import('../types.d.ts').NoteSrsStatsObj} [noteSrsStats] */
export function viewNotesSrsHub(noteSrsStats) {
  const stats = noteSrsStats || getNoteSpacedRepetitionStats();
  const srsGlobalStats = getSpacedRepetitionStats();
  const dueQueue = (stats.dueNotes || []).filter(
    (/** @type {import('../types.d.ts').NoteSrsInfoObj} */ item) => item && isNoteAllowedInSrsQueue(item.noteId)
  );
  const forcedId =
    cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId] ? cardsHubState.forcedNoteId : null;
  const activeQueue = forcedId ? [buildForcedNoteItem(forcedId)] : dueQueue;
  const qLen = activeQueue.length;
  if (typeof cardsHubState.notePos !== 'number') cardsHubState.notePos = 0;
  const notePos = forcedId ? 0 : Math.min(cardsHubState.notePos, Math.max(0, qLen - 1));
  const curItem = qLen > 0 && notePos < qLen ? activeQueue[notePos] : null;
  const isFullMode = !!cardsHubState.noteFullMode;
  const curNote = curItem?.noteObj || { title: '', steps: [] };
  const cleanTitle = curItem?.title ? curItem.title : 'Конспект теории';
  const sessionCtx = curItem
    ? resolveSrsNoteSessionContext(curItem, curNote, isFullMode, forcedId)
    : {
        steps:
          curNote.steps && curNote.steps.length > 0
            ? curNote.steps
            : [{ title: cleanTitle, html: '<p>Конспект готов к повторению.</p>' }],
        remCtx: { focusSteps: [], errorRatio: 0, deckSize: 0, reason: '' },
        hasFocusTarget: false,
        isFocusedNoteMode: false,
        activeStepIndices: [0],
        sIdx: 0,
        activePos: 0,
        prevStepIdx: -1,
        nextStepIdx: -1,
        isLastStep: true,
      };
  const curIntervalDays = curItem
    ? NOTE_SRS_SCHEDULE[Math.min(curItem.step || 0, NOTE_SRS_SCHEDULE.length - 1)] || 1
    : null;
  const headerBarHTML = String(
    buildSrsHeaderBarHTML('notes', srsGlobalStats.dueTodayCardsCount || 0, stats.dueCount || 0, {
      current: notePos,
      total: qLen,
      isForced: !!forcedId,
      intervalDays: curIntervalDays,
      isFullMode,
      hasFocusTarget: sessionCtx.hasFocusTarget,
    })
  );
  if (qLen === 0 || notePos >= qLen || !curItem) {
    return renderNotesSrsEmptyHTML(headerBarHTML, stats);
  }
  const { steps, remCtx, hasFocusTarget, isFocusedNoteMode, activeStepIndices } = sessionCtx;
  const normRemCtx = {
    failedTasksCount: 0,
    failedCardsCount: 0,
    partialCardsCount: 0,
    ...remCtx,
  };
  const focusNoteIdentity =
    forcedId && cardsHubState.forcedCardKey ? `${forcedId}:${cardsHubState.forcedCardKey}` : curItem.noteId;
  if (
    isFocusedNoteMode &&
    (cardsHubState._autoFocusedNoteId !== focusNoteIdentity ||
      activeStepIndices.indexOf(Number(cardsHubState.noteStepIdx)) === -1)
  ) {
    cardsHubState._autoFocusedNoteId = focusNoteIdentity;
    cardsHubState.noteStepIdx = activeStepIndices[0];
    cardsHubState.noteChunkIdx = 0;
    cardsHubState.noteCompleted = false;
  }
  const sIdx = isFocusedNoteMode
    ? activeStepIndices.indexOf(Number(cardsHubState.noteStepIdx)) !== -1
      ? Number(cardsHubState.noteStepIdx)
      : activeStepIndices[0]
    : Math.min(Math.max(0, Number(cardsHubState.noteStepIdx) || 0), steps.length - 1);
  const curStep = steps[sIdx] || steps[0];
  const activePos = Math.max(0, activeStepIndices.indexOf(sIdx));
  const nextFocusStepIdx = activePos + 1 < activeStepIndices.length ? activeStepIndices[activePos + 1] : -1;
  const cleanStepTitle = (curStep.title || 'Шаг ' + (sIdx + 1))
    .replace(/^К-\d+\s*[:·•-]/i, '')
    .replace(/[✦✧★]/g, '')
    .trim();
  const pureStepTitle = cleanStepTitle.replace(/^\d+[.)\s\-·•]+\s*/, '').trim();
  const chunks = getStepChunks(curStep, pureStepTitle);
  const totalChunks = Math.max(1, chunks.length);
  const curChunkIdx = Math.min(Math.max(0, Number(cardsHubState.noteChunkIdx) || 0), totalChunks - 1);
  const hasMoreChunks = curChunkIdx + 1 < totalChunks;
  const isLastStep = isFocusedNoteMode ? nextFocusStepIdx < 0 : sIdx + 1 >= steps.length;
  const isCompleted = isFullMode || (Boolean(cardsHubState.noteCompleted) && isLastStep);
  const actionAreaHTML = buildNotesSrsActionAreaHTML(curItem, {
    isCompleted,
    hasMoreChunks,
    isLastStep,
    isFocusedNoteMode,
    nextFocusStepIdx,
    sIdx,
    isFullMode,
    curChunkIdx,
    totalChunks,
  });
  const titleRawText = (!isFullMode ? pureStepTitle || cleanTitle : cleanTitle).trim();
  const titleFormattedHTML = `<span class="nsh-title-strong">${formatRichInlineText(titleRawText)}</span>`;
  const topMetaHTML = buildNotesSrsTopMetaHTML(curItem, cleanTitle, normRemCtx, {
    hasFocusTarget,
    isFocusedNoteMode,
    sIdx,
    steps,
    activeStepIndices,
    activePos,
    forcedId,
  });
  const bodyContentHTML = isFullMode
    ? buildNotesSrsFullModeBodyHTML(steps, normRemCtx)
    : `
      <div class="scroll-feed feed-container nsh-card-col" id="srs-note-feed">
        ${chunks
          .slice(0, curChunkIdx + 1)
          .map(
            (ch, ci) =>
              `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory u-overflow-visible" data-chunk-idx="${ci}">${decorateCodeBlocksWithRunBtn(ch || '')}</div>`
          )
          .join('')}
      </div>`;
  return `
  <div class="container srs-notes-container u-mw-760 u-mx-auto u-w-full u-box">
    ${headerBarHTML}
    ${!isFullMode ? buildNotesSrsFloatingBeadsHTML(curItem, steps, activeStepIndices, activePos, sIdx, isFocusedNoteMode) : ''}
    <main class="srs-card-stage u-stage-shell">
      <div class="srs-note-card">
        ${topMetaHTML}
        <h2 class="srs-note-step-title nsh-block-gap">${titleFormattedHTML}</h2>
        <div class="note-canvas-body nsh-prose-body" id="srs-note-text">${bodyContentHTML}</div>
      </div>
    </main>
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${actionAreaHTML}
    </footer>
  </div>`;
}
