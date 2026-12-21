import { NODES, STAGES } from '../../data/curriculum_core.js';
import { ROUTE_ICONS } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { mapViewState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  getEchelonDisplayNum,
  getEchelonMeta,
  getEchelonProgress,
  getEchelonUnitsAndChapters,
  isUnitCompleted,
  resolveEchelonId,
} from '../domain/echelons.js';
import { collectDuePracticeTasksQueue } from '../domain/practical_srs.js';
import { collectDueCardsQueue, collectDueNotesQueue } from '../domain/srs.js';
import {
  ALL_UNITS_COMBINED,
  cleanUnitTitle,
  getDefaultActiveEchelonId,
  getOrderedEchelons,
  getSkillCompletionBreakdown,
  getTrackForUnit,
  getUnitCompletionSummary,
  pluralizeRu,
} from '../domain/tracks.js';
import { showEchelonTriumphModal } from './dashboard.js';
import { renderEchelonCardsModalHTML, viewPathSerpentine } from './path_serpentine.js';
import { buildPriorityRoadmapWidgetHTML } from './python_mastery.js';
import { nodeCardHTML } from './skill_matrix.js';
import { buildRouteChaptersHTML, buildSpectralProgressBarHTML } from './tech_interview_view.js';

export function _v0_viewOldStagesMap() {
  const stagesHTML = STAGES.map((s, i) => {
    const nodes = NODES.filter((n) => n.stage === i);

    const isLast = i === STAGES.length - 1;

    return `

      <div class="stage">

        <div class="stage__spine">

          <div class="stage__dot">${i + 1}</div>

        </div>

        <div class="stage__body">

          <h2 class="stage__title">${s.title}</h2>

          <p class="stage__desc meta">${s.desc}</p>

          <div class="node-grid">${nodes.map(nodeCardHTML).join('')}</div>

        </div>

      </div>`;
  }).join('');

  return `

    <div class="container">

      <h1 class="u-mb-6">Карта навыков</h1>

      <p class="meta" style="margin-bottom:26px;">Порядок задаётся зависимостями, а не номерами модулей. Нажми на открытую тему, чтобы посмотреть, что внутри.</p>

      ${stagesHTML}

    </div>`;
}

function renderProPathEmptyEchelon(curEchId) {
  const devMeta = getEchelonMeta(curEchId === 'all' ? getDefaultActiveEchelonId() : curEchId);
  const nextAvailMeta = getEchelonMeta(getDefaultActiveEchelonId());
  const isLight = isLightThemeActive();
  return `
    <div class="path-screen-layout pro-path-screen-layout">
      <div class="container path-pro-wrap">
        <div class="pro-hero-card">
          <div class="pro-hero-top">
            <div class="pro-hero-breadcrumb-line u-kicker-mono">
              <span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
                <span>${devMeta.icon} Эшелон ${devMeta.tier} · ${escapeHtmlStr(devMeta.shortTitle)}</span>
                <span style="font-size:0.6rem;opacity:0.8;">▼</span>
              </span>
              <span class="u-dim-35">•</span>
              <span>В разработке</span>
            </div>
            <button type="button" class="path-mode-btn c-path-mode-pill c-path-mode-pill--sm" data-set-path-mode="game">
              <span>🎮 Змейка</span>
            </button>
          </div>
          <div class="pro-hero-card-head">
            <div class="pro-hero-card-left">
              <h2 class="pro-hero-title">${devMeta.icon} ${escapeHtmlStr(devMeta.title)} — раздел в разработке</h2>
              <p class="pro-hero-desc" style="font-size:0.88rem;color:var(--ink-soft);line-height:1.5;max-width:580px;margin:6px 0 12px;">Скоро появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p>
            </div>
            <button type="button" class="pro-hero-cta" data-select-echelon="${nextAvailMeta.id}">К ${escapeHtmlStr(nextAvailMeta.shortTitle)} ➔</button>
          </div>
        </div>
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
          <div class="path-echelon-cards-list">${renderEchelonCardsModalHTML(curEchId)}</div>
        </div>
      </div>
    </div>`;
}

function buildProPathHeroCardHTML(
  curEchId,
  curTierNum,
  curEchelonMeta,
  nextEchMetaPro,
  orderedProEchelons,
  allUnits,
  isEchelonFullyMastered
) {
  const isLight = isLightThemeActive();
  const proEchelonTabsHTML = `
    <div class="pro-echelon-bar">
      <nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${orderedProEchelons
          .map(
            (em) =>
              `<button type="button" role="tab" aria-selected="${curEchId === em.id ? 'true' : 'false'}" class="pro-echelon-tab-btn ${curEchId === em.id ? 'is-active' : ''}" data-select-echelon="${em.id}" title="${escapeHtmlStr(em.title)}">Эшелон ${em.tier}</button>`
          )
          .join('')}
        <button type="button" role="tab" aria-selected="${curEchId === 'all' ? 'true' : 'false'}" class="pro-echelon-tab-btn ${curEchId === 'all' ? 'is-active' : ''}" data-select-echelon="all">Все</button>
      </nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${ROUTE_ICONS.snake}<span>Змейка</span></button>
    </div>`;

  if (!isEchelonFullyMastered) {
    const proDoneCount = allUnits.filter(isUnitCompleted).length;
    const proEchelonPct = allUnits.length > 0 ? Math.round((proDoneCount / allUnits.length) * 100) : 0;
    return `
      <div class="pro-hero-card">
        <div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${curEchId === 'all' ? 'Все эшелоны' : `Эшелон ${curTierNum}`}</span>
            <span style="font-size:0.62rem;opacity:0.65;" aria-hidden="true">▾</span>
          </button>
          <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${ROUTE_ICONS.snake}<span>Змейка</span></button>
        </div>
        ${proEchelonTabsHTML}
        <div class="pro-hero-card-head">
          <div class="pro-hero-card-left">
            <div class="pro-hero-title-row">
              <h1 class="pro-hero-title">${curEchId === 'all' ? 'Все 4 эшелона' : escapeHtmlStr(curEchelonMeta.title)}</h1>
            </div>
          </div>
        </div>
        ${buildSpectralProgressBarHTML(proEchelonPct, `Прогресс эшелона: ${curEchId === 'all' ? 'Все эшелоны' : curEchelonMeta.title}`)}
      </div>`;
  }

  return `
    <div class="pro-hero-card c-pro-hero-done">
      <div class="pro-hero-top">
        <div class="pro-hero-breadcrumb-line u-kicker-mono">
          <span class="echelon-interactive-pill pro-echelon-mobile-pill c-pro-done-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" >
            <span>${curEchelonMeta.icon} Эшелон ${curTierNum}</span>
            <span class="c-pro-done-pct">100% ✓</span>
          </span>
          <span class="u-emerald u-fw-700">ВСЕ ${allUnits.length} УРОКОВ СДАНЫ</span>
        </div>
      </div>
      ${proEchelonTabsHTML}
      <div class="pro-hero-card-head">
        <div class="pro-hero-card-left">
          <h2 class="pro-hero-title" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span>${curEchelonMeta.icon} Эшелон освоен на 100%</span>
            <span class="c-pro-ready-chip">100% READY</span>
          </h2>
          <p class="pro-hero-desc" style="font-size:0.88rem;color:var(--ink-soft);line-height:1.5;max-width:580px;margin-bottom:12px;">
            Поздравляем! Вы закрыли все ${allUnits.length} уроков и задачи Zen IDE этапа «${escapeHtmlStr(curEchelonMeta.title)}».
          </p>
          <div class="pro-hero-meta-badges" style="display:flex;gap:10px;margin-bottom:16px;font-family:var(--font-m,monospace);font-size:0.72rem;">
            <span class="c-pro-mastery-tag">💎 100% мастерства</span>
            <span class="c-pro-market-tag">⚡ Market Ready</span>
          </div>
        </div>
      </div>
      <div class="c-pro-done-foot">
        <button type="button" class="pro-hero-cta c-pro-done-cta" data-select-echelon="${nextEchMetaPro.id}">
          <span>${nextEchMetaPro.icon} Открыть ${escapeHtmlStr(`Эшелон ${nextEchMetaPro.tier}`)}</span>
        </button>
      </div>
      ${buildSpectralProgressBarHTML(100, 'Прогресс эшелона')}
    </div>`;
}

function buildProPathUnitRow(u, allUnits, activeUnitIndex) {
  const isCompleted = isUnitCompleted(u);
  const isActive = allUnits.findIndex((x) => x.id === u.id) === activeUnitIndex;
  const unitTokens = [];
  (u.skills || []).forEach((s) => {
    const m = String(s.title || '').match(/\(([^)]+)\)/);
    if (m && m[1]) {
      m[1].split(',').forEach((tok) => {
        const cleanTok = tok.trim();
        if (cleanTok && cleanTok.length < 24 && !unitTokens.includes(cleanTok)) unitTokens.push(cleanTok);
      });
    } else {
      const cleanT = String(s.title || '')
        .replace(/^[\d.]+\s*[:·•-]\s*/, '')
        .trim();
      if (cleanT && cleanT.length < 20 && !unitTokens.includes(cleanT)) unitTokens.push(cleanT);
    }
  });

  const uSum = getUnitCompletionSummary(u);
  const uSkills = Array.isArray(u.skills) ? u.skills : [];
  const unitSubitems = [];
  let nextSkillPicked = false;
  uSkills.forEach((s) => {
    const sRaw = String(s.title || s.name || s.id || '')
      .replace(/^[\d.]+\s*[:·•-]?\s*/, '')
      .trim();
    const mParen = sRaw.match(/^(.*?)\s*\((.*?)\)$/);
    const sClean = mParen && mParen[1].trim() ? mParen[1].trim() : sRaw;
    const bd = getSkillCompletionBreakdown(s.id);
    const sDone = Boolean(bd.fullyCompleted || bd.allMaterialsDone);
    const isNextS = isActive && !sDone && !nextSkillPicked;
    if (isNextS) nextSkillPicked = true;
    let statusLbl = '';
    if (bd.fullyCompleted) statusLbl = 'сдан';
    else if (bd.allMaterialsDone) statusLbl = 'готово';
    else if (bd.doneMaterials > 0 && bd.mp > 0) statusLbl = `${bd.mp}%`;
    unitSubitems.push({
      title: sClean || 'Тема',
      status: statusLbl,
      state: sDone ? 'done' : isNextS ? 'next' : 'todo',
      isExam: false,
      attrs: `data-py-open-skill="${s.id}"`,
    });
  });
  if (uSkills.length > 0) {
    unitSubitems.push({
      title: 'Рубежный зачёт',
      status: uSum.isUnitTestPassed ? 'сдан' : '',
      state: uSum.isUnitTestPassed ? 'done' : isActive && uSum.allMaterialsDone ? 'next' : 'exam',
      isExam: true,
      attrs: `data-open-unit-exam="${u.id}"`,
    });
  }

  let chipText = '';
  let chipTitle = '';
  if (uSum.fullyCompleted) chipText = '100%';
  else if (uSum.unitPct > 0) {
    chipText = `${uSum.unitPct}%`;
    chipTitle = uSum.isUnitTestPassed ? 'Зачёт сдан, остались материалы' : 'В процессе';
  }

  return {
    title: cleanUnitTitle(u.id, u.title),
    subtitleHTML: unitTokens.length ? escapeHtmlStr(unitTokens.slice(0, 4).join(', ')) : '',
    chipText,
    chipTitle,
    isDone: isCompleted,
    isActive,
    hasPartial: !uSum.fullyCompleted && uSum.unitPct > 0,
    attrs: `data-unit-id="${u.id}"`,
    subitems: unitSubitems.length >= 2 ? unitSubitems : null,
    doneLabel: 'Пройден',
    activeLabel: 'Текущий урок',
    unlockedLabel: 'Урок',
  };
}

function bindProBeaconObserver() {
  const initProBeaconObserver = () => {
    try {
      const heroEl = document.querySelector('.pro-hero-card');
      const beaconEl = document.getElementById('pro-floating-beacon');
      if (heroEl && beaconEl && globalThis.IntersectionObserver) {
        runtimeCache.proBeaconObs?.disconnect?.();
        const obs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              beaconEl.style.display = entry.isIntersecting ? 'none' : 'inline-flex';
            });
          },
          { threshold: 0.1 }
        );
        obs.observe(heroEl);
        runtimeCache.proBeaconObs = obs;
      }
    } catch (err) {
      logRuntimeWarning('views/pro_path', err);
    }
  };
  if (globalThis.requestAnimationFrame) requestAnimationFrame(initProBeaconObserver);
  else setTimeout(initProBeaconObserver, 0);
}

function buildProHybridSrsHTML() {
  const dueCardsCnt = collectDueCardsQueue().length;
  const dueNotesCnt = collectDueNotesQueue().length;
  const dueTasksCnt = collectDuePracticeTasksQueue('all', false).length;
  const totalProSrsDue = dueCardsCnt + dueNotesCnt + dueTasksCnt;
  if (totalProSrsDue <= 0) return '';
  const proSrsParts = [];
  if (dueCardsCnt > 0)
    proSrsParts.push(`${dueCardsCnt} ${pluralizeRu(dueCardsCnt, 'карточка', 'карточки', 'карточек')}`);
  if (dueNotesCnt > 0)
    proSrsParts.push(`${dueNotesCnt} ${pluralizeRu(dueNotesCnt, 'конспект', 'конспекта', 'конспектов')}`);
  if (dueTasksCnt > 0) proSrsParts.push(`${dueTasksCnt} ${pluralizeRu(dueTasksCnt, 'задача', 'задачи', 'задач')}`);
  return `
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС">
      <div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${totalProSrsDue}</span></div>
        <div class="ti-bento-srs__sub">${proSrsParts.join(' · ')}</div>
      </div>
      <div class="ti-bento-srs__foot">
        <a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta" style="text-decoration:none;">Повторить</a>
      </div>
    </section>`;
}

export function viewProPath(options) {
  options = options || {};
  ensureExtendedState();

  const curEchelon =
    options.echelon !== undefined ? options.echelon : (state && state.selectedEchelon) || getDefaultActiveEchelonId();
  const curEchId = curEchelon === 'all' ? 'all' : resolveEchelonId(curEchelon);
  const { units: allUnits, chapters } = getEchelonUnitsAndChapters(curEchId, ALL_UNITS_COMBINED);
  chapters.forEach((ch, idx) => {
    ch.displayNum = idx + 1;
  });

  if (!allUnits || allUnits.length === 0) return renderProPathEmptyEchelon(curEchId);

  let activeUnitIndex = allUnits.findIndex((u) => !isUnitCompleted(u));
  if (activeUnitIndex === -1) activeUnitIndex = Math.max(0, allUnits.length - 1);
  const curActiveUnit = allUnits[activeUnitIndex] || allUnits[0] || ALL_UNITS_COMBINED[0];
  const activeChap = chapters.find((c) => c.units.some((u) => u.id === curActiveUnit.id)) ||
    chapters[0] || { num: 1, chapterNum: 1, title: 'Python Core', units: allUnits };

  const curTierNum =
    curEchId === 'all' ? curActiveUnit.tier || getEchelonDisplayNum('start') : getEchelonDisplayNum(curEchId);
  const curEchelonMeta = getEchelonMeta(curEchId === 'all' ? getDefaultActiveEchelonId() : curEchId);
  const echelonProg = getEchelonProgress(curEchId === 'all' ? getDefaultActiveEchelonId() : curEchId);
  const isEchelonFullyMastered = echelonProg.pct >= 100 || (allUnits.length > 0 && allUnits.every(isUnitCompleted));

  if (isEchelonFullyMastered && curEchId !== 'all') {
    setTimeout(() => {
      ensureExtendedState();
      state.celebratedEchelons = state.celebratedEchelons || {};
      if (!state.celebratedEchelons[curEchId]) {
        state.celebratedEchelons[curEchId] = true;
        saveState(state);
        showEchelonTriumphModal();
      }
    }, 150);
  }

  const orderedProEchelons = getOrderedEchelons();
  const ordIdsPro = orderedProEchelons.map((em) => em.id);
  const curIdxPro = curEchId === 'all' ? ordIdsPro.length - 1 : ordIdsPro.indexOf(curEchId);
  const nextEchMetaPro = getEchelonMeta(
    curIdxPro >= 0 && curIdxPro + 1 < ordIdsPro.length ? ordIdsPro[curIdxPro + 1] : ordIdsPro[0] || 'all'
  );

  const heroCardHTML = buildProPathHeroCardHTML(
    curEchId,
    curTierNum,
    curEchelonMeta,
    nextEchMetaPro,
    orderedProEchelons,
    allUnits,
    isEchelonFullyMastered
  );
  const chaptersHTML = buildRouteChaptersHTML(
    chapters.map((ch) => {
      const chCompleted = ch.units.filter(isUnitCompleted).length;
      const chTotal = ch.units.length;
      const is100Done = chTotal > 0 && chCompleted === chTotal;
      return {
        eyebrowLabel: `Глава ${ch.displayNum || ch.chapterNum || ch.num}`,
        title: (ch.title || '').replace(/^Глава\s+\d+:\s*/, ''),
        subtitle: (ch.units || [])
          .slice(0, 3)
          .map((u) => cleanUnitTitle(u.id, u.title))
          .filter(Boolean)
          .join(' · '),
        pct: is100Done ? 100 : Math.round((chCompleted / chTotal) * 100),
        isDone: is100Done,
        isActive: ch === activeChap,
        rows: ch.units.map((u) => buildProPathUnitRow(u, allUnits, activeUnitIndex)),
      };
    })
  );

  bindProBeaconObserver();
  const isLight = isLightThemeActive();

  return `
    <div class="path-screen-layout pro-path-screen-layout">
      <div class="container path-pro-wrap">
        ${heroCardHTML}
        ${buildProHybridSrsHTML()}
        ${chaptersHTML}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${curActiveUnit.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${activeChap.units.findIndex((x) => x.id === curActiveUnit.id) + 1}</span>
        </button>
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
          <div class="path-echelon-cards-list">${renderEchelonCardsModalHTML(curEchelon)}</div>
        </div>
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal">
          <div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${curEchelonMeta.icon}</div>
            <h2 class="echelon-triumph-title">Эшелон ${curTierNum} · ${escapeHtmlStr(curEchelonMeta.title)} закрыт!</h2>
            <p class="echelon-triumph-sub">Вы полностью освоили волну «${escapeHtmlStr(curEchelonMeta.title)}» (${escapeHtmlStr(curEchelonMeta.focus.toLowerCase())}).</p>
            <div class="echelon-triumph-metrics">
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${echelonProg.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${echelonProg.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${echelonProg.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div>
            </div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${nextEchMetaPro.id}" data-ui-click="close-echelon-triumph">
              <span>${nextEchMetaPro.icon} Открыть Эшелон ${nextEchMetaPro.tier}: ${escapeHtmlStr(nextEchMetaPro.shortTitle)} ➔</span>
            </button>
            <button type="button" class="btn-ghost" data-ui-click="close-echelon-triumph" style="color:#94a3b8;font-size:0.85rem;cursor:pointer;background:transparent;border:none;">Остаться на этом экране</button>
          </div>
        </div>
      </div>
    </div>`;
}

export function viewOldStagesMap() {
  const stagesHTML = STAGES.map((s, i) => {
    const nodes = NODES.filter((n) => n.stage === i);

    const isLast = i === STAGES.length - 1;

    return `

      <div class="stage">

        <div class="stage__spine">

          <div class="stage__dot">${i + 1}</div>

        </div>

        <div class="stage__body">

          <h2 class="stage__title">${s.title}</h2>

          <p class="stage__desc meta">${s.desc}</p>

          <div class="node-grid">${nodes.map(nodeCardHTML).join('')}</div>

        </div>

      </div>`;
  }).join('');

  const mode = mapViewState && mapViewState.mode ? mapViewState.mode : 'tree';

  const modeSwitcherHTML = `

    <div class="subtabs subtabs--compact u-mb-16">

      <button class="subtab ${mode === 'path' ? 'active' : ''}" data-map-mode="path">🏔 Путь курса (Serpentine)</button>

      <button class="subtab ${mode === 'tree' ? 'active' : ''}" data-map-mode="tree">🗺 Дерево и Эшелоны собеседования</button>

    </div>`;

  if (mode === 'path') {
    return state.pathViewMode === 'pro'
      ? `

      <div class="container" style="padding-bottom:10px;">

        ${modeSwitcherHTML}

      </div>

      ${viewProPath()}`
      : viewPathSerpentine();
  }

  return `

    <div class="container">

      <h1 class="u-mb-6">Карта навыков: Матрица компетенций и Эшелоны собеседования</h1>

      <p class="meta u-mb-14">Единая архитектура: 4 сквозных эшелона приоритета (от 100% обязательного тех-скрининга до архитектурного резерва) синхронизированы с 18 узлами дерева навыков и 45 уроками в 7 модулях.</p>

      ${modeSwitcherHTML}

      ${buildPriorityRoadmapWidgetHTML({ compact: false })}

      ${stagesHTML}

    </div>`;
}
