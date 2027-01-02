import { HR_SCREENING_PATH } from '../../data/chunks_bridge.js';
import { requestRender } from '../core/app_bus.js';
import { html, renderHtml } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { mockInterviewState, state } from '../core/store.js';
import { getHrStageCards, getHrStageFilterKey } from '../domain/tech_interview_helpers.js';
import {
  ALL_UNITS_COMBINED,
  getSkillCompletionBreakdown,
  getSkillMP,
  getTrackForUnit,
  getUnitCompletionSummary,
} from '../domain/tracks.js';
import { _currentSilkData, getSilkSheetContext, positionSilkPopover, set__currentSilkData } from './effects.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from './modal_focus.js';

// Декомпозированный контроллер Silk Sheet и Horizon Beacon

/**
 * @param {Element} chipsEl
 * @param {{ id?: string, noteIds: string[], taskIds: Array<string | number>, practiceTab?: string, practiceLabel?: string, cardLabel?: string, stepNum?: number, [key: string]: unknown }} hrStageObj
 */
function renderHrStageSilkChips(chipsEl, hrStageObj) {
  chipsEl.className = 'sheet-cl-list hr-stage-step-chips';
  const readMap = state?.hrReadNotes || {};
  const knownMap = state?.hrKnownTerms || {};
  const solvedMap = state?.hrSolvedTasks || {};
  const stNotesDone = hrStageObj.noteIds.filter((/** @type {string} */ id) => readMap[id]).length;
  const stCards = getHrStageCards(hrStageObj);
  const stCardsDone = stCards.filter((c) => knownMap[c.id] === true).length;
  const stTasksDone = hrStageObj.taskIds.filter((/** @type {string | number} */ id) => solvedMap[id]).length;
  const firstUnreadNote = hrStageObj.noteIds.find((/** @type {string} */ id) => !readMap[id]) || hrStageObj.noteIds[0];
  const firstUnsolvedTask =
    hrStageObj.taskIds.find((/** @type {string | number} */ id) => !solvedMap[id]) || hrStageObj.taskIds[0];
  const notesDone = stNotesDone === hrStageObj.noteIds.length;
  const cardsDone = stCardsDone === stCards.length;
  const tasksDone = hrStageObj.taskIds.length > 0 ? stTasksDone === hrStageObj.taskIds.length : false;
  const step3 =
    hrStageObj.taskIds.length > 0
      ? html`<button type="button" class="hr-sheet-step-card ${tasksDone ? 'step--done' : ''}" data-hr-path-open-task="${firstUnsolvedTask}"><div class="hr-step-left"><span class="hr-step-indicator">${tasksDone ? '✓' : '3'}</span><div class="hr-step-content"><span class="hr-step-title">⚡ Задачи в Zen IDE</span><span class="hr-step-desc">Решено ${stTasksDone} из ${hrStageObj.taskIds.length} задач</span></div></div><span class="hr-step-arrow">➔</span></button>`
      : html`<button type="button" class="hr-sheet-step-card" data-hr-subtab="${hrStageObj.practiceTab}"><div class="hr-step-left"><span class="hr-step-indicator">3</span><div class="hr-step-content"><span class="hr-step-title">🎯 ${hrStageObj.practiceLabel}</span><span class="hr-step-desc">Репетиция и тайминг ответа</span></div></div><span class="hr-step-arrow">➔</span></button>`;
  renderHtml(
    chipsEl,
    html`
    <button type="button" class="hr-sheet-step-card ${notesDone ? 'step--done' : ''}" data-hr-path-open-note="${firstUnreadNote}"><div class="hr-step-left"><span class="hr-step-indicator">${notesDone ? '✓' : '1'}</span><div class="hr-step-content"><span class="hr-step-title">📖 Теоретический конспект</span><span class="hr-step-desc">Освоено ${stNotesDone} из ${hrStageObj.noteIds.length} тем</span></div></div><span class="hr-step-arrow">➔</span></button>
    <button type="button" class="hr-sheet-step-card ${cardsDone ? 'step--done' : ''}" data-hr-path-open-cards="${getHrStageFilterKey(hrStageObj)}"><div class="hr-step-left"><span class="hr-step-indicator">${cardsDone ? '✓' : '2'}</span><div class="hr-step-content"><span class="hr-step-title">🗂 Карточки: ${hrStageObj.cardLabel}</span><span class="hr-step-desc">Сдано ${stCardsDone} из ${stCards.length} карточек</span></div></div><span class="hr-step-arrow">➔</span></button>
    ${step3}
  `
  );
}

/**
 * @param {Element} chipsEl
 * @param {boolean} isLightTheme
 */
function renderHrExamSilkChips(chipsEl, isLightTheme) {
  const ui = runtimeCache.privateProfileData?.ui || {};
  chipsEl.className = 'sheet-cl-list hr-screening-checklist';
  const readMap = state?.hrReadNotes || {};
  const knownMap = state?.hrKnownTerms || {};
  const solvedMap = state?.hrSolvedTasks || {};
  const doneNotes = Object.keys(readMap).filter((k) => readMap[k]).length;
  const doneCards = Object.keys(knownMap).filter((k) => knownMap[k] === true).length;
  const doneTasks = Object.keys(solvedMap).filter((k) => solvedMap[k]).length;
  const lastItem =
    ui.hrExamLastItem && typeof ui.hrExamLastItem === 'object'
      ? ui.hrExamLastItem
      : {
          title: 'Условия оффера: ожидания и формат работы',
          sub: 'Аргументация вилки, пересмотр после испытательного срока и формат договора',
          done: true,
          badge: 'Условия готовы',
        };
  const items = [
    {
      title: 'Самопрезентация и самопитч (90–120с)',
      sub: 'Опыт 2+ года без коммерции через живой FastAPI-проект RecipeAPI',
      done: Boolean(state?.hrPitchText && state.hrPitchText.length > 50) || doneNotes >= 1,
      badge: 'Питч готов',
    },
    {
      title: 'Стек: FastAPI, Python 3.12, Celery, Redis',
      sub: 'Асинхронность, фоновые задачи и кэширование в микросервисах',
      done: doneCards >= 8 || doneNotes >= 2,
      badge: 'Стек закрыт',
    },
    {
      title: 'Архитектура: RecipeAPI и Docker',
      sub: 'Чистая архитектура, сервисный слой, DI и контейнеризация',
      done: doneNotes >= 3,
      badge: 'Проект готов',
    },
    {
      title: 'Базы данных: PostgreSQL, Индексы, ACID',
      sub: 'Скрининг-задачи CRM, изоляция транзакций и оптимизация запросов',
      done: doneTasks >= 1 || doneCards >= 12,
      badge: 'Практика сдана',
    },
    lastItem,
  ];
  const readyCount = items.filter((x) => x.done).length;
  const readyPct = Math.round((readyCount / items.length) * 100);
  const doneIndCls = isLightTheme ? 'hr-ind--done-light' : 'hr-ind--done-dark';
  renderHtml(
    chipsEl,
    html`
    <div class="hr-exam-readiness-bar ${isLightTheme ? 'is-light' : 'is-dark'}">
      <span class="hr-exam-readiness-bar__title">ГОТОВНОСТЬ К СОЗВОНУ: ${readyCount} ИЗ 5 РУБЕЖЕЙ (${readyPct}%)</span>
      <span class="hr-exam-readiness-bar__sub">${ui.hrExamSub || 'Screening Prep'}</span>
    </div>
    ${items.map(
      (it, idx) => html`
      <div class="hr-sheet-step-card ${it.done ? 'step--done' : ''} u-cursor-default u-mb-6">
        <div class="hr-step-left">
          <span class="hr-step-indicator ${it.done ? doneIndCls : ''}">${it.done ? '✓' : idx + 1}</span>
          <div class="hr-step-content">
            <span class="hr-step-title u-fs-84">${it.title}</span>
            <span class="hr-step-desc u-fs-72">${it.sub}</span>
          </div>
        </div>
        <span class="hr-exam-badge ${it.done ? 'is-done' : ''}">${it.done ? `✓ ${it.badge}` : 'В процессе'}</span>
      </div>
    `
    )}
  `
  );
}

/**
 * @param {Element} chipsEl
 * @param {import('../types.d.ts').UnitObj} uObj
 */
function renderUnitSyllabusSilkChips(chipsEl, uObj) {
  const unitSum = getUnitCompletionSummary(uObj);
  const lessonsMeta = uObj.skills.map((s) => {
    const sRaw = (s.title || String(s.name || '') || s.id || '').replace(/^.*?:/, '').trim();
    const m = sRaw.match(/^(.*?)\s*\((.*?)\)$/);
    const mainTitle = m?.[1]?.trim() ? m[1].trim() : sRaw;
    const bd = getSkillCompletionBreakdown(s.id);
    return {
      skill: s,
      rawTitle: sRaw,
      mainTitle,
      mp: bd.mp,
      done: bd.fullyCompleted,
      materialsDone: bd.allMaterialsDone,
      doneMaterials: bd.doneMaterials,
    };
  });
  const totalCount = lessonsMeta.length;
  const doneCount = lessonsMeta.filter((it) => it.materialsDone).length;
  const nextIdx = lessonsMeta.findIndex((it) => !it.materialsDone);
  const targetIdx = Math.max(nextIdx, 0);
  const targetItem = lessonsMeta[targetIdx];
  if (_currentSilkData) {
    _currentSilkData.targetSkillId = targetItem ? targetItem.skill.id : null;
    _currentSilkData.needsExamOnly = Boolean(unitSum.allMaterialsDone && !unitSum.isUnitTestPassed);
  }
  chipsEl.className = 'sheet-syllabus-list';
  renderHtml(
    chipsEl,
    html`${lessonsMeta.map((it, idx) => {
      const numStr = String(idx + 1).padStart(2, '0');
      const isNext = !unitSum.allMaterialsDone && idx === nextIdx;
      const rowCls =
        it.done || it.materialsDone ? 'syl-row-btn--done' : isNext ? 'syl-row-btn--next' : 'syl-row-btn--todo';
      let statusHtml = html`<span class="syl-status syl-status--todo">–</span>`;
      if (it.done) statusHtml = html`<span class="syl-status syl-status--done">сдан</span>`;
      else if (it.materialsDone) statusHtml = html`<span class="syl-status syl-status--done">материалы ✓</span>`;
      else if (isNext)
        statusHtml =
          it.doneMaterials > 0
            ? html`<span class="syl-status syl-status--next">${it.mp}% · ▶</span>`
            : html`<span class="syl-status syl-status--next">▶ далее</span>`;
      else if (it.doneMaterials > 0) statusHtml = html`<span class="syl-status syl-status--next">${it.mp}%</span>`;
      return html`<button type="button" class="syl-row-btn ${rowCls}" data-py-open-skill="${it.skill.id}" title="${it.rawTitle}"><span class="syl-left"><span class="syl-idx">${numStr}</span><span class="syl-name">${it.mainTitle}</span></span>${statusHtml}</button>`;
    })}`
  );
  return {
    totalCount,
    doneCount,
    allDone: unitSum.fullyCompleted,
    allMaterialsDone: unitSum.allMaterialsDone,
    isUnitTestPassed: unitSum.isUnitTestPassed,
    targetIdx,
    targetItem,
    unitPct: unitSum.unitPct,
  };
}

/** @param {HTMLElement} btn */
function resetSilkBtnInline(btn) {
  btn.style.background = '';
  btn.style.border = '';
  btn.style.borderRadius = '';
  btn.style.color = '';
  btn.style.boxShadow = '';
}

/**
 * @param {import('../types.d.ts').SilkSheetContext} ctx
 * @param {string | null | undefined} uid
 * @param {string} status
 * @param {import('../types.d.ts').SilkSyllabusSummary | null} syllabusSummary
 */
function applySilkSheetChrome(ctx, uid, status, syllabusSummary) {
  const { sheet, titleEl, tagEl, descEl, btn, pctEl, isLightTheme, clrEmerald, clrAmber, clrMuted } = ctx;
  const hrStageCurrent = uid ? HR_SCREENING_PATH.find((st) => st.id === uid) : null;
  let effectiveVisualStatus = status;

  if (uid === 'hr-exam') {
    const ui = runtimeCache.privateProfileData?.ui || {};
    if (tagEl) {
      tagEl.textContent = 'Допуск к скринингу · 5 тем';
      tagEl.style.color = clrEmerald;
    }
    if (titleEl) titleEl.textContent = ui.hrExamTitle || 'Чек-лист готовности к HR-скринингу';
    if (descEl) {
      descEl.style.display = 'block';
      descEl.textContent =
        ui.hrExamDesc || 'Финальный контроль 5 ключевых тезисов перед выходом на контакт с рекрутером.';
    }
    if (btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      renderHtml(btn, html`<span class="silk-btn-label">Начать репетицию питча</span>`);
      resetSilkBtnInline(btn);
    }
  } else if (syllabusSummary) {
    const { totalCount, doneCount, allDone, allMaterialsDone, isUnitTestPassed, targetIdx, targetItem, unitPct } =
      syllabusSummary;
    const isWorking = !allDone && (doneCount > 0 || unitPct > 0 || isUnitTestPassed || status === 'active');
    effectiveVisualStatus = allDone ? 'completed' : isWorking ? 'active' : 'unlocked';
    const accentColor = allDone ? clrEmerald : isWorking ? clrAmber : clrMuted;
    if (tagEl) {
      tagEl.textContent = allDone
        ? `Тема сдана · ${doneCount}/${totalCount}`
        : isUnitTestPassed && !allMaterialsDone
          ? `Зачёт сдан · материалы ${doneCount}/${totalCount}`
          : allMaterialsDone && !isUnitTestPassed
            ? `Материалы ${doneCount}/${totalCount} · нужен зачёт`
            : isWorking
              ? `Тема в работе · ${doneCount}/${totalCount}`
              : `Тема не начата · 0/${totalCount}`;
      tagEl.style.color = accentColor;
    }
    if (pctEl) {
      pctEl.style.display = 'block';
      pctEl.textContent = `${unitPct}%`;
      pctEl.style.color = accentColor;
    }
    if (btn && targetItem) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      const label =
        allMaterialsDone && !isUnitTestPassed
          ? 'Сдать рубежный зачёт'
          : `${allDone ? 'Повторить' : unitPct > 0 ? 'Продолжить' : 'Начать'}: ${String(targetIdx + 1).padStart(2, '0')} · ${targetItem.mainTitle}`;
      renderHtml(btn, html`<span class="silk-btn-label">${label}</span>`);
      resetSilkBtnInline(btn);
    }
  } else if (status === 'completed') {
    if (tagEl) {
      tagEl.textContent = hrStageCurrent
        ? `Этап ${hrStageCurrent.stepNum} из ${HR_SCREENING_PATH.length} сдан · 100%`
        : 'Этап сдан · 100%';
      tagEl.style.color = clrEmerald;
    }
    if (descEl) descEl.style.display = 'none';
    if (btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      renderHtml(
        btn,
        html`<span class="silk-btn-label">${hrStageCurrent ? 'Повторить материалы этапа' : 'Повторить'}</span>`
      );
      resetSilkBtnInline(btn);
    }
  } else if (status === 'active') {
    if (tagEl) {
      tagEl.textContent = hrStageCurrent
        ? `В фокусе · Этап ${hrStageCurrent.stepNum} из ${HR_SCREENING_PATH.length}`
        : 'В фокусе · Текущая тема';
      tagEl.style.color = clrAmber;
    }
    if (btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      renderHtml(btn, html`<span class="silk-btn-label">${hrStageCurrent ? 'Продолжить этап' : 'Продолжить'}</span>`);
      resetSilkBtnInline(btn);
    }
  } else if (status === 'exam') {
    if (tagEl) {
      tagEl.textContent = 'Рубежный зачёт · Аттестация';
      tagEl.style.color = clrAmber;
    }
    if (btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary';
      renderHtml(btn, html`<span class="silk-btn-label">Начать аттестацию</span>`);
      btn.style.background = isLightTheme
        ? ''
        : 'linear-gradient(180deg, rgba(245, 158, 11, 0.28) 0%, rgba(180, 83, 9, 0.25) 100%)';
      btn.style.border = isLightTheme ? '' : '1.5px solid rgba(251, 191, 36, 0.65)';
      btn.style.boxShadow = '';
    }
  } else {
    if (tagEl) {
      tagEl.textContent = hrStageCurrent ? `Доступен · Этап ${hrStageCurrent.stepNum}` : 'Доступно к изучению';
      tagEl.style.color = clrMuted;
    }
    if (btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      renderHtml(btn, html`<span class="silk-btn-label">${hrStageCurrent ? 'Начать этап' : 'Начать урок'}</span>`);
      resetSilkBtnInline(btn);
    }
  }

  if (sheet) {
    if (effectiveVisualStatus === 'completed') {
      sheet.style.borderColor = isLightTheme ? 'rgba(124, 58, 237, 0.45)' : 'rgba(52, 211, 153, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(16, 185, 129, 0.18)';
    } else if (effectiveVisualStatus === 'active' || effectiveVisualStatus === 'exam') {
      sheet.style.borderColor = isLightTheme ? 'rgba(217, 119, 6, 0.48)' : 'rgba(245, 158, 11, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(245, 158, 11, 0.20)';
    } else {
      sheet.style.borderColor = isLightTheme ? 'rgba(15, 23, 42, 0.14)' : 'rgba(100, 116, 139, 0.45)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75)';
    }
  }
}

/**
 * @param {string | null | undefined} uid
 * @param {string} title
 * @param {string} desc
 * @param {string} status
 * @param {string | null | undefined} customRoute
 * @param {Element | null | undefined} triggerEl
 */
export function openSilkSheet(uid, title, desc, status, customRoute, triggerEl) {
  set__currentSilkData({ uid, title, desc, status, customRoute, targetSkillId: null });
  const ctx = getSilkSheetContext();
  if (!ctx) return;
  const { sheet, backdrop, titleEl, descEl, chipsEl, pctEl, isLightTheme } = ctx;
  if (pctEl) {
    pctEl.style.display = 'none';
    pctEl.textContent = '';
  }

  /** @type {import('../types.d.ts').SilkSyllabusSummary | null} */
  let syllabusSummary = null;
  if (chipsEl) {
    renderHtml(chipsEl, '');
    const hrStageObj = HR_SCREENING_PATH.find((st) => st.id === uid);
    if (hrStageObj) renderHrStageSilkChips(chipsEl, hrStageObj);
    else if (uid === 'hr-exam') renderHrExamSilkChips(chipsEl, isLightTheme);
    else if (uid) {
      const uObj = ALL_UNITS_COMBINED.find((x) => x.id === uid);
      if (uObj?.skills && uObj.skills.length > 0) syllabusSummary = renderUnitSyllabusSilkChips(chipsEl, uObj);
    }
  }
  if (titleEl) titleEl.textContent = title;
  if (descEl) {
    descEl.textContent = desc;
    descEl.style.display = syllabusSummary ? 'none' : desc ? 'block' : 'none';
  }
  applySilkSheetChrome(ctx, uid, status, syllabusSummary);
  positionSilkPopover(triggerEl);
  backdrop.classList.add('open');
  sheet.classList.add('open');
}
/**
 * @param {number | string} chapNum
 * @param {string} chapTitle
 * @param {number} doneCount
 * @param {number} totalCount
 * @param {string} chapStatus
 * @param {Element | null | undefined} triggerEl
 */
export function openChapterSheet(chapNum, chapTitle, doneCount, totalCount, chapStatus, triggerEl) {
  set__currentSilkData({ type: 'chapter', chapNum, chapTitle, doneCount, totalCount, chapStatus });
  const ctx = getSilkSheetContext();
  if (!ctx) return;
  const { sheet, backdrop, titleEl, tagEl, descEl, btn, chipsEl, pctEl, isLightTheme, clrEmerald, clrAmber, clrMuted } =
    ctx;

  const doneN = Number(doneCount) || 0;
  const totalN = Math.max(1, Number(totalCount) || 1);
  const chapPct = Math.round((doneN / totalN) * 100);
  const isChapDone = chapStatus === 'done' || chapStatus === 'completed' || doneN >= totalN;

  if (chipsEl) {
    renderHtml(chipsEl, '');
    chipsEl.className = '';
  }
  if (pctEl) {
    pctEl.style.display = 'block';
    pctEl.textContent = `${chapPct}%`;
    pctEl.style.color = isChapDone ? clrEmerald : chapStatus === 'active' ? clrAmber : clrMuted;
  }
  if (titleEl) titleEl.textContent = `Глава ${chapNum} · ${chapTitle}`;
  if (descEl) {
    descEl.style.display = 'block';
    descEl.textContent = `Освоено ${doneN} из ${totalN} тем главы. Все темы открыты для прохождения.`;
  }

  if (tagEl) {
    tagEl.textContent = isChapDone
      ? `Глава сдана · ${doneN}/${totalN}`
      : chapStatus === 'active'
        ? `Текущая глава · ${doneN}/${totalN}`
        : `Глава ${chapNum} · ${doneN}/${totalN}`;
    tagEl.style.color = isChapDone ? clrEmerald : chapStatus === 'active' ? clrAmber : clrMuted;
  }
  if (btn) {
    btn.className = 'sheet-action-btn sheet-action-btn--primary';
    renderHtml(btn, html`<span class="silk-btn-label">${isChapDone ? 'Обзор главы' : 'Перейти к главе'}</span>`);
    btn.style.background = '';
    btn.style.border = '';
    btn.style.boxShadow = '';
  }

  if (sheet) {
    if (isChapDone) {
      sheet.style.borderColor = isLightTheme ? 'rgba(124, 58, 237, 0.45)' : 'rgba(52, 211, 153, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(16, 185, 129, 0.18)';
    } else if (chapStatus === 'active') {
      sheet.style.borderColor = isLightTheme ? 'rgba(217, 119, 6, 0.48)' : 'rgba(245, 158, 11, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(245, 158, 11, 0.20)';
    } else {
      sheet.style.borderColor = isLightTheme ? 'rgba(15, 23, 42, 0.14)' : 'rgba(100, 116, 139, 0.45)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75)';
    }
  }
  positionSilkPopover(triggerEl);
  backdrop.classList.add('open');
  sheet.classList.add('open');
  activateModalFocusTrap(sheet, {
    returnFocusEl:
      triggerEl && 'HTMLElement' in globalThis && triggerEl instanceof globalThis.HTMLElement ? triggerEl : null,
  });
}
export function closeSilkSheet() {
  const sheet = document.getElementById('silkSheet');
  const backdrop = document.getElementById('silkBackdrop');
  if (sheet) {
    sheet.classList.remove('open');
    releaseModalFocusTrap(sheet);
  }
  if (backdrop) backdrop.classList.remove('open');
  set__currentSilkData(null);
}
export function handleSilkActionClick() {
  if (!_currentSilkData) return;
  const d = _currentSilkData;
  closeSilkSheet();
  if (d.uid === 'hr-exam') {
    mockInterviewState.tab = 'hr';
    mockInterviewState.hrSubTab = 'rehearsal';
    mockInterviewState.hrRehearsalSubTab = 'pitch';
    window.location.hash = '#mock';
    requestRender();
    return;
  }

  if (d.uid && HR_SCREENING_PATH !== undefined) {
    const hrStageObj = HR_SCREENING_PATH.find((st) => st.id === d.uid);
    if (hrStageObj) {
      const readMap = state.hrReadNotes || {};
      const knownMap = state.hrKnownTerms || {};
      const solvedMap = state.hrSolvedTasks || {};

      const firstUnreadNote = hrStageObj.noteIds.find((/** @type {string} */ id) => !readMap[id]);
      const stCards = getHrStageCards(hrStageObj);
      const stCardsDone = stCards.filter((c) => knownMap[c.id] === true).length;
      const firstUnsolvedTask = hrStageObj.taskIds.find((/** @type {string | number} */ id) => !solvedMap[id]);

      if (firstUnreadNote) {
        mockInterviewState.hrSubTab = 'notes';
        mockInterviewState.hrNoteId = firstUnreadNote;
      } else if (stCardsDone < stCards.length) {
        mockInterviewState.hrSubTab = 'terms';
        mockInterviewState.hrTermFilter = getHrStageFilterKey(hrStageObj);
        mockInterviewState.hrTermIndex = 0;
        mockInterviewState.hrTermFlipped = false;
      } else if (firstUnsolvedTask) {
        mockInterviewState.hrSubTab = 'tasks';
        mockInterviewState.hrTaskId = firstUnsolvedTask;
      } else if (hrStageObj.practiceTab) {
        mockInterviewState.hrSubTab = hrStageObj.practiceTab;
      } else {
        mockInterviewState.hrSubTab = 'notes';
        mockInterviewState.hrNoteId = hrStageObj.noteIds[0];
      }
      requestRender();
      return;
    }
  }

  if (d.customRoute === '#mock' || d.type === 'hr_exam') {
    mockInterviewState.hrSubTab = 'rehearsal';
    mockInterviewState.hrRehearsalSubTab = 'pitch';
    requestRender();
    return;
  }

  if (d.type === 'chapter') {
    const act = document.getElementById('active-target-lesson') || document.querySelector('.hex-node--active');
    if (act) {
      act.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const link = act.querySelector('a') || (act.tagName === 'A' ? act : null);
      const hrefVal = link ? link.getAttribute('href') : null;
      if (hrefVal) {
        location.hash = hrefVal;
        return;
      }
    }
    const pill = document.getElementById(`chapter-${String(d.chapNum ?? '')}-pill`);
    if (pill) pill.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  if (typeof d.customRoute === 'string' && d.customRoute) {
    location.hash = d.customRoute;
    return;
  }

  // Unlocked: free direct navigation to any lesson

  if (typeof d.uid === 'string' && d.uid && ALL_UNITS_COMBINED !== undefined) {
    const uidStr = d.uid;
    const unitObj = ALL_UNITS_COMBINED.find((x) => x.id === uidStr);
    if (unitObj) {
      const trk = getTrackForUnit(uidStr);
      if (d.needsExamOnly) {
        location.hash = `#${trk.routePrefix}/unittest/${uidStr}`;
        return;
      }
      const targetSkillIdStr = typeof d.targetSkillId === 'string' ? d.targetSkillId : '';
      const actSk = targetSkillIdStr
        ? { id: targetSkillIdStr }
        : (unitObj.skills || []).find(
            (/** @type {import('../types.d.ts').SkillObj} */ sk) => getSkillMP(sk.id) < 100
          ) || unitObj.skills?.[0];
      const targetSkId = actSk ? actSk.id : '';
      location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;
    }
  }
}
export function checkHorizonBeacon() {
  const beacon = document.getElementById('horizonBeacon');
  const beaconArrow = document.getElementById('beaconArrow');
  const activeTarget = document.getElementById('active-target-lesson') || document.querySelector('.hex-node--active');
  if (!beacon || !activeTarget) {
    if (beacon) beacon.style.display = 'none';
    return;
  }
  const rect = activeTarget.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  const inView = rect.top >= 60 && rect.bottom <= vh - 60;

  if (inView) {
    beacon.style.display = 'none';
  } else {
    beacon.style.display = 'flex';
    if (beaconArrow) {
      beaconArrow.textContent = rect.top < 60 ? '↑' : '↓';
    }
  }
}
// === Phase 1.2 Delegated Handlers ===
