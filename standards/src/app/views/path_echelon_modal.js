import { html } from '../core/html.js';
import { state } from '../core/store.js';
import {
  getEchelonMeta,
  getEchelonProgress,
  getOrderedEchelons,
  isUnitCompleted,
  resolveEchelonId,
} from '../domain/echelons.js';
import { ALL_UNITS_COMBINED } from '../domain/tracks.js';
import { pluralizeRu } from '../domain/tracks_utils.js';
import { uiProgressFill } from '../ui/primitives.js';
export function renderPathModeSwitcherHTML() {
  const mode = state && state.pathViewMode === 'pro' ? 'pro' : 'game';

  return html`

    <div class="path-mode-switcher-wrap">

      <div class="path-mode-switcher" role="radiogroup" aria-label="Режим плана обучения">

        <button type="button" class="path-mode-btn ${mode === 'game' ? 'active' : ''}" data-set-path-mode="game" role="radio" aria-checked="${mode === 'game'}" title="Игровой режим: Путь курса">🎮 Игровой</button>

        <button type="button" class="path-mode-btn ${mode === 'pro' ? 'active' : ''}" data-set-path-mode="pro" role="radio" aria-checked="${mode === 'pro'}" title="Профессиональный режим со списком глав">💼 Профессиональный</button>

      </div>

    </div>

  `;
}

/** @param {import('../types.d.ts').UnitObj[]} allUnits */
export function getPathChaptersMeta(allUnits) {
  /** @param {string} tk */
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

/** @param {string} curEchelon */
export function renderEchelonCardsModalHTML(curEchelon) {
  const curId = curEchelon === 'all' ? 'all' : resolveEchelonId(curEchelon);

  const orderedEchelons = getOrderedEchelons();

  const cards = orderedEchelons.map((em) => {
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

    return html`

      <div class="echelon-prog-card ${isActive ? 'is-active' : ''}" data-select-echelon="${em.id}" role="button" tabindex="0" aria-label="${em.label}. ${statsText}.">

        <div class="echelon-prog-card-top">

          <div class="echelon-prog-card-title-wrap">

            <span class="echelon-prog-card-icon">${em.icon}</span>

            <span class="echelon-prog-card-title">Эшелон ${em.tier} · ${em.title}</span>

          </div>

          <span class="echelon-prog-card-badge ${em.badgeClass}">${isDev ? 'Скоро' : tPct + '%'}</span>

        </div>

        <div class="echelon-prog-card-desc">${em.desc}</div>

        <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${isDev ? 0 : Math.max(5, tPct)}%;background:${em.gradient || em.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${statsText}</span>

          ${
            isActive
              ? html`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>`
              : html`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${em.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`
          }

        </div>

      </div>

    `;
  });

  const isAllActive = curId === 'all';

  const allUnitsTotal = ALL_UNITS_COMBINED.length;

  const allUnitsDone = ALL_UNITS_COMBINED.filter(isUnitCompleted).length;

  const allPct = Math.round((allUnitsDone / Math.max(1, allUnitsTotal)) * 100);

  const allCard = html`

    <div class="echelon-prog-card ${isAllActive ? 'is-active' : ''} ech-card-all-wrap" data-select-echelon="all" role="button" tabindex="0" aria-label="Сквозной курс, все ${allUnitsTotal} уроков.">

      <div class="echelon-prog-card-top">

        <div class="echelon-prog-card-title-wrap">

          <span class="echelon-prog-card-icon">🌐</span>

          <span class="echelon-prog-card-title">Сквозной курс · Все 4 эшелона</span>

        </div>

        <span class="echelon-prog-card-badge c-ech-pct-badge">${allPct}%</span>

      </div>

      <div class="echelon-prog-card-desc">Единый непрерывный маршрут через все ${allUnitsTotal} доступных уроков от первого сервиса до уровня Middle и BigTech.</div>

      <div class="cd-bar cd-bar-track u-progress-thin">${uiProgressFill('cd-fill cd-bar-fill', Math.max(5, allPct))}</div>

      <div class="echelon-prog-card-meta-row">

        <span class="echelon-prog-card-stats">${allUnitsDone} из ${allUnitsTotal} уроков сдано</span>

        ${
          isAllActive
            ? html`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>`
            : html`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>`
        }

      </div>

    </div>

  `;

  return html`${cards}${allCard}`;
}

/**
 * @param {number} _totalCompletedUnits
 * @param {string} streakText
 * @param {string} curTier
 * @param {number} activeChapterNum
 * @param {number} chapterCompleted
 * @param {number} chapterTotal
 */
export function renderPathMobileStatsHTML(
  _totalCompletedUnits,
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

  return html`

    <div class="path-mobile-stats" role="status" aria-label="Программа, прогресс главы и серия занятий">

      <button type="button" class="pms-item pms-echelon" data-open-echelon-modal="1" title="${tierLabel} · Нажмите, чтобы сменить программу" aria-label="${tierLabel}, сменить программу">${tierIcon} <b>${tierShortLabel}</b> <span aria-hidden="true">▾</span></button>

      <span class="pms-item" title="Пройдено в главе ${chNum}">📘 <b>${chapterLabel}</b></span>

      <span class="pms-item" title="Стрик активности">🔥 <b>${streakLabel}</b></span>

      <span class="pms-item" title="Накопленный опыт">⚡ <b>${xpLabel}</b></span>

    </div>`;
}
