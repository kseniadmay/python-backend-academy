import { TRAIL_ICON_PATHS } from '../core/constants.js';
import { escapeHtmlStr } from '../core/html.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  getEchelonMeta,
  getEchelonProgress,
  getEchelonUnitsAndChapters,
  getOrderedEchelonIds,
  isUnitCompleted,
  resolveEchelonId,
} from '../domain/echelons.js';
import {
  ALL_UNITS_COMBINED,
  cleanUnitTitle,
  getDefaultActiveEchelonId,
  getOrderedEchelons,
  getTrackForUnit,
  getUnitCompletionSummary,
  pluralizeRu,
} from '../domain/tracks.js';

export function renderPathModeSwitcherHTML() {
  const mode = state && state.pathViewMode === 'pro' ? 'pro' : 'game';

  return `

    <div class="path-mode-switcher-wrap">

      <div class="path-mode-switcher" role="radiogroup" aria-label="Режим плана обучения">

        <button type="button" class="path-mode-btn ${mode === 'game' ? 'active' : ''}" data-set-path-mode="game" role="radio" aria-checked="${mode === 'game'}" title="Игровой режим: Путь курса">🎮 Игровой</button>

        <button type="button" class="path-mode-btn ${mode === 'pro' ? 'active' : ''}" data-set-path-mode="pro" role="radio" aria-checked="${mode === 'pro'}" title="Профессиональный режим со списком глав">💼 Профессиональный</button>

      </div>

    </div>

  `;
}

export function getPathChaptersMeta(allUnits) {
  const byTrack = (tk) => (allUnits || []).filter((u) => u && u.trackKey === tk);
  const res = [
    { num: 0, title: 'HR-скрининг', units: byTrack('hr') },
    { num: 1, title: 'Python Core', units: byTrack('python') },
    { num: 2, title: 'Web & HTTP', units: byTrack('web') },
    { num: 3, title: 'Backend & Архитектура', units: byTrack('backend') },
    { num: 4, title: 'Алгоритмы и структуры данных', units: byTrack('algorithms') },
    { num: 5, title: 'Базы данных и SQL', units: byTrack('databases') },
    { num: 6, title: 'Системный дизайн', units: byTrack('architecture') },
    { num: 7, title: 'Инфраструктура и DevOps', units: byTrack('infra') },
  ].filter((ch) => ch.units.length > 0);
  return res;
}

export function renderEchelonCardsModalHTML(curEchelon) {
  const curId = curEchelon === 'all' ? 'all' : resolveEchelonId(curEchelon);

  const orderedEchelons = getOrderedEchelons();

  const cards = orderedEchelons
    .map((em) => {
      const prog = getEchelonProgress(em.id);

      const tUnits = prog.units || [];

      const tCompletedUnits = tUnits.filter(isUnitCompleted).length;

      const tTotalUnits = tUnits.length;

      const isDev = Boolean(prog.isInDevelopment);

      const tPct = isDev ? 0 : prog.pct || 0;

      const isActive = curId === em.id;

      const statsText = isDev
        ? `В разработке · ${prog.plannedUnitsCount} ${pluralizeRu(prog.plannedUnitsCount, 'урок', 'урока', 'уроков')}`
        : `${tCompletedUnits} из ${tTotalUnits} ${pluralizeRu(tTotalUnits, 'урок', 'урока', 'уроков')} сдано`;

      return `

      <div class="echelon-prog-card ${isActive ? 'is-active' : ''}" data-select-echelon="${em.id}" role="button" tabindex="0" aria-label="${escapeHtmlStr(em.label)}. ${escapeHtmlStr(statsText)}.">

        <div class="echelon-prog-card-top">

          <div class="echelon-prog-card-title-wrap">

            <span class="echelon-prog-card-icon">${em.icon}</span>

            <span class="echelon-prog-card-title">Эшелон ${em.tier} · ${escapeHtmlStr(em.title)}</span>

          </div>

          <span class="echelon-prog-card-badge ${em.badgeClass}">${isDev ? 'Скоро' : tPct + '%'}</span>

        </div>

        <div class="echelon-prog-card-desc">${escapeHtmlStr(em.desc)}</div>

        <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${isDev ? 0 : Math.max(5, tPct)}%;background:${em.gradient || em.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${statsText}</span>

          ${
            isActive
              ? '<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>'
              : `<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${em.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`
          }

        </div>

      </div>

    `;
    })
    .join('');

  const isAllActive = curId === 'all';

  const allUnitsTotal = ALL_UNITS_COMBINED.length;

  const allUnitsDone = ALL_UNITS_COMBINED.filter(isUnitCompleted).length;

  const allPct = Math.round((allUnitsDone / Math.max(1, allUnitsTotal)) * 100);

  const allCard = `

    <div class="echelon-prog-card ${isAllActive ? 'is-active' : ''}" data-select-echelon="all" role="button" tabindex="0" style="margin-top:4px;" aria-label="Сквозной курс, все ${allUnitsTotal} уроков.">

      <div class="echelon-prog-card-top">

        <div class="echelon-prog-card-title-wrap">

          <span class="echelon-prog-card-icon">🌐</span>

          <span class="echelon-prog-card-title">Сквозной курс · Все 4 эшелона</span>

        </div>

        <span class="echelon-prog-card-badge c-ech-pct-badge">${allPct}%</span>

      </div>

      <div class="echelon-prog-card-desc">Единый непрерывный маршрут через все ${allUnitsTotal} доступных уроков от первого сервиса до уровня Middle и BigTech.</div>

      <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${Math.max(5, allPct)}%;"></div></div>

      <div class="echelon-prog-card-meta-row">

        <span class="echelon-prog-card-stats">${allUnitsDone} из ${allUnitsTotal} уроков сдано</span>

        ${
          isAllActive
            ? '<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>'
            : '<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>'
        }

      </div>

    </div>

  `;

  return cards + allCard;
}

export function renderPathMobileStatsHTML(
  totalCompletedUnits,
  streakText,
  curTier,
  activeChapterNum,
  chapterCompleted,
  chapterTotal
) {
  const chNum = activeChapterNum || 1;

  const chDone = typeof chapterCompleted === 'number' ? chapterCompleted : 0;

  const chTot = typeof chapterTotal === 'number' ? chapterTotal : 9;

  const echId = curTier === 'all' ? 'all' : resolveEchelonId(curTier);

  const echMeta = echId === 'all' ? null : getEchelonMeta(echId);

  const tierIcon = echId === 'all' ? '🌐' : echMeta ? echMeta.icon : '🛡️';

  const tierLabel =
    echId === 'all' ? 'Все 4 эшелона' : echMeta ? `Эшелон ${echMeta.tier} · ${echMeta.shortTitle}` : 'Эшелон';

  const tierShortLabel = echId === 'all' ? 'Все' : echMeta ? echMeta.shortTitle : 'Старт';

  const streakCount = Number(state.streak) || 0;

  const xpCount = Number(state.xp) || 0;

  const chapterLabel = chDone > 0 ? `Гл. ${chNum}: ${chDone}/${chTot}` : `Гл. ${chNum}: 0/${chTot}`;

  const streakLabel = streakCount > 0 ? `${streakCount} ${streakText}` : '1 день';

  const xpLabel = xpCount > 0 ? `${xpCount} XP` : '0 XP';

  return `

    <div class="path-mobile-stats" role="status" aria-label="Программа, прогресс главы и серия занятий">

      <button type="button" class="pms-item pms-echelon" data-open-echelon-modal="1" title="${tierLabel} · Нажмите, чтобы сменить программу" aria-label="${tierLabel}, сменить программу">${tierIcon} <b>${tierShortLabel}</b> <span aria-hidden="true">▾</span></button>

      <span class="pms-item" title="Пройдено в главе ${chNum}">📘 <b>${chapterLabel}</b></span>

      <span class="pms-item" title="Стрик активности">🔥 <b>${streakLabel}</b></span>

      <span class="pms-item" title="Накопленный опыт">⚡ <b>${xpLabel}</b></span>

    </div>`;
}

export function trailIconCenter(x, y, name, size, color) {
  const d = TRAIL_ICON_PATHS[name] || TRAIL_ICON_PATHS.star;

  return `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${(size / 24).toFixed(3)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">${d}</g>`;
}

export function trailPawShape(x, y, fill, stroke, strokeWidth) {
  const parts =
    '<circle cx="-15" cy="-14" r="6.2"/><circle cx="-5" cy="-22" r="6.2"/><circle cx="5" cy="-22" r="6.2"/><circle cx="15" cy="-14" r="6.2"/><path d="M-18 6c-1-7 3-16 9-17 4-.7 6 3 9 3s5-3.7 9-3c6 1 10 10 9 17-1 7-8 11-16 6-2-1-3-1-5 0-8 5-15 1-16-6z"/>';

  return `<g class="path-node-paw" transform="translate(${x} ${y})"><g transform="translate(0 2)" fill="rgba(0,0,0,0.30)" stroke="none">${parts}</g><g class="path-paw-face" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round">${parts}</g></g>`;
}

export function trailIsometricButton(x, y, fill, stroke, strokeWidth, isCompleted, isActive) {
  const shadowY = y + 16;

  const glowShadow = isActive
    ? 'filter="drop-shadow(0 0 28px rgba(245, 158, 11, 0.95)) drop-shadow(0 0 14px rgba(254, 240, 138, 0.75))"'
    : isCompleted
      ? 'filter="drop-shadow(0 0 16px rgba(245, 158, 11, 0.60))"'
      : '';

  return `<ellipse cx="${x}" cy="${shadowY}" rx="24" ry="8" fill="rgba(0,0,0,0.50)" filter="drop-shadow(0 4px 12px rgba(0,0,0,0.70))"/><g class="path-button-face" ${glowShadow}><circle class="path-button-top" cx="${x}" cy="${y}" r="26" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/><circle cx="${x}" cy="${y}" r="23.8" fill="none" stroke="rgba(254, 240, 138, ${isCompleted ? '0.38' : isActive ? '0.65' : '0.06'})" stroke-width="1"/></g>`;
}

// Семантический маппинг иконок узлов Пути по темам юнитов (челлендж-трофей вынесен в боковую ветку)

export function getSemanticTrailIcon(u, i, isChapterLast) {
  if (!u) return 'star';

  const uid = String(u.id);

  const map = {
    1.1: 'terminal',
    1.2: 'code',
    1.3: 'zap',
    1.4: 'layers',
    1.5: 'layers',
    1.6: 'shield',
    1.7: 'wrench',
    1.8: 'zap',
    1.9: 'wrench',

    2.1: 'globe',
    2.2: 'globe',
    2.3: 'code',
    2.4: 'shield',

    3.1: 'terminal',
    3.2: 'layers',
    3.3: 'code',
    3.4: 'code',
    3.5: 'shield',
    3.6: 'layers',
    3.7: 'zap',
    3.8: 'cloud',

    4.1: 'zap',
    4.2: 'branch',
    4.3: 'layers',
    4.4: 'database',
    4.5: 'branch',
    4.6: 'star',

    5.1: 'database',
    5.2: 'database',
    5.3: 'database',
    5.4: 'shield',
    5.5: 'layers',
    5.6: 'zap',

    6.1: 'shield',
    6.2: 'layers',
    6.3: 'layers',
    6.4: 'book',
    6.5: 'layers',
    6.6: 'cloud',

    7.1: 'branch',
    7.2: 'cloud',
    7.3: 'cloud',
    7.4: 'wrench',
    7.5: 'terminal',
    7.6: 'wrench',
  };

  return map[uid] || 'star';
}

export function renderFloatingChapterRailHTML(chapterBreakpoints, activeChapterNum) {
  if (!chapterBreakpoints || !chapterBreakpoints.length) return '';
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  const buttonsHTML = chapterBreakpoints
    .map((cb, cIdx) => {
      const isChapDone = cb.units.length > 0 && cb.units.every(isUnitCompleted);
      const isChapActive = cb.chapterNum === activeChapterNum;
      const doneCount = cb.units.filter(isUnitCompleted).length;
      const totalCount = cb.units.length;
      const pct = Math.round((doneCount / (totalCount || 1)) * 100);
      const roman = romanNumerals[cIdx] || cIdx + 1;
      const statusClass = isChapDone ? 'completed' : isChapActive ? 'active' : 'locked';
      const statusText = isChapDone
        ? 'Освоено 100%'
        : isChapActive
          ? `Текущая · ${doneCount}/${totalCount} (${pct}%)`
          : `Заблокировано · 0/${totalCount}`;

      return `
      <button type="button" class="pfc-rail-btn pfc-rail-btn--${statusClass} ${isChapActive ? 'is-active is-scroll-active' : ''}" 
              data-jump-chapter="${cb.startIdx}"
              data-chapter-num="${cb.chapterNum}"
              aria-label="Глава ${cb.chapterNum}: ${escapeHtmlStr(cb.shortTitle || '')}">
        <span class="pfc-rail-roman">${roman}</span>
        <div class="pfc-rail-tooltip" role="tooltip">
          <span class="pfc-tooltip-title">Гл. ${cb.chapterNum}: ${escapeHtmlStr(cb.shortTitle || '')}</span>
          <span class="pfc-tooltip-sub">${statusText}</span>
        </div>
      </button>
    `;
    })
    .join('');

  return `
    <nav class="path-floating-chapter-rail" id="path-chapter-rail" aria-label="Быстрая навигация по главам">
      <div class="pfc-rail-inner">
        ${buttonsHTML}
      </div>
    </nav>
  `;
}

function renderPathSerpentineEmptyEchelon(curEchId, curEchMeta, echelonLabel) {
  const nextAvailMeta = getEchelonMeta(getDefaultActiveEchelonId());
  const devTitle = curEchMeta ? `Эшелон ${curEchMeta.tier} · ${escapeHtmlStr(curEchMeta.title)}` : 'Раздел';
  const isLight = isLightThemeActive();
  return `
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud c-trail-hud--empty">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${echelonLabel}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span style="font-size:11.5px; font-weight:700; color:#94a3b8;">В разработке</span>
          </div>
          <button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro">
            <span>💼 Про</span>
          </button>
        </header>
        <div class="c-path-empty-card">
          <div class="u-zen-emoji">${curEchMeta ? curEchMeta.icon : '🛠️'}</div>
          <div class="topic-badge u-mb-10">В разработке</div>
          <h2 style="margin:0 0 10px;font-size:1.3rem;">${devTitle}</h2>
          <p class="meta" style="margin:0 auto 18px;max-width:440px;line-height:1.55;">Раздел готовится: здесь появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" data-select-echelon="${nextAvailMeta.id}">${nextAvailMeta.icon} Перейти к Эшелону ${nextAvailMeta.tier} · ${escapeHtmlStr(nextAvailMeta.shortTitle)} ➔</button>
            <button type="button" class="btn btn-ghost" data-open-echelon-modal="1">Все эшелоны</button>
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

function buildMetroSegment(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  if (Math.abs(dx) < 1 || dy <= 0) return ` L ${p2.x} ${p2.y}`;
  const diagY = Math.min(Math.abs(dx), Math.max(24, dy - 44));
  const remY = Math.max(24, dy - diagY);
  const topStem = Math.round(remY * 0.62);
  const botStem = remY - topStem;
  const yTurn1 = p1.y + topStem;
  const yTurn2 = p2.y - botStem;
  const dDiagY = yTurn2 - yTurn1;
  const diagLen = Math.hypot(dx, dDiagY) || 1;
  const ux = dx / diagLen;
  const uy = dDiagY / diagLen;
  const c = Math.min(18, topStem * 0.65, botStem * 0.65, diagLen * 0.35);
  return ` L ${p1.x} ${(yTurn1 - c).toFixed(1)} Q ${p1.x} ${yTurn1.toFixed(1)} ${(p1.x + ux * c).toFixed(1)} ${(yTurn1 + uy * c).toFixed(1)} L ${(p2.x - ux * c).toFixed(1)} ${(yTurn2 - uy * c).toFixed(1)} Q ${p2.x} ${yTurn2.toFixed(1)} ${p2.x} ${(yTurn2 + c).toFixed(1)} L ${p2.x} ${p2.y}`;
}

function buildPathWaypointsAndTracks(allUnits, chapterBreakpoints, activeUnitIndex) {
  const X_CENTER = 380;
  const X_OFFSET = 94;
  const LANE_PATTERN = [0, 1, 0, -1];
  let curY = 70;
  const unitCoords = [];
  const examCoords = [];
  const gateCoords = [];
  const allWaypoints = [];

  chapterBreakpoints.forEach((cb, ci) => {
    cb.units.forEach((u, uIdx) => {
      if (allWaypoints.length > 0) curY += uIdx === 0 ? 124 : 164;
      const lane = cb.units.length === 1 ? 0 : LANE_PATTERN[uIdx % LANE_PATTERN.length];
      const pt = { x: X_CENTER + lane * X_OFFSET, y: curY, type: 'unit', unit: u, globalIdx: allUnits.indexOf(u) };
      unitCoords.push(pt);
      allWaypoints.push(pt);
    });
    const endUnit = cb.units[cb.units.length - 1];
    if (endUnit) {
      curY += 148;
      const examPt = { x: X_CENTER, y: curY, type: 'exam', chapter: cb, endUnit };
      examCoords.push(examPt);
      allWaypoints.push(examPt);
    }
    if (ci < chapterBreakpoints.length - 1) {
      curY += 132;
      const gatePt = { x: X_CENTER, y: curY, type: 'gate', chapter: chapterBreakpoints[ci + 1] };
      gateCoords.push(gatePt);
      allWaypoints.push(gatePt);
    }
  });

  const totalH = allWaypoints.length ? allWaypoints[allWaypoints.length - 1].y + 160 : 800;
  let dPath = allWaypoints.length ? `M ${allWaypoints[0].x} ${allWaypoints[0].y}` : '';
  for (let i = 0; i < allWaypoints.length - 1; i++) dPath += buildMetroSegment(allWaypoints[i], allWaypoints[i + 1]);

  const activeWaypointIdx = allWaypoints.indexOf(unitCoords[activeUnitIndex] || unitCoords[0]);
  let dProgress = '';
  if (activeWaypointIdx > 0 && allWaypoints.length > 0) {
    dProgress = `M ${allWaypoints[0].x} ${allWaypoints[0].y}`;
    for (let i = 0; i < Math.min(activeWaypointIdx, allWaypoints.length - 1); i++) {
      dProgress += buildMetroSegment(allWaypoints[i], allWaypoints[i + 1]);
    }
  }
  let dFuture = '';
  if (activeWaypointIdx < allWaypoints.length - 1 && allWaypoints.length > 0) {
    dFuture = `M ${allWaypoints[activeWaypointIdx].x} ${allWaypoints[activeWaypointIdx].y}`;
    for (let i = activeWaypointIdx; i < allWaypoints.length - 1; i++) {
      dFuture += buildMetroSegment(allWaypoints[i], allWaypoints[i + 1]);
    }
  }
  return { unitCoords, examCoords, gateCoords, totalH, dPath, dProgress, dFuture };
}

function buildPathGateMarkersSVG(gateCoords, activeChapterNum) {
  const isLight = isLightThemeActive();
  return gateCoords
    .map((pt) => {
      const cb = pt.chapter;
      const curCompletedCount = cb.units.filter(isUnitCompleted).length;
      const isDone = cb.units.length > 0 && curCompletedCount === cb.units.length;
      const isActive = cb.chapterNum === activeChapterNum;
      const cleanCurTitle = (cb.shortTitle || cb.title || '')
        .replace(/^[^\wА-Яа-яЁё]+/, '')
        .replace(/Матрица Мастерства\s*/i, '')
        .trim();

      const rectFill = isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(13, 20, 34, 0.96)';
      const rectShadow = isLight
        ? 'drop-shadow(0 6px 18px rgba(15,23,42,0.10))'
        : 'drop-shadow(0 8px 24px rgba(0,0,0,0.55))';
      let rectStroke = isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(148, 163, 184, 0.30)';
      let titleFill = isLight ? '#334155' : '#cbd5e1';
      let statusFill = isLight ? '#475569' : '#94a3b8';
      let statusText = `${curCompletedCount}/${cb.unitsCount}`;
      if (isDone) {
        rectStroke = isLight ? 'rgba(124, 58, 237, 0.48)' : 'rgba(52, 211, 153, 0.55)';
        titleFill = isLight ? '#4c1d95' : '#d1fae5';
        statusFill = isLight ? '#6d28d9' : '#34d399';
        statusText = `${curCompletedCount}/${cb.unitsCount} ✓`;
      } else if (isActive) {
        rectStroke = isLight ? 'rgba(217, 119, 6, 0.60)' : 'rgba(245, 158, 11, 0.60)';
        titleFill = isLight ? '#78350f' : '#fef3c7';
        statusFill = isLight ? '#b45309' : '#fbbf24';
      }

      const chapterHeading = `Глава ${cb.chapterNum} · ${cleanCurTitle}`;
      const pillWidth = Math.max(340, Math.min(440, Math.round(chapterHeading.length * 7.8 + 96)));
      const halfPill = Math.round(pillWidth / 2);
      const innerWidth = pillWidth - 36;
      const innerX = -Math.round(innerWidth / 2);

      return `
        <g class="chapter-milestone-pill ${isDone ? 'milestone--done' : isActive ? 'milestone--active' : 'milestone--future'}" id="chapter-${cb.chapterNum}-pill" data-chapter-num="${cb.chapterNum}" data-chapter-title="${escapeHtmlStr(cleanCurTitle)}" data-done-count="${curCompletedCount}" data-total-count="${cb.unitsCount}" data-chapter-status="${isDone ? 'done' : isActive ? 'active' : 'future'}" transform="translate(${pt.x}, ${pt.y})">
          <rect class="milestone-hit" x="${-halfPill - 8}" y="-22" width="${pillWidth + 16}" height="44" rx="22" fill="transparent" pointer-events="all"/>
          <rect class="milestone-rect" x="${-halfPill}" y="-20" width="${pillWidth}" height="40" rx="20" fill="${rectFill}" stroke="${rectStroke}" stroke-width="1.3" filter="${rectShadow}"/>
          <foreignObject x="${innerX}" y="-14" width="${innerWidth}" height="28" style="pointer-events:none;overflow:visible;">
            <div xmlns="http://www.w3.org/1999/xhtml" style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;height:100%;overflow:hidden;">
              <span class="c-gate-title${isDone ? ' c-gate-title--done' : !isActive ? ' c-gate-title--muted' : ''}" title="${escapeHtmlStr(chapterHeading)}">${escapeHtmlStr(chapterHeading)}</span>
              <span class="c-gate-status${isDone ? ' c-gate-status--done' : isActive ? ' c-gate-status--active' : ''}">${statusText}</span>
            </div>
          </foreignObject>
        </g>`;
    })
    .join('');
}

function buildPathUnitNodesSVG(unitCoords, activeUnitIndex) {
  const isLight = isLightThemeActive();
  const trackIcons = {
    hr: '💼',
    web: '🌐',
    backend: '⚡',
    architecture: '⚡',
    databases: '🗄️',
    infra: '⚙️',
    algorithms: '</>',
  };
  return unitCoords
    .map((pt) => {
      const u = pt.unit;
      const i = pt.globalIdx;
      const unitSum = getUnitCompletionSummary(u);
      const status = unitSum.fullyCompleted ? 'completed' : i === activeUnitIndex ? 'active' : 'unlocked';
      const isCompleted = status === 'completed';
      const isActive = status === 'active';
      const isPartial = !isCompleted && !isActive && unitSum.unitPct > 0;
      const iconChar = trackIcons[getTrackForUnit(u.id).key] || '</>';
      const underTitle = cleanUnitTitle(u.id, u.title);

      const pillStroke = isLight
        ? isCompleted
          ? 'rgba(124, 58, 237, 0.42)'
          : isActive
            ? '#d97706'
            : isPartial
              ? 'rgba(217, 119, 6, 0.45)'
              : 'rgba(15, 23, 42, 0.14)'
        : isCompleted
          ? 'rgba(16, 185, 129, 0.45)'
          : isActive
            ? '#f59e0b'
            : isPartial
              ? 'rgba(245, 158, 11, 0.42)'
              : 'rgba(51, 65, 85, 0.55)';
      const pillTextFill = isLight
        ? isCompleted
          ? '#0f172a'
          : isActive || isPartial
            ? '#78350f'
            : '#334155'
        : isCompleted
          ? '#e2e8f0'
          : isActive
            ? '#fef3c7'
            : isPartial
              ? '#fde68a'
              : '#94a3b8';

      let innerContent = '';
      if (isCompleted) {
        innerContent = isLight
          ? `<circle class="node-circle" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(109,40,217,0.62))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#6d28d9">✓</text>`
          : `<circle class="node-circle" r="22" fill="#061c14" stroke="#10b981" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(16,185,129,0.55))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#34d399">✓</text>`;
      } else if (isActive) {
        innerContent = isLight
          ? `<circle r="36" fill="none" stroke="#d97706" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#fffbeb" stroke="#d97706" stroke-width="2.8" filter="drop-shadow(0 0 18px rgba(217,119,6,0.72))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">⚡</text>`
          : `<circle r="36" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#201404" stroke="#fbbf24" stroke-width="2.8" filter="drop-shadow(0 0 20px rgba(245,158,11,0.9))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">⚡</text>`;
      } else if (isPartial) {
        innerContent = isLight
          ? `<circle class="node-circle" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2" filter="drop-shadow(0 0 10px rgba(217,119,6,0.48))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#92400e">${unitSum.unitPct}%</text>`
          : `<circle class="node-circle" r="21" fill="#17140b" stroke="#f59e0b" stroke-width="2" filter="drop-shadow(0 0 8px rgba(245,158,11,0.35))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#fde68a">${unitSum.unitPct}%</text>`;
      } else {
        innerContent = isLight
          ? `<circle class="node-circle" r="20" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#475569">${iconChar}</text>`
          : `<circle class="node-circle" r="20" fill="#0c1220" stroke="#334155" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#64748b">${iconChar}</text>`;
      }

      const pillFill = isLight
        ? isActive
          ? 'rgba(255, 251, 235, 0.98)'
          : isCompleted
            ? 'rgba(255, 255, 255, 0.95)'
            : 'rgba(255, 255, 255, 0.90)'
        : isActive
          ? 'rgba(30, 19, 4, 0.96)'
          : isCompleted
            ? 'rgba(15, 23, 42, 0.92)'
            : 'rgba(15, 23, 42, 0.85)';
      const pillW = Math.max(
        isActive ? 156 : 134,
        Math.min(228, Math.round(underTitle.length * (isActive ? 7.6 : 7.0) + 34))
      );

      return `
        <g class="hex-3d-node path-node hex-node--${status} ${isActive ? 'hex-node--active active' : ''}" ${isActive ? 'id="active-target-lesson"' : ''} data-unit-id="${u.id}" data-node-idx="${i}" data-title="${escapeHtmlStr(underTitle)}" data-status="${status}" data-desc="${escapeHtmlStr(u.desc || 'Уроки темы и практические задачи.')}" transform="translate(${pt.x}, ${pt.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">${innerContent}</g>
          <rect class="path-node-pill" x="${-Math.round(pillW / 2)}" y="${isActive ? 34 : 29}" width="${pillW}" height="${isActive ? 26 : 23}" rx="${isActive ? 13 : 11.5}" fill="${pillFill}" stroke="${pillStroke}" stroke-width="${isActive ? 1.4 : 1}" ${isActive ? 'filter="drop-shadow(0 0 12px rgba(245,158,11,0.45))"' : ''} pointer-events="none"/>
          <text class="path-node-text" y="${isActive ? 51 : 44}" text-anchor="middle" font-family="'Onest', sans-serif" font-size="${isActive ? 11.5 : 10.5}" font-weight="${isActive ? '800' : '600'}" fill="${pillTextFill}" pointer-events="none">${escapeHtmlStr(underTitle)}</text>
        </g>`;
    })
    .join('');
}

function buildPathExamNodesSVG(examCoords) {
  const isLight = isLightThemeActive();
  return examCoords
    .map((pt) => {
      const cb = pt.chapter;
      const u = pt.endUnit;
      const track = getTrackForUnit(u.id);
      const chDone = (state.passedUnitTests || []).includes(u.id);
      const chStatus = chDone ? 'done' : 'open';
      return `
        <g class="hex-challenge-node hex-challenge-node--${chStatus}" data-challenge-route="#${track.routePrefix}/unittest/${u.id}" data-challenge-status="${chStatus}" data-challenge-title="Аттестация: ${escapeHtmlStr(cb.shortTitle || cb.title)}" transform="translate(${pt.x}, ${pt.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">
            <circle r="23" fill="${chDone ? (isLight ? '#7c3aed' : '#059669') : isLight ? '#d97706' : '#b45309'}" stroke="${chDone ? (isLight ? '#5b21b6' : '#34d399') : isLight ? '#b45309' : '#fde047'}" stroke-width="2.2" filter="drop-shadow(0 0 ${isLight ? (chDone ? '14px rgba(109,40,217,0.62)' : '16px rgba(217,119,6,0.68)') : '16px rgba(245,158,11,0.75)'})"/>
            <text y="5" text-anchor="middle" font-size="14">🏆</text>
          </g>
          <rect x="-85" y="34" width="170" height="24" rx="12" fill="${isLight ? (chDone ? 'rgba(255,255,255,0.96)' : 'rgba(255,251,235,0.96)') : 'rgba(30, 41, 59, 0.95)'}" stroke="${chDone ? (isLight ? '#7c3aed' : '#34d399') : isLight ? '#d97706' : '#fde047'}" stroke-width="1.2" pointer-events="none"/>
          <text y="50" text-anchor="middle" font-family="'Onest', sans-serif" font-size="10.5" font-weight="800" fill="${chDone ? (isLight ? '#5b21b6' : '#34d399') : isLight ? '#92400e' : '#fde047'}" pointer-events="none">${chDone ? '✓ Аттестация сдана' : 'Зачёт Главы (8 вопр.)'}</text>
        </g>`;
    })
    .join('');
}

function buildPathFinaleBridgeHTML(curEchId, curEchMeta) {
  const isLight = isLightThemeActive();
  const ordIds = getOrderedEchelonIds();
  const cIdx = curEchId === 'all' ? ordIds.length - 1 : ordIds.indexOf(curEchId);
  const nId = cIdx >= 0 && cIdx + 1 < ordIds.length ? ordIds[cIdx + 1] : null;
  const nMeta = nId ? getEchelonMeta(nId) : null;
  const curTitle = curEchMeta ? curEchMeta.title : 'Курс';
  if (nMeta) {
    return `
      <div class="next-echelons-bridge c-bridge-box" id="finale-section">
        <div class="u-zen-icon-26">${nMeta.icon}</div>
        <h3 class="u-zen-title-16">Следующий этап: ${escapeHtmlStr(nMeta.title)}</h3>
        <p class="u-zen-sub-12">После завершения «${escapeHtmlStr(curTitle)}» переходите к Эшелону ${nMeta.tier}.</p>
        <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-select-echelon="${nMeta.id}">
          Перейти к Эшелону ${nMeta.tier} · ${escapeHtmlStr(nMeta.shortTitle)}
        </button>
      </div>`;
  }
  return `
    <div class="next-echelons-bridge c-bridge-box" id="finale-section">
      <div class="u-zen-icon-26">🏆</div>
      <h3 class="u-zen-title-16">Финальный рубеж подготовки</h3>
      <p class="u-zen-sub-12">Проверьте готовность в симуляторе технического собеседования.</p>
      <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-ui-click="goto-mock">
        Открыть симулятор собеседования
      </button>
    </div>`;
}

export function viewPathSerpentine(options) {
  options = options || {};
  ensureExtendedState();

  const curEchelon =
    options.echelon !== undefined ? options.echelon : (state && state.selectedEchelon) || getDefaultActiveEchelonId();
  const curEchId = curEchelon === 'all' ? 'all' : resolveEchelonId(curEchelon);
  const { units: allUnits, chapters: chapterBreakpoints } = getEchelonUnitsAndChapters(curEchId, ALL_UNITS_COMBINED);
  const curEchMeta = curEchId === 'all' ? null : getEchelonMeta(curEchId);
  const echelonLabel = curEchId === 'all' ? '🌐 Все 4 эшелона' : `${curEchMeta.icon} Эшелон ${curEchMeta.tier}`;

  if (!allUnits || allUnits.length === 0) return renderPathSerpentineEmptyEchelon(curEchId, curEchMeta, echelonLabel);

  let activeUnitIndex = allUnits.findIndex((u) => !isUnitCompleted(u));
  if (activeUnitIndex === -1) activeUnitIndex = Math.max(0, allUnits.length - 1);

  const curActiveUnit = allUnits[activeUnitIndex] || allUnits[0] || ALL_UNITS_COMBINED[0];
  const curChapter = chapterBreakpoints.find((cb) => cb.units.some((u) => u.id === curActiveUnit.id)) ||
    chapterBreakpoints[0] || { num: 1, chapterNum: 1, shortTitle: 'Python Core', units: allUnits };
  const activeChapterNum = curChapter.chapterNum || curChapter.num || 1;
  const curChapterCompletedCount = curChapter.units ? curChapter.units.filter(isUnitCompleted).length : 0;
  const curChapterTotalCount = curChapter.units ? curChapter.units.length : 1;

  const { unitCoords, examCoords, gateCoords, totalH, dPath, dProgress, dFuture } = buildPathWaypointsAndTracks(
    allUnits,
    chapterBreakpoints,
    activeUnitIndex
  );
  const markersSVG = buildPathGateMarkersSVG(gateCoords, activeChapterNum);
  const nodesSVG = buildPathUnitNodesSVG(unitCoords, activeUnitIndex);
  const branchesSVG = buildPathExamNodesSVG(examCoords);
  const isLight = isLightThemeActive();

  return `
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${echelonLabel}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span style="font-size:11.5px; font-weight:700; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:200px;">Глава ${activeChapterNum}: ${curChapterCompletedCount}/${curChapterTotalCount} ✓</span>
          </div>
          <button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro" title="Переключиться в Профессиональный режим">
            <span>💼 Про</span>
          </button>
        </header>

        <svg class="path-serpentine-svg trail-svg-canvas hr-path-svg-wrap" viewBox="0 0 760 ${totalH}" xmlns="http://www.w3.org/2000/svg" style="width:100%; max-width:760px; display:block; margin: 0 auto; overflow:visible;">
          <defs>
            <linearGradient id="zenPathProgressGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${isLight ? '#8b5cf6' : '#34d399'}"/><stop offset="100%" stop-color="${isLight ? '#6d28d9' : '#10b981'}"/>
            </linearGradient>
            <linearGradient id="portalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${isLight ? 'rgba(124,58,237,0.28)' : 'rgba(16,185,129,0.3)'}"/><stop offset="50%" stop-color="${isLight ? 'rgba(124,58,237,0.05)' : 'rgba(16,185,129,0.05)'}"/><stop offset="100%" stop-color="${isLight ? 'rgba(124,58,237,0.28)' : 'rgba(16,185,129,0.3)'}"/>
            </linearGradient>
          </defs>
          <path d="${dPath}" fill="none" stroke="${isLight ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.08)'}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round"/>
          ${dProgress ? `<path d="${dProgress}" fill="none" stroke="url(#zenPathProgressGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="c-path-progress-svg"/>` : ''}
          ${dProgress ? `<path d="${dProgress}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="path-energy-ripple-beam" opacity="0.9"/>` : ''}
          ${dFuture ? `<path d="${dFuture}" fill="none" stroke="${isLight ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.08)'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>` : ''}
          ${markersSVG}
          ${nodesSVG}
          ${branchesSVG}
        </svg>

        ${buildPathFinaleBridgeHTML(curEchId, curEchMeta)}

        <button type="button" class="floating-beacon-fab is-pulsing c-beacon-fab" id="horizonBeacon" title="К текущему уроку">
          <span class="beacon-arrow c-beacon-arrow" id="beaconArrow">↑</span>
          <span>К уроку</span>
        </button>

        <div class="silk-backdrop" id="silkBackdrop"></div>
        <div class="silk-sheet" id="silkSheet">
          <div class="popover-arrow"></div><div class="sheet-handle"></div>
          <button type="button" class="sheet-close-btn" id="silkCloseBtn" aria-label="Закрыть">✕</button>
          <div class="sheet-head-row">
            <div class="sheet-head-main"><div class="sheet-tag" id="sheetTag">Тема в работе</div><h3 class="sheet-title" id="sheetTitle">Название темы</h3></div>
            <div class="sheet-pct-badge u-hidden" id="sheetPct" aria-label="Прогресс темы"></div>
          </div>
          <div id="sheetTechChips" class="sheet-syllabus-list"></div>
          <p class="sheet-desc" id="sheetDesc"></p>
          <button type="button" class="sheet-action-btn sheet-action-btn--primary" id="silkBtn">Начать урок</button>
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
          <div class="path-echelon-cards-list">${renderEchelonCardsModalHTML(curEchelon)}</div>
        </div>
      </div>
      ${renderFloatingChapterRailHTML(chapterBreakpoints, activeChapterNum)}
    </div>`;
}
