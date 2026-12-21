import { escapeHtmlStr } from '../core/html.js';
import { getIdeSolvedMap } from '../core/persistence.js';
import { IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { pySkillViewState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { getEchelonProgress } from '../domain/echelons.js';
import { ensurePySkillState } from '../domain/lesson_engine.js';
import { getSkillBeadsPlan } from '../domain/note_matching.js';
import {
  findOwnerNoteForTask,
  getMatchingDecksForNote,
  getMatchingTasksForNote,
  isDeckCompleted,
} from '../domain/note_srs.js';
import { isCardRescuePrimed } from '../domain/srs_thermo.js';
import { getRouteBeadsMaxWindow } from '../domain/tech_interview_lessons.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_UNITS_COMBINED,
  getCleanSkillTids,
  getTrackForSkill,
  getUnitCompletionSummary,
} from '../domain/tracks.js';
import { getEffectiveSkillTier } from '../domain/tracks_echelon_meta.js';
import { cleanUnitTitle, getCleanSkillFids } from '../domain/tracks_utils.js';
import {
  buildDockQuantaRowHTML,
  buildFlashcardTopFrontHTML,
  buildNoteParagraphBeadsRowHTML,
  buildPySkillCardBeadsHTML,
  buildSrsRatingDockHTML,
  buildThermoProgressTrackHTML,
} from '../ui/beads_and_srs_ui.js';
import { buildActiveRescueScaffoldHTML, formatCardAnswerHTML } from '../ui/card_answer_format.js';
import { decorateCodeBlocksWithRunBtn, getStepChunks } from '../ui/chunking.js';
import { formatCardQuestionHTML, formatRichInlineText } from '../ui/code_format.js';
import { buildSprintFinishCelebrationHTML } from '../ui/zen_ide.js';
import { buildSocraticHintsForTask, buildUnifiedZenIdeHTML, getNoteCompletionCta } from '../ui/zen_ide_shell.js';
import { buildFlashcardTopBackHTML } from './cards_hub.js';
import { findOwnerNoteForDeck } from './python_mastery.js';
import { buildMockBeadsBarHTML } from './tech_interview_tasks_view.js';

function buildPySkillNecklaceHTML(sk, activeK, activeF, activeTid, cleanUnitTitleVal, solvedMap, beadsPlan) {
  const necklaceMeta = [];
  let activeBeadIdx = 0;

  beadsPlan.forEach((cluster) => {
    const kId = cluster.kId;
    const clusterNote = ALL_NOTES_COMBINED[kId] || { title: kId };
    const isWholeNoteDone = state.readNotes.includes(kId);
    const isNoteActive = pySkillViewState.tab === 'theory' && kId === activeK;
    const cleanClusterNoteTitle =
      String(clusterNote.title || kId)
        .replace(/^К-\d+\s*[:·•-]\s*/i, '')
        .replace(/`/g, '')
        .trim() || kId;
    if (isNoteActive) activeBeadIdx = necklaceMeta.length;
    necklaceMeta.push({
      isActive: isNoteActive,
      isDone: isWholeNoteDone,
      title: `Конспект: ${cleanClusterNoteTitle}`,
      attrs: `data-py-select-k="${kId}" data-py-skill-id="${sk.id}"`,
    });

    (cluster.deckIds || []).forEach((fid) => {
      const d = ALL_DECKS_COMBINED[fid] || {};
      const isCardDone = isDeckCompleted(fid);
      const isCardActive = pySkillViewState.tab === 'cards' && activeF === fid;
      const cleanDeckTitle = (d.title || fid)
        .replace(/^Ф-\d+\s*[:·•-]\s*/i, '')
        .replace(/`/g, '')
        .trim();
      if (isCardActive) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isCardActive,
        isDone: isCardDone,
        extraCls: 'dot-card',
        title: `Карточки: ${cleanDeckTitle}`,
        attrs: `data-py-select-f="${fid}"`,
      });
    });

    (cluster.taskIds || []).forEach((tid, localIdx) => {
      const t = IDE_TASKS_BY_ID[tid] || {};
      const isTaskDone = solvedMap[tid] === 'solved' || solvedMap[String(tid)] === 'solved';
      const isTaskActive = pySkillViewState.tab === 'code' && String(activeTid) === String(tid);
      const cleanTaskTitle = String(t.title || 'Задание ' + (localIdx + 1))
        .replace(/`/g, '')
        .trim();
      if (isTaskActive) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isTaskActive,
        isDone: isTaskDone,
        title: `Практика: ${cleanTaskTitle}`,
        attrs: `data-py-select-task="${tid}"`,
      });
    });
  });

  if (pySkillViewState.tab === 'exam') {
    const examDone = (state.passedUnitTests || []).includes(sk.unitId);
    activeBeadIdx = necklaceMeta.length;
    necklaceMeta.push({
      isActive: true,
      isDone: examDone,
      extraCls: 'milestone',
      title: `Рубежный зачёт: ${cleanUnitTitleVal}`,
      attrs: `data-py-select-exam="${sk.unitId}"`,
    });
  }

  return buildMockBeadsBarHTML(necklaceMeta, activeBeadIdx, getRouteBeadsMaxWindow(), 'radar-dots-necklace');
}

function buildPySkillHeaderAndEyebrowHTML(
  sk,
  curEchTier,
  displayEchPct,
  dotsNecklaceHTML,
  cleanUnitTitleVal,
  activeItemTitle
) {
  const lessonBarBg = isLightThemeActive()
    ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)'
    : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';

  const srsHeaderHTML = `
    <header class="srs-unified-header-bar u-plat-15">
      <div class="srs-header-left-spacer" style="width:28px;height:28px;display:none;flex-shrink:0;"></div>

      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge">
          <span class="srs-live-status-dot"></span>
          <span class="srs-header-mode-label">Урок курса</span>
        </span>
      </div>

      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <a href="#/path" class="srs-header-close-btn" style="width:30px;height:30px;min-width:30px;min-height:30px;padding:0;border-radius:50%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-top:1px solid rgba(255,255,255,0.20);color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;font-size:0.78rem;text-decoration:none;box-sizing:border-box;transition:all .15s ease;" title="Закрыть (На Путь)" aria-label="Закрыть (На Путь)">✕</a>
      </div>

      ${buildThermoProgressTrackHTML(displayEchPct, lessonBarBg, { echelon: true, title: `Прогресс эшелона: ${displayEchPct}%` })}
    </header>
  `;

  const lessonShieldSvg =
    '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const lessonEchelonLabel = `Эшелон ${curEchTier || 1}`;
  const rawSkillTitle = String(sk.title || sk.name || '')
    .replace(/^[\d.]+\s*[:·•-]?\s*/, '')
    .trim();
  const mSkillParen = rawSkillTitle.match(/^(.*?)\s*\((.*?)\)$/);
  const cleanSkillTitleVal = mSkillParen && mSkillParen[1].trim() ? mSkillParen[1].trim() : rawSkillTitle;
  const breadcrumbParentTitle =
    pySkillViewState.tab === 'exam' ? cleanUnitTitleVal : cleanSkillTitleVal || cleanUnitTitleVal;
  const cleanItemBreadcrumb = (activeItemTitle.split(/\s*[·•–—]\s*|:\s+/)[0] || activeItemTitle).trim();
  const showUnitInBreadcrumb = Boolean(
    breadcrumbParentTitle && breadcrumbParentTitle !== activeItemTitle && breadcrumbParentTitle !== cleanItemBreadcrumb
  );
  const eyebrowDotsHTML = `
    <div class="topic-eyebrow-track" style="max-width:100%;margin:14px 0 8px;padding:0;">
      <div style="display:flex;flex-direction:column;gap:16px;width:100%;">
        <div style="display:flex;justify-content:center;width:100%;">
          ${dotsNecklaceHTML}
        </div>
        <nav class="srs-note-breadcrumbs" aria-label="Путь урока" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;flex:1 1 auto;font-family:var(--font-d, 'Onest', sans-serif);font-size:0.78rem;line-height:1.4;white-space:normal;overflow:visible;letter-spacing:-0.01em;margin:0;padding:0;">
          <a href="#/path" class="srs-breadcrumb-track u-plat-07" title="На Путь обучения">${lessonShieldSvg}<span>${escapeHtmlStr(lessonEchelonLabel)}</span></a>
          <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          ${
            showUnitInBreadcrumb
              ? `
            <a href="#/path" class="srs-breadcrumb-topic u-plat-08" title="На Путь обучения: ${escapeHtmlStr(breadcrumbParentTitle)}">${escapeHtmlStr(breadcrumbParentTitle)}</a>
            <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          `
              : ''
          }
          <span class="srs-breadcrumb-skill u-plat-09" title="${escapeHtmlStr(activeItemTitle)}">${escapeHtmlStr(cleanItemBreadcrumb)}</span>
        </nav>
      </div>
    </div>`;

  return { srsHeaderHTML, eyebrowDotsHTML };
}

function renderPySkillTheoryTab(
  sk,
  activeK,
  noteObj,
  steps,
  stepIdx,
  pureStepTitle,
  cleanStepTitle,
  chunks,
  curChunkIdx
) {
  const isRead = state.readNotes.includes(activeK);
  const feedHTML =
    `<div class="scroll-feed lesson-theory" id="py-theory-text">` +
    chunks
      .slice(0, curChunkIdx + 1)
      .map(
        (ch, ci) =>
          `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'}" data-chunk-idx="${ci}">${ch}</div>`
      )
      .join('') +
    `</div>`;

  const hasMoreChunks = curChunkIdx + 1 < chunks.length;
  let finishBtnAttr = '';
  let finishBtnText = 'Дальше';
  if (hasMoreChunks) {
    finishBtnAttr = 'data-chunk-more="py"';
    finishBtnText = 'Дальше';
  } else if (stepIdx + 1 < steps.length) {
    finishBtnAttr = `data-py-next-step="${stepIdx + 1}"`;
    finishBtnText = 'Следующий шаг';
  } else {
    const cta = getNoteCompletionCta(activeK, sk);
    finishBtnAttr = `${cta.attrName}="${cta.attrVal}"`;
    finishBtnText = cta.text;
  }

  const theoryBeadsRowHTML = buildNoteParagraphBeadsRowHTML({
    id: 'py-quanta-beads',
    items: steps,
    currentIdx: stepIdx,
    jumpAttr: 'data-py-jump-step',
    isDoneAt: (i) => Boolean(isRead || (state.completedNoteSteps && state.completedNoteSteps[`${activeK}:${i}`])),
  });

  const primaryActionHTML = `
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${theoryBeadsRowHTML}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${finishBtnAttr}>
        <span>${finishBtnText}</span>
      </button>
    </div>`;

  const cleanNoteTitle = (noteObj && noteObj.title ? noteObj.title : activeK).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();

  const bodyHTML = `
    <main class="srs-card-stage srs-stage-seamless u-stage-shell">
      <div class="srs-note-content-area srs-note-card-clean" style="width:100%;background:transparent;border:none;box-shadow:none;padding:0;">
        <h2 style="font-size:1.42rem;font-weight:800;color:var(--ink);letter-spacing:-0.02em;margin:0 0 16px;line-height:1.35;text-align:left;">
          <span style="color:var(--ink);font-weight:800;letter-spacing:-0.02em;">${formatRichInlineText(pureStepTitle || cleanStepTitle || cleanNoteTitle)}</span>
        </h2>

        ${feedHTML}
      </div>
    </main>`;
  const theoryFixedDockHTML = `
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${primaryActionHTML}
    </footer>`;

  return { bodyHTML, theoryFixedDockHTML };
}

function syncPySkillCardSession(sk, activeF, cards) {
  if (
    pySkillViewState.sessionFid === activeF &&
    Array.isArray(pySkillViewState.sessionQueue) &&
    pySkillViewState.sessionQueueOriginalLen === cards.length
  ) {
    return;
  }
  const saved = (state.readingPositions && state.readingPositions[sk.id]) || {};
  const savedDeckInfo = (saved.deckPositions && saved.deckPositions[activeF]) || {};
  const savedCardPos =
    typeof savedDeckInfo.sessionPos === 'number'
      ? savedDeckInfo.sessionPos
      : saved.fId === activeF && typeof saved.sessionPos === 'number'
        ? saved.sessionPos
        : saved.fId === activeF && typeof saved.cardIdx === 'number'
          ? saved.cardIdx
          : pySkillViewState.sessionFid === activeF && typeof pySkillViewState.sessionPos === 'number'
            ? pySkillViewState.sessionPos
            : 0;

  const isDone =
    typeof savedDeckInfo.sessionDone === 'boolean'
      ? savedDeckInfo.sessionDone
      : saved.fId === activeF && !!saved.sessionDone;

  pySkillViewState.sessionFid = activeF;
  pySkillViewState.sessionQueue = cards.map((_, i) => i);
  pySkillViewState.sessionQueueOriginalLen = cards.length;
  pySkillViewState.sessionRescuedMap = {};
  pySkillViewState.sessionPos = isDone
    ? cards.length
    : Math.max(0, Math.min(savedCardPos, Math.max(0, cards.length - 1)));
  pySkillViewState.cardIdx = pySkillViewState.sessionPos;
  pySkillViewState.sessionRepeats =
    typeof savedDeckInfo.sessionRepeats === 'number'
      ? savedDeckInfo.sessionRepeats
      : saved.fId === activeF && saved.sessionRepeats
        ? saved.sessionRepeats
        : pySkillViewState.sessionRepeats || 0;
  pySkillViewState.sessionLearned =
    typeof savedDeckInfo.sessionLearned === 'number'
      ? savedDeckInfo.sessionLearned
      : saved.fId === activeF && saved.sessionLearned
        ? saved.sessionLearned
        : pySkillViewState.sessionLearned || 0;
  pySkillViewState.sessionDone = !!isDone;
  pySkillViewState.cardFlipped = false;
}

function renderPySkillCardsDoneHTML(sk, activeF, cards, beadsPlan, tIds) {
  const ownerKid = findOwnerNoteForDeck(activeF, sk) || pySkillViewState.kId || (sk.kIds && sk.kIds[0]) || null;
  const curClusterCards = beadsPlan.find((c) => c.kId === ownerKid);
  const noteDecks = curClusterCards ? curClusterCards.deckIds : getMatchingDecksForNote(ownerKid, sk);
  const curDeckInNoteIdx = noteDecks.indexOf(activeF);
  const hasNextDeckInNote = curDeckInNoteIdx >= 0 && curDeckInNoteIdx + 1 < noteDecks.length;

  let nextActionBtnText = '';
  let nextActionAttr = '';
  if (hasNextDeckInNote) {
    const nextFid = noteDecks[curDeckInNoteIdx + 1];
    const nextDeckObj = ALL_DECKS_COMBINED[nextFid] || {};
    const cleanNextDeckTitle = (nextDeckObj.title || nextFid).replace(/^Ф-\d+\s*[:·•-]\s*/i, '').trim();
    nextActionBtnText = `К следующей колоде: «${cleanNextDeckTitle}»`;
    nextActionAttr = `data-py-select-f="${nextFid}"`;
  } else {
    const noteTasks = curClusterCards ? curClusterCards.taskIds : getMatchingTasksForNote(ownerKid, sk);
    if (noteTasks.length > 0) {
      const firstTid = noteTasks[0];
      const tObj = IDE_TASKS_BY_ID[firstTid] || {};
      const cleanTaskTitle = tObj.title || 'Задание ' + (tIds.indexOf(firstTid) + 1);
      nextActionBtnText = `Перейти к практике: «${cleanTaskTitle}»`;
      nextActionAttr = `data-py-select-task="${firstTid}"`;
    } else {
      const curKidx = (sk.kIds || []).indexOf(ownerKid);
      if (curKidx >= 0 && curKidx + 1 < (sk.kIds || []).length) {
        const nextKid = sk.kIds[curKidx + 1];
        const nextNoteObj = ALL_NOTES_COMBINED[nextKid] || {};
        const cleanNextTitle = (nextNoteObj.title || nextKid).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
        nextActionBtnText = `К следующему конспекту: «${cleanNextTitle}»`;
        nextActionAttr = `data-py-to-next-note="${nextKid}"`;
      } else {
        nextActionBtnText = 'Рубежный зачёт';
        nextActionAttr = `data-py-to-exam="${sk.unitId}"`;
      }
    }
  }

  const _isLight = isLightThemeActive();
  const emptyCardsNotice =
    cards.length === 0
      ? `<div style="font-size:32px;margin-bottom:12px;">🗂</div><h2 class="u-zen-title-lg-tight">Карточки в разработке</h2><p class="u-zen-sub-muted">Колода для этой темы дополняется методистами. Вы можете сразу перейти к практическим задачам.</p>`
      : `<div class="c-deck-done-circle">✓</div><h2 class="u-zen-title-lg-tight">Колода освоена</h2><p class="u-zen-sub-muted">Все карточки темы изучены. Материал перенесён в график интервальных повторений.</p>`;

  return `
    <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:0;padding:36px 24px;text-align:center;border-radius:28px;position:relative;overflow:hidden;max-width:700px;margin-left:auto;margin-right:auto;">
      ${emptyCardsNotice}
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;width:100%;max-width:100%;">
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta" ${nextActionAttr} style="max-width:420px;width:100%;height:auto !important;min-height:48px !important;white-space:normal !important;overflow-wrap:anywhere !important;word-break:break-word !important;text-align:center !important;line-height:1.35 !important;padding:12px 18px !important;">
          <span style="white-space:normal;overflow-wrap:anywhere;">${escapeHtmlStr(nextActionBtnText)}</span>
        </button>
        ${cards.length > 0 ? `<button type="button" class="btn btn-ghost" data-py-restart-deck style="margin-top:10px;padding:9px 18px;border-radius:12px;font-size:0.84rem;color:var(--ink-muted);border:1px solid rgba(255,255,255,0.12);" title="Повторить все карточки этой колоды заново">🔄 Повторить карточки темы</button>` : ''}
      </div>
    </div>`;
}

function renderPySkillCardsTab(sk, activeF, beadsPlan, tIds) {
  const deckObj = ALL_DECKS_COMBINED[activeF] || { id: activeF, title: activeF, cards: [] };
  const cards = deckObj.cards || [];
  syncPySkillCardSession(sk, activeF, cards);

  if (pySkillViewState.sessionDone || cards.length === 0) {
    return renderPySkillCardsDoneHTML(sk, activeF, cards, beadsPlan, tIds);
  }

  const qLen =
    Array.isArray(pySkillViewState.sessionQueue) && pySkillViewState.sessionQueue.length > 0
      ? pySkillViewState.sessionQueue.length
      : cards.length;
  const qPos = Math.max(0, Math.min(pySkillViewState.sessionPos, Math.max(0, qLen - 1)));
  const curCardRealIdx =
    pySkillViewState.sessionQueue && pySkillViewState.sessionQueue[qPos] !== undefined
      ? pySkillViewState.sessionQueue[qPos]
      : Math.min(qPos, Math.max(0, cards.length - 1));
  const curCard = cards[curCardRealIdx] || { q: 'Карточка не найдена', a: '' };
  const pyCardKey = activeF + ':' + curCardRealIdx;
  const pyRescueOpen =
    !pySkillViewState.cardFlipped && (pySkillViewState.rescueCardKey === pyCardKey || isCardRescuePrimed(pyCardKey));
  const pyRescueHTML = pyRescueOpen ? buildActiveRescueScaffoldHTML(curCard.a, curCard.q, pyCardKey) : '';
  const _isLight = isLightThemeActive();

  return `
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage u-w100-700-3d">
        <div class="fc-card demo-card ${pySkillViewState.cardFlipped ? 'is-flipped fc-card--flipped' : ''}" id="srs-active-card" data-flipped="${pySkillViewState.cardFlipped ? 'true' : 'false'}" data-py-flip-card style="width:100%;max-width:700px;box-sizing:border-box;cursor:pointer;">
          <div class="card-face card-front fc-card-front">
            ${buildFlashcardTopFrontHTML(pyCardKey, qPos, qLen, 'data-py-rescue-card', pyRescueOpen, true, false)}
            <div class="fc-card-body fc-q u-card-prompt-alt" id="srs-card-prompt">${formatCardQuestionHTML(curCard.q)}</div>
            ${pyRescueHTML}
          </div>

          <div class="card-face card-back fc-card-back">
            ${buildFlashcardTopBackHTML(pyCardKey, qPos, qLen, 'data-py-flip-card', true, true, false)}
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub">${formatCardQuestionHTML(curCard.q)}</div>
              <div class="fc-divider c-fc-divider"></div>
              <div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${formatCardAnswerHTML(curCard.a)}</div>
            </div>
          </div>
        </div>
      </main>

      ${buildSrsRatingDockHTML(
        null,
        pySkillViewState.cardFlipped,
        'data-py-rate-card',
        'data-py-flip-card',
        buildDockQuantaRowHTML({
          id: 'py-card-quanta-beads',
          variant: 'cards',
          ariaLabel: `Карточка ${qPos + 1} из ${qLen}`,
          beadsHTML: buildPySkillCardBeadsHTML(qPos, qLen),
        })
      )}
    </div>`;
}

function renderPySkillCodeTab(sk, activeTid, tIds, beadsPlan, solvedMap) {
  const ownerKid = findOwnerNoteForTask(activeTid, sk) || pySkillViewState.kId || (sk.kIds && sk.kIds[0]) || null;
  const curClusterCode = beadsPlan.find((c) => c.kId === ownerKid);
  const noteTasks = curClusterCode ? curClusterCode.taskIds : getMatchingTasksForNote(ownerKid, sk);
  const curTaskIdxInNote = noteTasks.findIndex((t) => String(t) === String(activeTid));
  const hasNextTaskInNote = curTaskIdxInNote >= 0 && curTaskIdxInNote + 1 < noteTasks.length;

  let nextBtnLabel = '';
  let nextBtnAttr = '';
  if (hasNextTaskInNote) {
    const nextTid = noteTasks[curTaskIdxInNote + 1];
    const nextTObj = IDE_TASKS_BY_ID[nextTid] || {};
    const cleanNextTaskTitle = nextTObj.title || 'Задание ' + (tIds.indexOf(nextTid) + 1);
    nextBtnLabel = `Следующая задача: «${cleanNextTaskTitle}»`;
    nextBtnAttr = `data-py-next-task-btn="${nextTid}"`;
  } else {
    const curKidx = (sk.kIds || []).indexOf(ownerKid);
    if (curKidx >= 0 && curKidx + 1 < (sk.kIds || []).length) {
      const nextKid = sk.kIds[curKidx + 1];
      const nextNoteObj = ALL_NOTES_COMBINED[nextKid] || {};
      const cleanNextTitle = (nextNoteObj.title || nextKid).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
      nextBtnLabel = `К следующему конспекту: «${cleanNextTitle}»`;
      nextBtnAttr = `data-py-to-next-note="${nextKid}"`;
    } else {
      nextBtnLabel = 'Рубежный зачёт';
      nextBtnAttr = `data-py-to-exam="${sk.unitId}"`;
    }
  }

  const tObj = IDE_TASKS_BY_ID[activeTid] || {
    id: activeTid,
    title: 'Задание ' + (tIds.indexOf(activeTid) + 1),
    desc: '',
    initialCode: '',
  };
  const socraticHints = buildSocraticHintsForTask(tObj);

  let noteHtmlForDrawer = '';
  if (ownerKid && ALL_NOTES_COMBINED[ownerKid]) {
    const nObj = ALL_NOTES_COMBINED[ownerKid];
    noteHtmlForDrawer = (nObj.steps || [])
      .map((st, i) => {
        const dTitle = (st.title || 'Шаг ' + (i + 1)).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
        return `<div class="u-mb-14">
          <h4 style="font-size:0.95rem;font-weight:700;color:var(--ink-soft, #cbd5e1);margin:0 0 6px;">${formatRichInlineText(dTitle)}</h4>
          <div>${decorateCodeBlocksWithRunBtn(st.html || '')}</div>
        </div>`;
      })
      .join('');
  }

  return buildUnifiedZenIdeHTML({
    task: tObj,
    editorId: 'py-skill-editor',
    codeDraft: pySkillViewState.codeDraft,
    runStatus: pySkillViewState.runStatus,
    runOutput: pySkillViewState.runOutput,
    socraticHints,
    hintLevel: pySkillViewState.hintLevel || 0,
    isSolved: solvedMap[tObj.id] === 'solved',
    mobTab: pySkillViewState.mobPracticeTab,
    context: 'sprint',
    nextBtnLabel,
    nextBtnAttr,
    runBtnAttr: `data-py-run-task="${tObj.id}"`,
    resetBtnAttr: `data-py-reset-task="${tObj.id}"`,
    hintBtnAttr: `data-py-task-hint`,
    mobTabAttr: `data-py-practice-tab`,
    drawerTab: pySkillViewState.drawerTab || 'tests',
    drawerCollapsed: pySkillViewState.drawerCollapsed,
    accSliceOpen: !!pySkillViewState.accSliceOpen,
    accSocratesOpen: !!pySkillViewState.accSocratesOpen,
    ownerKid,
    noteHtml: noteHtmlForDrawer,
    failedAttempts: pySkillViewState.failedAttempts || 0,
    lastSrsResult: pySkillViewState.lastSrsResult || null,
  });
}

function renderPySkillExamTab(sk, tr, cleanUnitTitleVal) {
  const isExamPassed = (state.passedUnitTests || []).includes(sk.unitId);
  const examUnitObj = ALL_UNITS_COMBINED.find((u) => u.id === sk.unitId) || null;
  const examUnitSum = examUnitObj ? getUnitCompletionSummary(examUnitObj) : null;
  const examRemParts = [];
  if (examUnitSum && !examUnitSum.allMaterialsDone) {
    if (examUnitSum.remainingNotes > 0) examRemParts.push(`конспектов: ${examUnitSum.remainingNotes}`);
    if (examUnitSum.remainingDecks > 0) examRemParts.push(`колод карточек: ${examUnitSum.remainingDecks}`);
    if (examUnitSum.remainingTasks > 0) examRemParts.push(`задач: ${examUnitSum.remainingTasks}`);
  }
  const examDescText = isExamPassed
    ? examUnitSum && examUnitSum.fullyCompleted
      ? 'Рубежный зачёт и все материалы темы пройдены — освоение 100%.'
      : `Рубежный зачёт сдан (+20%, прогресс темы ${examUnitSum ? examUnitSum.unitPct : 20}%). Для 100% осталось пройти: ${examRemParts.join(', ')}.`
    : 'Проверьте понимание материала на концептуальных вопросах (порог 75%). Зачёт добавляет +20% — 100% открывается после прохождения всех конспектов, карточек, задач и зачёта.';
  return `
    <div class="card srs-empty-glow-card" style="margin-top:0;padding:34px 24px;text-align:center;border-radius:28px;max-width:700px;margin-left:auto;margin-right:auto;">
      <div style="font-size:32px;margin-bottom:10px;">${isExamPassed ? '👑' : '🏆'}</div>
      <h2 class="u-zen-title-lg">Рубежный зачёт: ${escapeHtmlStr(cleanUnitTitleVal)}</h2>
      <p style="font-size:0.92rem;color:var(--ink-muted);line-height:1.5;margin:0 auto 20px;max-width:480px;">${examDescText}</p>
      <a href="#${tr.routePrefix}/unittest/${sk.unitId}" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta" style="max-width:360px;width:100%;text-decoration:none;display:inline-flex;justify-content:center;">
        <span>${isExamPassed ? 'Пройти зачёт ещё раз' : 'Начать рубежный зачёт'}</span>
      </a>
    </div>`;
}

export function viewPythonSkill(sid) {
  /* Invariant: .step-footer-stepper .step-micro-dot data-py-jump-step via buildUnifiedMicroStepperHTML */
  const sk = ensurePySkillState(sid);
  const tr = getTrackForSkill(sk.id);
  const effTier = getEffectiveSkillTier(sk.id);
  const solvedMap = getIdeSolvedMap();
  const celebrationBanner = buildSprintFinishCelebrationHTML(pySkillViewState.sprintCelebration);
  const activeK = pySkillViewState.kId || (sk.kIds && sk.kIds[0]);
  const noteObj = ALL_NOTES_COMBINED[activeK] || {
    id: activeK,
    title: activeK,
    steps: [{ title: activeK, html: '<p>Конспект загружается.</p>' }],
  };
  const steps = noteObj.steps || [];
  const stepIdx = Math.min(pySkillViewState.stepIdx, Math.max(0, steps.length - 1));
  const curStep = steps[stepIdx] || { title: noteObj.title, html: '' };
  const cleanStepTitle = (curStep.title || 'Шаг ' + (stepIdx + 1)).replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
  const pureStepTitle = cleanStepTitle.replace(/^\d+[.)\s\-·•]+\s*/, '').trim();
  const chunks = getStepChunks(curStep, pureStepTitle);
  const curChunkIdx = Math.min(pySkillViewState.chunkIdx || 0, Math.max(0, chunks.length - 1));

  const curEchTier = effTier || 1;
  const echPct = getEchelonProgress(curEchTier).pct || 0;
  const displayEchPct = echPct > 0 ? echPct : 35;

  const curUnit = ALL_UNITS_COMBINED.find((u) => u.id === sk.unitId) || { skills: [sk], title: sk.title || '' };
  const cleanUnitTitleVal = cleanUnitTitle(curUnit.id, curUnit.title || sk.title || '');
  const fIds = getCleanSkillFids(sk);
  const activeF = pySkillViewState.fId && fIds.includes(pySkillViewState.fId) ? pySkillViewState.fId : fIds && fIds[0];
  const tIds = getCleanSkillTids(sk);
  if (pySkillViewState.tab === 'code' && tIds.length === 0) pySkillViewState.tab = 'theory';
  const activeTid = tIds.length
    ? tIds.some((t) => String(t) === String(pySkillViewState.taskId))
      ? pySkillViewState.taskId
      : tIds[0]
    : null;

  const beadsPlan = getSkillBeadsPlan(sk);
  const dotsNecklaceHTML = buildPySkillNecklaceHTML(
    sk,
    activeK,
    activeF,
    activeTid,
    cleanUnitTitleVal,
    solvedMap,
    beadsPlan
  );

  let activeItemTitle = '';
  if (pySkillViewState.tab === 'theory') {
    activeItemTitle = ((noteObj && noteObj.title) || activeK || '').replace(/^К-\d+\s*[:·•-]\s*/i, '').trim();
  } else if (pySkillViewState.tab === 'cards') {
    activeItemTitle = ((ALL_DECKS_COMBINED[activeF] || {}).title || activeF || '')
      .replace(/^Ф-\d+\s*[:·•-]\s*/i, '')
      .trim();
  } else if (pySkillViewState.tab === 'code') {
    activeItemTitle = (IDE_TASKS_BY_ID[activeTid] || {}).title || 'Задание ' + (tIds.indexOf(activeTid) + 1);
  } else if (pySkillViewState.tab === 'exam') {
    activeItemTitle = 'Рубежный зачёт: ' + cleanUnitTitleVal;
  }

  const { srsHeaderHTML, eyebrowDotsHTML } = buildPySkillHeaderAndEyebrowHTML(
    sk,
    curEchTier,
    displayEchPct,
    dotsNecklaceHTML,
    cleanUnitTitleVal,
    activeItemTitle
  );

  let bodyHTML = '';
  let theoryFixedDockHTML = '';
  if (pySkillViewState.tab === 'theory') {
    const res = renderPySkillTheoryTab(
      sk,
      activeK,
      noteObj,
      steps,
      stepIdx,
      pureStepTitle,
      cleanStepTitle,
      chunks,
      curChunkIdx
    );
    bodyHTML = res.bodyHTML;
    theoryFixedDockHTML = res.theoryFixedDockHTML;
  } else if (pySkillViewState.tab === 'cards') {
    bodyHTML = renderPySkillCardsTab(sk, activeF, beadsPlan, tIds);
  } else if (pySkillViewState.tab === 'code') {
    bodyHTML = renderPySkillCodeTab(sk, activeTid, tIds, beadsPlan, solvedMap);
  } else if (pySkillViewState.tab === 'exam') {
    bodyHTML = renderPySkillExamTab(sk, tr, cleanUnitTitleVal);
  }

  if (pySkillViewState.tab === 'theory' || pySkillViewState.tab === 'exam') {
    return `
      <div class="container cards-hub-container cards-hub-theory lesson-monolith-shell u-mw-760 u-mx-auto u-w-full u-box">
        ${srsHeaderHTML}
        ${eyebrowDotsHTML}
        ${bodyHTML}
        ${celebrationBanner}
        ${pySkillViewState.tab === 'theory' ? theoryFixedDockHTML : ''}
      </div>`;
  }
  if (pySkillViewState.tab === 'cards') {
    return `
      <div class="container cards-hub-container lesson-monolith-shell" style="max-width:700px;margin:0 auto;width:100%;box-sizing:border-box;">
        ${srsHeaderHTML}
        ${eyebrowDotsHTML}
        ${bodyHTML}
        ${celebrationBanner}
      </div>`;
  }
  return `
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${srsHeaderHTML}
      ${eyebrowDotsHTML}
      ${bodyHTML}
      ${celebrationBanner}
    </div>`;
}
