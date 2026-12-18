/* ================= UNIT MASTERY TEST & COURSE CHALLENGE ================= */

let unitTestState = null;

function saveUnitTestDraftState(){

  ensureExtendedState();

  if(!unitTestState || !unitTestState.stateKey) return;

  state.unitTestDrafts[unitTestState.stateKey] = {

    stateKey: unitTestState.stateKey,

    unitId: unitTestState.unitId,

    trackKey: unitTestState.trackKey,

    idx: unitTestState.idx || 0,

    answers: Array.isArray(unitTestState.answers) ? unitTestState.answers.slice() : [],

    revealed: !!unitTestState.revealed,

    finished: !!unitTestState.finished,

    updatedAt: Date.now()

  };

  saveState(state);

}

function viewPythonUnitTest(unitId, trackKey){

  const tr = getTrackForUnit(unitId, trackKey);

  const isCourse = unitId === 'course';

  let questions = [];

  let title = '';

  if(isCourse){

    title = `🏆 Итоговый зачёт курса (Course Challenge · ${tr.courseUnitRange})`;

    Object.values(tr.data.unitTests).forEach(ut => {

      questions = questions.concat(ut.questions.slice(0, 2));

    });

  } else {

    const ut = ALL_UNIT_TESTS_COMBINED[unitId] || tr.data.unitTests[unitId] || PY_MASTERY.unitTests['1.1'];

    const cleanedTopic = cleanUnitTitle(unitId, ut.title);

    title = `Рубежный зачёт: ${cleanedTopic}`;

    questions = ut.questions;

  }

  const stateKey = tr.key + ':' + unitId;

  if(!unitTestState || unitTestState.stateKey !== stateKey){

    ensureExtendedState();

    const savedUt = state.unitTestDrafts && state.unitTestDrafts[stateKey];

    if(savedUt && typeof savedUt === 'object'){

      unitTestState = {

        stateKey: stateKey,

        unitId: unitId,

        trackKey: tr.key,

        idx: Math.min(Math.max(0, Number(savedUt.idx) || 0), Math.max(0, questions.length - 1)),

        answers: Array.isArray(savedUt.answers) ? savedUt.answers.slice() : [],

        revealed: !!savedUt.revealed,

        finished: !!savedUt.finished

      };

    } else {

      unitTestState = { stateKey: stateKey, unitId: unitId, trackKey: tr.key, idx: 0, answers: [], revealed: false, finished: false };

    }

  }

  // Стартовая модалка «Готовы начать зачёт?» — только на открытии «с нуля»:

  // ни одного ответа, не ретейк, настройка «без модалки» не включена, тест ещё не начат в этой сессии.

  const answeredCount = (unitTestState.answers || []).filter(a => a !== undefined && a !== null).length;

  const isRetake = !isCourse && (state.passedUnitTests || []).includes(unitId);

  const showStartModal = !unitTestState.finished && !unitTestState.started && answeredCount === 0 && !isRetake && !state.utSkipStartModal;

  if(unitTestState.finished){

    const score = questions.filter((q, i) => unitTestState.answers[i] === q.correct).length;

    const pct = Math.round(score / questions.length * 100);

    const passed = pct >= 75;

    const finishedUnitObj = (!isCourse && typeof ALL_UNITS_COMBINED !== 'undefined') ? ALL_UNITS_COMBINED.find(x => x.id === unitId) : null;
    const finishedUnitSum = (finishedUnitObj && typeof getUnitCompletionSummary === 'function') ? getUnitCompletionSummary(finishedUnitObj) : null;
    const remParts = [];
    if(finishedUnitSum && !finishedUnitSum.allMaterialsDone){
      if(finishedUnitSum.remainingNotes > 0) remParts.push(`конспектов: ${finishedUnitSum.remainingNotes}`);
      if(finishedUnitSum.remainingDecks > 0) remParts.push(`колод карточек: ${finishedUnitSum.remainingDecks}`);
      if(finishedUnitSum.remainingTasks > 0) remParts.push(`задач: ${finishedUnitSum.remainingTasks}`);
    }
    const nextUnfinishedSkill = (finishedUnitObj && finishedUnitObj.skills)
      ? finishedUnitObj.skills.find(s => !getSkillCompletionBreakdown(s.id).allMaterialsDone)
      : null;

    let passedStatusMsg = 'Для зачёта нужно набрать не менее 75%.';
    if(passed){
      if(isCourse){
        passedStatusMsg = 'Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.';
      } else if(finishedUnitSum && finishedUnitSum.fullyCompleted){
        passedStatusMsg = 'Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!';
      } else {
        const curPctTxt = finishedUnitSum ? `${finishedUnitSum.unitPct}%` : '20%';
        const remTxt = remParts.length ? ` Осталось закрыть: ${remParts.join(', ')}.` : '';
        passedStatusMsg = `Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${curPctTxt}</b>.${remTxt} 100% появится после прохождения всех материалов темы.`;
      }
    }

    return `

      <div class="container">

        <div class="diag-header-row">

          <a href="#/path" class="back-link">${ICONS.chevronLeft} На Путь</a>

          <div class="topic-badge">${title}</div>

        </div>

        <div class="microstep-card">

          <h1>${passed ? (finishedUnitSum && finishedUnitSum.fullyCompleted ? '👑 Тема освоена на 100%!' : '✓ Рубежный зачёт сдан!') : 'Почти получилось — попробуй ещё раз'}</h1>

          <p style="font-size:1.04rem;line-height:1.55;margin-top:8px;">Результат: <b>${score} из ${questions.length}</b> (${pct}%). ${passedStatusMsg}</p>

          <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;">

            ${passed && nextUnfinishedSkill ? `<a href="#${tr.routePrefix}/skill/${nextUnfinishedSkill.id}" class="btn btn-primary">Допройти материалы темы</a>` : `<a href="#${tr.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}

            <button class="btn btn-ghost" data-ut-restart="${unitId}">Пройти ещё раз</button>

          </div>

        </div>

      </div>`;

  }

  const q = questions[unitTestState.idx];

  const answeredSel = unitTestState.answers[unitTestState.idx];

  const pendingSel = (typeof unitTestState.pending === 'number') ? unitTestState.pending : answeredSel;

  const rev = unitTestState.revealed;

  const optsHTML = q.options.map((opt, i) => {

    let cls = 'quiz-opt';

    if(rev){

      if(i === q.correct) cls += ' quiz-opt--correct';

      else if(i === answeredSel) cls += ' quiz-opt--wrong';

    } else if(i === pendingSel){

      cls += ' quiz-opt--pending';

    }

    return `<button type="button" class="${cls}" data-ut-ans="${i}" ${rev?'disabled':''}>${i+1}. ${formatRichInlineText(opt)}</button>`;

  }).join('');

  return `

    <div class="container">

      <div class="diag-header-row">

        <a href="#/path" class="back-link">${ICONS.chevronLeft} На Путь</a>

        <div style="display:flex;gap:6px;align-items:center;flex-wrap:nowrap;min-width:0;">

          ${(state.passedUnitTests || []).includes(unitId) && !isCourse ? `<span class="topic-badge" style="margin:0;background:var(--moss-soft);border-color:${isLightThemeActive() ? 'rgba(124,58,237,0.36)' : 'rgba(52,211,153,0.4)'};color:var(--moss-deep);white-space:nowrap;">✓ Сдан · ретейк</span>` : ''}

          <div class="topic-badge">${title} · Вопрос ${unitTestState.idx+1} из ${questions.length}</div>

        </div>

      </div>

      <div class="quiz-progress"><div class="quiz-progress__bar" style="width:${Math.round(unitTestState.idx/questions.length*100)}%;"></div></div>

      <div class="microstep-card">

        <h2 style="margin-bottom:16px;">${formatQuizQuestionPromptHTML(q.q)}</h2>

        <div style="display:flex;flex-direction:column;gap:9px;">${optsHTML}</div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;">

          ${unitTestState.idx > 0 ? `<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>` : `<span></span>`}

          ${rev ? `<button type="button" class="btn btn-primary" data-ut-next>${unitTestState.idx+1>=questions.length?'Завершить зачёт':'Следующий вопрос'} ${ICONS.arrowRight}</button>` : (typeof pendingSel === 'number' ? `<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>` : `<span></span>`)}

        </div>

        ${rev && state.utShowExplanations ? `<div class="notice" style="margin-top:14px;">${answeredSel===q.correct?'✓ Верно! ':'✗ Обрати внимание: '}${formatRichInlineText(q.explain)}</div>` : ''}

      </div>

    </div>` + (!showStartModal ? '' : (() => {

      const qn = questions.length;

      const qWord = (qn % 10 === 1 && qn % 100 !== 11) ? 'вопрос' : ([2,3,4].includes(qn % 10) && ![12,13,14].includes(qn % 100)) ? 'вопроса' : 'вопросов';

      return `

    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?">

      <div class="ut-start-card">

        <div class="ut-start-emoji" aria-hidden="true">🧪</div>

        <h2 class="ut-start-title">Готовы начать тест?</h2>

        <p class="ut-start-sub">${qn} ${qWord} · порог 75%</p>

        <button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button>

        <a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>

        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${state.utShowExplanations ? 'true' : 'false'}">

          <span>Показывать разбор после ответа</span>

          <span class="ut-switch ${state.utShowExplanations ? 'ut-switch--on' : ''}" aria-hidden="true"><span class="ut-switch-knob"></span></span>

        </button>

        <button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button>

        <p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p>

      </div>

    </div>`;

    })());

}

/* ================= GLOBAL FLASHCARDS HUB (#/cards) ================= */

const _initCardsPos = (state && state.cardsHubPos && typeof state.cardsHubPos === 'object') ? state.cardsHubPos : {};

const _todayKey = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

// Проверяем актуальность сохранения: если день сменился, сбрасываем завершённость очереди на сегодня

const _isSameDay = (_initCardsPos.savedDate === _todayKey);

function getEffectiveSrsQueueResetAt(){
  const stTs = (typeof state !== 'undefined' && state && Number(state.srsQueueResetAt) > 0) ? Number(state.srsQueueResetAt) : 0;
  return Math.max(stTs, SRS_QUEUE_RESET_EPOCH_TS);
}
window.getEffectiveSrsQueueResetAt = getEffectiveSrsQueueResetAt;

function resetSrsQueueKeepHistory(opts){
  const o = opts || {};
  ensureExtendedState();
  const nowTs = Date.now();
  state.srsQueueResetAt = Math.max(nowTs, (Number(state.srsQueueResetAt) || 0) + 1);
  state.srsSolvedResetAt = state.srsQueueResetAt;
  state.stage1Unit11CardsSeeded = true;
  state.stage1Unit11TasksSeeded = true;
  if(state.readingPositions && typeof state.readingPositions === 'object' && state.readingPositions.cards_hub){
    delete state.readingPositions.cards_hub;
  }
  if(typeof cardsHubState !== 'undefined' && cardsHubState){
    cardsHubState.dueQueue = [];
    cardsHubState.duePos = 0;
    cardsHubState.flipped = false;
    cardsHubState.sprintFinished = false;
    cardsHubState.sprintReviewedCount = 0;
    cardsHubState.reviewedDueMap = {};
  }
  if(typeof window !== 'undefined'){
    window.__dueCardsQueueMemo = null;
    window.__srsStatsMemo = null;
    window.__noteSrsStatsMemo = null;
    window.__srsDailyMemo = null;
    window.__stateRevision = (Number(window.__stateRevision) || 1) + 1;
  }
  saveState(state);
  if(typeof performFullProgressSave === 'function' && !o.silent){
    try{ performFullProgressSave({ silent: true }); }catch(e){}
  }
  if(!o.skipRender && typeof render === 'function') render();
  if(!o.silent && typeof showTactileToast === 'function'){
    showTactileToast('✓ Очередь SRS обнулена. История ответов всех карточек сохранена.');
  }
  return state.srsQueueResetAt;
}
window.resetSrsQueueKeepHistory = resetSrsQueueKeepHistory;

// Фильтр очереди SRS из приватного профиля (например, эшелоны 1 и 2 всегда, остальные — только после прохождения/оценки с srsCutoffTimestamp)
function isDeckAllowedInSrsQueue(deckId, cardKey){
  const p = (typeof window !== 'undefined') ? window.PRIVATE_PROFILE_DATA : null;
  if(!p) return true;
  const ui = (p.ui && typeof p.ui === 'object') ? p.ui : {};
  const allowed = Array.isArray(ui.srsAllowedEchelons)
    ? ui.srsAllowedEchelons
    : (Array.isArray(p.srsAllowedEchelons) ? p.srsAllowedEchelons : [1, 2]);
  if(!allowed.length) return true;
  if(typeof getDeckInterviewTier === 'function' && allowed.includes(getDeckInterviewTier(deckId))){
    return true;
  }
  const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;
  if(cutoffTs > 0 && typeof state !== 'undefined' && state && state.cardSrs){
    if(cardKey){
      const entry = state.cardSrs[cardKey];
      return Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
    }
    const prefix = String(deckId || '') + ':';
    return Object.keys(state.cardSrs).some(k => {
      if(!k.startsWith(prefix)) return false;
      const entry = state.cardSrs[k];
      return Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
    });
  }
  return false;
}

function syncStage1LessonsToSrs(){
  if(typeof state === 'undefined' || !state) return;
  if(state.stage1Unit11CardsSeeded && state.stage1Unit11TasksSeeded) return;
  if(typeof UNITS_BY_ID === 'undefined' || !UNITS_BY_ID || !UNITS_BY_ID['1.1']) return;

  const u11 = UNITS_BY_ID['1.1'];
  const skills = Array.isArray(u11.skills) ? u11.skills : [];
  if(skills.length === 0) return;

  const deckIds = new Set();
  const noteIds = new Set();
  const taskSkillMap = new Map();
  skills.forEach(sk => {
    if(!sk) return;
    (sk.fIds || []).forEach(fid => { if(fid) deckIds.add(fid); });
    (sk.kIds || []).forEach(kid => { if(kid) noteIds.add(kid); });
    (sk.taskIds || []).forEach(tid => {
      if(tid !== undefined && tid !== null && !taskSkillMap.has(String(tid))){
        taskSkillMap.set(String(tid), sk.id || '');
      }
    });
  });

  // Засеваем Юнит 1.1 только если он реально пройден в state (или явно разрешён в профиле)
  const isUnit11Completed = (() => {
    if(Array.isArray(state.passedUnitTests) && state.passedUnitTests.includes('1.1')) return true;
    const mastery = (state.skillMastery && typeof state.skillMastery === 'object') ? state.skillMastery : {};
    if(skills.every(sk => sk && (Number(mastery[sk.id]) || 0) >= 80)) return true;
    const readSet = new Set(Array.isArray(state.readNotes) ? state.readNotes : []);
    if(noteIds.size > 0 && Array.from(noteIds).every(k => readSet.has(k))) return true;
    const revSet = new Set(Array.isArray(state.reviewedDecks) ? state.reviewedDecks : []);
    if(deckIds.size > 0 && Array.from(deckIds).every(d => revSet.has(d))) return true;
    const p = (typeof window !== 'undefined') ? window.PRIVATE_PROFILE_DATA : null;
    const ui = (p && p.ui && typeof p.ui === 'object') ? p.ui : {};
    const forced = Array.isArray(ui.srsSeedCompletedUnits)
      ? ui.srsSeedCompletedUnits
      : (Array.isArray(p && p.srsSeedCompletedUnits) ? p.srsSeedCompletedUnits : null);
    if(forced && forced.includes('1.1')) return true;
    return false;
  })();
  if(!isUnit11Completed) return;

  if(!state.cardSrs || typeof state.cardSrs !== 'object') state.cardSrs = {};
  if(!state.taskSrs || typeof state.taskSrs !== 'object') state.taskSrs = {};

  const resetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;
  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const freshTs = Math.max(Date.now(), resetAt + 1);
  let changed = false;

  // 1. Карточки Юнита 1.1 (все колоды первого урока)
  if(!state.stage1Unit11CardsSeeded && typeof ALL_DECKS_COMBINED !== 'undefined' && ALL_DECKS_COMBINED && Object.keys(ALL_DECKS_COMBINED).length > 0){
    deckIds.forEach(did => {
      const deck = ALL_DECKS_COMBINED[did];
      if(!deck || !Array.isArray(deck.cards) || deck.cards.length === 0) return;
      deck.cards.forEach((_c, idx) => {
        const ck = did + ':' + idx;
        const cur = state.cardSrs[ck];
        if(!cur){
          state.cardSrs[ck] = {
            reps: 0,
            interval: 0,
            ease: 2.5,
            lapses: 0,
            lastReview: null,
            dueDate: today,
            lastGrade: 0,
            reviewedAt: freshTs
          };
          changed = true;
        } else if((Number(cur.reviewedAt) || 0) < resetAt && cur.lastReview !== today){
          state.cardSrs[ck] = Object.assign({}, cur, {
            dueDate: today,
            reviewedAt: freshTs
          });
          changed = true;
        }
      });
    });
    state.stage1Unit11CardsSeeded = true;
  }

  // 2. Задачи Юнита 1.1 (все задачи первого урока — не ждём асинхронный tasks_bundle.js)
  if(!state.stage1Unit11TasksSeeded && taskSkillMap.size > 0){
    const tasksMap = (typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID) ? IDE_TASKS_BY_ID : {};
    taskSkillMap.forEach((skId, tidStr) => {
      const tObj = tasksMap[Number(tidStr)] || null;
      const cur = state.taskSrs[tidStr];
      if(!cur){
        state.taskSrs[tidStr] = {
          interval: 1,
          ease: 2.5,
          reps: 0,
          lapses: 0,
          due: today,
          lastReviewed: null,
          reviewedAt: freshTs,
          lastOutcome: 'good',
          neededHelp: false,
          skillId: skId || (tObj && tObj.skillId) || ''
        };
        changed = true;
      } else if((Number(cur.reviewedAt) || 0) < resetAt && cur.lastReviewed !== today){
        state.taskSrs[tidStr] = Object.assign({}, cur, {
          due: today,
          reviewedAt: freshTs,
          skillId: cur.skillId || skId || (tObj && tObj.skillId) || ''
        });
        changed = true;
      }
    });
    state.stage1Unit11TasksSeeded = true;
  }

  if(changed){
    if(typeof window !== 'undefined'){
      window.__dueCardsQueueMemo = null;
      window.__srsStatsMemo = null;
      window.__srsDailyMemo = null;
      window.__thermoCooldownMemo = null;
    }
    if(typeof saveState === 'function'){
      try { saveState(state); } catch(_e){}
    }
  }
}
window.syncStage1LessonsToSrs = syncStage1LessonsToSrs;

function isNoteAllowedInSrsQueue(noteId){
  const _errEntry = (typeof state !== 'undefined' && state.noteSrs) ? state.noteSrs[noteId] : null;
  const _resetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;
  if(_resetAt > 0){
    const _noteTs = _errEntry ? Math.max(Number(_errEntry.reviewedAt) || 0, Number(_errEntry.lastSignalAt) || 0) : 0;
    if(_noteTs < _resetAt) return false;
  }
  if(typeof hasNoteErrorTrigger === 'function' && hasNoteErrorTrigger(_errEntry)) return true;
  if(_errEntry && _errEntry.skipNotesReview === true) return false;
  const p = (typeof window !== 'undefined') ? window.PRIVATE_PROFILE_DATA : null;
  if(!p) return true;
  const ui = (p.ui && typeof p.ui === 'object') ? p.ui : {};
  const allowed = Array.isArray(ui.noteSrsAllowedEchelons)
    ? ui.noteSrsAllowedEchelons
    : (Array.isArray(p.noteSrsAllowedEchelons) ? p.noteSrsAllowedEchelons : [1, 2]);
  if(!allowed.length) return true;
  if(!window.__noteTierCache) window.__noteTierCache = {};
  let tier = window.__noteTierCache[noteId];
  if(typeof tier === 'undefined'){
    tier = null;
    if(typeof HR_NOTES !== 'undefined' && Array.isArray(HR_NOTES) && HR_NOTES.some(note => note && note.id === noteId)){
      tier = 1;
    } else {
      const skills = new Map();
      const addSkill = sk => {
        if(sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId) && sk.id) skills.set(sk.id, sk);
      };
      if(typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID){
        Object.keys(PY_SKILLS_BY_ID).forEach(id => addSkill(PY_SKILLS_BY_ID[id]));
      }
      if(typeof ALL_UNITS_COMBINED !== 'undefined' && Array.isArray(ALL_UNITS_COMBINED)){
        ALL_UNITS_COMBINED.forEach(unit => (unit && Array.isArray(unit.skills) ? unit.skills : []).forEach(addSkill));
      }
      const tiers = Array.from(skills.values()).map(sk => getEffectiveSkillTier(sk.id));
      tier = tiers.length ? Math.min(...tiers) : null;
    }
    window.__noteTierCache[noteId] = tier;
  }
  if(tier === null) return false;
  if(allowed.includes(tier)) return true;
  const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;
  const entry = (typeof state !== 'undefined' && state.noteSrs) ? state.noteSrs[noteId] : null;
  return cutoffTs > 0 && Boolean(entry && Number(entry.reviewedAt) >= cutoffTs);
}

const _initCardsResetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;
const _rawDueQueue = (_isSameDay && Array.isArray(_initCardsPos.dueQueue) && _initCardsPos.dueQueue.length > 0 && !_initCardsPos.completed && (Number(_initCardsPos.updatedAt) || 0) >= _initCardsResetAt)

  ? (function(){

      const seen = new Set();

      const srsMap = (state && state.cardSrs) || {};

      return _initCardsPos.dueQueue.filter(item => {

        if(!item || typeof item.deckId !== 'string' || typeof item.cardIdx !== 'number') return false;

        if(!isDeckAllowedInSrsQueue(item.deckId, item.deckId + ':' + item.cardIdx)) return false;

        if(!ALL_DECKS_COMBINED[item.deckId] || !ALL_DECKS_COMBINED[item.deckId].cards || !ALL_DECKS_COMBINED[item.deckId].cards[item.cardIdx]) return false;

        const ck = item.deckId + ':' + item.cardIdx;

        if(seen.has(ck)) return false;

        seen.add(ck);

        const srsEntry = srsMap[ck];

        if(srsEntry && srsEntry.lastReview === _todayKey) return false;

        return true;

      });

    })()

  : [];

const _hasDrainedSavedQueue = Boolean(_isSameDay && Array.isArray(_initCardsPos.dueQueue) && _initCardsPos.dueQueue.length > 0 && _rawDueQueue.length === 0);

const _savedDueQueue = _rawDueQueue;

const _initReviewedDue = {};
if(_isSameDay && Array.isArray(_savedDueQueue)){
  _savedDueQueue.forEach((item, idx) => {
    if(item && (item.reviewed === true || item.answered === true)){
      _initReviewedDue[idx] = true;
    }
  });
}

const _initReviewedCard = {};

let cardsHubState = {

  hubTab: _initCardsPos.hubTab === 'notes' ? 'notes' : 'cards',

  echelonFilter: _initCardsPos.echelonFilter || 'all',

  unitFilter: _initCardsPos.unitFilter || 'all',

  deckId: (typeof _initCardsPos.deckId === 'string' && ALL_DECKS_COMBINED[_initCardsPos.deckId]) ? _initCardsPos.deckId : 'Ф-001',

  cardIdx: typeof _initCardsPos.cardIdx === 'number' ? _initCardsPos.cardIdx : 0,

  flipped: !!_initCardsPos.flipped,

  rescueCardKey: null,

  completed: _isSameDay ? (!!_initCardsPos.completed || _hasDrainedSavedQueue) : false,

  dueMode: _initCardsPos.dueMode !== false,

  dueQueue: _savedDueQueue,

  // _savedDueQueue уже очищен от всех повторённых сегодня карточек, поэтому стартуем строго с индекса 0
  duePos: 0,

  reviewedDueIndices: _initReviewedDue,

  reviewedCardIndices: _initReviewedCard,

  reviewedNoteSteps: (_isSameDay && _initCardsPos.reviewedNoteSteps && typeof _initCardsPos.reviewedNoteSteps === 'object') ? Object.assign({}, _initCardsPos.reviewedNoteSteps) : {},

  notePos: typeof _initCardsPos.notePos === 'number' ? _initCardsPos.notePos : 0,

  noteStepIdx: typeof _initCardsPos.noteStepIdx === 'number' ? _initCardsPos.noteStepIdx : 0,

  noteFullMode: !!_initCardsPos.noteFullMode,

  forcedNoteId: _initCardsPos.forcedNoteId || null,

  forcedCardKey: _initCardsPos.forcedCardKey || null,

  savedDate: _todayKey,

  hubDoneToday: (function(){
    const savedHubDone = (_isSameDay && typeof _initCardsPos.hubDoneToday === 'number') ? _initCardsPos.hubDoneToday : 0;
    const repeatedTodayCount = Object.values((state && state.cardSrs) || {}).filter(it =>
      it && it.lastReview === _todayKey && it.syncedFrom !== 'interview' && ((Number(it.reps) || 0) >= 2 || (Number(it.lapses) || 0) >= 1)
    ).length;
    return Math.max(savedHubDone, repeatedTodayCount);
  })(),

  sprintNum: (_isSameDay && typeof _initCardsPos.sprintNum === 'number') ? _initCardsPos.sprintNum : 1,

  sprintStep: (_isSameDay && typeof _initCardsPos.sprintStep === 'number') ? Math.max(0, Math.min(14, _initCardsPos.sprintStep)) : 0,

  sprintStartPos: (_isSameDay && !_initCardsPos.sprintFinished && typeof _initCardsPos.sprintStep === 'number') ? -Math.max(0, Math.min(14, _initCardsPos.sprintStep)) : 0,

  sprintFinished: (_isSameDay && !!_initCardsPos.sprintFinished),

  sprintPhase: (_isSameDay && typeof _initCardsPos.sprintPhase === 'string') ? _initCardsPos.sprintPhase : null

};

window.cardsHubState = cardsHubState;

function saveCardsHubPosState(){

  ensureExtendedState();

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

  const isDone = !!cardsHubState.completed;

  state.cardsHubPos = {

    hubTab: cardsHubState.hubTab === 'notes' ? 'notes' : 'cards',

    echelonFilter: cardsHubState.echelonFilter || 'all',

    unitFilter: cardsHubState.unitFilter || 'all',

    deckId: cardsHubState.deckId || 'Ф-001',

    cardIdx: cardsHubState.cardIdx || 0,

    flipped: !!cardsHubState.flipped,

    completed: isDone,

    dueMode: cardsHubState.dueMode !== false,

    duePos: isDone ? 0 : (cardsHubState.duePos || 0),

    reviewedDueIndices: cardsHubState.reviewedDueIndices || {},

    reviewedCardIndices: cardsHubState.reviewedCardIndices || {},

    reviewedNoteSteps: cardsHubState.reviewedNoteSteps || {},

    dueQueue: (isDone || !Array.isArray(cardsHubState.dueQueue))

      ? []

      : cardsHubState.dueQueue,

    notePos: cardsHubState.notePos || 0,

    noteStepIdx: cardsHubState.noteStepIdx || 0,

    noteFullMode: !!cardsHubState.noteFullMode,

    forcedNoteId: cardsHubState.forcedNoteId || null,

    forcedCardKey: cardsHubState.forcedCardKey || null,

    sprintNum: cardsHubState.sprintNum || 1,

    hubDoneToday: cardsHubState.hubDoneToday || 0,

    sprintStep: cardsHubState.sprintStep || 0,

    sprintStartPos: (typeof cardsHubState.sprintStartPos === 'number' && !isNaN(cardsHubState.sprintStartPos)) ? cardsHubState.sprintStartPos : 0,

    sprintFinished: !!cardsHubState.sprintFinished,

    sprintPhase: cardsHubState.sprintPhase || null,

    savedDate: today,

    updatedAt: Date.now()

  };

  saveState(state);

}

function collectDueCardsQueue(){

  ensureExtendedState();

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

  const p = (typeof window !== 'undefined') ? window.PRIVATE_PROFILE_DATA : null;

  const ui = (p && p.ui && typeof p.ui === 'object') ? p.ui : {};

  const cutoffTs = Number((p && p.srsCutoffTimestamp) || ui.srsCutoffTimestamp) || 0;

  const resetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;

  const memoKey = (window.__stateRevision || 1) + ':' + today + ':v4:' + cutoffTs + ':' + resetAt;

  if(window.__dueCardsQueueMemo && window.__dueCardsQueueMemo.key === memoKey){

    return window.__dueCardsQueueMemo.val.slice();

  }

  if(typeof syncStage1LessonsToSrs === 'function') syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};

  const ratings = state.cardRatings || {};

  const queue = [];

  const seen = new Set();

  // 1. Карточки с наступившим сроком по календарю SRS (dueDate <= today)

  Object.keys(srsMap).forEach(k => {

    const item = srsMap[k];

    if(item && item.dueDate && item.dueDate <= today){

      if(resetAt > 0 && (Number(item.reviewedAt) || 0) < resetAt) return;

      // Карточки, уже повторённые сегодня, пропускаются до следующей даты
      if(item.lastReview === today) return;

      const parts = k.split(':');

      const did = parts[0];

      const cIdx = parseInt(parts[1], 10);

      if(isDeckAllowedInSrsQueue(did, k) && ALL_DECKS_COMBINED[did] && ALL_DECKS_COMBINED[did].cards && ALL_DECKS_COMBINED[did].cards[cIdx]){

        queue.push({ deckId: did, cardIdx: cIdx, dueDate: item.dueDate, rating: Number(ratings[k]) || 0 });

        seen.add(k);

      }

    }

  });

  // 2. Карточки со слабыми оценками (1..2), ещё не имеющие расписания в cardSrs

  Object.keys(ratings).forEach(k => {

    const r = Number(ratings[k]);

    if(r >= 1 && r <= 2 && !seen.has(k)){

      const srsEntry = srsMap[k];

      if(resetAt > 0 && (!srsEntry || (Number(srsEntry.reviewedAt) || 0) < resetAt)) return;

      if(srsEntry && srsEntry.dueDate) return;

      if(srsEntry && srsEntry.lastReview === today) return;

      const parts = k.split(':');

      const did = parts[0];

      const cIdx = parseInt(parts[1], 10);

      if(isDeckAllowedInSrsQueue(did, k) && ALL_DECKS_COMBINED[did] && ALL_DECKS_COMBINED[did].cards && ALL_DECKS_COMBINED[did].cards[cIdx]){

        queue.push({ deckId: did, cardIdx: cIdx, dueDate: null, rating: r });

        seen.add(k);

      }

    }

  });

  // 3. Новые карточки из обновлённых уже пройденных колод (reviewedDecks), которых ещё нет в cardSrs/cardRatings

  (state.reviewedDecks || []).forEach(did => {

    if(typeof did !== 'string' || !isDeckAllowedInSrsQueue(did) || !ALL_DECKS_COMBINED[did] || !Array.isArray(ALL_DECKS_COMBINED[did].cards)) return;

    if(resetAt > 0){
      const deckPrefix = did + ':';
      const hasFreshReview = Object.keys(srsMap).some(k => k.startsWith(deckPrefix) && (Number(srsMap[k] && srsMap[k].reviewedAt) || 0) >= resetAt);
      if(!hasFreshReview) return;
    }

    ALL_DECKS_COMBINED[did].cards.forEach((cardObj, cIdx) => {

      if(!cardObj) return;

      const k = did + ':' + cIdx;

      if(seen.has(k)) return;

      if(srsMap[k] || Number(ratings[k]) > 0) return;

      queue.push({ deckId: did, cardIdx: cIdx, dueDate: null, rating: 0, isNewInUpdatedDeck: true });

      seen.add(k);

    });

  });

  // Сортировка: сначала самые просроченные по дате, затем слабые нерасписанные карточки

  queue.sort((a, b) => {

    const aHasDate = !!a.dueDate;

    const bHasDate = !!b.dueDate;

    if(aHasDate && bHasDate) return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;

    if(aHasDate && !bHasDate) return -1;

    if(!aHasDate && bHasDate) return 1;

    return (a.rating || 0) - (b.rating || 0);

  });

  window.__dueCardsQueueMemo = { key: memoKey, val: queue };

  return queue.slice();

}

window.collectDueCardsQueue = collectDueCardsQueue;

function collectDueNotesQueue(){

  if(typeof getNoteSpacedRepetitionStats !== 'function') return [];

  const stats = getNoteSpacedRepetitionStats();

  const dueQueue = (stats.dueNotes || []).filter(item => item && isNoteAllowedInSrsQueue(item.noteId));

  const forcedId = (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.forcedNoteId && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]) ? cardsHubState.forcedNoteId : null;

  if(forcedId){

    return [Object.assign({}, (typeof getNoteSrsInfo === 'function' ? getNoteSrsInfo(forcedId) : null) || { noteId: forcedId, step: 0, interval: 1, nextInterval: 3, jumpInterval: 7, isDue: true }, {

      title: (ALL_NOTES_COMBINED[forcedId].title || forcedId).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim(),

      noteObj: ALL_NOTES_COMBINED[forcedId]

    })];

  }

  return dueQueue;

}

window.collectDueNotesQueue = collectDueNotesQueue;

// ================= SRS DAILY PROGRESS & RATING DOCK HELPERS =================

function getSrsDailyProgressData(){

  ensureExtendedState();

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const ideReadyFlag = (typeof window !== 'undefined' && window.__IDE_TASKS_READY__) ? '1' : '0';
  const memoKey = (window.__stateRevision || 1) + ':' + today + ':' + ideReadyFlag;
  if(window.__srsDailyMemo && window.__srsDailyMemo.key === memoKey){
    return window.__srsDailyMemo.val;
  }

  // Карточки, повторённые сегодня:
  let cardsDoneToday = 0;
  if(state.cardSrs && typeof state.cardSrs === 'object'){
    Object.values(state.cardSrs).forEach(item => {
      if(item && item.lastReview === today) cardsDoneToday++;
    });
  }

  // Конспекты, повторённые сегодня:
  let notesDoneToday = 0;
  if(state.noteSrs && typeof state.noteSrs === 'object'){
    Object.keys(state.noteSrs).forEach(noteId => {
      const item = state.noteSrs[noteId];
      if(isNoteAllowedInSrsQueue(noteId) && item && (item.lastReview === today || item.lastXpDate === today)) notesDoneToday++;
    });
  }

  // Практика (Zen IDE), повторённая и доступная сегодня:
  const pracStats = (typeof getPracticeSrsStats === 'function')
    ? getPracticeSrsStats('all')
    : { availableToday: 0, totalDue: 0, neededHelpCount: 0, reviewedToday: 0, dailyLimit: 0, scheduledCount: 0 };
  const practiceDoneToday = Math.max(0, Number(pracStats.reviewedToday) || 0);
  const practiceDueRemaining = Math.max(0, Number(pracStats.availableToday) || 0);

  const cardStats = (typeof getSpacedRepetitionStats === 'function') ? getSpacedRepetitionStats() : { dueTodayCardsCount: 0 };
  const noteStats = (typeof getNoteSpacedRepetitionStats === 'function') ? getNoteSpacedRepetitionStats() : { dueCount: 0 };

  const cardsDueRemaining = Math.max(0, Number(cardStats.dueTodayCardsCount) || 0);
  const notesDueRemaining = Math.max(0, Number(noteStats.dueCount) || 0);

  const totalDoneToday = practiceDoneToday + cardsDoneToday + notesDoneToday;
  const totalDueRemaining = practiceDueRemaining + cardsDueRemaining + notesDueRemaining;
  const totalTargetToday = totalDoneToday + totalDueRemaining;

  let pct = 0;
  let isComplete = false;
  if(totalDueRemaining === 0){
    pct = 100;
    isComplete = true;
  } else if(totalTargetToday > 0){
    pct = Math.min(99, Math.round((totalDoneToday / totalTargetToday) * 100));
    isComplete = false;
  } else {
    pct = 0;
    isComplete = false;
  }

  const resObj = {
    today,
    practiceDoneToday,
    practiceDueRemaining,
    practiceTotalDue: Math.max(0, Number(pracStats.totalDue) || 0),
    practiceNeededHelp: Math.max(0, Number(pracStats.neededHelpCount) || 0),
    practiceDailyLimit: Math.max(0, Number(pracStats.dailyLimit) || 0),
    practiceScheduledCount: Math.max(0, Number(pracStats.scheduledCount) || 0),
    cardsDoneToday,
    notesDoneToday,
    cardsDueRemaining,
    notesDueRemaining,
    totalDoneToday,
    totalDueRemaining,
    totalTargetToday,
    pct,
    isComplete
  };
  window.__srsDailyMemo = { key: memoKey, val: resObj };
  return resObj;

}

window.getSrsDailyProgressData = getSrsDailyProgressData;

// Единый приоритет потоков интервалки: Практика -> Карточки -> Конспекты
function getNextSrsStream(excludeKey){
  const d = getSrsDailyProgressData();
  const streams = [
    {
      key: 'practice',
      href: '#/practice-review',
      count: d.practiceDueRemaining,
      done: d.practiceDoneToday,
      cta: d.practiceDoneToday > 0 ? 'Продолжить практику' : 'Начать практику',
      nextLabel: 'Перейти к практике'
    },
    {
      key: 'cards',
      href: '#/cards',
      count: d.cardsDueRemaining,
      done: d.cardsDoneToday,
      cta: d.cardsDoneToday > 0 ? 'Продолжить карточки' : 'Начать карточки',
      nextLabel: 'Перейти к карточкам'
    },
    {
      key: 'notes',
      href: '#/notes-review',
      count: d.notesDueRemaining,
      done: d.notesDoneToday,
      cta: d.notesDoneToday > 0 ? 'Продолжить конспекты' : 'Начать конспекты',
      nextLabel: 'Перейти к конспектам'
    }
  ];
  return streams.find(s => s.key !== excludeKey && s.count > 0) || null;
}
window.getNextSrsStream = getNextSrsStream;

// Прогноз ближайших повторений на завтра (и ближайшую дату, если завтра пусто)
function getSrsTomorrowForecast(){
  ensureExtendedState();
  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const tomorrow = (typeof addDaysToIsoKey === 'function') ? addDaysToIsoKey(today, 1) : today;
  const resetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;

  let tmrPractice = 0;
  let tmrCards = 0;
  let tmrNotes = 0;
  let earliestDate = '';
  const dateBuckets = Object.create(null);

  function addBucket(isoDate, kind){
    if(!isoDate || isoDate <= today) return;
    if(!earliestDate || isoDate < earliestDate) earliestDate = isoDate;
    if(!dateBuckets[isoDate]) dateBuckets[isoDate] = { practice: 0, cards: 0, notes: 0 };
    dateBuckets[isoDate][kind] += 1;
    if(isoDate === tomorrow){
      if(kind === 'practice') tmrPractice += 1;
      else if(kind === 'cards') tmrCards += 1;
      else if(kind === 'notes') tmrNotes += 1;
    }
  }

  // Практика (включая перенесённые по дневному лимиту задачи)
  const taskSrs = (state.taskSrs && typeof state.taskSrs === 'object') ? state.taskSrs : {};
  Object.keys(taskSrs).forEach(tidStr => {
    const entry = taskSrs[tidStr];
    const task = (typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID) ? IDE_TASKS_BY_ID[Number(tidStr)] : null;
    if(!entry || !task) return;
    if(typeof isTaskAllowedInSrsQueue === 'function' && !isTaskAllowedInSrsQueue(task, entry)) return;
    const due = String(entry.due || '');
    if(due > today) addBucket(due, 'practice');
  });

  // Карточки
  const cardSrs = (state.cardSrs && typeof state.cardSrs === 'object') ? state.cardSrs : {};
  Object.keys(cardSrs).forEach(ck => {
    const entry = cardSrs[ck];
    if(!entry) return;
    if(resetAt > 0 && (Number(entry.reviewedAt) || 0) < resetAt) return;
    const deckId = ck.split(':')[0];
    if(typeof isDeckAllowedInSrsQueue === 'function' && !isDeckAllowedInSrsQueue(deckId, ck)) return;
    const due = String(entry.dueDate || '');
    if(due > today) addBucket(due, 'cards');
  });

  // Конспекты
  const noteStats = (typeof getNoteSpacedRepetitionStats === 'function') ? getNoteSpacedRepetitionStats() : { scheduledNotes: [] };
  (noteStats.scheduledNotes || []).forEach(item => {
    const due = String((item && item.dueDate) || '');
    if(due > today) addBucket(due, 'notes');
  });

  const tmrTotal = tmrPractice + tmrCards + tmrNotes;
  const earliestBucket = earliestDate ? dateBuckets[earliestDate] : null;
  return {
    tomorrow,
    tmrPractice,
    tmrCards,
    tmrNotes,
    tmrTotal,
    earliestDate,
    earliestBucket
  };
}
window.getSrsTomorrowForecast = getSrsTomorrowForecast;

function _srsPlural(n, one, few, many){
  if(typeof pluralizeRu === 'function') return pluralizeRu(n, one, few, many);
  const abs = Math.abs(Number(n) || 0) % 100;
  const rem = abs % 10;
  if(abs >= 11 && abs <= 19) return many;
  if(rem === 1) return one;
  if(rem >= 2 && rem <= 4) return few;
  return many;
}

function _formatForecastSummary(bucket){
  if(!bucket) return '';
  const parts = [];
  if(bucket.practice > 0) parts.push(`${bucket.practice} ${_srsPlural(bucket.practice, 'задача', 'задачи', 'задач')}`);
  if(bucket.cards > 0) parts.push(`${bucket.cards} ${_srsPlural(bucket.cards, 'карточка', 'карточки', 'карточек')}`);
  if(bucket.notes > 0) parts.push(`${bucket.notes} ${_srsPlural(bucket.notes, 'конспект', 'конспекта', 'конспектов')}`);
  return parts.join(' · ');
}

function viewSrsToday(){
  ensureExtendedState();
  if(typeof syncStage1LessonsToSrs === 'function') syncStage1LessonsToSrs();

  // Если задачи практики ещё не подгружены, запускаем ленивую загрузку, чтобы счётчик практики был точным
  if(!window.__IDE_TASKS_READY__ && typeof ensureIdeTasksLoaded === 'function' && !window.__srsTodayTasksLoading){
    const hasTaskSrs = state.taskSrs && Object.keys(state.taskSrs).length > 0;
    const hasSolvedIde = state.solvedIdeTasks && Object.keys(state.solvedIdeTasks).length > 0;
    if(hasTaskSrs || hasSolvedIde){
      window.__srsTodayTasksLoading = true;
      ensureIdeTasksLoaded().then(() => {
        window.__srsTodayTasksLoading = false;
        window.__srsDailyMemo = null;
        if(typeof renderNav === 'function') renderNav();
        if(typeof render === 'function') render();
      }).catch(() => {
        window.__srsTodayTasksLoading = false;
      });
    }
  }

  const daily = getSrsDailyProgressData();
  const nextStream = getNextSrsStream(null);
  const hero = (typeof getDominantHeroCardData === 'function') ? getDominantHeroCardData() : null;
  const nextLessonHref = (hero && hero.lessonDirectRoute) ? hero.lessonDirectRoute : '#/path';

  const hasAnySrsHistory = Boolean(
    daily.totalTargetToday > 0 ||
    (state.cardSrs && Object.keys(state.cardSrs).length > 0) ||
    (state.noteSrs && Object.keys(state.noteSrs).length > 0) ||
    (state.taskSrs && Object.keys(state.taskSrs).length > 0) ||
    (state.readNotes && state.readNotes.length > 0) ||
    (state.reviewedDecks && state.reviewedDecks.length > 0)
  );

  const cdData = (typeof getThermodynamicCooldownData === 'function') ? getThermodynamicCooldownData() : { pct: 100 };
  const baseHeat = Math.max(0, Math.min(100, Number(cdData.pct) || 0));
  const sessionRatio = daily.totalTargetToday > 0 ? Math.min(1, Math.max(0, daily.totalDoneToday / daily.totalTargetToday)) : 1;
  const currentHeatPct = (daily.totalDueRemaining === 0) ? 100 : Math.round(baseHeat + (100 - baseHeat) * sessionRatio);
  const fillWidth = daily.totalTargetToday > 0 ? Math.max(6, Math.min(100, daily.pct)) : 100;
  const thermo = (typeof getThermodynamicProgressStyle === 'function')
    ? getThermodynamicProgressStyle(currentHeatPct)
    : { bg: 'linear-gradient(90deg, #059669 0%, #34d399 100%)', title: `Прогресс дня: ${daily.pct}%` };

  // 1. Новичок: нет ещё пройденных тем и истории SRS
  if(!hasAnySrsHistory){
    return `
      <div class="srs-today-wrap">
        <div class="srs-today-head">
          <div>
            <div class="srs-today-eyebrow"><span class="srs-live-status-dot"></span><span>Интервальное повторение</span></div>
            <h1 class="srs-today-title">План на день</h1>
          </div>
        </div>
        <div class="prac-review-card" style="margin-top:8px;">
          <div class="prac-review-spark" aria-hidden="true">✨</div>
          <h2 class="prac-review-card-h2">Очередь наполнится после первого урока</h2>
          <p class="prac-review-card-p">Пройдите первый конспект, колоду карточек и задачу – платформа сама распределит повторения по оптимальному графику.</p>
          <a href="${nextLessonHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta srs-today-cta-btn">Начать первый урок</a>
        </div>
      </div>
    `;
  }

  // 2. Дзен-состояние: все 3 очереди на сегодня закрыты
  if(daily.totalDueRemaining === 0){
    const fc = getSrsTomorrowForecast();
    const carriedOverPractice = (daily.practiceTotalDue > 0 && daily.practiceDailyLimit > 0) ? daily.practiceTotalDue : 0;
    const tmrBucket = {
      practice: fc.tmrPractice + carriedOverPractice,
      cards: fc.tmrCards,
      notes: fc.tmrNotes
    };
    const tmrSummary = _formatForecastSummary(tmrBucket);
    let forecastText = 'Ближайшие дни свободны – можно спокойно идти вперёд по Пути.';
    if(tmrSummary){
      forecastText = `Завтра по графику: <b>${escapeHtmlStr(tmrSummary)}</b>`;
    } else if(fc.earliestDate && fc.earliestBucket){
      const dParts = fc.earliestDate.split('-');
      const dLabel = dParts.length === 3 ? `${dParts[2]}.${dParts[1]}` : fc.earliestDate;
      const eSummary = _formatForecastSummary(fc.earliestBucket);
      if(eSummary){
        forecastText = `Ближайшее повторение ${dLabel}: <b>${escapeHtmlStr(eSummary)}</b>`;
      }
    }

    const summaryPills = [];
    if(daily.practiceDoneToday > 0){
      summaryPills.push(`<span class="prac-review-pill">Практика: <b>${daily.practiceDoneToday}</b></span>`);
    }
    if(daily.cardsDoneToday > 0){
      summaryPills.push(`<span class="prac-review-pill">Карточки: <b>${daily.cardsDoneToday}</b></span>`);
    }
    if(daily.notesDoneToday > 0){
      summaryPills.push(`<span class="prac-review-pill">Конспекты: <b>${daily.notesDoneToday}</b></span>`);
    }
    summaryPills.push(`<span class="prac-review-pill">🔥 Стрик: <b>${state.streak || 1} дн</b></span>`);

    return `
      <div class="srs-today-wrap">
        <div class="srs-today-head">
          <div>
            <div class="srs-today-eyebrow"><span class="srs-live-status-dot"></span><span>Интервальное повторение · сегодня</span></div>
            <h1 class="srs-today-title">План на день</h1>
          </div>
          ${daily.totalDoneToday > 0 ? `
          <div class="srs-today-tally">
            <div class="srs-today-tally__num">${daily.totalDoneToday} / ${daily.totalDoneToday}</div>
            <div class="srs-today-tally__sub">закрыто за день</div>
          </div>` : ''}
        </div>
        <div class="srs-today-track" title="Все повторения на сегодня выполнены">
          <div class="srs-today-fill" style="width:100%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;"></div>
        </div>
        <div class="prac-review-card">
          <div class="prac-review-spark" aria-hidden="true">✨</div>
          <h2 class="prac-review-card-h2">На сегодня всё повторено</h2>
          <p class="prac-review-card-p">Практика, карточки и конспекты на текущий день закрыты. Память в тонусе – можно двигаться к новым темам.</p>
          <div class="prac-review-pills">${summaryPills.join('')}</div>
          <div class="srs-today-forecast">${forecastText}</div>
          <a href="${nextLessonHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta srs-today-cta-btn">К следующему уроку на Пути</a>
          <div class="srs-today-zen-links">
            <a href="#/practice-review" class="srs-today-zen-link">Практика</a>
            <a href="#/cards" class="srs-today-zen-link">Карточки</a>
            <a href="#/notes-review" class="srs-today-zen-link">Конспекты</a>
          </div>
        </div>
      </div>
    `;
  }

  // 3. Активный план дня (Вариант A): 3 карточки потоков + 1 главная кнопка
  const pracDesc = daily.practiceDueRemaining > 0
    ? (() => {
        const parts = [`${daily.practiceDueRemaining} ${_srsPlural(daily.practiceDueRemaining, 'задача', 'задачи', 'задач')} в Zen IDE`];
        if(daily.practiceNeededHelp > 0){
          parts.push(`${daily.practiceNeededHelp} ${_srsPlural(daily.practiceNeededHelp, 'контрольная', 'контрольные', 'контрольных')}`);
        } else if(daily.practiceDoneToday > 0){
          parts.push(`${daily.practiceDoneToday} сделано`);
        }
        return parts.join(' · ');
      })()
    : (daily.practiceDoneToday > 0 ? `Выполнено сегодня: ${daily.practiceDoneToday}` : 'На сегодня задач нет');

  const cardsSprintsLeft = daily.cardsDueRemaining > 0 ? Math.max(1, Math.ceil(daily.cardsDueRemaining / 15)) : 0;
  const cardsDesc = daily.cardsDueRemaining > 0
    ? (() => {
        const parts = [];
        if(daily.cardsDoneToday > 0) parts.push(`${daily.cardsDoneToday} пройдено`);
        parts.push(`${cardsSprintsLeft} ${_srsPlural(cardsSprintsLeft, 'спринт', 'спринта', 'спринтов')}`);
        return parts.join(' · ');
      })()
    : (daily.cardsDoneToday > 0 ? `Пройдено сегодня: ${daily.cardsDoneToday}` : 'На сегодня карточек нет');

  const notesDesc = daily.notesDueRemaining > 0
    ? `${daily.notesDueRemaining} ${_srsPlural(daily.notesDueRemaining, 'тема', 'темы', 'тем')} на закреплении`
    : (daily.notesDoneToday > 0 ? `Закреплено сегодня: ${daily.notesDoneToday}` : 'Разбор ошибок не требуется');

  const pracBadge = daily.practiceDueRemaining > 0
    ? `<span class="srs-today-badge srs-today-badge--practice">${daily.practiceDueRemaining}</span>`
    : `<span class="srs-today-badge srs-today-badge--done">Готово</span>`;
  const cardsBadge = daily.cardsDueRemaining > 0
    ? `<span class="srs-today-badge srs-today-badge--cards">${daily.cardsDueRemaining}</span>`
    : `<span class="srs-today-badge srs-today-badge--done">Готово</span>`;
  const notesBadge = daily.notesDueRemaining > 0
    ? `<span class="srs-today-badge srs-today-badge--notes">${daily.notesDueRemaining}</span>`
    : `<span class="srs-today-badge srs-today-badge--done">Готово</span>`;

  const ctaHref = nextStream ? nextStream.href : nextLessonHref;
  const ctaText = nextStream ? nextStream.cta : 'К следующему уроку на Пути';

  return `
    <div class="srs-today-wrap">
      <div class="srs-today-head">
        <div>
          <div class="srs-today-eyebrow"><span class="srs-live-status-dot"></span><span>Интервальное повторение · сегодня</span></div>
          <h1 class="srs-today-title">План на день</h1>
        </div>
        <div class="srs-today-tally">
          <div class="srs-today-tally__num">${daily.totalDoneToday} / ${daily.totalTargetToday}</div>
          <div class="srs-today-tally__sub">закрыто за день</div>
        </div>
      </div>

      <div class="srs-today-track" title="${escapeHtmlStr(thermo.title)}">
        <div class="srs-today-fill" style="width:${fillWidth}%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;"></div>
      </div>

      <div class="srs-today-grid">
        <a href="#/practice-review" class="srs-today-card srs-today-card--practice ${daily.practiceDueRemaining === 0 ? 'is-done' : ''}">
          <div>
            <div class="srs-today-card__top">
              <span class="srs-today-card__name">Практика</span>
              ${pracBadge}
            </div>
            <div class="srs-today-card__desc" style="margin-top:8px;">${escapeHtmlStr(pracDesc)}</div>
          </div>
          <div class="srs-today-card__foot">
            <span>${daily.practiceDueRemaining > 0 ? 'Открыть' : 'Проверить'}</span>
          </div>
        </a>

        <a href="#/cards" class="srs-today-card srs-today-card--cards ${daily.cardsDueRemaining === 0 ? 'is-done' : ''}">
          <div>
            <div class="srs-today-card__top">
              <span class="srs-today-card__name">Карточки</span>
              ${cardsBadge}
            </div>
            <div class="srs-today-card__desc" style="margin-top:8px;">${escapeHtmlStr(cardsDesc)}</div>
          </div>
          <div class="srs-today-card__foot">
            <span>${daily.cardsDueRemaining > 0 ? 'Открыть' : 'Проверить'}</span>
          </div>
        </a>

        <a href="#/notes-review" class="srs-today-card srs-today-card--notes ${daily.notesDueRemaining === 0 ? 'is-done' : ''}">
          <div>
            <div class="srs-today-card__top">
              <span class="srs-today-card__name">Конспекты</span>
              ${notesBadge}
            </div>
            <div class="srs-today-card__desc" style="margin-top:8px;">${escapeHtmlStr(notesDesc)}</div>
          </div>
          <div class="srs-today-card__foot">
            <span>${daily.notesDueRemaining > 0 ? 'Открыть' : 'Проверить'}</span>
          </div>
        </a>
      </div>

      <div class="srs-today-cta-row">
        <a href="${ctaHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta srs-today-cta-btn">${escapeHtmlStr(ctaText)}</a>
      </div>
    </div>
  `;
}
window.viewSrsToday = viewSrsToday;

function buildSrsDailyProgressBarHTML(){

  return '';

}

window.buildSrsDailyProgressBarHTML = buildSrsDailyProgressBarHTML;

function formatCardAnswerHTML(rawAnswer){
  if(!rawAnswer) return '';
  let s = String(rawAnswer).trim();

  // Defense-in-depth: unescape any accidentally escaped tags
  if(s.includes('&lt;div class=&quot;fc-chips-row') || s.includes('&lt;span class=&quot;fc-chip') || s.includes('&lt;div class=&quot;fc-code-box')){
    s = s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&');
  }

  // Unescape quotes entities early so semicolons in &#x27; don't trigger false multiline splits
  s = s.replace(/&#x27;|&#039;|&apos;/gi, "'").replace(/&quot;/gi, '"');

  // If answer is already structured with chips, code-box or capsules, return rich text directly
  if(s.startsWith('<div class="fc-chips-row') || s.startsWith('<div class="fc-code-capsule') || (s.includes('class="fc-code-box"') && !s.includes(';'))){
    let finalAns = s;
  const plainAnsTailEarly = finalAns.replace(/<[^>]+>/g, '').trim();
  if(!finalAns.endsWith('</div>') && !/[.!?:…]$/.test(plainAnsTailEarly) && !finalAns.endsWith('.') && !finalAns.endsWith('!') && !finalAns.endsWith('?') && !finalAns.endsWith('…') && !(finalAns.endsWith('»') && (finalAns.includes('?') || finalAns.includes('!')))){
    finalAns += '.';
  }
  return (typeof formatRichInlineText === 'function') ? formatRichInlineText(finalAns) : finalAns;
  }

  // Если ответ содержит точки с запятой (мульти-ответ или сравнение, напр. 401 и 403):
  // разделяем по ';' на аккуратный структурированный список пунктов ТОЛЬКО если точка с запятой
  // не является частью HTML-сущности (&gt;, &lt;, &amp; и т.д.), не находится внутри кода и не внутри тегов HTML!
  if(s.includes(';') && !s.includes('```')){
    const cleanForCheck = s
      .replace(/<code[\s\S]*?<\/code>/gi, '')
      .replace(/<pre[\s\S]*?<\/pre>/gi, '')
      .replace(/`[^`\n]+`/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&[a-zA-Z0-9#]+;/g, '');
    if(cleanForCheck.includes(';')){
      const tokenMap = {};
      let tokenCounter = 0;
      function createToken(val){
        const key = `\uE000TK_${tokenCounter++}\uE001`;
        tokenMap[key] = val;
        return key;
      }

      // 1. Сначала маскируем блоки кода целиком (вместе с внутренними ;), затем HTML-теги и инлайн-код
      let masked = s
        .replace(/<code[\s\S]*?<\/code>/gi, m => createToken(m))
        .replace(/<pre[\s\S]*?<\/pre>/gi, m => createToken(m))
        .replace(/`[^`\n]+`/g, m => createToken(m))
        .replace(/<[^>]+>/g, m => createToken(m));

      // 2. Маскируем кавычки-ёлочки и короткие пояснения в скобках, чтобы ';' внутри них не разрывал конструкцию
      masked = masked
        .replace(/«[^»\n]*»/g, m => createToken(m))
        .replace(/\([^()\n]{1,90}\)/g, m => createToken(m));

      // 3. Затем маскируем оставшиеся HTML-сущности вне блоков кода (&amp;, &#x27; и т.д.)
      masked = masked.replace(/&[a-zA-Z0-9#]+;/g, m => createToken(m));

      const rawParts = masked.split(';').map(p => p.trim()).filter(Boolean);
      if(rawParts.length > 1){
        function restoreTokens(text){
          let res = text;
          let changed = true;
          let limit = 10;
          while(changed && limit-- > 0){
            changed = false;
            res = res.replace(/\uE000TK_\d+\uE001/g, m => {
              if(tokenMap[m] !== undefined){
                changed = true;
                return tokenMap[m];
              }
              return m;
            });
          }
          return res;
        }

        const parts = rawParts.map(p => restoreTokens(p));
        function capitalizeSentenceStart(text){
          if(!text) return '';
          let t = text.trim();
          if(t.startsWith('<') && !t.startsWith('<code>') && !t.startsWith('<pre')){
            return t.replace(/(<[^>]+>)(.)/, (_, tag, char) => tag + char.toUpperCase());
          }
          if(t.startsWith('«') || t.startsWith('"') || t.startsWith("'")){
            return t.charAt(0) + t.charAt(1).toUpperCase() + t.slice(2);
          }
          return t.charAt(0).toUpperCase() + t.slice(1);
        }

        function hasTerminalPunctuation(str){
          if(!str) return false;
          const t = String(str).trim();
          if(t.endsWith('.') || t.endsWith('!') || t.endsWith('?') || t.endsWith('…') || t.endsWith(':') || t.endsWith('</div>') || t.endsWith('</pre>') || (t.endsWith('»') && (t.includes('?') || t.includes('!')))){
            return true;
          }
          if(/(?:<\/code>|<\/span>|<\/strong>|<\/b>|<\/em>|<\/i>)\s*$/i.test(t)){
            const plainTail = t.replace(/<[^>]+>/g, '').trim();
            if(/[.!?:…]$/.test(plainTail)) return true;
          }
          return false;
        }

        // Связка двух предложений (без тире): первое предложение с точкой, второе с заглавной буквы.
        // Парные сравнения с тире в обеих частях оставляем отдельными строками списка.
        const p1 = parts[0] ? parts[0].trim() : '';
        const p2 = parts[1] ? parts[1].trim() : '';
        const stripCodeForDash = str => String(str || '').replace(/<code[\s\S]*?<\/code>/gi, '').replace(/<[^>]+>/g, '');
        const isComparisonPair = /\s(?:—|–|-)\s/.test(stripCodeForDash(p1)) && /\s(?:—|–|-)\s/.test(stripCodeForDash(p2));
        const isTwoSimpleParts = (parts.length === 2 && !isComparisonPair && !p1.includes(':') && !p1.includes('\n') && !p2.includes('\n'));

        if(isTwoSimpleParts){
          let cleanP1 = capitalizeSentenceStart(p1.replace(/(?<!<\/code>|<\/span>)[\s,;—–-]+$/g, '').replace(/(?<!<\/code>|<\/span>):+$/g, '').trim());
          if(!hasTerminalPunctuation(cleanP1)){
            cleanP1 += '.';
          }
          let cleanP2 = capitalizeSentenceStart(p2.replace(/^\s*(?:—|–|-)\s*/g, '').trim());
          if(!hasTerminalPunctuation(cleanP2)){
            cleanP2 += '.';
          }
          const combined = cleanP1 + ' ' + cleanP2;
          const formatted = (typeof formatRichInlineText === 'function') ? formatRichInlineText(combined) : combined;
          return `<div class="fc-answer-multiline"><div class="fc-answer-item"><span class="fc-answer-text">${formatted}</span></div></div>`;
        }

        const itemsHtml = parts.map(part => {
          let capitalized = capitalizeSentenceStart(part.replace(/^\s*(?:—|–|-|•|\*)\s*/, '').trim());
          let normalized = capitalized.replace(/\s+(?:—|–|-)\s+/g, ' — ');
          if(!hasTerminalPunctuation(normalized) && !normalized.endsWith(';') && !normalized.endsWith(':')){
            normalized += '.';
          }
          const formatted = (typeof formatRichInlineText === 'function') ? formatRichInlineText(normalized) : normalized;
          return `<div class="fc-answer-item"><span class="fc-answer-bullet" style="display:none !important;"></span><span class="fc-answer-text">${formatted}</span></div>`;
        }).join('');
        return `<div class="fc-answer-multiline">${itemsHtml}</div>`;
      }
    }
  }

  // Ведущий <code>...</code> перед — / : оставляем обычным инлайн-кодом в строке (единая типографика SRS).

  // Если ответ целиком является одним много-токенным кодовым выражением или цепочкой (напр. `BaseException → Exception → RuntimeError`):
  // рендерим цельной кодовой капсулой без разрыва рамки и без лишней точки снаружи.
  const soloCodeMatch = s.match(/^(?:<code>((?:(?!<\/code>)[\s\S])*)<\/code>|`([^`\n]+)`)\s*\.?\s*$/i);
  if(soloCodeMatch){
    const rawSolo = soloCodeMatch[1] || soloCodeMatch[2] || '';
    const cleanSolo = (typeof _decodeCodeEntities === 'function')
      ? _decodeCodeEntities(rawSolo)
      : rawSolo
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#x27;/g, "'")
          .replace(/&#39;/g, "'");
    const trimmedSolo = cleanSolo.trim();
    const isSimpleSoloToken = /^[A-Za-z_@.$][A-Za-z0-9_.\-]*(\(\))?$/.test(trimmedSolo)
      || /^\d+$/.test(trimmedSolo)
      || /^O\([^)]+\)$/.test(trimmedSolo)
      || /^[<>&|=+\-*\/:~!]+$/.test(trimmedSolo);
    const shouldBeSoloCapsule = !isSimpleSoloToken && (
      trimmedSolo.includes(' ') ||
      trimmedSolo.includes('→') ||
      trimmedSolo.includes('->') ||
      trimmedSolo.length >= 16
    );
    if(shouldBeSoloCapsule){
      const reescapedSolo = escapeHtmlStr(trimmedSolo);
      return `<div class="fc-code-capsule fc-code-capsule--solo"><code class="fc-code-primary">${reescapedSolo}</code></div>`;
    }
    return `<code>${escapeHtmlStr(trimmedSolo)}</code>`;
  }

  let finalAns = s;
  const endsWithCodeOrBlock = /(?:<\/code>|<\/pre>|<\/div>|`)\s*$/i.test(finalAns);
  const plainAnsTail = finalAns.replace(/<[^>]+>/g, '').trim();
  if(!endsWithCodeOrBlock && !/[.!?:…]$/.test(plainAnsTail) && !finalAns.endsWith('.') && !finalAns.endsWith('!') && !finalAns.endsWith('?') && !finalAns.endsWith('…') && !(finalAns.endsWith('»') && (finalAns.includes('?') || finalAns.includes('!')))){
    finalAns += '.';
  }
  return (typeof formatRichInlineText === 'function') ? formatRichInlineText(finalAns) : finalAns;
}
window.formatCardAnswerHTML = formatCardAnswerHTML;

function buildDockQuantaBeadsHTML(opts){
  const cfg = opts || {};
  const total = Math.max(0, Number(cfg.total) || 0);
  if(total <= 0) return '';
  const cur = Math.max(0, Math.min(Number(cfg.currentIdx) || 0, total - 1));
  let startIdx = 0;
  let endIdx = total;
  if(cfg.slidingWindow && total > 8){
    startIdx = Math.max(0, Math.min(cur - 3, total - 7));
    endIdx = startIdx + 7;
  }
  const dots = [];
  for(let i = startIdx; i < endIdx; i++){
    let cls = 'dock-quantum-bead';
    const done = (typeof cfg.isDoneAt === 'function') ? Boolean(cfg.isDoneAt(i)) : (i < cur);
    if(i === cur) cls += ' active';
    else if(done) cls += ' done';
    else cls += ' future';
    if(cfg.slidingWindow && total > 8 && ((i === startIdx && startIdx > 0) || (i === endIdx - 1 && endIdx < total))){
      cls += ' dock-quantum-bead--edge';
    }
    const title = (typeof cfg.getTitle === 'function') ? String(cfg.getTitle(i, total) || '') : `${i + 1} / ${total}`;
    const safeTitle = escapeHtmlStr(title);
    if(cfg.jumpAttr){
      dots.push(`<span class="${cls}" ${cfg.jumpAttr}="${i}" role="button" tabindex="0" title="${safeTitle}" aria-label="${safeTitle}"></span>`);
    } else {
      dots.push(`<span class="${cls}" title="${safeTitle}" aria-hidden="true"></span>`);
    }
  }
  return dots.join('');
}
function buildDockQuantaRowHTML(opts){
  const cfg = opts || {};
  const beadsHTML = cfg.beadsHTML || '';
  if(!beadsHTML) return '';
  const isCards = cfg.variant === 'cards';
  const spacerCls = isCards ? 'dock-quanta-spacer dock-quanta-spacer--cards' : 'dock-quanta-spacer';
  const rowCls = isCards ? 'dock-quanta-beads-row dock-quanta-beads-row--cards' : 'dock-quanta-beads-row';
  const idAttr = cfg.id ? ` id="${escapeHtmlStr(cfg.id)}"` : '';
  const roleAttrs = cfg.ariaLabel ? ` role="status" aria-label="${escapeHtmlStr(cfg.ariaLabel)}"` : '';
  return `<div class="${spacerCls}"><div class="${rowCls}"${idAttr}${roleAttrs}>${beadsHTML}</div></div>`;
}
function buildNoteParagraphBeadsHTML(opts){
  const cfg = opts || {};
  const list = Array.isArray(cfg.items) ? cfg.items : [];
  if(list.length <= 1) return '';
  const curIdx = Math.max(0, Math.min(Number(cfg.currentIdx) || 0, list.length - 1));
  return buildDockQuantaBeadsHTML({
    total: list.length,
    currentIdx: curIdx,
    slidingWindow: true,
    jumpAttr: cfg.jumpAttr || '',
    isDoneAt: cfg.isDoneAt,
    getTitle: i => {
      const stObj = list[i] || {};
      const rawTitle = stObj.title || (`Параграф ${i + 1}`);
      return String(rawTitle).replace(/^К-\d+\s*[:·•\-]\s*/i, '').replace(/`/g, '').trim();
    }
  });
}
function buildNoteParagraphBeadsRowHTML(opts){
  const cfg = opts || {};
  const list = Array.isArray(cfg.items) ? cfg.items : [];
  if(list.length <= 1) return '';
  const curIdx = Math.max(0, Math.min(Number(cfg.currentIdx) || 0, list.length - 1));
  return buildDockQuantaRowHTML({
    id: cfg.id,
    ariaLabel: `Параграф ${curIdx + 1} из ${list.length}`,
    beadsHTML: buildNoteParagraphBeadsHTML(cfg)
  });
}
window.buildNoteParagraphBeadsHTML = buildNoteParagraphBeadsHTML;
window.buildNoteParagraphBeadsRowHTML = buildNoteParagraphBeadsRowHTML;
function buildPySkillTheoryBeadsHTML(steps, activeK, curStepPos, isRead){
  return buildNoteParagraphBeadsHTML({
    items: steps,
    currentIdx: curStepPos,
    jumpAttr: 'data-py-jump-step',
    isDoneAt: i => Boolean(isRead || (typeof state !== 'undefined' && state.completedNoteSteps && state.completedNoteSteps[`${activeK}:${i}`]))
  });
}
function buildPySkillCardBeadsHTML(qPos, qLen){
  return buildDockQuantaBeadsHTML({
    total: qLen,
    currentIdx: qPos,
    slidingWindow: false,
    getTitle: (i, total) => `Карточка ${i + 1} из ${total}`
  });
}
function buildSrsNoteChunkBeadsHTML(curChunkIdx, totalChunks){
  return buildDockQuantaBeadsHTML({
    total: totalChunks,
    currentIdx: curChunkIdx,
    slidingWindow: true,
    getTitle: (i, total) => `Часть ${i + 1} из ${total}`
  });
}
window.buildSrsNoteChunkBeadsHTML = buildSrsNoteChunkBeadsHTML;
window.buildDockQuantaBeadsHTML = buildDockQuantaBeadsHTML;
window.buildDockQuantaRowHTML = buildDockQuantaRowHTML;
window.buildPySkillTheoryBeadsHTML = buildPySkillTheoryBeadsHTML;
window.buildPySkillCardBeadsHTML = buildPySkillCardBeadsHTML;

function buildSrsRatingDockHTML(srsInfo, isFlipped, rateAttr = 'data-hub-rate', flipAttr = 'data-action="flip-card" data-hub-flip', topSlotHTML = ''){

  const info = srsInfo || { again: { days: 1 }, hard: { days: 2 }, good: { days: 3 }, easy: { days: 7 } };

  const hardDays = (info.hard && info.hard.days) ? info.hard.days : 2;

  const goodDays = (info.good && info.good.days) ? info.good.days : 3;

  const easyDays = (info.easy && info.easy.days) ? info.easy.days : 7;

  const rateAttrName = rateAttr || 'data-hub-rate';
  const flipAttrPart = flipAttr || 'data-action="flip-card" data-hub-flip';

  return `

    <footer class="srs-action-dock" style="margin-top:14px;">

      ${topSlotHTML || ''}

      <!-- Фаза 1: Доминирующая изумрудная кнопка переворота (Показать ответ) во всю ширину 700px -->

      <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="btn-show-answer" ${flipAttrPart} style="${isFlipped ? 'display:none !important;' : 'display:flex !important;'}">

        <span>Показать ответ</span>

      </button>

      <!-- Фаза 2: Каноническая 4-кнопочная сетка оценок SRS (Премиальные градиенты, чистые кристаллы наград без хоткеев) -->

      <div class="srs-rating-grid card-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="srs-rating-panel" style="${isFlipped ? 'display:grid !important;' : 'display:none !important;'}">

        <!-- Кнопка 1: Не знаю (Повтор сегодня, кармин) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" ${rateAttrName}="1">

          <span class="srs-btn-title">Не знаю</span>

        </button>

        <!-- Кнопка 2: Частично (янтарь) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--hard fc-rate-btn--hard" ${rateAttrName}="2">

          <span class="srs-btn-title">Частично</span>

        </button>

        <!-- Кнопка 3: Помню (изумруд) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" ${rateAttrName}="3">

          <span class="srs-btn-title">Почти</span>

        </button>

        <!-- Кнопка 4: Легко (циан) -->

        <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--easy fc-rate-btn--easy" ${rateAttrName}="4">

          <span class="srs-btn-title">Всё</span>

        </button>

      </div>

    </footer>

  `;

}

window.buildSrsRatingDockHTML = buildSrsRatingDockHTML;

function buildSrsFlowTabsHTML(activeTab, dueCardsCount, dueNotesCount){

  const isCards = activeTab !== 'notes';

  const cCount = Number(dueCardsCount) || 0;

  const nCount = Number(dueNotesCount) || 0;

  return `

    <div class="srs-flow-selector" role="tablist" aria-label="Потоки повторения" style="display:inline-flex;align-items:center;gap:4px;height:30px;background:transparent;border:none;padding:0;margin:0;box-sizing:border-box;">

      <button type="button" class="srs-flow-tab-btn ${isCards ? 'srs-flow-tab-active' : ''}" data-srs-switch-tab="cards" role="tab" aria-selected="${isCards ? 'true' : 'false'}" style="display:inline-flex;align-items:center;gap:6px;padding:0 10px;height:30px;border-radius:8px;font-size:0.80rem;font-weight:600;color:${isCards ? (isLightThemeActive() ? '#0f172a' : '#ffffff') : 'var(--ink-muted)'};background:${isCards ? (isLightThemeActive() ? 'rgba(124,58,237,0.10)' : 'rgba(255,255,255,0.08)') : 'transparent'};border:${isCards ? (isLightThemeActive() ? '1px solid rgba(124,58,237,0.30)' : '1px solid rgba(255,255,255,0.12)') : '1px solid transparent'};cursor:pointer;transition:all .15s ease;box-sizing:border-box;line-height:1;">
        <span>Карточки</span>
        <span style="font-family:var(--font-m);font-size:0.72rem;font-weight:700;color:${isCards ? (isLightThemeActive() ? '#5b21b6' : '#6ee7b7') : 'var(--ink-muted)'};padding:1px 6px;border-radius:999px;background:${isCards ? (isLightThemeActive() ? 'rgba(124,58,237,0.14)' : 'rgba(16,185,129,0.18)') : (isLightThemeActive() ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)')};">${cCount}</span>
      </button>
      <button type="button" class="srs-flow-tab-btn ${!isCards ? 'srs-flow-tab-active' : ''}" data-srs-switch-tab="notes" role="tab" aria-selected="${!isCards ? 'true' : 'false'}" style="display:inline-flex;align-items:center;gap:6px;padding:0 10px;height:30px;border-radius:8px;font-size:0.80rem;font-weight:600;color:${!isCards ? (isLightThemeActive() ? '#0f172a' : '#ffffff') : 'var(--ink-muted)'};background:${!isCards ? (isLightThemeActive() ? 'rgba(244,63,94,0.09)' : 'rgba(255,255,255,0.08)') : 'transparent'};border:${!isCards ? (isLightThemeActive() ? '1px solid rgba(225,29,72,0.28)' : '1px solid rgba(255,255,255,0.12)') : '1px solid transparent'};cursor:pointer;transition:all .15s ease;box-sizing:border-box;line-height:1;">
        <span>Конспекты</span>
        <span style="font-family:var(--font-m);font-size:0.72rem;font-weight:700;color:${!isCards ? (isLightThemeActive() ? '#be123c' : '#fda4af') : 'var(--ink-muted)'};padding:1px 6px;border-radius:999px;background:${!isCards ? (isLightThemeActive() ? 'rgba(225,29,72,0.14)' : 'rgba(244,63,94,0.18)') : (isLightThemeActive() ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)')};">${nCount}</span>

      </button>

    </div>`;

}

window.buildSrsFlowTabsHTML = buildSrsFlowTabsHTML;

function getThermodynamicProgressStyle(pct){
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  const stops = [
    { p: 0,   r: 136, g: 19,  b: 55 },
    { p: 25,  r: 225, g: 29,  b: 72 },
    { p: 50,  r: 244, g: 63,  b: 94 },
    { p: 75,  r: 249, g: 115, b: 22 },
    { p: 90,  r: 253, g: 224, b: 71 },
    { p: 100, r: 255, g: 255, b: 255 }
  ];

  function interpolate(val){
    const c = Math.max(0, Math.min(100, val));
    let l = stops[0], r = stops[stops.length - 1];
    for(let i = 0; i < stops.length - 1; i++){
      if(c >= stops[i].p && c <= stops[i+1].p){
        l = stops[i]; r = stops[i+1]; break;
      }
    }
    const t = (c - l.p) / ((r.p - l.p) || 1);
    return {
      r: Math.round(l.r + (r.r - l.r) * t),
      g: Math.round(l.g + (r.g - l.g) * t),
      b: Math.round(l.b + (r.b - l.b) * t)
    };
  }

  const head = interpolate(p);
  const tail = interpolate(Math.max(0, p - 35));
  const tailStr = `rgb(${tail.r}, ${tail.g}, ${tail.b})`;
  const headStr = `rgb(${head.r}, ${head.g}, ${head.b})`;

  if(p >= 98){
    return {
      bg: 'linear-gradient(90deg, #f59e0b 0%, #fef08a 30%, #ffffff 70%, #ffffff 100%)',
      glow: '0 0 16px #ffffff, 0 0 32px rgba(254, 240, 138, 0.95)',
      boxShadow: '0 0 14px #ffffff, 0 0 5px #ffffff',
      title: `Белое каление (${Math.round(p)}% · 1350°C)`
    };
  }

  return {
    bg: `linear-gradient(90deg, ${tailStr} 0%, ${headStr} 100%)`,
    glow: `0 0 12px rgba(${head.r}, ${head.g}, ${head.b}, 0.65)`,
    boxShadow: `0 0 8px rgba(${head.r}, ${head.g}, ${head.b}, 0.8)`,
    title: `Накал памяти: ${Math.round(p)}%`
  };
}
window.getThermodynamicProgressStyle = getThermodynamicProgressStyle;

function buildSrsHeaderBarHTML(activeTab, dueCardsCount, dueNotesCount, noteProgress){

  const flowTabs = buildSrsFlowTabsHTML(activeTab, dueCardsCount, dueNotesCount);

  const isNotes = (activeTab === 'notes');
  const isPractice = (activeTab === 'practice');

  const isForcedNote = isNotes && ((noteProgress && noteProgress.isForced) || (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.forcedNoteId));

  const finishMode = (typeof state !== 'undefined' && state.srsSprintFinishMode) || 'zen';

  const daily = (typeof getSrsDailyProgressData === 'function') ? getSrsDailyProgressData() : null;

  let iconStr = '⚡';

  let goalLabel = '';

  let goalTitle = '';

  let noteStep = 1;

  let noteTotal = 1;

  let pracStep = 0;

  let pracTotal = 0;

  let displaySprintNum = 1;

  let totalSprintsToday = 1;

  // 1. Прогресс интервального повторения по непрерывной температурной шкале накала памяти
  const cdData = (typeof getThermodynamicCooldownData === 'function') ? getThermodynamicCooldownData() : { pct: 100 };
  const baseHeat = Math.max(0, Math.min(100, Number(cdData.pct) || 0));

  let currentHeatPct = baseHeat;
  if(isPractice){
    const pDoneToday = (noteProgress && typeof noteProgress.current === 'number') ? Math.max(0, noteProgress.current) : (daily ? (daily.practiceDoneToday || 0) : 0);
    const pRemToday = (noteProgress && typeof noteProgress.remaining === 'number') ? Math.max(0, noteProgress.remaining) : (daily ? (daily.practiceDueRemaining || 0) : 0);
    const pTotalToday = (noteProgress && typeof noteProgress.total === 'number') ? Math.max(0, noteProgress.total) : (pDoneToday + pRemToday);
    pracTotal = pTotalToday;
    pracStep = pTotalToday > 0 ? Math.min(pTotalToday, pDoneToday + 1) : 0;
    const sessionRatio = (pTotalToday > 0) ? Math.min(1, Math.max(0, pDoneToday / pTotalToday)) : 1;
    currentHeatPct = (sessionRatio >= 1) ? 100 : Math.max(12, Math.round(baseHeat > 0 ? (baseHeat + (100 - baseHeat) * sessionRatio) : Math.round(sessionRatio * 100 || (pracStep / Math.max(1, pTotalToday)) * 100)));
  } else if(isNotes){
    const notesDoneToday = daily ? (daily.notesDoneToday || 0) : 0;
    const notesDueRemaining = (typeof dueNotesCount === 'number') ? dueNotesCount : (daily ? (daily.notesDueRemaining || 0) : 0);
    const totalNotesToday = notesDoneToday + notesDueRemaining;
    const nTotal = noteProgress ? (noteProgress.total || 1) : Math.max(1, totalNotesToday);
    const nCur = noteProgress ? Math.min(nTotal, (noteProgress.current || 0) + 1) : 1;
    const sessionRatio = (totalNotesToday > 0) ? Math.min(1, Math.max(0, notesDoneToday / totalNotesToday)) : Math.min(1, Math.max(0, (nCur - 1) / nTotal));
    currentHeatPct = (sessionRatio >= 1) ? 100 : Math.max(12, Math.round(baseHeat > 0 ? (baseHeat + (100 - baseHeat) * sessionRatio) : Math.round(sessionRatio * 100 || (nCur / nTotal) * 100)));
  } else {
    const hubDoneToday = (typeof cardsHubState !== 'undefined' && typeof cardsHubState.hubDoneToday === 'number') ? Math.max(0, cardsHubState.hubDoneToday) : 0;
    const cardsDueRemaining = (typeof dueCardsCount === 'number') ? dueCardsCount : (daily ? (daily.cardsDueRemaining || 0) : 0);
    const totalToday = hubDoneToday + cardsDueRemaining;
    const sessionRatio = (totalToday > 0) ? Math.min(1, Math.max(0, hubDoneToday / totalToday)) : 1;
    currentHeatPct = (sessionRatio >= 1) ? 100 : Math.round(baseHeat + (100 - baseHeat) * sessionRatio);
  }
  const progressFillWidth = Math.max(8, Math.min(100, currentHeatPct));
  const thermo = (typeof getThermodynamicProgressStyle === 'function')
    ? getThermodynamicProgressStyle(currentHeatPct)
    : { bg: 'linear-gradient(90deg, #be123c 0%, #ffffff 100%)', glow: '0 0 12px rgba(255,255,255,0.7)', boxShadow: '0 0 8px #ffffff', title: `Накал памяти: ${currentHeatPct}%` };
  const progressFillTitle = `${thermo.title} (Исходный накал: ${baseHeat}%)`;

  // 2. Расчет чипа: Спринт current / N (по числу наборов карточек по темам + конспекты/практика на сегодня)

  if(isPractice){

    iconStr = '⚡';

    const pDoneToday = (noteProgress && typeof noteProgress.current === 'number') ? Math.max(0, noteProgress.current) : (daily ? (daily.practiceDoneToday || 0) : 0);

    goalLabel = pracTotal > 0 ? `Задача ${pracStep} из ${pracTotal}` : 'Практика SRS';

    goalTitle = pracTotal > 0
      ? `Задача ${pracStep} из ${pracTotal} · Решено за день: ${pDoneToday} из ${pracTotal}`
      : 'Очередь практики чиста';

  } else if(isNotes){

    iconStr = '📖';

    const notesDoneToday = daily ? daily.notesDoneToday : 0;

    const notesDueRemaining = (typeof dueNotesCount === 'number') ? dueNotesCount : (daily ? daily.notesDueRemaining : 0);

    const totalNotesToday = notesDoneToday + notesDueRemaining;

    noteStep = noteProgress ? Math.min(noteProgress.total || 1, (noteProgress.current || 0) + 1) : 1;

    noteTotal = noteProgress ? (noteProgress.total || 1) : Math.max(1, totalNotesToday);

    goalLabel = `Конспект ${noteStep} из ${noteTotal}`;

    goalTitle = `Конспект ${noteStep} из ${noteTotal} · Сдано за день: ${notesDoneToday} из ${totalNotesToday}`;

  } else {

    iconStr = '⚡';

    const hubDoneToday = (typeof cardsHubState !== 'undefined' && typeof cardsHubState.hubDoneToday === 'number') ? Math.max(0, cardsHubState.hubDoneToday) : 0;

    const cardsDueRemaining = (typeof dueCardsCount === 'number') ? dueCardsCount : (daily ? daily.cardsDueRemaining : 0);

    const totalDebtCardsToday = hubDoneToday + cardsDueRemaining;

    // Расчет N: число спринтов по 15 карточек на сегодня (только карточки SRS-хаба)
    const SPRINT_SIZE = 15;
    totalSprintsToday = Math.max(1, Math.ceil(totalDebtCardsToday / SPRINT_SIZE));

    const isSprintJustFinished = (typeof cardsHubState !== 'undefined' && cardsHubState.sprintFinished);
    if(cardsDueRemaining === 0 && hubDoneToday > 0){
      displaySprintNum = totalSprintsToday;
      if(typeof cardsHubState !== 'undefined') cardsHubState.sprintNum = totalSprintsToday;
    } else {
      const computedSprint = Math.min(totalSprintsToday, Math.max(1, Math.floor(hubDoneToday / SPRINT_SIZE) + 1));
      if(typeof cardsHubState !== 'undefined') cardsHubState.sprintNum = computedSprint;
      displaySprintNum = isSprintJustFinished ? Math.max(1, computedSprint - 1) : computedSprint;
    }

    // Шапка: Спринт X из N спринтов дня
    goalLabel = `Спринт ${displaySprintNum} / ${totalSprintsToday}`;
    goalTitle = `Спринт-сессия ${displaySprintNum} из ${totalSprintsToday} на сегодня (по ${SPRINT_SIZE} карточек) · В очереди: ${cardsDueRemaining} · Пройдено в SRS сегодня: ${hubDoneToday}`;

  }

  // Фиксированная температурная шкала прогресса SRS: всегда отображается с достаточным воздухом
  const trackHTML = `
      <div class="srs-header-progress-track" style="position:absolute;bottom:-12px;left:0;right:0;height:4px;background:rgba(255,255,255,0.06);border:none;border-radius:99px;overflow:visible;pointer-events:auto;box-shadow:none;container-type:inline-size;" title="${progressFillTitle}">
        <div class="srs-header-progress-glow" style="position:absolute;top:-1px;left:0;height:calc(100% + 2px);width:${progressFillWidth}%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;border-radius:99px;pointer-events:none;"></div>
        <div class="srs-header-progress-fill" style="position:relative;height:100%;width:${progressFillWidth}%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;border-radius:99px;" title="${progressFillTitle}"></div>
      </div>
  `;

  return `

    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;height:28px;min-height:28px;gap:8px;margin-bottom:28px;padding:0;background:transparent;border:none;box-shadow:none;box-sizing:border-box;">

      <div style="min-width:0;flex-shrink:0;display:flex;align-items:center;height:28px;">

        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:7px;height:28px;line-height:28px;font-size:0.78rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.02em;box-sizing:border-box;"><span class="srs-live-status-dot"></span>${isNotes ? 'Конспекты SRS' : (isPractice ? 'Практика SRS' : 'Карточки SRS')}</span>

      </div>

      <div class="srs-header-right-cluster" style="display:flex;align-items:center;gap:6px;height:28px;flex-shrink:0;">

        ${isPractice ? `
          ${pracTotal > 0 ? `
          <div class="zen-counter-3a" style="font-family:var(--font-m);font-size:0.80rem;display:inline-flex;align-items:center;justify-content:center;gap:3px;height:28px;min-height:28px;line-height:28px;padding:0 2px;background:transparent;border:none;box-shadow:none;box-sizing:border-box;" title="${goalTitle}">
            <span class="zen-counter-cur" style="color:var(--ink);font-weight:800;">${pracStep}</span>
            <span class="zen-counter-sep" style="color:var(--ink-muted);opacity:0.35;font-size:0.74rem;margin:0 1px;">/</span>
            <span class="zen-counter-tot" style="color:var(--ink-muted);font-weight:600;font-size:0.78rem;">${pracTotal}</span>
          </div>
          ` : ''}
          <a href="#/srs" class="srs-header-close-btn zen-vector-btn" style="width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:6px;background:transparent;border:none;box-shadow:none;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;transition:all .18s cubic-bezier(0.16,1,0.3,1);" title="К плану на день" aria-label="К плану на день">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </a>
        ` : (isNotes ? `
          ${!isForcedNote ? `
          ${(noteProgress && typeof noteProgress.total === 'number' && noteProgress.total > 0) ? `
          <div class="zen-counter-3a" style="font-family:var(--font-m);font-size:0.80rem;display:inline-flex;align-items:center;justify-content:center;gap:3px;height:28px;min-height:28px;line-height:28px;padding:0 2px;background:transparent;border:none;box-shadow:none;box-sizing:border-box;" title="${goalTitle}">
            <span class="zen-counter-cur" style="color:var(--ink);font-weight:800;">${noteStep}</span>
            <span class="zen-counter-sep" style="color:var(--ink-muted);opacity:0.35;font-size:0.74rem;margin:0 1px;">/</span>
            <span class="zen-counter-tot" style="color:var(--ink-muted);font-weight:600;font-size:0.78rem;">${noteTotal}</span>
          </div>
          
          <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn ${(noteProgress && noteProgress.isFullMode) ? 'is-active' : ''}" data-srs-note-toggle-full style="width:28px;height:28px;min-width:28px;min-height:28px;border-radius:6px;background:transparent;border:none;box-shadow:none;color:${(noteProgress && noteProgress.isFullMode) ? 'var(--emerald)' : 'var(--ink-muted)'};padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;transition:all .18s cubic-bezier(0.16,1,0.3,1);" title="${(noteProgress && noteProgress.isFullMode) ? ((noteProgress && noteProgress.hasFocusTarget) ? 'Вернуться к нужному параграфу' : 'Свернуть в пошаговый режим') : 'Показать весь конспект'}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
          </button>
          <a href="${isForcedNote ? '#/cards' : '#/srs'}" class="srs-header-close-btn zen-vector-btn" ${isForcedNote ? 'data-srs-exit-force-note' : ''} style="width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:6px;background:transparent;border:none;box-shadow:none;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;transition:all .18s cubic-bezier(0.16,1,0.3,1);" title="${isForcedNote ? 'Вернуться к текущей карточке' : 'К плану на день'}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </a>
          ` : `
          <a href="${isForcedNote ? '#/cards' : '#/srs'}" class="srs-header-close-btn zen-vector-btn" ${isForcedNote ? 'data-srs-exit-force-note' : ''} style="width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:6px;background:transparent;border:none;box-shadow:none;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;transition:all .18s cubic-bezier(0.16,1,0.3,1);" title="${isForcedNote ? 'Вернуться к текущей карточке' : 'К плану на день'}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </a>
          `}
          ` : `
          <a href="#/cards" class="srs-header-close-btn zen-vector-btn" data-srs-exit-force-note style="width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:6px;background:transparent;border:none;box-shadow:none;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;transition:all .18s cubic-bezier(0.16,1,0.3,1);" title="Вернуться к текущей карточке">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </a>
          `}
        ` : `
          ${!isForcedNote ? `
          <div class="zen-counter-3a" style="font-family:var(--font-m);font-size:0.82rem;display:inline-flex;align-items:center;gap:3px;line-height:1;height:24px;padding:0 2px;background:transparent;border:none;box-shadow:none;" title="${goalTitle}">
            <span class="srs-emoji-kern srs-header-bolt-icon" style="color:var(--ink);display:inline-flex;align-items:center;line-height:1;">${String(iconStr || '').includes('⚡') ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>' : iconStr}</span>
            <span class="zen-counter-cur" style="color:var(--ink);font-weight:800;line-height:1;display:inline-block;">${displaySprintNum}</span>
            <span class="zen-counter-sep" style="color:var(--ink-muted);opacity:0.35;font-size:0.74rem;margin:0 1px;line-height:1;display:inline-block;">/</span>
            <span class="zen-counter-tot" style="color:var(--ink-muted);font-weight:600;font-size:0.78rem;line-height:1;display:inline-block;">${totalSprintsToday}</span>
          </div>
          ` : ''}
          <a href="${isForcedNote ? '#/cards' : '#/srs'}" class="srs-header-close-btn zen-vector-btn" ${isForcedNote ? 'data-srs-exit-force-note' : ''} style="width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:6px;background:transparent;border:none;box-shadow:none;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;transition:all .18s cubic-bezier(0.16,1,0.3,1);" title="${isForcedNote ? 'Вернуться к текущей карточке' : 'К плану на день'}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </a>
        `)}

      </div>

      ${trackHTML}

    </header>

  `;

}

window.buildSrsHeaderBarHTML = buildSrsHeaderBarHTML;

function formatDeckTopicTitle(rawTitle){

  if(!rawTitle) return '';

  let s = String(rawTitle).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim();

  if(/^list comprehension,\s*dict comprehension\s*(?:и|&)?\s*set/i.test(s)){

    return 'List, Dict & Set Comprehensions';

  }

  return s;

}

window.formatDeckTopicTitle = formatDeckTopicTitle;

function getSrsDueSprintWindow(total, currentIdx){
  const SPRINT_SIZE = 15;
  const count = Math.max(1, Number(total) || 1);
  const cur = Math.max(0, Math.min(count - 1, Number(currentIdx) || 0));
  const sprintStep = (typeof cardsHubState !== 'undefined' && typeof cardsHubState.sprintStep === 'number')
    ? Math.max(0, Math.min(SPRINT_SIZE - 1, cardsHubState.sprintStep))
    : (cur % SPRINT_SIZE);

  let startIdx = (typeof cardsHubState !== 'undefined' && cardsHubState && typeof cardsHubState.sprintStartPos === 'number' && !isNaN(cardsHubState.sprintStartPos))
    ? cardsHubState.sprintStartPos
    : (cur - sprintStep);

  if(cur < startIdx || cur >= startIdx + SPRINT_SIZE){
    startIdx = cur - sprintStep;
    if(typeof cardsHubState !== 'undefined' && cardsHubState){
      cardsHubState.sprintStartPos = startIdx;
    }
  }
  const endIdx = Math.min(count, startIdx + SPRINT_SIZE);
  return { SPRINT_SIZE, startIdx, endIdx, sprintStep, cur };
}
window.getSrsDueSprintWindow = getSrsDueSprintWindow;

function buildSrsDeckContextBarHTML(deckTitle, total, currentIdx, getRatingOrItems, clickAttr, echelonOpts, unitOpts, deckOpts){

  const count = Math.max(1, Number(total) || 1);

  const cur = Math.max(0, Math.min(count - 1, Number(currentIdx) || 0));

  const attrName = clickAttr || 'data-hub-goto-card';

  // Инвариант спринта: ожерелье строго из 15 шагов текущего спринта (1..15)
  const SPRINT_SIZE = 15;

  let startIdx = 0;
  let endIdx = count;

  if(attrName === 'data-hub-goto-due'){
    // В режиме очереди dueMode бусины синхронизированы с реальным окном текущего спринта (1..15)
    const win = getSrsDueSprintWindow(count, cur);
    startIdx = win.startIdx;
    endIdx = win.endIdx;
  } else if(count > SPRINT_SIZE){
    const half = Math.floor(SPRINT_SIZE / 2);
    startIdx = Math.max(0, Math.min(count - SPRINT_SIZE, cur - half));
    endIdx = Math.min(count, startIdx + SPRINT_SIZE);
  }

  const jewels = [];

  for(let i = startIdx; i < endIdx; i++){

    let r = 0;

    let previewText = '';

    const isPreReloadDone = (attrName === 'data-hub-goto-due' && i < 0);

    if(!isPreReloadDone && typeof getRatingOrItems === 'function'){

      const res = getRatingOrItems(i);

      if(typeof res === 'object' && res !== null){

        r = Number(res.rating) || 0;

        previewText = res.preview || '';

      } else {

        r = Number(res) || 0;

      }

    } else if(!isPreReloadDone && Array.isArray(getRatingOrItems)){

      const item = getRatingOrItems[i];

      if(item){

        const ck = (item.deckId && typeof item.cardIdx === 'number') ? (item.deckId + ':' + item.cardIdx) : null;

        if(ck && state.cardRatings) r = Number(state.cardRatings[ck]) || 0;

        const dObj = (typeof ALL_DECKS_COMBINED !== 'undefined' && item.deckId) ? ALL_DECKS_COMBINED[item.deckId] : null;

        const cObj = dObj && dObj.cards ? dObj.cards[item.cardIdx] : null;

        if(cObj && cObj.q){

          previewText = ' · ' + String(cObj.q).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 45);

        }

      }

    }

    let cls = 'dot-jewel';

    const stepInSprint = i - startIdx;
    const isSprintCurrent = (!isPreReloadDone && i === cur);

    let isSprintDone = false;
    if(attrName === 'data-hub-goto-due'){
      const curItem = (!isPreReloadDone && Array.isArray(getRatingOrItems)) ? getRatingOrItems[i] : null;
      isSprintDone = isPreReloadDone || Boolean(
        (curItem && (curItem.reviewed === true || curItem.answered === true)) ||
        (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.reviewedDueIndices && cardsHubState.reviewedDueIndices[i])
      );
    } else {
      isSprintDone = Boolean(
        typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.reviewedCardIndices && cardsHubState.reviewedCardIndices[i]
      );
    }

    if(isSprintDone){
      cls += ' done bead-done rating-easy';
    } else {
      cls += ' future bead-future';
    }
    if(isSprintCurrent){
      cls += ' active bead-active-leading';
    }

    const sprintStepDisplay = (attrName === 'data-hub-goto-due') ? (stepInSprint + 1) : (i + 1);
    const titleAttr = isPreReloadDone
      ? `Шаг ${sprintStepDisplay} из ${endIdx - startIdx} · Пройдено в этом спринте`
      : `Шаг ${sprintStepDisplay} из ${endIdx - startIdx} (Карточка ${i + 1})${previewText ? escapeHtmlStr(previewText) : ''}`;

    const interactiveAttrs = isPreReloadDone
      ? 'aria-disabled="true"'
      : `${attrName === 'data-hub-goto-due' ? `data-hub-goto-due="${i}"` : `data-hub-goto-card="${i}"`} role="button" tabindex="0"`;

    jewels.push(`<span class="${cls}" ${interactiveAttrs} title="${titleAttr}"></span>`);

  }

  // Вариант 2: Чистые центрированные парящие бусины СТРОГО БЕЗ ПОДЛОЖКИ (0 фонов, 0 рамок), ведущая пульсирует

  return `

    <div class="srs-deck-beads-bar srs-beads-pure-floating" style="display:flex;align-items:center;justify-content:center;margin:0 auto 16px;padding:0;background:transparent;border:none;box-shadow:none;">

      <!-- Скользящее ожерелье бусин строго по центру оси экрана БЕЗ подложки -->

      <div class="srs-beads-necklace fc-beads-necklace" style="display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto;padding:2px 0;background:transparent;border:none;box-shadow:none;">

        ${jewels.join('')}

      </div>

      <div style="display:none;">

        ${echelonOpts ? `<select id="cards-echelon-filter">${echelonOpts}</select>` : ''}

        ${unitOpts ? `<select id="cards-unit-select">${unitOpts}</select>` : ''}

        ${deckOpts ? `<select id="cards-deck-select">${deckOpts}</select>` : ''}

      </div>

    </div>

  `;

}

window.buildSrsDeckContextBarHTML = buildSrsDeckContextBarHTML;

function findOwnerNoteForDeckId(deckIdOrKey){
  if(!deckIdOrKey) return null;
  const keyStr = String(deckIdOrKey).trim();
  const hasCardIdx = keyStr.indexOf(':') > 0;
  const rawId = keyStr.split(':')[0].trim();
  const baseId = rawId.includes('@') ? rawId : rawId.split('@')[0];

  // 1. Если колода открыта в контексте навыка pySkillViewState (внутри урока #/skill/...)
  if(typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.kId && typeof pySkillViewState.sid !== 'undefined' && typeof location !== 'undefined' && location.hash && location.hash.includes('/skill/')){
    const curSk = (typeof PY_SKILLS_BY_ID !== 'undefined') ? PY_SKILLS_BY_ID[pySkillViewState.sid] : null;
    if(curSk && Array.isArray(curSk.fIds) && (curSk.fIds.includes(rawId) || curSk.fIds.includes(baseId))){
      if(hasCardIdx && typeof _resolveCardObjectByKey === 'function' && typeof ALL_NOTES_COMBINED !== 'undefined'){
        const cObjSkill = _resolveCardObjectByKey(keyStr);
        if(cObjSkill && cObjSkill.noteId && ALL_NOTES_COMBINED[cObjSkill.noteId]){
          return cObjSkill.noteId;
        }
      }
      return pySkillViewState.kId;
    }
  }

  // 1.2. Прямой SSOT-маппинг из данных самой карточки (card.noteId)
  if(hasCardIdx && typeof _resolveCardObjectByKey === 'function' && typeof ALL_NOTES_COMBINED !== 'undefined'){
    if(!window.__cardOwnerNoteCache) window.__cardOwnerNoteCache = {};
    if(window.__cardOwnerNoteCache[keyStr]) return window.__cardOwnerNoteCache[keyStr];
    const directCard = _resolveCardObjectByKey(keyStr);
    if(directCard && typeof directCard.noteId === 'string' && ALL_NOTES_COMBINED[directCard.noteId]){
      window.__cardOwnerNoteCache[keyStr] = directCard.noteId;
      return directCard.noteId;
    }
  }

  // 2. Ищем по всем юнитам и навыкам всех треков
  if(typeof ALL_UNITS_COMBINED !== 'undefined'){
    for(let i = 0; i < ALL_UNITS_COMBINED.length; i++){
      const u = ALL_UNITS_COMBINED[i];
      if(!u || !Array.isArray(u.skills)) continue;
      for(let j = 0; j < u.skills.length; j++){
        const sk = u.skills[j];
        if(!sk || !Array.isArray(sk.fIds)) continue;
        if(sk.fIds.includes(rawId) || sk.fIds.includes(baseId)){
          if(Array.isArray(sk.kIds)){
            for(let k = 0; k < sk.kIds.length; k++){
              const kid = sk.kIds[k];
              const matched = (typeof getMatchingDecksForNote === 'function')
                ? getMatchingDecksForNote(kid, sk)
                : ((typeof CANONICAL_NOTE_DECKS_MAP !== 'undefined' && CANONICAL_NOTE_DECKS_MAP[kid]) || []);
              if(Array.isArray(matched) && (matched.includes(rawId) || matched.includes(baseId))){
                return kid;
              }
            }
            if(sk.kIds.length > 0) return sk.kIds[0];
          }
        }
      }
    }
  }

  // 3. Fallback: прямой поиск по CANONICAL_NOTE_DECKS_MAP
  if(typeof CANONICAL_NOTE_DECKS_MAP !== 'undefined'){
    for(const kid in CANONICAL_NOTE_DECKS_MAP){
      const decks = CANONICAL_NOTE_DECKS_MAP[kid];
      if(Array.isArray(decks)){
        if(decks.includes(rawId) || decks.includes(baseId)){
          return kid;
        }
        if((rawId === 'Ф-229' || baseId === 'Ф-229') && decks.includes('Ф-005')) return kid;
        if((rawId === 'Ф-231' || baseId === 'Ф-231') && decks.includes('Ф-006')) return kid;
      }
    }
  }

  return null;
}
window.findOwnerNoteForDeckId = findOwnerNoteForDeckId;

function buildFlashcardNoteFooterHTML(cardKey){
  const kId = (typeof findOwnerNoteForDeckId === 'function') ? findOwnerNoteForDeckId(cardKey) : null;
  if(!kId) return '';
  const noteObj = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[kId]) ? ALL_NOTES_COMBINED[kId] : null;
  const rawTitle = (noteObj && noteObj.title) ? noteObj.title : '';
  const cleanNoteTitle = rawTitle.replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim() || 'Конспект теории';

  return `
              <div class="fc-card-footer" style="display:flex;align-items:center;justify-content:flex-start;width:100%;margin-top:auto;padding-top:10px;border-top:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)'};box-sizing:border-box;">
                <button type="button" class="srs-card-note-link-btn" data-srs-force-note="${kId}" data-srs-force-card="${escapeHtmlStr(cardKey || '')}" title="Открыть параграф конспекта «${escapeHtmlStr(cleanNoteTitle)}»" style="display:inline-flex;align-items:center;gap:7px;max-width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);padding:5px 12px;border-radius:999px;color:var(--ink-muted);font-size:0.75rem;font-weight:600;text-decoration:none;cursor:pointer;transition:all .18s ease;box-sizing:border-box;overflow:hidden;">
                  <span style="font-size:0.84rem;flex-shrink:0;line-height:1;display:inline-flex;align-items:center;transform:translateY(-0.5px);">📖</span>
                  <span style="color:var(--ink-soft);opacity:0.75;flex-shrink:0;">Конспект:</span>
                  <span class="srs-card-note-link-title" style="color:${isLightThemeActive() ? '#5b21b6' : '#34d399'};font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1 1 auto;">${escapeHtmlStr(cleanNoteTitle)}</span>
                  <span style="color:${isLightThemeActive() ? '#6d28d9' : '#34d399'};opacity:0.85;font-size:0.72rem;flex-shrink:0;margin-left:2px;">➔</span>
                </button>
              </div>`;
}
window.buildFlashcardNoteFooterHTML = buildFlashcardNoteFooterHTML;

function buildFlashcardTopFrontHTML(cardKey, idx, total, rescueAttrName, isRescueOpen, showCounter = true, showTheoryAnchor = true){
  const statusHTML = (typeof getRemNoteCardStatusBadgeHTML === 'function') ? getRemNoteCardStatusBadgeHTML(cardKey) : '';
  const safeKey = escapeHtmlStr(cardKey || '');
  const safeIdx = Math.max(0, Number(idx) || 0) + 1;
  const safeTotal = Math.max(1, Number(total) || 1);
  const linkedKid = showTheoryAnchor && (typeof findOwnerNoteForDeckId === 'function') ? findOwnerNoteForDeckId(cardKey) : null;
  const linkedNote = linkedKid && typeof ALL_NOTES_COMBINED !== 'undefined' ? ALL_NOTES_COMBINED[linkedKid] : null;
  const rawNoteTitle = (linkedNote && linkedNote.title) ? linkedNote.title : '';
  const cleanNoteTitle = rawNoteTitle.replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();
  const theoryBtnHTML = linkedKid ? `
                  <button type="button" class="srs-card-theory-anchor" data-srs-force-note="${linkedKid}" data-srs-force-card="${safeKey}" title="Конспект: ${escapeHtmlStr(cleanNoteTitle)}" aria-label="Открыть конспект «${escapeHtmlStr(cleanNoteTitle)}»">
                    <span class="theory-icon" style="line-height:1;display:inline-flex;align-items:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;flex-shrink:0;vertical-align:middle;"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg></span>
                    <span class="theory-text hide-on-mobile">Теория</span>
                  </button>` : '';
  return `
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span class="srs-card-vopros-chip">Вопрос</span>
                  ${statusHTML}
                </div>
                <div class="fc-top-actions-cluster" style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <div class="fc-actions-dock">
                    ${theoryBtnHTML}
                    ${linkedKid ? `<div class="fc-action-divider hide-on-mobile"></div>` : ''}
                    <button type="button" class="fc-top-rescue-btn ${isRescueOpen ? 'is-active' : ''}" ${rescueAttrName}="${safeKey}" title="💡 Зацепка (H)" aria-pressed="${isRescueOpen ? 'true' : 'false'}">
                      <span class="rescue-icon" style="line-height:1;display:inline-flex;align-items:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;flex-shrink:0;vertical-align:middle;"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">Зацепка</span>
                    </button>
                  </div>
                  ${showCounter ? `<span class="fc-card-counter-badge">${safeIdx} / ${safeTotal}</span>` : ''}
                </div>
              </div>`;
}

function buildFlashcardTopBackHTML(cardKey, idx, total, backBtnAttrs, showEscKbd, showCounter = true, showTheoryAnchor = true){
  const statusHTML = (typeof getRemNoteCardStatusBadgeHTML === 'function') ? getRemNoteCardStatusBadgeHTML(cardKey) : '';
  const safeKey = escapeHtmlStr(cardKey || '');
  const safeIdx = Math.max(0, Number(idx) || 0) + 1;
  const safeTotal = Math.max(1, Number(total) || 1);
  const escHtml = showEscKbd
    ? ` <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint" style="font-size:0.68rem;padding:1px 5px;background:${isLightThemeActive() ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.12)'};border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.2)'};border-radius:4px;color:${isLightThemeActive() ? '#334155' : '#fff'};">Esc</kbd></span>`
    : '';
  const linkedKid = showTheoryAnchor && (typeof findOwnerNoteForDeckId === 'function') ? findOwnerNoteForDeckId(cardKey) : null;
  const linkedNote = linkedKid && typeof ALL_NOTES_COMBINED !== 'undefined' ? ALL_NOTES_COMBINED[linkedKid] : null;
  const rawNoteTitle = (linkedNote && linkedNote.title) ? linkedNote.title : '';
  const cleanNoteTitle = rawNoteTitle.replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();
  const theoryBtnHTML = linkedKid ? `
                  <button type="button" class="srs-card-theory-anchor" data-srs-force-note="${linkedKid}" data-srs-force-card="${safeKey}" title="Конспект: ${escapeHtmlStr(cleanNoteTitle)}" aria-label="Открыть конспект «${escapeHtmlStr(cleanNoteTitle)}»">
                    <span class="theory-icon" style="line-height:1;display:inline-flex;align-items:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;flex-shrink:0;vertical-align:middle;"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg></span>
                    <span class="theory-text hide-on-mobile">Теория</span>
                  </button>` : '';
  const checkIconSvg = '<svg class="fc-pill-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex-shrink:0;"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const flipIconSvg = '<svg class="fc-pill-icon" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex-shrink:0;"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';
  return `
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span>
                  ${statusHTML}
                </div>
                <div class="fc-top-actions-cluster" style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  ${theoryBtnHTML}
                  ${showCounter ? `<span class="fc-card-counter-badge">${safeIdx} / ${safeTotal}</span>` : ''}
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn" ${backBtnAttrs} style="background:transparent;border:none;box-shadow:none;color:var(--ink-soft);font-size:0.78rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:26px;min-height:26px;line-height:1;letter-spacing:0.01em;padding:0 4px;border-radius:6px;box-sizing:border-box;transition:opacity .15s ease, color .15s ease;">${flipIconSvg}<span>К вопросу</span>${escHtml}</button>
                </div>
              </div>`;
}
window.buildFlashcardTopFrontHTML = buildFlashcardTopFrontHTML;
window.buildFlashcardTopBackHTML = buildFlashcardTopBackHTML;

function buildSrsSprintFinishHTML(isZenPhase, sprintNumVal, remainingCount, remainingLabel, dueCountForHeader, noteDueCount){
  const safeSprintNum = Math.max(1, Number(sprintNumVal) || 1);
  const safeRem = Math.max(0, Number(remainingCount) || 0);
  const sprintXpBonus = Math.max(12, Math.min(24, Math.round(15 * 0.85 + safeSprintNum * 0.5)));
  return `
        <div class="container cards-hub-container" style="padding-bottom:60px;max-width:700px;margin:0 auto;">
          ${buildSrsHeaderBarHTML('cards', dueCountForHeader, noteDueCount)}
          ${isZenPhase ? `
          <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:20px;padding:44px 28px;text-align:center;border-radius:28px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <div style="position:relative;width:116px;height:116px;margin:8px auto 18px;display:flex;align-items:center;justify-content:center;">
              <div style="position:absolute;inset:0;border-radius:999px;border:2px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.42)' : 'rgba(16,185,129,0.45)'};--breath-glow-lo:${isLightThemeActive() ? 'rgba(124,58,237,0.26)' : 'rgba(16,185,129,0.30)'};--breath-glow-hi:${isLightThemeActive() ? 'rgba(124,58,237,0.56)' : 'rgba(16,185,129,0.70)'};animation:breathCircle 6s infinite ease-in-out;"></div>
              <div style="width:72px;height:72px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.14)' : 'rgba(16,185,129,0.20)'};border:1.5px solid ${isLightThemeActive() ? '#7c3aed' : '#34d399'};display:flex;align-items:center;justify-content:center;color:${isLightThemeActive() ? '#5b21b6' : '#10b981'};font-weight:700;font-size:0.92rem;box-shadow:0 0 22px ${isLightThemeActive() ? 'rgba(124,58,237,0.24)' : 'rgba(16,185,129,0.35)'};">
                Вдох
              </div>
            </div>
            <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLightThemeActive() ? '#5b21b6' : '#10b981'};font-size:0.75rem;font-weight:700;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.06em;">
              Спринт ${safeSprintNum} завершён · 15 карточек пройдено
            </div>
            <h2 style="font-size:1.42rem;font-weight:800;color:var(--ink);margin:0 0 8px;">Дзен-пауза · Дайте глазам 20 секунд покоя</h2>
            <p style="font-size:0.92rem;color:var(--ink-muted);max-width:460px;margin:0 auto 24px;line-height:1.6;">
              Сделайте глубокий вдох и переведите взгляд вдаль. Короткий отдых помогает перевести разобранные 15 карточек в долговременную память.
            </p>
            <div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;width:100%;max-width:360px;">
              <button type="button" data-action="skip-srs-zen-pause" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" style="width:100%;">Перейти к итогам спринта</button>
              <button type="button" data-action="start-next-srs-sprint" class="btn btn-ghost srs-notes-btn" style="padding:10px 18px;border-radius:12px;font-weight:600;font-size:0.86rem;cursor:pointer;">Следующий спринт без паузы</button>
            </div>
          </div>
          ` : `
          <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:20px;padding:44px 28px;text-align:center;border-radius:28px;position:relative;overflow:hidden;">
            <div style="font-size:3.2rem;margin-bottom:12px;animation:pulseGentle 3.6s ease-in-out infinite;display:inline-block;filter:drop-shadow(0 0 14px ${isLightThemeActive() ? 'rgba(124,58,237,0.32)' : 'rgba(16,185,129,0.45)'});">✨</div>
            <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLightThemeActive() ? '#5b21b6' : '#10b981'};font-size:0.75rem;font-weight:700;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.06em;">
              Спринт ${safeSprintNum} завершён · Память в тонусе
            </div>
            <h2 style="font-size:1.45rem;font-weight:800;color:var(--ink);margin:0 0 8px;">15 карточек закреплены в памяти</h2>
            <p style="font-size:0.92rem;color:var(--ink-muted);max-width:460px;margin:0 auto 20px;line-height:1.6;">
              Ровный темп микрообучения без перегрузки.
            </p>
            <div style="display:flex;gap:10px;justify-content:center;margin-bottom:24px;flex-wrap:wrap;">
              <span class="cocoon-pill" style="display:inline-flex;align-items:center;gap:6px;"><span style="display:inline-flex;align-items:center;line-height:1;transform:translateY(-0.5px);flex-shrink:0;">⚡</span><span>${escapeHtmlStr(remainingLabel)}: <b>${safeRem}</b></span></span>
              <span class="cocoon-pill" style="display:inline-flex;align-items:center;gap:6px;"><span style="display:inline-flex;align-items:center;line-height:1;transform:translateY(-0.5px);flex-shrink:0;">🔥</span><span>Стрик: <b>${state.streak || 1} дн</b></span></span>
            </div>
            <div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;width:100%;max-width:360px;margin:0 auto;">
              <button type="button" data-action="start-next-srs-sprint" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" style="width:100%;">Следующий спринт (15 карточек)</button>
              <a href="#/srs" class="btn btn-ghost srs-notes-btn" style="padding:10px 18px;border-radius:12px;font-weight:600;font-size:0.86rem;text-decoration:none;display:inline-flex;align-items:center;gap:6px;">К плану на день</a>
            </div>
          </div>
          `}
        </div>`;
}

function viewCardsHub(){

  const _curTodayKey = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  if(cardsHubState.savedDate !== _curTodayKey){
    cardsHubState.savedDate = _curTodayKey;
    cardsHubState.completed = false;
    cardsHubState.dueQueue = [];
    cardsHubState.duePos = 0;
    cardsHubState.reviewedDueIndices = {};
    cardsHubState.reviewedCardIndices = {};
    cardsHubState.reviewedNoteSteps = {};
    cardsHubState.sprintNum = 1;
    cardsHubState.hubDoneToday = 0;
    cardsHubState.sprintStep = 0;
    cardsHubState.sprintStartPos = 0;
    cardsHubState.sprintFinished = false;
    cardsHubState.sprintPhase = null;
    cardsHubState.flipped = false;
    cardsHubState.rescueCardKey = null;
  }

  const sprintStepNum = Math.min(15, (Number(cardsHubState.sprintStep) || 0) + 1);

  const noteSrsStats = getNoteSpacedRepetitionStats();

  const srsGlobalStats = getSpacedRepetitionStats();

  if(cardsHubState.hubTab === 'notes'){

    return viewNotesSrsHub(noteSrsStats);

  }

  let allDeckIds = Object.keys(ALL_DECKS_COMBINED).sort();

  if(!ALL_DECKS_COMBINED[cardsHubState.deckId]) cardsHubState.deckId = allDeckIds[0];

  const cardsEchVal = (typeof resolveEchelonId === 'function' && cardsHubState.echelonFilter !== 'all' && cardsHubState.echelonFilter !== 'gaps')
    ? resolveEchelonId(cardsHubState.echelonFilter)
    : cardsHubState.echelonFilter;

  const cardsEchList = (typeof getOrderedEchelons === 'function')
    ? getOrderedEchelons()
    : [
        { id: 'start', tier: 1, icon: '🌱', shortTitle: 'Старт' },
        { id: 'junior', tier: 2, icon: '⚡', shortTitle: 'Junior' },
        { id: 'junior_plus', tier: 3, icon: '🚀', shortTitle: 'Junior+' },
        { id: 'middle_bigtech', tier: 4, icon: '🏛️', shortTitle: 'Middle / BigTech' }
      ];

  const echelonOpts = `

    <option value="all" ${cardsEchVal==='all'?'selected':''}>🎯 Все 4 эшелона</option>` +

    cardsEchList.map(ech => `<option value="${ech.id}" ${cardsEchVal===ech.id?'selected':''}>${ech.icon} Эшелон ${ech.tier} · ${ech.shortTitle}</option>`).join('') + `

    <option value="gaps" ${cardsEchVal==='gaps'?'selected':''}>🎯 Пробелы диагностики</option>`;

  const unitPluralDecks = typeof pluralizeRu === 'function' ? pluralizeRu(allDeckIds.length, 'колода', 'колоды', 'колод') : 'колод';

  const unitOpts = `<option value="all" ${cardsHubState.unitFilter==='all'?'selected':''}>Все уроки и модули (${allDeckIds.length} ${unitPluralDecks})</option>` +

    ALL_UNITS_COMBINED.map(u => `<option value="${u.id}" ${cardsHubState.unitFilter===u.id?'selected':''}>[Эшелон ${getEffectiveUnitTier(u.id)}] ${cleanUnitTitle(u.id, u.title)}</option>`).join('');

  let filteredDecks = allDeckIds;

  if(cardsHubState.echelonFilter === 'gaps'){

    const gapSet = new Set();

    (state.diagnosticGaps || []).forEach(sid => {

      const sk = PY_SKILLS_BY_ID[sid];

      if(sk) (sk.fIds || []).forEach(fid => gapSet.add(fid));

    });

    if(gapSet.size > 0) filteredDecks = filteredDecks.filter(d => gapSet.has(d));

  } else if(cardsHubState.echelonFilter !== 'all'){

    if(typeof getDeckEchelonId === 'function' && typeof resolveEchelonId === 'function'){

      const targetEchId = resolveEchelonId(cardsHubState.echelonFilter);

      filteredDecks = filteredDecks.filter(d => getDeckEchelonId(d) === targetEchId);

    } else {

      const targetTier = parseInt(cardsHubState.echelonFilter, 10);

      filteredDecks = filteredDecks.filter(d => getDeckInterviewTier(d) === targetTier);

    }

  }

  if(cardsHubState.unitFilter !== 'all'){

    const u = ALL_UNITS_COMBINED.find(x => x.id === cardsHubState.unitFilter);

    if(u){

      const setF = new Set();

      u.skills.forEach(s => s.fIds.forEach(f => setF.add(f)));

      filteredDecks = filteredDecks.filter(d => setF.has(d));

    }

  }

  if(!filteredDecks.length) filteredDecks = allDeckIds;

  if(filteredDecks.length && !filteredDecks.includes(cardsHubState.deckId)){

    cardsHubState.deckId = filteredDecks[0];

  }

  let deckOpts = filteredDecks.map(id => {

    const d = ALL_DECKS_COMBINED[id];

    const cleanTitle = (d.title || id).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim();

    return `<option value="${id}" ${cardsHubState.deckId===id?'selected':''}>${escapeHtmlStr(cleanTitle)}</option>`;

  }).join('');

  if(cardsHubState.dueMode !== false){

    cardsHubState.dueMode = true;

  }

  const flowTabsHTML = buildSrsFlowTabsHTML('cards', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0);

  if(cardsHubState.dueMode){

    if(cardsHubState.completed){

      const freshDueCheck = collectDueCardsQueue();

      if(freshDueCheck.length > 0){

        cardsHubState.completed = false;

        cardsHubState.dueQueue = freshDueCheck;

        cardsHubState.duePos = 0;

        cardsHubState.reviewedDueIndices = {};

        cardsHubState.sprintStartPos = -Math.max(0, Math.min(14, Number(cardsHubState.sprintStep) || 0));

      }

    } else if(!Array.isArray(cardsHubState.dueQueue) || cardsHubState.dueQueue.length === 0){

      cardsHubState.dueQueue = collectDueCardsQueue();

      cardsHubState.duePos = 0;

    }

    const qLen = cardsHubState.dueQueue.length;

    const duePos = Math.min(cardsHubState.duePos || 0, Math.max(0, qLen - 1));

    // Проверка на финал микро-спринта (15 карточек) ПЕРЕД активной карточкой и пустым пулом:
    if(!cardsHubState.completed && cardsHubState.sprintFinished){
      const isZenPhase = (cardsHubState.sprintPhase === 'zen');
      const sprintNumVal = (Number(cardsHubState.sprintNum) || 2) - 1;
      const dueRem = Math.max(0, qLen - duePos);
      return buildSrsSprintFinishHTML(isZenPhase, sprintNumVal, dueRem, 'В очереди', dueRem, noteSrsStats.dueCount || 0);
    }

    if(cardsHubState.completed || qLen === 0 || cardsHubState.duePos >= qLen){

      const hasAnyStudiedCards = (

        (state.reviewedDecks && state.reviewedDecks.length > 0) ||

        Object.keys(state.cardSrs || {}).length > 0 ||

        Object.keys(state.cardRatings || {}).some(k => Number(state.cardRatings[k]) > 0)

      );

      const wasCompletedToday = Boolean(cardsHubState.completed || (cardsHubState.duePos >= qLen && qLen > 0) || (qLen === 0 && hasAnyStudiedCards));

      if(wasCompletedToday && !cardsHubState.completed){

        cardsHubState.completed = true;

      }

      const isDayOne = (!wasCompletedToday && !hasAnyStudiedCards);

      // Если очередь на сегодня уже была полностью завершена — показываем Zen-экран отдыха

      if(wasCompletedToday){

        const todayKey = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

        const reviewedTodayCardsCount = Object.values(state.cardSrs || {}).filter(it => it && it.lastReview === todayKey).length;

        const nextSrsAfterCards = (typeof getNextSrsStream === 'function') ? getNextSrsStream('cards') : null;
        const cardsDonePrimaryHref = nextSrsAfterCards ? nextSrsAfterCards.href : '#/path';
        const cardsDonePrimaryText = nextSrsAfterCards ? nextSrsAfterCards.nextLabel : 'К следующему уроку на Пути';

        return `

        <div class="container cards-hub-container" style="padding-bottom:60px;max-width:700px;margin:0 auto;">

          ${(typeof buildSrsHeaderBarHTML === 'function' ? buildSrsHeaderBarHTML('cards', 0, noteSrsStats.dueCount || 0) : '')}

          <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:20px;padding:44px 28px;text-align:center;border-radius:28px;position:relative;overflow:hidden;">

            <div style="font-size:3.4rem;margin-bottom:12px;animation:pulseGentle 3.6s ease-in-out infinite;display:inline-block;filter:drop-shadow(0 0 14px ${isLightThemeActive() ? 'rgba(124,58,237,0.32)' : 'rgba(16,185,129,0.45)'});">✨</div>

            <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLightThemeActive() ? '#5b21b6' : '#10b981'};font-size:0.75rem;font-weight:700;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.06em;">Дзен-пауза · Память в тонусе</div>

            <h2 style="font-size:1.45rem;font-weight:800;color:var(--ink);margin:0 0 8px;">Очередь повторений чиста</h2>

            <p style="font-size:0.92rem;color:var(--ink-muted);max-width:480px;margin:0 auto 20px;line-height:1.6;">

              Все карточки на сегодня закреплены в долговременной памяти.${nextSrsAfterCards ? ' Можно перейти к следующему потоку или вернуться к плану дня.' : ' Время для нового материала на Пути!'}

            </p>

            <div style="display:flex;gap:10px;justify-content:center;margin-bottom:26px;flex-wrap:wrap;">

              <span class="cocoon-pill" style="display:inline-flex;align-items:center;gap:6px;"><span style="display:inline-flex;align-items:center;line-height:1;transform:translateY(-0.5px);flex-shrink:0;">⚡</span><span>Повторено: <b>${reviewedTodayCardsCount || srsGlobalStats.dueTodayCardsCount || 1}</b></span></span>

              <span class="cocoon-pill" style="display:inline-flex;align-items:center;gap:6px;"><span style="display:inline-flex;align-items:center;line-height:1;transform:translateY(-0.5px);flex-shrink:0;">🔥</span><span>Стрик: <b>${state.streak || 1} дн</b></span></span>

            </div>

            <div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;">

              <a href="${cardsDonePrimaryHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" style="max-width:340px;">${escapeHtmlStr(cardsDonePrimaryText)}</a>

              <a href="#/srs" class="btn btn-ghost srs-notes-btn" style="padding:12px 20px;border-radius:12px;font-weight:600;font-size:0.86rem;text-decoration:none;display:inline-flex;align-items:center;gap:7px;transition:all .18s ease;">К плану на день</a>

              <button type="button" data-action="restart-cards-practice" class="btn btn-ghost srs-notes-btn" style="padding:12px 20px;border-radius:12px;font-weight:600;font-size:0.86rem;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:all .18s ease;"><span style="display:inline-flex;align-items:center;line-height:1;transform:translateY(-0.5px);flex-shrink:0;">🔄</span><span>Повторить ещё раз</span></button>

            </div>

          </div>

        </div>`;

      }

      // Если очередь пуста (первый день или пустой пул) — открываем свободную ознакомительную тренировку по открытой колоде (Инвариант 1.10)

      const freeDeckId = cardsHubState.deckId || (Array.isArray(allDeckIds) && allDeckIds[0]) || '1.1.1';

      const freeDeck = ALL_DECKS_COMBINED[freeDeckId] || {title: 'Основы Python', cards: []};

      const freeCards = freeDeck.cards || [];

      const freeIdx = Math.max(0, Math.min(cardsHubState.cardIdx || 0, Math.max(0, freeCards.length - 1)));

      const curCard = freeCards[freeIdx] || {q: 'Карточка загружается...', a: 'Ответ загружается...'};

      const cur = curCard;

      const curKey = freeDeckId + ':' + freeIdx;

      const isFlipped = !!cardsHubState.flipped;

      const showFreeRescue = !isFlipped && (
        cardsHubState.rescueCardKey === curKey ||
        (typeof isCardRescuePrimed === 'function' ? isCardRescuePrimed(curKey) : !!(window.__rescuePrimedCards && window.__rescuePrimedCards[curKey]))
      );

      const freeRescueHTML = (showFreeRescue && typeof buildActiveRescueScaffoldHTML === 'function')
        ? buildActiveRescueScaffoldHTML(curCard.a, curCard.q, curKey)
        : '';

      const srsP = typeof computeRemNoteIntervals === 'function' ? computeRemNoteIntervals(curKey) : {again:{days:1},hard:{days:2},good:{days:3},easy:{days:7}};

      const cleanTitle = (typeof formatDeckTopicTitle === 'function')

        ? formatDeckTopicTitle(freeDeck.title || freeDeckId)

        : (freeDeck.title || freeDeckId).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '');

      return `

    <div class="container cards-hub-container" style="max-width:700px;margin:0 auto;">

      ${(typeof buildSrsHeaderBarHTML === 'function' ? buildSrsHeaderBarHTML('cards', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0) : '')}

      <!-- Уровень 2: Единая строка контекста колоды и прогресса сессии (Deck & Beads Bar, 32px) -->

      ${(typeof buildSrsDeckContextBarHTML === 'function' ? buildSrsDeckContextBarHTML(cleanTitle, freeCards.length, freeIdx, (i) => {

        const ck = freeDeckId + ':' + i;

        const r = (state.cardRatings && state.cardRatings[ck]) ? Number(state.cardRatings[ck]) : 0;

        const cO = freeCards[i];

        const rawQ = cO && cO.q ? cO.q.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';

        return { rating: r, preview: rawQ ? ` · ${rawQ.slice(0, 50)}` : '' };

      }, 'data-hub-goto-card', echelonOpts, unitOpts, deckOpts) : '')}

      <div class="cards-hub-content" style="width:100%;max-width:700px;margin:0 auto;box-sizing:border-box;">

        <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:0 auto;padding:0;perspective:1200px;box-sizing:border-box;">

          <div class="fc-card demo-card ${isFlipped ? 'is-flipped fc-card--flipped' : ''}" id="srs-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-hub-flip data-action="flip-card" style="width:100%;max-width:700px;box-sizing:border-box;">

            <!-- Лицевая грань: Вопрос (Liquid Obsidian Glass) -->

            <div class="card-face card-front fc-card-front">

              ${buildFlashcardTopFrontHTML(curKey, freeIdx, freeCards.length, 'data-hub-rescue', showFreeRescue, false)}

              <div class="fc-card-body fc-q" id="srs-card-prompt" style="margin:auto 0;padding:16px 0 12px;font-size:clamp(1.15rem, 2.1vw, 1.35rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(cur.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(cur.q) : cur.q)}</div>

              ${freeRescueHTML}

            </div>

            <!-- Оборотная грань: Ответ (Mastery Emerald) -->

            <div class="card-face card-back fc-card-back">

              ${buildFlashcardTopBackHTML(curKey, freeIdx, freeCards.length, 'data-action="flip-card"', true, false)}

              <div class="fc-card-body" style="margin:auto 0;padding:12px 0;width:100%;">

                <div class="fc-q-sub" style="font-size:0.88rem;font-weight:600;line-height:1.4;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};opacity:${isLightThemeActive() ? '1' : '0.85'};margin-bottom:6px;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(cur.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(cur.q) : cur.q)}</div>

                <div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>

                <div class="fc-a-mastery" id="srs-card-answer" style="font-size:1.06rem;line-height:1.6;color:${isLightThemeActive() ? '#0f172a' : '#ffffff'};font-weight:500;">${typeof formatCardAnswerHTML === 'function' ? formatCardAnswerHTML(curCard.a) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.a) : curCard.a)}</div>

              </div>

            </div>

          </div>

        </main>

        ${(typeof buildSrsRatingDockHTML === 'function' ? buildSrsRatingDockHTML(srsP, isFlipped) : '')}

      </div>

    </div>`;

    }

    let item = (cardsHubState.dueQueue && cardsHubState.dueQueue[duePos]) || null;

    if(!item){

      cardsHubState.dueQueue = collectDueCardsQueue();

      cardsHubState.duePos = 0;

      item = (cardsHubState.dueQueue && cardsHubState.dueQueue[0]) || null;

      if(!item){

        cardsHubState.completed = true;

        return viewCardsHub();

      }

    }

    const safeItem = item || {deckId: cardsHubState.deckId || '1.1.1', cardIdx: 0};

    const dObj = ALL_DECKS_COMBINED[safeItem.deckId] || {title: safeItem.deckId, cards: []};

    const cObj = (dObj.cards || [])[safeItem.cardIdx] || {q: 'Карточка загружается...', a: 'Ответ загружается...'};

    const cur = cObj;

    const curCard = cObj;

    const curCardKey = safeItem.deckId + ':' + safeItem.cardIdx;

    const cleanDeckName = (typeof formatDeckTopicTitle === 'function')

      ? formatDeckTopicTitle(dObj.title || safeItem.deckId)

      : (dObj.title || safeItem.deckId).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim();

    const showActiveRescue = !cardsHubState.flipped && (

      cardsHubState.rescueCardKey === curCardKey ||

      (typeof isCardRescuePrimed === 'function' ? isCardRescuePrimed(curCardKey) : !!(window.__rescuePrimedCards && window.__rescuePrimedCards[curCardKey]))

    );

    const rescueHTML = (showActiveRescue && typeof buildActiveRescueScaffoldHTML === 'function')

      ? buildActiveRescueScaffoldHTML(cObj.a, cObj.q, curCardKey)

      : '';

    const srsPrev = typeof computeRemNoteIntervals === 'function' ? computeRemNoteIntervals(curCardKey) : {again:{days:1},hard:{days:2},good:{days:3},easy:{days:7}};

    return `

    <div class="container cards-hub-container" style="max-width:700px;margin:0 auto;">

      ${buildSrsHeaderBarHTML('cards', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0)}

      <!-- Уровень 2: Единая строка контекста колоды и прогресса сессии (Deck & Beads Bar) -->

      ${(typeof buildSrsDeckContextBarHTML === 'function' ? buildSrsDeckContextBarHTML(cleanDeckName, qLen, duePos, cardsHubState.dueQueue || [], 'data-hub-goto-due', echelonOpts, unitOpts, deckOpts) : '')}

      <div class="cards-hub-content" style="width:100%;max-width:700px;margin:0 auto;box-sizing:border-box;">

        <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:0 auto;padding:0;perspective:1200px;box-sizing:border-box;">

          <div class="fc-card demo-card ${cardsHubState.flipped ? 'is-flipped fc-card--flipped' : ''}" id="srs-active-card" data-flipped="${cardsHubState.flipped ? 'true' : 'false'}" data-hub-flip data-action="flip-card" style="width:100%;max-width:700px;box-sizing:border-box;">

            

            <!-- Лицевая грань: Вопрос (Liquid Obsidian Glass) -->

            <div class="card-face card-front fc-card-front">

              ${buildFlashcardTopFrontHTML(curCardKey, duePos, qLen, 'data-hub-rescue', showActiveRescue, false)}

              <div class="fc-card-body fc-q" id="srs-card-prompt" style="margin:auto 0;padding:16px 0 12px;font-size:clamp(1.15rem, 2.1vw, 1.35rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(cur.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(cur.q) : cur.q)}</div>

              ${rescueHTML}

            </div>

            <!-- Оборотная грань: Ответ (Mastery Emerald) -->

            <div class="card-face card-back fc-card-back">

              ${buildFlashcardTopBackHTML(curCardKey, duePos, qLen, 'data-action="flip-card"', true, false)}

              <div class="fc-card-body" style="margin:auto 0;padding:12px 0;width:100%;">

                <div class="fc-q-sub" style="font-size:0.88rem;font-weight:600;line-height:1.4;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};opacity:${isLightThemeActive() ? '1' : '0.85'};margin-bottom:6px;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(cur.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(cur.q) : cur.q)}</div>

                <div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>

                <div class="fc-a-mastery" id="srs-card-answer" style="font-size:1.06rem;line-height:1.6;color:${isLightThemeActive() ? '#0f172a' : '#ffffff'};font-weight:500;">${typeof formatCardAnswerHTML === 'function' ? formatCardAnswerHTML(curCard.a) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.a) : curCard.a)}</div>

              </div>

            </div>

          </div>

        </main>

        <!-- Зона Большого Пальца (Thumb Zone) & Закон Хика (Hick's Law) -->

        ${buildSrsRatingDockHTML(srsPrev, cardsHubState.flipped)}

      </div>

    </div>`;

  }

  {

  const allDeckIds = Object.keys(ALL_DECKS_COMBINED);

  const deck = ALL_DECKS_COMBINED[cardsHubState.deckId];

  const cards = deck.cards || [];

  const cIdx = Math.min(cardsHubState.cardIdx, Math.max(0, cards.length - 1));

  const cur = cards[cIdx] || {q:'', a:''};

  const curCard = cur;

  const curCardKey = cardsHubState.deckId + ':' + cIdx;

  const linkedSkills = DECK_TO_SKILLS_MAP[deck.id] || [];

  const primarySkill = linkedSkills[0] || ALL_PY_SKILLS[0];

  const cleanCurDeckTitle = (typeof formatDeckTopicTitle === 'function')

    ? formatDeckTopicTitle(deck.title || cardsHubState.deckId)

    : (deck.title || cardsHubState.deckId).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim();

  deckOpts = filteredDecks.map(fid => {

    const d = ALL_DECKS_COMBINED[fid];

    const done = state.reviewedDecks.includes(fid);

    const cleanDeckTitle = (d.title || fid).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim();

    const cardsCount = (d.cards || []).length;

    const cardsPlural = typeof pluralizeRu === 'function' ? pluralizeRu(cardsCount, 'карточка', 'карточки', 'карточек') : 'карточек';

    return `<option value="${fid}" ${fid===cardsHubState.deckId?'selected':''}>${done?'✓ ':''}${cleanDeckTitle} · ${cardsCount} ${cardsPlural}</option>`;

  }).join('');

  if(!cardsHubState.completed && cardsHubState.sprintFinished && cards.length > 0){

    const isZenPhaseFree = (cardsHubState.sprintPhase === 'zen');

    const sprintNumValFree = (Number(cardsHubState.sprintNum) || 2) - 1;

    const deckRemCount = Math.max(0, cards.length - cIdx);

    return buildSrsSprintFinishHTML(isZenPhaseFree, sprintNumValFree, deckRemCount, 'Осталось в колоде', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0);

  }

  if(cardsHubState.completed && cards.length > 0){

    const curDeckIdx = filteredDecks.indexOf(cardsHubState.deckId);

    const nextDeckId = (curDeckIdx >= 0 && curDeckIdx + 1 < filteredDecks.length) ? filteredDecks[curDeckIdx + 1] : null;

    const nextDeck = nextDeckId ? ALL_DECKS_COMBINED[nextDeckId] : null;

    const cleanNextDeckTitle = nextDeck ? (nextDeck.title || nextDeckId).replace(/^Ф-\d+\s*[:·•\-]\s*/i, '').trim() : '';

    return `

    <div class="container cards-hub-container" style="padding-bottom:84px;max-width:760px;margin:0 auto;">

      ${buildSrsDailyProgressBarHTML()}

      ${flowTabsHTML}

      <div class="cards-hub-header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">

        <div>

          <span class="sr-only">Интервальное повторение RemNote · 287 колод · 6 135 карточек</span>

          <h1 style="margin:0;font-size:1.45rem;font-weight:800;">🎉 Колода изучена!</h1>

          <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">

            Тема: <span style="color:var(--gold);font-weight:600;">${cleanCurDeckTitle}</span>

          </div>

        </div>

        <div class="cards-hub-header-actions" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">

          ${(() => {

            const srsStats = typeof getSpacedRepetitionStats === 'function' ? getSpacedRepetitionStats() : {dueTodayCardsCount:0, masteredCardsCount:0};

            const dueBtn = srsStats.dueTodayCardsCount > 0 ? `<button type="button" class="btn btn-burgundy" data-hub-review-due style="padding:6px 12px;font-size:.78rem;font-weight:700;" title="Запустить повторение карточек, запланированных на сегодня">🔥 Повторить на сегодня (<b>${srsStats.dueTodayCardsCount}</b>)</button>` : `<button type="button" class="btn btn-ghost" data-hub-review-due style="padding:6px 12px;font-size:.78rem;" title="Вернуться к суточной очереди повторения">⚡ Суточная очередь</button>`;

            const revPill = state.reviewedDecks.length > 0

              ? `<span class="cocoon-pill" style="font-size:0.78rem;">Изучено: <b>${state.reviewedDecks.length} / ${allDeckIds.length}</b></span>`

              : `<span class="cocoon-pill" style="font-size:0.78rem;">🌱 <b>0 изучено</b> · Старт повторения</span>`;

            return `${dueBtn}${revPill}`;

          })()}

          <a href="#/docs" class="btn btn-ghost" data-hub-cheatsheet style="padding:6px 11px;font-size:.78rem;" title="Открыть инженерный справочник">💡 Шпаргалка</a>

          ${primarySkill ? `<a href="#${primarySkill.routePrefix}/skill/${primarySkill.id}" class="btn btn-ghost" style="padding:6px 11px;font-size:.78rem;">💻 К практике темы</a>` : ''}

          <a href="#/" class="btn btn-ghost" style="padding:6px 11px;font-size:.78rem;text-decoration:none;" title="Вернуться к карте обучения">🗺️ На Путь</a>

        </div>

      </div>

      <div class="cards-hub-controls">

        <div class="cards-hub-subfilters">

          <select id="cards-echelon-filter" class="srs-deck-filter-select" style="min-height:auto;padding:8px 10px;font-size:.82rem;">${echelonOpts}</select>

          <select id="cards-unit-select" class="srs-deck-filter-select" style="min-height:auto;padding:8px 10px;font-size:.82rem;">${unitOpts}</select>

        </div>

        <select id="cards-deck-select" class="srs-deck-filter-select" style="min-height:auto;padding:8px 10px;font-size:.85rem;font-weight:600;">${deckOpts}</select>

      </div>

      <div class="panel srs-zen-rest-screen" style="padding:32px 24px;text-align:center;margin-top:20px;border-radius:24px;">

        <div style="font-size:3rem;margin-bottom:12px;">🏆</div>

        <h2 style="margin:0 0 10px;">Все ${cards.length} ${typeof pluralizeRu === 'function' ? pluralizeRu(cards.length, 'карточка', 'карточки', 'карточек') : 'карточек'} колоды «${cleanCurDeckTitle}» успешно пройдены!</h2>

        <p class="meta" style="max-width:540px;margin:0 auto 24px;line-height:1.55;">Колода успешно добавлена в интервальное повторение. Теперь закрепите теорию практическим написанием кода в тренажёре или переходите к следующей теме.</p>

        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;align-items:center;">

          ${primarySkill ? `<a href="#${primarySkill.routePrefix}/skill/${primarySkill.id}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" style="max-width:300px;">💻 Перейти к практике темы</a>` : ''}

          ${nextDeckId ? `<button class="btn btn-clay btn-lg" data-hub-next-deck="${nextDeckId}" style="border-radius:12px;">Следующая колода: ${cleanNextDeckTitle}</button>` : ''}

          <button class="btn btn-ghost btn-lg" data-hub-restart-deck style="border-radius:12px;">🔄 Повторить колоду сначала</button>

        </div>

      </div>

    </div>`;

  }

  const showActiveRescue = !cardsHubState.flipped && (

    cardsHubState.rescueCardKey === curCardKey ||

    (typeof isCardRescuePrimed === 'function' ? isCardRescuePrimed(curCardKey) : !!(window.__rescuePrimedCards && window.__rescuePrimedCards[curCardKey]))

  );

  const rescueHTML = (showActiveRescue && typeof buildActiveRescueScaffoldHTML === 'function')

    ? buildActiveRescueScaffoldHTML(cur.a, cur.q, curCardKey)

    : '';

  const srsPrev = typeof computeRemNoteIntervals === 'function' ? computeRemNoteIntervals(curCardKey) : {again:{days:1},hard:{days:2},good:{days:3},easy:{days:7}};

  return `

    <div class="container cards-hub-container" style="max-width:700px;margin:0 auto;padding-bottom:84px;">

      ${buildSrsHeaderBarHTML('cards', srsGlobalStats.dueTodayCardsCount || 0, noteSrsStats.dueCount || 0)}

      <!-- Уровень 2: Единая строка контекста колоды и прогресса сессии (Deck & Beads Bar) -->

      ${(typeof buildSrsDeckContextBarHTML === 'function' ? buildSrsDeckContextBarHTML(cleanCurDeckTitle, cards.length, cIdx, (i) => {

        const ck = cardsHubState.deckId + ':' + i;

        const r = (state.cardRatings && state.cardRatings[ck]) ? Number(state.cardRatings[ck]) : 0;

        const cO = cards[i];

        const rawQ = cO && cO.q ? cO.q.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';

        return { rating: r, preview: rawQ ? ` · ${rawQ.slice(0, 50)}` : '' };

      }, 'data-hub-goto-card', echelonOpts, unitOpts, deckOpts) : '')}

      <div class="cards-hub-content" style="width:100%;max-width:700px;margin:0 auto;box-sizing:border-box;">

        <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:0 auto;padding:0;perspective:1200px;box-sizing:border-box;">

          <div class="fc-card demo-card ${cardsHubState.flipped ? 'is-flipped fc-card--flipped' : ''}" id="srs-active-card" data-flipped="${cardsHubState.flipped ? 'true' : 'false'}" data-hub-flip data-action="flip-card" style="width:100%;max-width:700px;box-sizing:border-box;">

            

            <!-- Лицевая грань: Вопрос (Liquid Obsidian Glass) -->

            <div class="card-face card-front fc-card-front">

              ${buildFlashcardTopFrontHTML(curCardKey, cIdx, cards.length, 'data-hub-rescue', showActiveRescue, false)}

              <div class="fc-card-body fc-q" id="srs-card-prompt" style="margin:auto 0;padding:16px 0 12px;font-size:clamp(1.15rem, 2.1vw, 1.35rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(cur.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(cur.q) : cur.q)}</div>

              ${rescueHTML}

            </div>

            <!-- Оборотная грань: Ответ (Mastery Emerald) -->

            <div class="card-face card-back fc-card-back">

              ${buildFlashcardTopBackHTML(curCardKey, cIdx, cards.length, 'data-action="flip-card"', true, false)}

              <div class="fc-card-body" style="margin:auto 0;padding:12px 0;width:100%;">

                <div class="fc-q-sub" style="font-size:0.88rem;font-weight:600;line-height:1.4;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};opacity:${isLightThemeActive() ? '1' : '0.85'};margin-bottom:6px;">${typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(cur.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(cur.q) : cur.q)}</div>

                <div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>

                <div class="fc-a-mastery" id="srs-card-answer" style="font-size:1.06rem;line-height:1.6;color:${isLightThemeActive() ? '#0f172a' : '#ffffff'};font-weight:500;">${typeof formatCardAnswerHTML === 'function' ? formatCardAnswerHTML(curCard.a) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.a) : curCard.a)}</div>

              </div>

            </div>

          </div>

        </main>

        <!-- Зона Большого Пальца (Thumb Zone) & Закон Хика (Hick's Law) -->

        ${buildSrsRatingDockHTML(srsPrev, cardsHubState.flipped)}

      </div>

    </div>`;

}

}

/* ================= 401-TASK CODING TRAINER HUB (#/practice) ================= */

const _initPracPos = (state && state.practiceHubPos && typeof state.practiceHubPos === 'object') ? state.practiceHubPos : {};

let practiceHubState = {

  echelonFilter: _initPracPos.echelonFilter || 'all',

  tierFilter: _initPracPos.tierFilter || 'all',

  catFilter: _initPracPos.catFilter || 'all',

  statusFilter: _initPracPos.statusFilter || 'all',

  search: _initPracPos.search || '',

  taskId: (typeof _initPracPos.taskId === 'number') ? _initPracPos.taskId : 240,

  codeDraft: '',

  hintLevel: typeof _initPracPos.hintLevel === 'number' ? _initPracPos.hintLevel : 0,

  runStatus: null,

  runOutput: '',

  mobileFiltersOpen: false

};

window.practiceHubState = practiceHubState;

function savePracticeHubPosState(){

  ensureExtendedState();

  state.practiceHubPos = {

    echelonFilter: practiceHubState.echelonFilter || 'all',

    tierFilter: practiceHubState.tierFilter || 'all',

    catFilter: practiceHubState.catFilter || 'all',

    statusFilter: practiceHubState.statusFilter || 'all',

    search: practiceHubState.search || '',

    taskId: practiceHubState.taskId || 240,

    hintLevel: practiceHubState.hintLevel || 0,

    updatedAt: Date.now()

  };

  saveState(state);

}

function selectPracticeTask(tid){

  const ed = document.getElementById('prac-code-editor');

  if(ed && ed.value && practiceHubState.taskId){

    saveIdeDraft(practiceHubState.taskId, ed.value);

  }

  const t = IDE_TASKS_BY_ID[tid] || IDE_TASKS[0];

  practiceHubState.taskId = t.id;

  practiceHubState.codeDraft = getIdeDraft(t.id, t.initialCode);

  if(ed) ed.value = practiceHubState.codeDraft;

  practiceHubState.hintLevel = 0;

  practiceHubState.runStatus = null;

  practiceHubState.runOutput = '';

  savePracticeHubPosState();

}

function viewPracticeHub(){

  const solvedMap = getIdeSolvedMap();

  const totalSolved = countSolvedIdeTasks(solvedMap);

  if(!practiceHubState.codeDraft && IDE_TASKS_BY_ID[practiceHubState.taskId]){

    practiceHubState.codeDraft = getIdeDraft(practiceHubState.taskId, IDE_TASKS_BY_ID[practiceHubState.taskId].initialCode);

  }

  const gapTaskIds = new Set();

  (state.diagnosticGaps || []).forEach(sid => {

    const sk = PY_SKILLS_BY_ID[sid];

    if(sk) (sk.taskIds || []).forEach(tid => gapTaskIds.add(tid));

  });

  const tiers = ['🥚 Уровень 1','🐣 Уровень 2','🐢 Уровень 3','🦊 Уровень 4','🦅 Уровень 5','🦁 Уровень 6','👑 Уровень 7'];

  const pracEchFilterVal = (practiceHubState.echelonFilter !== 'all' && practiceHubState.echelonFilter !== 'gaps')
    ? resolveEchelonId(practiceHubState.echelonFilter)
    : practiceHubState.echelonFilter;

  const filtered = IDE_TASKS.filter(t => {

    if(pracEchFilterVal === 'gaps'){

      if(gapTaskIds.size > 0 && !gapTaskIds.has(t.id)) return false;

      if(gapTaskIds.size === 0 && getTaskEchelonId(t.id) !== 'start') return false;

    } else if(pracEchFilterVal !== 'all'){

      if(getTaskEchelonId(t.id) !== pracEchFilterVal) return false;

    }

    if(practiceHubState.tierFilter !== 'all' && t.tier !== practiceHubState.tierFilter) return false;

    const isPyCore = (t.id >= 240 && t.id <= 381) || String(t.topic).includes('Python Core');

    if(practiceHubState.catFilter === 'python' && !isPyCore) return false;

    if(practiceHubState.catFilter === 'backend' && isPyCore) return false;

    if(practiceHubState.statusFilter === 'solved' && solvedMap[t.id] !== 'solved') return false;

    if(practiceHubState.statusFilter === 'unsolved' && solvedMap[t.id] === 'solved') return false;

    if(practiceHubState.search){

      const q = practiceHubState.search.toLowerCase();

      if(!String(t.id).includes(q) && !t.title.toLowerCase().includes(q) && !t.topic.toLowerCase().includes(q)) return false;

    }

    return true;

  });

  const taskInFiltered = filtered.find(t => t.id === practiceHubState.taskId);

  const curTask = taskInFiltered || filtered[0] || IDE_TASKS_BY_ID[practiceHubState.taskId] || IDE_TASKS[0];

  if(!taskInFiltered && filtered.length > 0 && curTask && curTask.id !== practiceHubState.taskId){

    practiceHubState.taskId = curTask.id;

    practiceHubState.codeDraft = getIdeDraft(curTask.id, curTask.initialCode);

    practiceHubState.hintLevel = 0;

    practiceHubState.runStatus = null;

    practiceHubState.runOutput = '';

    savePracticeHubPosState();

  }

  // --- РЕЖИМ 1: ЕДИНЫЙ ZEN IDE (ПРИ РЕШЕНИИ КОНКРЕТНОЙ ЗАДАЧИ) ---

  if(practiceHubState.viewMode === 'ide'){

    const curFilteredIdx = filtered.length > 0 ? Math.max(0, filtered.findIndex(t => t.id === curTask.id)) : 0;

    const socraticHints = buildSocraticHintsForTask(curTask);

    const swiperHTML = `

      <div style="display:inline-flex;gap:4px;align-items:center;" class="prac-inline-swiper">

        <button type="button" class="btn btn-ghost" style="padding:3px 8px;font-size:.74rem;" data-prac-step="-1" ${filtered.length<=1?'disabled':''} title="Предыдущая задача">‹</button>

        <span style="font-size:.75rem;font-weight:700;color:var(--ink-muted);">${filtered.length>0 ? `${curFilteredIdx + 1}/${filtered.length}` : '0/0'}</span>

        <button type="button" class="btn btn-ghost" style="padding:3px 8px;font-size:.74rem;" data-prac-step="1" ${filtered.length<=1?'disabled':''} title="Следующая задача">›</button>

      </div>`;

    const backBtnHTML = `

      <button type="button" class="btn btn-ghost" data-prac-back-catalog style="padding:4px 10px;font-size:0.76rem;margin-right:4px;" title="Вернуться к каталогу задач">← К каталогу</button>

    `;

    const zenIdeHTML = buildUnifiedZenIdeHTML({

      task: curTask,

      editorId: 'prac-code-editor',

      codeDraft: practiceHubState.codeDraft,

      runStatus: practiceHubState.runStatus,

      runOutput: practiceHubState.runOutput,

      socraticHints: socraticHints,

      hintLevel: practiceHubState.hintLevel || 0,

      isSolved: solvedMap[curTask.id] === 'solved',

      mobTab: (practiceHubState.mobileTab === 'code' ? 'code' : 'spec'),

      context: 'hub',

      nextBtnLabel: (curFilteredIdx + 1 < filtered.length ? 'Следующая задача' : 'К каталогу задач'),

      nextBtnAttr: `data-prac-next-task="${curTask.id}"`,

      runBtnAttr: `data-prac-run="${curTask.id}"`,

      resetBtnAttr: `data-prac-reset="${curTask.id}"`,

      hintBtnAttr: `data-prac-hint`,

      mobTabAttr: `data-prac-mob-tab`,

      swiperHTML: swiperHTML,

      backBtnHTML: backBtnHTML,

      drawerTab: practiceHubState.drawerTab || 'tests',

      drawerCollapsed: practiceHubState.drawerCollapsed,

      failedAttempts: practiceHubState.failedAttempts || 0,

      lastSrsResult: practiceHubState.lastSrsResult || null,

      accSliceOpen: !!practiceHubState.accSliceOpen,

      accSocratesOpen: !!practiceHubState.accSocratesOpen

    });

    return `

      <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap" style="max-width:1180px;">

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">

          <div style="display:flex;align-items:center;gap:10px;">

            <button type="button" class="btn btn-ghost" data-prac-back-catalog style="padding:6px 12px;font-size:0.82rem;font-weight:700;">← Каталог задач (${totalSolved} / ${IDE_TASKS.length} решено)</button>

            <span style="font-size:0.82rem;color:var(--ink-muted);">Zen IDE тренажёр</span>

          </div>

          <a href="practice_ide.html" target="_blank" class="btn btn-ghost" style="padding:6px 12px;font-size:0.78rem;">Открыть полноэкранный тренажёр ↗</a>

        </div>

        ${zenIdeHTML}

      </div>`;

  }

  // --- РЕЖИМ 2: MASTER-DETAIL ВИТРИНА КАТАЛОГА 401 ЗАДАЧИ ---

  const orderedEchPrac = getOrderedEchelons();

  let echelonLabel = '🎯 Все 4 эшелона';

  if(pracEchFilterVal === 'gaps'){

    echelonLabel = '🎯 Пробелы';

  } else if(pracEchFilterVal !== 'all'){

    const pm = getEchelonMeta(pracEchFilterVal);

    echelonLabel = `${pm.icon} Эшелон ${pm.tier}`;

  }

  let catLabel = '🌐 Все модули';

  if(practiceHubState.catFilter === 'python') catLabel = '🐍 Python';

  else if(practiceHubState.catFilter === 'backend') catLabel = '⚙️ Backend';

  let tierLabel = 'Все уровни';

  if(practiceHubState.tierFilter !== 'all'){

    tierLabel = practiceHubState.tierFilter.replace('Уровень ', 'Ур. ');

  }

  let statusLabel = 'Все статусы';

  if(practiceHubState.statusFilter === 'unsolved') statusLabel = '⏳ Не решено';

  else if(practiceHubState.statusFilter === 'solved') statusLabel = '✓ Решено';

  const chipsBarHTML = `

    <div class="prac-chips-bar prac-quick-chips">

      <label class="prac-chip-select-pill prac-chip prac-chip--echelon ${practiceHubState.echelonFilter!=='all'?'is-active active':''}" title="Фильтр по эшелону собеседования">

        <select id="prac-echelon-filter" class="prac-chip-select">

          <option value="all" ${pracEchFilterVal==='all'?'selected':''}>🎯 Все 4 эшелона (${IDE_TASKS.length})</option>

          ${orderedEchPrac.map(ech => `<option value="${ech.id}" ${pracEchFilterVal===ech.id?'selected':''}>${ech.icon} Эшелон ${ech.tier} · ${ech.shortTitle}</option>`).join('')}

          <option value="gaps" ${pracEchFilterVal==='gaps'?'selected':''}>🎯 Пробелы диагностики</option>

        </select>

        <span class="prac-chip-display">${echelonLabel} ▾</span>

      </label>

      <label class="prac-chip-select-pill prac-chip prac-chip--cat ${practiceHubState.catFilter!=='all'?'is-active active':''}" title="Фильтр по стеку">

        <select id="prac-cat-filter" class="prac-chip-select">

          <option value="all" ${practiceHubState.catFilter==='all'?'selected':''}>🌐 Все модули (401)</option>

          <option value="python" ${practiceHubState.catFilter==='python'?'selected':''}>🐍 Python Core 1.1–1.9</option>

          <option value="backend" ${practiceHubState.catFilter==='backend'?'selected':''}>⚙️ Backend, SQL, FastAPI, Docker</option>

        </select>

        <span class="prac-chip-display">${catLabel} ▾</span>

      </label>

      <label class="prac-chip-select-pill prac-chip prac-chip--tier ${practiceHubState.tierFilter!=='all'?'is-active active':''}" title="Фильтр по уровню сложности">

        <select id="prac-tier-filter" class="prac-chip-select">

          <option value="all" ${practiceHubState.tierFilter==='all'?'selected':''}>Все уровни (🥚..👑)</option>

          ${tiers.map(tr => `<option value="${tr}" ${practiceHubState.tierFilter===tr?'selected':''}>${tr.replace('Уровень ', 'Ур. ')}</option>`).join('')}

        </select>

        <span class="prac-chip-display">${tierLabel} ▾</span>

      </label>

      <button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${practiceHubState.searchOpen || practiceHubState.search?'is-active active':''}" data-toggle-prac-search title="Поиск задачи">🔍</button>

      <label class="prac-chip-select-pill prac-chip prac-chip--status ${practiceHubState.statusFilter!=='all'?'is-active active':''}" title="Фильтр по статусу решения">

        <select id="prac-status-filter" class="prac-chip-select">

          <option value="all" ${practiceHubState.statusFilter==='all'?'selected':''}>Все статусы</option>

          <option value="unsolved" ${practiceHubState.statusFilter==='unsolved'?'selected':''}>⏳ Не решённые</option>

          <option value="solved" ${practiceHubState.statusFilter==='solved'?'selected':''}>✓ Решённые</option>

        </select>

        <span class="prac-chip-display">${statusLabel} ▾</span>

      </label>

    </div>`;

  const searchBarHTML = (practiceHubState.searchOpen || practiceHubState.search) ? `

    <div class="prac-search-bar-row">

      <input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${escapeHtmlStr(practiceHubState.search)}">

      ${practiceHubState.search ? `<button type="button" class="btn btn-ghost" style="padding:4px 9px;font-size:.78rem;" data-clear-prac-search>✕ Очистить</button>` : ''}

    </div>` : '';

  const catalogCardsHTML = filtered.map(t => {

    const solved = solvedMap[t.id] === 'solved';

    const ech = getTaskInterviewTier(t.id);

    return `

      <div class="panel prac-task-card ${solved ? 'is-solved' : ''}" data-open-prac-task="${t.id}" style="padding:16px;border-radius:14px;cursor:pointer;transition:all 0.2s;background:var(--bg-card);border:1px solid ${solved ? (isLightThemeActive() ? 'rgba(124,58,237,0.40)' : 'rgba(16,185,129,0.4)') : 'var(--line)'};display:flex;flex-direction:column;justify-content:space-between;gap:10px;">

        <div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">

            <span class="badge" style="background:rgba(217,119,6,0.15);color:var(--amber);font-size:0.72rem;padding:2px 7px;border-radius:6px;font-weight:700;">${escapeHtmlStr(t.tier)}</span>

            ${solved ? '<span class="state-tag state-tag--mastered" style="margin:0;font-size:0.72rem;display:inline-flex;align-items:center;gap:4px;">${ICONS.checkSm}<span>Решено</span></span>' : `<span style="font-size:0.72rem;color:var(--ink-muted);">Эшелон ${ech}</span>`}

          </div>

          <div style="font-weight:700;font-size:0.92rem;color:var(--ink);line-height:1.35;">#${t.id} ${escapeHtmlStr(t.title)}</div>

          <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px;">${escapeHtmlStr(t.topic || '')}</div>

        </div>

        <div style="display:flex;justify-content:flex-end;align-items:center;font-size:0.75rem;padding-top:8px;border-top:1px solid rgba(255,255,255,0.05);">

          <span style="color:var(--accent);font-weight:600;">Решать в Zen IDE ➔</span>

        </div>

      </div>

    `;

  }).join('');

  return `

    <div class="container">

      <div class="prac-hero-header">

        <div>

          <div class="topic-badge">Интегрированный тренажёр с IDE · ${(typeof IDE_TASKS !== 'undefined' && Array.isArray(IDE_TASKS)) ? IDE_TASKS.length : 404} задачи · 7 уровней (🥚 → 👑)</div>

          <h1>💻 Банк задач (${totalSolved} / ${IDE_TASKS.length} решено)</h1>

        </div>

        <a href="practice_ide.html" target="_blank" class="btn btn-ghost" style="padding:8px 13px;font-size:.82rem;">Открыть полноэкранный IDE-тренажёр ↗</a>

      </div>

      ${chipsBarHTML}

      ${searchBarHTML}

      <div class="prac-catalog-grid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(280px, 1fr));gap:14px;margin-top:16px;">

        ${catalogCardsHTML || '<div class="panel" style="padding:32px;text-align:center;grid-column:1/-1;color:var(--ink-muted);">Задачи по заданным фильтрам не найдены.</div>'}

      </div>

    </div>`;

}

/* ================= 7 MODULE BOSS CHALLENGES (#/<track>/boss) ================= */

const MODULE_BOSS_TASKS = {

  python: {

    id: 'boss-python',

    trackKey: 'python',

    tier: '👑 Уровень 7',

    topic: 'Модуль 01 · 🐍 Python Boss',

    title: 'Транзакционный сейф инвентаря с контекстным менеджером и генератором',

    desc: `<p>Реализуй класс <code>InventoryVault</code>, объединяющий ключевые концепции Модуля 01 (ООП, контекстные менеджеры, исключения и генераторы):</p>

<ul>

  <li><code>__init__(self, initial=None)</code> — сохраняет копию словаря остатков <code>{sku: count}</code> и список журнала операций <code>self.audit_log = []</code>;</li>

  <li><code>adjust(self, sku: str, delta: int) -> int</code> — изменяет остаток товара на <code>delta</code>. Если итоговый остаток становится меньше <code>0</code>, выбрасывает <code>ValueError("insufficient stock")</code> без изменения текущего остатка; иначе записывает кортеж <code>(sku, delta, new_qty)</code> в <code>self.audit_log</code> и возвращает <code>new_qty</code>;</li>

  <li>Контекстный менеджер <code>__enter__</code> / <code>__exit__</code> — при входе делает снимок состояния (остатки и длину <code>audit_log</code>). Если внутри блока <code>with</code> возникло любое исключение, полностью откатывает остатки и <code>audit_log</code> к снимку (и не подавляет исключение);</li>

  <li>Генератор <code>iter_low_stock(self, threshold: int)</code> — лениво (через <code>yield</code>) выдаёт кортежи <code>(sku, qty)</code> для товаров с <code>qty &lt;= threshold</code> в алфавитном порядке <code>sku</code>.</li>

</ul>`,

    hint: 'Используй копирование словаря при входе в контекстный менеджер и восстанавливай состояние в __exit__, если exc_type не равен None.',

    socraticSteps: [
      'Проверьте случай нехватки остатка (`new_qty < 0`): `adjust()` обязан выбросить `ValueError("insufficient stock")`, не меняя `self.stock` и не добавляя запись в `self.audit_log`. При исключении внутри `with vault:` состояние откатывается к снимку, а само исключение не подавляется.',
      'Снимок состояния в `__enter__` должен делать независимую копию словаря (`dict(self.stock)`) и сохранять исходную длину `self.audit_log`, чтобы вложенные мутации не затронули точку отката.',
      '1) В `adjust` сначала посчитайте новый остаток и проверьте `>= 0`, затем обновите словарь и журнал; 2) В `__enter__` сохраните снимок и верните `self`; 3) В `__exit__` при `exc_type is not None` восстановите `self.stock` и обрежьте `self.audit_log`; 4) В `iter_low_stock` отфильтруйте и отсортируйте `sku` по алфавиту.',
      'Метод `adjust(sku, delta) -> int` возвращает новый остаток, `__exit__` возвращает `False` (или `None`) для проброса ошибки, а `iter_low_stock(threshold)` лениво отдаёт кортежи `(sku, qty)` через `yield`.'
    ],

    initialCode: `class InventoryVault:

    def __init__(self, initial=None):

        self.stock = dict(initial or {})

        self.audit_log = []

    def adjust(self, sku: str, delta: int) -> int:

        # Твой код здесь

        pass

    def __enter__(self):

        # Сделай снимок для транзакции

        pass

    def __exit__(self, exc_type, exc_val, exc_tb):

        # Откати при исключении

        pass

    def iter_low_stock(self, threshold: int):

        # Генератор (yield) отсортированных (sku, qty) при qty <= threshold

        pass

`,

    tests: `

v = InventoryVault({"apple": 5, "banana": 2})

assert v.adjust("apple", -2) == 3, "adjust('apple', -2) должен вернуть новый остаток 3"

assert v.audit_log == [("apple", -2, 3)], f"Неверный журнал операций: {v.audit_log}"

try:

    with v:

        v.adjust("banana", 4)

        v.adjust("apple", -10)

    assert False, "При нехватке остатка должно выбрасываться ValueError"

except ValueError:

    pass

assert v.stock == {"apple": 3, "banana": 2}, f"Откат остатков в __exit__ не сработал: {v.stock}"

assert v.audit_log == [("apple", -2, 3)], f"Откат audit_log в __exit__ не сработал: {v.audit_log}"

gen = v.iter_low_stock(3)

import types

assert isinstance(gen, types.GeneratorType), "iter_low_stock должен быть генератором (использовать yield)"

assert list(gen) == [("apple", 3), ("banana", 2)], "Генератор должен выдавать отсортированные пары (sku, qty)"

`

  },

  web: {

    id: 'boss-web',

    trackKey: 'web',

    tier: '👑 Уровень 7',

    topic: 'Модуль 02 · 🌐 Web Boss',

    title: 'Мини HTTP-роутер с разбором Query-строки, CORS Preflight и 405 Method Not Allowed',

    desc: `<p>Реализуй класс <code>MiniWebRouter</code>, моделирующий работу HTTP-слоя и безопасности из Модуля 02:</p>

<ul>

  <li><code>add_route(self, method: str, path: str, handler)</code> — регистрирует обработчик для HTTP-метода (в верхнем регистре) и пути (без query-строки);</li>

  <li><code>dispatch(self, method: str, raw_url: str, origin: str = "") -> dict</code> — разбирает <code>raw_url</code> на путь и словарь query-параметров <code>params</code> (например, <code>"/items?tag=py&amp;limit=2"</code> → <code>{"tag": "py", "limit": "2"}</code>);</li>

  <li>Если <code>method.upper() == "OPTIONS"</code> и путь зарегистрирован хотя бы для одного метода, возвращает <code>{"status": 204, "headers": {"Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Origin": origin or "*"}, "body": ""}</code> (методы пути в алфавитном порядке через <code>", "</code>);</li>

  <li>Если путь существует, но метод не поддерживается — возвращает <code>{"status": 405, "headers": {}, "body": "Method Not Allowed"}</code>; если путь не найден — <code>status: 404</code> и <code>body: "Not Found"</code>;</li>

  <li>При успешном совпадении вызывает <code>handler(params)</code> и возвращает <code>{"status": 200, "headers": {"Access-Control-Allow-Origin": origin or "*"}, "body": result}</code>.</li>

</ul>`,

    hint: 'Храни маршруты в вложенном словаре path -> {method: handler}, а строку запроса отделяй через split("?", 1).',

    socraticSteps: [
      'Проверьте три граничных сценария: `OPTIONS`-запрос (CORS preflight), путь без query-строки и путь, который зарегистрирован только для другого HTTP-метода (должен вернуть `405 Method Not Allowed`, а не `404`).',
      'Храните маршруты как `routes[path][METHOD]` (приводя метод к `.upper()`). Это позволяет мгновенно отличать неизвестный путь (`404`) от неподдерживаемого метода на существующем пути (`405`).',
      '1) Разбейте `raw_url` через `split("?", 1)` и распарсите query-параметры в словарь `{k: v}`; 2) Если `origin` непустой, добавьте заголовок `Access-Control-Allow-Origin`; 3) Для `OPTIONS` верните `204`, иначе проверьте наличие пути и метода.',
      '`dispatch(method, raw_url, origin="") -> dict` обязан возвращать словарь с ключами `status`, `headers`, `body`, передавая в `handler(params)` плоский словарь параметров.'
    ],

    initialCode: `class MiniWebRouter:

    def __init__(self):

        self.routes = {}

    def add_route(self, method: str, path: str, handler):

        # Зарегистрируй маршрут

        pass

    def dispatch(self, method: str, raw_url: str, origin: str = "") -> dict:

        # Разбери raw_url, обработай OPTIONS, 404, 405 и 200

        pass

`,

    tests: `

r = MiniWebRouter()

r.add_route("GET", "/items", lambda p: f"items:{p.get('tag','all')}")

r.add_route("POST", "/items", lambda p: "created")

res_ok = r.dispatch("GET", "/items?tag=books", "https://app.example")

assert res_ok == {"status": 200, "headers": {"Access-Control-Allow-Origin": "https://app.example"}, "body": "items:books"}, f"Неверный ответ для GET /items?tag=books: {res_ok}"

res_opt = r.dispatch("OPTIONS", "/items", "https://app.example")

assert res_opt and res_opt.get("status") == 204 and res_opt.get("headers", {}).get("Access-Control-Allow-Methods") == "GET, POST", f"Неверный CORS preflight ответ: {res_opt}"

res_405 = r.dispatch("DELETE", "/items")

assert res_405 and res_405.get("status") == 405, f"Ожидался статус 405 для неподдерживаемого метода: {res_405}"

res_404 = r.dispatch("GET", "/missing")

assert res_404 and res_404.get("status") == 404, f"Ожидался статус 404 для неизвестного пути: {res_404}"

`

  },

  backend: {

    id: 'boss-backend',

    trackKey: 'backend',

    tier: '👑 Уровень 7',

    topic: 'Модуль 03 · ⚙️ Backend Boss',

    title: 'Сервисный слой заказов с Unit of Work и идемпотентным ключом',

    desc: `<p>Реализуй функцию сервисного слоя <code>process_checkout(uow, user_id: int, sku: str, qty: int, idem_key: str) -> dict</code>:</p>

<ul>

  <li>Объект <code>uow</code> поддерживает контекстный менеджер <code>with uow:</code>, хранит словарь остатков <code>uow.stock</code>, список заказов <code>uow.orders</code>, словарь идемпотентности <code>uow.idem_cache</code> и метод <code>uow.commit()</code>;</li>

  <li>Если <code>idem_key</code> уже есть в <code>uow.idem_cache</code>, функция мгновенно возвращает сохранённый заказ без повторного списания;</li>

  <li>Если <code>qty &lt;= 0</code> или остатка <code>uow.stock.get(sku, 0) &lt; qty</code>, выбрасывает <code>ValueError("out of stock")</code> внутри контекста <code>with uow:</code> (так, чтобы <code>uow.committed</code> остался <code>False</code>);</li>

  <li>Иначе уменьшает <code>uow.stock[sku]</code> на <code>qty</code>, добавляет заказ <code>{"order_id": len(uow.orders) + 1, "user_id": user_id, "sku": sku, "qty": qty}</code> в <code>uow.orders</code>, сохраняет его в <code>uow.idem_cache[idem_key]</code>, вызывает <code>uow.commit()</code> и возвращает словарь заказа.</li>

</ul>`,

    hint: 'Проверяй ключ идемпотентности до списания остатков, а изменения вноси внутри блока with uow и завершай вызовом uow.commit().',

    socraticSteps: [
      'Проверьте повторный вызов с тем же `idem_key` (не должен списывать остаток и создавать новый заказ), нулевой/отрицательный `qty` и случай нехватки товара на складе (должен выбрасывать `ValueError` без вызова `uow.commit()`).',
      'Паттерн Unit of Work гарантирует атомарность бизнес-операции: все изменения `uow.stock`, `uow.orders` и `uow.idem_cache` фиксируются только при успешном `uow.commit()` внутри `with uow:`.',
      '1) До или в начале транзакции проверьте `idem_key in uow.idem_cache` и верните сохранённый заказ; 2) Проверьте `qty > 0` и достаточность `uow.stock.get(sku, 0)`; 3) Спишите остаток, сформируйте словарь заказа с `order_id = len(uow.orders) + 1`, запишите в `idem_cache` и вызовите `uow.commit()`.',
      'Функция `process_checkout(uow, user_id, sku, qty, idem_key) -> dict` возвращает словарь вида `{"order_id": ..., "user_id": ..., "sku": ..., "qty": ...}`.'
    ],

    initialCode: `class FakeUoW:

    def __init__(self, stock):

        self.stock = dict(stock)

        self.orders = []

        self.idem_cache = {}

        self.committed = False

        self._snap = None

    def __enter__(self):

        self.committed = False

        self._snap = (dict(self.stock), list(self.orders), dict(self.idem_cache))

        return self

    def __exit__(self, exc_type, exc_val, exc_tb):

        if exc_type is not None or not self.committed:

            self.stock, self.orders, self.idem_cache = self._snap

    def commit(self):

        self.committed = True

def process_checkout(uow: FakeUoW, user_id: int, sku: str, qty: int, idem_key: str) -> dict:

    # Реализуй идемпотентное оформление заказа через uow

    pass

`,

    tests: `

uow = FakeUoW({"book": 5})

o1 = process_checkout(uow, 10, "book", 2, "key-1")

assert o1 == {"order_id": 1, "user_id": 10, "sku": "book", "qty": 2}, f"Неверный словарь заказа: {o1}"

assert uow.stock["book"] == 3 and uow.committed is True, "Остаток должен уменьшиться до 3 и uow.commit() должен быть вызван"

o1_dup = process_checkout(uow, 10, "book", 2, "key-1")

assert o1_dup == o1 and uow.stock["book"] == 3 and len(uow.orders) == 1, "Повторный вызов с тем же idem_key не должен списывать остаток повторно"

try:

    process_checkout(uow, 10, "book", 10, "key-2")

    assert False, "При нехватке товара должно выбрасываться ValueError('out of stock')"

except ValueError:

    pass

assert uow.stock["book"] == 3 and len(uow.orders) == 1, "При ошибке транзакция UoW должна откатываться"

`

  },

  algorithms: {

    id: 'boss-algorithms',

    trackKey: 'algorithms',

    tier: '👑 Уровень 7',

    topic: 'Модуль 04 · ⚡ Алгоритмы Boss',

    title: 'Планировщик DAG-пайплайна: топологическая сортировка Кана и критический путь',

    desc: `<p>Реализуй функцию <code>schedule_pipeline(durations: dict, deps: list) -> tuple</code>:</p>

<ul>

  <li><code>durations</code> — словарь <code>{task_name: duration_sec}</code>;</li>

  <li><code>deps</code> — список пар <code>(prerequisite, dependent)</code>, означающих, что <code>dependent</code> может стартовать только после завершения <code>prerequisite</code>;</li>

  <li>Если в графе есть цикл, выброси <code>ValueError("cycle")</code>;</li>

  <li>Верни кортеж <code>(topo_order, total_critical_time)</code>, где <code>topo_order</code> — лексикографически минимальный топологический порядок (используй очередь с приоритетом <code>heapq</code> для вершин с <code>in_degree == 0</code>), а <code>total_critical_time</code> — минимальное время выполнения всего пайплайна при параллельном запуске независимых задач (длина критического пути).</li>

</ul>`,

    hint: 'Используй алгоритм Кана с кучей heapq для лексикографического порядка и массив динамического программирования earliest_finish[v] = max(earliest_finish[u]) + duration[v].',

    socraticSteps: [
      'Проверьте граф с циклом (должен выбрасывать `ValueError("cycle")`), граф из независимых задач без рёбер `deps` (порядок строго лексикографический) и пустой словарь `durations`.',
      'Чтобы топологическая сортировка всегда была лексикографически минимальной, вместо обычной очереди в алгоритме Кана используйте min-heap (`heapq`) для вершин с нулевой входящей степенью.',
      '1) Постройте список смежности, словарь входящих степеней `indegree` и начальные времена `earliest_finish[v] = durations[v]`; 2) Поместите все узлы с `indegree == 0` в кучу `heapq`; 3) Извлекайте узел, обновляйте `earliest_finish[nxt] = max(earliest_finish[nxt], earliest_finish[cur] + durations[nxt])` и уменьшайте `indegree`; 4) Если обошли меньше `len(durations)` узлов – цикл.',
      '`schedule_pipeline(durations, deps) -> tuple` возвращает кортеж `(topo_order, total_critical_time)`, где `total_critical_time` – максимум по `earliest_finish` (или `0` для пустого графа).'
    ],

    initialCode: `import heapq

def schedule_pipeline(durations: dict, deps: list) -> tuple:

    # Верни (topo_order, critical_path_time) или выброси ValueError("cycle")

    pass

`,

    tests: `

dur = {"lint": 2, "test": 5, "build": 4, "deploy": 3}

edges = [("lint", "build"), ("test", "build"), ("build", "deploy")]

res_sched = schedule_pipeline(dur, edges)

assert isinstance(res_sched, tuple) and len(res_sched) == 2, f"Функция должна возвращать кортеж (topo_order, total_critical_time), получено: {res_sched}"

order, total = res_sched

assert order == ["lint", "test", "build", "deploy"], f"Неверный топологический порядок: {order}"

assert total == 12, f"Ожидалась длина критического пути 12, получено: {total}"

try:

    schedule_pipeline({"a": 1, "b": 1}, [("a", "b"), ("b", "a")])

    assert False, "При наличии цикла должно выбрасываться ValueError('cycle')"

except ValueError:

    pass

`

  },

  databases: {

    id: 'boss-databases',

    trackKey: 'databases',

    tier: '👑 Уровень 7',

    topic: 'Модуль 05 · 🗄️ Базы данных Boss',

    title: 'Аналитика платежей на SQLite: CTE, оконный ранг DENSE_RANK и атомарный перевод',

    desc: `<p>Используя встроенный модуль <code>sqlite3</code>, реализуй функцию <code>run_billing_analytics(movements: list) -> list</code>:</p>

<ul>

  <li>Создай в памяти (<code>:memory:</code>) таблицу <code>payments(user_name TEXT, region TEXT, amount INTEGER)</code> и вставь туда кортежи из <code>movements</code> параметризованным запросом <code>executemany</code>;</li>

  <li>Напиши SQL-запрос с <code>WITH totals AS (...)</code> и оконной функцией <code>DENSE_RANK() OVER (PARTITION BY region ORDER BY total_amount DESC)</code>, который считает суммарный платёж каждого пользователя в регионе;</li>

  <li>Верни список кортежей <code>(region, user_name, total_amount, rnk)</code> только для лидеров с рангом <code>rnk == 1</code>, отсортированный по <code>region ASC, user_name ASC</code>.</li>

</ul>`,

    hint: 'Сначала агрегируй SUM(amount) GROUP BY region, user_name в CTE, а во внешнем запросе примени DENSE_RANK() OVER (PARTITION BY region ORDER BY total_amount DESC).',

    socraticSteps: [
      'Проверьте случай ничьей (два пользователя в одном регионе с одинаковой суммой должны оба получить ранг `1` через `DENSE_RANK`) и пустой входной список `movements`.',
      'Обычный `GROUP BY` не позволяет одновременно агрегировать платежи и отбирать топ-1 по региону с учётом ничьих. Разделите задачу на два этапа через CTE `WITH totals AS (...)` и оконную функцию `DENSE_RANK()`.',
      '1) Создайте таблицу `payments` в `sqlite3.connect(":memory:")` и вставьте `movements` через `executemany`; 2) В CTE `totals` посчитайте `SUM(amount) AS total_amount` по `(region, user_name)`; 3) Во внешнем запросе вычислите `DENSE_RANK() OVER (PARTITION BY region ORDER BY total_amount DESC)` и отфильтруйте `rnk = 1`.',
      '`run_billing_analytics(movements) -> list` возвращает отсортированный по `(region, user_name)` список кортежей `(region, user_name, total_amount, rnk)`.'
    ],

    initialCode: `import sqlite3

def run_billing_analytics(movements: list) -> list:

    # Создай таблицу в :memory:, выполни CTE + DENSE_RANK и верни лидеров по регионам

    pass

`,

    tests: `

data = [

    ("Alice", "EU", 100), ("Alice", "EU", 50),

    ("Bob", "EU", 120),

    ("Cara", "US", 200), ("Dan", "US", 200), ("Eve", "US", 90)

]

res = run_billing_analytics(data)

assert res == [("EU", "Alice", 150, 1), ("US", "Cara", 200, 1), ("US", "Dan", 200, 1)], f"Неверный результат лидеров по регионам: {res}"

`

  },

  architecture: {

    id: 'boss-architecture',

    trackKey: 'architecture',

    tier: '👑 Уровень 7',

    topic: 'Модуль 06 · 🏛️ Архитектура Boss',

    title: 'Отказоустойчивый шлюз: Circuit Breaker (CLOSED / OPEN / HALF_OPEN)',

    desc: `<p>Реализуй класс <code>CircuitBreakerGateway</code> из Модуля 06:</p>

<ul>

  <li><code>__init__(self, failure_threshold: int = 2, recovery_timeout: float = 10.0)</code> — начальное состояние <code>self.state = "CLOSED"</code>, счётчик подряд идущих сбоев <code>self.failures = 0</code>, время последнего сбоя <code>self.opened_at = 0.0</code>;</li>

  <li><code>call(self, func, now_ts: float)</code>:

    <ul>

      <li>Если <code>self.state == "OPEN"</code>: когда <code>now_ts - self.opened_at &gt;= self.recovery_timeout</code>, переводит состояние в <code>"HALF_OPEN"</code>; иначе немедленно выбрасывает <code>RuntimeError("circuit open")</code> без вызова <code>func</code>;</li>

      <li>Вызывает <code>func()</code>: при успехе сбрасывает <code>self.failures = 0</code>, ставит <code>self.state = "CLOSED"</code> и возвращает результат;</li>

      <li>Если <code>func()</code> выбросила исключение: увеличивает <code>self.failures += 1</code>; если состояние было <code>"HALF_OPEN"</code> или <code>self.failures &gt;= self.failure_threshold</code>, переводит в <code>"OPEN"</code> и записывает <code>self.opened_at = now_ts</code>; пробрасывает исходное исключение дальше.</li>

    </ul>

  </li>

</ul>`,

    hint: 'Перед вызовом функции проверь переход из OPEN в HALF_OPEN по таймеру, а в блоке except обновляй счётчик сбоев и метку времени opened_at.',

    socraticSteps: [
      'Проверьте три критических перехода: вызов в `OPEN` до истечения `recovery_timeout` (должен сразу бросать `RuntimeError("circuit open")`, не вызывая `func`), сбой в `HALF_OPEN` (мгновенно возвращает в `OPEN`) и успех в `HALF_OPEN` (возвращает в `CLOSED` и обнуляет `failures`).',
      'Circuit Breaker защищает систему от каскадного отказа: конечный автомат из состояний `CLOSED`, `OPEN` и `HALF_OPEN` отсекает запросы к деградирующему внешнему сервису и даёт пробный шанс после таймаута.',
      '1) При `self.state == "OPEN"` сравните `now_ts - self.opened_at >= self.recovery_timeout` (переведите в `"HALF_OPEN"` или поднимите `RuntimeError`); 2) В `try` вызовите `func()` и сбросьте `state = "CLOSED"`, `failures = 0`; 3) В `except` увеличьте `failures`, а при `state == "HALF_OPEN"` или `failures >= failure_threshold` перейдите в `"OPEN"` с `opened_at = now_ts` и пробросьте исходное исключение.',
      'Класс `CircuitBreakerGateway` должен поддерживать атрибуты `state`, `failures`, `opened_at`, а метод `call(func, now_ts)` возвращает результат `func()` или пробрасывает её исключение.'
    ],

    initialCode: `class CircuitBreakerGateway:

    def __init__(self, failure_threshold: int = 2, recovery_timeout: float = 10.0):

        self.failure_threshold = failure_threshold

        self.recovery_timeout = recovery_timeout

        self.state = "CLOSED"

        self.failures = 0

        self.opened_at = 0.0

    def call(self, func, now_ts: float):

        # Реализуй автомат состояний CLOSED -> OPEN -> HALF_OPEN -> CLOSED

        pass

`,

    tests: `

cb = CircuitBreakerGateway(failure_threshold=2, recovery_timeout=5.0)

assert cb.call(lambda: "ok", 1.0) == "ok", "В состоянии CLOSED успешный вызов должен возвращать результат"

for ts in (2.0, 3.0):

    try:

        cb.call(lambda: (_ for _ in ()).throw(ValueError("boom")), ts)

    except ValueError:

        pass

assert cb.state == "OPEN", f"После достижения порога ошибок состояние должно стать OPEN, получено: {cb.state}"

try:

    cb.call(lambda: "ok", 4.0)

    assert False, "В состоянии OPEN до истечения recovery_timeout должен выбрасываться RuntimeError"

except RuntimeError:

    pass

assert cb.call(lambda: "recovered", 9.0) == "recovered", "После истечения recovery_timeout пробный вызов должен пройти через HALF_OPEN"

assert cb.state == "CLOSED" and cb.failures == 0, "После успешного вызова в HALF_OPEN состояние должно вернуться в CLOSED со сбросом failures"

`

  },

  infra: {

    id: 'boss-infra',

    trackKey: 'infra',

    tier: '👑 Уровень 7',

    topic: 'Модуль 07 · 🚀 Инфраструктура Boss',

    title: 'Аудитор продакшен-инфраструктуры: Dockerfile + Healthcheck Readiness Gate',

    desc: `<p>Реализуй функцию <code>audit_release_gate(dockerfile_text: str, probes: dict) -> dict</code>, объединяющую практики Docker, CI/CD и мониторинга из Модуля 07:</p>

<ul>

  <li>Проверяет строки <code>dockerfile_text</code> (игнорируя пустые строки и комментарии <code>#</code>):

    <ul>

      <li><code>"unpinned_base"</code> — если первая инструкция <code>FROM</code> использует тег <code>:latest</code> или вообще не содержит двоеточия <code>:</code> в имени образа;</li>

      <li><code>"missing_user"</code> — если в Dockerfile нет ни одной инструкции <code>USER</code> с пользователем, отличным от <code>root</code>;</li>

      <li><code>"secret_in_env"</code> — если в инструкции <code>ENV</code> встречается подстрока <code>SECRET</code> или <code>PASSWORD</code> (без учёта регистра);</li>

    </ul>

  </li>

  <li>Проверяет словарь проб <code>probes</code> вида <code>{"db": {"ok": True, "latency_ms": 12}, ...}</code>: сервис считается здоровым (<code>probes_healthy = True</code>), только если словарь не пуст и у каждой пробы <code>ok == True</code> и <code>latency_ms &lt;= 500</code>;</li>

  <li>Возвращает словарь <code>{"issues": issues_list, "probes_healthy": bool, "ready": len(issues_list) == 0 and probes_healthy}</code> (список <code>issues</code> в порядке проверок выше).</li>

</ul>`,

    hint: 'Разбей dockerfile_text по строкам, отфильтруй комментарии с #, проверь FROM/USER/ENV и отдельно проверь все элементы словаря probes.values().',

    socraticSteps: [
      'Проверьте пустые строки и комментарии `#` в `dockerfile_text` (не должны влиять на разбор `FROM`), тег `:latest` или отсутствие двоеточия в `FROM`, а также наличие подстрок `PASSWORD`, `SECRET`, `TOKEN`, `KEY` в `ENV` и пробы с `ok == False` или `latency_ms > 500`.',
      'Quality Gate релиза проверяет два контура одновременно: статическую безопасность контейнера (фиксированный базовый образ, non-root `USER`, отсутствие секретов в `ENV`) и готовность зависимостей (`probes`).',
      '1) Отфильтруйте непустые строки Dockerfile без `#`; 2) Проверьте первую `FROM`, наличие `USER` (не `root`) и секретные ключи в `ENV`, собирая коды проблем в `issues`; 3) Проверьте `all(p.get("ok") and p.get("latency_ms", 0) <= 500 for p in probes.values())`.',
      '`audit_release_gate(dockerfile_text, probes) -> dict` возвращает словарь `{"issues": [...], "probes_healthy": bool, "ready": bool}`, где `ready` истинно только при пустом `issues` и `probes_healthy == True`.'
    ],

    initialCode: `def audit_release_gate(dockerfile_text: str, probes: dict) -> dict:

    # Проведи аудит Dockerfile и проб здоровья для продакшен-релиза

    pass

`,

    tests: `

bad_df = "\\n".join(["# comment", "FROM python:latest", "ENV DB_PASSWORD=123", "COPY . /app"])

r1 = audit_release_gate(bad_df, {"db": {"ok": True, "latency_ms": 20}, "redis": {"ok": True, "latency_ms": 800}})

assert r1 == {"issues": ["unpinned_base", "missing_user", "secret_in_env"], "probes_healthy": False, "ready": False}, f"Неверный результат аудита проблемного Dockerfile: {r1}"

good_df = "\\n".join(["FROM python:3.12-slim", "WORKDIR /app", "USER appuser", "CMD ['uvicorn', 'app:app']"])

r2 = audit_release_gate(good_df, {"db": {"ok": True, "latency_ms": 15}, "redis": {"ok": True, "latency_ms": 8}})

assert r2 == {"issues": [], "probes_healthy": True, "ready": True}, f"Неверный результат аудита эталонного Dockerfile: {r2}"

`

  }

};

window.MODULE_BOSS_TASKS = MODULE_BOSS_TASKS;

let bossViewState = { trackKey: null, codeDraft: '', hintLevel: 0, runStatus: null, runOutput: '' };

function viewModuleBoss(trackKey){

  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;

  const boss = MODULE_BOSS_TASKS[tr.key] || MODULE_BOSS_TASKS.python;

  if(bossViewState.trackKey !== tr.key){

    bossViewState = {

      trackKey: tr.key,

      codeDraft: getIdeDraft(boss.id, boss.initialCode),

      hintLevel: 0,

      runStatus: null,

      runOutput: ''

    };

  }

  const isPassed = (state.passedBosses || []).includes(tr.key) || bossViewState.runStatus === 'pass';

  const bossHpPct = isPassed ? 0 : (bossViewState.runStatus === 'running' ? 35 : 100);

  const socraticHints = buildSocraticHintsForTask(boss);

  const socraticLabels = [

    'Уровень 0 (Zero Hint — Граничные условия)',

    'Уровень 1 (Conceptual Hint — Концепция)',

    'Уровень 2 (Structural Hint — Декомпозиция)',

    'Уровень 3 (Tactical Hint — Сигнатура и контракт)'

  ];

  const shownHints = socraticHints.slice(0, bossViewState.hintLevel).map((h, idx) =>

    `<div class="hint-box"><strong>${socraticLabels[idx] || ('Уровень опоры ' + idx)}:</strong> ${h}</div>`

  ).join('');

  let runFeedback = '';

  if(bossViewState.runStatus === 'running') runFeedback = `<div class="test-running-shimmer" style="margin-top:10px;">⚔️ Атака на Босса: прогоняю боевые тесты модуля…</div>`;

  else if(bossViewState.runStatus === 'pass') runFeedback = `<div class="result-box--pass correct-pulse-anim">${ICONS.check} 👑 Босс модуля «${tr.title}» повержен! Все навыки модуля повышены до 100 MP!\n${bossViewState.runOutput||''}</div>`;

  else if(bossViewState.runStatus === 'fail') runFeedback = `<div class="result-box--fail">Испытание Босса пока не пройдено:\n${bossViewState.runOutput||''}</div>`;

  const victoryBannerHTML = isPassed ? `

    <div class="boss-victory-banner">

      <div style="font-size:1.5rem;">🏆👑✨</div>

      <div>

        <div style="font-weight:800;font-size:.98rem;">Босс модуля «${tr.title}» повержен!</div>

        <div class="meta" style="font-size:.8rem;">Все навыки трека получили ранг Мастерства (100 MP).</div>

      </div>

    </div>` : '';

  return `

    <div class="container">

      <a href="#${tr.routePrefix}" class="back-link">${ICONS.chevronLeft} ${tr.backLabel}</a>

      <div class="microstep-card boss-arena-card">

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">

          <span class="topic-badge" style="margin:0;">${boss.tier} · ${boss.topic}</span>

          ${isPassed ? `<span class="state-tag state-tag--mastered" style="margin:0;">👑 Босс взят</span>` : `<span class="state-tag state-tag--available" style="margin:0;">Финальное испытание модуля</span>`}

        </div>

        <div class="boss-hp-wrap boss-hp-bar">

          <div class="boss-hp-header boss-hp-bar__label">

            <span>🐉 HP Босса модуля «${tr.title}»</span>

            <span class="boss-hp-val">${bossHpPct}% HP</span>

          </div>

          <div class="boss-hp-track"><div class="boss-hp-fill boss-hp-bar__fill" style="width:${bossHpPct}%;"></div></div>

        </div>

        ${victoryBannerHTML}

        <h1 style="margin-bottom:10px;">👑 ${boss.title}</h1>

        <div class="lesson-theory" style="margin-bottom:14px;">${formatTaskRichHTML(boss.desc)}</div>

        ${buildCodeEditorWithGutterHTML('boss-code-editor', bossViewState.codeDraft, 'min-height:240px;', 'boss-code-editor')}

        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">

          <button class="btn btn-primary" data-boss-run="${tr.key}">${ICONS.play} Проверить решение Босса (Ctrl+Enter)</button>

          <button class="btn btn-ghost" data-boss-hint ${bossViewState.hintLevel>=socraticHints.length?'disabled':''}>💡 Сократовская наводка (${bossViewState.hintLevel}/${socraticHints.length})</button>

          <button class="btn btn-ghost" data-boss-reset="${tr.key}">Сбросить шаблон</button>

        </div>

        ${runFeedback}

        ${shownHints}

      </div>

    </div>`;

}

/* ================= INTERACTIVE MOCK INTERVIEW SIMULATOR (#/mock & #/interview-sim) ================= */

const STAR_SCENARIOS = [

  {

    id: 'star-incident',

    title: '🔥 Инцидент в продакшене: деградация БД и таймауты API',

    prompt: 'Расскажи о случае, когда сервис в продакшене начал отвечать медленно или падать с 502/504. Как ты локализовал узкое место и какие инженерные меры внедрил?',

    demo: {

      s: 'В продакшен-сервисе оформления заказов на FastAPI + PostgreSQL при росте трафика до 350 RPS время ответа эндпоинта /orders выросло до 3800 мс и появились ошибки 504.',

      t: 'Необходимо было оперативно локализовать узкое место, снизить p95 латентность ниже 120 мс и устранить таймауты без простоя сервиса.',

      a: 'Я проанализировал медленные запросы через pg_stat_statements и EXPLAIN ANALYZE, обнаружил Seq Scan по таблице заказов и исчерпание пула соединений, после чего создал индекс CONCURRENTLY и настроил таймауты пула.',

      r: 'Латентность p95 снизилась с 3800 мс до 42 мс (ускорение в 90 раз), загрузка CPU базы упала на 65%, а ошибки 504 сократились до 0%.'

    }

  },

  {

    id: 'star-nplus1',

    title: '🗄️ Оптимизация N+1 запросов и ускорение эндпоинта в 10 раз',

    prompt: 'Опиши ситуацию, когда эндпоинт ORM (Django/SQLAlchemy) генерировал сотни SQL-запросов. Как ты обнаружил проблему и как доказал эффект оптимизации?',

    demo: {

      s: 'В каталоге товаров на SQLAlchemy 2.0 эндпоинт выдачи списка из 100 карточек с категориями и остатками выполнялся 1400 мс при каждом открытии витрины.',

      t: 'Требовалось сократить число SQL-запросов к БД до константного значения O(1) и уложить время ответа эндпоинта в SLA 100 мс.',

      a: 'Я включил логирование SQL-запросов в тестах, выявил классическую проблему N+1 (201 запрос на страницу), заменил ленивую подгрузку связей на joinedload и selectinload и зафиксировал лимит запросов автотестом.',

      r: 'Количество SQL-запросов на один HTTP-вызов сократилось с 201 до 2, а среднее время ответа эндпоинта уменьшилось с 1400 мс до 55 мс (в 25 раз).'

    }

  },

  {

    id: 'star-review',

    title: '🤝 Архитектурный спор на Code Review (монолит, DI, тестируемость)',

    prompt: 'Расскажи о техническом разногласии с коллегой или ревьюером по поводу архитектуры кода. Как вы пришли к решению на основе инженерных аргументов?',

    demo: {

      s: 'При разработке модуля оплаты в FastAPI бизнес-логика расчёта скидок и прямые HTTP-вызовы внешнего платёжного шлюза оказались жёстко зашиты внутри роутера.',

      t: 'Нужно было убедить команду разделить слои и внедрить инверсию зависимостей (DI), чтобы модуль можно было тестировать без реальных сетевых вызовов.',

      a: 'Я подготовил наглядный прототип с выделением сервисного слоя и абстрактного протокола PaymentGateway, показал на Code Review, как легко подменять шлюз фейком в unit-тестах, и замерил скорость прогона.',

      r: 'Команда приняла паттерн сервисного слоя и DI: время прогона тестов модуля сократилось с 18 сек до 0.4 сек, а покрытие сложной логики скидок выросло с 35% до 94%.'

    }

  },

  {

    id: 'star-ci',

    title: '🚀 Автоматизация CI/CD и спасение релиза от регрессии',

    prompt: 'Вспомни случай, когда баг просочился (или чуть не просочился) в релиз из-за ручной проверки. Как ты настроил пайплайн линтеров, pytest и миграций?',

    demo: {

      s: 'В командном проекте деплой выполнялся вручную по SSH, из-за чего в стейджинг дважды попадали конфликтующие миграции Alembic и неформатированный код с багами типизации.',

      t: 'Необходимо было построить автоматический CI-пайплайн в GitHub Actions, блокирующий слияние PR при любой ошибке линтера, типизации, миграций или тестов.',

      a: 'Я настроил workflow с кэшированием зависимостей, проверками ruff и mypy, поднятием тестового контейнера PostgreSQL через services, прогоном alembic upgrade head и запуском pytest с порогом покрытия.',

      r: 'Число регрессий после релиза упало до 0 за следующие 3 месяца, время ревью сократилось на 40%, а сборка пайплайна занимает всего 95 секунд благодаря кэшированию.'

    }

  }

];

window.STAR_SCENARIOS = STAR_SCENARIOS;

const MOCK_CURATED_TASK_IDS = [240, 260, 295, 330, 355, 85, 165, 215, 390];

const _initStarDrafts = (state && state.starDrafts && typeof state.starDrafts === 'object') ? state.starDrafts : {};

const _initStarFirst = _initStarDrafts['star-incident'] || { s: '', t: '', a: '', r: '' };

let mockInterviewState = {

  tab: 'hr', // 'hr' | 'live' | 'star'

  echelonFilter: 'auto', // 'auto' | '1' | '2' | '3'

  secondsLeft: 20 * 60,

  running: false,

  intervalId: null,

  pitchSecondsLeft: 120,

  pitchRunning: false,

  pitchIntervalId: null,

  taskId: 240,

  codeDraft: '',

  hintLevel: 0,

  runStatus: null,

  runOutput: '',

  starScenarioId: 'star-incident',

  starS: _initStarFirst.s || '',

  starT: _initStarFirst.t || '',

  starA: _initStarFirst.a || '',

  starR: _initStarFirst.r || '',

  starDraftsByScenario: Object.assign({}, _initStarDrafts),

  starEval: null

};

window.mockInterviewState = mockInterviewState;

function getActiveMockEchelonId(){

  if(mockInterviewState.echelonFilter && mockInterviewState.echelonFilter !== 'auto'){

    if(mockInterviewState.echelonFilter === 'all') return 'all';

    return resolveEchelonId(mockInterviewState.echelonFilter);

  }

  const orderedIds = getOrderedEchelonIds();

  for(let i = 0; i < orderedIds.length; i++){

    const ep = getEchelonProgress(orderedIds[i]);

    if(!ep.isInDevelopment && ep.pct < 60){

      return ep.id;

    }

  }

  return getDefaultActiveEchelonId();

}

window.getActiveMockEchelonId = getActiveMockEchelonId;

function getActiveMockEchelon(){

  const echId = getActiveMockEchelonId();

  return (echId === 'all') ? 'all' : getEchelonDisplayNum(echId);

}

window.getActiveMockEchelon = getActiveMockEchelon;

function getMockCandidateTasks(){

  const echId = getActiveMockEchelonId();

  if(echId === 'all') return IDE_TASKS;

  const matching = IDE_TASKS.filter(t => getTaskEchelonId(t.id) === echId);

  return matching.length > 0 ? matching : IDE_TASKS;

}

function syncActiveEditorDrafts(){

  const labEd = document.getElementById('skill-lab-scratchpad');

  if(labEd && typeof labEd.value === 'string' && pySkillViewState && pySkillViewState.sid){

    if(!pySkillViewState.labDrafts) pySkillViewState.labDrafts = {};

    const activeK = pySkillViewState.kId || 'unknown';

    const stepIdx = pySkillViewState.stepIdx || 0;

    const dKey = `${pySkillViewState.sid}:${activeK}:${stepIdx}`;

    pySkillViewState.labDrafts[dKey] = labEd.value;

  }

  const pyEd = document.getElementById('py-skill-editor');

  if(pyEd && typeof pyEd.value === 'string' && pyEd.value.length > 0){

    pySkillViewState.codeDraft = pyEd.value;

    if(pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, pyEd.value);

  }

  const pracEd = document.getElementById('prac-code-editor');

  if(pracEd && typeof pracEd.value === 'string' && pracEd.value.length > 0){

    practiceHubState.codeDraft = pracEd.value;

    if(practiceHubState.taskId) saveIdeDraft(practiceHubState.taskId, pracEd.value);

  }

  const bossEd = document.getElementById('boss-code-editor');

  if(bossEd && typeof bossEd.value === 'string' && bossEd.value.length > 0){

    bossViewState.codeDraft = bossEd.value;

    const boss = MODULE_BOSS_TASKS[bossViewState.trackKey];

    if(boss) saveIdeDraft(boss.id, bossEd.value);

  }

  const hrTaskEd = document.getElementById('hr-task-editor');
  if(hrTaskEd && typeof hrTaskEd.value === 'string' && mockInterviewState && mockInterviewState.hrTaskId){
    mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
    mockInterviewState.hrTaskDrafts[mockInterviewState.hrTaskId] = hrTaskEd.value;
  }
  const mockEd = document.getElementById('mock-code-editor');

  if(mockEd && typeof mockEd.value === 'string' && mockEd.value.length > 0){

    mockInterviewState.codeDraft = mockEd.value;

    if(mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, mockEd.value);

  }

  const tiEd = document.getElementById('ti-ide-editor');
  if(tiEd && typeof tiEd.value === 'string'){
    const tiTid = parseInt(tiEd.getAttribute('data-ti-ide-task'), 10);
    if(!isNaN(tiTid) && typeof saveIdeDraft === 'function'){
      saveIdeDraft(tiTid, tiEd.value);
    }
  }

  const sEl = document.getElementById('star-s-input');

  const tEl = document.getElementById('star-t-input');

  const aEl = document.getElementById('star-a-input');

  const rEl = document.getElementById('star-r-input');

  if(sEl && typeof sEl.value === 'string' && sEl.value.length > 0) mockInterviewState.starS = sEl.value;

  if(tEl && typeof tEl.value === 'string' && tEl.value.length > 0) mockInterviewState.starT = tEl.value;

  if(aEl && typeof aEl.value === 'string' && aEl.value.length > 0) mockInterviewState.starA = aEl.value;

  if(rEl && typeof rEl.value === 'string' && rEl.value.length > 0) mockInterviewState.starR = rEl.value;

  if(mockInterviewState.starScenarioId){

    ensureExtendedState();

    const curStar = {

      s: mockInterviewState.starS || '',

      t: mockInterviewState.starT || '',

      a: mockInterviewState.starA || '',

      r: mockInterviewState.starR || ''

    };

    mockInterviewState.starDraftsByScenario[mockInterviewState.starScenarioId] = curStar;

    state.starDrafts[mockInterviewState.starScenarioId] = curStar;

    saveState(state);

  }

}

function toggleMockTimer(){

  syncActiveEditorDrafts();

  if(mockInterviewState.running){

    mockInterviewState.running = false;

    if(mockInterviewState.intervalId){ clearInterval(mockInterviewState.intervalId); mockInterviewState.intervalId = null; }

  } else {

    mockInterviewState.running = true;

    mockInterviewState.intervalId = setInterval(function(){

      if(mockInterviewState.secondsLeft > 0){

        mockInterviewState.secondsLeft--;

        const isWarn = mockInterviewState.secondsLeft <= 600;

        const isDang = mockInterviewState.secondsLeft <= 180;

        const rCol = isDang ? '#ef4444' : (isWarn ? '#d97706' : 'var(--moss)');

        const el = document.getElementById('mock-timer-display');

        if(el){

          el.textContent = formatPomo(mockInterviewState.secondsLeft);

          el.style.color = rCol;

        }

        const wrapEl = document.querySelector('.mock-timer-ring-wrap');

        if(wrapEl){

          wrapEl.classList.toggle('mock-timer--warn', isWarn && !isDang);

          wrapEl.classList.toggle('mock-timer--danger', isDang);

        }

        const ringEl = document.getElementById('mock-timer-ring-fg');

        if(ringEl){

          const totalSec = 20 * 60;

          const circum = 138.2;

          const offset = circum * (1 - (mockInterviewState.secondsLeft / totalSec));

          ringEl.setAttribute('stroke-dashoffset', String(offset.toFixed(1)));

          ringEl.setAttribute('stroke', rCol);

        }

      } else {

        clearInterval(mockInterviewState.intervalId);

        mockInterviewState.intervalId = null;

        mockInterviewState.running = false;

        render();

      }

    }, 1000);

  }

  render();

}

function resetMockTimer(){

  syncActiveEditorDrafts();

  mockInterviewState.running = false;

  if(mockInterviewState.intervalId){ clearInterval(mockInterviewState.intervalId); mockInterviewState.intervalId = null; }

  mockInterviewState.secondsLeft = 20 * 60;

  render();

}

function toggleStarPitchTimer(){

  syncActiveEditorDrafts();

  if(mockInterviewState.pitchRunning){

    mockInterviewState.pitchRunning = false;

    if(mockInterviewState.pitchIntervalId){ clearInterval(mockInterviewState.pitchIntervalId); mockInterviewState.pitchIntervalId = null; }

  } else {

    mockInterviewState.pitchRunning = true;

    mockInterviewState.pitchIntervalId = setInterval(function(){

      if(mockInterviewState.pitchSecondsLeft > 0){

        mockInterviewState.pitchSecondsLeft--;

        const el = document.getElementById('star-pitch-display');

        if(el) el.textContent = formatPomo(mockInterviewState.pitchSecondsLeft);

      } else {

        clearInterval(mockInterviewState.pitchIntervalId);

        mockInterviewState.pitchIntervalId = null;

        mockInterviewState.pitchRunning = false;

        render();

      }

    }, 1000);

  }

  render();

}

function resetStarPitchTimer(){

  syncActiveEditorDrafts();

  mockInterviewState.pitchRunning = false;

  if(mockInterviewState.pitchIntervalId){ clearInterval(mockInterviewState.pitchIntervalId); mockInterviewState.pitchIntervalId = null; }

  mockInterviewState.pitchSecondsLeft = 120;

  render();

}

function evaluateStarResponse(s, t, a, r){

  const actionVerbRe = /(^|[\s,.!?;:«"(\[])(я|мной|мною|лично|самостоятельно|реализовал[аи]?|настроил[аи]?|проверил[аи]?|провел[аи]?|выявил[аи]?|локализовал[аи]?|устранил[аи]?|заменил[аи]?|написал[аи]?|добавил[аи]?|оптимизировал[аи]?|внедрил[аи]?|исправил[аи]?|проанализировал[аи]?|спроектировал[аи]?|переписал[аи]?|развернул[аи]?|замерил[аи]?|покрыл[аи]?|изолировал[аи]?|выделил[аи]?|сократил[аи]?|ускорил[аи]?|диагностировал[аи]?|автоматизировал[аи]?)(?=$|[\s,.!?;:»")\]])/i;

  const checks = [

    { ok: String(s || '').trim().length >= 25, label: 'Situation: описан конкретный технический контекст системы и масштаб' },

    { ok: String(t || '').trim().length >= 20, label: 'Task: чётко сформулирована инженерная цель и ограничения (SLA / срок / ресурсы)' },

    { ok: String(a || '').trim().length >= 35 && actionVerbRe.test(String(a || '')), label: 'Action: фокус на твоих личных инженерных действиях («я диагностировал / внедрил»), а не размытом «мы»' },

    { ok: String(r || '').trim().length >= 25 && /(\d+|%|мс|ms|сек|раз|x|нуля|0)/i.test(String(r || '')), label: 'Result: результат оцифрован измеримыми метриками (время ответа, % покрытия, число ошибок)' }

  ];

  const score = checks.filter(c => c.ok).length;

  return { score: score, total: checks.length, checks: checks, passed: score >= 3 };

}

window.evaluateStarResponse = evaluateStarResponse;

