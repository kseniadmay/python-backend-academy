import { escapeHtmlStr, html, joinHtml, safeAttr, safeAttrList, trustedCodeHtml } from '../core/html.js';
import { uiSession } from '../core/runtime_cache.js';
import { getTaskCanonicalNoteId } from '../domain/note_resolvers.js';
import { ALL_UNITS_COMBINED, PY_SKILLS_BY_ID } from '../domain/tracks.js';
import { getEffectiveSkillTier } from '../domain/tracks_echelon_meta.js';
import { cleanNoteTitle, cleanStepTitle, cleanUnitTitle } from '../domain/tracks_utils.js';
import { formatTaskRichHTML } from './card_answer_format.js';
import { highlightPythonTokens } from './code_highlight.js';
import {
  buildCanonicalExamplesHTML,
  buildCodeEditorWithGutterHTML,
  buildSocraticDiffHTML,
  buildTaskSpecDetails,
} from './zen_ide.js';

/** @param {import('../types.d.ts').ZenIdeShellOpts} opts */
export function buildZenTerminalDrawerHTML(opts) {
  const runStatus = opts.runStatus || null;
  const runOutput = String(opts.runOutput || '');
  const drawerTab = opts.drawerTab === 'stdout' ? 'stdout' : 'tests';
  const drawerCollapsed =
    opts.drawerCollapsed === undefined || opts.drawerCollapsed === null ? !runStatus : !!opts.drawerCollapsed;
  const tabAttr = opts.tabAttr || 'data-zen-drawer-tab';
  const toggleAttr = opts.toggleAttr || 'data-zen-toggle-drawer';
  const dataAttr = opts.dataAttr || 'data-zen-drawer="ide"';

  const statusDotClass =
    runStatus === 'pass'
      ? 'drawer-status-dot--pass'
      : runStatus === 'fail'
        ? 'drawer-status-dot--fail'
        : runStatus === 'running'
          ? 'drawer-status-dot--running'
          : '';

  const testsTabTitle =
    runStatus === 'pass'
      ? 'Тесты пройдены'
      : runStatus === 'fail'
        ? 'Есть ошибки'
        : runStatus === 'running'
          ? 'Проверка…'
          : drawerCollapsed
            ? 'Тесты · ожидание запуска'
            : 'Тесты';

  const cachedRep =
    opts.runReport ||
    (uiSession.ideRunReportsByOutput && runOutput ? uiSession.ideRunReportsByOutput[runOutput.trim()] : null) ||
    (runStatus === 'pass' && uiSession.ideRunReportsByOutput ? uiSession.ideRunReportsByOutput.__PASS__ : null) ||
    null;

  /** @type {import('../core/html.js').TrustedHtml | string} */
  let drawerBody = '';
  if (drawerTab === 'stdout') {
    const termText = cachedRep?.stdout
      ? cachedRep.stdout
      : runOutput || '[Python 3.12 Sandboxed Session]\n>>> Вывод print() появится здесь после запуска.';
    drawerBody = html`<pre class="zshell-pre-wrap">${termText}</pre>`;
  } else if (runStatus === 'running') {
    drawerBody = html`<div class="test-running-shimmer zshell-warn-text">⚡ Выполняю проверки в песочнице…</div>`;
  } else if (runStatus === 'pass') {
    const passCases =
      cachedRep?.passed && Array.isArray(cachedRep.cases)
        ? cachedRep.cases.filter((/** @type {import('../types.d.ts').IdeTestCase} */ c) => c && c.status === 'pass')
        : [];
    const casesListHtml =
      passCases.length > 0
        ? html`<div class="ide-case-list">${passCases
            .slice(0, 5)
            .map((/** @type {import('../types.d.ts').IdeTestCase} */ c) => {
              const valPart =
                c.op === 'bool'
                  ? ''
                  : html`<span class="ide-case-arrow">→</span><span class="ide-case-val">${c.actual || c.expected || ''}</span>`;
              return html`<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${c.expr || 'Проверка'}</span>${valPart}</span></div>`;
            })}</div>`
        : '';
    const countLabel = passCases.length > 0 ? ` (${passCases.length} из ${passCases.length})` : '';
    drawerBody = opts.passHTML
      ? trustedCodeHtml(opts.passHTML)
      : html`
      <div class="c-ide-tests-pass">✓ Все тесты пройдены${countLabel}</div>
      <div class="zshell-hint-sub">${opts.passSubtitle || 'Задание успешно решено и закреплено.'}</div>
      ${casesListHtml}
      ${opts.passExtraHTML ? trustedCodeHtml(opts.passExtraHTML) : ''}
    `;
  } else if (runStatus === 'fail') {
    drawerBody = opts.failHTML
      ? trustedCodeHtml(opts.failHTML)
      : html`
      ${trustedCodeHtml(buildSocraticDiffHTML(runOutput))}
      ${opts.failExtraHTML !== undefined ? trustedCodeHtml(opts.failExtraHTML) : html`<div class="zshell-warn-row"><span>💡</span> <span>Нужна подсказка? Нажмите иконку лампочки рядом с условием.</span></div>`}
    `;
  } else {
    drawerBody = html`<div class="zshell-muted-sm">Готов к проверке. Нажмите «Проверить решение» или Ctrl+Enter.</div>`;
  }

  return html`
    <div class="vscode-mini-drawer ${drawerCollapsed ? 'is-collapsed' : ''}"${safeAttrList(dataAttr)}>
      <div class="drawer-nav-bar">
        <div class="drawer-tabs-group">
          <button type="button" class="drawer-tab-btn ${drawerTab !== 'stdout' ? 'is-active ' : ''}${runStatus === 'pass' ? 'c-drawer-tab--pass' : runStatus === 'fail' ? 'c-drawer-tab--fail' : 'c-drawer-tab--idle'}"${safeAttr(tabAttr, 'tests')}>
            <span class="drawer-status-dot ${statusDotClass}"></span>
            <span>${testsTabTitle}</span>
          </button>
          <button type="button" class="drawer-tab-btn ${drawerTab === 'stdout' ? 'is-active' : ''}"${safeAttr(tabAttr, 'stdout')}>Терминал</button>
        </div>
        ${drawerCollapsed ? '' : html`<button type="button" class="drawer-toggle-btn"${safeAttrList(toggleAttr)} title="Свернуть терминал">Свернуть</button>`}
      </div>
      <div class="drawer-body-panel${drawerCollapsed ? ' u-is-hidden' : ''}">
        ${drawerBody}
      </div>
    </div>
  `;
}

/**
 * @param {string[] | null | undefined} hints
 * @param {number} hintLevel
 * @param {{ formatFn?: (v: string) => string, mode?: string }=} opts
 */
export function buildSocraticHintsListHTML(hints, hintLevel, opts) {
  const list = Array.isArray(hints) ? hints : [];
  const lvl = Math.max(0, Math.min(Number(hintLevel) || 0, list.length));
  if (lvl === 0) return html``;
  const cfg = opts || {};
  const fmt = cfg.formatFn instanceof Function ? cfg.formatFn : (/** @type {string} */ v) => v;
  return joinHtml(
    list.slice(0, lvl).map(
      (h, i) => html`
    <div class="socratic-hint ti-socratic-hint">
      <div class="ti-socratic-hint__head">Подсказка ${i + 1} / ${list.length}</div>
      <div>${trustedCodeHtml(fmt(h))}</div>
    </div>`
    )
  );
}

/** @param {import('../types.d.ts').ZenIdeShellOpts} opts */
function buildZenEditorTopbarHTML(opts) {
  const cfg = opts || {};
  const barClass = cfg.barClass || 'zen-editor-topbar';
  const filename = cfg.filename || 'solution.py';
  const dotClass = cfg.dotClass || 'zen-editor-file-dot';
  const toolsClass = cfg.toolsClass || 'zen-editor-top-tools';
  const kbdClass = cfg.kbdClass || 'zen-editor-kbd-hint hide-on-mobile';
  const resetBtnClass = cfg.resetBtnClass || 'zen-editor-reset-btn btn-reset-code';
  const resetAttr = cfg.resetAttr || '';
  const resetTitle = cfg.resetTitle || 'Сбросить код к исходному шаблону';
  const resetAria = cfg.resetAriaLabel ? safeAttr('aria-label', cfg.resetAriaLabel) : '';
  const resetText = cfg.resetLabel !== undefined ? cfg.resetLabel : html` <span>Сбросить</span>`;
  const toolsExtra = cfg.toolsExtraHTML ? trustedCodeHtml(cfg.toolsExtraHTML) : '';
  const nameHTML = cfg.customFileHTML
    ? trustedCodeHtml(cfg.customFileHTML)
    : html`
    <div class="zen-editor-filename">
      <span class="${dotClass}"></span>
      <span>${filename}</span>
    </div>`;
  return html`
    <div class="${barClass}">
      ${nameHTML}
      <div class="${toolsClass}">
        ${toolsExtra}
        <span class="${kbdClass}">Ctrl+Enter</span>
        <button type="button" class="${resetBtnClass}"${safeAttrList(resetAttr)} title="${resetTitle}"${resetAria}>↺${resetText}</button>
      </div>
    </div>`;
}

/** @param {import('../types.d.ts').ZenIdeShellOpts} opts */
function buildZenEditorFrameHTML(opts) {
  const cfg = opts || {};
  const isSection = cfg.tag === 'section';
  const frameClass = cfg.frameClass || 'zen-editor-frame';
  const topbarHTML = buildZenEditorTopbarHTML(cfg);
  const editorBodyHTML = buildCodeEditorWithGutterHTML(
    cfg.editorId || 'py-skill-editor',
    cfg.codeDraft || '',
    cfg.minHeight || 270,
    null,
    true
  );
  const drawerHTML = cfg.drawerHTML ? trustedCodeHtml(cfg.drawerHTML) : '';
  const afterDrawerHTML = cfg.afterDrawerHTML ? trustedCodeHtml(cfg.afterDrawerHTML) : '';
  return isSection
    ? html`<section class="${frameClass}">${topbarHTML}${editorBodyHTML}${drawerHTML}${afterDrawerHTML}</section>`
    : html`<div class="${frameClass}">${topbarHTML}${editorBodyHTML}${drawerHTML}${afterDrawerHTML}</div>`;
}

/** @param {import('../types.d.ts').ZenIdeShellOpts} opts */
function buildCanonicalIdeDockHTML(opts) {
  const cfg = opts || {};
  if (cfg.customDockHTML) return trustedCodeHtml(cfg.customDockHTML);
  const isPassed = !!cfg.isPassed;
  const runAttr = cfg.runAttr || '';
  const runStatus = cfg.runStatus || null;
  const isRunning = runStatus === 'running';
  const nextAttr = cfg.nextAttr || '';
  const nextLabel = cfg.nextLabel || 'Далее';
  const nextBtnHTML = nextAttr
    ? html`<button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec"${safeAttrList(nextAttr)}${safeAttr('disabled', Boolean(cfg.nextDisabled))}><span>${nextLabel}</span></button>`
    : '';
  const passedTopHTML = cfg.passedTopHTML ? trustedCodeHtml(cfg.passedTopHTML) : '';

  if (isPassed) {
    if (cfg.passedDockHTML) return trustedCodeHtml(cfg.passedDockHTML);
    return html`
      <div class="zshell-stack-col">
        ${passedTopHTML}
        <div class="ti-ide-dock${!nextBtnHTML ? ' u-grid-1' : ''}">
          <button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec u-flex-1"${safeAttrList(runAttr)}>
            <span>${isRunning ? 'Проверяю...' : 'Проверить снова'}</span>
          </button>
          ${nextBtnHTML}
        </div>
      </div>`;
  }
  return html`
    <div class="ti-ide-dock ${!nextBtnHTML ? 'u-grid-1' : ''}">
      <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center"${safeAttrList(runAttr)}>
        <span>${isRunning ? 'Проверяю...' : 'Проверить решение'}</span>
      </button>
      ${nextBtnHTML}
    </div>`;
}

/** @param {import('../types.d.ts').ZenIdeShellOpts} opts */
export function buildCanonicalIdeSplitHTML(opts) {
  const cfg = opts || {};
  const socraticHints = Array.isArray(cfg.socraticHints) ? cfg.socraticHints : [];
  const hintLevel = Number(cfg.hintLevel) || 0;
  const hintAttr = cfg.hintAttr || '';
  const noteBtnAttr = cfg.noteBtnAttr || '';
  const noteBtnTitle = cfg.noteBtnTitle || 'Открыть конспект темы';
  const stageBadgeHTML = cfg.stageBadgeHTML ? trustedCodeHtml(cfg.stageBadgeHTML) : '';
  const isSolved = !!cfg.isSolved;
  const topRightExtraHTML = cfg.topRightExtraHTML ? trustedCodeHtml(cfg.topRightExtraHTML) : '';
  const topRowHTML =
    isSolved || stageBadgeHTML || topRightExtraHTML
      ? html`<div class="ti-ide-spec-top zshell-head-row">
         <div class="u-inline-row u-gap-8 u-wrap">${stageBadgeHTML}</div>
         <div class="u-inline-row u-gap-8 u-wrap">
           ${isSolved ? html`<span class="ti-ide-spec-badge">✓ Решена</span>` : ''}
           ${topRightExtraHTML}
         </div>
       </div>`
      : '';

  const hasHintChip = socraticHints.length > 0 && hintAttr;
  const hasNoteChip = Boolean(noteBtnAttr);
  const iconClusterHTML =
    hasHintChip || hasNoteChip
      ? html`<div class="ti-ide-icon-cluster">
         ${
           hasHintChip
             ? html`
           <button type="button" class="ti-ide-icon-chip ${hintLevel > 0 ? 'is-active' : ''}"${safeAttrList(hintAttr)} title="Наставник Сократ (${hintLevel}/${socraticHints.length})" aria-label="Наставник Сократ (${hintLevel} из ${socraticHints.length})"${safeAttr('disabled', hintLevel >= socraticHints.length)}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
           </button>
         `
             : ''
         }
         ${
           hasNoteChip
             ? html`
           <button type="button" class="ti-ide-icon-chip"${safeAttrList(noteBtnAttr)} title="${noteBtnTitle}" aria-label="${noteBtnTitle}">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
           </button>
         `
             : ''
         }
       </div>`
      : '';

  const editorFrameHTML = buildZenEditorFrameHTML({
    tag: 'section',
    frameClass: 'zen-editor-frame ti-ide-editor-frame',
    barClass: 'ti-ide-editor-bar',
    customFileHTML: html`<span class="zshell-head-label"><span class="srs-live-status-dot"></span>solution.py</span>`,
    toolsClass: 'ti-ide-editor-tools',
    toolsExtraHTML: cfg.toolsExtraHTML || '',
    kbdClass: 'ti-ide-kbd-hint hide-on-mobile',
    resetBtnClass: 'ti-ide-reset-icon',
    resetAttr: cfg.resetAttr || '',
    resetTitle: 'Сбросить код',
    resetAriaLabel: 'Сбросить код',
    resetLabel: '',
    editorId: cfg.editorId || 'py-skill-editor',
    codeDraft: cfg.codeDraft || '',
    minHeight: cfg.minHeight || 270,
    drawerHTML: cfg.drawerHTML || '',
    afterDrawerHTML: cfg.afterDrawerHTML || '',
  });

  const dockHTML = buildCanonicalIdeDockHTML({
    customDockHTML: cfg.customDockHTML,
    passedDockHTML: cfg.passedDockHTML,
    isPassed: cfg.isPassed,
    runAttr: cfg.runAttr,
    runStatus: cfg.runStatus,
    nextAttr: cfg.nextAttr,
    nextLabel: cfg.nextLabel,
    nextDisabled: cfg.nextDisabled,
    passedTopHTML: cfg.passedTopHTML,
  });

  return html`
    ${cfg.mobileSheetHTML ? trustedCodeHtml(cfg.mobileSheetHTML) : ''}
    <div class="ti-ide-split">
      <div class="ti-ide-col-left">
        <section class="ti-ide-spec-card">
          ${cfg.breadcrumbsHTML ? trustedCodeHtml(cfg.breadcrumbsHTML) : ''}
          ${topRowHTML}
          <div class="ti-ide-head-row">
            <h2 class="ti-ide-spec-title">${cfg.title || 'Задача'}</h2>
            ${iconClusterHTML}
          </div>
          <div class="ti-ide-spec-desc">${cfg.descHTML ? trustedCodeHtml(cfg.descHTML) : ''}</div>
          ${cfg.examplesHTML ? trustedCodeHtml(cfg.examplesHTML) : ''}
          ${cfg.leftExtraHTML ? trustedCodeHtml(cfg.leftExtraHTML) : ''}
          ${cfg.hintsHTML ? html`<div class="ti-ide-socrat-wrap">${trustedCodeHtml(cfg.hintsHTML)}</div>` : ''}
        </section>
      </div>
      <div class="ti-ide-col-right">
        ${editorFrameHTML}
        ${dockHTML}
      </div>
    </div>`;
}

/** @param {import('../types.d.ts').IdeTaskObj} tObj */
function buildZenTaskBreadcrumbsHTML(tObj) {
  const skId = String(tObj.skillId || '').trim();
  const sk = skId && PY_SKILLS_BY_ID ? PY_SKILLS_BY_ID[skId] : null;
  /** @type {import('../types.d.ts').UnitObj | null} */
  let unit = null;
  if (skId && Array.isArray(ALL_UNITS_COMBINED)) {
    unit =
      ALL_UNITS_COMBINED.find(
        (u) =>
          u &&
          Array.isArray(u.skills) &&
          u.skills.some((/** @type {import('../types.d.ts').SkillObj} */ s) => s && s.id === skId)
      ) || null;
    if (!unit && skId.includes('.')) {
      const uid = skId.split('.').slice(0, 2).join('.');
      unit = ALL_UNITS_COMBINED.find((u) => u && u.id === uid) || null;
    }
  }
  const tier = skId ? getEffectiveSkillTier(skId) || unit?.tier || 1 : unit?.tier || 1;
  const shieldSvg =
    '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const cleanUnit = cleanUnitTitle(unit?.id, unit ? unit.title : '')
    .replace(/^Часть\s+[IVX]+\s*[—–-]\s*/i, '')
    .trim();
  const cleanSkill = cleanNoteTitle(
    (sk ? String(sk.title || '') : String(tObj.topic || '')).replace(
      /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}|\uFE0F|\s)+/u,
      ''
    )
  );
  const shortSkill = cleanStepTitle(cleanSkill);
  const showUnit = Boolean(cleanUnit && cleanUnit !== cleanSkill && cleanUnit !== shortSkill);
  const taskUnitsHref = '#' + (sk?.routePrefix || unit?.routePrefix || '/path');
  if (!showUnit && !shortSkill) return '';
  return `
    <nav class="srs-note-breadcrumbs zen-task-breadcrumbs zshell-crumb-bar" aria-label="Путь задачи">
      <a href="${taskUnitsHref}" class="srs-breadcrumb-track crumb-track" title="К юнитам">${shieldSvg}<span>Эшелон ${tier}</span></a>
      ${showUnit ? `<span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span><a href="${taskUnitsHref}" class="srs-breadcrumb-topic crumb-topic" title="К юнитам: ${escapeHtmlStr(cleanUnit)}">${escapeHtmlStr(cleanUnit)}</a>` : ''}
      ${shortSkill ? `<span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span><span class="srs-breadcrumb-skill crumb-skill" title="${escapeHtmlStr(cleanSkill)}">${escapeHtmlStr(shortSkill)}</span>` : ''}
    </nav>`;
}

/**
 * @param {import('../types.d.ts').IdeTaskObj} tObj
 * @param {import('../types.d.ts').UnifiedZenIdeParams} params
 * @param {string | null | undefined} runStatus
 * @param {boolean} isZenSurrendered
 * @param {string} nextBtnAttr
 */
function buildZenSolutionCardHTML(tObj, params, runStatus, isZenSurrendered, nextBtnAttr) {
  if (params.context === 'mock' || (runStatus !== 'pass' && !isZenSurrendered)) return '';
  const explanationText = tObj && typeof tObj.explanation === 'string' ? tObj.explanation.trim() : '';
  let cleanSolution = tObj && typeof tObj.solution === 'string' ? tObj.solution.replace(/\r\n/g, '\n').trim() : '';
  if (cleanSolution) {
    const solLines = cleanSolution.split('\n');
    const firstSolLine = solLines[0].trim();
    const titleNorm = String(tObj.title || '')
      .trim()
      .toLowerCase();
    if (
      solLines.length > 1 &&
      firstSolLine.startsWith('#') &&
      titleNorm &&
      firstSolLine
        .replace(/^#+\s*/, '')
        .trim()
        .toLowerCase() === titleNorm
    ) {
      cleanSolution = solLines.slice(1).join('\n').trim();
    }
  }
  if (!cleanSolution && !explanationText) return '';
  const _solNextMatch =
    params.context === 'sprint' ? String(nextBtnAttr || '').match(/data-py-next-task-btn="([^"]+)"/) : null;
  const _solNextHintAttr = _solNextMatch ? `data-rate-next-tid="${escapeHtmlStr(_solNextMatch[1])}"` : '';
  const _solNextLabel =
    params.nextBtnLabel && String(params.nextBtnLabel).trim() ? String(params.nextBtnLabel).trim() : 'Следующая задача';
  const _solFooterHTML =
    isZenSurrendered && runStatus !== 'pass'
      ? `<div class="zen-solution-actions"><button type="button" class="btn btn-zen-sol-again" data-rate-task-srs="${tObj.id}:again" data-rate-ctx="${escapeHtmlStr(params.context || 'sprint')}" ${_solNextHintAttr}>Не знаю</button><button type="button" class="btn btn-zen-sol-next" ${nextBtnAttr}>${escapeHtmlStr(_solNextLabel)}</button></div>`
      : '';
  return `
    <div class="snippet-wrap zen-solution-card" role="region" aria-label="Эталонное решение">
      <div class="code-run-bar zen-solution-bar">
        <span class="zen-solution-title"><span>Эталон решения</span></span>
        ${cleanSolution ? `<button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать эталон">Копировать</button>` : ''}
      </div>
      ${cleanSolution ? `<pre class="zen-solution-pre" data-code-decorated="1"><code>${highlightPythonTokens(escapeHtmlStr(cleanSolution))}</code></pre>` : ''}
      ${explanationText ? `<div class="zen-solution-explain">${formatTaskRichHTML(explanationText)}</div>` : ''}
      ${_solFooterHTML}
    </div>`;
}

/**
 * @param {number | string} tid
 * @param {string} context
 * @param {string} runBtnAttr
 * @param {string} nextBtnAttr
 */
function buildZenPassedRateDockHTML(tid, context, runBtnAttr, nextBtnAttr) {
  const ratePromptText =
    context === 'practice_review' ? 'Оцени задачу – и сразу к следующей' : 'Оцени задачу, чтобы перейти дальше';
  const nextHintMatch =
    context === 'sprint' ? String(nextBtnAttr || '').match(/data-py-next-task-btn="([^"]+)"/) : null;
  const nextHintAttr = nextHintMatch?.[1] ? `data-rate-next-tid="${escapeHtmlStr(nextHintMatch[1])}"` : '';
  return `
    <div class="zen-rate-dock finish-rating-panel" role="group" aria-label="Оценка сложности задачи">
      <div class="zen-rate-meta"><span>${ratePromptText}</span><button type="button" class="zen-rate-retry-btn" ${runBtnAttr}>Проверить снова</button></div>
      <div class="fc-rate-row note-rate-row rating-buttons-grid u-grid-3">
        <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again u-rate-btn-fail" data-rate-task-srs="${tid}:again" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr}><span class="srs-btn-title rate-label u-title-sm">Сложно</span></button>
        <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good u-rate-btn-ok" data-rate-task-srs="${tid}:good" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr}><span class="srs-btn-title rate-label u-title-sm">Нормально</span></button>
        <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy c-btn-easy" data-rate-task-srs="${tid}:easy" data-rate-ctx="${escapeHtmlStr(context)}" ${nextHintAttr} ><span class="srs-btn-title rate-label u-title-sm">Легко</span></button>
      </div>
    </div>`;
}

/** @param {import('../types.d.ts').UnifiedZenIdeParams} params */
export function buildUnifiedZenIdeHTML(params) {
  const tObj = params.task || /** @type {import('../types.d.ts').IdeTaskObj} */ ({ id: 0, title: '' });
  const tid = tObj.id;
  const editorId = params.editorId || 'py-skill-editor';
  let codeDraft = String(params.codeDraft || '');
  if (codeDraft.includes('\uFFFD')) {
    const sane = codeDraft
      .split('\n')
      .filter((l) => !l.includes('\uFFFD'))
      .join('\n')
      .trim();
    codeDraft = sane || String(tObj.initialCode || '');
  }
  const socraticHints = params.socraticHints || [];
  const hintLevel = params.hintLevel || 0;
  const runStatus = params.runStatus;
  const runOutput = params.runOutput || '';
  const isSolved = !!params.isSolved;
  const context = params.context || 'sprint';
  const nextBtnLabel = (params.nextBtnLabel || 'Следующая задача').replace(/\s*[➔→]+$/u, '');
  const nextBtnAttr = params.nextBtnAttr || `data-py-next-task-btn="${tid}"`;
  const runBtnAttr = params.runBtnAttr || `data-py-run-task="${tid}"`;
  const resetBtnAttr = params.resetBtnAttr || `data-py-reset-task="${tid}"`;
  const hintBtnAttr = params.hintBtnAttr || `data-py-task-hint`;
  const swiperHTML = params.swiperHTML || '';
  const backBtnHTML = params.backBtnHTML || '';
  const drawerTab = params.drawerTab || 'tests';
  const drawerCollapsed =
    params.drawerCollapsed === undefined || params.drawerCollapsed === null ? !runStatus : !!params.drawerCollapsed;
  const accSliceOpen = !!params.accSliceOpen;
  const spec = buildTaskSpecDetails(tObj);

  let cleanDesc = String(tObj.desc || '')
    .replace(/^<p>\s*<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i, '<p>')
    .replace(/^<p>\s*Задание\s*[:.-]?\s*/i, '<p>')
    .replace(/^<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i, '')
    .replace(/^Задание\s*[:.-]?\s*/i, '')
    .trim();
  if (
    /^<p>[\s\S]*<\/p>$/i.test(cleanDesc) &&
    !/<\/p>[\s\S]*<p\b/i.test(cleanDesc) &&
    !/<(?:ul|ol|pre|div|table)\b/i.test(cleanDesc)
  ) {
    cleanDesc = cleanDesc
      .replace(/^<p>/i, '')
      .replace(/<\/p>$/i, '')
      .trim();
  }
  cleanDesc = formatTaskRichHTML(cleanDesc);
  const ioCardHtml = /io-flow-block|io-flow-row|dataflow-card/i.test(cleanDesc) ? '' : spec.ioCard || '';
  const cleanTierLabel =
    String(tObj.tier || 'Уровень 1')
      .replace(/^[^\p{L}\p{N}]+/u, '')
      .trim() || 'Уровень 1';
  const shortNextLabel = /^(?:Следующая задача|К следующему конспекту)/i.test(nextBtnLabel)
    ? 'Далее'
    : String(nextBtnLabel || '').replace(/\s*[➔→]+$/u, '');
  const shownHints = buildSocraticHintsListHTML(socraticHints, hintLevel, { mode: 'count' });
  const taskNoteId = context !== 'mock' ? getTaskCanonicalNoteId(tObj, params.ownerKid) : '';
  const failedAttempts = Number(params.failedAttempts) || 0;
  const showTaskBreadcrumbs = context !== 'mock' && !(context === 'sprint' && editorId === 'py-skill-editor');
  const taskBreadcrumbsHTML = showTaskBreadcrumbs ? buildZenTaskBreadcrumbsHTML(tObj) : '';

  const conditionHTML = `<div class="lesson-theory zen-task-desc"><h3 class="zen-task-title">${escapeHtmlStr(tObj.title || 'Задание')}</h3>${cleanDesc ? `<div>${cleanDesc}</div>` : ''}</div>${ioCardHtml || buildCanonicalExamplesHTML(tObj, cleanDesc)}`;
  const sliceAccordionHTML = spec.sliceVisual
    ? `<div class="zen-accordion ${accSliceOpen ? 'is-open' : ''}" data-zen-accordion="slice"><div class="zen-accordion-header" data-zen-toggle-acc="slice"><span>📐 Анатомия среза <span class="zshell-mono-dim">[start:stop:step]</span></span><span class="acc-meta-right"><span class="acc-icon">${accSliceOpen ? '▲' : '▾'}</span></span></div><div class="zen-accordion-content ${accSliceOpen ? 'u-is-block' : 'u-is-hidden'}">${spec.sliceVisual}</div></div>`
    : '';
  const miniDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus,
    runOutput,
    drawerTab,
    drawerCollapsed,
    tabAttr: 'data-zen-drawer-tab',
    toggleAttr: 'data-zen-toggle-drawer',
    dataAttr: `data-zen-drawer="${editorId}"`,
  });

  const isZenSurrendered = context !== 'mock' && !!uiSession?.zenSurrenderedTasks?.[String(tObj.id)];
  const twoFailBannerHTML =
    context !== 'mock' && runStatus === 'fail' && failedAttempts >= 2 && !isZenSurrendered
      ? `<div class="ide-note-ref-banner ide-note-ref-banner--minimal" role="region" aria-label="Показать эталонное решение"><div class="ide-note-ref-actions"><button type="button" class="btn btn-zen-surrender" data-zen-surrender-task="${tObj.id}" data-zen-surrender-skill="${escapeHtmlStr(tObj.skillId || '')}" data-zen-surrender-fails="${failedAttempts}">Сдаюсь</button></div></div>`
      : '';
  const solutionCardHTML = buildZenSolutionCardHTML(tObj, params, runStatus, isZenSurrendered, nextBtnAttr);
  const taskPassedDockHTML =
    context !== 'mock' && runStatus === 'pass' ? buildZenPassedRateDockHTML(tid, context, runBtnAttr, nextBtnAttr) : '';
  const triumphBannerHTML =
    context === 'mock'
      ? `<div class="triumph-celebration-banner ${runStatus === 'pass' ? 'is-active' : ''}"><div><div class="triumph-text-title">🏆 Задача решена чисто!</div><div class="zshell-meta-sub">Задание решено и добавлено в прогресс эшелона</div></div><button type="button" class="btn-triumph-next" ${nextBtnAttr} title="${escapeHtmlStr(nextBtnLabel)}">${escapeHtmlStr(shortNextLabel)}</button></div>`
      : '';
  const mobileProblemSheetHTML = `<div class="zen-problem-sheet-backdrop" id="zen-problem-sheet" data-close-zen-problem-sheet role="dialog" aria-modal="true" aria-label="Условие задачи"><div class="zen-problem-sheet" data-ui-stop="1"><div class="zen-problem-sheet-head"><span>📋 Условие задачи</span><button type="button" class="btn btn-ghost zen-problem-sheet-close" data-close-zen-problem-sheet aria-label="Закрыть">✕ Закрыть</button></div><div class="zen-problem-sheet-body">${conditionHTML}${sliceAccordionHTML}</div></div></div>`;

  const noteBtnAttr = taskNoteId
    ? `data-open-ide-note-modal="${escapeHtmlStr(taskNoteId)}" data-note-task-id="${tObj.id}"`
    : params.ownerKid
      ? `data-zen-open-cheatsheet="${escapeHtmlStr(params.ownerKid)}"`
      : '';
  const isPracticeReviewCtx = context === 'practice_review';
  return buildCanonicalIdeSplitHTML({
    mobileSheetHTML: mobileProblemSheetHTML,
    breadcrumbsHTML: taskBreadcrumbsHTML,
    stageBadgeHTML: isPracticeReviewCtx
      ? ''
      : `${backBtnHTML}<span class="u-fs-74 u-fw-700 u-muted">${escapeHtmlStr(cleanTierLabel)}</span>`,
    isSolved: isPracticeReviewCtx ? false : isSolved,
    topRightExtraHTML: swiperHTML,
    title: tObj.title || 'Задание',
    socraticHints,
    hintLevel,
    hintAttr: hintBtnAttr,
    noteBtnAttr,
    noteBtnTitle: taskNoteId ? 'Открыть конспект темы без потери кода' : 'Открыть конспект текущей темы в шпаргалке',
    descHTML: cleanDesc,
    examplesHTML: ioCardHtml || buildCanonicalExamplesHTML(tObj, cleanDesc),
    leftExtraHTML: sliceAccordionHTML,
    hintsHTML: shownHints,
    editorId,
    codeDraft,
    minHeight: 270,
    resetAttr: resetBtnAttr,
    drawerHTML: miniDrawerHTML,
    afterDrawerHTML: `${twoFailBannerHTML}${solutionCardHTML}`,
    isPassed: runStatus === 'pass',
    passedDockHTML: taskPassedDockHTML,
    passedTopHTML: triumphBannerHTML,
    runAttr: runBtnAttr,
    runStatus,
    nextAttr: nextBtnAttr,
    nextLabel: shortNextLabel,
  });
}

/** @param {import('../types.d.ts').IdeTaskObj | null | undefined} tObj */
export function buildSocraticHintsForTask(tObj) {
  const customSteps =
    tObj && Array.isArray(tObj.socraticSteps) && tObj.socraticSteps.length
      ? tObj.socraticSteps.map((/** @type {unknown} */ s) => String(s || '').trim()).filter(Boolean)
      : tObj && Array.isArray(tObj.hints) && tObj.hints.length
        ? tObj.hints.map((/** @type {unknown} */ s) => String(s || '').trim()).filter(Boolean)
        : [];
  if (customSteps.length > 0) {
    return customSteps.slice(0, 4).map((/** @type {string} */ s) => formatTaskRichHTML(s, { inline: true }));
  }
  const rawHint = String(tObj?.hint || '').trim();
  if (!rawHint) return [];
  const parsed = rawHint
    .split(/(?:^|\s+)Шаг\s+\d+\s*:\s*/)
    .map((/** @type {string} */ s) => s.trim())
    .filter(Boolean);
  return (parsed.length ? parsed : [rawHint]).slice(0, 4).map((s) => formatTaskRichHTML(s, { inline: true }));
}
