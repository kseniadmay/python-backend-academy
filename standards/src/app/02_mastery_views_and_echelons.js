/* ================= PYTHON MASTERY VIEWS (KHAN ACADEMY STYLE) ================= */

let pySkillViewState = {

  sid: null,

  tab: 'theory', // 'theory' | 'cards' | 'code' | 'exam'

  mobPracticeTab: 'spec', // 'spec' | 'code'

  kId: null,

  stepIdx: 0,

  chunkIdx: 0,

  fullNoteMode: false,

  sprintCelebration: null,

  fId: null,

  cardIdx: 0,

  sessionPos: 0,

  sessionFid: null,

  sessionQueue: null,

  sessionQueueOriginalLen: 0,

  sessionRepeats: 0,

  sessionLearned: 0,

  sessionDone: false,

  cardFlipped: false,

  taskId: null,

  codeDraft: '',

  hintLevel: 0,

  runStatus: null,

  runOutput: '',

  labDrafts: {}

};

function saveReadingPosition(){

  ensureExtendedState();

  if(!pySkillViewState || !pySkillViewState.sid) return;

  const curPos = (typeof pySkillViewState.sessionPos === 'number')

    ? pySkillViewState.sessionPos

    : (typeof pySkillViewState.cardIdx === 'number' ? pySkillViewState.cardIdx : 0);

  const prevSaved = (state.readingPositions && state.readingPositions[pySkillViewState.sid]) || {};

  const prevDeckPositions = prevSaved.deckPositions || {};

  const updatedDeckPositions = Object.assign({}, prevDeckPositions);

  if(pySkillViewState.fId){

    updatedDeckPositions[pySkillViewState.fId] = {

      sessionPos: curPos,

      cardIdx: curPos,

      sessionRepeats: pySkillViewState.sessionRepeats || 0,

      sessionLearned: pySkillViewState.sessionLearned || 0,

      sessionDone: !!pySkillViewState.sessionDone

    };

  }

  state.readingPositions[pySkillViewState.sid] = {

    tab: pySkillViewState.tab || 'theory',

    mobPracticeTab: pySkillViewState.mobPracticeTab || 'spec',

    kId: pySkillViewState.kId,

    stepIdx: pySkillViewState.stepIdx || 0,

    chunkIdx: pySkillViewState.chunkIdx || 0,

    fullNoteMode: !!pySkillViewState.fullNoteMode,

    fId: pySkillViewState.fId,

    cardIdx: curPos,

    sessionPos: curPos,

    sessionRepeats: pySkillViewState.sessionRepeats || 0,

    sessionLearned: pySkillViewState.sessionLearned || 0,

    sessionDone: !!pySkillViewState.sessionDone,

    deckPositions: updatedDeckPositions,

    taskId: pySkillViewState.taskId,

    updatedAt: Date.now()

  };

  saveState(state);

}

function ensurePySkillState(sid){

  ensureExtendedState();

  const resolved = (typeof resolveSkillOrUnit === 'function') ? resolveSkillOrUnit(sid) : null;
  const sk = resolved || (typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[sid]) || ALL_PY_SKILLS[0];

  if(pySkillViewState.sid !== sk.id){

    const saved = (state.readingPositions && state.readingPositions[sk.id]) || {};

    const firstK = (saved.kId && sk.kIds.includes(saved.kId)) ? saved.kId : (sk.kIds[0] || null);

    const firstF = (saved.fId && sk.fIds.includes(saved.fId)) ? saved.fId : (sk.fIds[0] || null);

    const firstT = skillHasIdeTasks(sk)
      ? ((saved.taskId && sk.taskIds && sk.taskIds.includes(saved.taskId)) ? saved.taskId : ((sk.taskIds && sk.taskIds[0]) || 240))
      : null;

    const tObj = IDE_TASKS_BY_ID[firstT];

    const oldDrafts = (pySkillViewState && pySkillViewState.labDrafts) ? pySkillViewState.labDrafts : {};

    const savedDeckInfo = (saved.deckPositions && saved.deckPositions[firstF]) || {};

    const savedCardPos = (typeof savedDeckInfo.sessionPos === 'number')

      ? savedDeckInfo.sessionPos

      : ((typeof saved.sessionPos === 'number') ? saved.sessionPos : (typeof saved.cardIdx === 'number' ? saved.cardIdx : 0));

    const savedDone = (typeof savedDeckInfo.sessionDone === 'boolean') ? savedDeckInfo.sessionDone : !!saved.sessionDone;

    pySkillViewState = {

      sid: sk.id,

      tab: (['theory','cards','code','exam'].includes(saved.tab)) ? saved.tab : 'theory',

      mobPracticeTab: saved.mobPracticeTab || 'spec',

      kId: firstK,

      stepIdx: typeof saved.stepIdx === 'number' ? saved.stepIdx : 0,

      chunkIdx: typeof saved.chunkIdx === 'number' ? saved.chunkIdx : 0,

      fullNoteMode: !!saved.fullNoteMode,

      sprintCelebration: null,

      fId: firstF,

      cardIdx: savedCardPos,

      sessionPos: savedCardPos,

      sessionFid: firstF,

      sessionQueue: null,

      sessionQueueOriginalLen: 0,

      sessionRepeats: (typeof savedDeckInfo.sessionRepeats === 'number') ? savedDeckInfo.sessionRepeats : (saved.sessionRepeats || 0),

      sessionLearned: (typeof savedDeckInfo.sessionLearned === 'number') ? savedDeckInfo.sessionLearned : (saved.sessionLearned || 0),

      sessionDone: savedDone,

      cardFlipped: false,

      taskId: firstT,

      codeDraft: tObj ? getIdeDraft(firstT, tObj.initialCode) : '',

      hintLevel: 0,

      runStatus: null,

      runOutput: '',

      labDrafts: oldDrafts

    };

  }

  return sk;

}

let backendPartFilter = 'all';

let trackTierFilter = 'all';

let lastTrackKeyForTierFilter = '';

function buildPriorityRoadmapWidgetHTML(opts){

  ensureExtendedState();

  const o = opts || {};

  const ordered = getOrderedEchelons();

  const echelons = ordered.map(e => getEchelonProgress(e.id));

  const firstTodoEch = echelons.find(ep => !ep.isInDevelopment && ep.pct < 100) || echelons.find(ep => !ep.isInDevelopment) || echelons[0];

  const openGaps = (state.diagnosticGaps || []).filter(sid => PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100);

  const nextSk = openGaps.length > 0

    ? PY_SKILLS_BY_ID[openGaps[0]]

    : (getFirstUnmasteredSkillInEchelon(firstTodoEch ? firstTodoEch.id : 'start', o.trackKey));

  const cardsHTML = echelons.map(ep => {

    const meta = getEchelonMeta(ep.id);

    const statusLine = ep.isInDevelopment

      ? `<span class="meta">🛠️ Скоро · ${ep.plannedUnitsCount} ${pluralizeRu(ep.plannedUnitsCount, 'урок', 'урока', 'уроков')} в разработке</span>`

      : `<span class="meta">${ep.curMp} / ${ep.maxMp} MP (${ep.unitsCount} ${pluralizeRu(ep.unitsCount, 'урок', 'урока', 'уроков')})</span>`;

    const actionHTML = ep.isInDevelopment

      ? `<span class="meta" style="font-size:.73rem;opacity:.8;">В разработке</span>`

      : `<button class="link-quiet" style="font-size:.75rem;font-weight:600;" data-open-echelon-next="${ep.id}">Изучать →</button>`;

    return `

      <div class="echelon-card">

        <div>

          <div class="echelon-card__header">

            <span class="echelon-badge ${ep.badgeClass}">${meta.label}</span>

            <span class="echelon-pct-chip">${ep.isInDevelopment ? 'Скоро' : ep.pct + '%'}</span>

          </div>

          <div class="meta" style="font-size:.76rem;line-height:1.38;margin-bottom:6px;">${meta.desc}</div>

        </div>

        <div>

          <div class="mp-progress-track" style="height:7px;margin:4px 0;"><div class="mp-progress-fill" style="width:${ep.isInDevelopment ? 0 : ep.pct}%;"></div></div>

          <div style="display:flex;justify-content:space-between;align-items:center;font-size:.75rem;margin-top:4px;">

            ${statusLine}

            ${actionHTML}

          </div>

        </div>

      </div>`;

  }).join('');

  const gapsBanner = `

    <div style="margin-top:12px;padding:10px 14px;border-radius:12px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.06)' : 'rgba(16,185,129,0.06)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.24)' : 'rgba(16,185,129,0.22)'};display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="badge" style="background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.18)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.34)' : 'rgba(16,185,129,0.35)'};color:var(--moss);padding:2px 8px;border-radius:6px;font-size:.72rem;font-weight:700;">🎯 Следующий рубеж</span>

        <span style="font-size:.84rem;color:var(--ink);">Следующий рубеж: ${firstTodoEch ? escapeHtmlStr(firstTodoEch.title) : 'Старт'}${openGaps.length > 0 ? ` · Точек внимания: <b>${openGaps.length}</b>` : ''}</span>

      </div>

      <a href="#/path" class="link-quiet" style="font-size:.8rem;font-weight:600;">К Пути обучения ➔</a>

    </div>`;

  return `

    <div class="priority-roadmap-card">

      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">

        <div>

          <div class="topic-badge" style="margin-bottom:4px;">🎯 4 волны готовности к рынку</div>

          <h3 style="margin:0;">От первого рабочего сервиса до уровня Middle и BigTech</h3>

        </div>

        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">

          ${nextSk ? `<button class="btn btn-clay" style="padding:6px 12px;font-size:.78rem;" data-priority-next-skill="${nextSk.id}">🚀 Следующий приоритетный шаг</button>` : ''}

        </div>

      </div>

      <div class="echelon-grid">${cardsHTML}</div>

      ${gapsBanner}

    </div>`;

}

window.buildPriorityRoadmapWidgetHTML = buildPriorityRoadmapWidgetHTML;

function viewPythonMastery(trackKey){

  ensureExtendedState();

  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;

  if(lastTrackKeyForTierFilter && lastTrackKeyForTierFilter !== tr.key){

    trackTierFilter = 'all';

  }

  lastTrackKeyForTierFilter = tr.key;

  const trackSkills = tr.skills;

  const trackData = tr.data;

  const curMp = totalTrackMP(tr.key);

  const maxMp = maxTrackMP(tr.key);

  const pct = Math.round(curMp / (maxMp || 1) * 100);

  const masteredSkills = trackSkills.filter(s => getSkillMP(s.id) >= 100).length;

  const proficientSkills = trackSkills.filter(s => { const m = getSkillMP(s.id); return m >= 80 && m < 100; }).length;

  const familiarSkills = trackSkills.filter(s => { const m = getSkillMP(s.id); return m > 0 && m < 80; }).length;

  const solvedMap = getIdeSolvedMap();

  const totalSolvedIde = countSolvedIdeTasks(solvedMap);

  const sortMode = state.unitSortMode || 'priority';

  const orderedEchelons = getOrderedEchelons();

  // Build visual Khan Academy Mastery Matrix grid for the active track

  const matrixSquares = trackSkills.map(s => {

    const mp = getSkillMP(s.id);

    const mpTier = (typeof getMpBadgeTier === 'function') ? getMpBadgeTier(mp) : mp;

    const effTier = getEffectiveSkillTier(s.id);

    return `<button class="m-sq m-sq--${mpTier}" data-py-open-skill="${s.id}" title="[Эшелон ${effTier}] ${s.id} ${s.title} — ${mpLabel(mp)}">${mp>=100?'👑':(mp||'')}</button>`;

  }).join('');

  let visibleUnits = (tr.key === 'backend' && backendPartFilter !== 'all')

    ? trackData.units.filter(u => backendPartFilter === 'prod' ? ['3.5','3.6','3.7','3.8'].includes(u.id) : u.id === backendPartFilter)

    : trackData.units.slice();

  let emptyTierFallbackNotice = '';

  const activeTierId = trackTierFilter === 'all' ? 'all' : resolveEchelonId(trackTierFilter);

  if(trackTierFilter !== 'all'){

    const emFilter = getEchelonMeta(activeTierId);

    const byTier = visibleUnits.filter(u => getUnitEchelonId(u.id) === activeTierId);

    if(byTier.length > 0){

      visibleUnits = byTier;

    } else {

      emptyTierFallbackNotice = `<div class="notice" style="margin-top:10px;padding:8px 12px;font-size:.82rem;">В этом модуле нет уроков из «${escapeHtmlStr(emFilter.title)}» — показаны все уроки модуля.</div>`;

    }

  }

  if(sortMode === 'priority'){

    visibleUnits = visibleUnits.slice().sort((a, b) => {

      const ta = getEffectiveUnitTier(a.id);

      const tb = getEffectiveUnitTier(b.id);

      if(ta !== tb) return ta - tb;

      const ra = (UNIT_RANK_IN_ECHELON[a.id] !== undefined) ? UNIT_RANK_IN_ECHELON[a.id] : 999;

      const rb = (UNIT_RANK_IN_ECHELON[b.id] !== undefined) ? UNIT_RANK_IN_ECHELON[b.id] : 999;

      return ra - rb;

    });

  }

  const priorityBarHTML = `

    <div class="panel" style="padding:14px 16px;margin-bottom:16px;">

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">

        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">

          <span class="meta" style="font-weight:600;">Порядок изучения:</span>

          <button class="btn ${sortMode==='priority'?'btn-primary':'btn-ghost'}" style="padding:6px 12px;font-size:.8rem;" data-unit-sort="priority">🎯 По приоритету собеседования (Эшелон 1 → 6)</button>

          <button class="btn ${sortMode==='number'?'btn-primary':'btn-ghost'}" style="padding:6px 12px;font-size:.8rem;" data-unit-sort="number">📚 По порядку номеров (${tr.courseUnitRange})</button>

        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">

          <span class="meta" style="font-weight:600;">Фильтр эшелона:</span>

          <button class="btn ${trackTierFilter==='all'?'btn-primary':'btn-ghost'}" style="padding:5px 10px;font-size:.78rem;" data-track-tier-filter="all">Все</button>

          ${orderedEchelons.map(ech => `

          <button class="btn ${activeTierId===ech.id?'btn-primary':'btn-ghost'}" style="padding:5px 10px;font-size:.78rem;" data-track-tier-filter="${ech.id}">${ech.icon} Эшелон ${ech.tier} · ${ech.shortTitle}</button>`).join('')}

        </div>

      </div>

      ${emptyTierFallbackNotice}

    </div>`;

  const backendPartsBarHTML = tr.key === 'backend' ? `

    <div class="panel" style="padding:14px 16px;margin-bottom:16px;">

      <div class="meta" style="margin-bottom:8px;font-weight:600;">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;">

        <button class="btn ${backendPartFilter==='all'?'btn-primary':'btn-ghost'}" style="padding:7px 12px;font-size:.82rem;" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button>

        <button class="btn ${backendPartFilter==='3.1'?'btn-primary':'btn-ghost'}" style="padding:7px 12px;font-size:.82rem;" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button>

        <button class="btn ${backendPartFilter==='3.2'?'btn-primary':'btn-ghost'}" style="padding:7px 12px;font-size:.82rem;" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button>

        <button class="btn ${backendPartFilter==='3.3'?'btn-primary':'btn-ghost'}" style="padding:7px 12px;font-size:.82rem;" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button>

        <button class="btn ${backendPartFilter==='3.4'?'btn-primary':'btn-ghost'}" style="padding:7px 12px;font-size:.82rem;" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button>

        <button class="btn ${backendPartFilter==='prod'?'btn-primary':'btn-ghost'}" style="padding:7px 12px;font-size:.82rem;" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button>

      </div>

    </div>` : '';

  const unitsHTML = visibleUnits.map(u => {

    const uMp = u.skills.reduce((a, s) => a + getSkillMP(s.id), 0);

    const uMax = u.skills.length * 100;

    const uPct = Math.round(uMp / (uMax || 1) * 100);

    const utPassed = state.passedUnitTests.includes(u.id);

    const effTier = getEffectiveUnitTier(u.id);

    const skillsRows = u.skills.map(s => {

      const mp = getSkillMP(s.id);
      const mpTier = (typeof getMpBadgeTier === 'function') ? getMpBadgeTier(mp) : mp;

      const isGap = (state.diagnosticGaps || []).includes(s.id) && mp < 100;

      return `

        <div class="skill-row">

          <div class="skill-row__left">

            <button class="m-sq m-sq--${mpTier}" data-py-open-skill="${s.id}" title="${mpLabel(mp)}">${mp>=100?'👑':mp}</button>

            <div style="min-width:0;flex:1;">

              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0;">

                <a href="#${tr.routePrefix}/skill/${s.id}" class="skill-row__title" style="font-weight:600;text-decoration:none;font-size:.96rem;">${s.id} · ${s.title}</a>

                ${isGap ? `<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>` : ''}

              </div>

            </div>

          </div>

          <div class="skill-row__badges">

            <a href="#${tr.routePrefix}/skill/${s.id}" class="btn btn-ghost skill-row__open-btn" style="padding:6px 12px;font-size:.8rem;">Открыть →</a>

          </div>

        </div>`;

    }).join('');

    return `

      <div class="unit-card" data-unit-card="${u.id}" data-unit-tier="${effTier}">

        <div class="unit-card__head">

          <div style="min-width:0;flex:1;">

            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">

              <span class="topic-badge" style="margin:0;">Урок ${u.id} · ${uMp}/${uMax} MP · ${uPct}%</span>

            </div>

            <h2>${escapeHtmlStr(cleanUnitTitle(u.id, u.title))}</h2>

          </div>

          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:none;">

            <a href="#${tr.routePrefix}/unittest/${u.id}" class="btn ${utPassed?'btn-primary':'btn-clay unit-test-btn'}" style="padding:7px 11px;font-size:.78rem;white-space:nowrap;">

              ${utPassed ? '👑 Зачёт сдан' : '⚡ Рубежный зачёт ' + u.id}

            </a>

          </div>

        </div>

        <div class="mp-progress-track" style="margin-bottom:10px;"><div class="mp-progress-fill" style="width:${uPct}%;"></div></div>

        ${skillsRows}

      </div>`;

  });

  const firstUnitHTML = unitsHTML.length > 0 ? unitsHTML[0] : '';

  const restUnitsHTML = unitsHTML.length > 1 ? `

    <details class="cocoon-details">

      <summary><span>📚 Остальные уроки (${unitsHTML.length - 1} из ${unitsHTML.length}) · раскрыть ▾</span></summary>

      ${unitsHTML.slice(1).join('')}

    </details>` : '';

  const nextTrackSk = getFirstUnmasteredSkillInEchelon(null, tr.key) || trackSkills[0];

  const nextTrackKId = (nextTrackSk && nextTrackSk.kIds && nextTrackSk.kIds.find(k => !state.readNotes.includes(k))) || (nextTrackSk && nextTrackSk.kIds && nextTrackSk.kIds[0]) || '';

  const nextTrackNote = (nextTrackKId && ALL_NOTES_COMBINED && ALL_NOTES_COMBINED[nextTrackKId]) || null;

  const nextTrackTitle = nextTrackNote ? (nextTrackNote.title || '').replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim() : '';

  return `

    <div class="container">

      <div class="cd-box" style="margin-bottom:10px;">

        <div class="cd-top">

          <span class="cd-title">${tr.shortTitle || tr.title}<span class="sr-only"> ${tr.title}</span></span>

          <span class="cd-count">${curMp} / ${maxMp} MP (${pct}%)</span>

        </div>

        <div class="cd-bar cd-bar-track"><div class="cd-fill cd-bar-fill" style="width:${Math.max(6, pct)}%;"></div></div>

      </div>

      <div class="cocoon-focus-card" style="margin-bottom:10px;">

        <div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${tr.courseUnitRange}<span class="sr-only"> ${tr.badge}</span></div>

        <div class="cocoon-focus-title">${nextTrackSk ? (nextTrackSk.id + ' · ' + nextTrackSk.title) : tr.title}</div>

        <div class="cocoon-focus-desc">${tr.key === 'hr'
          ? `Следующий шаг: ${nextTrackTitle ? `«${escapeHtmlStr(nextTrackTitle)}»` : 'теория темы'} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`
          : `Следующий шаг: ${nextTrackTitle ? `«${escapeHtmlStr(nextTrackTitle)}»` : 'теория темы'} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`
        }</div>

        <div style="display:flex;flex-direction:column;gap:8px;">

          <button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${tr.key}">⚡ Быстрый микро-шаг ➔</button>

          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">

            <a href="#${tr.routePrefix}/unittest/course" class="btn-glass-ruby" style="flex:1;padding:8px 12px;font-size:.8rem;">🏆 Вызов (${tr.courseUnitRange})</a>

            ${tr.key === 'hr'
              ? `<a href="#/path" class="btn btn-ghost" style="padding:8px 12px;font-size:.8rem;">🗺️ Путь обучения</a>`
              : `<a href="#${tr.routePrefix}/boss" class="btn ${(state.passedBosses||[]).includes(tr.key)?'btn-primary':'btn-ghost'}" style="padding:8px 12px;font-size:.8rem;">👑 ${(state.passedBosses||[]).includes(tr.key)?'Босс взят':'Босс модуля'}</a>`
            }

            <a href="#/docs" class="btn btn-ghost" style="padding:8px 12px;font-size:.8rem;">📚 Справочник Python</a>

          </div>

        </div>

      </div>

      <details class="cocoon-details cocoon-details--compact">

        <summary><span>🗺️ Матрица навыков (${trackSkills.length}) и эшелоны</span><span class="meta">${masteredSkills}/${trackSkills.length} 👑 ▾</span></summary>

        <div class="mastery-banner">

          <div style="flex:1;min-width:260px;">

            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div>

            <div style="display:flex;align-items:baseline;gap:12px;margin-top:2px;">

              <span style="font-family:var(--font-d);font-size:2.2rem;font-weight:700;color:var(--moss-deep);">${curMp}</span>

              <span class="meta">из ${maxMp} MP (${pct}%) · Решено задач IDE: <b>${totalSolvedIde}/401</b></span>

            </div>

            <div class="mp-progress-track"><div class="mp-progress-fill" style="width:${pct}%;"></div></div>

            <div class="matrix-legend">

              <span><i class="m-sq m-sq--100" style="width:14px;height:14px;font-size:.55rem;">👑</i> Мастерство 100 MP (${masteredSkills})</span>

              <span><i class="m-sq m-sq--80" style="width:14px;height:14px;"></i> Практика 80 MP (${proficientSkills})</span>

              <span><i class="m-sq m-sq--50" style="width:14px;height:14px;"></i> Знакомство 50 MP (${familiarSkills})</span>

              <span><i class="m-sq m-sq--0" style="width:14px;height:14px;"></i> Не начато 0 MP (${trackSkills.length - masteredSkills - proficientSkills - familiarSkills})</span>

            </div>

          </div>

          <div>

            <div class="meta" style="margin-bottom:6px;font-weight:600;">Карта ${trackSkills.length} навыков (нажми на клетку):</div>

            <div style="display:grid;grid-template-columns:repeat(${tr.cols || 7}, 26px);gap:5px;">

              ${matrixSquares}

            </div>

          </div>

        </div>

        ${priorityBarHTML}

        ${backendPartsBarHTML}

      </details>

      ${firstUnitHTML}

      ${restUnitsHTML}

    </div>`;

}

function viewWebMastery(){ return viewPythonMastery('web'); }

function viewBackendMastery(){ return viewPythonMastery('backend'); }

// Helper to format Big-O math formulas and inline code tokens in quiz questions, options, explanations, and flashcards

function formatRichInlineText(rawStr){

  let s = String(rawStr || '');

  if(!s) return '';

  // Clean awkward spaces around existing <code> tags

  s = s.replace(/<\/code>\s+([,.;:?!])/g, '</code>$1');

  s = s.replace(/\(\s+<code>/g, '(<code>').replace(/<\/code>\s+\)/g, '</code>)');

  // Decode quotes entities so they are never double-escaped into &amp;#x27; or &amp;quot;
  s = s.replace(/&#x27;|&#039;|&apos;/gi, "'").replace(/&quot;/gi, '"');

  // Поддержка fenced code blocks ДО экранирования и авто-обёртки ключевых слов,
  // чтобы SQL/Python слова внутри ```...``` никогда не оборачивались в буквальный <code>...</code>
  const fencedVault = [];
  s = s.replace(/```([a-z0-9_+-]+)?\s*([\s\S]*?)```/gi, function(_, lang, codeInner){
    const tok = '\uE000FENCEDCODE' + fencedVault.length + '\uE001';
    const trimmed = String(codeInner || '').replace(/^\n+|\n+$/g, '');
    const decoded = (typeof _decodeCodeEntities === 'function')
      ? _decodeCodeEntities(trimmed)
      : trimmed.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#0?39;/g, "'");
    const escaped = escapeHtmlStr(decoded);
    const highlighted = (typeof highlightSyntax === 'function')
      ? highlightSyntax(escaped, lang || '')
      : ((typeof highlightPythonTokens === 'function') ? highlightPythonTokens(escaped) : escaped);
    fencedVault.push(`<pre class="quiz-question-code fc-code-block notranslate" translate="no" style="margin:10px 0;text-align:left;"><code class="notranslate" translate="no">${highlighted}</code></pre>`);
    return tok;
  });

  // If string has no HTML tags yet, escape basic HTML entities first without breaking valid existing entities
  if(!/<(code|strong|b|em|i|span|pre|br|p|div|ul|ol|li|h[1-6]|table|tr|td|th)\b/i.test(s)){

    s = s.replace(/&(?!([a-zA-Z0-9]+|#[0-9]{1,6}|#x[0-9a-fA-F]{1,6});)/g, '&amp;')
         .replace(/</g, '&lt;')
         .replace(/>/g, '&gt;');

  }

  // Guaranteed markdown backticks conversion to <code> tags across all cards and notes

  s = s.replace(/`([^`\n]+)`/g, function(_, codeInner){

    const clean = String(codeInner || '')

      .replace(/&amp;/g, '&')

      .replace(/&lt;/g, '<')

      .replace(/&gt;/g, '>')

      .replace(/&quot;/g, '"')

      .replace(/&#x27;/g, "'")

      .replace(/&#39;/g, "'");

    const reescaped = escapeHtmlStr(clean);

    return `<code class="notranslate" translate="no">${reescaped}</code>`;

  });

  // Mask <pre>, <code> and existing <span class="math-formula"> blocks so Big-O replacements never double-wrap

  const richCodeVault = [];

  s = s.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>/gi, function(m){

    const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';

    if(/^<span\s+class="math-formula"/i.test(m)){
      m = m.replace(/<span\s+class="math-formula"[^>]*>([^<]*)<\/span>/gi, function(_, inner){
        return '<span class="math-formula">' + inner.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\cdot\b/g, '·').replace(/\\times\b/g, '×').replace(/\\(?:min|max|log)\b/g, function(fn){ return fn.slice(1); }).replace(/\\/g, '').trim() + '</span>';
      });
    }

    richCodeVault.push(m);

    return tok;

  });

  // Format Big-O notation and mathematical styling (Fitts & Zen formula invariants)

  function normalizeMathFormulaInner(inner){
    return String(inner || '')
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\(?:min|max|log)\b/g, function(fn){ return fn.slice(1); })
      .replace(/\\/g, '')
      .trim();
  }

  s = s.replace(/\$([^\$\n]+)\$/g, function(_, inner){
    const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';
    richCodeVault.push('<span class="math-formula">' + normalizeMathFormulaInner(inner) + '</span>');
    return tok;
  });

  function wrapBigOFormula(pattern, repl){
    s = s.replace(pattern, function(){
      const out = (typeof repl === 'function')
        ? repl.apply(null, arguments)
        : (typeof repl === 'string' ? repl.replace(/\$&/g, arguments[0]) : arguments[0]);
      const tok = '\uE000RICHCODE' + richCodeVault.length + '\uE001';
      richCodeVault.push('<span class="math-formula">' + normalizeMathFormulaInner(out) + '</span>');
      return tok;
    });
  }

  wrapBigOFormula(/\bO\((?:n\^2|n²)\)/g, 'O(n²)');
  wrapBigOFormula(/\bO\((?:N\^2|N²)\)/g, 'O(N²)');
  wrapBigOFormula(/\bO\((?:V\^2|V²)\)/g, 'O(V²)');
  wrapBigOFormula(/\bO\(1\)/g, 'O(1)');
  wrapBigOFormula(/\bO\(n\)/g, 'O(n)');
  wrapBigOFormula(/\bO\(log\s*n\)/g, 'O(log n)');
  wrapBigOFormula(/\bO\(n\s*\*?\s*log\s*n\)/g, 'O(n log n)');
  wrapBigOFormula(/\bO\((?:k|m|2\^n|n!)\)/g, '$&');
  wrapBigOFormula(/\bO\(V\s*\+\s*E\)/g, 'O(V + E)');
  wrapBigOFormula(/\bO\(min\([^)]+\)\)/gi, 'O(min(n, m))');
  wrapBigOFormula(/\bO\(max\([^)]+\)\)/gi, 'O(max(n, m))');
  wrapBigOFormula(/\bO\(len\([^)]+\)\)/gi, '$&');
  wrapBigOFormula(/\bO\(n\s*\+\s*m\)/gi, 'O(n + m)');
  wrapBigOFormula(/\bO\((?:N|K|M|V|E|h|u|RC|2\^N|N!|128)\)/g, '$&');
  wrapBigOFormula(/\bO\(log\s*(?:N|K|M|V|k)\)/g, '$&');
  wrapBigOFormula(/\bO\((?:N|n|K|k|M|m)\s*\*?\s*log\s*(?:N|n|K|k|M|m|\([A-Za-z_][A-Za-z0-9_]*\))\)/g, '$&');
  wrapBigOFormula(/\bO\((?:N|n|M|m|K|k|V|E)\s*(?:\+|\*|×)\s*(?:N|n|M|m|K|k|V|E|u\s+log\s+k)\)/g, '$&');
  wrapBigOFormula(/\bO\((?:E\s+log\s+V|N\s*\*\s*L\s+log\s+L|N\s*\*\s*Target|Q\s*\*\s*N|N\s*\+\s*Q|length|limit|chunk_size|file_size)\)/g, '$&');
  wrapBigOFormula(/\bO\((?:N|n)\s+log\([^)]+\)\)/g, '$&');
  wrapBigOFormula(/\bO\([a-z_]+\s*\*\s*len\([^)]+\)\)/g, '$&');

  if(richCodeVault.length > 0){

    s = s.replace(/\uE000RICHCODE(\d+)\uE001/g, function(_, idx){ return richCodeVault[Number(idx)] || ''; });

  }

  s = autoWrapInlineCodeSegments(s);

  // Помечаем короткие инлайн-коды (<= 28 симв., вне <pre> и не .fc-code-primary) классом fc-code-atom,
  // чтобы короткие чипы (case _, GROUP BY, Global Interpreter Lock, Access-Control-Allow-Origin) не разрывались пополам
  const preMaskForAtom = [];
  s = s.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, function(m){
    const tok = '\uE000ATOMPRE' + preMaskForAtom.length + '\uE001';
    preMaskForAtom.push(m);
    return tok;
  });
  s = s.replace(/<code(\b[^>]*)>([\s\S]*?)<\/code>/gi, function(full, attrs, inner){
    if(/fc-code-primary|fc-code-atom/i.test(attrs)) return full;
    if(inner.includes('\n')) return full;
    const plain = inner
      .replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#0?39;/g, "'");
    if(plain.length > 0 && plain.length <= 28){
      if(/\bclass="/i.test(attrs)){
        return '<code' + attrs.replace(/\bclass="([^"]*)"/i, 'class="$1 fc-code-atom"') + '>' + inner + '</code>';
      }
      return '<code class="fc-code-atom"' + attrs + '>' + inner + '</code>';
    }
    return full;
  });
  if(preMaskForAtom.length > 0){
    s = s.replace(/\uE000ATOMPRE(\d+)\uE001/g, function(_, idx){ return preMaskForAtom[Number(idx)] || ''; });
  }

  if(fencedVault.length > 0){
    s = s.replace(/\uE000FENCEDCODE(\d+)\uE001/g, function(_, idx){ return fencedVault[Number(idx)] || ''; });
  }

  return s;

}

function autoWrapInlineCodeSegments(html){
  if(!html) return '';
  const parts = String(html).split(/(<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>|\uE000FENCEDCODE\d+\uE001|(?<=(?:Error|Exception|Warning)(?:<\/code>)?)\s*:\s*[^а-яА-ЯёЁ—–\n]*[A-Za-z][^а-яА-ЯёЁ—–\n]*\s+[A-Za-z][^а-яА-ЯёЁ—–\n]*\s+[A-Za-z][^а-яА-ЯёЁ—–\n.,;!?]*|"(?:[A-Za-z][A-Za-z0-9'_-]*\s+){2,}[A-Za-z][A-Za-z0-9'_-]*"|«[^»\nа-яА-ЯёЁ]*[A-Za-z][^»\nа-яА-ЯёЁ]*\s+[A-Za-z][^»\nа-яА-ЯёЁ]*\s+[A-Za-z][^»\nа-яА-ЯёЁ]*»|https?:\/\/[^\s<>"'»)]+|application\/(?!json\b)[A-Za-z0-9_.+-]+)/gi);
  const operand = "(?:[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Za-z_][A-Za-z0-9_]*)*(?:\\([^)\\n]{0,40}\\)|(?:\\[[^\\]\\n]{0,24}\\])+)?|\\d+(?:\\.\\d+)?|'[^'\\n]{0,24}'|\"[^\"\\n]{0,24}\")";
  const binOp = "(?:===|!==|==|!=|:=|\\+=|-=|\\*=|\\/=|\\/\\/=|\\*\\*=|&lt;=|&gt;=|&lt;&lt;|&gt;&gt;|->|=>)";
  const exprRe = operand + "(?:\\s*" + binOp + "\\s*" + operand + ")+";
  const standaloneOpRe = "(?<=^|[\\s(«\"'])(?:===|!==|==|!=|:=|\\+=|-=|\\*=|\\/=|\\/\\/=|\\*\\*=|\\/\\/|&lt;=|&gt;=|&lt;&lt;|&gt;&gt;|-&gt;|=&gt;)(?=[\\s.,;:!?)\"'»]|$)";
  const ruWordOpRe = "(?<=^|[\\s(«\"'])(?:is\\s+not|not\\s+in|is|in)(?=\\s+[а-яА-ЯёЁ]|[.,;:!?)\"'»]|$)";
  const isNoneRe = "(?:\\b[A-Za-z_][A-Za-z0-9_.]*\\s+)?\\bis(?:\\s+not)?\\s+(?:None|True|False)\\b";
  const shortInRe = "(?<![A-Za-z0-9_\"'«])\\b[a-z_][a-z0-9_]{0,2}\\s+(?:is(?:\\s+not)?|(?:not\\s+)?in)\\s+(?!a\\b|an\\b|the\\b|pending\\b|valid\\b|invalid\\b|defined\\b|looked\\b)[A-Za-z_][A-Za-z0-9_]*(?:\\((?:[^()\\n]|\\([^()\\n]*\\)){0,24}\\)|\\[[^\\]\\n]{0,16}\\]|\\b)";
  const importRe = "\\bfrom\\s+\\.*[A-Za-z_][A-Za-z0-9_.]*\\s+import\\s+[A-Za-z_*][A-Za-z0-9_]*\\b";
  const raiseRe = "\\braise\\s+[A-Z][A-Za-z0-9]*(?:Error|Exception|Warning)(?:\\([^)\\n]{0,36}\\))?";
  const kwargRe = "(?<![A-Za-z0-9_.\"'«\\/])\\b[A-Za-z_][A-Za-z0-9_.-]*=(?:True|False|None|\\d+(?:\\.\\d+)?|'[^'\\n]{0,24}'|\"[^\"\\n]{0,24}\"|\\[\\]|\\{\\}|[A-Za-z_][A-Za-z0-9_.]*(?:\\([^()\\n]{0,24}\\))?)(?![A-Za-z0-9_=])";
  const decoratorRe = "(?<![A-Za-z0-9_@.])@[A-Za-z_][A-Za-z0-9_.]*(?:\\([^)\\n]{0,36}\\))?";
  const cliRe = "\\b(?:git\\s+(?:commit|push|pull|clone|init|rebase|merge|cherry-pick|reset|revert|stash|bisect|checkout|switch|branch|log|diff|status|fetch)|docker(?:\\s+compose)?\\s+[a-z-]+|alembic\\s+(?:upgrade|downgrade|revision|history|current|heads)|pytest(?:\\s+--?[a-z0-9-]+)+)(?:\\s+--?[a-z0-9-]+)*\\b";
  const callRe = "(?:\\{\\}(?:\\.[a-z_][a-z0-9_]*)+|\\b[A-Za-z_][A-Za-z0-9_]*\\([^()\\n]{0,24}\\)(?:\\.[a-z_][a-z0-9_]*)+|\\.[a-z_][a-z0-9_]*|\\b(?:COUNT|SUM|AVG|MIN|MAX|COALESCE|NOW|EXPLAIN)\\b|\\b(?![A-Z]{1,6}\\()[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Za-z_][A-Za-z0-9_]*)*)\\((?:[^()\\n]|\\([^()\\n]*\\)){0,48}\\)";
  const subRe = "\\b[A-Za-z_][A-Za-z0-9_]*(?:\\[[^\\]\\n]{1,32}\\])+";
  const dunderRe = "\\b__[a-z][a-z0-9_]*__(?:\\.py)?\\b";
  const wildcardHostRe = "(?<![A-Za-z0-9_])\\*\\.[a-z0-9_-]+(?:\\.[a-z0-9_-]+)+\\b";
  const dottedRe = "(?<![A-Za-z0-9_@.\\)\\]\\}*])(?:\\.[a-z_][a-z0-9_]*(?:\\.[a-z0-9_]+)*|[a-z_][a-z0-9_]*(?:\\.[a-z_][a-z0-9_]*)*\\.[A-Z][A-Za-z0-9_]*|[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Z0-9_]+)*(?:\\.[a-z_][a-z0-9_]*)+)\\b";
  const snakeRe = "\\b[a-z][a-z0-9]*(?:_{1,2}[a-z0-9]+)+\\b";
  const pyTokRe = "(?<![A-Za-z0-9_\\/])(?:True|False|None|NotImplemented|Ellipsis|NaN|StopIteration|GeneratorExit|SystemExit|KeyboardInterrupt|async\\s+def|yield\\s+from|yield|await|lambda|elif|nonlocal|except|finally|isinstance|issubclass|staticmethod|classmethod|dataclass|\\*\\*kwargs|\\*args|kwargs|args|[A-Z][A-Za-z0-9]*(?:Error|Exception|Warning))(?![A-Za-z0-9_\\/])";
  const sqlRe = "(?<![A-Za-z0-9_\\/])(?:SELECT|INSERT\\s+INTO|UPDATE|DELETE\\s+FROM(?:\\s+[a-z_][a-z0-9_]*;?)?|TRUNCATE\\s+TABLE|DROP\\s+TABLE|CREATE\\s+TABLE|ALTER\\s+TABLE|WITH\\s+RECURSIVE|PRIMARY\\s+KEY|FOREIGN\\s+KEY|GROUP\\s+BY|ORDER\\s+BY|HAVING|WHERE|LEFT\\s+JOIN|RIGHT\\s+JOIN|INNER\\s+JOIN|FULL\\s+JOIN|CROSS\\s+JOIN|JOIN|UNION\\s+ALL|UNION|COMMIT|ROLLBACK|SAVEPOINT|EXPLAIN\\s+ANALYZE|CREATE\\s+INDEX|FOR\\s+UPDATE|SKIP\\s+LOCKED|ON\\s+CONFLICT|RETURNING|IS\\s+NOT\\s+NULL|IS\\s+NULL|NOT\\s+NULL|NULL)(?![A-Za-z0-9_\\/])";
  const headerRe = "(?:Content-Type|Authorization|Cache-Control|Set-Cookie|application\\/json|text\\/html|multipart\\/form-data)";
  const combined = new RegExp(
    [exprRe, isNoneRe, shortInRe, importRe, raiseRe, kwargRe, standaloneOpRe, ruWordOpRe, decoratorRe, cliRe, callRe, subRe, dunderRe, wildcardHostRe, dottedRe, snakeRe, pyTokRe, sqlRe, headerRe].join('|'),
    'g'
  );

  for(let i = 0; i < parts.length; i += 2){
    if(!parts[i]) continue;
    parts[i] = parts[i].replace(combined, function(match){
      const highlighted = (typeof highlightPythonTokens === 'function') ? highlightPythonTokens(match) : match;
      return `<code class="notranslate" translate="no">${highlighted}</code>`;
    });
  }
  return parts.join('');
}

window.formatRichInlineText = formatRichInlineText;

function formatQuizQuestionPromptHTML(rawText){

  const s = String(rawText || '').trim();

  const nlIdx = s.indexOf('\n');

  if(nlIdx !== -1){

    const lead = s.slice(0, nlIdx).trim();

    const codePart = s.slice(nlIdx + 1).trim();

    const highlighted = (typeof highlightPythonTokens === 'function') ? highlightPythonTokens(escapeHtmlStr(codePart)) : escapeHtmlStr(codePart);

    return `<div>${formatRichInlineText(lead)}</div><pre class="quiz-question-code"><code>${highlighted}</code></pre>`;

  }

  const colonCodeMatch = s.match(/^(Что выведет(?: код)?[:?])\s*(.+)$/i);

  if(colonCodeMatch){

    const codePart = colonCodeMatch[2].replace(/;\s*/g, '\n').replace(/\?$/, '').trim();

    const highlighted = (typeof highlightPythonTokens === 'function') ? highlightPythonTokens(escapeHtmlStr(codePart)) : escapeHtmlStr(codePart);

    return `<div>${escapeHtmlStr(colonCodeMatch[1])}</div><pre class="quiz-question-code"><code>${highlighted}</code></pre>`;

  }

  return formatRichInlineText(s);

}

window.formatQuizQuestionPromptHTML = formatQuizQuestionPromptHTML;

// Системный движок форматирования вопросов карточек (Bug 82)

function formatCardQuestionHTML(rawText){

  const s = String(rawText || '').trim().replace(/^<p>\s*/i, '').replace(/\s*<\/p>$/i, '').replace(/&#x27;|&#039;|&apos;/gi, "'").replace(/&quot;/gi, '"');

  if(!s) return '';

  const safeHighlight = function(codeLinesStr){

    const clean = String(codeLinesStr || '')

      .replace(/&amp;/g, '&')

      .replace(/&lt;/g, '<')

      .replace(/&gt;/g, '>')

      .replace(/&quot;/g, '"')

      .replace(/&#x27;/g, "'")

      .replace(/&#39;/g, "'");

    const reescaped = escapeHtmlStr(clean);

    return (typeof highlightPythonTokens === 'function') ? highlightPythonTokens(reescaped) : reescaped;

  };

  // 0. Если в вопросе есть fenced code block ```
  const fencedMatch = s.match(/^([\s\S]*?)\n*```([a-z0-9_+-]+)?\s*([\s\S]*?)```([\s\S]*)$/i);
  if(fencedMatch){
    const leadText = fencedMatch[1].trim();
    const lang = fencedMatch[2] || '';
    const codePart = fencedMatch[3].trim();
    const trailText = fencedMatch[4].trim();
    const escaped = escapeHtmlStr(typeof _decodeCodeEntities === 'function' ? _decodeCodeEntities(codePart) : codePart);

    const highlighted = (typeof highlightSyntax === 'function')
      ? highlightSyntax(escaped, lang)
      : ((typeof highlightPythonTokens === 'function') ? highlightPythonTokens(escaped) : escaped);

    const leadHTML = leadText ? `<div class="fc-q-statement" style="font-size:1.05rem;font-weight:600;margin-bottom:10px;line-height:1.45;">${formatRichInlineText(leadText)}</div>` : '';

    const trailHTML = trailText ? `<div class="fc-q-statement" style="font-size:1.05rem;font-weight:600;margin-top:10px;line-height:1.45;">${formatRichInlineText(trailText)}</div>` : '';

    return `${leadHTML}<pre class="quiz-question-code fc-code-block notranslate" translate="no" style="text-align:left;"><code class="notranslate" translate="no">${highlighted}</code></pre>${trailHTML}`;

  }

  // 1. Паттерн "При <code>...</code>: <вопрос>?" или "При `...`: <вопрос>?" 

  const priMatch = s.match(/^При\s+(?:<code>\s*([\s\S]*?)\s*<\/code>|`([^`]+)`)\s*:\s*([\s\S]+)$/i);

  if(priMatch){

    const rawCode = (priMatch[1] || priMatch[2] || '').trim();

    const decodedCode = (typeof _decodeCodeEntities === 'function') ? _decodeCodeEntities(rawCode) : rawCode;

    const rawQText = priMatch[3].trim();

    const questionText = rawQText ? (rawQText.charAt(0).toUpperCase() + rawQText.slice(1)) : '';

    const codeLines = decodedCode.split(/\s*;\s*/).map(l => l.trim()).filter(Boolean).join('\n');

    const highlighted = safeHighlight(codeLines);

    return `<div style="font-size:1.05rem;font-weight:600;margin-bottom:10px;line-height:1.45;">${formatRichInlineText(questionText)}</div><pre class="quiz-question-code fc-code-block" style="margin:8px 0 12px;text-align:left;line-height:1.5;"><code>${highlighted}</code></pre>`;

  }

  // 2. Паттерн "<вопрос>: <code>...; ...</code>" или "<вопрос>: `...; ...`"

  const colonCodeMatch = s.match(/^([^:\n]+?):\s*(?:<code>\s*([\s\S]*?;\s*[\s\S]*?)\s*<\/code>|`([^`]+;[^`]+)`)\s*(\??)$/i);

  if(colonCodeMatch){

    const rawCode = (colonCodeMatch[2] || colonCodeMatch[3] || '').trim();

    const rawCodeNoEnt = rawCode.replace(/&[a-zA-Z0-9#]+;/g, '');

    if(rawCodeNoEnt.includes(';')){

      const promptText = (colonCodeMatch[1].trim() + (colonCodeMatch[4] || '')).trim();

      const decodedCode = (typeof _decodeCodeEntities === 'function') ? _decodeCodeEntities(rawCode) : rawCode;

      const codeLines = decodedCode.split(/\s*;\s*/).map(l => l.trim()).filter(Boolean).join('\n');

      const highlighted = safeHighlight(codeLines);

      return `<div style="font-size:1.05rem;font-weight:600;margin-bottom:10px;line-height:1.45;">${formatRichInlineText(promptText)}</div><pre class="quiz-question-code fc-code-block" style="margin:8px 0 12px;text-align:left;line-height:1.5;"><code>${highlighted}</code></pre>`;

    }

  }

  // 3. Если в вопросе уже есть перенос строки и код

  const nlIdx = s.indexOf('\n');

  if(nlIdx !== -1 && !s.includes('```')){

    const lead = s.slice(0, nlIdx).trim();

    const codePart = s.slice(nlIdx + 1).trim();

    if(/[=\(\)\[\]]/.test(codePart)){

      const decodedCode = (typeof _decodeCodeEntities === 'function') ? _decodeCodeEntities(codePart) : codePart;

      const codeLines = decodedCode.split(/\s*;\s*/).map(l => l.trim()).filter(Boolean).join('\n');

      const highlighted = safeHighlight(codeLines);

      return `<div style="font-size:1.05rem;font-weight:600;margin-bottom:10px;line-height:1.45;">${formatRichInlineText(lead)}</div><pre class="quiz-question-code fc-code-block" style="margin:8px 0 12px;text-align:left;line-height:1.5;"><code>${highlighted}</code></pre>`;

    }

  }

  return formatRichInlineText(s);

}

window.formatCardQuestionHTML = formatCardQuestionHTML;

// Тематические карточки и интервальное повторение (Clean 3-Stage Atomic Pipeline)

const NOTE_STEP_CHECKS = {};

window.NOTE_STEP_CHECKS = NOTE_STEP_CHECKS;

// Lightweight client-side Python syntax highlighter (keywords, strings, comments, numbers, built-in calls)
function _escCodeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function _decodeCodeEntities(s) {
  return String(s || '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function highlightPythonTokens(codeHtml) {
  const s = String(codeHtml || '');
  if (!s || /<span\s+class=["']tok-/i.test(s)) return s;
  const raw = _decodeCodeEntities(s.replace(/<br\s*\/?>/gi, '\n'));

  const PY_KW = new Set([
    'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await',
    'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except',
    'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is',
    'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try',
    'while', 'with', 'yield'
  ]);
  const PY_BUILTIN = new Set([
    'abs', 'all', 'any', 'ascii', 'bin', 'bool', 'breakpoint', 'bytearray',
    'bytes', 'callable', 'chr', 'classmethod', 'compile', 'complex', 'delattr',
    'dict', 'dir', 'divmod', 'enumerate', 'eval', 'exec', 'filter', 'float',
    'format', 'frozenset', 'getattr', 'globals', 'hasattr', 'hash', 'help',
    'hex', 'id', 'input', 'int', 'isinstance', 'issubclass', 'iter', 'len',
    'list', 'locals', 'map', 'max', 'memoryview', 'min', 'next', 'object',
    'oct', 'open', 'ord', 'pow', 'print', 'property', 'range', 'repr',
    'reversed', 'round', 'set', 'setattr', 'slice', 'sorted', 'staticmethod',
    'str', 'sum', 'super', 'tuple', 'type', 'vars', 'zip', 'Exception',
    'BaseException', 'ValueError', 'TypeError', 'KeyError', 'IndexError',
    'AttributeError', 'RuntimeError', 'StopIteration', 'ZeroDivisionError',
    'FileNotFoundError', 'OSError', 'NotImplementedError', 'AssertionError',
    'ImportError', 'MemoryError', 'RecursionError', 'LookupError'
  ]);

  const strRe = /(?:[furbFURB]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\[\s\S]|[^"\\\n])*(?:"|$)|'(?:\\[\s\S]|[^'\\\n])*(?:'|$))/y;
  const idRe = /[A-Za-z_][A-Za-z0-9_]*/y;
  const decRe = /@[A-Za-z_][A-Za-z0-9_.]*/y;
  const numRe = /(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?[jJ]?)/y;
  const opRe = /(?:==|!=|<=|>=|:=|->|\*\*|\/\/|<<|>>|[+\-*/%=<>!&|^~])/y;
  const callAheadRe = /^[ \t]*\(/;

  const out = [];
  let i = 0;
  let atLineStart = true;
  let expectName = '';

  while (i < raw.length) {
    const ch = raw[i];

    if (ch === '#') {
      const nl = raw.indexOf('\n', i);
      const end = nl === -1 ? raw.length : nl;
      out.push('<span class="tok-com">', _escCodeHtml(raw.slice(i, end)), '</span>');
      i = end;
      atLineStart = false;
      expectName = '';
      continue;
    }

    if (atLineStart && ch === '@') {
      decRe.lastIndex = i;
      const m = decRe.exec(raw);
      if (m) {
        out.push('<span class="tok-dec">', _escCodeHtml(m[0]), '</span>');
        i += m[0].length;
        atLineStart = false;
        expectName = '';
        continue;
      }
    }

    strRe.lastIndex = i;
    const ms = strRe.exec(raw);
    if (ms) {
      out.push('<span class="tok-str">', _escCodeHtml(ms[0]), '</span>');
      i += ms[0].length;
      atLineStart = false;
      expectName = '';
      continue;
    }

    idRe.lastIndex = i;
    const mi = idRe.exec(raw);
    if (mi) {
      const word = mi[0];
      const nextSlice = raw.slice(i + word.length, i + word.length + 12);
      i += word.length;
      atLineStart = false;

      if (expectName === 'fn') {
        out.push('<span class="tok-fn">', _escCodeHtml(word), '</span>');
        expectName = '';
      } else if (expectName === 'cls') {
        out.push('<span class="tok-cls">', _escCodeHtml(word), '</span>');
        expectName = '';
      } else if (PY_KW.has(word)) {
        out.push('<span class="tok-kw">', _escCodeHtml(word), '</span>');
        if (word === 'def') expectName = 'fn';
        else if (word === 'class') expectName = 'cls';
      } else if (word === 'self' || word === 'cls') {
        out.push('<span class="tok-self">', _escCodeHtml(word), '</span>');
      } else if (PY_BUILTIN.has(word)) {
        const clsName = (word[0] >= 'A' && word[0] <= 'Z') ? 'tok-cls' : 'tok-builtin';
        out.push('<span class="', clsName, '">', _escCodeHtml(word), '</span>');
      } else if (/^[A-Z][A-Za-z0-9_]*[a-z][A-Za-z0-9_]*$/.test(word)) {
        out.push('<span class="tok-cls">', _escCodeHtml(word), '</span>');
      } else if (callAheadRe.test(nextSlice)) {
        out.push('<span class="tok-fn">', _escCodeHtml(word), '</span>');
      } else {
        out.push(_escCodeHtml(word));
      }
      continue;
    }

    numRe.lastIndex = i;
    const mn = numRe.exec(raw);
    if (mn) {
      out.push('<span class="tok-num">', _escCodeHtml(mn[0]), '</span>');
      i += mn[0].length;
      atLineStart = false;
      expectName = '';
      continue;
    }

    opRe.lastIndex = i;
    const mo = opRe.exec(raw);
    if (mo) {
      out.push('<span class="tok-op">', _escCodeHtml(mo[0]), '</span>');
      i += mo[0].length;
      atLineStart = false;
      expectName = '';
      continue;
    }

    out.push(_escCodeHtml(ch));
    if (ch === '\n') {
      atLineStart = true;
      expectName = '';
    } else if (ch !== ' ' && ch !== '\t' && ch !== '\r') {
      atLineStart = false;
      expectName = '';
    }
    i++;
  }

  return out.join('');
}

function detectCodeLang(codeHtml, explicitLang) {
  const exp = String(explicitLang || '').trim().toLowerCase();
  const clean = _decodeCodeEntities(String(codeHtml || '').replace(/<[^>]+>/g, '')).trim();

  if (exp === 'diagram' || exp === 'ascii' || exp === 'mermaid' || /[┌┐└┘├┤│─┬┴┼►◄▲▼╔╗╚╝║═]/.test(clean)) {
    return { langLabel: (exp && exp !== 'python' && exp !== 'code') ? exp : 'text', dotClass: '', normLang: 'text' };
  }

  const fixedMap = {
    'sql': { langLabel: 'sql', dotClass: 'code-lang-tag--sql', normLang: 'sql' },
    'bash': { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    'sh': { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    'shell': { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    'zsh': { langLabel: 'bash', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    'dockerfile': { langLabel: 'dockerfile', dotClass: 'code-lang-tag--bash', normLang: 'bash' },
    'http': { langLabel: 'http', dotClass: 'code-lang-tag--http', normLang: 'http' },
    'json': { langLabel: 'json', dotClass: 'code-lang-tag--json', normLang: 'json' },
    'yaml': { langLabel: 'yaml', dotClass: 'code-lang-tag--http', normLang: 'yaml' },
    'yml': { langLabel: 'yaml', dotClass: 'code-lang-tag--http', normLang: 'yaml' },
    'nginx': { langLabel: 'nginx', dotClass: 'code-lang-tag--http', normLang: 'nginx' },
    'ini': { langLabel: 'ini', dotClass: '', normLang: 'yaml' },
    'toml': { langLabel: 'toml', dotClass: '', normLang: 'yaml' },
    'text': { langLabel: 'text', dotClass: '', normLang: 'text' },
    'txt': { langLabel: 'text', dotClass: '', normLang: 'text' },
    'plain': { langLabel: 'text', dotClass: '', normLang: 'text' }
  };
  if (fixedMap[exp]) return fixedMap[exp];

  const hasStrongPy = /^\s*(?:def|class|async\s+def|import|from|try|except|with|for|while|if|elif|else|print|return|yield|raise|@)\b/m.test(clean) || /:=/.test(clean);
  if (!hasStrongPy) {
    if (/^\s*(?:--|\/\*|\b(?:SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+(?:TABLE|INDEX|VIEW)|ALTER\s+TABLE|DROP\s+(?:TABLE|INDEX)|EXPLAIN\s+(?:ANALYZE|SELECT))\b)/im.test(clean)) {
      return fixedMap.sql;
    }
    if (/^\s*(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+\/[^\s]*\s+HTTP\/|^HTTP\/[\d.]+\s+\d{3}/im.test(clean)) {
      return fixedMap.http;
    }
    if (/^\s*[\{\[][\s\S]*[\}\]]\s*$/.test(clean) && /"[\w-]+"\s*:/.test(clean)) {
      return fixedMap.json;
    }
    if (/^\s*(?:\$\s+)?(?:docker|docker-compose|git|curl|pytest|uvicorn|gunicorn|alembic|pip|pip3|cat|export|npm|npx|celery|psql|redis-cli|systemctl|chmod|mkdir)\b/m.test(clean)) {
      return fixedMap.bash;
    }
  }

  if (exp === 'code') return { langLabel: 'python', dotClass: '', normLang: 'python' };
  return { langLabel: 'python', dotClass: '', normLang: 'python' };
}

function highlightSyntax(codeHtml, explicitLang) {
  const s = String(codeHtml || '');
  if (!s || /<span\s+class=["']tok-/i.test(s)) return s;
  const info = detectCodeLang(s, explicitLang);
  if (info.normLang === 'python') return highlightPythonTokens(s);
  const raw = _decodeCodeEntities(s.replace(/<br\s*\/?>/gi, '\n'));
  if (info.normLang === 'text') return _escCodeHtml(raw);

  if (info.normLang === 'sql') {
    const SQL_KW = new Set([
      'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET',
      'DELETE', 'CREATE', 'ALTER', 'DROP', 'TABLE', 'INDEX', 'VIEW', 'JOIN',
      'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'ON', 'AS', 'AND',
      'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE', 'ILIKE', 'BETWEEN', 'GROUP',
      'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'DISTINCT',
      'UNION', 'ALL', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
      'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'UNIQUE', 'CHECK', 'DEFAULT',
      'CONSTRAINT', 'BEGIN', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'EXPLAIN',
      'ANALYZE', 'RETURNING', 'WITH', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
      'COALESCE', 'SERIAL', 'INTEGER', 'INT', 'BIGINT', 'VARCHAR', 'TEXT',
      'BOOLEAN', 'TIMESTAMP', 'JSONB', 'IF', 'USING', 'CONCURRENTLY'
    ]);
    const tokRe = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|''|[^'\n])*')|(\b[A-Za-z_][A-Za-z0-9_]*\b)|(\b\d+(?:\.\d+)?\b)/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = tokRe.exec(raw)) !== null) {
      if (m.index > last) out += _escCodeHtml(raw.slice(last, m.index));
      if (m[1]) out += '<span class="tok-com">' + _escCodeHtml(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-str">' + _escCodeHtml(m[2]) + '</span>';
      else if (m[3]) {
        out += SQL_KW.has(m[3].toUpperCase())
          ? ('<span class="tok-sql-kw">' + _escCodeHtml(m[3]) + '</span>')
          : _escCodeHtml(m[3]);
      } else if (m[4]) out += '<span class="tok-num">' + _escCodeHtml(m[4]) + '</span>';
      last = tokRe.lastIndex;
    }
    return out + _escCodeHtml(raw.slice(last));
  }

  if (info.normLang === 'json') {
    const tokRe = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = tokRe.exec(raw)) !== null) {
      if (m.index > last) out += _escCodeHtml(raw.slice(last, m.index));
      if (m[1]) {
        const cls = m[2] ? 'tok-fn' : 'tok-str';
        out += '<span class="' + cls + '">' + _escCodeHtml(m[1]) + '</span>' + _escCodeHtml(m[2] || '');
      } else if (m[3]) out += '<span class="tok-kw">' + _escCodeHtml(m[3]) + '</span>';
      else if (m[4]) out += '<span class="tok-num">' + _escCodeHtml(m[4]) + '</span>';
      last = tokRe.lastIndex;
    }
    return out + _escCodeHtml(raw.slice(last));
  }

  if (info.normLang === 'bash') {
    const BASH_CMDS = new Set([
      'docker', 'docker-compose', 'git', 'curl', 'pytest', 'uvicorn', 'gunicorn',
      'alembic', 'pip', 'pip3', 'python', 'python3', 'export', 'echo', 'cat',
      'ls', 'cd', 'mkdir', 'rm', 'sudo', 'systemctl', 'nginx', 'celery',
      'psql', 'redis-cli', 'npm', 'npx', 'chmod', 'grep', 'ssh', 'scp',
      'FROM', 'RUN', 'COPY', 'ADD', 'WORKDIR', 'CMD', 'ENTRYPOINT', 'ENV', 'EXPOSE'
    ]);
    const tokRe = /(#[^\n]*)|("(?:\\[\s\S]|[^"\\])*"|'[^']*')|(\$\{?[A-Za-z_][A-Za-z0-9_]*\}?)|((?:^|(?<=\s))--?[A-Za-z0-9][A-Za-z0-9_-]*)|(\b[A-Za-z0-9_-]+\b)/gm;
    let out = '';
    let last = 0;
    let m;
    while ((m = tokRe.exec(raw)) !== null) {
      if (m.index > last) out += _escCodeHtml(raw.slice(last, m.index));
      if (m[1]) out += '<span class="tok-com">' + _escCodeHtml(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-str">' + _escCodeHtml(m[2]) + '</span>';
      else if (m[3]) out += '<span class="tok-builtin">' + _escCodeHtml(m[3]) + '</span>';
      else if (m[4]) out += '<span class="tok-flag">' + _escCodeHtml(m[4]) + '</span>';
      else if (m[5]) {
        out += BASH_CMDS.has(m[5])
          ? ('<span class="tok-cmd">' + _escCodeHtml(m[5]) + '</span>')
          : _escCodeHtml(m[5]);
      }
      last = tokRe.lastIndex;
    }
    return out + _escCodeHtml(raw.slice(last));
  }

  if (info.normLang === 'http') {
    const tokRe = /(\b(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b|HTTP\/[\d.]+)|(\b[1-5]\d{2}\b)|("(?:\\.|[^"\\])*")|(^[A-Za-z][A-Za-z0-9-]*(?=:))/gm;
    let out = '';
    let last = 0;
    let m;
    while ((m = tokRe.exec(raw)) !== null) {
      if (m.index > last) out += _escCodeHtml(raw.slice(last, m.index));
      if (m[1]) out += '<span class="tok-kw">' + _escCodeHtml(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-num">' + _escCodeHtml(m[2]) + '</span>';
      else if (m[3]) out += '<span class="tok-str">' + _escCodeHtml(m[3]) + '</span>';
      else if (m[4]) out += '<span class="tok-fn">' + _escCodeHtml(m[4]) + '</span>';
      last = tokRe.lastIndex;
    }
    return out + _escCodeHtml(raw.slice(last));
  }

  if (info.normLang === 'yaml') {
    const tokRe = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|((?:^[ \t-]*)([A-Za-z0-9_.-]+)(?=:))|\b(true|false|null|on|off)\b|(\b\d+(?:\.\d+)?\b)/gm;
    let out = '';
    let last = 0;
    let m;
    while ((m = tokRe.exec(raw)) !== null) {
      if (m.index > last) out += _escCodeHtml(raw.slice(last, m.index));
      if (m[1]) out += '<span class="tok-com">' + _escCodeHtml(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-str">' + _escCodeHtml(m[2]) + '</span>';
      else if (m[3]) {
        const prefix = m[3].slice(0, m[3].length - m[4].length);
        out += _escCodeHtml(prefix) + '<span class="tok-fn">' + _escCodeHtml(m[4]) + '</span>';
      } else if (m[5]) out += '<span class="tok-kw">' + _escCodeHtml(m[5]) + '</span>';
      else if (m[6]) out += '<span class="tok-num">' + _escCodeHtml(m[6]) + '</span>';
      last = tokRe.lastIndex;
    }
    return out + _escCodeHtml(raw.slice(last));
  }

  return _escCodeHtml(raw);
}

// Нормализация сниппетов кода: дидактическое разделение пояснений и выводов (REPL Mobile-First)
function normalizeCodeSnippets(codeText) {
  function isOutputComment(codePart, commentPart) {
    if (!codePart && !commentPart) return false;
    if (codePart.indexOf('print(') !== -1 || codePart.indexOf('sys.stdout') !== -1) return true;
    const cp = (commentPart || '').trim();
    const cpLower = cp.toLowerCase();
    const outputPrefixes = ['>>>', '&gt;&gt;&gt;', '➔', '->', '=>', 'вывод:', 'вывод ', 'результат:', 'результат ', 'вернет:', 'вернёт:', 'output:'];
    for (let i = 0; i < outputPrefixes.length; i++) {
      if (cpLower.indexOf(outputPrefixes[i]) === 0) return true;
    }
    const firstChar = cp.charAt(0);
    if (firstChar === '[' || firstChar === '{' || firstChar === '(' || firstChar === "'" || firstChar === '"' || firstChar === '`') return true;
    if (cp.indexOf('&#x27;') === 0 || cp.indexOf('&quot;') === 0 || cp.indexOf('&apos;') === 0) return true;
    const firstWord = cp.split(/\s+/)[0] || '';
    if (firstWord === 'True' || firstWord === 'False' || firstWord === 'None' || /^\d+(\.\d+)?$/.test(firstWord) || firstWord.indexOf('Error') !== -1) return true;
    return false;
  }

  function cleanOutputVal(commentPart) {
    return (commentPart || '').replace(/^(>>>|&gt;&gt;&gt;|➔|->|=>|вывод:|результат:|output:)\s*/i, '').trim();
  }

  function wrapComment(commentText, indent, maxLen) {
    const max = maxLen || Math.max(24, 46 - (indent || '').length - 2);
    const trimmed = (commentText || '').trim();
    if (trimmed.length <= max || trimmed.indexOf('http://') !== -1 || trimmed.indexOf('https://') !== -1) {
      return [indent + '# ' + trimmed];
    }
    const words = trimmed.split(/\s+/);
    const outLines = [];
    let curLine = [];
    let curLen = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const space = curLine.length > 0 ? 1 : 0;
      if (curLen + w.length + space <= max) {
        curLine.push(w);
        curLen += w.length + space;
      } else {
        if (curLine.length > 0) outLines.push(indent + '# ' + curLine.join(' '));
        curLine = [w];
        curLen = w.length;
      }
    }
    if (curLine.length > 0) outLines.push(indent + '# ' + curLine.join(' '));
    return outLines;
  }

  const lines = String(codeText || '').split('\n');
  const result = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Сохраняем канонические строки вывода # >>> ... без разбиения и переформатирования
    if (/^\s*#\s*(?:>>>|&gt;&gt;&gt;)/.test(line)) {
      result.push(line);
      continue;
    }

    // Проверяем инвертированную пару в данных: строка i — комментарий со значением # [...], строка i+1 — код операции
    if (i + 1 < lines.length) {
      const curTrim = line.trim();
      const nextTrim = lines[i + 1].trim();
      if (curTrim.indexOf('#') === 0 && nextTrim.indexOf('#') !== 0 && nextTrim !== '') {
        const comInner = curTrim.replace(/^#\s*/, '').trim();
        const firstCh = comInner.charAt(0);
        const isBracketVal = firstCh === '[' || firstCh === '{' || firstCh === '(';
        const isMutator = /(\.append|\.pop|\.insert|\.remove|\.update|\.add|del\s)/.test(nextTrim);
        if (isBracketVal && isMutator) {
          const nextIndent = (lines[i + 1].match(/^\s*/) || [''])[0];
          result.push(lines[i + 1]);
          result.push(nextIndent + '# &gt;&gt;&gt; ' + comInner);
          i++;
          continue;
        }
      }
    }

    // Защищаем HTML-сущности кавычек &#x27; и &quot; (только для хвостовых комментариев после кода)
    const safe = line.replace(/&#x27;/g, '__SQ__').replace(/&quot;/g, '__DQ__').replace(/&apos;/g, '__SQ__');
    const match = safe.match(/^([ \t]*)(\S[^\r\n#]*?)[ \t]+#[ \t]*(.+)$/);
    if (match) {
      const indent = match[1];
      const codePart = match[2].trimEnd().replace(/__SQ__/g, '&#x27;').replace(/__DQ__/g, '&quot;');
      const commentPart = match[3].trim().replace(/__SQ__/g, '&#x27;').replace(/__DQ__/g, '&quot;');
      const singleQuotes = (codePart.match(/'|&#x27;|&apos;/g) || []).length;
      const doubleQuotes = (codePart.match(/"|&quot;/g) || []).length;
      if (singleQuotes % 2 === 0 && doubleQuotes % 2 === 0) {
        if (isOutputComment(codePart, commentPart)) {
          // Дидактический результат: Действие ПЕРВЫМ, вывод строго ПОД ним с префиксом # >>>
          const cleanVal = cleanOutputVal(commentPart);
          result.push(indent + codePart.trimStart());
          result.push(indent + '# &gt;&gt;&gt; ' + cleanVal);
          continue;
        } else {
          // Дидактическое пояснение: краткий комментарий НАД строкой кода с лимитом до 46 симв.
          const wrapped = wrapComment(commentPart, indent);
          for (let w = 0; w < wrapped.length; w++) {
            result.push(wrapped[w]);
          }
          result.push(indent + codePart.trimStart());
          continue;
        }
      }
    }
    result.push(line);
  }
  return result.join('\n');
}

function extractConsoleOutputs(codeHtml) {
  const lines = String(codeHtml || '').split('\n');
  const pureLines = [];
  const outputs = [];
  for (let i = 0; i < lines.length; i++) {
    const rawLine = _decodeCodeEntities(lines[i]);
    const m = rawLine.match(/^\s*#\s*>>>\s*(.*)$/);
    if (m) {
      outputs.push(m[1].replace(/\s+$/, ''));
    } else {
      pureLines.push(lines[i]);
    }
  }
  if (outputs.length === 0 || !pureLines.some(l => l.trim() !== '')) {
    return { pureCodeHtml: String(codeHtml || ''), outputs: [] };
  }
  while (pureLines.length > 0 && pureLines[pureLines.length - 1].trim() === '') {
    pureLines.pop();
  }
  while (pureLines.length > 0 && pureLines[0].trim() === '') {
    pureLines.shift();
  }
  return { pureCodeHtml: pureLines.join('\n'), outputs };
}

function renderConsoleOutputHtml(outputs) {
  if (!outputs || outputs.length === 0) return '';
  const rows = outputs.map(val => {
    const safeVal = val === '' ? '&nbsp;' : _escCodeHtml(val);
    return `<div class="code-console-line"><span class="tok-out-prompt">&gt;&gt;&gt;</span><span class="tok-out-val">${safeVal}</span></div>`;
  }).join('');
  return `<div class="code-console-out"><div class="code-console-label">Вывод</div>${rows}</div>`;
}

// Авто-разрезание составных блоков кода >12 строк по маркерам независимых примеров
function splitLongCodeSnippets(rawCode) {
  const lines = String(rawCode || '').trim().split('\n');
  if (lines.length <= 12) return [rawCode];

  const exampleMarkers = [];
  lines.forEach((line, idx) => {
    if (/^\s*#\s*(\d+[\.\)]|Пример\s*\d+|Вариант\s*\d+|Шаг\s*\d+)/i.test(line)) {
      exampleMarkers.push(idx);
    }
  });

  if (exampleMarkers.length > 1) {
    const parts = [];
    for (let i = 0; i < exampleMarkers.length; i++) {
      const start = exampleMarkers[i];
      const end = (i + 1 < exampleMarkers.length) ? exampleMarkers[i + 1] : lines.length;
      const partLines = lines.slice(start, end).join('\n').trim();
      if (partLines) parts.push(partLines);
    }
    if (exampleMarkers[0] > 0) {
      const header = lines.slice(0, exampleMarkers[0]).join('\n').trim();
      if (header && parts.length > 0) {
        parts[0] = header + '\n\n' + parts[0];
      }
    }
    return parts;
  }

  const emptyLineIdxs = [];
  lines.forEach((line, idx) => {
    if (line.trim() === '' && idx > 3 && idx < lines.length - 4) {
      emptyLineIdxs.push(idx);
    }
  });

  if (emptyLineIdxs.length > 0) {
    const mid = lines.length / 2;
    emptyLineIdxs.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
    const splitIdx = emptyLineIdxs[0];
    const part1 = lines.slice(0, splitIdx).join('\n').trim();
    const part2 = lines.slice(splitIdx + 1).join('\n').trim();
    if (part1 && part2) {
      return [part1, part2];
    }
  }

  return [rawCode];
}

// Подача абзацев конспекта: каждый абзац является шагом независимо от его длины
function splitLongParagraphs(pInnerHtml) {
  return [pInnerHtml];
}

// Helper to decorate <pre><code> blocks with console output footer and syntax highlighting
if (typeof window !== 'undefined') {
  window.decorateCodeBlocksWithRunBtn = decorateCodeBlocksWithRunBtn;
  window.normalizeCodeSnippets = normalizeCodeSnippets;
  if (typeof extractConsoleOutputs === 'function') window.extractConsoleOutputs = extractConsoleOutputs;
  if (typeof highlightPythonTokens === 'function') window.highlightPythonTokens = highlightPythonTokens;
  if (typeof highlightSyntax === 'function') window.highlightSyntax = highlightSyntax;
  if (typeof detectCodeLang === 'function') window.detectCodeLang = detectCodeLang;
}
if (typeof globalThis !== 'undefined') {
  globalThis.decorateCodeBlocksWithRunBtn = decorateCodeBlocksWithRunBtn;
  globalThis.normalizeCodeSnippets = normalizeCodeSnippets;
  if (typeof extractConsoleOutputs === 'function') globalThis.extractConsoleOutputs = extractConsoleOutputs;
  if (typeof highlightPythonTokens === 'function') globalThis.highlightPythonTokens = highlightPythonTokens;
  if (typeof highlightSyntax === 'function') globalThis.highlightSyntax = highlightSyntax;
  if (typeof detectCodeLang === 'function') globalThis.detectCodeLang = detectCodeLang;
}

function _decodeCodeHtmlEntities(str){
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'");
}

function _pluralRu(n, one, few, many){
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if(a > 10 && a < 20) return many;
  if(b > 1 && b < 5) return few;
  if(b === 1) return one;
  return many;
}

function _inferStepNote(label, linesSlice, normLang){
  for(let i = 0; i < linesSlice.length; i++){
    const t = linesSlice[i].trim();
    if(/^#\s*\S/.test(t) && !/^#\s*>>>/.test(t)){
      return t.replace(/^#+\s*/, '').trim();
    }
    if(/^--\s*\S/.test(t)){
      return t.replace(/^--+\s*/, '').trim();
    }
  }
  const joined = linesSlice.join('\n');
  const low = String(label || '').toLowerCase();
  if(low.includes('__init__') || low.includes('бакет') || low.includes('инициализ')){
    if(/\[\]\s*for\s+_\s+in\s+range/i.test(joined)){
      return 'Генератор создаёт независимые пустые списки-бакеты — запись в один слот не заденет остальные.';
    }
    return 'Задаём начальное состояние и внутренние поля экземпляра.';
  }
  if(low.includes('_idx') || low.includes('_hash') || low.includes('индекс')){
    return 'Превращаем ключ в индекс слота в границах 0..size-1 через остаток от деления.';
  }
  if(low === 'put' || low === 'set' || low === 'add' || low === 'insert' || low === 'push'){
    if(/enumerate|bucket/i.test(joined)){
      return 'Если ключ уже есть в бакете — перезаписываем значение; если нет — добавляем новую пару.';
    }
    return 'Добавляем или обновляем элемент в структуре данных.';
  }
  if(low === 'get' || low === 'find' || low === 'search' || low === 'lookup'){
    if(/KeyError/i.test(joined)){
      return 'Ищем ключ в нужном бакете и явно поднимаем KeyError, если его нет.';
    }
    return 'Находим и возвращаем значение, обрабатывая промах.';
  }
  if(low === 'delete' || low === 'remove' || low === 'pop'){
    return 'Безопасно удаляем элемент и поддерживаем целостность структуры.';
  }
  if(/^\s*class\s+/.test(joined)){
    return 'Объявляем каркас класса и его базовые атрибуты.';
  }
  if(/^\s*async\s+def\s+/.test(joined)){
    return 'Асинхронная корутина — отдаёт управление циклу событий на точках await.';
  }
  if(/^\s*def\s+/.test(joined)){
    return 'Отдельная функция со своей зоной ответственности.';
  }
  if(/^\s*(?:SELECT|WITH|CREATE|INSERT|UPDATE|DELETE)\b/i.test(joined)){
    return 'SQL-этап: выборка, фильтрация или изменение набора строк.';
  }
  if(/^\s*(?:import|from)\s+/.test(joined)){
    return 'Подключаем нужные модули и зависимости для примера.';
  }
  return 'Логический этап кода — сфокусируйтесь на этих строках, затем переходите к следующему шагу.';
}

function parseCodeSpotlightSteps(plainLines, normLang){
  const total = plainLines.length;
  if(total < 12) return null;

  const isPy = (normLang === 'python' || !normLang);
  const steps = [];

  // 1. Python class with methods (class ...: + def ...)
  const classIdx = isPy ? plainLines.findIndex(l => /^class\s+[A-Za-z_]\w*/.test(l.trim())) : -1;
  if(classIdx !== -1){
    const methodStarts = [];
    for(let i = classIdx + 1; i < total; i++){
      if(/^\s{2,8}(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.test(plainLines[i])){
        let start = i;
        while(start > classIdx + 1 && /^\s*(?:@|#)/.test(plainLines[start - 1])){
          start--;
        }
        methodStarts.push({ start, defLine: i });
      }
    }
    if(methodStarts.length >= 2){
      for(let m = 0; m < methodStarts.length; m++){
        const from = (m === 0) ? 0 : methodStarts[m].start;
        let to = (m + 1 < methodStarts.length) ? methodStarts[m + 1].start - 1 : total - 1;
        while(to > from && !plainLines[to].trim()) to--;
        const nameM = plainLines[methodStarts[m].defLine].match(/def\s+([A-Za-z_]\w*)/);
        const rawName = nameM ? nameM[1] : ('Шаг ' + (m + 1));
        const slice = plainLines.slice(from, to + 1);
        let shortLabel = rawName;
        if(rawName === '__init__'){
          shortLabel = /bucket|table/i.test(slice.join('\n')) ? 'Бакеты' : 'Инициализация';
        } else if(rawName === '_idx' || rawName === '_hash'){
          shortLabel = 'Индекс';
        } else if(shortLabel.length > 15){
          shortLabel = shortLabel.slice(0, 14) + '…';
        }
        steps.push({
          label: `${m + 1}. ${shortLabel}`,
          rawName,
          from,
          to,
          note: _inferStepNote(rawName, slice, normLang)
        });
      }
      // If there is usage code after class at indent 0, separate it as the last step
      const lastStep = steps[steps.length - 1];
      for(let k = lastStep.from + 1; k <= lastStep.to; k++){
        const ln = plainLines[k];
        if(ln.trim() && !/^\s/.test(ln) && !/^#/.test(ln.trim())){
          let splitAt = k;
          while(splitAt > lastStep.from + 1 && !plainLines[splitAt - 1].trim()) splitAt--;
          if(splitAt > lastStep.from + 1 && (lastStep.to - k + 1) >= 2){
            const tailFrom = k;
            const tailTo = lastStep.to;
            let prevTo = splitAt - 1;
            while(prevTo > lastStep.from && !plainLines[prevTo].trim()) prevTo--;
            lastStep.to = prevTo;
            lastStep.note = _inferStepNote(lastStep.rawName, plainLines.slice(lastStep.from, prevTo + 1), normLang);
            steps.push({
              label: `${steps.length + 1}. Запуск`,
              rawName: 'run',
              from: tailFrom,
              to: tailTo,
              note: _inferStepNote('run', plainLines.slice(tailFrom, tailTo + 1), normLang)
            });
          }
          break;
        }
      }
      if(steps.length >= 2 && steps.length <= 6) return steps;
    }
  }

  // 2. Top-level defs / sections separated by blank lines
  const groups = [];
  let curStart = 0;
  for(let i = 0; i < total; i++){
    const line = plainLines[i];
    const isBlank = !line.trim();
    const isTopDef = isPy && /^(?:async\s+)?def\s+[A-Za-z_]\w*\s*\(/.test(line);
    if(isBlank && i > curStart){
      let end = i - 1;
      while(end > curStart && !plainLines[end].trim()) end--;
      if(plainLines[curStart].trim()){
        groups.push({ from: curStart, to: end });
      }
      curStart = i + 1;
    } else if(isTopDef && i > curStart && (i - curStart) >= 3){
      let end = i - 1;
      while(end > curStart && !plainLines[end].trim()) end--;
      groups.push({ from: curStart, to: end });
      curStart = i;
    }
  }
  if(curStart < total){
    let end = total - 1;
    while(end > curStart && !plainLines[end].trim()) end--;
    if(plainLines[curStart].trim()) groups.push({ from: curStart, to: end });
  }

  // Merge tiny groups (<3 lines) into neighbors and cap at 4-5 steps
  const merged = [];
  for(const g of groups){
    const len = g.to - g.from + 1;
    if(merged.length > 0 && (len <= 2 || merged.length >= 4)){
      merged[merged.length - 1].to = g.to;
    } else {
      merged.push({ from: g.from, to: g.to });
    }
  }

  if(merged.length >= 2){
    return merged.map((g, idx) => {
      const slice = plainLines.slice(g.from, g.to + 1);
      let shortName = `Шаг ${idx + 1}`;
      const defM = slice.join('\n').match(/(?:async\s+)?def\s+([A-Za-z_]\w*)/);
      const clsM = slice.join('\n').match(/class\s+([A-Za-z_]\w*)/);
      if(idx === 0 && slice.every(l => !l.trim() || /^(?:import|from|#)/.test(l.trim()))){
        shortName = 'Импорты';
      } else if(clsM){
        shortName = clsM[1].slice(0, 14);
      } else if(defM){
        shortName = defM[1].slice(0, 14);
      } else if(idx === merged.length - 1 && /print\(|assert\s|return\s/.test(slice.join('\n')) && !defM){
        shortName = 'Проверка';
      }
      return {
        label: `${idx + 1}. ${shortName}`,
        rawName: shortName,
        from: g.from,
        to: g.to,
        note: _inferStepNote(shortName, slice, normLang)
      };
    });
  }

  // 3. Fallback: split monolithic 14+ line block into 2-3 digestible parts
  if(total >= 14){
    const parts = total >= 22 ? 3 : 2;
    const size = Math.ceil(total / parts);
    const out = [];
    for(let p = 0; p < parts; p++){
      const from = p * size;
      const to = Math.min(total - 1, (p + 1) * size - 1);
      if(from > to) break;
      const slice = plainLines.slice(from, to + 1);
      out.push({
        label: `${p + 1}. Часть ${p + 1}`,
        rawName: `part_${p + 1}`,
        from,
        to,
        note: _inferStepNote('', slice, normLang)
      });
    }
    if(out.length >= 2) return out;
  }

  return null;
}

function _escapeSpotAttr(str){
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function _splitHighlightedIntoBalancedLines(highlightedHtml){
  const rawLines = String(highlightedHtml || '').split('\n');
  const openStack = [];
  return rawLines.map(line => {
    const prefix = openStack.join('');
    const tagRe = /<span\b[^>]*>|<\/span>/gi;
    let m;
    while((m = tagRe.exec(line)) !== null){
      if(m[0].charAt(1) === '/'){
        if(openStack.length > 0) openStack.pop();
      } else {
        openStack.push(m[0]);
      }
    }
    const suffix = '</span>'.repeat(openStack.length);
    return prefix + line + suffix;
  });
}

function _buildSnippetOrComboHTML(built){
  const steps = built.spotSteps;
  const lineCount = built.plainLines ? built.plainLines.length : 0;
  if(!steps || steps.length < 2 || lineCount < 12){
    return `<div class="snippet-wrap"><div class="code-run-bar"><span class="${built.tagCls}">${built.langLabel}</span><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать код">Копировать</button></div>${built.bodyHtml}</div>`;
  }

  const hlLines = _splitHighlightedIntoBalancedLines(built.highlighted || '');
  const firstStep = steps[0];
  const coreEnd = Math.min(firstStep.to, firstStep.from + 7);
  const coreLines = hlLines.slice(firstStep.from, coreEnd + 1);
  const hiddenCount = Math.max(0, lineCount - coreLines.length);
  const coreSuffix = hiddenCount > 0
    ? `\n<span class="tok-cm"># … ещё ${hiddenCount} ${_pluralRu(hiddenCount, 'строка', 'строки', 'строк')} в пошаговом разборе</span>`
    : '';
  const coreCodeHtml = coreLines.join('\n') + coreSuffix;

  const lineGroup = new Array(hlLines.length).fill(-1);
  steps.forEach((st, idx) => {
    for(let li = st.from; li <= st.to && li < hlLines.length; li++){
      lineGroup[li] = idx;
    }
  });

  const spotCodeLinesHtml = hlLines.map((ln, li) => {
    const g = lineGroup[li];
    const cls = (g === 0) ? 'code-line is-focus' : 'code-line is-dim';
    const safeLn = ln === '' ? ' ' : ln;
    return `<span class="${cls}" data-spot-g="${g}">${safeLn}</span>`;
  }).join('\n');

  const pillsHtml = steps.map((st, idx) => {
    const safeNote = _escapeSpotAttr(st.note || '');
    return `<button type="button" class="code-spot-pill${idx === 0 ? ' is-active' : ''}" data-spot-step="${idx}" data-spot-note="${safeNote}">${_escapeSpotAttr(st.label)}</button>`;
  }).join('') + `<button type="button" class="code-spot-pill" data-spot-step="all" data-spot-note="${_escapeSpotAttr(`Полный код целиком (${lineCount} ${_pluralRu(lineCount, 'строка', 'строки', 'строк')}). Готов к копированию.`)}">Весь код</button>`;

  const triggerLabel = `Разобрать полный код по шагам (${steps.length} ${_pluralRu(steps.length, 'шаг', 'шага', 'шагов')} · ${lineCount} ${_pluralRu(lineCount, 'строка', 'строки', 'строк')})`;
  const firstNote = _escapeSpotAttr(steps[0].note || '');

  return `<div class="code-combo-wrap" data-code-combo="1" data-spot-active="0" data-spot-count="${steps.length}">` +
    `<div class="code-combo-panel code-combo-panel--core">` +
      `<div class="snippet-wrap">` +
        `<div class="code-run-bar"><span class="${built.tagCls}">${built.langLabel} · ключевой фрагмент</span><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать фрагмент">Копировать</button></div>` +
        `<pre data-code-decorated="1"><code>${coreCodeHtml}</code></pre>${built.consoleHtml || ''}` +
      `</div>` +
      `<button type="button" class="code-combo-fold-trigger" data-code-combo-open="1"><span>${triggerLabel}</span><span class="code-combo-fold-trigger__cta">Открыть разбор ▾</span></button>` +
    `</div>` +
    `<div class="code-combo-panel code-combo-panel--spot is-hidden">` +
      `<div class="snippet-wrap is-spotlight">` +
        `<div class="code-run-bar">` +
          `<span class="${built.tagCls}">${built.langLabel}</span>` +
          `<div class="code-combo-bar-right"><button type="button" class="code-spot-pill" data-code-combo-close="1" title="Свернуть к краткому фрагменту">Свернуть ▴</button><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать весь код">Копировать</button></div>` +
        `</div>` +
        `<div class="code-spot-tabs" role="tablist">${pillsHtml}</div>` +
        `<pre data-code-decorated="1"><code>${spotCodeLinesHtml}</code></pre>` +
        `<div class="code-spot-note">` +
          `<span data-spot-note-text="1">${firstNote}</span>` +
          `<div class="code-spot-nav">` +
            `<button type="button" class="code-spot-nav-btn" data-spot-nav="-1" title="Предыдущий шаг" aria-label="Предыдущий шаг">←</button>` +
            `<button type="button" class="code-spot-nav-btn" data-spot-nav="1" title="Следующий шаг" aria-label="Следующий шаг">→</button>` +
          `</div>` +
        `</div>` +
        `${built.consoleHtml || ''}` +
      `</div>` +
    `</div>` +
  `</div>`;
}

function _wrapBareCodeInJvsHtml(htmlStr){
  // Бережно оборачивает голые технические термины внутри .jvs-box / .jvs-card, не трогая уже существующие теги
  return String(htmlStr || '').replace(
    /(<div\s+class=["'][^"']*\b(?:jvs-box|jvs-card)\b[^"']*["'][^>]*>)([\s\S]*?)(<\/div>)/gi,
    function(full, openTag, inner, closeTag){
      const tokens = [];
      const masked = inner.replace(/<code\b[^>]*>[\s\S]*?<\/code>|<[^>]+>/gi, function(m){
        const tok = '\uE000JVSMASK' + tokens.length + '\uE001';
        tokens.push(m);
        return tok;
      });
      const enriched = masked
        .replace(/\bO\((?:1|n|n\^2|n²|k|m|log\s*n|n\s*log\s*n|N\s*\*\s*K\s*log\s*K)\)/g, '<code>$&</code>')
        .replace(/\[\[\]\]\s*\*\s*[a-zA-Z_]\w*/g, '<code>$&</code>')
        .replace(/\[\[\]\s+for\s+_\s+in\s+range\([^)]+\)\]/g, '<code>$&</code>')
        .replace(/\b(?:dict\/set|dict|set|list|tuple|frozenset|defaultdict|Counter|KeyError|TypeError|ValueError|RuntimeError|None|SELECT|JOIN|EXPLAIN|ANALYZE|LIMIT|OFFSET|OFFSET\/LIMIT|async def|await|asyncio\.gather|Pydantic|SQLAlchemy|Alembic|Redis|Celery|Gunicorn|Uvicorn|Docker|pytest|127\.0\.0\.1|0\.0\.0\.0|DEBUG\s*=\s*False|\.env)\b/g, '<code>$&</code>');
      const restored = enriched.replace(/\uE000JVSMASK(\d+)\uE001/g, (_, idx) => tokens[Number(idx)] || '');
      return openTag + restored + closeTag;
    }
  );
}

function decorateCodeBlocksWithRunBtn(htmlStr){
  let s = String(htmlStr || '');

  function buildPreAndConsole(rawInner, expLang) {
    const info = (typeof detectCodeLang === 'function')
      ? detectCodeLang(rawInner, expLang)
      : { langLabel: expLang || 'python', dotClass: '', normLang: 'python' };
    const normalized = (info.normLang === 'python' && typeof normalizeCodeSnippets === 'function')
      ? normalizeCodeSnippets(rawInner)
      : String(rawInner || '');
    const ext = (typeof extractConsoleOutputs === 'function')
      ? extractConsoleOutputs(normalized)
      : { pureCodeHtml: normalized, outputs: [] };
    const highlighted = (typeof highlightSyntax === 'function')
      ? highlightSyntax(ext.pureCodeHtml, info.langLabel)
      : ((typeof highlightPythonTokens === 'function') ? highlightPythonTokens(ext.pureCodeHtml) : ext.pureCodeHtml);
    const consoleHtml = (typeof renderConsoleOutputHtml === 'function')
      ? renderConsoleOutputHtml(ext.outputs)
      : '';
    const tagCls = info.dotClass ? ('code-lang-tag ' + info.dotClass) : 'code-lang-tag';
    const plainLines = _decodeCodeHtmlEntities(ext.pureCodeHtml).replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
    const spotSteps = parseCodeSpotlightSteps(plainLines, info.normLang);
    return {
      langLabel: info.langLabel,
      normLang: info.normLang,
      tagCls,
      highlighted,
      consoleHtml,
      plainLines,
      spotSteps,
      bodyHtml: `<pre data-code-decorated="1"><code>${highlighted}</code></pre>${consoleHtml}`
    };
  }

  // Убираем старые рудименты snippet-out
  s = s.replace(/<div\s+class=["']snippet-out\s*hidden["']>\s*<\/div>/gi, '');

  // 1a. Целые обёртки snippet-wrap с готовой плашкой code-run-bar -> Велюр или Комбо-Spotlight (для длинных блоков >=12 строк)
  s = s.replace(
    /<div\s+class=["'](?:snippet-wrap|code-snippet-wrap)["'][^>]*>\s*<div\s+class=["']code-run-bar["'][^>]*>([\s\S]*?)<\/div>(\s*)<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>\s*<\/div>/gi,
    function(full, barInner, wsBetween, preAttrs, codeAttrs, codeInner){
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const tagM = barInner.match(/<span\b[^>]*class=["'][^"']*code-lang-tag[^"']*["'][^>]*>([^<]+)<\/span>/i);
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = tagM ? tagM[1] : (classM ? classM[1] : '');
      const built = buildPreAndConsole(codeInner, expLang);
      return _buildSnippetOrComboHTML(built);
    }
  );

  // 1b. Блоки с готовой плашкой code-run-bar (если обёртка была нестандартной)
  s = s.replace(
    /<div\s+class=["']code-run-bar["'][^>]*>([\s\S]*?)<\/div>(\s*)<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>/gi,
    function(full, barInner, wsBetween, preAttrs, codeAttrs, codeInner){
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const tagM = barInner.match(/<span\b[^>]*class=["'][^"']*code-lang-tag[^"']*["'][^>]*>([^<]+)<\/span>/i);
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = tagM ? tagM[1] : (classM ? classM[1] : '');
      const built = buildPreAndConsole(codeInner, expLang);
      return `<div class="code-run-bar"><span class="${built.tagCls}">${built.langLabel}</span><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать код">Копировать</button></div>${wsBetween}${built.bodyHtml}`;
    }
  );

  // 2. Если snippet-wrap не имел code-run-bar вовсе — добавляем плашку, консоль вывода и Комбо-Spotlight
  s = s.replace(
    /<div\s+class=["'](?:snippet-wrap|code-snippet-wrap)["'][^>]*>(\s*)<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>\s*<\/div>/gi,
    function(full, wsBetween, preAttrs, codeAttrs, codeInner){
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = classM ? classM[1] : '';
      const built = buildPreAndConsole(codeInner, expLang);
      return _buildSnippetOrComboHTML(built);
    }
  );

  // 3. Для оставшихся сырых блоков <pre><code> оборачиваем в snippet-wrap или Комбо-Spotlight
  s = s.replace(
    /<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>/gi,
    function(full, preAttrs, codeAttrs, codeInner){
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = classM ? classM[1] : '';
      const built = buildPreAndConsole(codeInner, expLang);
      return _buildSnippetOrComboHTML(built);
    }
  );

  // 3b. Унификация SVG-схем архитектуры (.diagram-vector-card) под единый стеклянный стиль терминала
  s = s.replace(
    /<div\b([^>]*class=["'][^"']*diagram-vector-card[^"']*["'][^>]*)>\s*(<svg\b[\s\S]*?<\/svg>)\s*<\/div>/gi,
    function(full, divAttrs, svgHtml){
      if (/data-arch-decorated\s*=\s*["']?1/i.test(divAttrs)) {
        return full;
      }
      const lines = [];
      let prevY = null;
      const textRe = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
      let tm;
      while ((tm = textRe.exec(svgHtml)) !== null) {
        const attrs = tm[1];
        const rawInner = tm[2];
        if (/СХЕМА АРХИТЕКТУРЫ/i.test(rawInner)) continue;
        const yM = attrs.match(/\by=["']([^"']+)["']/i);
        const fillM = attrs.match(/\bfill=["']([^"']+)["']/i);
        const curY = yM ? parseFloat(yM[1]) : null;
        const fill = (fillM ? fillM[1] : '').toLowerCase();
        let cls = 'arch-c-muted';
        if (fill === '#cbd5e1' || fill === '#f1f5f9' || fill === '#e2e8f0' || fill === '#ffffff') cls = 'arch-c-bright';
        else if (fill === '#00e5ff' || fill === '#38bdf8' || fill === '#06b6d4') cls = 'arch-c-cyan';
        else if (fill === '#38ef7d' || fill === '#10b981' || fill === '#34d399') cls = 'arch-c-green';
        else if (fill === '#f59e0b' || fill === '#fbbf24') cls = 'arch-c-amber';
        else if (fill === '#f43f5e' || fill === '#fb7185') cls = 'arch-c-rose';

        const spanHtml = '<span class="' + cls + '">' + rawInner + '</span>';
        if (prevY !== null && curY !== null && Math.abs(curY - prevY) < 4 && lines.length > 0) {
          lines[lines.length - 1] += '  ' + spanHtml;
        } else {
          lines.push(spanHtml);
        }
        prevY = curY;
      }
      if (!lines.length) return full;

      return '<div class="diagram-vector-card snippet-wrap" data-arch-decorated="1">' +
        '<div class="code-run-bar"><span class="code-lang-tag">Схема архитектуры</span></div>' +
        '<div class="arch-diagram-pre">' + lines.join('\n') + '</div>' +
      '</div>';
    }
  );

  // 4. Адаптивная обёртка широких таблиц для плавного горизонтального скролла на мобильных (идемпотентно)
  s = s.replace(/<table\b[\s\S]*?<\/table>/gi, function(tblHtml, offset, fullStr){
    const prefix = fullStr.slice(Math.max(0, offset - 60), offset);
    if (/class=["'][^"']*table-scroll-wrap[^"']*["']\s*>\s*$/i.test(prefix)) return tblHtml;
    return `<div class="table-scroll-wrap">${tblHtml}</div>`;
  });

  // 5. Спокойные круглые значки Junior vs Senior вместо громких эмодзи (div и span) + аккуратные инлайны внутри .jvs-box
  s = s.replace(
    /(<(?:div|span)\s+class=["'][^"']*\b(?:jvs-badge|jvs-title)\b[^"']*["'][^>]*>)\s*(?:❌|🚫)\s*/gi,
    '$1<span class="jvs-icon jvs-icon--jr" aria-hidden="true">✕</span>'
  ).replace(
    /(<(?:div|span)\s+class=["'][^"']*\b(?:jvs-badge|jvs-title)\b[^"']*["'][^>]*>)\s*(?:✅|✓)\s*/gi,
    '$1<span class="jvs-icon jvs-icon--sr" aria-hidden="true">✓</span>'
  );
  if (/\bjvs-(?:box|card)\b/i.test(s)) {
    s = _wrapBareCodeInJvsHtml(s);
  }

  return s;
}

function normalizeHeadingForCompare(str){
  return String(str || '')
    .replace(/<\/?(?:br|div|p|li|h[1-6])\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\$([^$]*)\$/g, '$1')
    .replace(/^К-\d+\s*[:·•\-—–−]\s*/i, '')
    .replace(/^\d+[\.\)\s\-·•]+\s*/, '')
    .replace(/[✦💡⚡🔥📌🚀⚠️✅❌]+/g, '')
    .replace(/[—–−]/g, '-')
    .replace(/\s*-\s*/g, ' - ')
    .replace(/\s+([?!.,:;])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Split a micro-step's HTML into small progressive chunks (paragraphs, tables, code blocks, Junior vs Senior callouts)

function splitStepHtmlIntoChunks(htmlStr, stepTitle){

  let cleanIn = String(htmlStr || '').trim();

  while(/^<div\s+class=["']lesson-theory["'][^>]*>/i.test(cleanIn) && /<\/div>\s*$/i.test(cleanIn)){

    cleanIn = cleanIn.replace(/^<div\s+class=["']lesson-theory["'][^>]*>/i, '').replace(/<\/div>\s*$/i, '').trim();

  }

  const decorated = (typeof decorateCodeBlocksWithRunBtn === 'function') ? decorateCodeBlocksWithRunBtn(cleanIn) : cleanIn;

  const s = String(decorated || '').trim();

  if(!s) return [''];

  // Active Microlearning: разделение списков ul/ol на отдельные независимые атомы li

  let preprocessed = s.replace(/<(ul|ol)\b([^>]*)>([\s\S]*?)<\/\1>/gi, function(full, listTag, attrs, inner){

    if(/\b(?:note-bullet-list|jvs-list)\b/i.test(attrs || '')) return full;

    const liMatches = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi);

    if(liMatches && liMatches.length > 1){

      return liMatches.map(li => `<ul class="atomic-list">${li}</ul>`).join('\n');

    }

    return full;

  });

  // Деление абзацев <p> после смыслового двоеточия (вне <code>, URL и времени; левая часть >= 82 символов для защиты от сиротливых подводок)
  preprocessed = preprocessed.replace(/<p(\b[^>]*)>([\s\S]*?)<\/p>/gi, function(full, pAttrs, pInner){
    if(/<(?:pre|table|ul|ol|div|blockquote)\b/i.test(pInner)) return full;
    const codeTokens = [];
    const masked = pInner.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, function(m){
      const tok = '\uE000SRSCODE' + codeTokens.length + '\uE001';
      codeTokens.push(m);
      return tok;
    });

    const parts = [];
    let rest = masked;
    const colonSplitRe = /^([\s\S]*?:(?:\s*<\/(?:strong|b|em|span)>)*)\s+(\S[\s\S]*)$/i;
    while(true){
      const m = rest.match(colonSplitRe);
      if(!m) break;
      const leftRaw = m[1];
      const rightRaw = m[2];
      if(/(?:https?|ftp|ws|file):$/i.test(leftRaw) || (/\d:$/.test(leftRaw) && /^\d/.test(rightRaw))) break;
      const leftPlain = leftRaw.replace(/\uE000SRSCODE\d+\uE001/g, 'code').replace(/<[^>]+>/g, '').trim();
      const rightPlain = rightRaw.replace(/\uE000SRSCODE\d+\uE001/g, 'code').replace(/<[^>]+>/g, '').trim();
      if(leftPlain.length >= 82 && rightPlain.length >= 25){
        const openTags = (leftRaw.match(/<(strong|b|em|span)\b[^>]*>/gi) || []).length;
        const closeTags = (leftRaw.match(/<\/(strong|b|em|span)>/gi) || []).length;
        if(openTags === closeTags){
          parts.push(leftRaw.trim());
          rest = rightRaw.trim();
          continue;
        }
      }
      break;
    }
    if(parts.length === 0) return full;
    parts.push(rest);
    return parts.map(part => {
      const restored = part.replace(/\uE000SRSCODE(\d+)\uE001/g, (_, idx) => codeTokens[Number(idx)] || '');
      return `<p${pAttrs}>${restored}</p>`;
    }).join('\n');
  });

  const rawBlocks = [];

  const tagRe = /<\/?(div|table|ul|ol|li|pre|blockquote|p|h[1-6])\b[^>]*>/gi;

  let depth = 0;

  let rootTag = '';

  let blockStart = 0;

  let lastEnd = 0;

  let m;

  while((m = tagRe.exec(preprocessed)) !== null){

    const fullTag = m[0];

    const tagName = m[1].toLowerCase();

    const isClosing = fullTag.charAt(1) === '/';

    const isSelfClosing = fullTag.charAt(fullTag.length - 2) === '/';

    if(depth === 0){

      if(!isClosing && !isSelfClosing){

        if(m.index > lastEnd){

          const lead = preprocessed.slice(lastEnd, m.index).trim();

          if(lead) rawBlocks.push(lead);

        }

        rootTag = tagName;

        blockStart = m.index;

        depth = 1;

      }

    } else {

      if(tagName === rootTag){

        if(isClosing){

          depth--;

          if(depth === 0){

            const blk = preprocessed.slice(blockStart, m.index + fullTag.length).trim();

            if(blk) rawBlocks.push(blk);

            lastEnd = m.index + fullTag.length;

            rootTag = '';

          }

        } else if(!isSelfClosing){

          depth++;

        }

      }

    }

  }

  if(lastEnd < preprocessed.length){

    const tail = preprocessed.slice(lastEnd).trim();

    if(tail) rawBlocks.push(tail);

  }

  // Очистка дублирующего заголовка шага h1-h5 из первого блока

  const pTitle = normalizeHeadingForCompare(stepTitle);

  if(rawBlocks.length > 0 && pTitle){

    rawBlocks[0] = rawBlocks[0].replace(/^\s*<h[1-5][^>]*>([\s\S]*?)<\/h[1-5]>/i, (match, inner) => {

      const plain = normalizeHeadingForCompare(inner);

      if(plain && (plain === pTitle || (Math.min(plain.length, pTitle.length) >= 4 && (plain.includes(pTitle) || pTitle.includes(plain))))) return '';

      return match;

    }).trim();

  }

  const rawFilteredBlocks = rawBlocks.filter(b => b.trim().length > 0);

  // Подача абзацев: каждый абзац конспекта является шагом независимо от его длины
  const filteredBlocks = rawFilteredBlocks;

  function isHeadingBlock(b){
    if(/^<h[1-6]\b/i.test(b)) return true;
    const plain = b.replace(/<[^>]+>/g, '').trim();
    const innerP = b.replace(/^<p\b[^>]*>/i, '').replace(/<\/p>$/i, '').trim();
    if(/^<p\b/i.test(b) && /^<strong>[\s\S]*<\/strong>[\.\:\s]*$/i.test(innerP)){
      if(plain.length < 100 && !/[.!?]\s*$/.test(plain)) return true;
    }
    return false;
  }

  function isLeadInBlock(b, nextB){
    if(!/^<p\b/i.test(b) || !nextB) return false;
    const plain = b.replace(/<[^>]+>/g, '').trim();
    // Короткий подводящий абзац (< 80 символов) объединяем ТОЛЬКО с кодом, списком, таблицей, врезкой или отдельной формулой/командой
    if(!/[:—–➔→]\s*$/i.test(plain) || plain.length >= 80) return false;
    if(/^<(?:pre|ul|ol|table|blockquote)\b/i.test(nextB)) return true;
    if(/^<div\b[^>]*class=["'][^"']*(?:snippet-wrap|code-combo-wrap|table-scroll-wrap|diagram-vector-card|notice|jvs-grid)/i.test(nextB)) return true;
    if(/^<p\b[^>]*>\s*(?:<code>[\s\S]*?<\/code>|<span\b[^>]*class=["']math-formula["'][^>]*>[\s\S]*?<\/span>)\s*<\/p>$/i.test(nextB)) return true;
    return false;
  }

  // Сверх-атомарная подача: 1 мысль = 1 квант (Active Microlearning: раздельная нарезка мысли и кода)
  const atomicChunks = [];
  let pending = '';

  for(let i = 0; i < filteredBlocks.length; i++){
    const b = filteredBlocks[i];
    const nextB = filteredBlocks[i + 1];

    // Заголовок h1-h6 или жирный подзаголовок, а также короткую подводку перед кодом/списком/таблицей
    // связываем со следующим блоком во избежание сиротливых заголовков и оборванных двоеточий;
    // все остальные смысловые абзацы <p> и блоки кода подаются строго по одному на шаг (1 клик = 1 мысль/шаг)
    if(isHeadingBlock(b) || isLeadInBlock(b, nextB)){
      pending = pending ? (pending + '\n' + b) : b;
    } else if(pending){
      atomicChunks.push(pending + '\n' + b);
      pending = '';
    } else {
      atomicChunks.push(b);
    }
  }

  if(pending){
    if(atomicChunks.length > 0) atomicChunks[atomicChunks.length - 1] += '\n' + pending;
    else atomicChunks.push(pending);
  }

  return atomicChunks.length > 0 ? atomicChunks : [s];

}

window.splitStepHtmlIntoChunks = splitStepHtmlIntoChunks;

function getStepChunks(curStep, pureStepTitle){

  if(!curStep) return ['<p>Шаг конспекта пуст.</p>'];

  const raw = (typeof splitStepHtmlIntoChunks === 'function')

    ? splitStepHtmlIntoChunks(curStep.html || '', pureStepTitle || (curStep.title || '')).slice()

    : [curStep.html || ''];

  const base = raw.length > 0 ? raw : ['<p>Шаг конспекта пуст.</p>'];

  const pTitle = normalizeHeadingForCompare(pureStepTitle);

  const cleaned = base.map((ch) => {

    return ch.replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i, (m, inner) => {

      const plain = normalizeHeadingForCompare(inner);

      if(plain && pTitle && (plain === pTitle || plain.includes(pTitle) || pTitle.includes(plain) || (Math.min(plain.length, pTitle.length) >= 4 && plain.slice(0, 15) === pTitle.slice(0, 15)))) return '';

      return m;

    }).trim();

  }).filter(Boolean);

  return cleaned.length > 0 ? cleaned : base;

}

window.getStepChunks = getStepChunks;

function pluralRuTopics(n){

  const abs = Math.abs(n || 0) % 100;

  const n1 = abs % 10;

  if(abs > 10 && abs < 20) return 'тем';

  if(n1 > 1 && n1 < 5) return 'темы';

  if(n1 === 1) return 'тема';

  return 'тем';

}

function buildSprintFinishCelebrationHTML(cel){

  if(!cel) return '';

  const isAlreadyRead = Boolean(cel.wasAlreadyRead || (state.readNotes && state.readNotes.includes(cel.kid)));

  const xpBadge = '';

  const noteObj = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[cel.kid]) || {};

  const rawTitle = (noteObj && noteObj.title) || cel.kid || 'Тема';

  const cleanTitle = rawTitle.replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

  let nextKid = null;

  try {

    const sk = (typeof PY_SKILLS_BY_ID !== 'undefined' && pySkillViewState && pySkillViewState.sid) ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null;

    if(sk && sk.kIds){

      const idx = sk.kIds.indexOf(cel.kid);

      if(idx >= 0 && idx + 1 < sk.kIds.length){

        nextKid = sk.kIds[idx + 1];

      }

    }

  } catch(e){}

  const nextBtnHTML = nextKid ? `

    <button type="button" class="btn-glass-emerald btn-lg" style="width:100%;max-width:380px;justify-content:center;margin-bottom:8px;" data-py-select-k="${nextKid}" data-dismiss-celebration>📖 Продолжить чтение конспектов ➔</button>

    <button type="button" class="btn btn-ghost" style="width:100%;max-width:380px;justify-content:center;" data-py-tab="cards" data-dismiss-celebration>🃏 Перейти к карточкам</button>

  ` : `

    <button type="button" class="btn-glass-emerald btn-lg" style="width:100%;max-width:380px;justify-content:center;" data-py-tab="cards" data-dismiss-celebration>🃏 Закрепить на карточках ➔</button>

  `;

  return `

    <div class="celebration-modal-overlay" style="position:fixed;inset:0;background:${isLightThemeActive() ? 'rgba(15,23,42,0.34)' : 'rgba(10,14,20,0.72)'};backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;">
      <div class="sprint-finish-card" style="max-width:500px;width:100%;margin:0 auto;text-align:center;box-shadow:${isLightThemeActive() ? '0 24px 54px rgba(15,23,42,0.18)' : '0 24px 60px rgba(0,0,0,0.65)'};border:1.5px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.42)' : 'rgba(52,211,153,0.5)'};">

        <div class="sprint-finish-orb" style="font-size:2.2rem;margin-bottom:6px;">✨</div>

        <div class="cocoon-focus-eyebrow" style="margin-bottom:6px;">Конспект закреплён${xpBadge}</div>

        <h2 style="font-size:1.35rem;margin-bottom:8px;">«${escapeHtmlStr(cleanTitle)}» ${isAlreadyRead ? 'повторён' : 'усвоен'}!</h2>

        <p class="meta" style="max-width:440px;margin:0 auto 14px;font-size:.9rem;">Отличный темп! Закрепи изученное или переходи к следующей теме:</p>

        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-top:14px;">

          ${nextBtnHTML}

        </div>

      </div>

    </div>`;

}

function getStepDefaultScratchpadCode(activeK, sid, curStep, stepIdx){

  if(curStep && curStep.html){

    const m = curStep.html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/i);

    if(m && m[1]){

      const raw = m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').trim();

      const lines = raw.split('\n');

      if(lines.length >= 1 && lines.length <= 15 && !/^(SELECT|INSERT|docker|git)/i.test(lines[0])){

        return raw;

      }

    }

  }

  if(/1\.1\.[1-4]|К-00[1-4]/.test(String(sid) + ' ' + String(activeK))){

    if(stepIdx === 0 || stepIdx === 1){

      return `# Быстрый эксперимент со списками (Шаг ${stepIdx+1})\nitems = [1, 2, 3, 4, 5]\nitems.append(6)\nprint("Список:", items, "Срез:", items[1:4])`;

    } else if(stepIdx === 2){

      return `# Быстрый эксперимент со словарем (Шаг 3)\nuser = {"id": 42, "role": "admin"}\nprint("Ключи:", list(user.keys()), "Значения:", list(user.values()))`;

    } else if(stepIdx === 3){

      return `# Быстрый эксперимент с множеством (Шаг 4)\na = {1, 2, 3}\nb = {3, 4, 5}\nprint("Пересечение:", a & b, "Объединение:", a | b)`;

    }

  }

  const cleanNoteTitle = (ALL_NOTES_COMBINED[activeK] && ALL_NOTES_COMBINED[activeK].title) ? ALL_NOTES_COMBINED[activeK].title.replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim() : '';

  const topicLabel = cleanNoteTitle ? `«${cleanNoteTitle}»` : 'теории';

  return `# Проверь идею из конспекта ${topicLabel} (Шаг ${stepIdx+1})\nitems = [10, 20, 30]\nprint("Длина:", len(items), "Первый элемент:", items[0])`;

}

function buildTaskSpecDetails(tObj){

  if(!tObj) return { ioCard: '', quickTokens: [] };

  const canonicalEx = (typeof buildCanonicalExamplesHTML === 'function')
    ? buildCanonicalExamplesHTML(tObj, String(tObj.desc || ''))
    : '';
  if(canonicalEx){
    return { ioCard: canonicalEx, quickTokens: [], sliceVisual: '' };
  }


  let inputVal = '';

  let outputVal = '';

  const desc = String(tObj.desc || '');

  const sol = String(tObj.solution || '');

  const printCommentMatch = sol.match(/print\([^)]+\)\s*#\s*([^\n]+)/);

  const commentMatch = sol.match(/#\s*(?:Результат|Вывод|Output|Реверс|Пример|Expected|Ожидание)?\s*[:=-]?\s*([\[\{"'\d].*)$/m);

  if(printCommentMatch && printCommentMatch[1]){

    outputVal = printCommentMatch[1].trim();

  } else if(commentMatch && commentMatch[1]){

    outputVal = commentMatch[1].trim();

  }

  const inputAssignMatch = sol.match(/(?:original|numbers|nums|items|data|lst|s|text|a|b|val)\s*=\s*([\[\{"'\d].*?)(?:\n|$)/);

  if(inputAssignMatch && inputAssignMatch[1]){

    inputVal = inputAssignMatch[1].trim().replace(/#.*$/, '').trim();

  }

  if(!inputVal && !outputVal){

    if(/реверс|срез|\[::-1\]/i.test(tObj.title + ' ' + desc)){

      inputVal = '[1, 2, 3, 4, 5]';

      outputVal = '[5, 4, 3, 2, 1]';

    } else if(/join|inner join/i.test(tObj.title)){

      inputVal = 'users JOIN orders';

      outputVal = 'id, name, order_id';

    }

  }

  let ioCard = '';
  let sliceVisual = '';

  if(inputVal || outputVal){

    if(/реверс|\[::-1\]|reverse/i.test(tObj.title + ' ' + desc) || (sol && sol.includes('[::-1]'))){

      sliceVisual = `

        <div class="slice-anatomy-widget">

          <div class="slice-anatomy-header">

            <span>📐 Анатомия среза [start:stop:step]</span>

            <span class="slice-step-badge">step = -1 (реверс)</span>

          </div>

          <div class="slice-grid">

            <div class="slice-col"><span class="slice-pos-idx">0</span><span class="slice-cell">1</span><span class="slice-neg-idx">-5</span></div>

            <div class="slice-col"><span class="slice-pos-idx">1</span><span class="slice-cell">2</span><span class="slice-neg-idx">-4</span></div>

            <div class="slice-col"><span class="slice-pos-idx">2</span><span class="slice-cell">3</span><span class="slice-neg-idx">-3</span></div>

            <div class="slice-col"><span class="slice-pos-idx">3</span><span class="slice-cell">4</span><span class="slice-neg-idx">-2</span></div>

            <div class="slice-col"><span class="slice-pos-idx">4</span><span class="slice-cell">5</span><span class="slice-neg-idx">-1</span></div>

          </div>

          <div class="slice-flow-cue">⟵ Обход справа налево от конца списка: original[::-1]</div>

        </div>`;

    }

    if(inputVal && outputVal){

      ioCard = `

        <div class="dataflow-card">

          <div class="dataflow-header">

            <span>⚡ Поток данных (I/O Flow)</span>

            

          </div>

          <div class="dataflow-stream">

            <div class="df-box">

              <span class="df-label">Вход</span>

              <span class="df-val input-val">${escapeHtmlStr(inputVal)}</span>

            </div>

            <div class="df-arrow">➔</div>

            <div class="df-box">

              <span class="df-label">Ожидание (результат)</span>

              <span class="df-val">${escapeHtmlStr(outputVal)}</span>

            </div>

          </div>

        </div>

        ${sliceVisual}`;

    } else {

      ioCard = `

        <div class="dataflow-card">

          <div class="dataflow-header">

            <span>⚡ Контракт задачи</span>

          </div>

          <div class="dataflow-stream">

            <div class="df-box">

              <span class="df-label">${inputVal ? 'Входные данные' : 'Ожидаемый результат'}</span>

              <span class="df-val">${escapeHtmlStr(inputVal || outputVal)}</span>

            </div>

          </div>

        </div>

        ${sliceVisual}`;

    }

  }

  const tokens = [];

  if(sol){

    if(sol.includes('[::-1]')) tokens.push('[::-1]');

    const sliceMatches = sol.match(/\[[^\]]+\]/g);

    if(sliceMatches){

      sliceMatches.forEach(sm => {

        if(sm.length <= 16 && !sm.includes(',') && !tokens.includes(sm)) tokens.push(sm);

      });

    }

    const methodMatches = sol.match(/\.[a-zA-Z_][a-zA-Z0-9_]*\(\)/g);

    if(methodMatches){

      methodMatches.forEach(mm => {

        if(!tokens.includes(mm)) tokens.push(mm);

      });

    }

  }

  if(tokens.length === 0){

    tokens.push('[::-1]', 'original', 'reversed()', 'list()');

  }

  const cleanTokens = Array.from(new Set(tokens)).slice(0, 5);

  return { ioCard, quickTokens: cleanTokens, sliceVisual };

}

// =========================================================================

// CANONICAL_NOTE_DECKS_MAP: Эталонное семантическое связывание конспектов и колод

// =========================================================================

const CANONICAL_NOTE_DECKS_MAP = {

  // ========================================================
  // === ЭШЕЛОН HR: Карьера и скрининг (0.1–0.4) ===
  // ========================================================
  'К-239': ['Ф-286'],
  'К-240': ['Ф-287'],
  'К-241': ['Ф-288'],
  'К-242': ['Ф-289'],
  'К-243': ['Ф-290'],
  'К-244': ['Ф-291'],
  'К-245': ['Ф-292'],
  'К-246': ['Ф-293'],

  // ========================================================
  // === ЭШЕЛОН 1: BigTech-скрининг и фундамент (20 юнитов) ===
  // ========================================================

  // Unit 1.1
  'К-001': ['Ф-004', 'Ф-002', 'Ф-008'],
  'К-002': ['Ф-005', 'Ф-229'],
  'К-003': ['Ф-006', 'Ф-003', 'Ф-231'],
  'К-004': ['Ф-010', 'Ф-228', 'Ф-002'],
  'К-005': ['Ф-011', 'Ф-013', 'Ф-227', 'Ф-079'],
  'К-006': ['Ф-012', 'Ф-230', 'Ф-008'],
  'К-007': ['Ф-016', 'Ф-226', 'Ф-001'],
  'К-008': ['Ф-015'],
  'К-009': ['Ф-014'],
  'К-010': ['Ф-017', 'Ф-021'],
  'К-011': ['Ф-018'],
  'К-012': ['Ф-020', 'Ф-022'],
  'К-013': ['Ф-023', 'Ф-024', 'Ф-084', 'Ф-007'],

  // Unit 1.2
  'К-014': ['Ф-026', 'Ф-234'],
  'К-015': ['Ф-027', 'Ф-232'],
  'К-016': ['Ф-025'],
  'К-017': ['Ф-028', 'Ф-030', 'Ф-032'],
  'К-018': ['Ф-029'],
  'К-019': ['Ф-031'],
  'К-020': ['Ф-034', 'Ф-233'],
  'К-021': ['Ф-033'],

  // Unit 1.3
  'К-022': ['Ф-035', 'Ф-036', 'Ф-236', 'Ф-040'],
  'К-218': ['Ф-238'],
  'К-023': ['Ф-038', 'Ф-235', 'Ф-037'],
  'К-024': ['Ф-039'],
  'К-217': ['Ф-237'],

  // Unit 1.4
  'К-025': ['Ф-042'],
  'К-026': ['Ф-041', 'Ф-240'],
  'К-027': ['Ф-043'],
  'К-028': ['Ф-046'],
  'К-029': ['Ф-045'],
  'К-030': ['Ф-239'],
  'К-031': ['Ф-048','Ф-047'],
  'К-032': ['Ф-049'],

  // Unit 1.8
  'К-049': ['Ф-072', 'Ф-074'],
  'К-050': ['Ф-071', 'Ф-073'],
  'К-051': ['Ф-073', 'Ф-076'],
  'К-052': ['Ф-072', 'Ф-074'],
  'К-053': ['Ф-077', 'Ф-074'],
  'К-054': ['Ф-249', 'Ф-072'],

  // Unit 1.9
  'К-055': ['Ф-252', 'Ф-082'],
  'К-056': ['Ф-253', 'Ф-081', 'Ф-083'],
  'К-057': ['Ф-257', 'Ф-085'],
  'К-222': ['Ф-255','Ф-019'],
  'К-220': ['Ф-251'],
  'К-058': ['Ф-087'],
  'К-059': ['Ф-078'],
  'К-060': ['Ф-086', 'Ф-250'],
  'К-221': ['Ф-254'],
  'К-061': ['Ф-088', 'Ф-089'],
  'К-223': ['Ф-256', 'Ф-215'],

  // Unit 2.1
  'К-062': ['Ф-258'],
  'К-063': ['Ф-259'],
  'К-064': ['Ф-260'],
  'К-065': ['Ф-261'],

  // Unit 2.2
  'К-066': ['Ф-094'],
  'К-067': ['Ф-093'],
  'К-068': ['Ф-092'],
  'К-069': ['Ф-091'],
  'К-070': ['Ф-090'],
  'К-071': ['Ф-095', 'Ф-281'],
  'К-072': ['Ф-262'],
  'К-073': ['Ф-263'],

  // Unit 2.3
  'К-074': ['Ф-100', 'Ф-126'],
  'К-075': ['Ф-098'],
  'К-076': ['Ф-099'],
  'К-077': ['Ф-103'],
  'К-078': ['Ф-101', 'Ф-104'],
  'К-080': ['Ф-265'],
  'К-225': ['Ф-266'],

  // Unit 2.4
  'К-104': ['Ф-122'],
  'К-105': ['Ф-123'],
  'К-106': ['Ф-125'],
  'К-107': ['Ф-124'],

  // Unit 4.1
  'К-110': ['Ф-009', 'Ф-127', 'Ф-128'],

  // Unit 4.2
  'К-111': ['Ф-129'],
  'К-112': ['Ф-130'],

  // Unit 4.3
  'К-113': ['Ф-131'],
  'К-114': ['Ф-132'],

  // Unit 4.4
  'К-115': ['Ф-133'],
  'К-116': ['Ф-134'],
  'К-117': ['Ф-135'],

  // Unit 4.6
  'К-120': ['Ф-138'],
  'К-121': ['Ф-139'],
  'К-122': ['Ф-141'],
  'К-123': ['Ф-140'],

  // Unit 5.1
  'К-124': ['Ф-143'],
  'К-125': ['Ф-142'],
  'К-126': ['Ф-145'],
  'К-127': ['Ф-144'],
  'К-128': ['Ф-146'],

  // Unit 5.2
  'К-129': ['Ф-148'],
  'К-130': ['Ф-147'],
  'К-131': ['Ф-150'],
  'К-132': ['Ф-149'],

  // Unit 5.3
  'К-133': ['Ф-152'],
  'К-134': ['Ф-151'],
  'К-135': ['Ф-153'],
  'К-136': ['Ф-154'],
  'К-137': ['Ф-155'],

  // Unit 5.4
  'К-138': ['Ф-156'],
  'К-139': ['Ф-157'],
  'К-140': ['Ф-159'],
  'К-141': ['Ф-158'],
  'К-142': ['Ф-160'],
  'К-143': ['Ф-172@05'],

  // Unit 7.1
  'К-170': ['Ф-188'],
  'К-171': ['Ф-189'],
  'К-172': ['Ф-187'],
  'К-173': ['Ф-190'],
  'К-174': ['Ф-192'],
  'К-175': ['Ф-191'],
  'К-176': ['Ф-193'],
  'К-177': ['Ф-195'],
  'К-178': ['Ф-194'],
  'К-179': ['Ф-196'],
  'К-180': ['Ф-197'],

  // ========================================================
  // === ЭШЕЛОН 2: Тех-ядро и параллельные ветви стека ===
  // ========================================================

  // Unit 1.5
  'К-033': ['Ф-242', 'Ф-051', 'Ф-044'],
  'К-034': ['Ф-050', 'Ф-049'],
  'К-035': ['Ф-241'],
  'К-036': ['Ф-052'],
  'К-037': ['Ф-054', 'Ф-044'],
  'К-038': ['Ф-053'],
  'К-039': ['Ф-055', 'Ф-056'],

  // Unit 1.6
  'К-040': ['Ф-245', 'Ф-058', 'Ф-057', 'Ф-060'],
  'К-041': ['Ф-243', 'Ф-059', 'Ф-061', 'Ф-080'],
  'К-219': ['Ф-244'],
  'К-042': ['Ф-064'],
  'К-043': ['Ф-062', 'Ф-063'],

  // Unit 1.7
  'К-044': ['Ф-247', 'Ф-065', 'Ф-066'],
  'К-045': ['Ф-248', 'Ф-067'],
  'К-046': ['Ф-246', 'Ф-068'],
  'К-047': ['Ф-069'],
  'К-048': ['Ф-070'],

  // Unit 3.1
  'К-236': ['Ф-282'],
  'К-079': ['Ф-102'],
  'К-090': ['Ф-101'],
  'К-092': ['Ф-114'],
  'К-093': ['Ф-115'],
  'К-094': ['Ф-280', 'Ф-075'],
  'К-227': ['Ф-272', 'Ф-222'],

  // Unit 3.2
  'К-083': ['Ф-105', 'Ф-107'],
  'К-082': ['Ф-106'],
  'К-084': ['Ф-110', 'Ф-267'],
  'К-088': ['Ф-111'],
  'К-087': ['Ф-268'],
  'К-086': ['Ф-097'],
  'К-085': ['Ф-109'],
  'К-081': ['Ф-108'],

  // Unit 3.3
  'К-091': ['Ф-112'],
  'К-237': ['Ф-283'],
  'К-238': ['Ф-284'],

  // Unit 3.5
  'К-098': ['Ф-118'],
  'К-099': ['Ф-119'],
  'К-100': ['Ф-096'],
  'К-101': ['Ф-120'],
  'К-108': ['Ф-281'],
  'К-102': ['Ф-270'],
  'К-103': ['Ф-121'],

  // Unit 3.6
  'К-228': ['Ф-273'],
  'К-229': ['Ф-274'],
  'К-230': ['Ф-275', 'Ф-167'],

  // Unit 5.5
  'К-144': ['Ф-162'],
  'К-145': ['Ф-163'],
  'К-146': ['Ф-163'],
  'К-147': ['Ф-164'],
  'К-148': ['Ф-161'],

  // Unit 7.2
  'К-181': ['Ф-199'],
  'К-182': ['Ф-198'],
  'К-183': ['Ф-200'],
  'К-184': ['Ф-201'],
  'К-185': ['Ф-203'],
  'К-186': ['Ф-202'],

  // Unit 7.6
  'К-204': ['Ф-217', 'Ф-218'],
  'К-205': ['Ф-186'],
  'К-206': ['Ф-216'],
  'К-207': ['Ф-256','Ф-215'],
  'К-208': ['Ф-216'],
  'К-209': ['Ф-215'],
  'К-210': ['Ф-219'],
  'К-211': ['Ф-220'],
  'К-212': ['Ф-221'],
  'К-213': ['Ф-225'],
  'К-214': ['Ф-224'],
  'К-215': ['Ф-217', 'Ф-222', 'Ф-223'],
  'К-216': ['Ф-225'],

  // ========================================================
  // === ЭШЕЛОН 3: Продакшен-инженерия и сервисы ===
  // ========================================================

  // Unit 3.7
  'К-224': ['Ф-264'],
  'К-231': ['Ф-276'],
  'К-232': ['Ф-277'],
  'К-109': ['Ф-271'],

  // Unit 3.8
  'К-233': ['Ф-278'],
  'К-234': ['Ф-185'],
  'К-235': ['Ф-279', 'Ф-225'],
  'К-226': ['Ф-269'],

  // Unit 4.5
  'К-118': ['Ф-136'],
  'К-119': ['Ф-137'],

  // Unit 5.6
  'К-149': ['Ф-166'],
  'К-150': ['Ф-165'],
  'К-151': ['Ф-168', 'Ф-167'],
  'К-152': ['Ф-169'],
  'К-153': ['Ф-167'],
  'К-154': ['Ф-170'],
  'К-155': ['Ф-171'],

  // Unit 6.1
  'К-156': ['Ф-172', 'Ф-173'],
  'К-157': ['Ф-174'],

  // Unit 6.2
  'К-158': ['Ф-175'],
  'К-159': ['Ф-176'],
  'К-160': ['Ф-177'],

  // Unit 6.3
  'К-161': ['Ф-178'],
  'К-162': ['Ф-179'],

  // Unit 6.5
  'К-165': ['Ф-182'],
  'К-166': ['Ф-183'],
  'К-167': ['Ф-183'],

  // Unit 7.3
  'К-187': ['Ф-205'],
  'К-188': ['Ф-204'],
  'К-189': ['Ф-206'],
  'К-190': ['Ф-207'],
  'К-191': ['Ф-200', 'Ф-206'],

  // Unit 7.4
  'К-192': ['Ф-209'],
  'К-193': ['Ф-208'],
  'К-194': ['Ф-210'],
  'К-195': ['Ф-184'],
  'К-196': ['Ф-208'],
  'К-197': ['Ф-185'],

  // Unit 7.5
  'К-198': ['Ф-211'],
  'К-199': ['Ф-020@07'],
  'К-200': ['Ф-213'],
  'К-201': ['Ф-212'],
  'К-202': ['Ф-214'],
  'К-203': ['Ф-097'],

  // ========================================================
  // === ЭШЕЛОН 4: Архитектурный резерв, Flask и System Design ===
  // ========================================================

  // Unit 3.4
  'К-095': ['Ф-285'],
  'К-097': ['Ф-117'],
  'К-096': ['Ф-116'],
  'К-089': ['Ф-113'],

  // Unit 3.9

  // Unit 6.4
  'К-163': ['Ф-180'],
  'К-164': ['Ф-181'],

  // Unit 6.6
  'К-168': ['Ф-185'],
  'К-169': ['Ф-177'],

};

// CANONICAL_NOTE_TASKS_MAP: Семантическое связывание конспектов и задач IDE
const CANONICAL_NOTE_TASKS_MAP = {
  'К-001': [258, 700, 701],
  'К-002': [702, 703],
  'К-003': [20, 39, 255, 704],
  'К-004': [263, 705],
  'К-005': [253, 706, 707],
  'К-006': [257, 264, 708],
  'К-007': [709, 710],
  'К-008': [18, 72, 286, 711],
  'К-009': [712, 713],
  'К-010': [262, 714],
  'К-011': [298, 302, 715],
  'К-012': [296, 301, 716],
  'К-013': [299, 300, 304, 717],
  'К-014': [66, 88, 323, 718],
  'К-015': [256, 719, 720],
  'К-016': [313, 325, 721],
  'К-017': [110, 315, 722],
  'К-018': [93, 135, 270, 322, 326, 723, 724],
  'К-019': [197, 314, 725, 726],
  'К-020': [727, 728],
  'К-021': [309, 729],
  'К-022': [265, 730, 731],
  'К-023': [217, 266, 327, 381, 733],
  'К-024': [331, 734],
  'К-025': [343, 736, 737],
  'К-026': [245, 738, 739],
  'К-027': [307, 341, 345, 740, 741],
  'К-028': [9, 317, 344, 742],
  'К-029': [177, 290, 303, 743, 744],
  'К-030': [318, 745, 746],
  'К-031': [233, 306, 316, 747],
  'К-032': [308, 748, 749],
  'К-033': [151, 246, 750, 751],
  'К-034': [23, 251, 329, 752, 753],
  'К-035': [181, 235, 237, 238, 240, 241, 243, 754, 755],
  'К-036': [247, 248, 250, 333, 756, 757],
  'К-037': [249, 348, 758, 759],
  'К-038': [252, 760, 761],
  'К-039': [92, 350, 762, 763],
  'К-040': [26, 234, 236, 239, 242, 244, 330, 764, 765],
  'К-041': [766, 767],
  'К-042': [37, 43, 67, 268, 275, 319, 320, 347, 769],
  'К-043': [770, 771],
  'К-044': [259, 271, 332, 346, 772],
  'К-045': [254, 773, 774],
  'К-046': [267, 775, 776],
  'К-047': [311, 777, 778],
  'К-048': [312, 779, 780],
  'К-049': [273, 334, 398, 781, 782],
  'К-050': [282, 284, 285, 288, 292, 785],
  'К-051': [289, 294, 338, 786],
  'К-052': [783, 784],
  'К-053': [277, 787, 788],
  'К-054': [278, 400, 789, 790],
  'К-055': [260, 274, 280, 283, 295, 335, 791],
  'К-056': [261, 287, 792, 793],
  'К-057': [291, 339, 796],
  'К-058': [340, 797],
  'К-059': [798, 799],
  'К-060': [802, 803],
  'К-061': [804, 805],
  'К-062': [95, 402],
  'К-063': [403, 404, 405],
  'К-064': [406, 407],
  'К-065': [272, 279, 408],
  'К-066': [409, 410],
  'К-067': [74, 411, 412],
  'К-068': [2, 186, 413, 414],
  'К-069': [48, 415, 416],
  'К-070': [417, 418],
  'К-071': [50, 90, 419],
  'К-072': [420, 421, 422],
  'К-073': [396, 423, 424],
  'К-074': [425, 426],
  'К-075': [427, 428, 429],
  'К-076': [430, 431, 432],
  'К-077': [142, 433],
  'К-078': [434, 435],
  'К-079': [33, 382, 383, 902, 903],
  'К-080': [384, 436, 437],
  'К-081': [944, 945, 946],
  'К-082': [47, 928, 929],
  'К-083': [44, 927],
  'К-084': [7, 930, 931, 932, 933],
  'К-085': [942, 943],
  'К-086': [939, 940, 941],
  'К-087': [937, 938],
  'К-088': [104, 934, 935, 936],
  'К-089': [924, 925, 926],
  'К-090': [53, 99, 904, 905, 906],
  'К-091': [83, 143, 947, 948],
  'К-092': [907, 908, 909],
  'К-093': [78, 216, 910, 911, 912],
  'К-094': [913, 914, 915, 916],
  'К-095': [6, 918],
  'К-096': [922, 923],
  'К-097': [919, 920, 921],
  'К-098': [112, 127, 393, 955, 956],
  'К-099': [184, 957, 958],
  'К-100': [959, 960, 961],
  'К-101': [174, 392, 962],
  'К-102': [103, 389, 394, 966],
  'К-103': [148, 967, 968],
  'К-104': [144, 439, 440],
  'К-105': [225, 441, 442],
  'К-106': [32, 443, 444],
  'К-107': [395, 445, 446, 447],
  'К-108': [963, 964, 965],
  'К-109': [100, 390, 391, 980, 981],
  'К-110': [16, 1118, 1119, 1120, 1121, 1122, 1123, 1124],
  'К-111': [19, 297, 1132, 1133, 1134, 1135, 1136, 1137, 1138],
  'К-112': [13, 71, 73, 120, 150, 173, 203, 220, 1172, 1173, 1174, 1175, 1176, 1177],
  'К-113': [36, 64, 69, 114, 137, 179, 188, 191, 1183, 1184, 1185, 1186, 1187],
  'К-114': [5, 55, 82, 107, 139, 170, 182, 229, 293, 1188, 1189, 1190, 1191, 1192],
  'К-115': [15, 75, 80, 108, 153, 161, 198, 207, 1178, 1179, 1180, 1181, 1182],
  'К-116': [105, 125, 185, 227, 1152, 1153, 1154, 1155, 1156, 1157],
  'К-117': [65, 89, 164, 218, 1158, 1159, 1160, 1161, 1162, 1163],
  'К-118': [31, 132, 1139, 1140, 1141, 1142, 1143, 1144, 1145],
  'К-119': [77, 117, 128, 155, 204, 222, 1146, 1147, 1148, 1149, 1150, 1151],
  'К-120': [14, 76, 1125, 1126, 1127, 1128, 1129, 1130, 1131],
  'К-121': [1100, 1101, 1102, 1103, 1104, 1105, 1106, 1107, 1108],
  'К-122': [1109, 1110, 1111, 1112, 1113, 1114, 1115, 1116, 1117],
  'К-123': [109, 124, 310, 1164, 1165, 1166, 1167, 1168, 1169, 1170, 1171],
  'К-124': [24, 119, 129, 200, 500, 501, 502],
  'К-125': [42, 503, 504, 505, 506],
  'К-126': [1, 91, 199, 211, 507, 508, 509, 510],
  'К-127': [511, 512, 513],
  'К-128': [11, 51, 230, 514, 515, 516],
  'К-129': [30, 87, 97, 168, 169, 517, 518, 519],
  'К-130': [520, 521, 522, 523],
  'К-131': [59, 130, 208, 524, 525, 526, 527],
  'К-132': [528, 529],
  'К-133': [4, 159, 530, 531, 532],
  'К-134': [533, 534, 535],
  'К-135': [79, 536, 537, 538],
  'К-136': [12, 194, 539, 540, 541],
  'К-137': [58, 94, 126, 542, 543],
  'К-138': [544, 545, 546, 547],
  'К-139': [213, 548, 549, 550, 551],
  'К-140': [61, 165, 552, 553, 554],
  'К-141': [8, 46, 63, 115, 187, 215, 555, 556, 557, 558],
  'К-142': [196, 559, 560, 561],
  'К-143': [562, 563, 564],
  'К-144': [116, 152, 324, 342, 565, 566, 567, 568],
  'К-145': [569, 570, 571, 572],
  'К-146': [328, 573, 574, 575],
  'К-147': [212, 576, 577, 578],
  'К-148': [134, 176, 219, 579, 580, 581, 582],
  'К-149': [583, 584, 585],
  'К-150': [586, 587, 588, 589],
  'К-151': [27, 590, 591, 592],
  'К-152': [86, 171, 593, 594, 595, 596],
  'К-153': [223, 597, 598, 599],
  'К-154': [600, 601, 602, 603],
  'К-155': [160, 604, 605, 606, 607],
  'К-156': [29, 101, 147, 180, 1334, 1335, 1336, 1337, 1338],
  'К-157': [22, 49, 60, 1339, 1340, 1341, 1342],
  'К-158': [118, 1314, 1315, 1316, 1317, 1318],
  'К-159': [85, 206, 1324, 1325, 1326, 1327, 1328],
  'К-160': [45, 1319, 1320, 1321, 1322, 1323],
  'К-161': [10, 40, 81, 1343, 1344, 1345, 1346],
  'К-162': [52, 98, 154, 190, 193, 226, 1347, 1348],
  'К-163': [21, 34, 140, 202, 1349, 1350, 1351, 1352],
  'К-164': [57, 183, 224, 1353, 1354, 1355, 1356],
  'К-165': [102, 156, 228, 1357, 1358, 1359, 1360, 1361],
  'К-166': [56, 231, 1329, 1330, 1331, 1332, 1333],
  'К-167': [269, 276, 281, 1362, 1363, 1364, 1365, 1366, 1367],
  'К-168': [1300, 1301, 1302, 1303, 1304, 1305, 1306],
  'К-169': [214, 1307, 1308, 1309, 1310, 1311, 1312, 1313],
  'К-170': [366, 2001],
  'К-171': [1450, 1451],
  'К-172': [1452],
  'К-173': [1453, 1454],
  'К-174': [210, 1455],
  'К-175': [1456, 1457, 2002],
  'К-176': [1458, 1459],
  'К-177': [305, 2003],
  'К-178': [1460],
  'К-179': [1461, 1462],
  'К-180': [377, 1463, 1464],
  'К-181': [1465, 1466],
  'К-182': [3, 1467, 1468],
  'К-183': [111, 1469, 1470],
  'К-184': [1471],
  'К-185': [1472],
  'К-186': [131, 1473],
  'К-187': [1474, 1475],
  'К-188': [1476, 1477],
  'К-189': [1478, 1479],
  'К-190': [84, 113, 232],
  'К-191': [1480, 1481, 1482],
  'К-192': [192, 1483],
  'К-193': [1484, 1485],
  'К-194': [1486, 1487],
  'К-195': [1488, 1489],
  'К-196': [1490, 1491],
  'К-197': [1492, 1493],
  'К-198': [1494, 1495],
  'К-199': [1496, 1497],
  'К-200': [336, 349, 1498],
  'К-201': [1499, 1500],
  'К-202': [1501, 1502],
  'К-203': [1503, 1504, 1505],
  'К-204': [121, 175, 205, 1506],
  'К-205': [1507, 1508, 1509],
  'К-206': [1510],
  'К-207': [28, 68, 351, 352, 353, 354, 355, 356, 357, 358, 363, 365],
  'К-208': [362, 1511],
  'К-209': [359, 1512, 1513],
  'К-210': [38, 146, 337, 372],
  'К-211': [1514, 1515],
  'К-212': [1516, 1517],
  'К-213': [1518, 1519, 1520],
  'К-214': [1521, 1522],
  'К-215': [1523, 1524, 1525],
  'К-216': [1526, 1527, 1528],
  'К-217': [162, 367, 370, 373, 735],
  'К-218': [374, 375, 376, 378, 379, 380, 732],
  'К-219': [321, 368, 369, 768],
  'К-220': [371, 806],
  'К-221': [800, 801],
  'К-222': [794, 795],
  'К-223': [361, 364, 807],
  'К-224': [166, 387, 974, 975],
  'К-225': [209, 385, 386, 438],
  'К-226': [96, 178, 360, 388, 987, 988],
  'К-227': [122, 158, 397, 399, 917],
  'К-228': [25, 54, 133, 157, 969],
  'К-229': [106, 149, 195, 970, 971],
  'К-230': [70, 123, 201, 972, 973],
  'К-231': [17, 41, 401, 976, 977],
  'К-232': [138, 141, 145, 221, 978, 979],
  'К-233': [35, 163, 167, 189, 982],
  'К-234': [62, 983, 984],
  'К-235': [136, 985, 986],
  'К-236': [900, 901],
  'К-237': [949, 950, 951],
  'К-238': [172, 952, 953, 954]
};

function isDeckCompleted(fid){
  if(!fid || typeof fid !== 'string') return false;
  const rpc = (typeof window !== 'undefined') ? window.__renderPassCache : null;
  if(rpc && Object.prototype.hasOwnProperty.call(rpc.decksDone, fid)){
    return rpc.decksDone[fid];
  }
  if(typeof ensureExtendedState === 'function') ensureExtendedState();
  let res = false;
  if(state && Array.isArray(state.reviewedDecks) && state.reviewedDecks.includes(fid)){
    res = true;
  } else if(typeof ALL_DECKS_COMBINED !== 'undefined' && ALL_DECKS_COMBINED[fid]){
    const cards = ALL_DECKS_COMBINED[fid].cards || [];
    if(cards.length > 0){
      const allRated = cards.every((_, idx) => {
        const ck = fid + ':' + idx;
        return (Number(state && state.cardRatings && state.cardRatings[ck]) > 0) || Boolean(state && state.cardSrs && state.cardSrs[ck]);
      });
      if(allRated) res = true;
    }
  }
  if(rpc) rpc.decksDone[fid] = res;
  return res;
}
window.isDeckCompleted = isDeckCompleted;

function getCleanSkillFids(sk){
  if(!sk || !Array.isArray(sk.fIds)) return [];
  const seen = new Set();
  const out = [];
  sk.fIds.forEach(fid => {
    if(typeof fid === 'string' && fid && !seen.has(fid)){
      seen.add(fid);
      out.push(fid);
    }
  });
  return out;
}

function getCleanSkillTids(sk){
  if(!sk) return [];
  if(typeof skillHasIdeTasks === 'function' && !skillHasIdeTasks(sk)) return [];
  const raw = (Array.isArray(sk.taskIds) && sk.taskIds.length) ? sk.taskIds : [];
  const seen = new Set();
  const out = [];
  raw.forEach(tid => {
    if((typeof tid === 'number' || typeof tid === 'string') && tid !== '' && !seen.has(String(tid))){
      seen.add(String(tid));
      out.push(tid);
    }
  });
  return out;
}

function getSkillBeadsPlan(sk){
  if(!sk) return [];
  const kIds = Array.isArray(sk.kIds) ? sk.kIds.filter(k => typeof k === 'string' && k) : [];
  const fIds = getCleanSkillFids(sk);
  const tIds = getCleanSkillTids(sk);
  const usedFids = new Set();
  const usedTids = new Set();

  const plan = kIds.map((kId, idx) => {
    const rawDecks = (typeof getMatchingDecksForNote === 'function') ? getMatchingDecksForNote(kId, sk) : [];
    const deckIds = [];
    rawDecks.forEach(fid => {
      if(typeof fid === 'string' && fIds.includes(fid) && !usedFids.has(fid)){
        usedFids.add(fid);
        deckIds.push(fid);
      }
    });

    const rawTasks = (typeof getMatchingTasksForNote === 'function') ? getMatchingTasksForNote(kId, sk) : [];
    const taskIds = [];
    rawTasks.forEach(tid => {
      const key = String(tid);
      if(tIds.some(t => String(t) === key) && !usedTids.has(key)){
        usedTids.add(key);
        taskIds.push(tid);
      }
    });

    return { kId, idx, deckIds, taskIds };
  });

  if(plan.length > 0){
    const lastCluster = plan[plan.length - 1];
    fIds.forEach(fid => {
      if(!usedFids.has(fid)){
        usedFids.add(fid);
        lastCluster.deckIds.push(fid);
      }
    });
    tIds.forEach(tid => {
      const key = String(tid);
      if(!usedTids.has(key)){
        usedTids.add(key);
        lastCluster.taskIds.push(tid);
      }
    });
  }

  return plan;
}
window.getSkillBeadsPlan = getSkillBeadsPlan;

function getMatchingDecksForNote(kId, sk){
  if(!sk) return [];
  const fIds = getCleanSkillFids(sk);
  if(typeof CANONICAL_NOTE_DECKS_MAP !== 'undefined' && CANONICAL_NOTE_DECKS_MAP[kId]){
    return CANONICAL_NOTE_DECKS_MAP[kId].filter(fid => fIds.includes(fid));
  }
  return [];
}

function getMatchingTasksForNote(kId, sk){
  if(!sk) return [];
  if(typeof skillHasIdeTasks === 'function' && !skillHasIdeTasks(sk)) return [];
  const tIds = (typeof getCleanSkillTids === 'function')
    ? getCleanSkillTids(sk)
    : ((sk.taskIds && sk.taskIds.length) ? sk.taskIds : []);
  const noteTasks = [];
  const seen = new Set();
  const pushUnique = (tid) => {
    const key = String(tid);
    if(!seen.has(key)){
      seen.add(key);
      noteTasks.push(tid);
    }
  };
  if(typeof IDE_TASKS !== 'undefined' && Array.isArray(IDE_TASKS)){
    for(let i = 0; i < IDE_TASKS.length; i++){
      const t = IDE_TASKS[i];
      if(t && t.noteId === kId){
        pushUnique(t.id);
      }
    }
  }
  if(noteTasks.length === 0 && typeof CANONICAL_NOTE_TASKS_MAP !== 'undefined' && CANONICAL_NOTE_TASKS_MAP[kId]){
    CANONICAL_NOTE_TASKS_MAP[kId]
      .filter(tid => tIds.some(id => String(id) === String(tid)))
      .forEach(pushUnique);
  }
  return noteTasks;
}

function findOwnerNoteForDeck(fid, sk){
  if(!sk || !sk.kIds) return null;
  if(typeof getSkillBeadsPlan === 'function'){
    const plan = getSkillBeadsPlan(sk);
    const hit = plan.find(c => c.deckIds.includes(fid));
    if(hit) return hit.kId;
  }
  for(let i = 0; i < sk.kIds.length; i++){
    const kId = sk.kIds[i];
    const decks = getMatchingDecksForNote(kId, sk);
    if(decks.includes(fid)) return kId;
  }
  return sk.kIds[0] || null;
}

function findOwnerNoteForTask(tid, sk){
  if(!sk || !sk.kIds) return null;
  if(typeof getSkillBeadsPlan === 'function'){
    const plan = getSkillBeadsPlan(sk);
    const hit = plan.find(c => c.taskIds.some(t => String(t) === String(tid)));
    if(hit) return hit.kId;
  }
  for(let i = 0; i < sk.kIds.length; i++){
    const kId = sk.kIds[i];
    const tasks = getMatchingTasksForNote(kId, sk);
    if(tasks.some(t => String(t) === String(tid))) return kId;
  }
  return sk.kIds[0] || null;
}

/* =========================================================================
   CANONICAL UNIFIED ZEN IDE COMPONENT (DRY Single Source of Truth)
   ========================================================================= */

function buildSocraticDiffHTML(rawOutput){
  const runReport = arguments.length > 1 ? arguments[1] : null;
  const rep = runReport || (window.__ideRunReportsByOutput && rawOutput ? window.__ideRunReportsByOutput[String(rawOutput).trim()] : null) || null;
  if(rep && rep.error){
    const er = rep.error;
    const passedCases = Array.isArray(rep.cases) ? rep.cases.filter(c => c && c.status === 'pass') : [];
    const passedHtml = passedCases.length > 0
      ? `<div class="ide-case-list">${passedCases.slice(0, 4).map(c => {
          const valPart = (c.op === 'bool') ? '' : `<span class="ide-case-arrow">→</span><span class="ide-case-val">${escapeHtmlStr(c.actual || c.expected || '')}</span>`;
          return `<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${escapeHtmlStr(c.expr || 'Проверка')}</span>${valPart}</span></div>`;
        }).join('')}</div>`
      : '';

    let cardInner = '';
    if(er.phase === 'assert'){
      const isStruct = !!er.structural;
      const diagText = er.diagnosis || er.rawMsg || 'Результат не совпал с ожидаемым.';
      const exprRow = (!isStruct && er.expr)
        ? `<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">Проверка:</span>${escapeHtmlStr(er.expr)}</div>`
        : '';
      let diffHtml = '';
      if(!isStruct && er.op && er.op !== 'bool'){
        const typeMismatch = (er.actualType && er.expectedType && er.actualType !== er.expectedType && !(er.op === 'in' || er.op === 'not in'));
        const userLabel = (er.op === 'in' || er.op === 'not in') ? '− Ваш результат' : '− Ваш результат';
        const expLabel = er.op === 'in' ? '+ Должно содержать' : (er.op === 'not in' ? '+ Не должно содержать' : '+ Ожидалось');
        const userVal = (er.op === 'in' || er.op === 'not in') ? (er.expected || '') : (er.actual || '');
        const expVal = (er.op === 'in' || er.op === 'not in') ? (er.actual || '') : (er.expected || '');
        const uTypeBadge = typeMismatch ? `<span class="ide-diff-type">${escapeHtmlStr(er.actualType)}</span>` : '';
        const eTypeBadge = typeMismatch ? `<span class="ide-diff-type">${escapeHtmlStr(er.expectedType)}</span>` : '';
        diffHtml = `
          <div class="ide-diff-grid">
            <div class="ide-diff-col ide-diff-col--user">
              <div class="ide-diff-k"><span>${userLabel}</span>${uTypeBadge}</div>
              <code class="ide-diff-v">${escapeHtmlStr(userVal)}</code>
            </div>
            <div class="ide-diff-col ide-diff-col--exp">
              <div class="ide-diff-k"><span>${expLabel}</span>${eTypeBadge}</div>
              <code class="ide-diff-v">${escapeHtmlStr(expVal)}</code>
            </div>
          </div>`;
      }
      cardInner = `
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${isStruct ? 'Структура решения' : 'Тест не пройден'}</span>
        </div>
        <div class="ide-fail-diag">${escapeHtmlStr(diagText)}</div>
        ${exprRow}
        ${diffHtml}
      `;
    } else {
      const lineBadge = er.lineno ? ` · строка ${er.lineno}` : '';
      const testRow = er.testLine
        ? `<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">При проверке:</span>${escapeHtmlStr(er.testLine)}</div>`
        : '';
      let codeSnippet = '';
      if(er.codeLine){
        const lnPrefix = er.lineno ? `${String(er.lineno).padStart(2, ' ')} | ` : '   | ';
        let caretLine = '';
        if(er.col && er.col > 0){
          caretLine = '\n' + ' '.repeat(lnPrefix.length + Math.max(0, er.col - 1)) + '^';
        }
        codeSnippet = `<pre class="ide-fail-code">${escapeHtmlStr(lnPrefix + er.codeLine + caretLine)}</pre>`;
      }
      const showRaw = er.rawMsg && er.rawMsg !== er.diagnosis && !String(er.diagnosis || '').includes(er.rawMsg);
      cardInner = `
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${escapeHtmlStr((er.excType || 'Ошибка') + lineBadge)}</span>
        </div>
        <div class="ide-fail-diag">${escapeHtmlStr(er.diagnosis || er.rawMsg || 'Ошибка выполнения кода.')}</div>
        ${testRow}
        ${codeSnippet}
        ${showRaw ? `<div class="ide-fail-raw">${escapeHtmlStr(er.excType + ': ' + er.rawMsg)}</div>` : ''}
      `;
    }
    const stdoutHtml = rep.stdout
      ? `<div class="ide-stdout-box"><div class="ide-stdout-k">Вывод print()</div><pre>${escapeHtmlStr(rep.stdout)}</pre></div>`
      : '';
    return `${passedHtml}<div class="ide-fail-card">${cardInner}</div>${stdoutHtml}`;
  }

  if(!rawOutput) return '';
  const str = String(rawOutput);
  const assertMatch = str.match(/assert\s+(.+?)\s*==\s*([^\n,]+)/);
  if(assertMatch){
    const userVal = assertMatch[1].trim();
    const expVal = assertMatch[2].trim();
    return `
      <div class="ide-diff-grid" style="margin-top:6px;">
        <div class="ide-diff-col ide-diff-col--user">
          <div class="ide-diff-k"><span>− Ваш результат</span></div>
          <code class="ide-diff-v">${escapeHtmlStr(userVal)}</code>
        </div>
        <div class="ide-diff-col ide-diff-col--exp">
          <div class="ide-diff-k"><span>+ Ожидалось</span></div>
          <code class="ide-diff-v">${escapeHtmlStr(expVal)}</code>
        </div>
      </div>
    `;
  }
  return `<div class="ide-fail-card"><div class="ide-fail-diag" style="white-space:pre-wrap;font-family:var(--font-m, monospace);font-size:0.78rem;">${escapeHtmlStr(str)}</div></div>`;
}

