import { LESSONS, NODES } from '../../data/chunks_bridge.js';
import { ACADEMY_SCHEMA_VERSION, IDE_DRAFTS_KEY, PRE_RESET_BACKUP_KEY } from '../core/constants.js';
import { html, joinHtml, renderHtml } from '../core/html.js';
import {
  countSolvedIdeTasks,
  getIdeSolvedMap,
  saveState,
  syncToIndexedDBAsync,
  writeWindowNameBackup,
} from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { mergeIdeDraftMaps, mergeIdeStatusMaps, mergeProgressStates, safeParseJsonObj } from '../core/state_merge.js';
import { sanitizeAcademyState } from '../core/state_sanitize.js';
import { dashStage, set_state, set_techInterviewState, state, techInterviewState } from '../core/store.js';
import { getEchelonProgress, getOrderedEchelons } from '../domain/echelons.js';
import { syncActiveEditorDrafts } from '../domain/editor_drafts.js';
import {
  saveLessonDraftState,
  savePracticeHubPosState,
  saveReadingPosition,
  saveUnitTestDraftState,
} from '../domain/lesson_engine.js';
import { saveCardsHubPosState } from '../domain/srs.js';
import { loadTechInterviewState, saveTechInterviewState } from '../domain/tech_interview_srs.js';
import { mergeTechInterviewStates } from '../domain/tech_interview_sync.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  getSkillMP,
  getTrackForSkill,
  getTrackForUnit,
  maxAlgoMP,
  maxArchMP,
  maxBackendMP,
  maxDbMP,
  maxHrMP,
  maxInfraMP,
  maxPythonMP,
  maxWebMP,
  totalAlgoMP,
  totalArchMP,
  totalBackendMP,
  totalDbMP,
  totalHrMP,
  totalInfraMP,
  totalPythonMP,
  totalWebMP,
} from '../domain/tracks.js';
import { cleanUnitTitle } from '../domain/tracks_utils.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from '../ui/modal_focus.js';

/** @param {string} q */
function collectQuickSearchMatches(q) {
  /** @type {any[]} */
  const matches = [];
  const allUnits = Array.isArray(ALL_UNITS_COMBINED) ? ALL_UNITS_COMBINED : [];
  /** @type {any[]} */
  const allSkills = [];
  const seenSkillIds = new Set();
  allUnits.forEach((u) => {
    if (Array.isArray(u && u.skills)) {
      u.skills.forEach((/** @type {any} */ sk) => {
        if (sk && sk.id && !seenSkillIds.has(sk.id)) {
          seenSkillIds.add(sk.id);
          allSkills.push(sk);
        }
      });
    }
  });
  if (Array.isArray(ALL_PY_SKILLS)) {
    ALL_PY_SKILLS.forEach((sk) => {
      if (sk && sk.id && !seenSkillIds.has(sk.id)) {
        seenSkillIds.add(sk.id);
        allSkills.push(sk);
      }
    });
  }

  if (!q) {
    allUnits.slice(0, 6).forEach((u) => {
      const trk = getTrackForUnit(u.id);
      const rPfx = trk ? trk.routePrefix : '/python';
      const actSk =
        (u.skills && u.skills.find((/** @type {any} */ s) => getSkillMP(s.id) < 80)) || (u.skills && u.skills[0]);
      matches.push({
        href: actSk ? `#${rPfx}/skill/${actSk.id}` : `#/lesson/${u.id}`,
        title: cleanUnitTitle(u.id, u.title),
        summary: u.desc || 'Урок курса с интерактивной теорией и практикой',
        badge: 'Урок ' + u.id,
      });
    });
    return matches.slice(0, 10);
  }

  allUnits.forEach((u) => {
    const uId = String(u.id || '').toLowerCase();
    if (
      (u.title || '').toLowerCase().includes(q) ||
      (u.desc || '').toLowerCase().includes(q) ||
      uId === q ||
      ('урок ' + uId).includes(q)
    ) {
      const trk = getTrackForUnit(u.id);
      const rPfx = trk ? trk.routePrefix : '/python';
      const actSk =
        (u.skills && u.skills.find((/** @type {any} */ s) => getSkillMP(s.id) < 80)) || (u.skills && u.skills[0]);
      matches.push({
        href: actSk ? `#${rPfx}/skill/${actSk.id}` : `#/lesson/${u.id}`,
        title: cleanUnitTitle(u.id, u.title),
        summary: u.desc || 'Урок курса с интерактивной теорией и практикой',
        badge: 'Урок ' + u.id,
      });
    }
  });

  allSkills.forEach((s) => {
    if (
      (s.title || '').toLowerCase().includes(q) ||
      (s.practiceDesc || '').toLowerCase().includes(q) ||
      String(s.id || '')
        .toLowerCase()
        .includes(q)
    ) {
      const trk = getTrackForSkill(s.id);
      const rPfx = s.routePrefix || (trk && trk.routePrefix) || '/python';
      matches.push({
        href: `#${rPfx}/skill/${s.id}`,
        title: s.title,
        summary: s.practiceDesc || 'Тема интервального повторения и практики в IDE',
        badge: 'Тема ' + s.id,
      });
    }
  });

  if (matches.length < 5 && Array.isArray(NODES)) {
    NODES.forEach((n) => {
      if ((n.title || '').toLowerCase().includes(q) || (n.summary || '').toLowerCase().includes(q)) {
        matches.push({
          href: '#/topic/' + encodeURIComponent(n.id),
          title: n.title,
          summary: n.summary || '',
          badge: 'Раздел',
        });
      }
    });
  }
  return matches.slice(0, 10);
}

export function ensureQuickSearchModal() {
  let modal = document.getElementById('sidebar-search-modal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'sidebar-search-modal';
  modal.className = 'search-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Быстрый поиск по курсу');
  renderHtml(
    modal,
    html`<div class="search-modal-card">
      <div class="search-modal-input-row">
        <svg class="icon qsh-search-icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="search-modal-input" id="sidebar-search-input" placeholder="Поиск тем, навыков и модулей..." autocomplete="off" />
        <span class="search-kbd qsh-kbd-chip" id="sidebar-search-esc-btn">ESC</span>
      </div>
      <div class="search-modal-results" id="sidebar-search-results"></div>
    </div>`
  );
  document.body.appendChild(modal);

  modal.addEventListener('click', (e) => {
    const tgt = e.target;
    if (tgt === modal || (tgt && tgt.closest?.('#sidebar-search-esc-btn'))) closeQuickSearchModal();
  });

  const inp = modal.querySelector('#sidebar-search-input');
  const res = modal.querySelector('#sidebar-search-results');

  /** @param {string} query */
  const renderResults = (query) => {
    if (!res) return;
    const q = (query || '').trim().toLowerCase();
    const matches = collectQuickSearchMatches(q);
    if (matches.length === 0) {
      renderHtml(res, html`<div class="u-p-18 u-muted u-fs-85 u-tc">Ничего не найдено по запросу «${q}»</div>`);
      return;
    }
    renderHtml(
      res,
      joinHtml(
        matches.map(
          (m, idx) =>
            html`<a href="${m.href}" class="search-result-item" data-search-idx="${idx}"><div class="qsh-item-col"><strong class="qsh-item-title">${m.title || ''}</strong><span class="qsh-item-sub">${m.summary || ''}</span></div><span class="qsh-item-meta">${m.badge}</span></a>`
        )
      )
    );
    res.querySelectorAll('.search-result-item').forEach((item) => {
      item.addEventListener('click', () => closeQuickSearchModal());
    });
  };

  if (inp) inp.addEventListener('input', () => renderResults(/** @type {HTMLInputElement} */ (inp).value || ''));
  return modal;
}

export function openQuickSearchModal() {
  const modal = ensureQuickSearchModal();
  modal.classList.add('is-open');
  const inp = /** @type {HTMLInputElement | null} */ (modal.querySelector('#sidebar-search-input'));
  if (inp) {
    inp.value = '';
    inp.dispatchEvent(new Event('input'));
  }
  activateModalFocusTrap(modal, { initialFocusEl: inp });
  if (inp) {
    setTimeout(function () {
      if (modal.classList.contains('is-open')) inp.focus({ preventScroll: true });
    }, 50);
  }
}

export function closeQuickSearchModal() {
  const modal = document.getElementById('sidebar-search-modal');
  if (modal) {
    modal.classList.remove('is-open');
    releaseModalFocusTrap(modal);
  }
}

// Context Handover Modal ("Контекст для переноса в новый чат")

export function buildHandoverMarkdown() {
  const solvedMap = getIdeSolvedMap();

  const solvedCount = countSolvedIdeTasks(solvedMap);

  return `# Контекст для продолжения работы в новом чате — Academy Python Backend

## 1. Ключевые файлы и структура проекта

- **Корневая директория проекта**: \`<PROJECT_ROOT>\`

- **Подробный файл хэндовера**: \`<PROJECT_ROOT>/HANDOVER_CONTEXT.md\` (и \`PROJECT_CONTEXT.md\`)

- **Главный интерактивный курс (Single-File SPA)**: \`<PROJECT_ROOT>/academy.html\` (собирается через \`<PROJECT_ROOT>/scripts/build.py\`)

- **Каноническая база конспектов и карточек**: \`<PROJECT_ROOT>/knowledge_base\` (\`00 · 🗺️ Карта Мастерства.md\`: 8 модулей \`00 · 💼 Карьера и HR\` + \`01 · 🐍 Python\` .. \`07 · 🚀 Инфраструктура\`; всего 246 \`К-*\`, 295 \`Ф-*\`)

## 2. Что уже реализовано и верифицировано на 100% (Все 8 модулей 00–07 + Боссы + Mock Interview + 6 Эшелонов Приоритетов!)

0. **Модуль 00 (\`00 · 💼 Карьера и HR\`) — Вшит в \`#/hr\`**:

   - **4 юнита (0.1–0.4)**, **8 навыков (800 MP)**, **8 конспектов \`К-*\` (\`К-239\`..\`К-246\`)**, **8 колод \`Ф-*\` (\`Ф-286\`..\`Ф-293\`, 96 карточек)**, 4 рубежных \`Unit Tests 0.1–0.4\`.

1. **Модуль 01 (\`01 · 🐍 Python\`) — Вычитан на диске и вшит в \`#/python\`**:

   - **9 юнитов (1.1–1.9)**, **28 навыков (2800 MP)**, **68 конспектов \`К-*\` (381 микро-шаг)**, **126 колод \`Ф-*\` (2 181 карточка)**, 9 рубежных \`Unit Tests 1.1–1.9\`, \`Course Challenge\` и \`#/python/boss\`.

2. **Модуль 02 (\`02 · 🌐 Web\`) — Вычитан на диске и вшит в \`#/web\`**:

   - **4 юнита (2.1–2.4)**, **10 навыков (1000 MP)**, **23 конспекта \`К-*\`**, **25 колод \`Ф-*\` (491 карточка)**, 4 рубежных \`Unit Tests 2.1–2.4\`, \`Course Challenge\` и \`#/web/boss\`.

3. **Модуль 03 (\`03 · ⚙️ Backend\`) — Вычитан с нуля по 8 частям и вшит в \`#/backend\`**:

   - **8 частей/юнитов (3.1–3.8)**, **24 навыка (2400 MP)**, **40 конспектов \`К-*\`**, **43 колоды \`Ф-*\` (890 карточек)**, 8 рубежных \`Unit Tests 3.1–3.8\`, \`Course Challenge\` и \`#/backend/boss\`.

4. **Модуль 04 (\`04 · ⚡ Алгоритмы\`) — Вычитан на диске и вшит в \`#/algorithms\`**:

   - **6 юнитов (4.1–4.6)**, **12 навыков (1200 MP)**, **14 конспектов \`К-*\` (\`К-110\`..\`К-123\`)**, **16 колод \`Ф-*\` (463 карточки)**, 6 рубежных \`Unit Tests 4.1–4.6\`, \`Course Challenge\` и \`#/algorithms/boss\`.

5. **Модуль 05 (\`05 · 🗄️ Базы данных\`) — Вычитан с нуля на диске и вшит в \`#/databases\`**:

   - **6 юнитов (5.1–5.6)**, **17 навыков (1700 MP)**, **32 конспекта \`К-*\` (\`К-124\`..\`К-155\`)**, **32 колоды \`Ф-*\` (927 карточек)**, 6 рубежных \`Unit Tests 5.1–5.6\`, \`Course Challenge\` и \`#/databases/boss\`.

6. **Модуль 06 (\`06 · 🏛️ Архитектура\`) — Вычитан с нуля на диске и вшит в \`#/architecture\`**:

   - **6 юнитов (6.1–6.6)**, **14 навыков (1400 MP)**, **14 конспектов \`К-*\` (\`К-156\`..\`К-169\`, 56 микро-шагов)**, **17 колод \`Ф-*\` (263 карточки)**, 6 рубежных \`Unit Tests 6.1–6.6\`, \`Course Challenge\` и \`#/architecture/boss\`.

7. **Модуль 07 (\`07 · 🚀 Инфраструктура\`) — Вычитан с нуля на диске и вшит в \`#/infra\`**:

   - **6 юнитов (7.1–7.6)**, **21 навык (2100 MP)**, **47 конспектов \`К-*\` (\`К-170\`..\`К-216\`, 188 микро-шагов)**, **45 колод \`Ф-*\` в треке (34 уникальных в Модуле 07 + 11 кросс-модульных = 1 286 карточек, включая \`Ф-020@07\` на 43 карточки)**, 6 рубежных \`Unit Tests 7.1–7.6\`, \`Course Challenge\` и \`#/infra/boss\`.

8. **Сквозная Архитектура 4 Волн Выхода на Рынок (4 Эшелона со строковыми ID · 49 юнитов) + Калибровочная Диагностика (\`#/topic/diag\`)**:

   - **🌱 \`start\` (Старт)**, **⚡ \`junior\` (Junior)**, **🚀 \`junior_plus\` (Junior+)**, **🏛️ \`middle_bigtech\` (Middle и BigTech)**.

   - Единый линейный маршрут от первого рабочего сервиса и откликов до уровня Middle и BigTech без скрытых веток.

9. **Тренажёр кода с IDE (\`#/practice\`) + Симулятор собеседования (\`#/mock\`)**:

   - **401 задача** (\`🥚 Уровень 1\` .. \`👑 Уровень 7\`) + **7 Боссов модулей (\`#/<track>/boss\`)** + **Mock Interview Simulator (\`#/mock\`: Live-Coding 20 мин + STAR)**, шимы под **Brython 3.13.0** + резервный **Pyodide 0.26.4**, 4-уровневые сократовские подсказки (Scaffold Fading).

10. **Полная Карта Навыков (\`#/map\` — 18 узлов, 64 интерактивных урока)** и анти-прокрастинационный контур («Правило 2 минут», Помодоро 15/25 мин, Дзен-режим, стрики, 50 XP/день).

## 3. Текущий прогресс ученика

- **Текущий ранг**: ${getEchelonProgress('start').pct >= 60 ? '🌱 Старт почти готов' : '🌱 Старт подготовки'}

- **Фокус на дашборде**: Основы Python · **Этап подготовки**: ${dashStage !== undefined ? dashStage : 1}

- **Пробелов диагностики в очереди**: ${(state.diagnosticGaps || []).length}

${getOrderedEchelons()
  .map((e) => {
    const p = getEchelonProgress(e.id);
    return `- **Эшелон ${p.tier} (${p.title})**: ${p.isInDevelopment ? 'В разработке' : `${p.curMp} / ${p.maxMp} MP (${p.pct}%)`}`;
  })
  .join('\n')}

- **Очки мастерства Карьера и HR**: ${totalHrMP()} / ${maxHrMP()} MP

- **Очки мастерства Python**: ${totalPythonMP()} / ${maxPythonMP()} MP

- **Очки мастерства Web**: ${totalWebMP()} / ${maxWebMP()} MP

- **Очки мастерства Backend**: ${totalBackendMP()} / ${maxBackendMP()} MP

- **Очки мастерства Алгоритмы**: ${totalAlgoMP()} / ${maxAlgoMP()} MP

- **Очки мастерства Базы данных**: ${totalDbMP()} / ${maxDbMP()} MP

- **Очки мастерства Архитектура**: ${totalArchMP()} / ${maxArchMP()} MP

- **Очки мастерства Инфраструктура**: ${totalInfraMP()} / ${maxInfraMP()} MP

- **Пройдено Боссов модулей**: ${(state.passedBosses || []).length} / 7 · **Раундов собеседования**: ${state.mockCompletedCount || 0}

- **Всего XP**: ${state.xp} XP · **Стрик**: ${state.streak} дн.

- **Пройдено уроков дерева**: ${state.completedLessons.length} / ${Object.keys(LESSONS).length}

- **Изучено конспектов теории**: ${state.readNotes.length} / ${Object.keys(ALL_NOTES_COMBINED).length}

- **Пройдено колод карточек**: ${state.reviewedDecks.length} / ${Object.keys(ALL_DECKS_COMBINED).length}

- **Решено задач IDE**: ${solvedCount} / 401

`;
}

/** @param {string} rawText */
export function importAndMergeBackupJsonString(rawText) {
  const parsed = JSON.parse(rawText);

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('JSON должен быть объектом с данными прогресса');
  }

  const incState =
    parsed && parsed.academyState && typeof parsed.academyState === 'object' ? parsed.academyState : parsed;

  if (incState && typeof incState === 'object') {
    set_state(mergeProgressStates(state, incState));
    sanitizeAcademyState(state);

    saveState(state);
  }

  if (parsed && parsed.ideStatus && typeof parsed.ideStatus === 'object') {
    const curIde = getIdeSolvedMap();

    const mergedIde = mergeIdeStatusMaps(curIde, parsed.ideStatus);

    const ideSer = JSON.stringify(mergedIde);

    localStorage.setItem('practice-ide-status', ideSer);

    try {
      localStorage.setItem('practice-ide-status-backup', ideSer);
    } catch (ignore) {
      logRuntimeWarning('views/settings_and_search', ignore);
    }

    writeWindowNameBackup(state, mergedIde);

    syncToIndexedDBAsync(state, mergedIde);
  }

  if (parsed && parsed.ideDrafts && typeof parsed.ideDrafts === 'object') {
    const curDr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    const mergedDr = mergeIdeDraftMaps(curDr, parsed.ideDrafts);

    try {
      localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr));
    } catch (ignore) {
      logRuntimeWarning('views/settings_and_search', ignore);
    }

    writeWindowNameBackup(state, getIdeSolvedMap(), mergedDr);

    syncToIndexedDBAsync(state, getIdeSolvedMap(), mergedDr);
  }

  if (parsed && parsed.techInterviewState && typeof parsed.techInterviewState === 'object') {
    const curTi = loadTechInterviewState();

    const mergedTi = mergeTechInterviewStates(curTi, parsed.techInterviewState);

    if (techInterviewState !== undefined) set_techInterviewState(mergedTi);

    saveTechInterviewState(mergedTi);
  }
}

export function openHandoverModal() {
  const existing = document.getElementById('handover-modal');

  if (existing) existing.remove();

  syncActiveEditorDrafts();

  saveLessonDraftState();

  saveReadingPosition();

  saveUnitTestDraftState();

  saveCardsHubPosState();

  savePracticeHubPosState();

  const md = buildHandoverMarkdown();

  const exportObj = {
    schemaVersion: ACADEMY_SCHEMA_VERSION,

    exportedAt: new Date().toISOString(),

    academyState: state,

    ideStatus: getIdeSolvedMap(),

    ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {},

    techInterviewState: loadTechInterviewState(),
  };

  const jsonStr = JSON.stringify(exportObj);

  let hasPreReset = false;

  try {
    hasPreReset = !!localStorage.getItem(PRE_RESET_BACKUP_KEY);
  } catch (e) {
    logRuntimeWarning('views/settings_and_search', e);
  }

  const modal = document.createElement('div');

  modal.id = 'handover-modal';

  modal.className = 'modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Контекст и резервная копия прогресса');

  renderHtml(
    modal,
    html`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🔄 Контекст для переноса в новый чат и бэкап</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-handover>✕ Закрыть</button>

      </div>

      <p class="meta">Скопируй этот блок и вставь в начале нового чата с ИИ-ассистентом, чтобы он мгновенно понял архитектуру курса и твой текущий прогресс:</p>

      <textarea id="handover-md-box" class="code-editor qsh-area-lg" readonly>${md}</textarea>

      <div class="qsh-actions-row">

        <button class="btn btn-primary" data-copy-handover>📋 Скопировать промпт для нового чата</button>

      </div>

      <h3 class="u-mb-6">Экспорт / Импорт прогресса (JSON · безопасное слияние без потери данных)</h3>

      <textarea id="handover-json-box" class="code-editor qsh-area-sm">${jsonStr}</textarea>

      <div id="handover-import-status" class="meta qsh-status-line"></div>

      <div class="qsh-tools-row">

        <button class="btn btn-clay" data-import-json>📥 Восстановить / объединить из JSON</button>

        <button class="btn btn-ghost" data-download-backup>💾 Скачать .json файл бэкапа</button>

        <button class="btn btn-ghost" data-upload-backup-btn>📂 Загрузить .json файл</button>

        <input type="file" id="handover-file-input" accept=".json,application/json" class="u-hidden">

        ${hasPreReset ? html`<button class="btn btn-ghost" data-restore-pre-reset>🛟 Восстановить до последнего сброса</button>` : ''}

      </div>

    </div>`
  );

  document.body.appendChild(modal);
  activateModalFocusTrap(modal);
}
