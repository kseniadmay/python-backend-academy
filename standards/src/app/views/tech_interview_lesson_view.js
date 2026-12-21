import { TECH_INTERVIEW_CARDS, TECH_INTERVIEW_STAGES, TECH_STAGE_TASK_TOPICS } from '../../data/tech_interview_data.js';
import { escapeHtmlStr } from '../core/html.js';
import { ensureIdeTasksLoaded } from '../core/py_runtime.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { techInterviewState } from '../core/store.js';
import { runSilentUiRerender } from '../core/sync.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  buildTechTheoryErrorReasonText,
  getTechLessonSteps,
  getTechStageCards,
  isTechIdeTaskSolved,
} from '../domain/tech_interview_helpers.js';
import { getRouteBeadsMaxWindow } from '../domain/tech_interview_lessons.js';
import {
  hasTechTheoryErrorTrigger,
  isTechTheoryBaseReadOnPath,
  loadTechInterviewState,
} from '../domain/tech_interview_srs.js';
import {
  collectTechTurboSrsDue,
  getTechInterviewPoolCards,
  getTechInterviewStats,
} from '../domain/tech_interview_sync.js';
import {
  buildDockQuantaRowHTML,
  buildNoteParagraphBeadsRowHTML,
  buildPySkillCardBeadsHTML,
  buildThermoProgressTrackHTML,
  getThermodynamicProgressStyle,
} from '../ui/beads_and_srs_ui.js';
import { formatTechCardRichHTML } from '../ui/card_answer_format.js';
import { getTechTheorySectionChunks, resolveTechTheoryBeads } from '../ui/chunking.js';
import { formatRichInlineText } from '../ui/code_format.js';
import { splitTechStageHeading } from './tech_interview_path_view.js';
import { buildMockBeadsBarHTML, buildTechIdeTaskSplitHTML } from './tech_interview_tasks_view.js';
import { buildTechTheoryReviewDockHTML, buildTechTurboSrsGridHTML } from './tech_interview_view.js';

function buildTechLessonNecklaceData(ti, stage, steps, stepIdx, activeTopicIdx, lastTopicIdx, isLastTopicInStage) {
  const knownMap = ti.knownCards || {};
  const readMap = ti.readNotes || {};
  const readStepsMap = ti.readSteps || {};
  const necklaceMeta = [];
  let activeBeadIdx = 0;
  let localTaskNum = 0;

  steps.forEach((s, idx) => {
    const itemTopicIdx = typeof s.theoryIdx === 'number' && s.theoryIdx >= 0 ? s.theoryIdx : lastTopicIdx;
    if (s.type === 'practice') {
      if (!isLastTopicInStage) return;
      const isAct = idx === stepIdx;
      if (isAct) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isAct,
        isDone: !!(ti.completedStages && ti.completedStages[stage.id]) || !!readStepsMap[`${stage.id}:practice`],
        extraCls: 'milestone',
        title: `${necklaceMeta.length + 1}. Финал этапа`,
        attrs: `data-ti-lesson-goto="${idx}"`,
      });
      return;
    }
    if (itemTopicIdx !== activeTopicIdx) return;
    if (s.type === 'theory') {
      const theorySections = resolveTechTheoryBeads(s);
      const isWholeTheoryDone = !!readMap[stage.id] || !!readStepsMap[`${stage.id}:theory:${s.theoryIdx}`];
      const secReadMap = (ti && ti.readTheorySections) || {};
      const curSecIdx =
        idx === stepIdx
          ? Math.min(Math.max(0, Number(ti.lessonSectionIdx) || 0), Math.max(0, theorySections.length - 1))
          : -1;
      theorySections.forEach((secObj, secIdx) => {
        const isAct = idx === stepIdx && secIdx === curSecIdx;
        if (isAct) activeBeadIdx = necklaceMeta.length;
        const cleanSecTitle =
          String((secObj && secObj.title) || s.title || 'Раздел ' + (secIdx + 1))
            .replace(/^К-\d+\s*[:·•-]\s*/i, '')
            .replace(/^\d+[.)\s\-·•]+\s*/, '')
            .replace(/`/g, '')
            .trim() || 'Раздел ' + (secIdx + 1);
        necklaceMeta.push({
          isActive: isAct,
          isDone: isWholeTheoryDone || Boolean(secReadMap[`${stage.id}:${s.theoryIdx}:${secIdx}`]),
          title: `${necklaceMeta.length + 1}. ${cleanSecTitle}`,
          attrs: `data-ti-lesson-goto="${idx}" data-ti-section-idx="${secIdx}"`,
        });
      });
    } else if (s.type === 'card') {
      const prevStep = idx > 0 ? steps[idx - 1] : null;
      const prevTopicIdx =
        prevStep && typeof prevStep.theoryIdx === 'number' && prevStep.theoryIdx >= 0
          ? prevStep.theoryIdx
          : lastTopicIdx;
      if (!prevStep || prevStep.type !== 'card' || prevTopicIdx !== activeTopicIdx) {
        const cluster = [];
        for (let k = idx; k < steps.length && steps[k].type === 'card'; k++) {
          const kTopicIdx =
            typeof steps[k].theoryIdx === 'number' && steps[k].theoryIdx >= 0 ? steps[k].theoryIdx : lastTopicIdx;
          if (kTopicIdx !== activeTopicIdx) break;
          cluster.push({ stItem: steps[k], sIdx: k });
        }
        const firstUnlearned = cluster.find((x) => knownMap[x.stItem.card.id] !== true);
        const isAct = cluster.some((x) => x.sIdx === stepIdx);
        if (isAct) activeBeadIdx = necklaceMeta.length;
        necklaceMeta.push({
          isActive: isAct,
          isDone: cluster.length > 0 && cluster.every((x) => knownMap[x.stItem.card.id] === true),
          extraCls: 'dot-card',
          title: `${necklaceMeta.length + 1}. ${s.deckTitle ? `Карточки: ${s.deckTitle}` : 'Карточки'} (${cluster.length})`,
          attrs: `data-ti-lesson-goto="${firstUnlearned ? firstUnlearned.sIdx : idx}"`,
        });
      }
    } else if (s.type === 'ide_task') {
      localTaskNum += 1;
      const isAct = idx === stepIdx;
      if (isAct) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isAct,
        isDone:
          isTechIdeTaskSolved(s.task.id) || (isAct && ti._ideRunTaskId === s.task.id && ti._ideRunStatus === 'pass'),
        title: `${necklaceMeta.length + 1}. Задача ${localTaskNum}: ${s.task.title}`,
        attrs: `data-ti-lesson-goto="${idx}"`,
      });
    }
  });
  return { necklaceMeta, activeBeadIdx };
}

function renderTechLessonTheoryBody(ti, stage, steps, step, stepIdx, _isLight) {
  const readMap = ti.readNotes || {};
  const readStepsMap = ti.readSteps || {};
  const theorySections = resolveTechTheoryBeads(step);
  const curSecIdx = Math.min(Math.max(0, Number(ti.lessonSectionIdx) || 0), Math.max(0, theorySections.length - 1));
  ti.lessonSectionIdx = curSecIdx;
  const secMeta = getTechTheorySectionChunks(theorySections[curSecIdx], step.title);
  const sectionChunks = secMeta.chunks;
  const totalChunks = Math.max(1, sectionChunks.length);
  const curChunkIdx = Math.min(Math.max(0, Number(ti.lessonChunkIdx) || 0), totalChunks - 1);
  ti.lessonChunkIdx = curChunkIdx;
  const hasMoreChunks = curChunkIdx + 1 < totalChunks;
  const hasMoreSections = curSecIdx + 1 < theorySections.length;
  const nextStepObj = steps[stepIdx + 1] || null;
  const ctaAttr = hasMoreChunks
    ? 'data-ti-theory-chunk-more="1"'
    : hasMoreSections
      ? `data-ti-theory-next-section="${curSecIdx + 1}"`
      : 'data-ti-lesson-next="true"';
  const ctaText = hasMoreChunks
    ? 'Дальше'
    : hasMoreSections
      ? 'Следующий раздел'
      : nextStepObj && nextStepObj.type === 'theory'
        ? 'Следующая тема'
        : nextStepObj && nextStepObj.type === 'practice'
          ? 'Завершить этап'
          : 'Дальше';

  const tiChunkBeadsRowHTML = buildNoteParagraphBeadsRowHTML({
    id: 'ti-note-quanta-beads',
    items: theorySections,
    currentIdx: curSecIdx,
    jumpAttr: 'data-ti-theory-next-section',
    isDoneAt: (i) =>
      Boolean(readMap[stage.id] || readStepsMap[`${stage.id}:theory:${step.theoryIdx}`] || i < curSecIdx),
  });

  const theorySrsKey = `theory:${stage.id}:${step.theoryIdx}`;
  const theoryEntry = ti && ti.srs && ti.srs[theorySrsKey] ? ti.srs[theorySrsKey] : null;
  const isTheoryErrorReview = hasTechTheoryErrorTrigger(theoryEntry);
  const isThisTheoryDone = !!readMap[stage.id] || !!readStepsMap[`${stage.id}:theory:${step.theoryIdx}`];
  const pathBaseSync = !isThisTheoryDone && curSecIdx === 0 ? isTechTheoryBaseReadOnPath(step) : { allRead: false };
  const pathBaseBannerHTML = pathBaseSync.allRead
    ? `<div class="c-adapted-pill c-adapted-pill--mr">✓ База пройдена на Пути · адаптировано под собеседование</div>`
    : '';
  const errorReviewBannerHTML = isTheoryErrorReview
    ? `<div class="c-ti-err-pill">${escapeHtmlStr(buildTechTheoryErrorReasonText(theoryEntry))}</div>`
    : '';

  const bodyHTML = `
    <div class="ti-lesson-clean-body" style="padding:4px 0;">
      ${errorReviewBannerHTML}${pathBaseBannerHTML}
      <h2 style="margin:0 0 16px;font-size:1.36rem;font-weight:800;line-height:1.28;color:var(--ink);letter-spacing:-0.015em;">${formatRichInlineText(secMeta.title || step.title)}</h2>
      <div class="scroll-feed feed-container u-card-answer-flow" id="ti-note-feed">
        ${sectionChunks
          .slice(0, curChunkIdx + 1)
          .map(
            (chHtml, ci) =>
              `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory u-overflow-visible" data-chunk-idx="${ci}">${chHtml || ''}</div>`
          )
          .join('')}
      </div>
    </div>`;

  const ctaBtnHTML = `<button type="button" id="ti-theory-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${ctaAttr}><span>${ctaText}</span></button>`;
  const fixedDockHTML = `
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto" id="ti-theory-dock-wrap">
        ${tiChunkBeadsRowHTML}
        ${hasMoreChunks ? ctaBtnHTML : !hasMoreSections && isTheoryErrorReview ? buildTechTheoryReviewDockHTML(theorySrsKey) : ctaBtnHTML}
      </div>
    </footer>`;
  return { bodyHTML, fixedDockHTML };
}

function renderTechLessonCardBody(ti, step, _isLight) {
  const card = step.card;
  const knownMap = ti.knownCards || {};
  const isFlipped = !!ti.cardFlipped;
  const formattedQ = formatTechCardRichHTML(card.q);
  const formattedAnswer = formatTechCardRichHTML(card.answer);
  const formattedTrap = formatTechCardRichHTML(card.trap);
  const statusLabel = knownMap[card.id] === true ? 'Знаю' : knownMap[card.id] === false ? 'Повторить' : 'Новая';
  const checkIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const flipIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';
  const cardClusterIdx = typeof step.clusterCardIdx === 'number' ? step.clusterCardIdx : step.cardIdx;
  const cardClusterTotal =
    typeof step.clusterCardTotal === 'number' && step.clusterCardTotal > 0 ? step.clusterCardTotal : step.cardTotal;
  const tiCardBeadsRowHTML =
    cardClusterTotal > 1
      ? buildDockQuantaRowHTML({
          id: 'ti-card-quanta-beads',
          variant: 'cards',
          ariaLabel: `Карточка ${cardClusterIdx + 1} из ${cardClusterTotal}`,
          beadsHTML: buildPySkillCardBeadsHTML(cardClusterIdx, cardClusterTotal),
        })
      : '';

  return `
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:10px auto 0;padding:0;perspective:1200px;box-sizing:border-box;">
        <div class="fc-card demo-card ti-card-rich ${isFlipped ? 'is-flipped fc-card--flipped' : ''} u-w100-700" id="ti-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-ti-flip="true">
          <div class="card-face card-front fc-card-front">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8">
                <span class="srs-card-status-badge c-card-badge c-card-badge--ok">${statusLabel}</span>
              </div>
              <span class="fc-card-counter-badge">${cardClusterIdx + 1} / ${cardClusterTotal}</span>
            </div>
            <div class="fc-card-body fc-q" style="margin:auto 0;padding:16px 0;font-size:clamp(1.08rem, 2vw, 1.28rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">${formattedQ}</div>
          </div>
          <div class="card-face card-back fc-card-back">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8"><span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span></div>
              <div class="fc-top-actions-cluster u-flex-shrink0-8">
                <span class="fc-card-counter-badge">${cardClusterIdx + 1} / ${cardClusterTotal}</span>
                <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-ti-flip="true">${flipIconSvg}<span>К вопросу</span></button>
              </div>
            </div>
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub c-fc-q-sub--sm">${formattedQ}</div>
            <div class="fc-divider c-fc-divider"></div>
            <div class="fc-a-mastery c-fc-a-mastery">${formattedAnswer}</div>
              ${card.trap ? `<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${formattedTrap}</div></div>` : ''}
            </div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock u-mt-14">
        <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
          ${tiCardBeadsRowHTML}
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn ${isFlipped ? 'srs-hidden' : ''}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
        </div>
        ${buildTechTurboSrsGridHTML({
          itemKey: `card:${card.id}`,
          itemType: 'card',
          cardId: card.id,
          id: 'ti-rating-panel',
          extraClass: isFlipped ? '' : 'srs-hidden',
          style: isFlipped ? 'display:grid !important;' : 'display:none !important;',
        })}
      </footer>
    </div>`;
}

function renderTechLessonIdeOrFinaleBody(ti, stage, steps, step, stepIdx, _isLight) {
  if (step.type === 'ide_task') {
    const task = step.task;
    if (task._unavailable) {
      if (!ti._ideAutoLoadAttempted) {
        ti._ideAutoLoadAttempted = true;
        ensureIdeTasksLoaded()
          .then(() => runSilentUiRerender())
          .catch((err) => logRuntimeWarning('views/tech_interview_view', err));
      }
      const isFileProto = typeof location === 'object' && location.protocol === 'file:';
      return `
        <div class="card srs-empty-glow-card srs-zen-rest-screen" style="max-width:600px;margin:16px auto 8px;text-align:center;padding:28px 22px;border-radius:22px;">
          <div class="c-zen-pill-tag">Практика в Zen IDE</div>
          <h2 style="font-size:1.22rem;font-weight:800;color:var(--ink);margin:0 0 8px;line-height:1.35;">${escapeHtmlStr(task.title)}</h2>
          <p style="font-size:0.88rem;color:var(--ink-muted);max-width:440px;margin:0 auto 20px;line-height:1.55;">
            ${isFileProto ? 'База задач Zen IDE не загружается при открытии файла напрямую (file://). Запустите локальный HTTP-сервер из корня проекта.' : 'Не удалось загрузить условие и тесты задачи. Проверьте, что сервер отдаёт каталог data/content/tasks/.'}
          </p>
          <div style="display:flex;flex-direction:column;gap:10px;max-width:340px;margin:0 auto;">
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-ide-retry="${task.id}"><span>Повторить загрузку</span></button>
            <button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>
          </div>
        </div>`;
    }
    const nextStepObj = steps[stepIdx + 1] || null;
    const isPassedNow = isTechIdeTaskSolved(task.id) || (ti._ideRunTaskId === task.id && ti._ideRunStatus === 'pass');
    const nextPassedLabel =
      !nextStepObj || nextStepObj.type === 'practice'
        ? 'Завершить этап'
        : nextStepObj.type === 'ide_task'
          ? 'Следующая задача'
          : nextStepObj.type === 'card'
            ? 'К карточкам'
            : 'Следующая тема';
    return buildTechIdeTaskSplitHTML({
      ti,
      task,
      stage,
      cheatStageId: step.stageId || (stage && stage.id) || '',
      cheatIdx: typeof step.theoryIdx === 'number' && step.theoryIdx >= 0 ? step.theoryIdx : -1,
      nextBtnAttr: 'data-ti-lesson-next="true"',
      nextBtnLabel: isPassedNow ? nextPassedLabel : 'Пропустить',
    });
  }

  const nextStage = TECH_INTERVIEW_STAGES.find((s) => s.stepNum === stage.stepNum + 1) || null;
  const actionsHTML = step.isProjectDefense
    ? `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-mock-tab="star"><span>Перейти к практике (STAR)</span></button>${nextStage ? `<button type="button" class="btn btn-ghost ti-touch-btn" data-ti-start-lesson="${nextStage.id}" style="padding:10px 18px;border:1px solid var(--line);border-radius:10px;font-size:0.84rem;font-weight:600;">Следующий этап: ${escapeHtmlStr(nextStage.title)}</button>` : ''}`
    : nextStage
      ? `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-start-lesson="${nextStage.id}"><span>Следующий этап: ${escapeHtmlStr(nextStage.title)}</span></button><button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>`
      : `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-subview="path"><span>Вернуться на Путь</span></button>`;

  return `
    <div class="card srs-empty-glow-card srs-zen-rest-screen" style="max-width:600px;margin:16px auto 8px;text-align:center;padding:32px 22px;border-radius:24px;">
      <div class="c-zen-pill-tag">Финал этапа ${stage.stepNum}</div>
      <h2 class="u-zen-title-md">${escapeHtmlStr(step.title)}</h2>
      <p style="font-size:0.90rem;color:var(--ink-muted);max-width:420px;margin:0 auto 22px;line-height:1.55;">
        ${step.isProjectDefense ? 'Теория и карточки этапа пройдены. Закрепите защиту в STAR или переходите к следующему этапу.' : 'Теория, карточки и лайвкодинг этапа пройдены.'}
      </p>
      <div style="display:flex;flex-direction:column;gap:10px;max-width:360px;margin:0 auto;">${actionsHTML}</div>
    </div>`;
}

export function renderTechInterviewLessonHTML() {
  const ti = techInterviewState || loadTechInterviewState();
  const stage = TECH_INTERVIEW_STAGES.find((st) => st.id === ti.lessonStageId) || TECH_INTERVIEW_STAGES[0];
  const steps = getTechLessonSteps(stage);
  const stepIdx = Math.max(0, Math.min(Math.max(1, steps.length) - 1, Number(ti.lessonStepIdx) || 0));
  ti.lessonStepIdx = stepIdx;
  const step = steps[stepIdx] || steps[0];
  const isLight = isLightThemeActive();

  const lastTopicIdx = Math.max(0, (Array.isArray(stage.cheatsheet) ? stage.cheatsheet.length : 1) - 1);
  const activeTopicIdx =
    step && typeof step.theoryIdx === 'number' && step.theoryIdx >= 0 ? step.theoryIdx : lastTopicIdx;
  const { necklaceMeta, activeBeadIdx } = buildTechLessonNecklaceData(
    ti,
    stage,
    steps,
    stepIdx,
    activeTopicIdx,
    lastTopicIdx,
    activeTopicIdx === lastTopicIdx
  );

  const tiStats = getTechInterviewStats();
  const progressPct = tiStats
    ? TECH_INTERVIEW_STAGES.length > 0 && tiStats.doneStages >= TECH_INTERVIEW_STAGES.length
      ? 100
      : Math.max(0, Math.min(100, Number(tiStats.overallPct) || 0))
    : 0;
  const lessonBarBg = isLight
    ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)'
    : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';

  const isSrsStream = !!ti._fromSrsQueue;
  const srsStreamInfo = isSrsStream ? collectTechTurboSrsDue(ti) : null;
  const srsLeftCount = srsStreamInfo ? Math.max(1, srsStreamInfo.due.length) : 1;
  const srsTotalCount = Math.max(srsLeftCount, Number(ti._srsStreamTotal) || srsLeftCount);
  const srsCurNum = Math.min(srsTotalCount, Math.max(1, srsTotalCount - srsLeftCount + 1));
  const barPct = isSrsStream ? Math.max(8, Math.min(100, Math.round((srsCurNum / srsTotalCount) * 100))) : progressPct;

  const headerHTML = `
    <header class="srs-unified-header-bar u-plat-15">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">${isSrsStream ? 'Повторение техсобеса' : 'Урок техсобеса'}</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        ${isSrsStream ? `<span style="font-family:var(--font-m);font-size:0.80rem;font-weight:700;color:var(--ink-soft);padding:0 4px;" title="Шаг ${srsCurNum} из ${srsTotalCount} в очереди повторения">${srsCurNum} / ${srsTotalCount}</span>` : ''}
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (На Путь)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${buildThermoProgressTrackHTML(barPct, lessonBarBg, { echelon: true, title: isSrsStream ? `Повторение: ${srsCurNum} из ${srsTotalCount}` : `Прогресс техсобеса: ${tiStats ? tiStats.doneUnits : 0} из ${tiStats ? tiStats.totalUnits : 0} (${progressPct}%)` })}
    </header>`;

  const beadsHTML = isSrsStream ? '' : buildMockBeadsBarHTML(necklaceMeta, activeBeadIdx, getRouteBeadsMaxWindow());
  const shieldSvg =
    '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const stageCrumbName = String(stage.shortTitle || stage.title || '').replace(/^\d+\.\s*/, '');
  const deckCrumbName = splitTechStageHeading(stage).mainTitle || stageCrumbName;
  const stepKindLabel =
    step.type === 'card'
      ? step.deckTitle || deckCrumbName || 'Карточки'
      : step.type === 'ide_task'
        ? (step.task && TECH_STAGE_TASK_TOPICS[step.task.id]) || (step.task && step.task.shortTopic) || 'Задача'
        : step.type === 'practice'
          ? 'Финал этапа'
          : step.title || 'Конспект';
  const _sepStyle = `color:${isLight ? 'rgba(15,23,42,0.28)' : 'rgba(255,255,255,0.22)'};font-size:0.72rem;user-select:none;`;
  const breadcrumbHTML = `
    <nav class="srs-note-breadcrumbs ti-lesson-breadcrumbs" aria-label="Путь урока" style="display:flex;align-items:center;flex-wrap:nowrap;gap:4px 6px;min-width:0;margin:8px 0 14px;padding:0;">
      <button type="button" class="srs-breadcrumb-track" data-ti-subview="path" title="К этапам (юнитам)" style="display:inline-flex;align-items:center;gap:5px;color:var(--ink);font-weight:700;font-size:0.78rem;">${shieldSvg}<span>Этап ${stage.stepNum}</span></button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <button type="button" class="srs-breadcrumb-topic" data-ti-subview="path" title="К этапам (юнитам)" style="color:var(--ink-soft);font-weight:600;font-size:0.78rem;">${escapeHtmlStr(stageCrumbName)}</button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <span class="srs-breadcrumb-skill" title="${escapeHtmlStr(step.type === 'ide_task' && step.task && step.task.title ? step.task.title : stepKindLabel)}" style="color:var(--emerald);font-weight:700;font-size:0.78rem;">${escapeHtmlStr(stepKindLabel)}</span>
    </nav>`;

  let bodyHTML = '';
  let fixedDockHTML = '';
  if (step.type === 'theory') {
    const res = renderTechLessonTheoryBody(ti, stage, steps, step, stepIdx, isLight);
    bodyHTML = res.bodyHTML;
    fixedDockHTML = res.fixedDockHTML;
  } else if (step.type === 'card') {
    bodyHTML = renderTechLessonCardBody(ti, step, isLight);
  } else {
    bodyHTML = renderTechLessonIdeOrFinaleBody(ti, stage, steps, step, stepIdx, isLight);
  }

  const isIdeWide = step.type === 'ide_task' && step.task && !step.task._unavailable;
  return `
    <div class="cards-hub-container cards-hub-theory c-ti-lesson-shell${isIdeWide ? ' ti-ide-lesson-wide c-ti-lesson-shell--wide' : ''}">
      ${headerHTML}${beadsHTML}${breadcrumbHTML}${bodyHTML}${fixedDockHTML}
    </div>`;
}

export function buildInterviewCardsTopBarHTML(opts) {
  const hidePath = !!opts.hidePath;
  return `
    <div class="hr-terms-top-bar" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
      <div class="ti-filter-scroll" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;align-items:center;min-width:0;flex:1 1 280px;">
        ${opts.catChipsHTML}
      </div>
      <div class="hr-terms-utils" style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
        <button type="button" class="btn btn-ghost c-ti-hidepath-btn ${hidePath ? 'active' : ''}" ${opts.hidePathAttr}="true" aria-pressed="${hidePath ? 'true' : 'false'}">Скрыть изученные</button>
        <button type="button" class="btn btn-ghost" ${opts.shuffleAttr}="true" title="Перемешать карточки" aria-label="Перемешать карточки" style="padding:4px 10px;min-height:32px;border-radius:999px;border:1px solid var(--line);color:var(--ink-soft);font-size:0.82rem;line-height:1;cursor:pointer;">⇄</button>
        <div class="hr-srs-status-chip" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;min-height:32px;border-radius:999px;background:var(--emerald-soft);border:1px solid var(--line);font-family:var(--font-m,monospace);font-size:0.74rem;font-weight:700;color:var(--emerald);white-space:nowrap;flex-shrink:0;">
          ${opts.knownCount} / ${opts.totalCount} · ${opts.pct}%
        </div>
      </div>
    </div>
  `;
}

function buildTechCardsHeaderAndDrawerHTML(ti, allCards, weakCards, knownCount, pct, filter, _isLight) {
  const hidePath = !!ti.hidePathKnown;
  const filtersOpen = !!ti._filtersOpen;
  const hasActiveFilter = filter !== 'all' || hidePath;
  const progressWidth = Math.max(8, Math.min(100, pct));
  const thermo = getThermodynamicProgressStyle(pct);

  const headerBarHTML = `
    <header class="srs-unified-header-bar u-plat-10">
      <div class="u-plat-05"><span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Карточки техсобеса</span></div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">
        <div class="zen-counter-3a u-plat-06" title="Освоено: ${knownCount} из ${allCards.length} (${pct}%)">
          <span class="srs-emoji-kern srs-header-bolt-icon u-ink u-inline-row u-lh-1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg></span>
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${knownCount}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${allCards.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${filtersOpen || hasActiveFilter ? 'is-active' : ''}" data-ti-toggle-filters="true" aria-expanded="${filtersOpen ? 'true' : 'false'}" title="Фильтры этапов и перемешивание" aria-label="Фильтры этапов">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn u-plat-13" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${buildThermoProgressTrackHTML(progressWidth, thermo.bg, { thin: true })}
    </header>`;

  if (!filtersOpen) return { headerBarHTML, filterDrawerHTML: '' };

  const knownMap = ti.knownCards || {};
  const weakSegCls = [
    'ti-cards-filter-seg',
    'ti-cards-filter-seg--weak',
    filter === 'weak' ? 'active' : '',
    filter !== 'weak' && weakCards.length > 0 ? 'ti-cards-filter-seg--weak-has' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const stageRowsHTML = TECH_INTERVIEW_STAGES.map((st, idx) => {
    const stCards = getTechStageCards(st.id);
    const stDone = stCards.filter((c) => knownMap[c.id] === true).length;
    const stPct = stCards.length > 0 ? Math.round((stDone / stCards.length) * 100) : 0;
    const cleanName = String(st.shortTitle || st.title || '')
      .replace(/^\d+\.\s*/, '')
      .trim();
    return `
      <button type="button" class="ti-cards-filter-stage ${filter === st.id ? 'active' : ''}" data-ti-filter="${st.id}">
        <div class="ti-cards-filter-stage-head">
          <span class="ti-cards-filter-stage-left"><span class="ti-cards-filter-idx">${String(st.stepNum || idx + 1).padStart(2, '0')}</span><span class="ti-cards-filter-stage-name">${escapeHtmlStr(cleanName)}</span></span>
          <span class="ti-cards-filter-stat">${stDone}/${stCards.length}</span>
        </div>
        <div class="ti-cards-filter-track"><div class="ti-cards-filter-fill" style="width:${stPct}%;"></div></div>
      </button>`;
  }).join('');

  const filterDrawerHTML = `
    <div class="ti-cards-filter-drawer">
      <div class="ti-cards-filter-quick">
        <button type="button" class="ti-cards-filter-seg ${filter === 'all' ? 'active' : ''}" data-ti-filter="all"><span>Все этапы</span><span class="ti-cards-filter-seg-cnt">${allCards.length}</span></button>
        <button type="button" class="${weakSegCls}" data-ti-filter="weak"><span>Повторить</span><span class="ti-cards-filter-seg-cnt">${weakCards.length}</span></button>
      </div>
      <div class="ti-cards-filter-list">${stageRowsHTML}</div>
      <div class="ti-cards-filter-foot">
        <button type="button" class="ti-cards-switch-btn ${hidePath ? 'active' : ''}" data-ti-toggle-hide-path="true" aria-pressed="${hidePath ? 'true' : 'false'}">
          <span class="ti-cards-switch-track"><span class="ti-cards-switch-thumb"></span></span><span>Скрыть изученные</span>
        </button>
        <button type="button" class="ti-cards-shuffle-btn" data-ti-shuffle-cards="true" title="Перемешать карточки">⇄ Перемешать</button>
      </div>
    </div>`;
  return { headerBarHTML, filterDrawerHTML };
}

function renderTechCardsEmptyOrFinished(
  headerBarHTML,
  filterDrawerHTML,
  filter,
  allCards,
  weakCards,
  filteredCards,
  knownCount,
  _isLight,
  sprintFinished
) {
  if (filter === 'weak' && weakCards.length === 0) {
    return `<div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}<div class="card srs-empty-glow-card u-zen-empty"><h3 style="margin:0 0 8px 0;font-size:1.24rem;font-weight:800;color:var(--emerald);">Карточек на повторение нет</h3><p class="u-zen-sub-soft">Все отмеченные карточки усвоены. Откройте полный пул из ${allCards.length} вопросов или вернитесь к этапам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-16" data-ti-filter="all">Показать все карточки (${allCards.length})</button></div></div>`;
  }
  if (filteredCards.length === 0) {
    return `<div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="u-zen-title-sm">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы потренировать устную подачу даже по знакомым темам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-16" data-ti-toggle-hide-path="true">Показать все карточки</button></div></div>`;
  }
  if (!sprintFinished) return null;
  const currentStage = TECH_INTERVIEW_STAGES.find((st) => st.id === filter) || null;
  const nextStage = currentStage ? TECH_INTERVIEW_STAGES.find((st) => st.stepNum === currentStage.stepNum + 1) : null;
  return `
    <div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty">
        <div class="c-zen-pill-tag c-zen-pill-tag--wrap">
          ${currentStage ? `Этап «${escapeHtmlStr(currentStage.title)}» проработан` : 'Спринт техсобеса завершён'}
        </div>
        <h2 class="u-zen-title-md">${currentStage ? `Все ${filteredCards.length} карточек этапа пройдены` : 'Колода техсобеса отработана'}</h2>
        <p class="u-zen-sub-muted-tall">Освоено: <b class="u-emerald">${knownCount} из ${allCards.length}</b> карточек. Вы можете перейти к следующему этапу или повторить колоду.</p>
        <div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;width:100%;max-width:360px;margin:0 auto;box-sizing:border-box;">
          ${nextStage ? `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-17" data-ti-filter="${nextStage.id}">К этапу ${nextStage.stepNum}: ${escapeHtmlStr(nextStage.title)}</button>` : `<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-17" data-ti-subview="path">Вернуться к этапам</button>`}
          <button type="button" class="btn btn-ghost srs-notes-btn" data-ti-restart-cards="true" style="padding:10px 18px;border-radius:10px;font-size:0.84rem;font-weight:600;">Повторить колоду ещё раз ↺</button>
        </div>
      </div>
    </div>`;
}

export function renderTechInterviewCardsHTML() {
  const ti = techInterviewState || loadTechInterviewState();
  const filter = ti.selectedStageId || 'all';
  const allCards = TECH_INTERVIEW_CARDS;
  const knownMap = ti.knownCards || {};
  const weakCards = allCards.filter((c) => knownMap[c.id] === false);
  const filteredCards = getTechInterviewPoolCards(false);
  const isLight = isLightThemeActive();
  const knownCount = allCards.filter((c) => knownMap[c.id] === true).length;
  const pct = allCards.length > 0 ? Math.round((knownCount / allCards.length) * 100) : 0;

  const { headerBarHTML, filterDrawerHTML } = buildTechCardsHeaderAndDrawerHTML(
    ti,
    allCards,
    weakCards,
    knownCount,
    pct,
    filter,
    isLight
  );
  const earlyHtml = renderTechCardsEmptyOrFinished(
    headerBarHTML,
    filterDrawerHTML,
    filter,
    allCards,
    weakCards,
    filteredCards,
    knownCount,
    isLight,
    !!ti.sprintFinished
  );
  if (earlyHtml) return earlyHtml;

  let curIdx = ti.cardIndex || 0;
  if (curIdx >= filteredCards.length) curIdx = 0;
  ti.cardIndex = curIdx;
  const card = filteredCards[curIdx] || allCards[0];
  const isFlipped = !!ti.cardFlipped;
  const totalInFilter = filteredCards.length;

  const beadsBarHTML = buildMockBeadsBarHTML(
    filteredCards.map((cItem, i) => ({
      isDone: knownMap[cItem.id] === true,
      attrs: `data-ti-goto-card="${i}"`,
      title: `Карточка ${i + 1} из ${totalInFilter}: ${String(cItem.q || '')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/`/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 45)}...`,
    })),
    curIdx,
    15
  );

  const checkIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const flipIconSvg =
    '<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';
  const formattedQ = formatTechCardRichHTML(card.q);
  const formattedAnswer = formatTechCardRichHTML(card.answer);
  const formattedTrap = formatTechCardRichHTML(card.trap);

  return `
    <div class="ti-cards-shell">${headerBarHTML}${filterDrawerHTML}${beadsBarHTML}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-3d">
          <div class="fc-card demo-card ti-card-rich ${isFlipped ? 'is-flipped fc-card--flipped' : ''} u-w100-700" id="ti-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-ti-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8"><div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-vopros-chip">Вопрос</span></div></div>
              <div class="fc-card-body fc-q">${formattedQ}</div>
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span></div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-ti-flip="true">${flipIconSvg}<span>К вопросу</span> <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body">
                <div class="fc-q-sub">${formattedQ}</div><div class="fc-divider"></div><div class="fc-a-mastery">${formattedAnswer}</div>
                ${card.trap ? `<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${formattedTrap}</div></div>` : ''}
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="ti-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-ti-rate="repeat" data-card-id="${card.id}"><span class="srs-btn-title">Повторить</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-ti-rate="know" data-card-id="${card.id}"><span class="srs-btn-title">Знаю</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
      </div>
    </div>`;
}
