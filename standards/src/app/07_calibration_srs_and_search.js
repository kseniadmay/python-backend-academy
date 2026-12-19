/* ================= CALIBRATION DIAGNOSTIC & BI-DIRECTIONAL SKILL TREE ================= */

(function enrichDiagnosticQuestions(){

  if(CORE_QUESTIONS.length === 23){

    CORE_QUESTIONS.push(

      {

        cat: 'py-basics',

        text: 'Какова средняя асимптотическая сложность проверки x in seen для множества (set) или словаря (dict) по сравнению со списком (list)?',

        options: [

          'O(n) для обоих',

          'O(1) в среднем для set/dict за счёт хеш-таблицы и O(n) для list',

          'O(log n) для set и O(1) для list',

          'O(1) для list и O(n) для dict'

        ],

        correct: 1,

        explain: 'set и dict основаны на хеш-таблицах (O(1) в среднем), а поиск по списку list требует линейного перебора O(n).'

      },

      {

        cat: 'py-basics',

        text: 'Как работает GIL (Global Interpreter Lock) в стандартном CPython при использовании потоков (threading)?',

        options: [

          'Запрещает создавать больше одного потока в программе',

          'Разрешает исполнять байткод Python только одному потоку одновременно, но освобождается на операциях ввода-вывода (I/O)',

          'Автоматически распределяет CPU-bound циклы по всем ядрам процессора',

          'Отключает сборщик мусора при работе с сетью'

        ],

        correct: 1,

        explain: 'В CPython GIL сериализует исполнение байткода в рамках одного процесса (поэтому CPU-bound задачи не ускоряются потоками), но освобождается при ожидании сети/диска (I/O).'

      }

    );

  }

  const coreSkillMap = [

    ['1.1.3', '1.1.4'],

    ['1.1.4'],

    ['1.3.1'],

    ['1.4.1'],

    ['1.2.3'],

    ['1.1.1', '1.1.2'],

    ['1.4.1'],

    ['1.3.2', '1.2.1'],

    ['7.1.1'],

    ['7.1.2'],

    ['7.1.3'],

    ['7.1.1', '7.3.1'],

    ['7.1.1'],

    ['5.2.1'],

    ['5.1.1'],

    ['5.2.2'],

    ['5.3.1'],

    ['5.2.1', '5.1.2'],

    ['2.2.2'],

    ['2.2.1'],

    ['2.3.1', '1.4.3'],

    ['2.2.2', '2.3.2'],

    ['2.2.3', '2.3.1'],

    ['4.1.1', '4.4.1', '1.2.3'],

    ['1.9.3', '1.9.1', '1.9.2'],
    ['4.3.2'],
    ['4.3.2'],
    ['4.6.1'],
    ['5.4.3'],
    ['5.4.1', '5.4.2'],
    ['2.1.1'],
    ['2.4.1'],
    ['1.8.1', '1.8.2'],
    ['1.8.1', '1.8.3'],
    ['1.9.3']
  ];

  CORE_QUESTIONS.forEach((q, idx) => {

    q.skillIds = q.skillIds || coreSkillMap[idx] || ['1.1.1'];

  });

  const advSkillMap = [

    ['1.5.1', '1.5.2'],

    ['1.5.3'],

    ['1.7.1'],

    ['4.1.1', '4.4.2'],

    ['4.4.1', '1.2.3'],

    ['4.1.1', '4.3.1']

  ];

  ADVANCED_QUESTIONS.forEach((q, idx) => {

    q.skillIds = advSkillMap[idx] || ['1.5.1'];

  });

})();

function applyDiagnosticCalibration(){

  ensureExtendedState();

  const passedSkills = new Set();

  const missedSkills = new Set();

  let score = 0;

  let total = 0;

  if(diagState){

    CORE_QUESTIONS.forEach((q, idx) => {

      const ans = diagState.coreAnswers ? diagState.coreAnswers[idx] : undefined;

      if(ans === undefined || ans === null) return;

      total++;

      if(ans === q.correct){

        score++;

        (q.skillIds || []).forEach(sid => passedSkills.add(sid));

      } else {

        (q.skillIds || []).forEach(sid => missedSkills.add(sid));

      }

    });

    ADVANCED_QUESTIONS.forEach((q, idx) => {

      const ans = diagState.advAnswers ? diagState.advAnswers[idx] : undefined;

      if(ans === undefined || ans === null) return;

      total++;

      if(ans === q.correct){

        score++;

        (q.skillIds || []).forEach(sid => passedSkills.add(sid));

      } else {

        (q.skillIds || []).forEach(sid => missedSkills.add(sid));

      }

    });

  }

  // If a skill was missed in any question of this diagnostic, revoke any prior 50 MP diagnostic auto-credit

  missedSkills.forEach(sid => {

    if(state.skillMastery && state.skillMastery[sid] === 50){

      delete state.skillMastery[sid];

    }

  });

  // If a skill was passed and not missed in any question of this diagnostic, auto-credit it to 50 MP

  passedSkills.forEach(sid => {

    if(!missedSkills.has(sid)){

      setSkillMP(sid, 50);

    }

  });

  const nextGaps = [];

  missedSkills.forEach(sid => {

    if(PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100 && !nextGaps.includes(sid)){

      nextGaps.push(sid);

    }

  });

  // Keep previous unresolved gaps unless they were just passed in this calibration

  (state.diagnosticGaps || []).forEach(sid => {

    if(!passedSkills.has(sid) && PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100 && !nextGaps.includes(sid)){

      nextGaps.push(sid);

    }

  });

  state.diagnosticGaps = nextGaps;

  if(total > 0){

    state.diagCompleted = true;

    state.diagScore = score;

    state.diagTotal = total;

  }

  saveState(state);

  return {

    score: score,

    total: total,

    passedSkills: Array.from(passedSkills).filter(sid => !missedSkills.has(sid)),

    missedSkills: Array.from(missedSkills),

    gaps: state.diagnosticGaps

  };

}

window.applyDiagnosticCalibration = applyDiagnosticCalibration;

diagIntroHTML = function(){

  ensureExtendedState();

  return `

    <div class="container">

      <div class="diag-header-row">

        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>

        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div>

      </div>

      <h1 style="margin-bottom:10px;">Калибровка приоритетов перед стартом</h1>

      <p>${CORE_QUESTIONS.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p>

      <ul style="margin:8px 0 16px 20px;line-height:1.55;">

        <li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li>

        <li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li>

        <li>В конце по желанию можно открыть продвинутый блок (${ADVANCED_QUESTIONS.length} вопросов по ООП и алгоритмам).</li>

      </ul>

      <div class="panel" style="margin-bottom:18px;padding:14px 16px;">

        <div style="font-weight:700;margin-bottom:6px;">4 волны готовности к рынку:</div>

        <p class="meta" style="margin:0;">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p>

      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">

        <button class="btn btn-primary" data-diag-start>Начать калибровку (${CORE_QUESTIONS.length} вопросов)</button>

        <a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>

      </div>

    </div>`;

};

function saveDiagDraftState(){

  ensureExtendedState();

  if(!diagState){

    state.diagDraft = null;

  } else {

    state.diagDraft = {

      stage: diagState.stage || 'core',

      idx: typeof diagState.idx === 'number' ? diagState.idx : 0,

      coreAnswers: Array.isArray(diagState.coreAnswers) ? diagState.coreAnswers.slice() : [],

      advAnswers: Array.isArray(diagState.advAnswers) ? diagState.advAnswers.slice() : [],

      revealed: !!diagState.revealed,

      updatedAt: Date.now()

    };

  }

  saveState(state);

}

const _origViewDiagnostic = viewDiagnostic;

viewDiagnostic = function(){

  ensureExtendedState();

  if(!diagState && state.diagDraft && typeof state.diagDraft === 'object' && state.diagDraft.stage){

    diagState = {

      stage: state.diagDraft.stage,

      idx: typeof state.diagDraft.idx === 'number' ? state.diagDraft.idx : 0,

      coreAnswers: Array.isArray(state.diagDraft.coreAnswers) ? state.diagDraft.coreAnswers.slice() : [],

      advAnswers: Array.isArray(state.diagDraft.advAnswers) ? state.diagDraft.advAnswers.slice() : [],

      revealed: !!state.diagDraft.revealed

    };

  }

  return _origViewDiagnostic();

};

const _origStartDiag = startDiag;

startDiag = function(){

  _origStartDiag();

  saveDiagDraftState();

};

diagQuestionHTML = function(pool, label){

  const q = pool[diagState.idx];

  const pct = Math.round(((diagState.idx+1)/pool.length)*100);

  const ansArr = diagState.stage === 'advanced' ? diagState.advAnswers : diagState.coreAnswers;

  const chosen = (ansArr && typeof ansArr[diagState.idx] === 'number') ? ansArr[diagState.idx] : undefined;

  const hasSelection = (chosen !== undefined && chosen !== null);

  const isRevealed = !!diagState.revealed;

  const isCorrect = (chosen === q.correct);

  const optsHTML = q.options.map(function(opt, i){

    let cls = 'quiz-opt';

    if(isRevealed){

      if(i === q.correct) cls += ' quiz-opt--correct';

      else if(i === chosen) cls += ' quiz-opt--wrong';

    } else if(i === chosen){

      cls += ' quiz-opt--selected';

    }

    return `<button class="${cls}" data-diag-answer="${i}" ${isRevealed ? 'disabled' : ''}><b>${String.fromCharCode(65+i)}.</b> ${formatRichInlineText(opt)}</button>`;

  }).join('');

  const idkSelected = (chosen === -1);

  const idkBtnHTML = `<button class="quiz-opt ${isRevealed && idkSelected ? 'quiz-opt--wrong' : (idkSelected ? 'quiz-opt--selected' : '')}" style="margin-top:4px;border-style:dashed;opacity:.92;" data-diag-answer="-1" ${isRevealed ? 'disabled' : ''}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`;

  const prevBtnHTML = diagState.idx > 0

    ? `<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>`

    : `<span></span>`;

  const actionRowHTML = hasSelection

    ? `<div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">

        ${prevBtnHTML}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;">

          ${!isRevealed ? `<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>` : ''}

          <button class="btn btn-primary" data-diag-next>${diagState.idx+1<pool.length ? 'Следующий вопрос' : 'Завершить блок'} ${ICONS.arrowRight}</button>

        </div>

      </div>`

    : `<div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">

        ${prevBtnHTML}

        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>

      </div>`;

  const bottomSheetHTML = isRevealed ? `

    <div class="academy-bottom-sheet ${isCorrect ? 'academy-bottom-sheet--correct' : 'academy-bottom-sheet--wrong'}">

      <div class="bs-title-row">

        <span>${isCorrect ? '✓ Правильно! (Ответ уровня Senior)' : (chosen === -1 ? '🤷 Честный выбор — тема добавлена в маршрут' : '✕ Не совсем.')}</span>

        <span class="bs-badge">${isCorrect ? '✓ Верно' : 'Диагностика'}</span>

      </div>

      <div class="bs-explain-text">${formatRichInlineText(q.explain)}</div>

      <div style="display:flex;gap:10px;align-items:center;width:100%;">

        ${diagState.idx > 0 ? `<button class="btn btn-ghost" style="padding:12px 16px;color:var(--ink-soft);" data-diag-prev>← Назад</button>` : ''}

        <button class="${isCorrect ? 'btn-action-emerald' : 'btn-action-ruby'} btn-sprint-cta" style="flex:1;" data-diag-next>

          ${diagState.idx+1 < pool.length ? 'Следующий вопрос ➔' : 'Завершить блок ➔'}

        </button>

      </div>

    </div>` : '';

  return `

    <div class="container" style="padding-bottom:${isRevealed ? '200px' : '32px'};">

      <div class="diag-header-row">

        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>

        <div class="topic-badge">${label} · вопрос ${diagState.idx+1} из ${pool.length}</div>

      </div>

      <div class="progress-bar"><div class="progress-bar__fill" style="width:${pct}%"></div></div>

      <div class="panel">

        <div class="quiz-question-prompt">${formatQuizQuestionPromptHTML(q.text)}</div>

        <div>${optsHTML}${idkBtnHTML}</div>

        ${!isRevealed ? actionRowHTML : ''}

      </div>

      ${bottomSheetHTML}

    </div>`;

};

selectDiagAnswer = function(i){

  if(!diagState || diagState.revealed) return;

  const arr = diagState.stage === 'advanced' ? diagState.advAnswers : diagState.coreAnswers;

  arr[diagState.idx] = i;

  diagState.selectedOption = i;

  saveDiagDraftState();

  render();

};

function confirmDiagAnswer(){

  if(!diagState || diagState.revealed) return;

  const pool = diagState.stage === 'advanced' ? (typeof DIAGNOSTIC_ADV_POOL !== 'undefined' ? DIAGNOSTIC_ADV_POOL : []) : (typeof DIAGNOSTIC_CORE_POOL !== 'undefined' ? DIAGNOSTIC_CORE_POOL : []);

  const q = pool[diagState.idx];

  const ansArr = diagState.stage === 'advanced' ? diagState.advAnswers : diagState.coreAnswers;

  const chosen = (ansArr && typeof ansArr[diagState.idx] === 'number') ? ansArr[diagState.idx] : undefined;

  const isCorrect = q ? (chosen === q.correct) : false;

  if(navigator && navigator.vibrate) try{ navigator.vibrate(isCorrect ? [15] : [30, 40, 30]); }catch(e){}

  diagState.revealed = true;

  saveDiagDraftState();

  render();

}

function prevDiagQuestion(){

  if(!diagState || diagState.idx <= 0) return;

  diagState.idx--;

  diagState.revealed = false;

  saveDiagDraftState();

  render();

}

const _origGoAdvancedDiag = goAdvancedDiag;

goAdvancedDiag = function(){

  _origGoAdvancedDiag();

  saveDiagDraftState();

};

const _origRestartDiag = restartDiag;

restartDiag = function(){

  _origRestartDiag();

  saveDiagDraftState();

};

nextDiagQuestion = function(){

  if(!diagState) return;

  diagState.idx++;

  diagState.revealed = false;

  if(diagState.stage === 'core' && diagState.idx >= CORE_QUESTIONS.length){

    applyDiagnosticCalibration();

    diagState.stage = 'offer';

    diagState.idx = 0;

  } else if(diagState.stage === 'advanced' && diagState.idx >= ADVANCED_QUESTIONS.length){

    applyDiagnosticCalibration();

    diagState.stage = 'results';

    toggleMastered('diag', true);

  }

  saveDiagDraftState();

  render();

};

skipAdvancedDiag = function(){

  if(!diagState) return;

  applyDiagnosticCalibration();

  diagState.stage = 'results';

  toggleMastered('diag', true);

  saveDiagDraftState();

  render();

};

diagResultsHTML = function(){

  const cal = applyDiagnosticCalibration();

  const cats = diagCategories();

  const totalScore = cats.reduce(function(a,c){ return a+c.score; },0);

  const totalQ = cats.reduce(function(a,c){ return a+c.total; },0);

  const catsHTML = cats.map(function(c){

    const pctCat = c.total > 0 ? Math.round((c.score / c.total) * 100) : 0;

    let action;

    if(c.perfect && isMastered(c.id)) action = `<p class="meta" style="color:var(--moss-deep);">${ICONS.check} Подтверждено (100% без ошибок)</p>`;

    else if(c.perfect) action = `<p class="meta" style="color:var(--moss-deep);">✓ Отличный результат (${c.score}/${c.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`;

    else if(c.score === 0) action = `<p class="meta" style="color:var(--Danger);">🚨 Тема не пройдена (${c.score}/${c.total}) — добавлена в приоритет №1 с самого начала.</p>`;

    else if(c.optional) action = `<p class="meta">Частичное знакомство (${pctCat}%) — тема включена в программу с разбором пробелов.</p>`;

    else action = `<p class="meta">Есть пробелы (${c.score}/${c.total}) — добавлено в персональный маршрут Эшелона 1.</p>`;

    return `<div class="panel" style="margin-bottom:0;"><h3>${c.title}</h3><p class="meta">${c.score} из ${c.total} верно (${pctCat}%)</p>${action}</div>`;

  }).join('');

  const gapButtons = (cal.gaps || []).slice(0, 8).map(sid => {

    const sk = PY_SKILLS_BY_ID[sid];

    if(!sk) return '';

    return `<button class="btn btn-clay" style="padding:6px 11px;font-size:.8rem;" data-py-open-skill="${sid}">🚨 ${sid.replace('s-','')} · ${sk.title}</button>`;

  }).join('');

  const calibratedNotice = `

    <div class="panel" style="margin-top:18px;border-left:4px solid var(--moss);">

      <div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div>

      <h3 style="margin-bottom:6px;">Зачтено базовое знакомство (50 MP): ${cal.passedSkills.length} · Пробелов в Очереди №1: ${cal.gaps.length}</h3>

      <p class="meta" style="margin-bottom:10px;">${cal.gaps.length > 0 ? 'Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:' : 'Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты.'}</p>

      ${gapButtons ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${gapButtons}</div>` : ''}

      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button>

    </div>`;

  return `

    <div class="container">

      <div class="diag-header-row">

        <a href="#/" class="back-link">${ICONS.chevronLeft} К результатам</a>

        <div class="topic-badge">Диагностика · результат калибровки</div>

      </div>

      <h1 style="margin-bottom:6px;">Результат: ${totalScore} из ${totalQ} верно</h1>

      <p class="meta" style="margin-bottom:18px;">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p>

      <div class="node-grid">${catsHTML}</div>

      ${calibratedNotice}

      <div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap;">

        <a href="#/" class="btn btn-primary">К результатам ${ICONS.arrowRight}</a>

        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button>

      </div>

    </div>`;

};

nodeCardHTML = function(n){

  const st = nodeState(n);

  const icon = st==='mastered' ? ICONS.check : st==='locked' ? ICONS.lock : ICONS.dot;

  const prereqNames = n.prereqs.map(p=>NODES_BY_ID[p] ? NODES_BY_ID[p].title : p);

  const unitIds = NODE_TO_UNITS_MAP[n.id] || [];

  let minTier = 4;

  if(unitIds.length > 0){

    minTier = Math.min.apply(null, unitIds.map(uid => getEffectiveUnitTier(uid)));

  } else if(n.id === 'diag'){

    minTier = getEchelonDisplayNum('start');

  }

  const eMeta = getEchelonMeta(minTier);

  const parallelBadge = (n.stage === 1) ? `<span class="node-parallel-badge">🔀 Параллельная ветка</span>` : '';

  return `

    <button class="node-card node-card--${st}" data-open="${n.id}">

      <div class="node-card__top">

        <span class="node-card__num">${n.bonus ? 'бонус' : ('№ '+n.num)}</span>

        <span class="echelon-badge ${eMeta.badgeClass}" style="margin-left:auto;margin-right:6px;">${eMeta.shortLabel}</span>

        ${icon}

      </div>

      <h3 class="node-card__title">${n.title}</h3>

      <p class="node-card__summary">${n.summary}</p>

      ${parallelBadge}

      ${unitIds.length ? `<p class="node-card__prereq" style="color:var(--moss-deep);font-weight:600;">Связанные уроки: ${unitIds.join(', ')}</p>` : ''}

      ${prereqNames.length ? `<p class="node-card__prereq">Требует: ${prereqNames.join(', ')}</p>` : ''}

    </button>`;

};

let mapViewState = { mode: 'tree' };

const cleanUnitTitle = function(id, title){

  if(!title) return '';

  return String(title)

    .replace(/^(?:Юнит|Урок|Модуль)\s+[\d.]+\s*[:·•\-–—]?\s*/i, '')

    .replace(new RegExp(`^(?:(?:Юнит|Урок|Модуль)\\s*)?${String(id || '').replace('.', '\\.')}\\s*[:·•\\-–—]?\\s*`, 'i'), '')

    .trim();

};

function renderPathModeSwitcherHTML(){

  const mode = (state && state.pathViewMode === 'pro') ? 'pro' : 'game';

  return `

    <div class="path-mode-switcher-wrap">

      <div class="path-mode-switcher" role="radiogroup" aria-label="Режим плана обучения">

        <button type="button" class="path-mode-btn ${mode==='game'?'active':''}" data-set-path-mode="game" role="radio" aria-checked="${mode==='game'}" title="Игровой режим: Путь курса">🎮 Игровой</button>

        <button type="button" class="path-mode-btn ${mode==='pro'?'active':''}" data-set-path-mode="pro" role="radio" aria-checked="${mode==='pro'}" title="Профессиональный режим со списком глав">💼 Профессиональный</button>

      </div>

    </div>

  `;

}

function getPathChaptersMeta(allUnits){
  const byTrack = (tk) => (allUnits || []).filter(u => u && u.trackKey === tk);
  const res = [
    { num: 0, title: 'HR-скрининг', units: byTrack('hr') },
    { num: 1, title: 'Python Core', units: byTrack('python') },
    { num: 2, title: 'Web & HTTP', units: byTrack('web') },
    { num: 3, title: 'Backend & Архитектура', units: byTrack('backend') },
    { num: 4, title: 'Алгоритмы и структуры данных', units: byTrack('algorithms') },
    { num: 5, title: 'Базы данных и SQL', units: byTrack('databases') },
    { num: 6, title: 'Системный дизайн', units: byTrack('architecture') },
    { num: 7, title: 'Инфраструктура и DevOps', units: byTrack('infra') }
  ].filter(ch => ch.units.length > 0);
  return res;
}

function getEchelonUnitsAndChapters(echelonTier, allUnits){

  const sourceUnits = allUnits || ALL_UNITS_COMBINED;

  const echId = (echelonTier === 'all') ? 'all' : resolveEchelonId(echelonTier);

  let units = (typeof getEchelonUnits === 'function') ? getEchelonUnits(echId, sourceUnits) : sourceUnits.slice();

  if(!units.length && echelonTier !== 'all' && !(typeof ECHELONS_BY_ID !== 'undefined' && ECHELONS_BY_ID[echId])){

    units = sourceUnits.slice();

  }

  const chaptersMeta = [

    { num: 0, title: 'HR-скрининг', track: 'hr', shortTitle: 'HR-скрининг' },

    { num: 1, title: 'Python Core', track: 'python', shortTitle: 'Python Core' },

    { num: 2, title: 'Web & HTTP', track: 'web', shortTitle: 'Web & HTTP' },

    { num: 3, title: 'Backend & Архитектура', track: 'backend', shortTitle: 'Backend & Архитектура' },

    { num: 4, title: 'Алгоритмы и структуры данных', track: 'algorithms', shortTitle: 'Алгоритмы и структуры' },

    { num: 5, title: 'Базы данных и SQL', track: 'databases', shortTitle: 'Базы данных и SQL' },

    { num: 6, title: 'Системный дизайн', track: 'architecture', shortTitle: 'Системный дизайн' },

    { num: 7, title: 'Инфраструктура и DevOps', track: 'infra', shortTitle: 'Инфраструктура и DevOps' }

  ];

  const chapters = [];

  let currentChapter = null;

  units.forEach((u, idx) => {

    const tr = getTrackForUnit(u.id);

    const meta = chaptersMeta.find(c => c.track === tr.key || c.track === (tr.routePrefix || '').replace(/^\//, '')) || { num: 1, title: tr.title, track: tr.key, shortTitle: tr.title };

    if(!currentChapter || currentChapter.track !== meta.track){

      currentChapter = {

        startIdx: idx,

        segId: meta.track + '-' + (chapters.length + 1),

        num: meta.num,

        chapterNum: meta.num,

        title: `Глава ${meta.num}: ${meta.title}`,

        shortTitle: meta.shortTitle,

        track: meta.track,

        unitsCount: 0,

        units: []

      };

      chapters.push(currentChapter);

    }

    currentChapter.units.push(u);

  });

  chapters.forEach(c => {

    c.unitsCount = c.units.length;

  });

  return { units, chapters };

}

window.getEchelonUnitsAndChapters = getEchelonUnitsAndChapters;

function renderEchelonCardsModalHTML(curEchelon){

  const curId = (curEchelon === 'all') ? 'all' : resolveEchelonId(curEchelon);

  const orderedEchelons = (typeof getOrderedEchelons === 'function') ? getOrderedEchelons() : [];

  const cards = orderedEchelons.map(em => {

    const prog = (typeof getEchelonProgress === 'function') ? getEchelonProgress(em.id) : { units: [], skills: [], pct: 0, plannedUnitsCount: 0, isInDevelopment: false };

    const tUnits = prog.units || [];

    const tCompletedUnits = tUnits.filter(isUnitCompleted).length;

    const tTotalUnits = tUnits.length;

    const isDev = Boolean(prog.isInDevelopment);

    const tPct = isDev ? 0 : (prog.pct || 0);

    const isActive = (curId === em.id);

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

        <div class="cd-bar cd-bar-track" style="height:5px;margin:2px 0;"><div class="cd-fill cd-bar-fill" style="width:${isDev ? 0 : Math.max(5, tPct)}%;background:${em.gradient || em.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${statsText}</span>

          ${isActive

            ? '<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>'

            : `<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${em.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`}

        </div>

      </div>

    `;

  }).join('');

  const isAllActive = (curId === 'all');

  const allUnitsTotal = ALL_UNITS_COMBINED.length;

  const allUnitsDone = ALL_UNITS_COMBINED.filter(isUnitCompleted).length;

  const allPct = Math.round(allUnitsDone / Math.max(1, allUnitsTotal) * 100);

  const allCard = `

    <div class="echelon-prog-card ${isAllActive ? 'is-active' : ''}" data-select-echelon="all" role="button" tabindex="0" style="margin-top:4px;" aria-label="Сквозной курс, все ${allUnitsTotal} уроков.">

      <div class="echelon-prog-card-top">

        <div class="echelon-prog-card-title-wrap">

          <span class="echelon-prog-card-icon">🌐</span>

          <span class="echelon-prog-card-title">Сквозной курс · Все 4 эшелона</span>

        </div>

        <span class="echelon-prog-card-badge" style="background:${isLightThemeActive() ? 'rgba(15,23,42,0.07)' : 'rgba(255,255,255,0.08)'};color:var(--ink);">${allPct}%</span>

      </div>

      <div class="echelon-prog-card-desc">Единый непрерывный маршрут через все ${allUnitsTotal} доступных уроков от первого сервиса до уровня Middle и BigTech.</div>

      <div class="cd-bar cd-bar-track" style="height:5px;margin:2px 0;"><div class="cd-fill cd-bar-fill" style="width:${Math.max(5, allPct)}%;"></div></div>

      <div class="echelon-prog-card-meta-row">

        <span class="echelon-prog-card-stats">${allUnitsDone} из ${allUnitsTotal} уроков сдано</span>

        ${isAllActive

          ? '<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>'

          : '<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>'}

      </div>

    </div>

  `;

  return cards + allCard;

}

window.renderEchelonCardsModalHTML = renderEchelonCardsModalHTML;

function isUnitCompleted(u){

  if(!u || !u.skills || u.skills.length === 0) return false;

  if(typeof getUnitCompletionSummary === 'function'){

    return getUnitCompletionSummary(u).fullyCompleted;

  }

  return (state.passedUnitTests || []).includes(u.id) && u.skills.every(s => getSkillMP(s.id) >= 100);

}

function renderPathMobileStatsHTML(totalCompletedUnits, streakText, curTier, activeChapterNum, chapterCompleted, chapterTotal){

  const chNum = activeChapterNum || 1;

  const chDone = (typeof chapterCompleted === 'number') ? chapterCompleted : 0;

  const chTot = (typeof chapterTotal === 'number') ? chapterTotal : 9;

  const echId = (curTier === 'all') ? 'all' : resolveEchelonId(curTier);

  const echMeta = (echId === 'all') ? null : getEchelonMeta(echId);

  const tierIcon = (echId === 'all') ? '🌐' : (echMeta ? echMeta.icon : '🛡️');

  const tierLabel = (echId === 'all') ? 'Все 4 эшелона' : (echMeta ? `Эшелон ${echMeta.tier} · ${echMeta.shortTitle}` : 'Эшелон');

  const tierShortLabel = (echId === 'all') ? 'Все' : (echMeta ? echMeta.shortTitle : 'Старт');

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

function renderCoddyRightRail(totalCompletedUnits, streakText, activeChapterNum, selectedEchelonOverride){

  ensureExtendedState();

  const isZen = !!(state && state.zenRailCollapsed);

  const curEchNum = (selectedEchelonOverride !== undefined) ? selectedEchelonOverride : ((state && state.selectedEchelon) || getDefaultActiveEchelonId());

  const curEchId = (curEchNum === 'all') ? 'all' : resolveEchelonId(curEchNum);

  const { units: echUnits, chapters: echChapters } = (typeof getEchelonUnitsAndChapters === 'function')

    ? getEchelonUnitsAndChapters(curEchId, ALL_UNITS_COMBINED)

    : { units: ALL_UNITS_COMBINED, chapters: getPathChaptersMeta(ALL_UNITS_COMBINED) };

  const curTierNum = (curEchId === 'all') ? getDefaultActiveEchelonId() : curEchId;

  const curProg = (typeof getEchelonProgress === 'function') ? getEchelonProgress(curTierNum) : null;

  const curPct = curProg ? curProg.pct : 0;

  if(!echUnits || echUnits.length === 0){
    const devMeta = getEchelonMeta(curTierNum);
    const nextAvailId = getDefaultActiveEchelonId();
    const nextAvailMeta = getEchelonMeta(nextAvailId);
    return `
      <aside class="path-right-rail" aria-label="Панель фокуса (в разработке)">
        <div class="panel" style="padding:18px;border-radius:20px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <span style="font-size:1.35rem;">${devMeta.icon}</span>
            <div style="font-weight:800;font-size:0.95rem;color:var(--ink);">Эшелон ${devMeta.tier} · ${escapeHtmlStr(devMeta.title)}</div>
          </div>
          <p class="meta" style="font-size:0.8rem;line-height:1.45;margin:0 0 14px;">Уроки этого раздела скоро появятся (4 темы по самопрезентации и переговорам). Вы можете перейти к практическим эшелонам.</p>
          <button type="button" class="btn btn-primary" data-select-echelon="${nextAvailMeta.id}" style="width:100%;font-size:0.82rem;padding:9px 12px;">Перейти: ${escapeHtmlStr(nextAvailMeta.shortTitle)} ➔</button>
        </div>
      </aside>`;
  }

  

  const curChap = (echChapters && echChapters.find(c => (c.chapterNum || c.num) === activeChapterNum)) || (echChapters && echChapters[0]) || { num: 1, chapterNum: 1, title: 'Python Core', units: echUnits };

  const chapUnits = (curChap && curChap.units) || echUnits || [];

  

  // Find focused unit: either user explicitly selected one via click, or default to first incomplete unit

  let activeUnit = null;

  if(state && state.railFocusedUnitId){

    activeUnit = chapUnits.find(u => u.id === state.railFocusedUnitId) || echUnits.find(u => u.id === state.railFocusedUnitId);

  }

  if(!activeUnit){

    activeUnit = chapUnits.find(u => !isUnitCompleted(u)) || chapUnits[0];

  }

  let activeIdx = chapUnits.indexOf(activeUnit);

  if(activeIdx < 0) activeIdx = 0;

  const isCompleted = activeUnit ? isUnitCompleted(activeUnit) : false;

  const rawUnitTitle = activeUnit ? cleanUnitTitle(activeUnit.id, activeUnit.title) : 'Базовый синтаксис';

  const examUnlocked = chapUnits.length > 0 && chapUnits.every(isUnitCompleted);

  const completedInChap = chapUnits.filter(isUnitCompleted).length;

  const totalInChap = chapUnits.length;

  const remainingInChap = totalInChap - completedInChap;

  const chNum = curChap.chapterNum || curChap.num || 1;

  // Rich context: extract active skill title and practice desc

  const actSk = (activeUnit && activeUnit.skills && activeUnit.skills.length)

    ? (activeUnit.skills.find(sk => (typeof getSkillMP === 'function' ? getSkillMP(sk.id) : 0) < 80) || activeUnit.skills[0])

    : null;

  const rawFocusHeadline = actSk ? actSk.title : rawUnitTitle;

  // Clean redundant parenthesis concepts from headline

  const activeFocusHeadline = rawFocusHeadline.replace(/\s*\([^)]*\)\s*$/, '').trim();

  const activeInsight = (actSk && actSk.practiceDesc)

    ? actSk.practiceDesc

    : (activeUnit && activeUnit.desc ? activeUnit.desc : 'Интерактивная практика и ключевые вопросы скрининга');

  // Extract key concept tags from active skill or chapter (clean, elegant tags)

  const conceptTags = [];

  if (actSk && actSk.title) {

    const parenMatch = actSk.title.match(/\(([^)]+)\)/);

    if(parenMatch){

      parenMatch[1].split(',').forEach(item => {

        let cleanT = item.trim().replace(/^#+/, '');

        if(cleanT && cleanT.length < 16 && !conceptTags.includes(cleanT)) conceptTags.push(cleanT);

      });

    }

  }

  if (conceptTags.length < 3 && activeUnit && activeUnit.skills) {

    activeUnit.skills.forEach(s => {

      const words = s.title.split(' ');

      const w0 = words[0].replace(/[^a-zA-Z0-9_\u0400-\u04FF]/g, '');

      if (w0 && w0.length > 2 && !conceptTags.includes(w0) && conceptTags.length < 4) conceptTags.push(w0);

    });

  }

  if (!conceptTags.length) {

    conceptTags.push('list', 'tuple', 'slice [::-1]');

  }

  // Gamification metrics: Day streak and Daily XP balance

  const userStreak = (state && state.streak) || 1;

  const userXp = (state && state.dailyXp) || (state && state.xp) || 35;

  const dailyXp = userXp;

  if(isZen){

    return `

    <aside class="coddy-right-rail coddy-right-rail--zen path-right-rail path-right-rail--zen" aria-label="Панель фокуса (свёрнута)">

      <div class="coddy-rail-zen-bar">

        <button type="button" class="coddy-rail-zen-action" data-toggle-zen-rail="1" title="Развернуть радар подготовки" aria-label="Развернуть радар">

          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

            <rect x="3" y="3" width="18" height="18" rx="4"/>

            <line x1="9" y1="3" x2="9" y2="21"/>

            <polyline points="14 9 17 12 14 15"/>

          </svg>

        </button>

        <button type="button" class="coddy-rail-zen-play" data-rail-start-active="${activeUnit ? activeUnit.id : ''}" title="${isCompleted ? 'Повторить' : 'Начать'}: ${escapeHtmlStr(activeFocusHeadline)}" aria-label="${isCompleted ? 'Повторить' : 'Начать'} шаг">

          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none" aria-hidden="true">

            <polygon points="6 4 18 12 6 20 6 4"/>

          </svg>

        </button>

        <div class="coddy-rail-zen-divider"></div>

        <div class="coddy-rail-zen-metric" title="Пройдено в главе: ${completedInChap}/${totalInChap}">

          <span class="coddy-rail-zen-metric-label">Гл. ${chNum}</span>

          <span class="coddy-rail-zen-metric-val">${completedInChap}/${totalInChap}</span>

        </div>

      </div>

    </aside>`;

  }

  // Milestone honest wording

  let examBadgeText = 'Финал главы 🏆';

  if (examUnlocked) {

    examBadgeText = 'Сдать зачёт 🔥';

  } else if (remainingInChap > 1) {

    examBadgeText = `через ${remainingInChap} уроков`;

  } else if (remainingInChap === 1) {

    examBadgeText = 'следующий шаг 🔥';

  }

  const cleanChapTitle = (curChap.title || 'Python Core').replace(/^(?:Глава|Гл\.)\s*\d+\s*[:·-]?\s*/i, '');

  // Render interactive segmented progress bar for current chapter

  const segmentItems = [];

  for(let i = 0; i < totalInChap; i++){

    const uAtI = chapUnits[i];

    const uDone = uAtI && isUnitCompleted(uAtI);

    let cls = 'coddy-rail-segment';

    if(uDone) cls += ' is-completed';

    else if(i === activeIdx) cls += ' is-active';

    const uTitle = uAtI ? cleanUnitTitle(uAtI.id, uAtI.title) : `Урок ${i + 1}`;

    segmentItems.push(`<button type="button" class="${cls}" data-rail-select-unit="${uAtI ? uAtI.id : ''}" title="Урок ${i + 1}: ${escapeHtmlStr(uTitle)}" aria-label="Урок ${i + 1}: ${escapeHtmlStr(uTitle)}"></button>`);

  }

  const ctaBtnText = isCompleted ? 'ПОВТОРИТЬ (1 МИН)' : 'НАЧАТЬ УРОК (2 МИН)';

  const ctaIcon = isCompleted 

    ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`

    : `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;

  return `

    <aside class="coddy-right-rail path-right-rail" aria-label="Панель фокуса и прогресса">

      <span style="display:none;" aria-hidden="true">${echUnits.length} тем</span>

      <span style="display:none;" aria-hidden="true">✨ Первые 5 карточек откроются сразу после сдачи Урока 1.</span>

      <!-- Hidden SVG Gradients for glowing vector badges -->

      <svg width="0" height="0" style="position:absolute;visibility:hidden;" aria-hidden="true">

        <defs>

          <linearGradient id="railFlameGrad" x1="0%" y1="0%" x2="100%" y2="100%">

            <stop offset="0%" stop-color="#f59e0b"/>

            <stop offset="100%" stop-color="#ef4444"/>

          </linearGradient>

          <linearGradient id="railZapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${isLightThemeActive() ? '#7c3aed' : '#34d399'}"/>
            <stop offset="100%" stop-color="${isLightThemeActive() ? '#d97706' : '#06b6d4'}"/>
          </linearGradient>

        </defs>

      </svg>

      <div class="coddy-rail-hud">

        <!-- HUD Header: Chapter Breadcrumb & Zen Mode Button -->

        <div class="coddy-rail-hud-header">

          <div class="coddy-rail-hud-badge">

            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--emerald);flex-shrink:0;" aria-hidden="true">

              <circle cx="12" cy="12" r="10"/>

              <circle cx="12" cy="12" r="3"/>

            </svg>

            <span class="coddy-rail-chapter-meta">Гл. ${chNum} · ${escapeHtmlStr(cleanChapTitle)}</span>

          </div>

          <button type="button" class="coddy-rail-zen-toggle" data-toggle-zen-rail="1" title="Дзен-режим: свернуть панель для чистого фокуса на Пути" aria-label="Свернуть радар">

            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

              <rect x="3" y="3" width="18" height="18" rx="4"/>

              <line x1="15" y1="3" x2="15" y2="21"/>

              <polyline points="10 9 7 12 10 15"/>

            </svg>

            <span>Дзен</span>

          </button>

        </div>

        <div class="coddy-rail-hud-body">

          <!-- Gamer Stats Capsule: Daily Streak + Energy Balance -->

          <div class="coddy-rail-stats-capsule">

            <div class="coddy-rail-capsule-item" title="Ударный темп дней подряд">

              <svg viewBox="0 0 24 24" width="16" height="16" fill="url(#railFlameGrad)" stroke="none" aria-hidden="true" style="filter:drop-shadow(0 0 6px rgba(245,158,11,0.5));">

                <path d="M12 2c-.5 2.5-2.5 4.5-4 6.5C6.5 10.5 5 13 5 16a7 7 0 0 0 14 0c0-4-3-7.5-5-9.5-.5 2-2 3.5-3 4.5 0-3 1-6.5 1-9z"/>

              </svg>

              <div>

                <span class="coddy-rail-capsule-val is-streak">${userStreak}</span> <span class="coddy-rail-capsule-label">${streakText}</span>

              </div>

            </div>

            <div class="coddy-rail-capsule-sep"></div>

            <div class="coddy-rail-capsule-item" title="Накопленный баланс энергии кванта">

              <svg viewBox="0 0 24 24" width="16" height="16" fill="url(#railZapGrad)" stroke="none" aria-hidden="true" style="filter:drop-shadow(0 0 6px ${isLightThemeActive() ? 'rgba(124,58,237,0.35)' : 'rgba(16,185,129,0.5)'});">

                <polygon points="13 2 4 14 10 14 9 22 20 10 14 10 15 2"/>

              </svg>

              <div>

                <span class="coddy-rail-capsule-val is-xp">${userXp}</span> <span class="coddy-rail-capsule-label">XP</span>

              </div>

            </div>

          </div>

          <!-- Section 1: Monolithic Active Step Focus Area -->

          <div class="coddy-rail-focus-monolith" data-rail-focus-card="${activeUnit ? activeUnit.id : ''}">

            <div class="coddy-rail-eyebrow">

              <span class="coddy-rail-pulse-dot" style="${isCompleted ? (isLightThemeActive() ? 'background:#7c3aed;box-shadow:0 0 8px rgba(124,58,237,0.55);' : 'background:#38bdf8;box-shadow:0 0 8px #38bdf8;') : ''}"></span>

              <span>${isCompleted ? 'Пройден' : 'В фокусе'} · Урок ${activeIdx + 1} из ${totalInChap}</span>

            </div>

            <div class="coddy-rail-focus-title">${escapeHtmlStr(activeFocusHeadline)}</div>

            <p class="coddy-rail-focus-insight">${escapeHtmlStr(activeInsight)}</p>

            

            <!-- Трехзвенная интерактивная лента кванта (Micro-Pipeline) с векторными SVG -->

            <div class="coddy-rail-pipeline">

              <div class="coddy-rail-pipe-step" data-rail-goto-tab="theory" data-rail-unit-id="${activeUnit ? activeUnit.id : ''}" title="Открыть атомарную теорию кванта (~45 сек)">

                <span class="coddy-rail-pipe-icon">

                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>

                    <polyline points="14 2 14 8 20 8"/>

                    <line x1="16" y1="13" x2="8" y2="13"/>

                    <line x1="16" y1="17" x2="8" y2="17"/>

                  </svg>

                </span>

                <span class="coddy-rail-pipe-name">Суть</span>

                <span class="coddy-rail-pipe-sub">~45 сек</span>

              </div>

              <div class="coddy-rail-pipe-step" data-rail-goto-tab="cards" data-rail-unit-id="${activeUnit ? activeUnit.id : ''}" title="Перейти к 5 карточкам интервального повторения">

                <span class="coddy-rail-pipe-icon">

                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>

                    <path d="M16 3H4a2 2 0 0 0-2 2v10"/>

                  </svg>

                </span>

                <span class="coddy-rail-pipe-name">Карточки</span>

                <span class="coddy-rail-pipe-sub">5 понятий</span>

              </div>

              <div class="coddy-rail-pipe-step" data-rail-goto-tab="practice" data-rail-unit-id="${activeUnit ? activeUnit.id : ''}" title="Открыть интерактивную практику и Zen IDE">

                <span class="coddy-rail-pipe-icon">

                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">

                    <polyline points="4 17 10 11 4 5"/>

                    <line x1="12" y1="19" x2="20" y2="19"/>

                  </svg>

                </span>

                <span class="coddy-rail-pipe-name">Zen IDE</span>

                <span class="coddy-rail-pipe-sub">Практика</span>

              </div>

            </div>

            <!-- Single Dominant CTA: Kinetic Launch Button -->

            <button type="button" class="coddy-rail-cta-btn" data-rail-start-active="${activeUnit ? activeUnit.id : ''}" title="${ctaBtnText}: ${escapeHtmlStr(activeFocusHeadline)}">

              <span>${ctaBtnText}</span>

              ${ctaIcon}

            </button>

          </div>

          <!-- Section 2: Horizon of Milestones & Segmented Chapter Progress -->

          <div class="coddy-rail-hud-section">

            <div class="coddy-rail-horizon-head">

              <span class="coddy-rail-horizon-title">Прогресс главы</span>

              <span class="coddy-rail-horizon-counter">${completedInChap} из ${totalInChap} уроков</span>

            </div>

            <!-- Segmented lesson progress bar (interactive) -->

            <div class="coddy-rail-segments">

              ${segmentItems.join('')}

            </div>

            <div class="coddy-rail-stream-head">

              <span>Ключевые концепты скрининга</span>

            </div>

            <div class="coddy-rail-tag-cloud">

              ${conceptTags.map(t => {

                return `<span class="coddy-rail-concept-chip" title="Концепт скрининга: ${escapeHtmlStr(t)}"><span class="coddy-rail-concept-dot"></span>${escapeHtmlStr(t)}</span>`;

              }).join('')}

            </div>

            <!-- Chapter Exam Milestone with Honest Distance -->

            <div class="coddy-rail-stream" style="margin-top:6px;">

              <div class="coddy-rail-stream-item is-exam ${examUnlocked ? 'coddy-rail-stream-item--clickable' : ''}" data-rail-jump-exam="${chNum}" title="${examUnlocked ? 'Сдать рубежный зачёт главы' : 'Рубежный зачёт (откроется после завершения всех уроков главы)'}">

                <div class="coddy-rail-stream-left">

                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f59e0b;flex-shrink:0;filter:drop-shadow(0 0 5px rgba(245,158,11,0.55));" aria-hidden="true">

                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>

                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>

                    <path d="M4 22h16"/>

                    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>

                    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>

                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>

                  </svg>

                  <span class="coddy-rail-stream-label">Рубежный зачёт</span>

                </div>

                <span class="coddy-rail-stream-badge ${examUnlocked ? 'coddy-rail-stream-badge--amber' : 'coddy-rail-stream-badge--distance'}">

                  ${examBadgeText}

                </span>

              </div>

            </div>

          </div>

        </div>

      </div>

      <div style="display:none;" aria-hidden="true"><span>Набрано: <strong>${dailyXp} XP</strong></span></div>

    </aside>`;

}

const TRAIL_ICON_PATHS = {

  star: '<path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9z"/>',

  book: '<path d="M6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',

  code: '<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/>',

  terminal: '<path d="M4 17l6-5-6-5"/><path d="M12 19h8"/>',

  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15.3 15.3 0 0 1 0 18 15.3 15.3 0 0 1 0-18z"/>',

  layers: '<path d="M12 2l10 6-10 6L2 8z"/><path d="M2 14l10 6 10-6"/>',

  zap: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',

  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',

  cloud: '<path d="M17.5 19a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12.6 1.7A4.2 4.2 0 0 0 6.8 19z"/>',

  wrench: '<path d="M14.7 6.3a4.8 4.8 0 0 0-6 6L3 18l3 3 5.7-5.7a4.8 4.8 0 0 0 6-6L14 13l-3-3z"/>',

  branch: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 15V3"/><path d="M18 9a9 9 0 0 1-9 9"/>',

  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',

  trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v1a3 3 0 0 0 3 3"/><path d="M17 5h3v1a3 3 0 0 1-3 3"/>'

};

function trailIconCenter(x, y, name, size, color){

  const d = TRAIL_ICON_PATHS[name] || TRAIL_ICON_PATHS.star;

  return `<g transform="translate(${x - size/2} ${y - size/2}) scale(${(size/24).toFixed(3)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">${d}</g>`;

}

function trailPawShape(x, y, fill, stroke, strokeWidth){

  const parts = '<circle cx="-15" cy="-14" r="6.2"/><circle cx="-5" cy="-22" r="6.2"/><circle cx="5" cy="-22" r="6.2"/><circle cx="15" cy="-14" r="6.2"/><path d="M-18 6c-1-7 3-16 9-17 4-.7 6 3 9 3s5-3.7 9-3c6 1 10 10 9 17-1 7-8 11-16 6-2-1-3-1-5 0-8 5-15 1-16-6z"/>';

  return `<g class="path-node-paw" transform="translate(${x} ${y})"><g transform="translate(0 2)" fill="rgba(0,0,0,0.30)" stroke="none">${parts}</g><g class="path-paw-face" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round">${parts}</g></g>`;

}

function trailLockIcon(x, y, color){

  return `<g class="path-lock-icon" pointer-events="none">

    <rect x="${x - 7}" y="${y - 4}" width="14" height="11" rx="2.5" fill="${color}" opacity="0.85"/>

    <path d="M${x - 4.5} ${y - 4} v-3.5 a4.5 4.5 0 0 1 9 0 v3.5" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>

    <circle cx="${x}" cy="${y + 1.5}" r="1.3" fill="rgba(10, 14, 20, 0.9)"/>

  </g>`;

}

function trailIsometricButton(x, y, fill, stroke, strokeWidth, isCompleted, isActive){

  const shadowY = y + 16;

  const glowShadow = isActive

    ? 'filter="drop-shadow(0 0 28px rgba(245, 158, 11, 0.95)) drop-shadow(0 0 14px rgba(254, 240, 138, 0.75))"'

    : (isCompleted ? 'filter="drop-shadow(0 0 16px rgba(245, 158, 11, 0.60))"' : '');

  return `<ellipse cx="${x}" cy="${shadowY}" rx="24" ry="8" fill="rgba(0,0,0,0.50)" filter="drop-shadow(0 4px 12px rgba(0,0,0,0.70))"/><g class="path-button-face" ${glowShadow}><circle class="path-button-top" cx="${x}" cy="${y}" r="26" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/><circle cx="${x}" cy="${y}" r="23.8" fill="none" stroke="rgba(254, 240, 138, ${isCompleted ? '0.38' : (isActive ? '0.65' : '0.06')})" stroke-width="1"/></g>`;

}

// Тематические иконки по главам (циклятся внутри главы)

const TRAIL_CHAPTER_ICONS = [

  ['terminal', 'code', 'star', 'book'],

  ['globe', 'code', 'book', 'star'],

  ['layers', 'code', 'shield', 'book'],

  ['branch', 'zap', 'code', 'book'],

  ['database', 'terminal', 'book', 'star'],

  ['cloud', 'layers', 'book', 'star'],

  ['wrench', 'cloud', 'shield', 'book']

];

// Семантический маппинг иконок узлов Пути по темам юнитов (челлендж-трофей вынесен в боковую ветку)

function getSemanticTrailIcon(u, i, isChapterLast){

  if(!u) return 'star';

  const uid = String(u.id);

  const map = {

    '1.1': 'terminal', '1.2': 'code', '1.3': 'zap', '1.4': 'layers', '1.5': 'layers', '1.6': 'shield', '1.7': 'wrench', '1.8': 'zap', '1.9': 'wrench',

    '2.1': 'globe', '2.2': 'globe', '2.3': 'code', '2.4': 'shield',

    '3.1': 'terminal', '3.2': 'layers', '3.3': 'code', '3.4': 'code', '3.5': 'shield', '3.6': 'layers', '3.7': 'zap', '3.8': 'cloud',

    '4.1': 'zap', '4.2': 'branch', '4.3': 'layers', '4.4': 'database', '4.5': 'branch', '4.6': 'star',

    '5.1': 'database', '5.2': 'database', '5.3': 'database', '5.4': 'shield', '5.5': 'layers', '5.6': 'zap',

    '6.1': 'shield', '6.2': 'layers', '6.3': 'layers', '6.4': 'book', '6.5': 'layers', '6.6': 'cloud',

    '7.1': 'branch', '7.2': 'cloud', '7.3': 'cloud', '7.4': 'wrench', '7.5': 'terminal', '7.6': 'wrench'

  };

  return map[uid] || 'star';

}

function renderFloatingChapterRailHTML(chapterBreakpoints, activeChapterNum) {
  if (!chapterBreakpoints || !chapterBreakpoints.length) return '';
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  
  const buttonsHTML = chapterBreakpoints.map((cb, cIdx) => {
    const isChapDone = cb.units.length > 0 && cb.units.every(isUnitCompleted);
    const isChapActive = (cb.chapterNum === activeChapterNum);
    const doneCount = cb.units.filter(isUnitCompleted).length;
    const totalCount = cb.units.length;
    const pct = Math.round(doneCount / (totalCount || 1) * 100);
    const roman = romanNumerals[cIdx] || (cIdx + 1);
    const statusClass = isChapDone ? 'completed' : (isChapActive ? 'active' : 'locked');
    const statusText = isChapDone ? 'Освоено 100%' : (isChapActive ? `Текущая · ${doneCount}/${totalCount} (${pct}%)` : `Заблокировано · 0/${totalCount}`);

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
  }).join('');

  return `
    <nav class="path-floating-chapter-rail" id="path-chapter-rail" aria-label="Быстрая навигация по главам">
      <div class="pfc-rail-inner">
        ${buttonsHTML}
      </div>
    </nav>
  `;
}


function launchFinaleConfetti(){
  try {
    let canvas = document.getElementById('finaleConfettiCanvas');
    if(!canvas){
      canvas = document.createElement('canvas');
      canvas.id = 'finaleConfettiCanvas';
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '99999';
      document.body.appendChild(canvas);
    }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const colors = (typeof isLightThemeActive === 'function' && isLightThemeActive()) ? ['#d97706', '#f59e0b', '#7c3aed', '#6d28d9', '#be123c', '#0284c7'] : ['#facc15', '#fef08a', '#10b981', '#34d399', '#ffffff', '#e11d48'];
    let pts = [];
    for(let i = 0; i < 75; i++){
      pts.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 180,
        y: canvas.height * 0.45,
        vx: (Math.random() - 0.5) * 10,
        vy: -Math.random() * 8 - 4,
        s: Math.random() * 5 + 3,
        c: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * 360,
        vr: (Math.random() - 0.5) * 12,
        a: 1
      });
    }
    let start = performance.now();
    function step(now){
      const dt = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      pts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.r += p.vr;
        p.a -= 0.009;
        if(p.a > 0){
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.r * Math.PI / 180);
          ctx.globalAlpha = Math.max(0, p.a);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.4);
          ctx.restore();
        }
      });
      if(alive && dt < 3500){
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  } catch(e) {}
}

function openFinaleDiplomaModal(){
  if(typeof SoundFx !== 'undefined' && SoundFx.playFinaleFanfare) SoundFx.playFinaleFanfare();
  launchFinaleConfetti();
  const overlay = document.getElementById('path-finale-modal-overlay');
  const box = document.getElementById('path-finale-modal-box');
  const body = document.getElementById('path-finale-modal-body');
  if(!overlay || !box || !body) return;
  box.className = 'finale-modal-box';
  const xpCount = (state && state.xp) || 0;
  body.innerHTML = `
    <div style="display:inline-block;padding:3px 12px;background:rgba(245,158,11,0.15);border:1px solid rgba(217,119,6,0.45);border-radius:9999px;color:${isLightThemeActive() ? '#92400e' : '#fef08a'};font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">Академический диплом инженера</div>
    <div style="font-size:48px;filter:drop-shadow(0 0 18px rgba(245,158,11,0.55));margin-bottom:8px;">🏆</div>
    <h3 style="font-size:20px;font-weight:800;color:var(--ink);margin-bottom:6px;">Поздравляем с триумфом!</h3>
    <div style="font-size:11px;color:var(--ink-muted);font-family:monospace;margin-bottom:14px;letter-spacing:0.04em;">ID СЕРТИФИКАТА: PBA-2026-ENG-84920</div>
    <p style="font-size:13px;color:var(--ink-soft);line-height:1.5;margin-bottom:18px;">Вы успешно завершили все главы программы подготовки и аттестационные испытания. Статус квалифицированного специалиста Python Backend подтвержден в реестре выпускников (${xpCount} XP).</p>
    <div style="background:${isLightThemeActive() ? 'rgba(15,23,42,0.04)' : 'rgba(0,0,0,0.4)'};border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)'};border-radius:12px;padding:12px;margin-bottom:18px;display:flex;justify-content:space-around;">
      <div><div style="font-size:15px;font-weight:800;color:var(--emerald);">100%</div><div style="font-size:9px;color:var(--ink-muted);text-transform:uppercase;">Мастерство</div></div>
      <div><div style="font-size:15px;font-weight:800;color:var(--ink);">5 / 5</div><div style="font-size:9px;color:var(--ink-muted);text-transform:uppercase;">Аттестаций</div></div>
      <div><div style="font-size:15px;font-weight:800;color:${isLightThemeActive() ? '#b45309' : '#fef08a'};">${xpCount}</div><div style="font-size:9px;color:var(--ink-muted);text-transform:uppercase;">Баллов XP</div></div>
    </div>
    <button type="button" class="path-finale-btn-diploma" onclick="closeFinaleModal()" style="font-size:13px;padding:11px 18px;">
      <span>💾</span> Скачать диплом инженера (PDF)
    </button>
  `;
  overlay.classList.add('open');
}

function openFinalePortalModal(){
  if(typeof SoundFx !== 'undefined' && SoundFx.playFinalePortal) SoundFx.playFinalePortal();
  const overlay = document.getElementById('path-finale-modal-overlay');
  const box = document.getElementById('path-finale-modal-box');
  const body = document.getElementById('path-finale-modal-body');
  if(!overlay || !box || !body) return;
  box.className = 'finale-modal-box portal';
  body.innerHTML = `
    <div style="display:inline-block;padding:3px 12px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.35)' : 'rgba(52,211,153,0.4)'};border-radius:9999px;color:var(--emerald);font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">Квантовый переход · Высшая лига</div>
    <div style="font-size:46px;filter:drop-shadow(0 0 18px ${isLightThemeActive() ? 'rgba(124,58,237,0.45)' : 'rgba(16,185,129,0.8)'});margin-bottom:8px;">🌀</div>
    <h3 style="font-size:20px;font-weight:800;color:var(--ink);margin-bottom:6px;">Врата Highload & Senior открыты</h3>
    <p style="font-size:13px;color:var(--ink-muted);line-height:1.5;margin-bottom:16px;">Фундамент заложен. Выберите специализацию для перехода на продвинутый уровень распределенных и высоконагруженных систем:</p>
    <div style="display:flex;flex-direction:column;gap:8px;text-align:left;margin-bottom:18px;">
      <div style="background:${isLightThemeActive() ? 'rgba(124,58,237,0.06)' : 'rgba(255,255,255,0.04)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(52,211,153,0.3)'};border-radius:10px;padding:10px 14px;cursor:pointer;">
        <div style="font-size:13px;font-weight:700;color:${isLightThemeActive() ? '#5b21b6' : '#6ee7b7'};">1. Distributed SQL & ClickHouse</div>
        <div style="font-size:11px;color:var(--ink-muted);">Шардирование, репликация, колоночные хранилища</div>
      </div>
      <div style="background:${isLightThemeActive() ? 'rgba(124,58,237,0.06)' : 'rgba(255,255,255,0.04)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(52,211,153,0.3)'};border-radius:10px;padding:10px 14px;cursor:pointer;">
        <div style="font-size:13px;font-weight:700;color:${isLightThemeActive() ? '#5b21b6' : '#6ee7b7'};">2. Event-driven: Apache Kafka & RabbitMQ</div>
        <div style="font-size:11px;color:var(--ink-muted);">Потоковая обработка, гарантии доставки, Saga pattern</div>
      </div>
      <div style="background:${isLightThemeActive() ? 'rgba(124,58,237,0.06)' : 'rgba(255,255,255,0.04)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(52,211,153,0.3)'};border-radius:10px;padding:10px 14px;cursor:pointer;">
        <div style="font-size:13px;font-weight:700;color:${isLightThemeActive() ? '#5b21b6' : '#6ee7b7'};">3. Highload Microservices & Go/Rust</div>
        <div style="font-size:11px;color:var(--ink-muted);">gRPC, параллелизм, zero-copy оптимизации</div>
      </div>
    </div>
    <button type="button" class="path-finale-btn-portal" onclick="closeFinaleModal()" style="font-size:13px;padding:11px 18px;">
      Погрузиться в исследования ➔
    </button>
  `;
  overlay.classList.add('open');
}

function openFinaleLockedModal(completedChaps, totalChaps, masteryPct){
  const overlay = document.getElementById('path-finale-modal-overlay');
  const box = document.getElementById('path-finale-modal-box');
  const body = document.getElementById('path-finale-modal-body');
  if(!overlay || !box || !body) return;
  box.className = 'finale-modal-box locked';
  body.innerHTML = `
    <div style="display:inline-block;padding:3px 12px;background:rgba(148,163,184,0.1);border:1px solid rgba(148,163,184,0.25);border-radius:9999px;color:#94a3b8;font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">Заблокировано</div>
    <div style="font-size:44px;opacity:0.8;margin-bottom:8px;">🔒</div>
    <h3 style="font-size:20px;font-weight:800;color:var(--ink);margin-bottom:6px;">Путь инженера продолжается</h3>
    <p style="font-size:13px;color:var(--ink-soft);line-height:1.5;margin-bottom:16px;">Финальный пьедестал и переход в квантовые врата откроются при 100% прохождении программы.</p>
    <div style="background:${isLightThemeActive() ? 'rgba(15,23,42,0.04)' : 'rgba(0,0,0,0.4)'};border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)'};border-radius:12px;padding:12px;margin-bottom:18px;">
      <div style="font-size:12px;color:var(--ink-muted);margin-bottom:6px;">Текущий прогресс: <b>${completedChaps} из ${totalChaps} глав (${masteryPct}%)</b></div>
      <div style="height:6px;border-radius:3px;background:${isLightThemeActive() ? 'rgba(15,23,42,0.09)' : 'rgba(255,255,255,0.1)'};overflow:hidden;">
        <div style="width:${masteryPct}%;height:100%;background:linear-gradient(90deg,#d97706,${isLightThemeActive() ? '#7c3aed' : '#10b981'});border-radius:3px;"></div>
      </div>
    </div>
    <button type="button" class="path-finale-btn-diploma" onclick="closeFinaleModal()" style="font-size:13px;padding:10px 18px;">
      Продолжить обучение ➔
    </button>
  `;
  overlay.classList.add('open');
}

function closeFinaleModal(){
  const overlay = document.getElementById('path-finale-modal-overlay');
  if(overlay) overlay.classList.remove('open');
}

function handleFinaleClusterClick(isUnlocked){
  if(isUnlocked){
    openFinaleDiplomaModal();
  } else {
    const card = document.getElementById('pathFinaleCard');
    if(card){
      card.style.transform = 'scale(0.98)';
      setTimeout(() => { if(card) card.style.transform = ''; }, 150);
    }
  }
}

function renderPathGrandFinaleHTML(allUnits, chapterBreakpoints){
  ensureExtendedState();
  const totalUnits = (allUnits && allUnits.length) || 1;
  const completedCount = (allUnits || []).filter(isUnitCompleted).length;
  const isAllDone = completedCount >= totalUnits;
  
  const completedChaps = (chapterBreakpoints || []).filter(cb => cb.units && cb.units.length > 0 && cb.units.every(isUnitCompleted)).length;
  const totalChaps = (chapterBreakpoints && chapterBreakpoints.length) || 5;
  const masteryPct = Math.round((completedCount / totalUnits) * 100);
  const xpCount = Number(state.xp) || 0;
  const formattedXp = xpCount >= 1000 ? (xpCount.toLocaleString('ru-RU') + ' XP') : (xpCount + ' XP');
  
  const cardClass = isAllDone ? '' : 'is-locked';
  const badgeClass = isAllDone ? '' : 'locked';
  const badgeText = isAllDone ? '⚡ ПОЛЯРНАЯ ЗВЕЗДА · КУЛЬМИНАЦИЯ И КВАНТОВЫЙ ПЕРЕХОД' : '🔒 ФИНАЛ ПРОГРАММЫ · ДОСТУПНО ПОСЛЕ ВСЕХ ГЛАВ';
  const trophyIcon = isAllDone ? '🏆' : '🔒';
  const subText = isAllDone ? 'Certified Python Backend Engineer' : 'Откроется после завершения всех глав';
  
  return `
    <div class="path-finale-container" id="path-finale-section">
      <div class="path-finale-incoming-beam"></div>
      <div class="path-finale-card ${cardClass}" id="pathFinaleCard">
        <div class="path-finale-cluster" onclick="handleFinaleClusterClick(${isAllDone ? 1 : 0})">
          <div class="path-finale-outer-ring"></div>
          <div class="path-finale-laurel-ring"></div>
          <div class="path-finale-singularity">
            <span class="path-finale-trophy" id="pathFinaleTrophy">${trophyIcon}</span>
          </div>
        </div>
        <div class="path-finale-badge ${badgeClass}" id="pathFinaleBadge">${badgeText}</div>
        <h2 class="path-finale-title">Выпускник Академии</h2>
        <div class="path-finale-sub">${subText}</div>
        <div class="path-finale-stats">
          <div class="path-finale-stat-item"><span class="path-finale-stat-val">${completedChaps} / ${totalChaps}</span><span class="path-finale-stat-lbl">Глав</span></div>
          <div class="path-finale-stat-item"><span class="path-finale-stat-val gold">${masteryPct}%</span><span class="path-finale-stat-lbl">Мастерство</span></div>
          <div class="path-finale-stat-item"><span class="path-finale-stat-val">${formattedXp}</span><span class="path-finale-stat-lbl">Опыт XP</span></div>
        </div>
        <div class="path-finale-actions">
          ${isAllDone ? `
            <button type="button" class="path-finale-btn-diploma" onclick="openFinaleDiplomaModal()">
              <span>📜</span> Получить диплом и портфолио ➔
            </button>
            <button type="button" class="path-finale-btn-portal" onclick="openFinalePortalModal()">
              <span>🌀</span> Войти в портал Highload & Senior ➔
            </button>
          ` : `
            <button type="button" class="path-finale-btn-diploma locked" onclick="openFinaleLockedModal(${completedChaps}, ${totalChaps}, ${masteryPct})">
              <span>🔒</span> Завершите все главы для получения диплома
            </button>
          `}
        </div>
      </div>
    </div>
  `;
}

function viewPathSerpentine(options){
  options = options || {};
  ensureExtendedState();

  const curEchelon = (options.echelon !== undefined) ? options.echelon : ((state && state.selectedEchelon) || getDefaultActiveEchelonId());
  const curEchId = (curEchelon === 'all') ? 'all' : resolveEchelonId(curEchelon);
  const { units: allUnits, chapters: chapterBreakpoints } = getEchelonUnitsAndChapters(curEchId, ALL_UNITS_COMBINED);
  const curEchMeta = (curEchId === 'all') ? null : getEchelonMeta(curEchId);
  const curTierNum = (curEchId === 'all') ? 'all' : (curEchMeta ? curEchMeta.tier : 1);
  let echelonLabel = (curEchId === 'all') ? '🌐 Все 4 эшелона' : `${curEchMeta.icon} Эшелон ${curEchMeta.tier}`;

  if(!allUnits || allUnits.length === 0){
    const nextAvailId = getDefaultActiveEchelonId();
    const nextAvailMeta = getEchelonMeta(nextAvailId);
    const devTitle = curEchMeta ? `Эшелон ${curEchMeta.tier} · ${escapeHtmlStr(curEchMeta.title)}` : 'Раздел';
    return `
      <div class="path-screen-layout">
        <div class="container path-serpentine-wrap">
          <header class="trail-slim-hud" style="position:sticky; top:10px; z-index:35; width:100%; max-width:580px; margin: 0 auto 24px; background:${isLightThemeActive() ? 'rgba(255,255,255,0.94)' : 'rgba(13,20,34,0.94)'}; backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.12)'}; border-radius:999px; padding:6px 14px; display:flex; align-items:center; justify-content:space-between; box-shadow:${isLightThemeActive() ? '0 8px 24px rgba(15,23,42,0.08)' : '0 8px 24px rgba(0,0,0,0.5)'};">
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" style="cursor:pointer;">
                <span>${echelonLabel}</span>
                <span style="font-size:0.6rem;opacity:0.8;margin-left:2px;">▼</span>
              </span>
              <span style="font-size:11.5px; font-weight:700; color:#94a3b8;">В разработке</span>
            </div>
            <button type="button" class="path-mode-btn" data-set-path-mode="pro" style="display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; background:${isLightThemeActive() ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.06)'}; border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.14)'}; color:var(--ink-soft); font-size:10.5px; font-weight:800; cursor:pointer; transition:all 0.18s ease;">
              <span>💼 Про</span>
            </button>
          </header>
          <div style="max-width:540px;margin:28px auto;padding:28px 24px;border-radius:24px;background:${isLightThemeActive() ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.72)'};backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.12)'};box-shadow:${isLightThemeActive() ? '0 14px 36px rgba(15,23,42,0.08)' : '0 16px 40px rgba(0,0,0,0.45)'};text-align:center;">
            <div style="font-size:2.4rem;margin-bottom:10px;">${curEchMeta ? curEchMeta.icon : '🛠️'}</div>
            <div class="topic-badge" style="margin-bottom:10px;">В разработке</div>
            <h2 style="margin:0 0 10px;font-size:1.3rem;">${devTitle}</h2>
            <p class="meta" style="margin:0 auto 18px;max-width:440px;line-height:1.55;">Раздел готовится: здесь появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" data-select-echelon="${nextAvailMeta.id}">${nextAvailMeta.icon} Перейти к Эшелону ${nextAvailMeta.tier} · ${escapeHtmlStr(nextAvailMeta.shortTitle)} ➔</button>
              <button type="button" class="btn btn-ghost" data-open-echelon-modal="1">Все эшелоны</button>
            </div>
          </div>
          <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop" style="display:none;" aria-hidden="true"></div>
          <div id="path-echelon-modal" class="path-echelon-modal" style="display:none;" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
            <div class="path-echelon-modal-handle"></div>
            <div class="path-echelon-modal-head">
              <div>
                <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
                <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
              </div>
              <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
            </div>
            <div class="path-echelon-cards-list">
              ${renderEchelonCardsModalHTML(curEchId)}
            </div>
          </div>
        </div>
      </div>`;
  }

  // Find active unit index
  let activeUnitIndex = -1;
  allUnits.forEach((u, idx) => {
    const isCompleted = isUnitCompleted(u);
    if(!isCompleted && activeUnitIndex === -1){
      activeUnitIndex = idx;
    }
  });
  if(activeUnitIndex === -1) activeUnitIndex = Math.max(0, allUnits.length - 1);

  const curActiveUnit = allUnits[activeUnitIndex] || allUnits[0] || ALL_UNITS_COMBINED[0];
  const curChapter = chapterBreakpoints.find(cb => cb.units.some(u => u.id === curActiveUnit.id)) || chapterBreakpoints[0] || { num: 1, chapterNum: 1, shortTitle: 'Python Core', units: allUnits };
  const activeChapterNum = curChapter.chapterNum || curChapter.num || 1;
  const activeChapterShortTitle = curChapter.shortTitle || (curChapter.title || '').replace(/^Глава\s+\d+:\s*/i, '') || 'Python Core';
  const curChapterCompletedCount = curChapter.units ? curChapter.units.filter(isUnitCompleted).length : 0;
  const curChapterTotalCount = curChapter.units ? curChapter.units.length : 1;

  // UNIFIED METRO 45-DEGREE TRAIL (3-LANE SYMMETRIC GRID, ROUNDED 45° CORNERS)
  // Strict 4-beat pattern per chapter: center -> right -> center -> left (zero double-jumps, uniform geometry)
  // Chapter exams and milestone capsules sit strictly on the centerline (380)
  const X_CENTER = 380;
  const X_OFFSET = 94;
  const LANE_PATTERN = [0, 1, 0, -1];
  const Y_UNIT_STEP = 164;
  const Y_EXAM_STEP = 148;
  const Y_GATE_STEP = 132;

  function buildMetroSegment(p1, p2){
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    if(Math.abs(dx) < 1 || dy <= 0){
      return ` L ${p2.x} ${p2.y}`;
    }
    const absDx = Math.abs(dx);
    const diagY = Math.min(absDx, Math.max(24, dy - 44));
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

    const pA_y = (yTurn1 - c).toFixed(1);
    const pB_x = (p1.x + ux * c).toFixed(1);
    const pB_y = (yTurn1 + uy * c).toFixed(1);
    const pC_x = (p2.x - ux * c).toFixed(1);
    const pC_y = (yTurn2 - uy * c).toFixed(1);
    const pD_y = (yTurn2 + c).toFixed(1);

    return ` L ${p1.x} ${pA_y} Q ${p1.x} ${yTurn1.toFixed(1)} ${pB_x} ${pB_y} L ${pC_x} ${pC_y} Q ${p2.x} ${yTurn2.toFixed(1)} ${p2.x} ${pD_y} L ${p2.x} ${p2.y}`;
  }

  let curY = 70;
  const unitCoords = [];
  const examCoords = [];
  const gateCoords = [];
  const allWaypoints = [];

  chapterBreakpoints.forEach((cb, ci) => {
    cb.units.forEach((u, uIdx) => {
      if(allWaypoints.length > 0){
        curY += (uIdx === 0 ? 124 : Y_UNIT_STEP);
      }
      const gIdx = allUnits.indexOf(u);
      const lane = (cb.units.length === 1) ? 0 : LANE_PATTERN[uIdx % LANE_PATTERN.length];
      const x = X_CENTER + lane * X_OFFSET;
      const pt = { x, y: curY, type: 'unit', unit: u, globalIdx: gIdx };
      unitCoords.push(pt);
      allWaypoints.push(pt);
    });

    const endUnit = cb.units[cb.units.length - 1];
    if(endUnit){
      curY += Y_EXAM_STEP;
      const examPt = { x: X_CENTER, y: curY, type: 'exam', chapter: cb, endUnit };
      examCoords.push(examPt);
      allWaypoints.push(examPt);
    }

    if(ci < chapterBreakpoints.length - 1){
      curY += Y_GATE_STEP;
      const nextCb = chapterBreakpoints[ci + 1];
      const gatePt = { x: X_CENTER, y: curY, type: 'gate', chapter: nextCb };
      gateCoords.push(gatePt);
      allWaypoints.push(gatePt);
    }
  });

  const totalH = allWaypoints.length ? (allWaypoints[allWaypoints.length - 1].y + 160) : 800;

  // Build continuous 45° Metro path through ALL waypoints seamlessly
  let dPath = allWaypoints.length ? `M ${allWaypoints[0].x} ${allWaypoints[0].y}` : '';
  for(let i = 0; i < allWaypoints.length - 1; i++){
    dPath += buildMetroSegment(allWaypoints[i], allWaypoints[i+1]);
  }

  // Active waypoint index
  const activePt = unitCoords[activeUnitIndex] || unitCoords[0];
  const activeWaypointIdx = allWaypoints.indexOf(activePt);

  // Build progress sub-path up to active unit
  let dProgress = '';
  if(activeWaypointIdx > 0 && allWaypoints.length > 0){
    dProgress = `M ${allWaypoints[0].x} ${allWaypoints[0].y}`;
    for(let i = 0; i < Math.min(activeWaypointIdx, allWaypoints.length - 1); i++){
      dProgress += buildMetroSegment(allWaypoints[i], allWaypoints[i+1]);
    }
  }

  // Dotted future track
  let dFuture = '';
  if(activeWaypointIdx < allWaypoints.length - 1 && allWaypoints.length > 0){
    dFuture = `M ${allWaypoints[activeWaypointIdx].x} ${allWaypoints[activeWaypointIdx].y}`;
    for(let i = activeWaypointIdx; i < allWaypoints.length - 1; i++){
      dFuture += buildMetroSegment(allWaypoints[i], allWaypoints[i+1]);
    }
  }

  // Milestone Gates SVG (Расширенная капсула главы без КАПСА, троеточий и боковых точек)
  let markersSVG = '';
  gateCoords.forEach((pt) => {
    const cb = pt.chapter;
    const curCompletedCount = cb.units.filter(isUnitCompleted).length;
    const isCurChapterDone = cb.units.length > 0 && curCompletedCount === cb.units.length;
    const isCurChapterActive = (cb.chapterNum === activeChapterNum);
    const cleanCurTitle = (cb.shortTitle || cb.title || '').replace(/^[^\wА-Яа-яЁё]+/, '').replace(/Матрица Мастерства\s*/i, '').trim();

    const _isLightPath = typeof isLightThemeActive === 'function' && isLightThemeActive();
    const rectFill = _isLightPath ? 'rgba(255, 255, 255, 0.96)' : 'rgba(13, 20, 34, 0.96)';
    const rectShadow = _isLightPath ? 'drop-shadow(0 6px 18px rgba(15,23,42,0.10))' : 'drop-shadow(0 8px 24px rgba(0,0,0,0.55))';
    let rectStroke = _isLightPath ? 'rgba(15, 23, 42, 0.16)' : 'rgba(148, 163, 184, 0.30)';
    let titleFill = _isLightPath ? '#334155' : '#cbd5e1';
    let statusFill = _isLightPath ? '#475569' : '#94a3b8';
    let statusText = `${curCompletedCount}/${cb.unitsCount}`;

    if (isCurChapterDone) {
      rectStroke = _isLightPath ? 'rgba(124, 58, 237, 0.48)' : 'rgba(52, 211, 153, 0.55)';
      titleFill = _isLightPath ? '#4c1d95' : '#d1fae5';
      statusFill = _isLightPath ? '#6d28d9' : '#34d399';
      statusText = `${curCompletedCount}/${cb.unitsCount} ✓`;
    } else if (isCurChapterActive) {
      rectStroke = _isLightPath ? 'rgba(217, 119, 6, 0.60)' : 'rgba(245, 158, 11, 0.60)';
      titleFill = _isLightPath ? '#78350f' : '#fef3c7';
      statusFill = _isLightPath ? '#b45309' : '#fbbf24';
      statusText = `${curCompletedCount}/${cb.unitsCount}`;
    }

    const chapterHeading = `Глава ${cb.chapterNum} · ${cleanCurTitle}`;
    const pillWidth = Math.max(340, Math.min(440, Math.round(chapterHeading.length * 7.8 + 96)));
    const halfPill = Math.round(pillWidth / 2);
    const innerWidth = pillWidth - 36;
    const innerX = -Math.round(innerWidth / 2);

    markersSVG += `
      <g class="chapter-milestone-pill ${isCurChapterDone ? 'milestone--done' : (isCurChapterActive ? 'milestone--active' : 'milestone--future')}" id="chapter-${cb.chapterNum}-pill" data-chapter-num="${cb.chapterNum}" data-chapter-title="${escapeHtmlStr(cleanCurTitle)}" data-done-count="${curCompletedCount}" data-total-count="${cb.unitsCount}" data-chapter-status="${isCurChapterDone ? 'done' : (isCurChapterActive ? 'active' : 'future')}" transform="translate(${pt.x}, ${pt.y})">
        <rect class="milestone-hit" x="${-halfPill - 8}" y="-22" width="${pillWidth + 16}" height="44" rx="22" fill="transparent" pointer-events="all"/>
        <rect class="milestone-rect" x="${-halfPill}" y="-20" width="${pillWidth}" height="40" rx="20" fill="${rectFill}" stroke="${rectStroke}" stroke-width="1.3" filter="${rectShadow}"/>
        <foreignObject x="${innerX}" y="-14" width="${innerWidth}" height="28" style="pointer-events:none;overflow:visible;">
          <div xmlns="http://www.w3.org/1999/xhtml" style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;height:100%;overflow:hidden;">
            <span style="min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:'Onest',sans-serif;font-size:12px;font-weight:700;color:${titleFill};letter-spacing:-0.01em;text-align:left;" title="${escapeHtmlStr(chapterHeading)}">${escapeHtmlStr(chapterHeading)}</span>
            <span style="flex:0 0 auto;white-space:nowrap;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;color:${statusFill};text-align:right;">${statusText}</span>
          </div>
        </foreignObject>
      </g>`;
  });

  // Nodes SVG (Яркий неон сохранён, убран дубль галочки и выровнены пилюли)
  let nodesSVG = '';
  unitCoords.forEach((pt) => {
    const u = pt.unit;
    const i = pt.globalIdx;
    const { x, y } = pt;
    const unitSum = (typeof getUnitCompletionSummary === 'function') ? getUnitCompletionSummary(u) : { fullyCompleted: isUnitCompleted(u), unitPct: 0, isUnitTestPassed: false };
    let status = 'unlocked';
    if(unitSum.fullyCompleted){
      status = 'completed';
    } else if(i === activeUnitIndex){
      status = 'active';
    }
    const isCompleted = (status === 'completed');
    const isActive = (status === 'active');
    const isPartial = (!isCompleted && !isActive && unitSum.unitPct > 0);

    const trk = (typeof getTrackForUnit === 'function') ? getTrackForUnit(u.id) : { key: 'python' };
    let iconChar = '</>';
    if(trk.key === 'hr') iconChar = '💼';
    else if(trk.key === 'web') iconChar = '🌐';
    else if(trk.key === 'backend' || trk.key === 'architecture') iconChar = '⚡';
    else if(trk.key === 'databases') iconChar = '🗄️';
    else if(trk.key === 'infra') iconChar = '⚙️';
    else if(trk.key === 'algorithms') iconChar = '</>';

    const _isLightNode = typeof isLightThemeActive === 'function' && isLightThemeActive();
    const underTitle = (typeof cleanUnitTitle === 'function') ? cleanUnitTitle(u.id, u.title) : (u.title || '');
    const pillStroke = _isLightNode
      ? (isCompleted ? 'rgba(124, 58, 237, 0.42)' : (isActive ? '#d97706' : (isPartial ? 'rgba(217, 119, 6, 0.45)' : 'rgba(15, 23, 42, 0.14)')))
      : (isCompleted ? 'rgba(16, 185, 129, 0.45)' : (isActive ? '#f59e0b' : (isPartial ? 'rgba(245, 158, 11, 0.42)' : 'rgba(51, 65, 85, 0.55)')));
    const pillTextFill = _isLightNode
      ? (isCompleted ? '#0f172a' : (isActive ? '#78350f' : (isPartial ? '#78350f' : '#334155')))
      : (isCompleted ? '#e2e8f0' : (isActive ? '#fef3c7' : (isPartial ? '#fde68a' : '#94a3b8')));
    const pillWeight = isActive ? '800' : '600';

    let innerContent = '';
    if(isCompleted){
      innerContent = _isLightNode
        ? `
        <circle class="node-circle" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(109,40,217,0.62))"/>
        <text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#6d28d9">✓</text>`
        : `
        <circle class="node-circle" r="22" fill="#061c14" stroke="#10b981" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(16,185,129,0.55))"/>
        <text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#34d399">✓</text>`;
    } else if(isActive){
      innerContent = _isLightNode
        ? `
        <circle r="36" fill="none" stroke="#d97706" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/>
        <circle class="node-circle node-active-laser" r="26" fill="#fffbeb" stroke="#d97706" stroke-width="2.8" filter="drop-shadow(0 0 18px rgba(217,119,6,0.72))"/>
        <text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">⚡</text>`
        : `
        <circle r="36" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/>
        <circle class="node-circle node-active-laser" r="26" fill="#201404" stroke="#fbbf24" stroke-width="2.8" filter="drop-shadow(0 0 20px rgba(245,158,11,0.9))"/>
        <text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">⚡</text>`;
    } else if(isPartial){
      innerContent = _isLightNode
        ? `
        <circle class="node-circle" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2" filter="drop-shadow(0 0 10px rgba(217,119,6,0.48))"/>
        <text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#92400e">${unitSum.unitPct}%</text>`
        : `
        <circle class="node-circle" r="21" fill="#17140b" stroke="#f59e0b" stroke-width="2" filter="drop-shadow(0 0 8px rgba(245,158,11,0.35))"/>
        <text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#fde68a">${unitSum.unitPct}%</text>`;
    } else {
      innerContent = _isLightNode
        ? `
        <circle class="node-circle" r="20" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/>
        <text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#475569">${iconChar}</text>`
        : `
        <circle class="node-circle" r="20" fill="#0c1220" stroke="#334155" stroke-width="1.8"/>
        <text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#64748b">${iconChar}</text>`;
    }

    const pillFill = _isLightNode
      ? (isActive ? 'rgba(255, 251, 235, 0.98)' : (isCompleted ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.90)'))
      : (isActive ? 'rgba(30, 19, 4, 0.96)' : (isCompleted ? 'rgba(15, 23, 42, 0.92)' : 'rgba(15, 23, 42, 0.85)'));
    const pillW = Math.max(isActive ? 156 : 134, Math.min(228, Math.round(underTitle.length * (isActive ? 7.6 : 7.0) + 34)));
    const pillH = isActive ? 26 : 23;
    const pillRx = isActive ? 13 : 11.5;
    const pillY = isActive ? 34 : 29;
    const textY = isActive ? 51 : 44;
    const textSz = isActive ? 11.5 : 10.5;

    nodesSVG += `
      <g class="hex-3d-node path-node hex-node--${status} ${isActive ? 'hex-node--active active' : ''}" ${isActive ? 'id="active-target-lesson"' : ''} data-unit-id="${u.id}" data-node-idx="${i}" data-title="${escapeHtmlStr(underTitle)}" data-status="${status}" data-desc="${escapeHtmlStr(u.desc || 'Уроки темы и практические задачи.')}" transform="translate(${x}, ${y})" role="button" tabindex="0">
        <circle class="hit-target" r="38"/>
        <g class="bead-group" pointer-events="none">
          ${innerContent}
        </g>
        <rect class="path-node-pill" x="${-Math.round(pillW/2)}" y="${pillY}" width="${pillW}" height="${pillH}" rx="${pillRx}" fill="${pillFill}" stroke="${pillStroke}" stroke-width="${isActive ? 1.4 : 1}" ${isActive ? 'filter="drop-shadow(0 0 12px rgba(245,158,11,0.45))"' : ''} pointer-events="none"/>
        <text class="path-node-text" y="${textY}" text-anchor="middle" font-family="'Onest', sans-serif" font-size="${textSz}" font-weight="${pillWeight}" fill="${pillTextFill}" pointer-events="none">${escapeHtmlStr(underTitle)}</text>
      </g>`;
  });

  // Chapter Exam Nodes strictly on path at center
  let branchesSVG = '';
  examCoords.forEach((pt) => {
    const cb = pt.chapter;
    const u = pt.endUnit;
    const track = (typeof getTrackForUnit === 'function') ? getTrackForUnit(u.id) : { routePrefix: 'python' };
    const chDone = (state.passedUnitTests || []).includes(u.id);
    const chStatus = chDone ? 'done' : 'open';

    branchesSVG += `
      <g class="hex-challenge-node hex-challenge-node--${chStatus}" data-challenge-route="#${track.routePrefix}/unittest/${u.id}" data-challenge-status="${chStatus}" data-challenge-title="Аттестация: ${escapeHtmlStr(cb.shortTitle || cb.title)}" transform="translate(${pt.x}, ${pt.y})" role="button" tabindex="0">
        <circle class="hit-target" r="38"/>
        <g class="bead-group" pointer-events="none">
          <circle r="23" fill="${chDone ? (isLightThemeActive() ? '#7c3aed' : '#059669') : (isLightThemeActive() ? '#d97706' : '#b45309')}" stroke="${chDone ? (isLightThemeActive() ? '#5b21b6' : '#34d399') : (isLightThemeActive() ? '#b45309' : '#fde047')}" stroke-width="2.2" filter="drop-shadow(0 0 ${isLightThemeActive() ? (chDone ? '14px rgba(109,40,217,0.62)' : '16px rgba(217,119,6,0.68)') : '16px rgba(245,158,11,0.75)'})"/>
          <text y="5" text-anchor="middle" font-size="14">🏆</text>
        </g>
        <rect x="-85" y="34" width="170" height="24" rx="12" fill="${isLightThemeActive() ? (chDone ? 'rgba(255,255,255,0.96)' : 'rgba(255,251,235,0.96)') : 'rgba(30, 41, 59, 0.95)'}" stroke="${chDone ? (isLightThemeActive() ? '#7c3aed' : '#34d399') : (isLightThemeActive() ? '#d97706' : '#fde047')}" stroke-width="1.2" pointer-events="none"/>
        <text y="50" text-anchor="middle" font-family="'Onest', sans-serif" font-size="10.5" font-weight="800" fill="${chDone ? (isLightThemeActive() ? '#5b21b6' : '#34d399') : (isLightThemeActive() ? '#92400e' : '#fde047')}" pointer-events="none">${chDone ? '✓ Аттестация сдана' : 'Зачёт Главы (8 вопр.)'}</text>
      </g>`;
  });

// Active chapter & unit metadata computed in head of viewPathSerpentine

  return `
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">

        <!-- Sleek Sticky Slim Capsule HUD (44px) с интерактивным эшелоном и свитчером -->
        <header class="trail-slim-hud" style="position:sticky; top:10px; z-index:35; width:100%; max-width:580px; margin: 0 auto 16px; background:${isLightThemeActive() ? 'rgba(255,255,255,0.94)' : 'rgba(13,20,34,0.94)'}; backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.12)'}; border-radius:999px; padding:6px 14px; display:flex; align-items:center; justify-content:space-between; box-shadow:${isLightThemeActive() ? '0 8px 24px rgba(15,23,42,0.08)' : '0 8px 24px rgba(0,0,0,0.5)'};">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" style="cursor:pointer;">
              <span>${echelonLabel}</span>
              <span style="font-size:0.6rem;opacity:0.8;margin-left:2px;">▼</span>
            </span>
            <span style="font-size:11.5px; font-weight:700; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:200px;">Глава ${activeChapterNum}: ${curChapterCompletedCount}/${curChapterTotalCount} ✓</span>
          </div>
          <button type="button" class="path-mode-btn" data-set-path-mode="pro" style="display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; background:${isLightThemeActive() ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.06)'}; border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.14)'}; color:var(--ink-soft); font-size:10.5px; font-weight:800; cursor:pointer; transition:all 0.18s ease;" title="Переключиться в Профессиональный режим">
            <span>💼 Про</span>
          </button>
        </header>

        <!-- SVG ENDLESS HARMONIC SERPENTINE (760px Wide River of Knowledge) -->
        <svg class="path-serpentine-svg trail-svg-canvas hr-path-svg-wrap" viewBox="0 0 760 ${totalH}" xmlns="http://www.w3.org/2000/svg" style="width:100%; max-width:760px; display:block; margin: 0 auto; overflow:visible;">
          <defs>
            <linearGradient id="zenPathProgressGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${isLightThemeActive() ? '#8b5cf6' : '#34d399'}"/>
              <stop offset="100%" stop-color="${isLightThemeActive() ? '#6d28d9' : '#10b981'}"/>
            </linearGradient>
            <linearGradient id="portalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(16,185,129,0.3)'}"/>
              <stop offset="50%" stop-color="${isLightThemeActive() ? 'rgba(124,58,237,0.05)' : 'rgba(16,185,129,0.05)'}"/>
              <stop offset="100%" stop-color="${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(16,185,129,0.3)'}"/>
            </linearGradient>
          </defs>

          <!-- Guide Tracks (Connecting ALL waypoints via 45° Metro Geometry) -->
          <path d="${dPath}" fill="none" stroke="${isLightThemeActive() ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.08)'}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round"/>
          ${dProgress ? `<path d="${dProgress}" fill="none" stroke="url(#zenPathProgressGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 ${isLightThemeActive() ? '8px rgba(124,58,237,0.38)' : '12px rgba(16,185,129,0.75)'});"/>` : ''}
          ${dProgress ? `<path d="${dProgress}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="path-energy-ripple-beam" opacity="0.9"/>` : ''}
          ${dFuture ? `<path d="${dFuture}" fill="none" stroke="${isLightThemeActive() ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.08)'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>` : ''}

          <!-- Milestones, Nodes, Exams -->
          ${markersSVG}
          ${nodesSVG}
          ${branchesSVG}
        </svg>

        <!-- Finale Bridge to Next Echelon -->
        ${(() => {
          const ordIds = getOrderedEchelonIds();
          const cIdx = (curEchId === 'all') ? ordIds.length - 1 : ordIds.indexOf(curEchId);
          const nId = (cIdx >= 0 && cIdx + 1 < ordIds.length) ? ordIds[cIdx + 1] : null;
          const nMeta = nId ? getEchelonMeta(nId) : null;
          const curTitle = curEchMeta ? curEchMeta.title : 'Курс';
          if(nMeta){
            return `
            <div class="next-echelons-bridge" id="finale-section" style="width:100%; max-width:480px; margin: 30px auto 20px; background:${isLightThemeActive() ? 'radial-gradient(circle at 50% 0%, rgba(124,58,237,0.08) 0%, rgba(255,255,255,0.96) 72%)' : 'radial-gradient(circle at 50% 0%, rgba(16,185,129,0.12) 0%, rgba(15,23,42,0.88) 70%)'}; border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(52,211,153,0.32)'}; border-radius:22px; padding:22px 18px; text-align:center; box-shadow:${isLightThemeActive() ? '0 12px 32px rgba(15,23,42,0.08)' : '0 12px 36px rgba(0,0,0,0.55)'};">
              <div style="font-size:26px; margin-bottom:8px;">${nMeta.icon}</div>
              <h3 style="font-size:16px; font-weight:800; color:var(--ink); margin-bottom:4px;">Следующий этап: ${escapeHtmlStr(nMeta.title)}</h3>
              <p style="font-size:12px; color:var(--ink-muted); margin-bottom:14px; line-height:1.45;">После завершения «${escapeHtmlStr(curTitle)}» переходите к Эшелону ${nMeta.tier}.</p>
              <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary" data-select-echelon="${nMeta.id}" style="width:100%;">
                Перейти к Эшелону ${nMeta.tier} · ${escapeHtmlStr(nMeta.shortTitle)}
              </button>
            </div>`;
          }
          return `
            <div class="next-echelons-bridge" id="finale-section" style="width:100%; max-width:480px; margin: 30px auto 20px; background:${isLightThemeActive() ? 'radial-gradient(circle at 50% 0%, rgba(124,58,237,0.08) 0%, rgba(255,255,255,0.96) 72%)' : 'radial-gradient(circle at 50% 0%, rgba(16,185,129,0.12) 0%, rgba(15,23,42,0.88) 70%)'}; border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(52,211,153,0.32)'}; border-radius:22px; padding:22px 18px; text-align:center; box-shadow:${isLightThemeActive() ? '0 12px 32px rgba(15,23,42,0.08)' : '0 12px 36px rgba(0,0,0,0.55)'};">
              <div style="font-size:26px; margin-bottom:8px;">🏆</div>
              <h3 style="font-size:16px; font-weight:800; color:var(--ink); margin-bottom:4px;">Финальный рубеж подготовки</h3>
              <p style="font-size:12px; color:var(--ink-muted); margin-bottom:14px; line-height:1.45;">Проверьте готовность в симуляторе технического собеседования.</p>
              <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary" onclick="location.hash='#/mock';" style="width:100%;">
                Открыть симулятор собеседования
              </button>
            </div>`;
        })()}

        <!-- Floating Smart Horizon Beacon FAB (Янтарный пульсар фокуса) -->
        <button type="button" class="floating-beacon-fab is-pulsing" id="horizonBeacon" style="display:none; position:fixed; bottom:24px; right:28px; z-index:45; background:${isLightThemeActive() ? 'linear-gradient(135deg, #fffbeb, #ffffff)' : 'linear-gradient(135deg, rgba(30,41,59,0.96), rgba(15,23,42,0.98))'}; border:1.5px solid ${isLightThemeActive() ? '#d97706' : '#f59e0b'}; box-shadow:${isLightThemeActive() ? '0 8px 24px rgba(15,23,42,0.12), 0 0 16px rgba(217,119,6,0.22)' : '0 8px 24px rgba(0,0,0,0.6), 0 0 20px rgba(245,158,11,0.45)'}; border-radius:999px; padding:8px 15px; align-items:center; gap:6px; color:${isLightThemeActive() ? '#78350f' : '#fef3c7'}; font-size:11.5px; font-weight:800; cursor:pointer;" title="К текущему уроку">
          <span class="beacon-arrow" id="beaconArrow" style="color:${isLightThemeActive() ? '#b45309' : '#f59e0b'};font-weight:900;">↑</span>
          <span>К уроку</span>
        </button>

        <!-- Academic Syllabus Popover & Backdrop -->
        <div class="silk-backdrop" id="silkBackdrop"></div>
        <div class="silk-sheet" id="silkSheet">
          <div class="popover-arrow"></div>
          <div class="sheet-handle"></div>
          <button type="button" class="sheet-close-btn" id="silkCloseBtn" aria-label="Закрыть">✕</button>
          <div class="sheet-head-row">
            <div class="sheet-head-main">
              <div class="sheet-tag" id="sheetTag">Тема в работе</div>
              <h3 class="sheet-title" id="sheetTitle">Название темы</h3>
            </div>
            <div class="sheet-pct-badge" id="sheetPct" style="display:none;" aria-label="Прогресс темы"></div>
          </div>
          <div id="sheetTechChips" class="sheet-syllabus-list"></div>
          <p class="sheet-desc" id="sheetDesc"></p>
          <button type="button" class="sheet-action-btn sheet-action-btn--primary" id="silkBtn">
            Начать урок
          </button>
        </div>

        <!-- Echelon / Program Selector Bottom Sheet & Modal -->
        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop" style="display:none;" aria-hidden="true"></div>
        <div id="path-echelon-modal" class="path-echelon-modal" style="display:none;" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
          <div class="path-echelon-modal-handle"></div>
          <div class="path-echelon-modal-head">
            <div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
              <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
            </div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
          </div>
          <div class="path-echelon-cards-list">
            ${renderEchelonCardsModalHTML(curEchelon)}
          </div>
        </div>

      </div>

      ${renderFloatingChapterRailHTML(chapterBreakpoints, activeChapterNum)}
    </div>`;
}

function viewProPath(options){

  options = options || {};

  ensureExtendedState();

  const curEchelon = (options.echelon !== undefined) ? options.echelon : ((state && state.selectedEchelon) || getDefaultActiveEchelonId());

  const curEchId = (curEchelon === 'all') ? 'all' : resolveEchelonId(curEchelon);

  const { units: allUnits, chapters } = getEchelonUnitsAndChapters(curEchId, ALL_UNITS_COMBINED);

  chapters.forEach((ch, idx) => { ch.displayNum = idx + 1; });

  if(!allUnits || allUnits.length === 0){
    const devMeta = getEchelonMeta(curEchId === 'all' ? getDefaultActiveEchelonId() : curEchId);
    const nextAvailId = getDefaultActiveEchelonId();
    const nextAvailMeta = getEchelonMeta(nextAvailId);
    return `
      <div class="path-screen-layout pro-path-screen-layout">
        <div class="container path-pro-wrap">
          <div class="pro-hero-card">
            <div class="pro-hero-top">
              <div class="pro-hero-breadcrumb-line" style="font-family:var(--font-m,monospace);font-size:0.72rem;font-weight:600;color:#64748b;letter-spacing:0.06em;text-transform:uppercase;display:flex;align-items:center;gap:8px;">
                <span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
                  <span>${devMeta.icon} Эшелон ${devMeta.tier} · ${escapeHtmlStr(devMeta.shortTitle)}</span>
                  <span style="font-size:0.6rem;opacity:0.8;">▼</span>
                </span>
                <span style="opacity:0.35;">•</span>
                <span>В разработке</span>
              </div>
              <button type="button" class="path-mode-btn" data-set-path-mode="game" style="display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px; background:${isLightThemeActive() ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.06)'}; border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.14)'}; color:var(--ink-soft); font-size:10.5px; font-weight:800; cursor:pointer; transition:all 0.18s ease;">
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
          <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop" style="display:none;" aria-hidden="true"></div>
          <div id="path-echelon-modal" class="path-echelon-modal" style="display:none;" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
            <div class="path-echelon-modal-handle"></div>
            <div class="path-echelon-modal-head">
              <div>
                <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
                <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
              </div>
              <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
            </div>
            <div class="path-echelon-cards-list">
              ${renderEchelonCardsModalHTML(curEchId)}
            </div>
          </div>
        </div>
      </div>`;
  }

  // Find active unit

  let activeUnitIndex = -1;

  allUnits.forEach((u, idx) => {

    const isCompleted = isUnitCompleted(u);

    if(!isCompleted && activeUnitIndex === -1){

      activeUnitIndex = idx;

    }

  });

  if(activeUnitIndex === -1) activeUnitIndex = Math.max(0, allUnits.length - 1);

  const curActiveUnit = allUnits[activeUnitIndex] || allUnits[0] || ALL_UNITS_COMBINED[0];

  const totalCompletedUnits = ALL_UNITS_COMBINED.filter(isUnitCompleted).length;

  const streakText = (typeof pluralizeRu === 'function') ? pluralizeRu(state.streak || 0, 'день', 'дня', 'дней') : 'дн.';

  const activeChap = chapters.find(c => c.units.some(u => u.id === curActiveUnit.id)) || chapters[0] || { num: 1, chapterNum: 1, title: 'Python Core', units: allUnits };

  const activeChapCompleted = activeChap.units.filter(isUnitCompleted).length;

  const activeChapTotal = activeChap.units.length;

  const activeChapPct = Math.round(activeChapCompleted / activeChapTotal * 100);

  const cleanActiveChapTitle = (activeChap.title || '').replace(/^Глава\s+\d+:\s*/i, '');

  const activeChapSummary = activeChapCompleted === 0

    ? `Глава ${activeChap.chapterNum || activeChap.num}: ${escapeHtmlStr(cleanActiveChapTitle)} · ${activeChapTotal} ${pluralizeRu(activeChapTotal, 'урок', 'урока', 'уроков')}`

    : `Глава ${activeChap.chapterNum || activeChap.num}: ${escapeHtmlStr(cleanActiveChapTitle)} · ${activeChapCompleted}/${activeChapTotal} уроков · ${activeChapPct}%`;

  const curTierNum = (curEchId === 'all') ? (curActiveUnit.tier || getEchelonDisplayNum('start')) : getEchelonDisplayNum(curEchId);

  const curEchelonMeta = getEchelonMeta(curEchId === 'all' ? getDefaultActiveEchelonId() : curEchId);

  const echelonFull = (curEchId === 'all') ? '🌐 Все 4 эшелона' : `${curEchelonMeta.icon} Эшелон ${curTierNum}`;

  const isCurChallenge = false;

  const curActiveTrackKey = (typeof getTrackForUnit === 'function') ? getTrackForUnit(curActiveUnit.id).key : 'python';

  const heroTypeLabel = curActiveTrackKey === 'hr' ? '🗣️ Подготовка и карточки' : '💻 Практика IDE';

  const echelonProg = (typeof getEchelonProgress === 'function') ? getEchelonProgress(curEchId === 'all' ? getDefaultActiveEchelonId() : curEchId) : { pct: 0, mastered: 0, unitsCount: allUnits.length };
  const isEchelonFullyMastered = echelonProg.pct >= 100 || (allUnits.length > 0 && allUnits.every(isUnitCompleted));

  if(isEchelonFullyMastered && curEchId !== 'all'){
    setTimeout(function(){
      ensureExtendedState();
      state.celebratedEchelons = state.celebratedEchelons || {};
      if(!state.celebratedEchelons[curEchId]){
        state.celebratedEchelons[curEchId] = true;
        saveState(state);
        if(typeof showEchelonTriumphModal === 'function') showEchelonTriumphModal(curEchId);
      }
    }, 150);
  }

  // Hero Card HTML (Pure 100% DRY Apple HIG Standard + Echelon Triumph State)
  const orderedProEchelons = getOrderedEchelons();
  const ordIdsPro = orderedProEchelons.map(em => em.id);
  const curIdxPro = (curEchId === 'all') ? ordIdsPro.length - 1 : ordIdsPro.indexOf(curEchId);
  const nextEchIdPro = (curIdxPro >= 0 && curIdxPro + 1 < ordIdsPro.length) ? ordIdsPro[curIdxPro + 1] : (ordIdsPro[0] || 'all');
  const nextEchMetaPro = getEchelonMeta(nextEchIdPro);
  const nextTierLabel = `Эшелон ${nextEchMetaPro.tier}`;
  const proEchelonTabsHTML = `
    <div class="pro-echelon-bar">
      <nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${orderedProEchelons.map(em => `
          <button type="button" role="tab" aria-selected="${curEchId === em.id ? 'true' : 'false'}" class="pro-echelon-tab-btn ${curEchId === em.id ? 'is-active' : ''}" data-select-echelon="${em.id}" title="${escapeHtmlStr(em.title)}">Эшелон ${em.tier}</button>
        `).join('')}
        <button type="button" role="tab" aria-selected="${curEchId === 'all' ? 'true' : 'false'}" class="pro-echelon-tab-btn ${curEchId === 'all' ? 'is-active' : ''}" data-select-echelon="all">Все</button>
      </nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">
        ${ROUTE_ICONS.snake}<span>Змейка</span>
      </button>
    </div>
  `;

  const proDoneCount = allUnits.filter(isUnitCompleted).length;
  const proEchelonPct = allUnits.length > 0 ? Math.round((proDoneCount / allUnits.length) * 100) : 0;

  const heroCardHTML = isEchelonFullyMastered ? `
    <div class="pro-hero-card" style="border-color:${isLightThemeActive() ? 'rgba(124,58,237,0.38)' : 'rgba(52,211,153,0.45)'};box-shadow:${isLightThemeActive() ? '0 12px 34px rgba(15,23,42,0.08)' : '0 16px 40px rgba(0,0,0,0.50), inset 0 1px 1px 0 rgba(255,255,255,0.20), 0 0 32px rgba(16,185,129,0.14)'};">
      <div class="pro-hero-top">
        <div class="pro-hero-breadcrumb-line" style="font-family:var(--font-m,monospace);font-size:0.72rem;font-weight:600;color:#64748b;letter-spacing:0.06em;text-transform:uppercase;display:flex;align-items:center;gap:8px;">
          <span class="echelon-interactive-pill pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" style="background:${isLightThemeActive() ? 'linear-gradient(180deg, #7c3aed 0%, #6d28d9 100%)' : 'linear-gradient(180deg, rgba(16,185,129,0.35) 0%, rgba(5,150,105,0.55) 100%)'};border-color:${isLightThemeActive() ? '#5b21b6' : 'rgba(52,211,153,0.50)'};${isLightThemeActive() ? 'color:#ffffff;' : ''}box-shadow:inset 0 1px 0 rgba(255,255,255,0.2), 0 2px 8px ${isLightThemeActive() ? 'rgba(124,58,237,0.28)' : 'rgba(16,185,129,0.25)'};">
            <span>${curEchelonMeta.icon} Эшелон ${curTierNum}</span>
            <span style="color:${isLightThemeActive() ? '#ede9fe' : '#a7f3d0'};margin-left:2px;">100% ✓</span>
          </span>
          <span style="color:var(--emerald);font-weight:700;">ВСЕ ${allUnits.length} УРОКОВ СДАНЫ</span>
        </div>
      </div>

      ${proEchelonTabsHTML}

      <div class="pro-hero-card-head">
        <div class="pro-hero-card-left">
          <h2 class="pro-hero-title" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span>${curEchelonMeta.icon} Эшелон освоен на 100%</span>
            <span style="font-size:0.72rem;padding:3px 8px;border-radius:6px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.18)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.35)' : 'rgba(52,211,153,0.4)'};color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};font-family:var(--font-m,monospace);font-weight:700;">100% READY</span>
          </h2>
          <p class="pro-hero-desc" style="font-size:0.88rem;color:var(--ink-soft);line-height:1.5;max-width:580px;margin-bottom:12px;">
            Поздравляем! Вы закрыли все ${allUnits.length} уроков и задачи Zen IDE этапа «${escapeHtmlStr(curEchelonMeta.title)}».
          </p>
          <div class="pro-hero-meta-badges" style="display:flex;gap:10px;margin-bottom:16px;font-family:var(--font-m,monospace);font-size:0.72rem;">
            <span style="padding:3px 10px;border-radius:6px;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.14)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.32)' : 'rgba(52,211,153,0.3)'};">💎 100% мастерства</span>
            <span style="padding:3px 10px;border-radius:6px;color:${isLightThemeActive() ? '#92400e' : '#fde68a'};background:rgba(245,158,11,0.14);border:1px solid rgba(217,119,6,0.35);">⚡ Market Ready</span>
          </div>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:12px;padding-top:14px;border-top:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)'};flex-wrap:wrap;">
        <button type="button" class="pro-hero-cta" data-select-echelon="${nextEchMetaPro.id}" style="height:44px;padding:0 22px;border-radius:12px;background:${isLightThemeActive() ? 'linear-gradient(180deg, #7c3aed 0%, #6d28d9 100%)' : 'linear-gradient(180deg, #10b981 0%, #059669 100%)'};color:#fff;font-weight:700;border:1px solid ${isLightThemeActive() ? '#5b21b6' : 'rgba(255,255,255,0.25)'};box-shadow:inset 0 1px 1px rgba(255,255,255,0.25), 0 4px 20px -2px ${isLightThemeActive() ? 'rgba(124,58,237,0.38)' : 'rgba(16,185,129,0.35)'};">
          <span>${nextEchMetaPro.icon} Открыть ${escapeHtmlStr(nextTierLabel)}</span>
        </button>
      </div>

      ${buildSpectralProgressBarHTML(100, 'Прогресс эшелона')}
    </div>
  ` : `
    <div class="pro-hero-card">

      <div class="pro-hero-top pro-hero-top--has-tabs">
        <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
          <span>${curEchId === 'all' ? 'Все эшелоны' : `Эшелон ${curTierNum}`}</span>
          <span style="font-size:0.62rem;opacity:0.65;" aria-hidden="true">▾</span>
        </button>
        <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">
          ${ROUTE_ICONS.snake}<span>Змейка</span>
        </button>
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

    </div>
  `;

  // Chapters list HTML (единый DRY-рендерер маршрутов с вложенной «Шёлковой нитью» бусин без шевронов и аккордеонов)
  const chaptersData = chapters.map(ch => {
    const isCurChap = (ch === activeChap);
    const chCompleted = ch.units.filter(isUnitCompleted).length;
    const chTotal = ch.units.length;
    const chPct = Math.round(chCompleted / chTotal * 100);
    const is100Done = chTotal > 0 && chCompleted === chTotal;
    const cleanChTitle = (ch.title || '').replace(/^Глава\s+\d+:\s*/, '');

    const rows = ch.units.map((u) => {
      const isCompleted = isUnitCompleted(u);
      const globalIdx = allUnits.findIndex(x => x.id === u.id);
      const isActive = (globalIdx === activeUnitIndex);

      const unitTokens = [];
      (u.skills || []).forEach(s => {
        const m = String(s.title || '').match(/\(([^)]+)\)/);
        if(m && m[1]){
          m[1].split(',').forEach(tok => {
            const cleanTok = tok.trim();
            if(cleanTok && cleanTok.length < 24 && !unitTokens.includes(cleanTok)) {
              unitTokens.push(cleanTok);
            }
          });
        } else {
          const cleanT = String(s.title || '').replace(/^[\d.]+\s*[:·•\-]\s*/, '').trim();
          if(cleanT && cleanT.length < 20 && !unitTokens.includes(cleanT)) {
            unitTokens.push(cleanT);
          }
        }
      });

      const skillsSnippet = unitTokens.slice(0, 4).join(', ');
      const uSum = (typeof getUnitCompletionSummary === 'function')
        ? getUnitCompletionSummary(u)
        : { fullyCompleted: isCompleted, unitPct: isCompleted ? 100 : 0, isUnitTestPassed: false, allMaterialsDone: isCompleted };

      const uSkills = Array.isArray(u.skills) ? u.skills : [];
      const unitSubitems = [];
      let nextSkillPicked = false;
      uSkills.forEach(s => {
        const sRaw = String(s.title || s.name || s.id || '').replace(/^[\d.]+\s*[:·•\-]?\s*/, '').trim();
        const mParen = sRaw.match(/^(.*?)\s*\((.*?)\)$/);
        const sClean = (mParen && mParen[1].trim()) ? mParen[1].trim() : sRaw;
        const bd = (typeof getSkillCompletionBreakdown === 'function')
          ? getSkillCompletionBreakdown(s.id)
          : { mp: (typeof getSkillMP === 'function') ? getSkillMP(s.id) : 0, allMaterialsDone: false, fullyCompleted: false, doneMaterials: 0 };
        const sDone = Boolean(bd.fullyCompleted || bd.allMaterialsDone);
        const isNextS = isActive && !sDone && !nextSkillPicked;
        if(isNextS) nextSkillPicked = true;
        let statusLbl = '';
        if(bd.fullyCompleted) statusLbl = 'сдан';
        else if(bd.allMaterialsDone) statusLbl = 'готово';
        else if(bd.doneMaterials > 0 && bd.mp > 0) statusLbl = `${bd.mp}%`;
        unitSubitems.push({
          title: sClean || 'Тема',
          status: statusLbl,
          state: sDone ? 'done' : (isNextS ? 'next' : 'todo'),
          isExam: false,
          attrs: `data-py-open-skill="${s.id}"`
        });
      });
      if(uSkills.length > 0){
        unitSubitems.push({
          title: 'Рубежный зачёт',
          status: uSum.isUnitTestPassed ? 'сдан' : '',
          state: uSum.isUnitTestPassed ? 'done' : (isActive && uSum.allMaterialsDone ? 'next' : 'exam'),
          isExam: true,
          attrs: `data-open-unit-exam="${u.id}"`
        });
      }

      let chipText = '';
      let chipTitle = '';
      if(uSum.fullyCompleted){
        chipText = '100%';
      } else if(uSum.unitPct > 0){
        chipText = `${uSum.unitPct}%`;
        chipTitle = uSum.isUnitTestPassed ? 'Зачёт сдан, остались материалы' : 'В процессе';
      }

      return {
        title: cleanUnitTitle(u.id, u.title),
        subtitleHTML: skillsSnippet ? escapeHtmlStr(skillsSnippet) : '',
        chipText,
        chipTitle,
        isDone: isCompleted,
        isActive,
        hasPartial: !uSum.fullyCompleted && uSum.unitPct > 0,
        attrs: `data-unit-id="${u.id}"`,
        subitems: unitSubitems.length >= 2 ? unitSubitems : null,
        doneLabel: 'Пройден',
        activeLabel: 'Текущий урок',
        unlockedLabel: 'Урок'
      };
    });

    const chSubText = (ch.units || []).slice(0, 3).map(u => cleanUnitTitle(u.id, u.title)).filter(Boolean).join(' · ');
    const chPctDisplay = is100Done ? 100 : chPct;

    return {
      eyebrowLabel: `Глава ${ch.displayNum || ch.chapterNum || ch.num}`,
      title: cleanChTitle,
      subtitle: chSubText,
      pct: chPctDisplay,
      isDone: is100Done,
      isActive: isCurChap,
      rows
    };
  });

  const chaptersHTML = buildRouteChaptersHTML(chaptersData);

  // Auto-init Floating Beacon IntersectionObserver (on next frame, zero 60ms jump)
  const initProBeaconObserver = function() {
    try {
      const heroEl = document.querySelector('.pro-hero-card');
      const beaconEl = document.getElementById('pro-floating-beacon');
      if(heroEl && beaconEl && typeof IntersectionObserver !== 'undefined'){
        if(window.__proBeaconObs && typeof window.__proBeaconObs.disconnect === 'function'){
          window.__proBeaconObs.disconnect();
        }
        const obs = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            beaconEl.style.display = entry.isIntersecting ? 'none' : 'inline-flex';
          });
        }, { threshold: 0.1 });
        obs.observe(heroEl);
        window.__proBeaconObs = obs;
      }
    } catch(err){}
  };
  if(typeof requestAnimationFrame === 'function') requestAnimationFrame(initProBeaconObserver);
  else setTimeout(initProBeaconObserver, 0);

  const dueCardsCnt = (typeof collectDueCardsQueue === 'function') ? collectDueCardsQueue().length : 0;
  const dueNotesCnt = (typeof collectDueNotesQueue === 'function') ? collectDueNotesQueue().length : 0;
  const dueTasksCnt = (typeof collectDuePracticeTasksQueue === 'function') ? collectDuePracticeTasksQueue('all', false).length : 0;
  const totalProSrsDue = dueCardsCnt + dueNotesCnt + dueTasksCnt;
  const proSrsParts = [];
  if(dueCardsCnt > 0) proSrsParts.push(`${dueCardsCnt} ${typeof pluralizeRu === 'function' ? pluralizeRu(dueCardsCnt, 'карточка', 'карточки', 'карточек') : 'карт.'}`);
  if(dueNotesCnt > 0) proSrsParts.push(`${dueNotesCnt} ${typeof pluralizeRu === 'function' ? pluralizeRu(dueNotesCnt, 'конспект', 'конспекта', 'конспектов') : 'консп.'}`);
  if(dueTasksCnt > 0) proSrsParts.push(`${dueTasksCnt} ${typeof pluralizeRu === 'function' ? pluralizeRu(dueTasksCnt, 'задача', 'задачи', 'задач') : 'зад.'}`);
  const proSrsHref = '#/srs';
  const proHybridSrsHTML = totalProSrsDue > 0 ? `
    <section class="ti-bento-srs" style="margin-bottom:14px;" aria-label="Очередь повторения СРС">
      <div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${totalProSrsDue}</span></div>
        <div class="ti-bento-srs__sub">${proSrsParts.join(' · ')}</div>
      </div>
      <div class="ti-bento-srs__foot">
        <a href="${proSrsHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta" style="text-decoration:none;">
          Повторить
        </a>
      </div>
    </section>
  ` : '';

  return `

    <div class="path-screen-layout pro-path-screen-layout">

      <div class="container path-pro-wrap">

        <!-- Top Hero Card of Current Lesson with Integrated Echelon Controller -->

        ${heroCardHTML}

        ${proHybridSrsHTML}

        <!-- Structured Chapters List -->

        ${chaptersHTML}

        <!-- Floating Navigation Beacon (Apple HIG Return to Focus) -->

        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon" style="display:none;" data-pro-jump-active="${curActiveUnit.id}" title="Вернуться к текущему фокусному уроку">

          <span>⚡</span> <span>К уроку ${activeChap.units.findIndex(x => x.id === curActiveUnit.id) + 1}</span>

        </button>

        <!-- Echelon / Program Selector Bottom Sheet & Modal -->

        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop" style="display:none;" aria-hidden="true"></div>

        <div id="path-echelon-modal" class="path-echelon-modal" style="display:none;" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">

          <div class="path-echelon-modal-handle"></div>

          <div class="path-echelon-modal-head">

            <div>

              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>

              <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>

            </div>

            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>

          </div>

          <div class="path-echelon-cards-list">

            ${renderEchelonCardsModalHTML(curEchelon)}

          </div>

        </div>

        <!-- Apple Sheet Triumph Celebration Modal (Вариант 2) -->
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop" style="display:none;" onclick="if(event.target===this)closeEchelonTriumphModal()">
          <div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${curEchelonMeta.icon}</div>
            <h2 class="echelon-triumph-title">Эшелон ${curTierNum} · ${escapeHtmlStr(curEchelonMeta.title)} закрыт!</h2>
            <p class="echelon-triumph-sub">Вы полностью освоили волну «${escapeHtmlStr(curEchelonMeta.title)}» (${escapeHtmlStr(curEchelonMeta.focus.toLowerCase())}).</p>
            <div class="echelon-triumph-metrics">
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${echelonProg.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${echelonProg.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${echelonProg.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div>
            </div>
            <button type="button" class="pro-hero-cta" data-select-echelon="${nextEchMetaPro.id}" onclick="closeEchelonTriumphModal()" style="width:100%;height:48px;border-radius:14px;background:${isLightThemeActive() ? 'linear-gradient(180deg, #7c3aed 0%, #6d28d9 100%)' : 'linear-gradient(180deg, #10b981 0%, #059669 100%)'};color:#fff;font-weight:700;box-shadow:0 4px 18px ${isLightThemeActive() ? 'rgba(124,58,237,0.38)' : 'rgba(16,185,129,0.35)'};margin-bottom:12px;">
              <span>${nextEchMetaPro.icon} Открыть Эшелон ${nextEchMetaPro.tier}: ${escapeHtmlStr(nextEchMetaPro.shortTitle)} ➔</span>
            </button>
            <button type="button" class="btn-ghost" onclick="closeEchelonTriumphModal()" style="color:#94a3b8;font-size:0.85rem;cursor:pointer;background:transparent;border:none;">
              Остаться на этом экране
            </button>
          </div>
        </div>

      </div>

    </div>

  `;

}

window.viewPathSerpentine = viewPathSerpentine;

window.viewProPath = viewProPath;
window.showEchelonTriumphModal = function(tierNum){
  const b = document.getElementById('echelon-triumph-modal-backdrop');
  if(b){
    b.style.display = 'flex';
    if(typeof playSound === 'function') playSound('mastery');
  }
};
window.closeEchelonTriumphModal = function(){
  const b = document.getElementById('echelon-triumph-modal-backdrop');
  if(b) b.style.display = 'none';
};

viewOldStagesMap = function(){

  const stagesHTML = STAGES.map((s,i)=>{

    const nodes = NODES.filter(n=>n.stage===i);

    const isLast = i===STAGES.length-1;

    return `

      <div class="stage" style="${isLast?'':''}">

        <div class="stage__spine">

          <div class="stage__dot">${i+1}</div>

        </div>

        <div class="stage__body">

          <h2 class="stage__title">${s.title}</h2>

          <p class="stage__desc meta">${s.desc}</p>

          <div class="node-grid">${nodes.map(nodeCardHTML).join('')}</div>

        </div>

      </div>`;

  }).join('');

  const mode = (mapViewState && mapViewState.mode) ? mapViewState.mode : 'tree';

  const modeSwitcherHTML = `

    <div class="subtabs subtabs--compact" style="margin-bottom:16px;">

      <button class="subtab ${mode==='path'?'active':''}" data-map-mode="path">🏔 Путь курса (Serpentine)</button>

      <button class="subtab ${mode==='tree'?'active':''}" data-map-mode="tree">🗺 Дерево и Эшелоны собеседования</button>

    </div>`;

  if(mode === 'path'){

    return (state.pathViewMode === 'pro') ? `

      <div class="container" style="padding-bottom:10px;">

        ${modeSwitcherHTML}

      </div>

      ${viewProPath()}` : viewPathSerpentine();

  }

  return `

    <div class="container">

      <h1 style="margin-bottom:6px;">Карта навыков: Матрица компетенций и Эшелоны собеседования</h1>

      <p class="meta" style="margin-bottom:14px;">Единая архитектура: 4 сквозных эшелона приоритета (от 100% обязательного тех-скрининга до архитектурного резерва) синхронизированы с 18 узлами дерева навыков и 45 уроками в 7 модулях.</p>

      ${modeSwitcherHTML}

      ${buildPriorityRoadmapWidgetHTML({ compact: false })}

      ${stagesHTML}

    </div>`;

};

const _origViewTopic = viewTopic;

viewTopic = function(id){

  if(id === 'diag') return viewDiagnostic();

  const baseHtml = _origViewTopic(id);

  const unitIds = NODE_TO_UNITS_MAP[id] || [];

  if(!unitIds.length) return baseHtml;

  const unitCards = unitIds.map(uid => {

    const u = UNITS_BY_ID[uid];

    if(!u) return '';

    const tr = getTrackForUnit(uid);

    const effTier = getEffectiveUnitTier(uid);

    const eMeta = INTERVIEW_ECHELONS[effTier] || INTERVIEW_ECHELONS[2];

    const uMp = u.skills.reduce((a, s) => a + getSkillMP(s.id), 0);

    const uMax = u.skills.length * 100;

    const firstSkill = u.skills[0];

    return `

      <div class="panel" style="margin:0;padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">

        <div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">

            <span class="echelon-badge ${eMeta.badgeClass}">${eMeta.shortLabel}</span>

            <span class="meta">${uMp}/${uMax} MP</span>

          </div>

          <div style="font-weight:700;font-size:.92rem;">Урок ${u.id} · ${cleanUnitTitle(u.id, u.title)}</div>

          <div class="meta" style="font-size:.78rem;">Навыков: ${u.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;">

          ${firstSkill ? `<button class="btn btn-primary" style="padding:6px 10px;font-size:.78rem;" data-py-open-skill="${firstSkill.id}">Открыть урок ${u.id}</button>` : ''}

          <a href="#${tr.routePrefix}/unittest/${u.id}" class="btn btn-ghost" style="padding:6px 10px;font-size:.78rem;">Unit Test ${u.id}</a>

        </div>

      </div>`;

  }).join('');

  const bridgeBlock = `

    <div class="panel" style="margin-top:18px;">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 style="margin-bottom:8px;">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">

        ${unitCards}

      </div>

    </div>`;

  return baseHtml.replace(/<\/div>\s*$/, bridgeBlock + '</div>');

};

/* ================= ANTI-PROCRASTINATION DASHBOARD, LESSON MICRO-STEPS & HANDOVER ================= */

let lessonMicroState = { lessonId: null, stepIdx: 0, chunkIdx: 0, fullMode: false };

let dashStage = 1;

function saveLessonDraftState(){

  ensureExtendedState();

  if(!lessonState || !lessonState.lessonId) return;

  const lid = lessonState.lessonId;

  const ta = document.getElementById('lesson-code');

  if(ta && typeof ta.value === 'string' && lessonState.stage && ['practice','task','practice2','task2','debug'].includes(lessonState.stage)){

    lessonState[lessonState.stage + 'Code'] = ta.value;

  }

  const prev = (state.lessonDrafts && state.lessonDrafts[lid]) || {};

  state.lessonDrafts[lid] = Object.assign({}, prev, {

    stage: lessonState.stage || 'theory',

    checkIdx: lessonState.checkIdx || 0,

    checkAnswers: Array.isArray(lessonState.checkAnswers) ? lessonState.checkAnswers.slice() : [],

    checkRevealed: !!lessonState.checkRevealed,

    practiceCode: lessonState.practiceCode,

    practiceHintLevel: lessonState.practiceHintLevel || 0,

    practiceStatus: lessonState.practiceStatus || null,

    taskCode: lessonState.taskCode,

    taskHintLevel: lessonState.taskHintLevel || 0,

    taskStatus: lessonState.taskStatus || null,

    practice2Code: lessonState.practice2Code,

    practice2HintLevel: lessonState.practice2HintLevel || 0,

    practice2Status: lessonState.practice2Status || null,

    task2Code: lessonState.task2Code,

    task2HintLevel: lessonState.task2HintLevel || 0,

    task2Status: lessonState.task2Status || null,

    debugCode: lessonState.debugCode,

    debugHintLevel: lessonState.debugHintLevel || 0,

    debugStatus: lessonState.debugStatus || null,

    stepIdx: (lessonMicroState && lessonMicroState.lessonId === lid) ? (lessonMicroState.stepIdx || 0) : (prev.stepIdx || 0),

    chunkIdx: (lessonMicroState && lessonMicroState.lessonId === lid) ? (lessonMicroState.chunkIdx || 0) : (prev.chunkIdx || 0),

    fullMode: (lessonMicroState && lessonMicroState.lessonId === lid) ? !!lessonMicroState.fullMode : !!prev.fullMode,

    updatedAt: Date.now()

  });

  saveState(state);

}

const _origEnsureLessonState = ensureLessonState;

ensureLessonState = function(id){

  const wasDifferent = (!lessonState || lessonState.lessonId !== id);

  _origEnsureLessonState(id);

  if(wasDifferent && lessonState && lessonState.lessonId === id){

    ensureExtendedState();

    const saved = state.lessonDrafts && state.lessonDrafts[id];

    if(saved && typeof saved === 'object'){

      if(saved.stage && ['theory','check','practice','task','practice2','task2','debug','done'].includes(saved.stage)){

        lessonState.stage = saved.stage;

      }

      if(typeof saved.checkIdx === 'number') lessonState.checkIdx = saved.checkIdx;

      if(Array.isArray(saved.checkAnswers)) lessonState.checkAnswers = saved.checkAnswers.slice();

      if(typeof saved.checkRevealed === 'boolean') lessonState.checkRevealed = saved.checkRevealed;

      ['practice','task','practice2','task2','debug'].forEach(st => {

        if(typeof saved[st + 'Code'] === 'string' && saved[st + 'Code'].length > 0){

          lessonState[st + 'Code'] = saved[st + 'Code'];

        }

        if(typeof saved[st + 'HintLevel'] === 'number'){

          lessonState[st + 'HintLevel'] = saved[st + 'HintLevel'];

        }

        if(saved[st + 'Status'] === 'pass'){

          lessonState[st + 'Status'] = 'pass';

        }

      });

      lessonMicroState = {

        lessonId: id,

        stepIdx: typeof saved.stepIdx === 'number' ? saved.stepIdx : 0,

        chunkIdx: typeof saved.chunkIdx === 'number' ? saved.chunkIdx : 0,

        fullMode: !!saved.fullMode

      };

    } else {

      lessonMicroState = { lessonId: id, stepIdx: 0, chunkIdx: 0, fullMode: false };

    }

  }

};

const _origAnswerLessonCheck = answerLessonCheck;

answerLessonCheck = function(i){

  if(!lessonState || lessonState.checkRevealed) return;

  const l = (typeof LESSONS !== 'undefined' && lessonState) ? LESSONS[lessonState.lessonId] : null;

  const checks = (l && l.checks) ? l.checks : [];

  const c = checks[lessonState ? (lessonState.checkIdx || 0) : 0];

  const isCorrect = c ? (i === c.correct) : false;

  if(navigator && navigator.vibrate) try{ navigator.vibrate(isCorrect ? [15] : [30, 40, 30]); }catch(e){}

  _origAnswerLessonCheck(i);

  if(isCorrect){

    awardXp(15);

  }

  saveLessonDraftState();

};

const _origLessonHint = lessonHint;

lessonHint = function(stage){

  _origLessonHint(stage);

  saveLessonDraftState();

};

function splitHtmlIntoMicroSteps(htmlStr, fallbackTitle){

  let str = String(htmlStr || '').trim();

  str = str.replace(/^<div\s+class=["']lesson-theory["'][^>]*>/i, '').replace(/<\/div>\s*$/, '').trim();

  const parts = str.split(/(?=<h4[^>]*>)/i).map(s => s.trim()).filter(Boolean);

  if(parts.length > 1 && !/^<h4\b/i.test(parts[0])){

    parts[1] = parts[0] + '\n' + parts[1];

    parts.shift();

  }

  if(parts.length <= 1){

    return [{ title: fallbackTitle || 'Теория', html: str }];

  }

  return parts.map((p, idx) => {

    const m = p.match(/<h4[^>]*>([\s\S]*?)<\/h4>/i);

    const title = m ? m[1].replace(/<[^>]+>/g, '').trim() : ('Шаг ' + (idx + 1));

    return { title: title, html: p };

  });

}

// Override lessonTheoryHTML so every lesson on the Skill Tree has interactive micro-step cards + Coddy-style chunk feed + inline Python runner!

lessonTheoryHTML = function(){

  const l = LESSONS[lessonState.lessonId];

  if(lessonMicroState.lessonId !== lessonState.lessonId){

    const saved = (state.lessonDrafts && state.lessonDrafts[lessonState.lessonId]) || {};

    lessonMicroState = {

      lessonId: lessonState.lessonId,

      stepIdx: typeof saved.stepIdx === 'number' ? saved.stepIdx : 0,

      chunkIdx: typeof saved.chunkIdx === 'number' ? saved.chunkIdx : 0,

      fullMode: !!saved.fullMode

    };

  }

  const steps = splitHtmlIntoMicroSteps(l.theory, l.title);

  const sIdx = Math.min(lessonMicroState.stepIdx, Math.max(0, steps.length - 1));

  const curStep = steps[sIdx];

  const dots = steps.map((st, i) =>

    `<button class="microstep-dot ${i===sIdx?'active':(i<sIdx?'done':'')}" data-lstep-jump="${i}" title="${escapeHtmlStr(st.title)}"></button>`

  ).join('');

  const chunks = splitStepHtmlIntoChunks(curStep.html);

  const totalChunks = chunks.length;

  const curChunkIdx = Math.min(lessonMicroState.chunkIdx || 0, Math.max(0, totalChunks - 1));

  const sprintPct = Math.min(100, Math.max(10, Math.round(((sIdx + (curChunkIdx + 1) / Math.max(1, totalChunks)) / Math.max(1, steps.length)) * 100)));

  const feedHTML = `<div class="scroll-feed" id="lesson-theory-text">` + chunks.slice(0, curChunkIdx + 1).map((ch, ci) =>

    `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory" data-chunk-idx="${ci}">${ch}</div>`

  ).join('') + `</div>`;

  const hasMoreChunks = (curChunkIdx + 1 < totalChunks);

  const canGoBack = (curChunkIdx > 0 || sIdx > 0);

  const backBtnHTML = `<button type="button" class="btn btn-ghost" data-chunk-prev="lesson" style="flex:0 0 auto;width:92px;min-width:92px;max-width:92px;height:48px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:14px;font-size:.88rem;white-space:nowrap;transition:opacity 0.22s cubic-bezier(0.16,1,0.3,1),visibility 0.22s;${canGoBack ? 'visibility:visible;opacity:1;pointer-events:auto;' : 'visibility:hidden;opacity:0;pointer-events:none;'}" ${canGoBack ? '' : 'disabled aria-hidden="true"'}>← Назад</button>`;

  let primaryActionHTML = '';

  if(hasMoreChunks){

    primaryActionHTML = `<button type="button" class="btn-glass-emerald btn-sprint-cta" style="flex:1;" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>`;

  } else if(sIdx + 1 < steps.length){

    primaryActionHTML = `<button type="button" class="btn-glass-emerald btn-sprint-cta" style="flex:1;" data-lstep-jump="${sIdx+1}">Следующий шаг (${sIdx+2}/${steps.length}) (+5°C)</button>`;

  } else {

    primaryActionHTML = `<button type="button" class="btn-glass-emerald btn-sprint-cta" style="flex:1;" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${ICONS.arrowRight}</button>`;

  }

  const isLastStepAndChunk = (sIdx + 1 >= steps.length) && !hasMoreChunks;

  const e1 = getEchelonProgress(1);

  const remE1 = e1.skills.filter(s => getSkillMP(s.id) < 100).length;

  const streakVal = (typeof state !== 'undefined' && state && state.streak) ? state.streak : 1;

  const activeCount = Math.min(6, Math.max(1, streakVal % 6 || 6));

  const finishSprintBanner = isLastStepAndChunk ? `

    <div class="sprint-finish-card" style="margin-top:12px;">

      <div class="sprint-finish-orb">👑</div>

      <h3 style="margin-bottom:6px;">Минус 1 тема до скрининга!</h3>

      <div class="daily-activity-strip">

        <div class="daily-activity-head">

          <span>✓ Дневная активность выполнена!</span>

          <span class="active-accent">${activeCount} / 6</span>

        </div>

        <div class="daily-week-segments">

          ${[1,2,3,4,5,6].map(i => `<div class="day-seg ${i <= activeCount ? 'done' : ''}"></div>`).join('')}

        </div>

      </div>

      <div class="stats-grid-2x2">

        <div class="stat-card">

          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>

          <div class="stat-val">+10°C</div>

        </div>

        <div class="stat-card emerald">

          <div class="stat-head">ДО СКРИНИНГА</div>

          <div class="stat-val">${remE1} ${pluralRuTopics(remE1)} (-1)</div>

        </div>

        <div class="stat-card emerald">

          <div class="stat-head">ТОЧНОСТЬ</div>

          <div class="stat-val">100 %</div>

        </div>

        <div class="stat-card">

          <div class="stat-head">ВРЕМЯ СЕССИИ</div>

          <div class="stat-val">01:45</div>

        </div>

      </div>

      <div class="countdown-shift-card">

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-weight:800;font-size:.9rem;">

          <span>🎯 Готовность: ${e1.pct}% ➔ ${Math.min(100, e1.pct + 2)}%</span>

          <span style="color:var(--moss);">⏳ Осталось ${remE1} ${pluralRuTopics(remE1)}!</span>

        </div>

        <div class="cd-bar cd-bar-track"><div class="cd-fill cd-bar-fill" style="width:${Math.max(8, Math.min(100, e1.pct + 2))}%;"></div></div>

      </div>

    </div>` : '';

  const primaryLessonActionHTML = `

    <div class="floating-step-nav" style="display:flex;align-items:center;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--glass-border);flex-wrap:nowrap;flex:none;box-shadow:none;background:transparent;border-left:none;border-right:none;border-bottom:none;border-radius:0;padding-left:0;padding-right:0;">

      ${backBtnHTML}

      <div style="display:flex;gap:10px;align-items:center;flex:1;justify-content:center;min-width:0;">

        ${primaryActionHTML}

      </div>

    </div>`;

  const navDrawerHTML = `

    <details class="cocoon-details cocoon-details--compact" style="margin-top:12px;">

      <summary><span>🧭 Навигация: ${escapeHtmlStr(NODES_BY_ID[l.nodeId].title)}</span><span class="meta">Все шаги (${steps.length}) ▾</span></summary>

      <div class="sprint-step-header">

        <div class="microstep-dots">${dots}</div>

        <span class="meta" style="font-size:.73rem;white-space:nowrap;">Шаг ${sIdx+1}/${steps.length}<span class="sr-only"> Микро-шаг ${sIdx+1} из ${steps.length}</span></span>

      </div>

      ${lessonBackLink()}

      <h1 style="font-size:1.15rem;margin:6px 0 8px;">${l.title}</h1>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">

        <button class="link-quiet" data-lstep-toggle-full>${lessonMicroState.fullMode ? 'По шагам' : 'Показать весь текст'}</button>

        <button class="btn btn-primary" style="padding:7px 12px;font-size:.82rem;" data-lesson-next="check">Дальше: мини-проверка ${ICONS.arrowRight}</button>

      </div>

    </details>`;

  const body = lessonMicroState.fullMode

    ? `${navDrawerHTML}<div class="microstep-card"><div class="lesson-theory">${decorateCodeBlocksWithRunBtn(l.theory)}</div></div>`

    : `<div class="card interactive-step-card" style="margin-top:0;display:flex;flex-direction:column;justify-content:space-between;min-height:280px;">

        <div style="flex:1;">${feedHTML}</div>

        ${primaryLessonActionHTML}

      </div>

      ${finishSprintBanner}${navDrawerHTML}`;

  return `

    <div class="container">

      <div class="sprint-focus-topbar sprint-topbar">

        <a href="#/topic/${l.nodeId}" class="sprint-close-btn" title="${escapeHtmlStr(NODES_BY_ID[l.nodeId].title)}">✕</a>

        <div class="sprint-progress-wrap">

          <div class="sprint-progress-meta">

            <span>${escapeHtmlStr(l.title)}</span>

            <span>Шаг ${sIdx+1}/${steps.length}<span class="sr-only"> Микро-шаг ${sIdx+1} из ${steps.length}</span></span>

          </div>

          <div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${sprintPct}%;"></div></div>

        </div>

        <span class="sprint-xp-pill">🔥 +10°C</span>

      </div>

      <div id="theory-audio-bar" class="theory-audio-bar" style="display:${state.audioBarOpen ? 'flex' : 'none'};">

        <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>

        <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>

        <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>

        <span class="audio-status-text">Аудио-компаньон</span>

        <button type="button" class="theory-audio-btn" data-audio-close style="margin-left:auto;" title="Скрыть аудио-бар">✕</button>

      </div>

      ${body}

    </div>`;

};

const _origAdvanceLessonStage = advanceLessonStage;

advanceLessonStage = function(next){

  if(lessonState && lessonState.stage === 'theory' && next === 'check'){

    awardXp(10);

  }

  _origAdvanceLessonStage(next);

  saveLessonDraftState();

};

function buildLessonStageTopbarHTML(l, rightLabel, pct, xpLabel){

  return `

    <div class="sprint-focus-topbar sprint-topbar">

      <a href="#/topic/${l.nodeId}" class="sprint-close-btn" title="${escapeHtmlStr(NODES_BY_ID[l.nodeId].title)}">✕</a>

      <div class="sprint-progress-wrap">

        <div class="sprint-progress-meta">

          <span>${escapeHtmlStr(l.title)}</span>

          <span>${rightLabel}</span>

        </div>

        <div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${pct}%;"></div></div>

      </div>

      ${xpLabel ? `<span class="sprint-xp-pill">${xpLabel}</span>` : ''}

    </div>

    <div id="theory-audio-bar" class="theory-audio-bar" style="display:${state.audioBarOpen ? 'flex' : 'none'};">

      <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>

      <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>

      <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>

      <span class="audio-status-text">Аудио-компаньон</span>

      <button type="button" class="theory-audio-btn" data-audio-close style="margin-left:auto;" title="Скрыть аудио-бар">✕</button>

    </div>`;

}

const _origLessonCheckHTML = lessonCheckHTML;

lessonCheckHTML = function(){

  const l = LESSONS[lessonState.lessonId];

  const checks = l.checks || [];

  const idx = lessonState.checkIdx || 0;

  const c = checks[idx] || { q: '', options: [], correct: 0, explain: '' };

  const sel = (lessonState.checkAnswers && typeof lessonState.checkAnswers[idx] === 'number') ? lessonState.checkAnswers[idx] : undefined;

  const revealed = !!lessonState.checkRevealed;

  const isCorrect = (sel === c.correct);

  const pct = Math.min(95, Math.max(45, Math.round(45 + ((idx + 1) / Math.max(1, checks.length)) * 20)));

  const topbar = buildLessonStageTopbarHTML(l, `Мини-проверка ${idx+1}/${checks.length}`, pct, '🔥 +10°C');

  const isTokenChips = (c.chips || (c.options.length <= 6 && c.options.every(o => o.length <= 22 && !o.includes('\n')) && (/\[|\`|%|==|\+=|def|hash|len|index/.test(c.q) || c.options.length <= 4)));

  let questionBodyHTML = '';

  if(isTokenChips){

    const slotValue = (sel !== undefined) ? c.options[sel] : null;

    const slotClass = (sel !== undefined) ? (revealed ? (isCorrect ? 'filled selected-correct' : 'filled selected-wrong') : 'filled') : 'empty';

    const slotText = slotValue ? escapeHtmlStr(slotValue) : '[ ? ]';

    let promptText = c.q;

    if(promptText.includes('`')){

      promptText = promptText.replace(/`([^`]+)`/g, '<span class="inline-code-pill">$1</span>');

    }

    const chipsHTML = c.options.map(function(opt, i){

      let cls = 'tap-chip';

      if(revealed){

        if(i === c.correct) cls += ' selected-correct';

        else if(i === sel) cls += ' selected-wrong';

      } else if(i === sel){

        cls += ' selected';

      }

      return `<button type="button" class="${cls}" data-lesson-check="${i}" ${revealed?'disabled':''}>${escapeHtmlStr(opt)}</button>`;

    }).join('');

    questionBodyHTML = `

      <div class="tap-chip-card">

        <p style="font-size:1.02rem;line-height:1.52;margin-bottom:12px;color:var(--ink);">${promptText}</p>

        <div class="tap-code-slot-container">

          <span style="color:var(--ink-soft);font-size:.84rem;">Подстановка: </span>

          <span class="tap-code-slot ${slotClass}">${slotText}</span>

        </div>

        <div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div>

        <div class="tap-chips-row">${chipsHTML}</div>

      </div>`;

  } else {

    const optsHTML = c.options.map(function(opt, i){

      let cls = 'quiz-opt';

      if(revealed){

        if(i === c.correct) cls += ' quiz-opt--correct';

        else if(i === sel) cls += ' quiz-opt--wrong';

      } else if(i === sel){

        cls += ' quiz-opt--selected';

      }

      return `<button class="${cls}" data-lesson-check="${i}" ${revealed?'disabled':''}>${formatRichInlineText(opt)}</button>`;

    }).join('');

    questionBodyHTML = `

      <h2 style="margin-bottom:16px;">${formatRichInlineText(c.q)}</h2>

      <div style="display:flex;flex-direction:column;gap:9px;">${optsHTML}</div>`;

  }

  const isLast = idx + 1 >= checks.length;

  const nextTarget = isLast ? 'practice' : 'next-check';

  const nextLabel = isLast ? 'Дальше: практика' : 'Следующий вопрос';

  const bottomSheetHTML = revealed ? `

    <div class="academy-bottom-sheet lesson-drawer ${isCorrect ? 'academy-bottom-sheet--correct' : 'academy-bottom-sheet--wrong'}">

      <div class="bs-title-row">

        <span>${isCorrect ? '✓ Правильно!' : '✕ Не совсем.'}</span>

        <span class="bs-badge">${isCorrect ? '✓ Верно' : 'Разбор'}</span>

      </div>

      <div class="bs-explain-text">${formatRichInlineText(c.explain)}</div>

      <button class="${isCorrect ? 'btn-3d-emerald btn-action-emerald' : 'btn-3d-ruby btn-action-ruby'} btn-sprint-cta" data-lesson-next="${nextTarget}">

        ${isCorrect ? 'ПРОДОЛЖИТЬ ➔' : (isLast ? 'ПРОДОЛЖИТЬ (ПРАКТИКА) ➔' : 'ПРОДОЛЖИТЬ ➔')}

      </button>

    </div>` : '';

  return `

    <div class="container" style="padding-bottom:${revealed ? '200px' : '32px'};">

      ${topbar}

      ${lessonBackLink()}

      <div class="topic-badge">Урок · мини-проверка ${idx+1} из ${checks.length}</div>

      ${questionBodyHTML}

      ${bottomSheetHTML}

    </div>`;

};

const _origLessonStageHTML = lessonStageHTML;

lessonStageHTML = function(stage){

  const l = LESSONS[lessonState.lessonId];

  const seq = lessonStageSequence(l);

  const seqIdx = Math.max(0, seq.indexOf(stage));

  const pct = Math.min(98, Math.round(70 + ((seqIdx + 1) / Math.max(1, seq.length)) * 25));

  const labels = {practice:'Практика', task:'Задание', practice2:'Практика 2', task2:'Задание 2', debug:'Отладка'};

  const topbar = buildLessonStageTopbarHTML(l, labels[stage] || 'Практика', pct, '');

  let raw = _origLessonStageHTML(stage).replace('<div class="container">', '<div class="container">\n      ' + topbar);

  raw = raw.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/, function(_, inner){

    const unesc = inner.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');

    return buildCodeEditorWithGutterHTML('lesson-code', unesc, 200);

  });

  return raw;

};

const _origLessonDoneHTML = lessonDoneHTML;

lessonDoneHTML = function(){

  const l = LESSONS[lessonState.lessonId];

  const topbar = buildLessonStageTopbarHTML(l, 'Завершено', 100, '✨ Готово');

  const streakVal = (state && state.streak) ? state.streak : 1;

  const activeCount = Math.min(6, Math.max(1, streakVal % 6 || 6));

  const finishCard = `

    <div class="sprint-finish-card" style="margin-top:16px;">

      <div class="sprint-finish-orb">👑</div>

      <h2 style="font-size:1.45rem;font-weight:800;margin-bottom:8px;">Урок завершён!</h2>

      <div class="daily-activity-strip">

        <div class="daily-activity-head">

          <span>✓ Дневная активность выполнена!</span>

          <span class="active-accent">${activeCount} / 6</span>

        </div>

        <div class="daily-week-segments">

          ${[1,2,3,4,5,6].map(i => `<div class="day-seg ${i<=activeCount?'done':''}"></div>`).join('')}

        </div>

      </div>

      <div class="stats-grid-2x2">

        <div class="stat-card">

          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>

          <div class="stat-val">+30°C</div>

        </div>

        <div class="stat-card emerald">

          <div class="stat-head">ДО СКРИНИНГА</div>

          <div class="stat-val">-1 урок</div>

        </div>

        <div class="stat-card emerald">

          <div class="stat-head">ТОЧНОСТЬ</div>

          <div class="stat-val">100 %</div>

        </div>

        <div class="stat-card">

          <div class="stat-head">ВРЕМЯ СЕССИИ</div>

          <div class="stat-val">03:20</div>

        </div>

      </div>

    </div>`;

  const base = _origLessonDoneHTML();

  return base

    .replace('<div class="container">', '<div class="container">\n      ' + topbar)

    .replace('<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>', '<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>\n' + finishCard);

};

// Upgrade verifyLessonStage and verifyCommandStage to use fast Brython/Pyodide runner & award XP & mark complete on last stage

verifyLessonStage = async function(stage){

  if(!lessonState) return;

  const ta = document.getElementById('lesson-code');

  const code = ta ? ta.value : lessonState[stage+'Code'];

  lessonState[stage+'Status'] = 'running';

  lessonState[stage+'Output'] = '';

  saveLessonDraftState();

  render();

  const l = LESSONS[lessonState.lessonId];

  const block = l[stage];

  let output = '', passed = false, message = '';

  try{

    const usePyodideSqlite = /\bsqlite3\b/.test(String(code || '')) || /\bsqlite3\b/.test(String((block && block.test) || ''));

    const runner = await getFastPythonRunner({ forcePyodide: usePyodideSqlite });

    runner.setStdout({batched:function(s){ output += s + '\n'; }});

    runner.setStderr({batched:function(s){ output += s + '\n'; }});

    runner.runPython(code + '\n' + block.test);

    passed = !!runner.globals.get('__result__');

    const m = runner.globals.get('__message__');

    message = m ? String(m) : '';

  }catch(err){

    passed = false;

    message = String(err);

  }

  lessonState[stage+'Status'] = passed ? 'pass' : 'fail';

  lessonState[stage+'Output'] = output.trim();

  lessonState[stage+'Message'] = message;

  const seq = lessonStageSequence(l);

  if(passed){

    awardXp(20);

    if(stage === 'task' || stage === seq[seq.length - 1]){

      markLessonComplete(lessonState.lessonId);

    }

  }

  saveLessonDraftState();

  render();

};

const _origVerifyCommandStage = verifyCommandStage;

verifyCommandStage = function(stage){

  _origVerifyCommandStage(stage);

  if(lessonState && lessonState[stage+'Status'] === 'pass'){

    awardXp(15);

    const seq = lessonStageSequence(LESSONS[lessonState.lessonId]);

    if(stage === 'task' || stage === seq[seq.length - 1]){

      markLessonComplete(lessonState.lessonId);

    }

  }

  saveLessonDraftState();

};

// Build 7-day heatmap data

function buildSevenDayHeatmapHTML(){

  const dayNames = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];

  const now = (typeof getEffectiveDate === 'function') ? getEffectiveDate() : new Date();

  const jsDay = now.getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday

  const currentDayOfWeekIdx = (jsDay + 6) % 7; // Monday = 0, ..., Sunday = 6

  // Monday of the current week

  const monday = new Date(now);

  monday.setDate(now.getDate() - currentDayOfWeekIdx);

  const dailyGoal = state.dailyGoal || 50;

  const streak = state.streak || 0;

  let html = '';

  for(let i = 0; i < 7; i++){

    const d = new Date(monday);

    d.setDate(monday.getDate() + i);

    const k = dateIsoKey(d);

    const xp = (state.dailyXpByDate && state.dailyXpByDate[k]) || 0;

    const isToday = (i === currentDayOfWeekIdx);

    const isPast = (i < currentDayOfWeekIdx);

    const reachedGoal = xp >= dailyGoal;

    const hasXp = xp > 0;

    let cls = 'heat-cell';

    let valText = '';

    let dotCls = 'idle';

    let hint = `${dayNames[i]} (${k}): ${xp} XP`;

    if(isToday){

      if(reachedGoal){

        cls = 'heat-cell high today-goal';

        valText = '<span class="today-glow-flame">🔥</span> ' + xp;

        dotCls = 'done';

        hint += ' (сегодня: норма выполнена! 🔥)';

      } else if(hasXp){

        cls = 'heat-cell today-start-badge today-active';

        valText = '<span class="today-glow-flame">🔥</span> ' + xp;

        dotCls = 'done';

        hint += ' (сегодня)';

      } else {

        if(streak > 0){

          cls = 'heat-cell heat-cell--today-pending';

          valText = '<span class="today-pending-spark" style="display:inline-flex;align-items:center;justify-content:center;color:var(--amber);font-size:0.75rem;">⚡</span>';

          dotCls = 'today-pending-dot';

          hint += ` (сегодня · сделайте шаг для продления серии до ${streak + 1} дн. · цель ${dailyGoal} XP)`;

        } else {

          cls = 'heat-cell heat-cell--today-pending today-start-badge';

          valText = '<span class="today-glow-flame" style="opacity:0.55;">🔥</span>';

          dotCls = 'today-pending-dot';

          hint += ` (сегодня · сделайте первый шаг · цель ${dailyGoal} XP)`;

        }

      }

    } else if(isPast){

      if(reachedGoal){

        cls = 'heat-cell high';

        valText = '✓ ' + xp;

        dotCls = 'done';

        hint += ' (норма выполнена)';

      } else if(hasXp){

        cls = 'heat-cell active in-streak';

        valText = String(xp);

        dotCls = 'done';

        hint += ' (активность учтена)';

      } else if(streak >= 2 && (currentDayOfWeekIdx - i <= streak)){

        cls = 'heat-cell in-streak-saved';

        valText = '🔥';

        dotCls = 'done';

        hint = `${dayNames[i]}: Учтено в серии (${state.streak} дн.)`;

      } else {

        cls = 'heat-cell rest-day';

        valText = '';

        dotCls = 'rest';

        hint += ' (день отдыха)';

      }

    } else {

      cls = 'heat-cell rest-day future-day';

      valText = '';

      dotCls = 'future';

      hint += ' (предстоит)';

    }

    html += `<div class="${cls}" role="button" tabindex="0" data-heat-day="${k}" data-heat-xp="${xp}" data-heat-today="${isToday ? '1' : '0'}" title="${hint}" aria-label="${hint}"><span>${dayNames[i]}</span><b>${valText}</b><span class="heat-dot ${dotCls}"></span></div>`;

  }

  return `<div class="heat-row">${html}</div>`;

}

// ================= REMNOTE SPACED REPETITION ENGINE (SRS) =================

function addDaysToDateKey(baseDateKey, days){

  try{

    const base = String(baseDateKey || dateIsoKey());

    const parts = base.split('-').map(Number);

    const dt = new Date(parts[0], parts[1] - 1, parts[2] + (Number(days) || 0));

    return dt.getFullYear() + '-' + String(dt.getMonth()+1).padStart(2,'0') + '-' + String(dt.getDate()).padStart(2,'0');

  }catch(e){

    return dateIsoKey();

  }

}

function buildUnifiedMicroStepperHTML(currentIdx, totalCount, itemPrefix, stepClickAttr, rightChipText){

  const total = Math.max(1, Number(totalCount) || 1);

  const cur = Math.min(Math.max(0, Number(currentIdx) || 0), total - 1);

  const prefix = itemPrefix || 'Шаг';

  // Инвариант 1.8: Скользящее 7-точечное окно фокуса при total > 8 (гарантирует ширину <= 68px без переноса строк)

  let startIdx = 0;

  let endIdx = total;

  if(total > 8){

    startIdx = Math.max(0, Math.min(cur - 3, total - 7));

    endIdx = startIdx + 7;

  }

  const dots = [];

  for(let i = startIdx; i < endIdx; i++){

    let cls = 'sub-step-dot step-micro-dot';

    if(i < cur) cls += ' done';

    else if(i === cur) cls += ' active';

    if(total > 8 && ((i === startIdx && startIdx > 0) || (i === endIdx - 1 && endIdx < total))){

      cls += ' sub-step-dot--edge';

    }

    const attrPart = stepClickAttr ? `${stepClickAttr}="${i}"` : '';

    dots.push(`<button type="button" class="${cls}" ${attrPart} title="${escapeHtmlStr(prefix + ' ' + (i + 1) + ' из ' + total)}" aria-label="${escapeHtmlStr(prefix + ' ' + (i + 1) + ' из ' + total)}"></button>`);

  }

  return `

    <div class="step-footer-stepper unified-micro-stepper" role="group" aria-label="${escapeHtmlStr(prefix + ' ' + (cur + 1) + ' из ' + total)}">

      <div class="sub-step-dots-wrap step-footer-dots" role="tablist">

        ${dots.join('')}

      </div>

      <span class="unified-stepper-label">${escapeHtmlStr(prefix)} ${cur + 1} из ${total}</span>

      ${rightChipText ? `<span class="unified-stepper-chip">${rightChipText}</span>` : `<span class="unified-stepper-chip"></span>`}

    </div>`;

}

window.buildUnifiedMicroStepperHTML = buildUnifiedMicroStepperHTML;

function buildActiveRescueScaffoldHTML(rawAnswer, rawQuestion, cardKey, explicitRescueTerm){

  if(!window.__rescueMaskRevealed) window.__rescueMaskRevealed = {};

  const isMaskOpen = !!(cardKey && window.__rescueMaskRevealed[cardKey]);

  const decodeEntities = function(str){
    return (typeof _decodeCodeEntities === 'function')
      ? _decodeCodeEntities(str)
      : String(str || '').replace(/&quot;/g, '"').replace(/&#x27;|&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  };

  const plain = decodeEntities(String(rawAnswer || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

  if(!plain){
    return '';
  }

  // Выделяем первое смысловое предложение (до 160 символов)
  const sentenceMatch = plain.match(/^(.{12,160}?[.!?])(?:\s|$)/);
  let firstSentence = sentenceMatch ? sentenceMatch[1].trim() : plain.slice(0, 140).trim();

  // Берём явный SSOT-термин rescueTerm из карточки (без эвристического перебора слов)
  let targetTerm = String(explicitRescueTerm || '').trim();
  if(!targetTerm && cardKey && typeof _resolveCardObjectByKey === 'function'){
    const cardObj = _resolveCardObjectByKey(cardKey);
    if(cardObj && typeof cardObj.rescueTerm === 'string' && cardObj.rescueTerm.trim()){
      targetTerm = cardObj.rescueTerm.trim();
    }
  }
  if(!targetTerm){
    const words = firstSentence.split(/\s+/).filter(Boolean);
    targetTerm = words[words.length - 1] || 'концепт';
  }

  const safeSentence = escapeHtmlStr(firstSentence);
  const safeTerm = escapeHtmlStr(targetTerm);
  const pillHTML = isMaskOpen
    ? `<span class="rescue-mask-pill rescue-mask-pill--revealed">✓ ${safeTerm}</span>`
    : `<button type="button" class="rescue-mask-pill" data-reveal-rescue-mask="${escapeHtmlStr(cardKey || '')}" title="Нажмите, чтобы проверить замаскированный ключевой термин">🔒 [ Вспомнить термин ]</button>`;

  let bodyWithMask = safeSentence;
  if(safeTerm && safeSentence.includes(safeTerm)){
    bodyWithMask = safeSentence.replace(safeTerm, pillHTML);
  } else {
    bodyWithMask = safeSentence + ' – ' + pillHTML;
  }

  return `
    <div class="active-rescue-box" role="region" aria-label="Активное спасение памяти">
      <div class="active-rescue-head">
        <span>🛟 Зацепка для памяти</span>
        <span>${isMaskOpen ? 'Термин открыт' : 'Попробуйте вспомнить'}</span>
      </div>
      <div class="active-rescue-body">${bodyWithMask}</div>
    </div>`;

}

window.buildActiveRescueScaffoldHTML = buildActiveRescueScaffoldHTML;

function isCardRescuePrimed(cardKey){
  return false;
}
window.isCardRescuePrimed = isCardRescuePrimed;

function resetCardsHubDeckRescueState(){
  if(typeof cardsHubState === 'undefined' || !cardsHubState) return;
  cardsHubState.repeatQueue = [];
  cardsHubState.isRepeatPhase = false;
  cardsHubState.inRescueStep = false;
  cardsHubState.nextMainCardIdx = null;
  cardsHubState.rescuedCardIndices = {};
}
window.resetCardsHubDeckRescueState = resetCardsHubDeckRescueState;

function computeRemNoteIntervals(cardKey){

  ensureExtendedState();

  const entry = (state.cardSrs && state.cardSrs[cardKey]) || null;

  const reps = entry ? (Number(entry.reps) || 0) : 0;

  const curI = entry ? (Number(entry.interval) || 0) : 0;

  const ease = entry ? (Number(entry.ease) || 2.50) : 2.50;

  const lapses = entry ? (Number(entry.lapses) || 0) : 0;

  const isIntensive = Boolean(state && state.srsIntensiveMode);

  if(isIntensive){
    // Режим «Интенсив (до скрининга)»: быстрый цикл активного повторения
    return {
      again: { days: 0, ease: Math.max(1.30, +(ease - 0.20).toFixed(2)), reps: 0, lapses: lapses + 1 },
      hard:  { days: 1, ease: Math.max(1.30, +(ease - 0.15).toFixed(2)), reps: reps + 1, lapses: lapses },
      good:  { days: reps >= 2 ? 2 : 1, ease: +ease.toFixed(2), reps: reps + 1, lapses: lapses },
      easy:  { days: reps >= 2 ? 3 : 2, ease: Math.min(3.50, +(ease + 0.15).toFixed(2)), reps: reps + 1, lapses: lapses }
    };
  }

  // Grade 1: Не знаю (С нуля) -> интервал 1 день, сброс серии, ease -0.20

  const againDays = 1;

  // Grade 2: Трудно (С трудом) -> рост интервала с коэффициентом 1.2, ease -0.15

  let hardDays;

  if(reps === 0) hardDays = 2;

  else if(reps === 1) hardDays = 2;

  else hardDays = Math.max(curI + 1, Math.round(curI * 1.2));

  // Grade 3: Хорошо (Уверенно) -> стандартная прогрессия SuperMemo-2 / FSRS

  let goodDays;

  if(reps === 0) goodDays = 3;

  else if(reps === 1) goodDays = 3;

  else goodDays = Math.max(hardDays + 1, Math.round(curI * ease));

  // Grade 4: Легко (Назубок) -> ускоренная прогрессия с бонусом

  let easyDays;

  if(reps === 0) easyDays = 7;

  else if(reps === 1) easyDays = 7;

  else easyDays = Math.max(goodDays + 2, Math.round(curI * ease * 1.35));

  return {

    again: { days: againDays, ease: Math.max(1.30, +(ease - 0.20).toFixed(2)), reps: 0, lapses: lapses + 1 },

    hard:  { days: hardDays,  ease: Math.max(1.30, +(ease - 0.15).toFixed(2)), reps: reps + 1, lapses: lapses },

    good:  { days: goodDays,  ease: +ease.toFixed(2),                         reps: reps + 1, lapses: lapses },

    easy:  { days: easyDays,  ease: Math.min(3.50, +(ease + 0.15).toFixed(2)), reps: reps + 1, lapses: lapses }

  };

}

/**
 * Исчерпывающе умная термодинамика памяти (Cognitive Memory Thermodynamics SSOT)
 * Без хардкода и искусственной кратности 5:
 * Нагрев пропорционален логарифму стабильности памяти Эббингауза ln(1 + целевой_интервал)
 * с учетом фактора извлечения qFactor и фактора зрелости карточки maturity.
 * При «Не знаю» (g=1): 0°C (полное остывание следа памяти, Mastery Learning без штрафов).
 */
function computeThermodynamicDegreeDelta(cardKeyOrInterval, grade, optReps, optEase){
  const g = Number(grade) || 3;
  if(g === 1) return 0; // Полное остывание следа памяти, но 0 штрафа

  let intervalDays = 3;
  let reps = 0;
  let ease = 2.50;

  if(typeof cardKeyOrInterval === 'number'){
    intervalDays = cardKeyOrInterval;
    reps = Number(optReps) || 0;
    ease = Number(optEase) || 2.50;
  } else if(typeof cardKeyOrInterval === 'string' && cardKeyOrInterval){
    ensureExtendedState();
    const entry = (state.cardSrs && state.cardSrs[cardKeyOrInterval]) || null;
    reps = entry ? (Number(entry.reps) || 0) : 0;
    ease = entry ? (Number(entry.ease) || 2.50) : 2.50;
    if(typeof computeRemNoteIntervals === 'function'){
      const intervals = computeRemNoteIntervals(cardKeyOrInterval);
      const gradeKey = g === 2 ? 'hard' : (g === 4 ? 'easy' : 'good');
      if(intervals && intervals[gradeKey]){
        intervalDays = intervals[gradeKey].days || 3;
      }
    }
  }

  // 1. Коэффициент качества извлечения (Retrieval Quality Factor q)
  let qFactor = 1.00;
  if(g === 2) qFactor = 0.72; // Извлечение с трудом, когнитивный шум
  else if(g === 4) qFactor = 1.38; // Мгновенное автоматическое извлечение

  // 2. Логарифмический масштаб стабильности памяти Эббингауза: ln(1 + целевой_интервал)
  const stabilityScore = Math.log(1.0 + Math.max(1.0, Number(intervalDays) || 1.0));

  // 3. Фактор зрелости карточки (Maturity Factor): теплоемкость проверенной памяти
  const maturity = Math.min(1.45, 0.90 + 0.05 * Math.min(10, reps) + 0.10 * (ease - 2.50));

  // Масштабный коэффициент k калиброван под натуральный ряд без кратности 5:
  // Для новой карточки: 3 дн (Good) -> ~3°C, 2 дн (Hard) -> ~2°C, 7 дн (Easy) -> ~6°C
  const k = 2.40;
  const rawDeg = k * qFactor * stabilityScore * maturity;

  return Math.max(1, Math.round(rawDeg));
}
window.computeThermodynamicDegreeDelta = computeThermodynamicDegreeDelta;

/**
 * Умная термодинамика консолидации конспектов (Aggregate Memory Thermodynamics)
 * Конспект — агрегатный модуль из 3-5 подтем, расчет от расписания Эббингауза [1, 3, 7, 21, 30]
 */
function computeNoteThermodynamicDelta(noteId, modeOrSuccess){
  if(modeOrSuccess === 'reset' || modeOrSuccess === 1) return 0;

  const current = (typeof getNoteSrsInfo === 'function') ? getNoteSrsInfo(noteId) : { step: 0, interval: 1, reviewCount: 1 };
  const step = current ? (Number(current.step) || 0) : 0;
  const isEasy = (modeOrSuccess === 'easy' || modeOrSuccess === 4);
  const sched = (typeof NOTE_SRS_SCHEDULE !== 'undefined') ? NOTE_SRS_SCHEDULE : [1, 3, 7, 21, 30];
  const targetStep = isEasy ? Math.min(sched.length - 1, step + 2) : Math.min(sched.length - 1, step + 1);
  const intervalDays = sched[targetStep] || 3;

  const qFactor = isEasy ? 1.38 : 1.00;
  const stabilityScore = Math.log(1.0 + Math.max(1.0, intervalDays));
  const reviewCount = current ? (Number(current.reviewCount) || 1) : 1;
  const maturity = Math.min(1.40, 0.95 + 0.05 * Math.min(6, reviewCount));
  const k = 4.80;
  const rawDeg = k * qFactor * stabilityScore * maturity;

  return Math.max(2, Math.round(rawDeg));
}
window.computeNoteThermodynamicDelta = computeNoteThermodynamicDelta;

function applyRemNoteCardRating(cardKey, grade){

  ensureExtendedState();

  if(!state.cardSrs) state.cardSrs = {};

  const g = Number(grade) || 3;

  const intervals = computeRemNoteIntervals(cardKey);

  const gradeKey = g === 1 ? 'again' : (g === 2 ? 'hard' : (g === 4 ? 'easy' : 'good'));

  const nextInfo = intervals[gradeKey];

  const today = dateIsoKey();

  const isIntensive = Boolean(state && state.srsIntensiveMode);
  const nextDueDate = addDaysToDateKey(today, nextInfo.days);
  const keepDueToday = isIntensive && g === 1;

  state.cardSrs[cardKey] = {

    reps: nextInfo.reps,

    interval: nextInfo.days,

    ease: nextInfo.ease,

    lapses: nextInfo.lapses,
    lastReview: keepDueToday ? null : today,

    dueDate: nextDueDate,

    lastGrade: g,

    reviewedAt: Date.now()

  };

  if(!window.__rescuePrimedCards) window.__rescuePrimedCards = {};

  if(window.__rescueMaskRevealed) delete window.__rescueMaskRevealed[cardKey];

  delete window.__rescuePrimedCards[cardKey];

  // Поддерживаем совместимость с cardRatings (фиксируем актуальную оценку сессии)

  state.cardRatings[cardKey] = g;

  // Авто-синхронизация reviewedDecks: если все карточки колоды уже оценены (в т.ч. через #/cards), отмечаем колоду пройденной
  try {
    const colonIdx = String(cardKey || '').indexOf(':');
    const deckIdFromKey = colonIdx > 0 ? String(cardKey).slice(0, colonIdx) : '';
    if(deckIdFromKey && typeof ALL_DECKS_COMBINED !== 'undefined' && ALL_DECKS_COMBINED[deckIdFromKey]){
      const dCards = ALL_DECKS_COMBINED[deckIdFromKey].cards || [];
      if(dCards.length > 0){
        const allCardsRated = dCards.every((_, idx) => {
          const k = deckIdFromKey + ':' + idx;
          return (Number(state.cardRatings && state.cardRatings[k]) > 0) || Boolean(state.cardSrs && state.cardSrs[k]);
        });
        if(allCardsRated){
          if(!Array.isArray(state.reviewedDecks)) state.reviewedDecks = [];
          if(!state.reviewedDecks.includes(deckIdFromKey)){
            state.reviewedDecks.push(deckIdFromKey);
          }
        }
      }
    }
  } catch(_deckSyncErr){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', _deckSyncErr); }

  // Адаптивная синхронизация очереди конспектов по результатам ответа на карточку
  if(typeof syncNoteSrsFromCardRating === 'function'){
    try {
      syncNoteSrsFromCardRating(cardKey, g);
    } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', _e); }
  }

  saveState(state);

}

function isCardLeechForNote(cardKey){
  if(!cardKey || typeof state === 'undefined' || !state.cardSrs) return false;
  const cs = state.cardSrs[cardKey];
  return Boolean(cs && (Number(cs.lapses) || 0) >= 2);
}

function hasNoteErrorTrigger(entry){
  if(!entry || typeof entry !== 'object') return false;
  const fc = Array.isArray(entry.failedCards) ? entry.failedCards : [];
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const pr = Number(entry.pressure) || 0;
  const pen = Number(entry.penaltyLevel) || 0;
  const hasLeech = fc.some(isCardLeechForNote);
  return Boolean(entry.errorTriggered || ft > 0 || pr >= 2.0 || pen > 0 || hasLeech);
}
window.hasNoteErrorTrigger = hasNoteErrorTrigger;

function buildNoteRemediationContext(noteId, noteObj){
  const empty = {
    focusSteps: [],
    errorRatio: 0,
    deckSize: 0,
    reason: '',
    failedTasksCount: 0,
    failedCardsCount: 0,
    partialCardsCount: 0
  };
  if(!noteId || typeof state === 'undefined' || !state.noteSrs) return empty;
  const entry = state.noteSrs[noteId];
  if(!entry || typeof entry !== 'object') return empty;

  const steps = (noteObj && Array.isArray(noteObj.steps)) ? noteObj.steps : [];
  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards : [];
  const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks : [];
  const savedFocus = Array.isArray(entry.focusSteps)
    ? Array.from(new Set(entry.focusSteps.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < steps.length)))
    : [];

  if(failedCards.length === 0 && partialCards.length === 0 && failedTasks.length === 0 && savedFocus.length === 0){
    return empty;
  }

  let deckSize = 0;
  try {
    const linked = (typeof findLinkedSkillAndDeckForNote === 'function') ? findLinkedSkillAndDeckForNote(noteId) : null;
    if(linked && linked.deckId && typeof ALL_DECKS_COMBINED !== 'undefined' && ALL_DECKS_COMBINED[linked.deckId]){
      deckSize = (ALL_DECKS_COMBINED[linked.deckId].cards || []).length;
    }
  } catch(_e){}
  const errorRatio = deckSize > 0
    ? Math.min(1, (failedCards.length + partialCards.length * 0.5) / deckSize)
    : (failedTasks.length > 0 ? 1 : (savedFocus.length > 0 ? 0.5 : 0));

  let reason = '';
  if(failedTasks.length > 0 && (failedCards.length > 0 || partialCards.length > 0)){
    reason = 'mixed';
  } else if(failedTasks.length > 0){
    reason = 'task';
  } else if(failedCards.length > 0 || partialCards.length > 0){
    reason = 'card';
  } else if(savedFocus.length > 0){
    reason = 'saved';
  }

  if(steps.length <= 1){
    return {
      focusSteps: steps.length === 1 ? [0] : [],
      errorRatio: errorRatio,
      deckSize: deckSize,
      reason: reason,
      failedTasksCount: failedTasks.length,
      failedCardsCount: failedCards.length,
      partialCardsCount: partialCards.length
    };
  }

  const stepWeights = new Map();
  const hardStepsSet = new Set();
  const addVote = (idx, weight, isHard) => {
    if(!Number.isInteger(idx) || idx < 0 || idx >= steps.length) return;
    stepWeights.set(idx, (stepWeights.get(idx) || 0) + weight);
    if(isHard) hardStepsSet.add(idx);
  };

  failedTasks.forEach(tid => {
    const tObj = (typeof _resolveTaskObjectById === 'function') ? _resolveTaskObjectById(tid) : null;
    if(!tObj) return;
    if(typeof selectBestNoteStepForTask === 'function'){
      const pick = selectBestNoteStepForTask(steps, tObj, { noteId });
      if(pick && Number.isInteger(pick.stepIdx) && pick.exact){
        addVote(pick.stepIdx, 5.0, true);
      }
    }
  });

  failedCards.forEach(cardKey => {
    const card = (typeof _resolveCardObjectByKey === 'function') ? _resolveCardObjectByKey(cardKey) : null;
    if(!card) return;
    const isLeech = (typeof isCardLeechForNote === 'function') && isCardLeechForNote(cardKey);
    if(typeof selectBestNoteStepForCard === 'function'){
      const pick = selectBestNoteStepForCard(steps, card, { noteId });
      if(pick && Number.isInteger(pick.stepIdx) && pick.exact){
        addVote(pick.stepIdx, isLeech ? 3.5 : 2.5, true);
      }
    }
  });

  partialCards.forEach(cardKey => {
    const card = (typeof _resolveCardObjectByKey === 'function') ? _resolveCardObjectByKey(cardKey) : null;
    if(!card) return;
    if(typeof selectBestNoteStepForCard === 'function'){
      const pick = selectBestNoteStepForCard(steps, card, { noteId });
      if(pick && Number.isInteger(pick.stepIdx) && pick.exact){
        addVote(pick.stepIdx, 1.5, false);
      }
    }
  });

  if(stepWeights.size === 0 && savedFocus.length > 0){
    savedFocus.forEach(idx => addVote(idx, 2.0, true));
  }

  let focusSteps = [];
  if(hardStepsSet.size > 0){
    // Включаем все уникальные параграфы по реальным ошибкам (задачи + карточки) без отбрасывания слабых по весу
    const combined = new Set(hardStepsSet);
    // Подмешиваем partialCards, если суммарно остаёмся в точечном режиме (< steps.length)
    Array.from(stepWeights.entries())
      .filter(p => !combined.has(p[0]))
      .sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]))
      .forEach(p => {
        if(combined.size + 1 < steps.length) combined.add(p[0]);
      });
    focusSteps = Array.from(combined).sort((a, b) => a - b);
  } else if(stepWeights.size > 0){
    focusSteps = Array.from(stepWeights.keys()).sort((a, b) => a - b);
  }

  return {
    focusSteps: focusSteps,
    errorRatio: errorRatio,
    deckSize: deckSize,
    reason: reason,
    failedTasksCount: failedTasks.length,
    failedCardsCount: failedCards.length,
    partialCardsCount: partialCards.length
  };
}
window.buildNoteRemediationContext = buildNoteRemediationContext;

function resolveSrsNoteSessionContext(curItem, curNote, isFullMode, forcedId){
  const noteObj = curNote || (curItem && curItem.noteObj) || {};
  const steps = (noteObj.steps && noteObj.steps.length > 0)
    ? noteObj.steps
    : [{ title: (curItem && curItem.title) || 'Конспект теории', html: '<p>Конспект готов к повторению.</p>' }];
  const noteId = (curItem && curItem.noteId) || forcedId || '';

  let remCtx = {
    focusSteps: [],
    errorRatio: 0,
    deckSize: 0,
    reason: '',
    failedTasksCount: 0,
    failedCardsCount: 0,
    partialCardsCount: 0
  };

  const forcedCardKey = (forcedId && typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.forcedCardKey)
    ? cardsHubState.forcedCardKey
    : null;
  if(forcedId && forcedCardKey && steps.length > 1){
    const card = (typeof _resolveCardObjectByKey === 'function') ? _resolveCardObjectByKey(forcedCardKey) : null;
    if(card && typeof selectBestNoteStepForCard === 'function'){
      const pick = selectBestNoteStepForCard(steps, card, { noteId: forcedId });
      if(pick && Number.isInteger(pick.stepIdx) && (pick.exact || pick.score > 0)){
        remCtx = {
          focusSteps: [pick.stepIdx],
          errorRatio: 0,
          deckSize: 0,
          reason: 'forced_card',
          failedTasksCount: 0,
          failedCardsCount: 0,
          partialCardsCount: 0
        };
      }
    }
  } else if(!forcedId && noteId && typeof buildNoteRemediationContext === 'function'){
    remCtx = buildNoteRemediationContext(noteId, noteObj);
  }

  const hasFocusTarget = Boolean(remCtx.focusSteps.length > 0 && remCtx.focusSteps.length < steps.length);
  const isFocusedNoteMode = Boolean(!isFullMode && hasFocusTarget);
  const activeStepIndices = isFocusedNoteMode ? remCtx.focusSteps.slice() : steps.map((_, idx) => idx);

  let rawSIdx = Math.min(Math.max(0, Number((typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.noteStepIdx) || 0)), steps.length - 1);
  if(isFocusedNoteMode && activeStepIndices.indexOf(rawSIdx) === -1){
    rawSIdx = activeStepIndices[0];
  }
  const activePos = Math.max(0, activeStepIndices.indexOf(rawSIdx));
  const prevStepIdx = activePos > 0 ? activeStepIndices[activePos - 1] : -1;
  const nextStepIdx = (activePos + 1 < activeStepIndices.length) ? activeStepIndices[activePos + 1] : -1;

  return {
    steps: steps,
    remCtx: remCtx,
    hasFocusTarget: hasFocusTarget,
    isFocusedNoteMode: isFocusedNoteMode,
    activeStepIndices: activeStepIndices,
    sIdx: rawSIdx,
    activePos: activePos,
    prevStepIdx: prevStepIdx,
    nextStepIdx: nextStepIdx,
    isLastStep: nextStepIdx < 0
  };
}
window.resolveSrsNoteSessionContext = resolveSrsNoteSessionContext;

function syncNoteSrsFromCardRating(cardKey, grade){
  if(!cardKey) return;
  const noteId = (typeof findOwnerNoteForDeckId === 'function') ? findOwnerNoteForDeckId(cardKey) : null;
  if(!noteId || typeof ALL_NOTES_COMBINED === 'undefined' || !ALL_NOTES_COMBINED[noteId]) return;

  ensureExtendedState();
  if(!state.noteSrs || typeof state.noteSrs !== 'object') state.noteSrs = {};
  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const g = Number(grade) || 3;

  // Самоисцеление при «Хорошо» (3) и «Легко» (4)
  if(g >= 3){
    const entry = state.noteSrs[noteId];
    if(!entry) return;
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.filter(k => k !== cardKey) : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.filter(k => k !== cardKey) : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;

    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.lastSignalAt = Date.now();

    const stillTriggered = (pressure >= 2.0) || failedCards.some(isCardLeechForNote) || (failedTasks.length > 0);
    if(!stillTriggered){
      entry.errorTriggered = false;
      entry.penaltyLevel = 0;
      entry.focusSteps = [];
      const fallbackDue = (typeof addDaysToDateKey === 'function')
        ? addDaysToDateKey(today, Math.max(1, Number(entry.interval) || NOTE_SRS_SCHEDULE[0]))
        : today;
      entry.dueDate = (entry.prevDueDate && entry.prevDueDate > today) ? entry.prevDueDate : fallbackDue;
      delete entry.prevDueDate;
    } else if(typeof buildNoteRemediationContext === 'function'){
      const remAfterHeal = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
      entry.focusSteps = Array.isArray(remAfterHeal.focusSteps) ? remAfterHeal.focusSteps.slice() : [];
    }
    window.__noteSrsStatsMemo = null;
    return;
  }

  if(g === 1 || g === 2){
    let entry = state.noteSrs[noteId];
    const futureDefaultDue = (typeof addDaysToDateKey === 'function')
      ? addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0])
      : today;
    if(!entry){
      entry = {
        step: 0,
        interval: NOTE_SRS_SCHEDULE[0],
        lastReview: today,
        dueDate: futureDefaultDue,
        reviewCount: 1,
        mastered: false,
        pressure: 0,
        failedCards: [],
        partialCards: [],
        failedTasks: [],
        penaltyLevel: 0,
        errorTriggered: false
      };
      state.noteSrs[noteId] = entry;
    }

    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];

    if(g === 1){
      if(!failedCards.includes(cardKey)) failedCards.push(cardKey);
      const pIdx = partialCards.indexOf(cardKey);
      if(pIdx >= 0) partialCards.splice(pIdx, 1);
    } else {
      if(!failedCards.includes(cardKey) && !partialCards.includes(cardKey)){
        partialCards.push(cardKey);
      }
    }

    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.lastSignalAt = Date.now();

    const isLeech = (g === 1 && isCardLeechForNote(cardKey)) || failedCards.some(isCardLeechForNote);
    const shouldTrigger = (pressure >= 2.0) || isLeech || (failedTasks.length > 0);
    if(shouldTrigger){
      if(!entry.errorTriggered && entry.dueDate && entry.dueDate > today){
        entry.prevDueDate = entry.dueDate;
      }
      const prevPenalty = Number(entry.penaltyLevel) || 0;
      if(pressure >= 2.5 || failedTasks.length > 0){
        if(prevPenalty < 2){
          entry.step = 0;
          entry.interval = NOTE_SRS_SCHEDULE[0];
          entry.penaltyLevel = 2;
        }
      } else if(prevPenalty < 1){
        const curStep = Math.min(Math.max(0, Number(entry.step) || 0), NOTE_SRS_SCHEDULE.length - 1);
        entry.step = Math.max(0, curStep - 1);
        entry.interval = NOTE_SRS_SCHEDULE[entry.step];
        entry.penaltyLevel = 1;
      }
      entry.errorTriggered = true;
      entry.dueDate = today;
      entry.mastered = false;
      if(typeof buildNoteRemediationContext === 'function'){
        const remAfterCard = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
        entry.focusSteps = Array.isArray(remAfterCard.focusSteps) ? remAfterCard.focusSteps.slice() : [];
      }
    }
    window.__noteSrsStatsMemo = null;
    return;
  }
}
window.syncNoteSrsFromCardRating = syncNoteSrsFromCardRating;

function syncNoteSrsFromTaskFailure(taskId, opts){
  if(taskId === null || typeof taskId === 'undefined') return;
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = (typeof _resolveTaskObjectById === 'function')
    ? _resolveTaskObjectById(taskId)
    : ((typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID) ? IDE_TASKS_BY_ID[Number(taskId)] : null);
  const skId = String(o.skillId || (tObj && tObj.skillId) || '').trim();
  const sk = (skId && typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[skId]) ? PY_SKILLS_BY_ID[skId] : null;
  let noteId = '';
  if(tObj && tObj.noteId && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[tObj.noteId]){
    noteId = tObj.noteId;
  }
  if(!noteId && sk && typeof findOwnerNoteForTask === 'function'){
    noteId = findOwnerNoteForTask(taskId, sk) || '';
  }
  if(!noteId && typeof getTaskCanonicalNoteId === 'function'){
    noteId = getTaskCanonicalNoteId(tObj, o.noteId || '') || '';
  }
  if(!noteId || typeof ALL_NOTES_COMBINED === 'undefined' || !ALL_NOTES_COMBINED[noteId]) return;

  ensureExtendedState();
  if(!state.noteSrs || typeof state.noteSrs !== 'object') state.noteSrs = {};
  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  let entry = state.noteSrs[noteId];
  if(!entry){
    entry = {
      step: 0,
      interval: NOTE_SRS_SCHEDULE[0],
      lastReview: today,
      dueDate: today,
      reviewCount: 1,
      mastered: false,
      pressure: 0,
      failedCards: [],
      partialCards: [],
      failedTasks: [],
      penaltyLevel: 0,
      errorTriggered: true
    };
    state.noteSrs[noteId] = entry;
  }

  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
  const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
  if(!failedTasks.includes(tidStr)) failedTasks.push(tidStr);

  const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
  entry.failedCards = failedCards;
  entry.partialCards = partialCards;
  entry.failedTasks = failedTasks;
  entry.pressure = pressure;
  if(!entry.errorTriggered && entry.dueDate && entry.dueDate > today){
    entry.prevDueDate = entry.dueDate;
  }
  entry.errorTriggered = true;
  entry.dueDate = today;
  entry.mastered = false;
  entry.lastSignalAt = Date.now();

  const prevPenalty = Number(entry.penaltyLevel) || 0;
  if(pressure >= 2.0){
    if(prevPenalty < 2){
      entry.step = 0;
      entry.interval = NOTE_SRS_SCHEDULE[0];
      entry.penaltyLevel = 2;
    }
  } else if(prevPenalty < 1){
    const curStep = Math.min(Math.max(0, Number(entry.step) || 0), NOTE_SRS_SCHEDULE.length - 1);
    entry.step = Math.max(0, curStep - 1);
    entry.interval = NOTE_SRS_SCHEDULE[entry.step];
    entry.penaltyLevel = 1;
  }
  if(typeof buildNoteRemediationContext === 'function'){
    const remAfterTask = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
    entry.focusSteps = Array.isArray(remAfterTask.focusSteps) ? remAfterTask.focusSteps.slice() : [];
  }
  window.__noteSrsStatsMemo = null;
}
window.syncNoteSrsFromTaskFailure = syncNoteSrsFromTaskFailure;

function healNoteSrsFromTaskSuccess(taskId, opts){
  if(taskId === null || typeof taskId === 'undefined') return;
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = (typeof _resolveTaskObjectById === 'function') ? _resolveTaskObjectById(taskId) : null;
  const skId = String(o.skillId || (tObj && tObj.skillId) || '').trim();
  const sk = (skId && typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[skId]) ? PY_SKILLS_BY_ID[skId] : null;
  let noteId = '';
  if(tObj && tObj.noteId && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[tObj.noteId]){
    noteId = tObj.noteId;
  }
  if(!noteId && sk && typeof findOwnerNoteForTask === 'function'){
    noteId = findOwnerNoteForTask(taskId, sk) || '';
  }
  if(!noteId && typeof getTaskCanonicalNoteId === 'function'){
    noteId = getTaskCanonicalNoteId(tObj, o.noteId || '') || '';
  }
  if(!noteId || typeof state === 'undefined' || !state.noteSrs || !state.noteSrs[noteId]) return;

  const entry = state.noteSrs[noteId];
  const prevFailedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks : [];
  if(!prevFailedTasks.includes(tidStr)) return;

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
  const failedTasks = prevFailedTasks.filter(id => String(id) !== tidStr);
  const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;

  entry.failedTasks = failedTasks;
  entry.pressure = pressure;
  entry.lastSignalAt = Date.now();

  const stillTriggered = (pressure >= 2.0) || failedCards.some(isCardLeechForNote) || (failedTasks.length > 0);
  if(!stillTriggered){
    entry.errorTriggered = false;
    entry.penaltyLevel = 0;
    entry.focusSteps = [];
    const fallbackDue = (typeof addDaysToDateKey === 'function')
      ? addDaysToDateKey(today, Math.max(1, Number(entry.interval) || NOTE_SRS_SCHEDULE[0]))
      : today;
    entry.dueDate = (entry.prevDueDate && entry.prevDueDate > today) ? entry.prevDueDate : fallbackDue;
    delete entry.prevDueDate;
  } else if(typeof buildNoteRemediationContext === 'function' && typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[noteId]){
    const remAfterTaskHeal = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
    entry.focusSteps = Array.isArray(remAfterTaskHeal.focusSteps) ? remAfterTaskHeal.focusSteps.slice() : [];
  }
  window.__noteSrsStatsMemo = null;
}
window.healNoteSrsFromTaskSuccess = healNoteSrsFromTaskSuccess;

function findOwnerSkillForNoteId(noteId){
  if(!noteId) return null;
  if(typeof PY_SKILLS_BY_ID !== 'undefined'){
    for(const sid in PY_SKILLS_BY_ID){
      const sk = PY_SKILLS_BY_ID[sid];
      if(sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId)){
        return sk;
      }
    }
  }
  if(typeof ALL_UNITS_COMBINED !== 'undefined' && Array.isArray(ALL_UNITS_COMBINED)){
    for(let i = 0; i < ALL_UNITS_COMBINED.length; i++){
      const u = ALL_UNITS_COMBINED[i];
      if(!u || !Array.isArray(u.skills)) continue;
      for(let j = 0; j < u.skills.length; j++){
        const sk = u.skills[j];
        if(sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId)){
          return sk;
        }
      }
    }
  }
  return null;
}
window.findOwnerSkillForNoteId = findOwnerSkillForNoteId;

function findLinkedSkillAndDeckForNote(noteId){

  let foundSkill = (typeof findOwnerSkillForNoteId === 'function') ? findOwnerSkillForNoteId(noteId) : null;

  let foundDeckId = null;

  if(!foundSkill && typeof ALL_PY_SKILLS !== 'undefined'){

    foundSkill = ALL_PY_SKILLS.find(sk => Array.isArray(sk.kIds) && sk.kIds.includes(noteId)) || null;

  }

  if(typeof CANONICAL_NOTE_DECKS_MAP !== 'undefined' && CANONICAL_NOTE_DECKS_MAP[noteId] && CANONICAL_NOTE_DECKS_MAP[noteId].length > 0){

    const canonDecks = CANONICAL_NOTE_DECKS_MAP[noteId];
    const skillFids = (foundSkill && Array.isArray(foundSkill.fIds)) ? foundSkill.fIds : null;
    foundDeckId = (skillFids && canonDecks.find(fid => skillFids.includes(fid))) || canonDecks[0];

  } else if(foundSkill && Array.isArray(foundSkill.fIds) && foundSkill.fIds.length > 0){

    const kIdx = Math.max(0, foundSkill.kIds.indexOf(noteId));

    foundDeckId = foundSkill.fIds[Math.min(foundSkill.fIds.length - 1, kIdx)];

  }

  return { skill: foundSkill, deckId: foundDeckId };

}

function viewNotesSrsHub(noteSrsStats){

  const stats = noteSrsStats || getNoteSpacedRepetitionStats();

  const srsGlobalStats = getSpacedRepetitionStats();

  const dueQueue = (stats.dueNotes || []).filter(item => item && isNoteAllowedInSrsQueue(item.noteId));

  const forcedId = cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId] ? cardsHubState.forcedNoteId : null;
  const allowedForcedId = forcedId;

  const activeQueue = allowedForcedId
    ? [Object.assign({}, getNoteSrsInfo(allowedForcedId) || { noteId: allowedForcedId, step: 0, interval: 1, nextInterval: 3, jumpInterval: 7, isDue: true }, {
        title: (ALL_NOTES_COMBINED[allowedForcedId].title || allowedForcedId).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim(),
        noteObj: ALL_NOTES_COMBINED[allowedForcedId]
      })]
    : dueQueue;
  const qLen = activeQueue.length;

  if(typeof cardsHubState.notePos !== 'number') cardsHubState.notePos = 0;

  const notePos = allowedForcedId ? 0 : Math.min(cardsHubState.notePos, Math.max(0, qLen - 1));

  const curItem = (qLen > 0 && notePos < qLen) ? activeQueue[notePos] : null;

  const isFullMode = !!cardsHubState.noteFullMode;

  const curNote = (curItem && curItem.noteObj) ? curItem.noteObj : {};

  const cleanTitle = (curItem && curItem.title) ? curItem.title : 'Конспект теории';

  const sessionCtx = (curItem && typeof resolveSrsNoteSessionContext === 'function')
    ? resolveSrsNoteSessionContext(curItem, curNote, isFullMode, forcedId)
    : {
        steps: (curNote.steps && curNote.steps.length > 0) ? curNote.steps : [{ title: cleanTitle, html: '<p>Конспект готов к повторению.</p>' }],
        remCtx: { focusSteps: [], errorRatio: 0, deckSize: 0, reason: '' },
        hasFocusTarget: false,
        isFocusedNoteMode: false,
        activeStepIndices: [0],
        sIdx: 0,
        activePos: 0,
        prevStepIdx: -1,
        nextStepIdx: -1,
        isLastStep: true
      };

  const curIntervalDays = curItem ? (NOTE_SRS_SCHEDULE[Math.min(curItem.step || 0, NOTE_SRS_SCHEDULE.length - 1)] || 1) : null;

  const headerBarHTML = (typeof buildSrsHeaderBarHTML === 'function')

    ? buildSrsHeaderBarHTML('notes', srsGlobalStats.dueTodayCardsCount || 0, stats.dueCount || 0, { current: notePos, total: qLen, isForced: !!forcedId, intervalDays: curIntervalDays, isFullMode: isFullMode, hasFocusTarget: sessionCtx.hasFocusTarget })

    : buildSrsFlowTabsHTML('notes', srsGlobalStats.dueTodayCardsCount || 0, stats.dueCount || 0);

  if(qLen === 0 || notePos >= qLen){

    const nextSrsAfterNotes = (typeof getNextSrsStream === 'function') ? getNextSrsStream('notes') : null;
    const notesDonePrimaryHref = nextSrsAfterNotes ? nextSrsAfterNotes.href : '#/path';
    const notesDonePrimaryText = nextSrsAfterNotes ? nextSrsAfterNotes.nextLabel : 'К следующему уроку на Пути';

    return `

    <div class="container cards-hub-container" style="padding-bottom:60px;max-width:700px;margin:0 auto;">

      ${headerBarHTML}


      <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:20px;padding:44px 28px;text-align:center;border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.24)' : 'rgba(255,255,255,0.14)'};border-radius:28px;background:${isLightThemeActive() ? 'linear-gradient(155deg, #ffffff 0%, #f5f3ff 100%)' : 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(15,23,42,0.85) 50%, rgba(255,255,255,0.02) 100%)'};box-shadow:${isLightThemeActive() ? '0 18px 42px rgba(15,23,42,0.08)' : 'inset 0 1.5px 0 rgba(255,255,255,0.22),0 24px 64px -12px rgba(0,0,0,0.7),0 0 40px -10px rgba(16,185,129,0.25)'};backdrop-filter:blur(36px);position:relative;overflow:hidden;">

        <div style="font-size:3.4rem;margin-bottom:12px;animation:pulseGentle 3.6s ease-in-out infinite;display:inline-block;filter:drop-shadow(0 0 14px ${isLightThemeActive() ? 'rgba(124,58,237,0.32)' : 'rgba(16,185,129,0.45)'});">✨</div>

        <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLightThemeActive() ? '#5b21b6' : '#34d399'};font-size:0.75rem;font-weight:700;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.06em;">Точечный разбор ошибок</div>

        <h2 style="font-size:1.45rem;font-weight:800;color:var(--ink);margin:0 0 10px;">Параграфов на разбор ошибок нет</h2>

        <p style="font-size:0.92rem;color:var(--ink-muted);max-width:520px;margin:0 auto 24px;line-height:1.6;">

          Конспекты не повторяются целиком по таймеру – сюда автоматически попадают только конкретные параграфы по ошибкам в карточках или задачах.

        </p>

        <div style="display:flex;gap:10px;justify-content:center;margin-bottom:24px;flex-wrap:wrap;">

          <span class="cocoon-pill">📖 Прочитано: <b>${stats.totalRead || 0} консп.</b></span>

          <span class="cocoon-pill">🔥 Стрик: <b>${state.streak || 1} дн</b></span>

        </div>

        <div style="display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;">

          <a href="${notesDonePrimaryHref}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" style="max-width:340px;text-decoration:none;">${escapeHtmlStr(notesDonePrimaryText)}</a>

          <a href="#/srs" class="btn btn-ghost srs-notes-btn" style="padding:12px 20px;border-radius:12px;font-weight:600;font-size:0.86rem;text-decoration:none;display:inline-flex;align-items:center;gap:6px;">К плану на день</a>

        </div>

      </div>

    </div>`;

  }

  const steps = sessionCtx.steps;
  const remCtx = sessionCtx.remCtx;
  const hasFocusTarget = sessionCtx.hasFocusTarget;
  const isFocusedNoteMode = sessionCtx.isFocusedNoteMode;
  const activeStepIndices = sessionCtx.activeStepIndices;
  const focusNoteIdentity = (forcedId && cardsHubState.forcedCardKey) ? `${forcedId}:${cardsHubState.forcedCardKey}` : curItem.noteId;
  if(isFocusedNoteMode && (cardsHubState._autoFocusedNoteId !== focusNoteIdentity || activeStepIndices.indexOf(Number(cardsHubState.noteStepIdx)) === -1)){
    cardsHubState._autoFocusedNoteId = focusNoteIdentity;
    cardsHubState.noteStepIdx = activeStepIndices[0];
    cardsHubState.noteChunkIdx = 0;
    cardsHubState.noteCompleted = false;
  }
  const sIdx = isFocusedNoteMode
    ? (activeStepIndices.indexOf(Number(cardsHubState.noteStepIdx)) !== -1 ? Number(cardsHubState.noteStepIdx) : activeStepIndices[0])
    : Math.min(Math.max(0, Number(cardsHubState.noteStepIdx) || 0), steps.length - 1);
  const curStep = steps[sIdx] || steps[0];
  const activePos = Math.max(0, activeStepIndices.indexOf(sIdx));
  const nextFocusStepIdx = (activePos + 1 < activeStepIndices.length) ? activeStepIndices[activePos + 1] : -1;

  const ladderHTML = NOTE_SRS_SCHEDULE.map((days, idx) => {
    let cls = 'm-bead';
    let title = `Ступень ${idx + 1}: интервал ${days} дн`;
    let textStyle = 'font-size:0.72rem;font-weight:500;font-family:var(--font-m);line-height:1;';
    if(idx < curItem.step) {
      cls += ' done';
      textStyle = 'font-size:0.72rem;font-weight:600;font-family:var(--font-m);line-height:1;';
    } else if(idx === curItem.step) {
      cls += curItem.isDue ? ' current active-due' : ' current';
      title += ' (текущая ступень)';
      textStyle = 'padding:2px 7px;border-radius:6px;font-size:0.74rem;font-weight:700;font-family:var(--font-m);line-height:1;';
    }
    return `<span class="${cls}" style="${textStyle}" title="${title}">${days}д</span>`;
  }).join('<span class="m-bead-sep" style="font-size:0.68rem;margin:0 3px;">→</span>');

  const linkedInfo = findLinkedSkillAndDeckForNote(curItem.noteId);
  const linkedSkill = linkedInfo.skill;
  const linkedDeckId = linkedInfo.deckId;
  const linkedTrack = linkedSkill ? getTrackForSkill(linkedSkill.id) : null;
  const rawTrackTitle = (linkedTrack && (linkedTrack.title || linkedTrack.name)) || 'Python Core';
  let cleanTrackTitle = rawTrackTitle
    .replace(/^[^\wА-Яа-яЁё]+/g, '')
    .replace(/^(?:Матрица|Карта)\s+(?:Мастерства\s+)?/i, '')
    .replace(/^Мастерства\s+/i, '')
    .replace(/^Матрица\s*/i, '')
    .trim();
  if(!cleanTrackTitle || cleanTrackTitle.toLowerCase() === 'python'){
    cleanTrackTitle = 'Python Core';
  }

  const rawTopicTitle = (linkedSkill && linkedSkill.title) || (cleanTitle.split(/[:·•\-]/)[0] || cleanTitle);
  const topicTitle = rawTopicTitle
    .replace(/^К-\d+\s*[:·•\-]/i, '')
    .replace(/^[🗺️🐍🚀⚙️🌐📊]+\s*/, '')
    .replace(/\s*\([^)]*\)\s*$/, '')
    .trim();

  const linkedUnit = (linkedSkill && typeof ALL_UNITS_COMBINED !== 'undefined')
    ? (ALL_UNITS_COMBINED.find(u => u.id === linkedSkill.unitId) || (linkedSkill.unitId ? { id: linkedSkill.unitId, title: linkedSkill.unitTitle || linkedSkill.title } : null))
    : null;
  const rawLessonTitle = (linkedUnit && (linkedUnit.title || linkedUnit.name)) || (linkedSkill && (linkedSkill.unitTitle || linkedSkill.title)) || rawTopicTitle;
  const cleanLessonTitle = (typeof cleanUnitTitle === 'function')
    ? cleanUnitTitle(linkedUnit ? linkedUnit.id : null, rawLessonTitle)
    : rawLessonTitle.replace(/^(?:Юнит|Урок|Модуль)\s+[\d.]+\s*[:·•\-–—]?\s*/i, '').trim();
  const displayLessonTitle = cleanLessonTitle || topicTitle;

  const effTier = (linkedSkill && typeof getEffectiveSkillTier === 'function')
    ? getEffectiveSkillTier(linkedSkill.id)
    : (linkedUnit && linkedUnit.tier ? linkedUnit.tier : (linkedSkill && linkedSkill.tier ? linkedSkill.tier : 1));
  const echMeta = getEchelonMeta(effTier);
  const echelonLabel = `Эшелон ${effTier}`;
  const skillBreadcrumbTitle = (topicTitle.split(/[:·•–—]/)[0] || topicTitle).trim();

  const decorateFn = (typeof decorateCodeBlocksWithRunBtn === 'function') ? decorateCodeBlocksWithRunBtn : (h => h);

  const cleanStepTitle = (curStep.title || ('Шаг ' + (sIdx + 1))).replace(/^К-\d+\s*[:·•\-]/i, '').replace(/[✦✧★]/g, '').trim();
  const pureStepTitle = cleanStepTitle.replace(/^\d+[\.\)\s\-·•]+\s*/, '').trim();

  const chunks = (typeof getStepChunks === 'function')
    ? getStepChunks(curStep, pureStepTitle)
    : (typeof splitStepHtmlIntoChunks === 'function' ? splitStepHtmlIntoChunks(curStep.html || '', pureStepTitle) : [curStep.html || '']);
  const totalChunks = Math.max(1, chunks.length);
  const curChunkIdx = Math.min(Math.max(0, Number(cardsHubState.noteChunkIdx) || 0), totalChunks - 1);
  const hasMoreChunks = (curChunkIdx + 1 < totalChunks);

  const isLastStep = isFocusedNoteMode ? (nextFocusStepIdx < 0) : (sIdx + 1 >= steps.length);
  const isCompleted = isFullMode || (Boolean(cardsHubState.noteCompleted) && isLastStep);
  const progressPct = isCompleted ? 100 : Math.max(10, Math.min(100, Math.round(((sIdx + 1) / steps.length) * 100)));
  const canGoBack = (curChunkIdx > 0 || sIdx > 0);

  let actionAreaHTML = '';

  if(isCompleted){

    actionAreaHTML = `
      <div class="finish-rating-panel" style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:480px;margin:0 auto;">
        <div class="fc-rate-row note-rate-row rating-buttons-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;">
          <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again" data-srs-note-reset="${curItem.noteId}" style="min-height:44px;border-radius:12px;padding:6px 10px;border:1px solid #d9435e;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .18s ease;">
            <span class="srs-btn-title rate-label" style="font-size:0.88rem;font-weight:700;line-height:1;">Сложно</span>
          </button>
          <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good" data-srs-note-pass="${curItem.noteId}" style="min-height:44px;border-radius:12px;padding:6px 10px;border:1px solid #2ea77d;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .18s ease;">
            <span class="srs-btn-title rate-label" style="font-size:0.88rem;font-weight:700;line-height:1;">Нормально</span>
          </button>
          <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy" data-srs-note-easy="${curItem.noteId}" style="min-height:44px;border-radius:12px;padding:6px 10px;border:1px solid ${isLightThemeActive() ? '#7c3aed' : '#1fa3c7'};display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .18s ease;">
            <span class="srs-btn-title rate-label" style="font-size:0.88rem;font-weight:700;line-height:1;">Легко</span>
          </button>
        </div>
      </div>
    `;

  } else {

    let finishBtnAttr = '';
    let finishBtnText = 'Дальше';
    if(hasMoreChunks){
      finishBtnAttr = 'data-srs-note-chunk-more="1"';
      finishBtnText = 'Дальше';
    } else if(!isLastStep){
      const targetNextStep = isFocusedNoteMode ? nextFocusStepIdx : (sIdx + 1);
      finishBtnAttr = `data-srs-note-next-step="${targetNextStep}"`;
      finishBtnText = isFocusedNoteMode ? 'К следующему параграфу' : 'Следующий шаг';
    } else {
      finishBtnAttr = 'data-srs-note-finish="1"';
      finishBtnText = 'Дальше';
    }

    const srsChunkBeadsRowHTML = (!isFullMode && typeof buildDockQuantaRowHTML === 'function' && typeof buildSrsNoteChunkBeadsHTML === 'function')
      ? buildDockQuantaRowHTML({
          id: 'srs-note-quanta-beads',
          ariaLabel: `Часть ${curChunkIdx + 1} из ${totalChunks}`,
          beadsHTML: buildSrsNoteChunkBeadsHTML(curChunkIdx, totalChunks)
        })
      : '';

    actionAreaHTML = `
      <div class="srs-dock-action-wrapper" style="display:flex;flex-direction:column;align-items:center;width:100%;max-width:480px;margin:0 auto;">
        ${srsChunkBeadsRowHTML}
        <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single" style="height:48px;border-radius:10px;font-size:0.96rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;letter-spacing:0.01em;" ${finishBtnAttr}>
          <span>${finishBtnText}</span>
        </button>
      </div>
    `;

  }

  const canGoBackInCard = (!cardsHubState.noteCompleted && sIdx > 0);

  const titleRawText = (!isFullMode ? (pureStepTitle || cleanTitle) : cleanTitle).trim();

  const titleFormattedHTML = `<span style="color:var(--ink);font-weight:700;letter-spacing:-0.015em;">${typeof formatRichInlineText === 'function' ? formatRichInlineText(titleRawText) : escapeHtmlStr(titleRawText)}</span>`;

  const hasDistinctStepTitle = (!isFullMode && steps.length > 1 && pureStepTitle && pureStepTitle !== cleanTitle);

  const noteShieldSvg = '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const focusReasonText = (function(){
    if(remCtx.reason === 'task') return 'после ошибки в задаче';
    if(remCtx.reason === 'card') return remCtx.failedCardsCount > 1 ? 'после ошибок в карточках' : 'после ошибки в карточке';
    if(remCtx.reason === 'mixed') return 'после ошибок в карточках и задачах';
    if(remCtx.reason === 'forced_card') return 'по текущей карточке';
    return 'целевой параграф';
  })();
  const focusMetaStripHTML = hasFocusTarget ? `
        <div class="srs-note-focus-strip" data-srs-focus-mode="${isFocusedNoteMode ? 'paragraph' : 'full'}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:2px 0 10px;">
          <span class="ide-note-focus-badge" style="margin-left:0;">
            ${isFocusedNoteMode
              ? `Параграф ${sIdx + 1} из ${steps.length}${activeStepIndices.length > 1 ? ` · ${activePos + 1} из ${activeStepIndices.length}` : ''} · ${focusReasonText}`
              : `Весь конспект · нужный параграф отмечен ниже`}
          </span>
          <button type="button" class="btn btn-ghost srs-note-toggle-scope-btn" data-srs-note-toggle-full style="padding:3px 9px;min-height:26px;border-radius:8px;font-size:0.72rem;font-weight:600;color:var(--ink-muted);background:transparent;border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.10)'};cursor:pointer;white-space:nowrap;">
            ${isFocusedNoteMode ? 'Весь конспект' : 'Только нужный параграф'}
          </button>
        </div>` : '';
  return `

  <div class="container srs-notes-container" style="max-width:760px;margin:0 auto;width:100%;box-sizing:border-box;">

    ${headerBarHTML}

    <!-- Уровень 2: Чистые центрированные парящие бусины шагов конспекта (в фокус-режиме только целевые параграфы, скрыты в Full Mode) -->
    ${!isFullMode ? (() => {
      const displayIndices = activeStepIndices.length > 0 ? activeStepIndices : [0];
      const totalSrsSteps = Math.max(1, displayIndices.length);
      const curSrsPos = Math.min(Math.max(0, activePos), totalSrsSteps - 1);
      let startPos = 0;
      let endPos = totalSrsSteps;
      if(totalSrsSteps > 8){
        startPos = Math.max(0, Math.min(curSrsPos - 3, totalSrsSteps - 7));
        endPos = startPos + 7;
      }
      const noteKey = (curItem && curItem.noteId) ? curItem.noteId : ((cardsHubState && cardsHubState.forcedNoteId) || 'note');
      const beadsHTML = [];
      for(let pos = startPos; pos < endPos; pos++){
        const idx = displayIndices[pos];
        let cls = 'dot-jewel';
        const isNoteStepDone = Boolean(
          (cardsHubState && cardsHubState.reviewedNoteSteps && cardsHubState.reviewedNoteSteps[`${noteKey}:${idx}`]) ||
          (!isFocusedNoteMode && state.completedNoteSteps && state.completedNoteSteps[`${noteKey}:${idx}`]) ||
          (pos < curSrsPos)
        );
        if(isNoteStepDone) cls += ' done bead-done rating-easy';
        else cls += ' future bead-future';
        if(idx === sIdx) cls += ' active bead-active-leading';

        const isEdge = (totalSrsSteps > 8 && ((pos === startPos && startPos > 0) || (pos === endPos - 1 && endPos < totalSrsSteps)));
        if(isEdge) cls += ' dot-jewel--edge';

        const st = steps[idx] || {};
        const stTitle = (st.pureTitle || st.title || ('Шаг ' + (idx + 1))).replace(/^К-\d+\s*[:·•\-]/i, '').replace(/`([^`]*)`/g, '$1').replace(/\$([^$]*)\$/g, '$1').trim();
        beadsHTML.push(`<span class="${cls}" data-srs-note-step="${idx}" role="button" tabindex="0" title="${escapeHtmlStr(stTitle)}"></span>`);
      }
      return `
        <div class="srs-deck-beads-bar srs-beads-pure-floating" style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0 auto 16px;padding:0;background:transparent;border:none;box-shadow:none;width:100%;">
          <div class="srs-beads-necklace fc-beads-necklace" style="display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto;padding:2px 0;background:transparent;border:none;box-shadow:none;">
            ${beadsHTML.join('')}
          </div>
        </div>
      `;
    })() : ''}
    <!-- Уровень 3: Контент конспекта (бесшовный внутри внешней плашки) -->

    <main class="srs-card-stage" style="margin-top:0;perspective:none;margin-bottom:0;width:100%;max-width:760px;margin-left:auto;margin-right:auto;">

      <div class="srs-note-card">

        

        <!-- Верхняя строка: лаконичный слэш-путь (🛡️ Эшелон / Название темы) слева, компактный интервал и кнопка возврата справа -->

        <div class="srs-note-top-row" style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;padding-bottom:0;border-bottom:none;width:100%;box-sizing:border-box;">

          <nav class="srs-note-breadcrumbs" aria-label="Путь конспекта" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;flex:1 1 auto;font-family:var(--font-b, 'Onest', sans-serif);font-size:0.78rem;line-height:1.4;white-space:normal;overflow:visible;letter-spacing:-0.01em;margin:0;padding:0;">
            <a href="#/path" class="srs-breadcrumb-track" title="К юнитам" style="display:inline-flex;align-items:center;gap:6px;color:var(--ink, #f8fafc);font-weight:700;font-size:0.78rem;font-family:var(--font-b, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:nowrap;flex-shrink:0;">${noteShieldSvg}<span>${escapeHtmlStr(echelonLabel)}</span></a>
            <span class="srs-breadcrumb-sep" style="color:var(--ink-muted);opacity:0.45;font-size:0.72rem;margin:0 4px;user-select:none;font-family:var(--font-b, 'Onest', sans-serif);white-space:nowrap;flex-shrink:0;">/</span>
            ${(displayLessonTitle && displayLessonTitle !== cleanTitle) ? `
              <a href="#/path" class="srs-breadcrumb-topic" style="color:var(--ink, #f8fafc);font-weight:700;font-size:0.78rem;font-family:var(--font-b, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:nowrap;flex-shrink:0;" title="К юнитам: ${escapeHtmlStr(displayLessonTitle)}">${escapeHtmlStr(displayLessonTitle)}</a>
              <span class="srs-breadcrumb-sep" style="color:var(--ink-muted);opacity:0.45;font-size:0.72rem;margin:0 4px;user-select:none;font-family:var(--font-b, 'Onest', sans-serif);white-space:nowrap;flex-shrink:0;">/</span>
            ` : ''}
            <span class="srs-breadcrumb-skill" style="color:var(--emerald);font-weight:700;font-size:0.78rem;font-family:var(--font-b, 'Onest', sans-serif);letter-spacing:-0.01em;white-space:normal;overflow:visible;line-height:1.35;" title="${escapeHtmlStr(cleanTitle)}">${escapeHtmlStr(cleanTitle.split(/[:·•–—]/)[0].trim() || cleanTitle)}</span>
          </nav>

          ${forcedId ? `
          <div class="srs-top-right-group" style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0;">
            <button type="button" class="btn btn-ghost srs-return-to-card-btn" data-srs-exit-force-note style="display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px;border-radius:8px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.11)' : 'rgba(16,185,129,0.14)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.34)' : 'rgba(16,185,129,0.35)'};color:${isLightThemeActive() ? '#5b21b6' : '#34d399'};font-size:0.72rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .15s ease;" title="Вернуться к текущей карточке">← К карточке</button>
          </div>
        ` : ''}

        </div>

        ${focusMetaStripHTML}

        <h2 class="srs-note-step-title" style="margin:8px 0 16px 0;">

          ${titleFormattedHTML}

        </h2>

        <!-- Чистый холст текста конспекта: пошаговая подача квантов подтемы (Вариант Б: Zen-фокус на 1 кванте) -->

        <div class="note-canvas-body" id="srs-note-text" style="color:var(--ink);font-size:0.94rem;line-height:1.7;">

          ${isFullMode ? `

            <div class="note-review-body" style="line-height:1.7;font-size:0.94rem;color:var(--ink);">

              ${steps.map((st, i) => {

                const sTitle = (st.title || '').replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

                let sHtml = decorateFn(st.html || '');

                const sTitleNorm = (typeof normalizeHeadingForCompare === 'function') ? normalizeHeadingForCompare(sTitle) : sTitle.toLowerCase();

                if(sTitleNorm){

                  sHtml = sHtml.replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i, (m, inner) => {

                    const plain = (typeof normalizeHeadingForCompare === 'function') ? normalizeHeadingForCompare(inner) : inner.replace(/<[^>]+>/g, '').trim().toLowerCase();

                    if(plain && (plain === sTitleNorm || plain.includes(sTitleNorm) || sTitleNorm.includes(plain) || (Math.min(plain.length, sTitleNorm.length) >= 4 && plain.slice(0, 15) === sTitleNorm.slice(0, 15)))) return '';

                    return m;

                  }).trim();

                }

                const isFocusStepInFull = Array.isArray(remCtx.focusSteps) && remCtx.focusSteps.includes(i);

                return `

                <div class="${isFocusStepInFull ? 'ide-note-focus-step' : ''}" style="margin-bottom:18px;padding-bottom:14px;${i < steps.length - 1 ? 'border-bottom:1px dashed rgba(255,255,255,0.08);' : ''}">

                  ${sTitle ? `<h4 style="font-size:1.05rem;font-weight:700;color:var(--ink-soft, #cbd5e1);margin:0 0 10px;line-height:1.35;">${(typeof formatRichInlineText === 'function' ? formatRichInlineText(sTitle.replace(/^[✦✧★\s]+/g, '').replace(/[✦✧★]/g, '').trim()) : escapeHtmlStr(sTitle.replace(/^[✦✧★\s]+/g, '').replace(/[✦✧★]/g, '').trim()))}${isFocusStepInFull ? '<span class="ide-note-focus-badge">Нужный параграф</span>' : ''}</h4>` : ''}

                  <div class="lesson-theory" style="font-size:0.94rem;line-height:1.7;">${sHtml}</div>

                </div>`;

              }).join('')}

            </div>

          ` : `

            <div class="scroll-feed feed-container" id="srs-note-feed" style="min-height:auto;display:flex;flex-direction:column;justify-content:flex-start;overflow:visible;">
              ${chunks.slice(0, curChunkIdx + 1).map((ch, ci) => `
                <div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory" data-chunk-idx="${ci}" style="overflow:visible;">${decorateFn(ch || '')}</div>
              `).join('')}
            </div>

          `}

        </div>

      </div>

    </main>

    <!-- Уровень 4: Док действий внутри единой ауры (в потоке на десктопе, fixed на <=640px) -->
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${actionAreaHTML}
    </footer>

  </div>`;

}

// ================= NOTE SPACED REPETITION ENGINE (SRS 1/3/7/21/30) =================

const NOTE_SRS_SCHEDULE = [1, 3, 7, 21, 30]; // Фиксированный график повторения конспектов в днях

function getNoteSrsInfo(noteId){

  ensureExtendedState();

  if(!state.noteSrs) state.noteSrs = {};

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

  let entry = state.noteSrs[noteId];

  if(!entry){

    const isRead = Array.isArray(state.readNotes) && state.readNotes.includes(noteId);

    if(isRead){

      entry = {

        step: 0,

        interval: NOTE_SRS_SCHEDULE[0],

        lastReview: today,

        dueDate: addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]),

        reviewCount: 1,

        mastered: false

      };

      state.noteSrs[noteId] = entry;

      saveState(state);

    } else {

      return null;

    }

  }

  const curStep = Math.min(Math.max(0, entry.step || 0), NOTE_SRS_SCHEDULE.length - 1);

  const curInterval = entry.interval || NOTE_SRS_SCHEDULE[curStep];

  const penaltyLevel = Number(entry.penaltyLevel) || 0;

  const nextStep = penaltyLevel > 0 ? curStep : Math.min(curStep + 1, NOTE_SRS_SCHEDULE.length - 1);

  const nextInterval = NOTE_SRS_SCHEDULE[nextStep];

  const jumpStep = penaltyLevel > 0 ? Math.min(curStep + 1, NOTE_SRS_SCHEDULE.length - 1) : Math.min(curStep + 2, NOTE_SRS_SCHEDULE.length - 1);

  const jumpInterval = NOTE_SRS_SCHEDULE[jumpStep];

  const curStepsCount = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[noteId] && Array.isArray(ALL_NOTES_COMBINED[noteId].steps))
    ? ALL_NOTES_COMBINED[noteId].steps.length
    : 0;
  const triggeredByError = (typeof hasNoteErrorTrigger === 'function') ? hasNoteErrorTrigger(entry) : false;
  const isDue = triggeredByError && ((entry.dueDate || today) <= today);

  const daysDiff = Math.round((new Date((entry.dueDate || today) + 'T00:00:00') - new Date(today + 'T00:00:00')) / (1000 * 60 * 60 * 24));

  return {

    noteId: noteId,

    step: curStep,

    interval: curInterval,

    nextInterval: nextInterval,

    jumpInterval: jumpInterval,

    lastReview: entry.lastReview || today,

    dueDate: entry.dueDate || today,

    reviewCount: entry.reviewCount || 1,

    mastered: !!entry.mastered || (curStep === NOTE_SRS_SCHEDULE.length - 1 && !isDue),

    isDue: isDue,

    daysDiff: daysDiff,

    pressure: Number(entry.pressure) || 0,

    penaltyLevel: penaltyLevel,

    failedCards: Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [],

    failedTasks: Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [],

    triggeredByError: triggeredByError

  };

}

function registerNoteInitialRead(noteId){

  ensureExtendedState();

  if(!state.readNotes) state.readNotes = [];

  if(!state.readNotes.includes(noteId)) state.readNotes.push(noteId);

  if(!state.noteSrs) state.noteSrs = {};

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

  const curStepsCount = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[noteId] && Array.isArray(ALL_NOTES_COMBINED[noteId].steps))
    ? ALL_NOTES_COMBINED[noteId].steps.length
    : 0;

  if(!state.noteSrs[noteId]){

    state.noteSrs[noteId] = {

      step: 0,

      interval: NOTE_SRS_SCHEDULE[0],

      lastReview: today,

      dueDate: addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]),

      reviewCount: 1,

      mastered: false,

      stepsCountAtRead: curStepsCount

    };

    saveState(state);

  } else {
    let mutated = false;
    if(state.noteSrs[noteId].skipNotesReview){
      delete state.noteSrs[noteId].skipNotesReview;
      state.noteSrs[noteId].lastReview = today;
      state.noteSrs[noteId].dueDate = addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]);
      mutated = true;
    }
    if(curStepsCount > 0 && !state.noteSrs[noteId].stepsCountAtRead){
      state.noteSrs[noteId].stepsCountAtRead = curStepsCount;
      mutated = true;
    }
    if(mutated) saveState(state);
  }

}

function applyNoteReview(noteId, modeOrSuccess, anchorEl){

  ensureExtendedState();

  if(!state.noteSrs) state.noteSrs = {};

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

  const prevEntry = state.noteSrs[noteId] || {};

  const noteObjForRem = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[noteId]) ? ALL_NOTES_COMBINED[noteId] : null;
  const remBeforeReview = (noteObjForRem && typeof buildNoteRemediationContext === 'function')
    ? buildNoteRemediationContext(noteId, noteObjForRem)
    : { focusSteps: [] };
  const preservedFocusSteps = (Array.isArray(remBeforeReview.focusSteps) && remBeforeReview.focusSteps.length > 0)
    ? remBeforeReview.focusSteps.slice()
    : (Array.isArray(prevEntry.focusSteps) ? prevEntry.focusSteps.slice() : []);
  const wasFocusedParagraphReview = Boolean(
    noteObjForRem && Array.isArray(noteObjForRem.steps) &&
    preservedFocusSteps.length > 0 && preservedFocusSteps.length < noteObjForRem.steps.length
  );
  const reviewUnitWord = wasFocusedParagraphReview ? 'Параграф' : 'Конспект';

  const current = getNoteSrsInfo(noteId) || { step: 0, interval: 1, reviewCount: 1 };

  let newStep = current.step;

  let newCount = (current.reviewCount || 1) + 1;

  let isMastered = false;

  let interval = NOTE_SRS_SCHEDULE[0];

  const alreadyRewardedToday = (prevEntry.lastXpDate === today);

  const prevPenalty = Number(prevEntry.penaltyLevel) || 0;

  if(modeOrSuccess === 'easy'){

    const easyDelta = prevPenalty > 0 ? 1 : 2;

    if(newStep + easyDelta < NOTE_SRS_SCHEDULE.length){

      newStep += easyDelta;

    } else {

      newStep = NOTE_SRS_SCHEDULE.length - 1;

      isMastered = true;

    }

    interval = NOTE_SRS_SCHEDULE[newStep];

    const earnedDegreesEasy = (typeof computeNoteThermodynamicDelta === 'function')
      ? computeNoteThermodynamicDelta(noteId, 'easy')
      : 14;

    if(!alreadyRewardedToday && typeof awardXp === 'function') awardXp(earnedDegreesEasy, anchorEl);

    try {

      if(navigator.vibrate) navigator.vibrate([30, 50, 30]);

      playSound('complete');

    } catch(e){}

  } else if(modeOrSuccess === true || modeOrSuccess === 'pass'){

    if(prevPenalty > 0){

      // Конспект уже откатился на восстановительную ступень из-за ошибок в карточках — закрепляем её

      newStep = Math.min(Math.max(0, newStep), NOTE_SRS_SCHEDULE.length - 1);

    } else if(newStep < NOTE_SRS_SCHEDULE.length - 1){

      newStep++;

    } else {

      isMastered = true;

    }

    interval = NOTE_SRS_SCHEDULE[newStep];

    const earnedDegreesPass = (typeof computeNoteThermodynamicDelta === 'function')
      ? computeNoteThermodynamicDelta(noteId, 'pass')
      : 7;

    if(!alreadyRewardedToday && typeof awardXp === 'function') awardXp(earnedDegreesPass, anchorEl);

    try {

      if(navigator.vibrate) navigator.vibrate(25);

      playSound('tick');

    } catch(e){}

  } else {

    newStep = 0;

    interval = NOTE_SRS_SCHEDULE[0];

    try {

      if(navigator.vibrate) navigator.vibrate(40);

      if(typeof playSound === 'function') playSound('rate', 1);

    } catch(e){}

  }

  const nextDue = addDaysToDateKey(today, interval);

  const isSuccessMode = (modeOrSuccess === true || modeOrSuccess === 'pass' || modeOrSuccess === 'easy');

  state.noteSrs[noteId] = {

    step: newStep,

    interval: interval,

    lastReview: today,

    lastXpDate: isSuccessMode ? today : (prevEntry.lastXpDate || null),

    dueDate: nextDue,

    reviewCount: newCount,

    mastered: isMastered,

    pressure: isSuccessMode ? 0 : (Number(prevEntry.pressure) || 1),

    failedCards: isSuccessMode ? [] : (Array.isArray(prevEntry.failedCards) ? prevEntry.failedCards.slice() : []),

    partialCards: isSuccessMode ? [] : (Array.isArray(prevEntry.partialCards) ? prevEntry.partialCards.slice() : []),

    failedTasks: isSuccessMode ? [] : (Array.isArray(prevEntry.failedTasks) ? prevEntry.failedTasks.slice() : []),

    focusSteps: isSuccessMode ? [] : preservedFocusSteps,

    penaltyLevel: isSuccessMode ? 0 : 1,

    errorTriggered: !isSuccessMode,

    lastSignalAt: Date.now(),

    stepsCountAtRead: (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[noteId] && Array.isArray(ALL_NOTES_COMBINED[noteId].steps)) ? ALL_NOTES_COMBINED[noteId].steps.length : 0

  };

  window.__noteSrsStatsMemo = null;

  if(!state.readNotes.includes(noteId)){

    state.readNotes.push(noteId);

  }

  saveState(state);

}

function scrollSrsNoteToTop(){
  const doScroll = function(){
    try {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if(document.documentElement) document.documentElement.scrollTop = 0;
      if(document.body) document.body.scrollTop = 0;
      const rootEl = document.getElementById('view-root');
      if(rootEl) rootEl.scrollTop = 0;
    } catch(_e){}
  };
  doScroll();
  if(typeof requestAnimationFrame === 'function') requestAnimationFrame(doScroll);
}

function advanceToNextSrsNote(){
  cardsHubState.forcedNoteId = null;
  cardsHubState.forcedCardKey = null;
  cardsHubState.noteFullMode = false;
  cardsHubState.noteStepIdx = 0;
  cardsHubState.noteChunkIdx = 0;
  cardsHubState.noteCompleted = false;
  cardsHubState._autoFocusedNoteId = null;
  cardsHubState.notePos = 0;
  saveCardsHubPosState();
  render();
  scrollSrsNoteToTop();
}

function getNoteSpacedRepetitionStats(){

  ensureExtendedState();

  const todayMemo = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const resetAtNoteMemo = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;
  const memoKey = (window.__stateRevision || 1) + ':' + todayMemo + ':' + resetAtNoteMemo;
  if(window.__noteSrsStatsMemo && window.__noteSrsStatsMemo.key === memoKey){
    return window.__noteSrsStatsMemo.val;
  }

  const readList = (state.readNotes || []).filter(k => ALL_NOTES_COMBINED[k]);
  const readSet = new Set(readList);
  const candidateSet = new Set(readList);
  if(state.noteSrs && typeof state.noteSrs === 'object'){
    Object.keys(state.noteSrs).forEach(k => {
      if(ALL_NOTES_COMBINED[k] && hasNoteErrorTrigger(state.noteSrs[k])){
        candidateSet.add(k);
      }
    });
  }

  const dueNotes = [];

  const scheduledNotes = [];

  const masteredNotes = [];

  candidateSet.forEach(kId => {

    const info = getNoteSrsInfo(kId);

    if(!info || !isNoteAllowedInSrsQueue(kId)) return;

    const nObj = ALL_NOTES_COMBINED[kId] || {};

    const cleanT = (nObj.title || kId).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

    const item = Object.assign({}, info, { title: cleanT, noteObj: nObj });

    if(item.isDue){

      dueNotes.push(item);

    } else if(readSet.has(kId)){

      if(item.mastered){

        masteredNotes.push(item);

      } else {

        scheduledNotes.push(item);

      }

    }

  });

  dueNotes.sort((a, b) => {
    const ctxA = (typeof buildNoteRemediationContext === 'function') ? buildNoteRemediationContext(a.noteId, a.noteObj) : { errorRatio: 0 };
    const ctxB = (typeof buildNoteRemediationContext === 'function') ? buildNoteRemediationContext(b.noteId, b.noteObj) : { errorRatio: 0 };
    const rA = Number(ctxA.errorRatio) || 0;
    const rB = Number(ctxB.errorRatio) || 0;
    if(Math.abs(rB - rA) > 0.001) return rB - rA;
    const pA = Number(a.pressure) || 0;
    const pB = Number(b.pressure) || 0;
    if(pB !== pA) return pB - pA;
    return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
  });

  scheduledNotes.sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));

  const noteStatsRes = {

    totalRead: readList.length,

    dueCount: dueNotes.length,

    dueNotes: dueNotes,

    scheduledCount: scheduledNotes.length,

    scheduledNotes: scheduledNotes,

    masteredCount: masteredNotes.length,

    masteredNotes: masteredNotes

  };
  window.__noteSrsStatsMemo = { key: memoKey, val: noteStatsRes };
  return noteStatsRes;

}

function getNoteSrsBadgeHTML(noteId){

  const info = getNoteSrsInfo(noteId);

  if(!info){

    const initialLadder = NOTE_SRS_SCHEDULE.map(days => `<span class="note-srs-step-dot">${days}д</span>`).join('<span class="note-srs-arrow">➔</span>');

    return `

      <div class="note-srs-status-badge note-srs-fresh" title="После завершения конспект автоматически встанет на график повторения 1/3/7/21/30 дней">

        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="note-srs-badge-icon">🌱</span><span class="note-srs-badge-text">График памяти Эббингауза (встанет на учёт после прочтения)</span></span>

        <div class="note-srs-ladder">${initialLadder}</div>

      </div>`;

  }

  const ladderHTML = NOTE_SRS_SCHEDULE.map((days, idx) => {

    let cls = 'note-srs-step-dot';

    if(idx < info.step) cls += ' done';

    else if(idx === info.step) cls += info.isDue ? ' active-due' : ' active';

    return `<span class="${cls}" title="Ступень ${idx+1}: через ${days} дн">${days}д</span>`;

  }).join('<span class="note-srs-arrow">➔</span>');

  if(info.isDue){

    return `

      <div class="note-srs-status-badge note-srs-due" title="По графику 1/3/7/21/30 конспект подошёл к повторению сегодня">

        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="note-srs-badge-icon">🔥</span><span class="note-srs-badge-text">Пора повторить сегодня (Ступень ${info.step + 1}: ${info.interval} дн)</span></span>

        <div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">

          <div class="note-srs-ladder">${ladderHTML}</div>

          <button type="button" class="btn btn-clay" data-srs-note-pass="${noteId}" style="padding:3px 10px;font-size:0.72rem;border-radius:8px;font-weight:700;">✓ Закрепить</button>

        </div>

      </div>`;

  }

  if(info.mastered){

    return `

      <div class="note-srs-status-badge note-srs-mastered" title="Конспект усвоен на 30+ дней">

        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="note-srs-badge-icon">👑</span><span class="note-srs-badge-text">Закреплено в памяти (${info.interval} дн · след.: ${info.dueDate})</span></span>

        <div class="note-srs-ladder">${ladderHTML}</div>

      </div>`;

  }

  return `

    <div class="note-srs-status-badge note-srs-scheduled" title="Следующее повторение: ${info.dueDate}">

      <span style="display:inline-flex;align-items:center;gap:6px;"><span class="note-srs-badge-icon">📅</span><span class="note-srs-badge-text">Повторение через ${Math.max(1, info.daysDiff)} дн (${info.dueDate})</span></span>

      <div class="note-srs-ladder">${ladderHTML}</div>

    </div>`;

}

if (typeof NOTE_SRS_SCHEDULE !== 'undefined') window.NOTE_SRS_SCHEDULE = NOTE_SRS_SCHEDULE;

if (typeof getNoteSrsInfo !== 'undefined') window.getNoteSrsInfo = getNoteSrsInfo;

if (typeof registerNoteInitialRead !== 'undefined') window.registerNoteInitialRead = registerNoteInitialRead;

if (typeof applyNoteReview !== 'undefined') window.applyNoteReview = applyNoteReview;

if (typeof getNoteSpacedRepetitionStats !== 'undefined') window.getNoteSpacedRepetitionStats = getNoteSpacedRepetitionStats;

if (typeof getNoteSrsBadgeHTML !== 'undefined') window.getNoteSrsBadgeHTML = getNoteSrsBadgeHTML;

if (typeof viewNotesSrsHub !== 'undefined') window.viewNotesSrsHub = viewNotesSrsHub;

if (typeof viewCardsHub !== 'undefined') window.viewCardsHub = viewCardsHub;

if (typeof render !== 'undefined') { window.render = render; window.renderApp = render; }

// Compute Spaced Repetition Queue (SRS: weak cards rated 1..2 + RemNote calendar schedule due today)

function getSpacedRepetitionStats(){

  ensureExtendedState();

  const ratings = state.cardRatings || {};

  if(typeof syncStage1LessonsToSrs === 'function') syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};

  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0,10);

  const resetAt = (typeof getEffectiveSrsQueueResetAt === 'function') ? getEffectiveSrsQueueResetAt() : 0;

  const memoKey = (window.__stateRevision || 1) + ':' + today + ':' + resetAt;
  if(window.__srsStatsMemo && window.__srsStatsMemo.key === memoKey){
    return window.__srsStatsMemo.val;
  }

  const weakDecks = new Set();

  const dueTodayDecks = new Set();

  let weakCardsCount = 0;

  let dueTodayCardsCount = 0;

  let masteredCardsCount = 0;

  const countedDueKeys = new Set();

  // 1. Календарные повторения по FSRS / SuperMemo-2

  Object.keys(srsMap).forEach(k => {

    const item = srsMap[k];

    if(item && item.dueDate){

      if(item.interval >= 21) masteredCardsCount++;

      if(item.dueDate <= today){

        if(resetAt > 0 && (Number(item.reviewedAt) || 0) < resetAt) return;

        if(item.lastReview === today) return;

        const parts = k.split(':');

        const did = parts[0];

        const cIdx = parseInt(parts[1], 10);

        if(isDeckAllowedInSrsQueue(did, k) && ALL_DECKS_COMBINED[did] && ALL_DECKS_COMBINED[did].cards && ALL_DECKS_COMBINED[did].cards[cIdx]){

          dueTodayCardsCount++;

          dueTodayDecks.add(did);

          countedDueKeys.add(k);

        }

      }

    }

  });

  // 2. Карточки со слабой оценкой (1..2), ещё не имеющие календарной записи в cardSrs

  Object.keys(ratings).forEach(k => {

    const r = Number(ratings[k]);

    if(r >= 1 && r <= 2){

      weakCardsCount++;

      const srsEntry = srsMap[k];

      if(!countedDueKeys.has(k) && (!srsEntry || !srsEntry.dueDate)){

        if(resetAt > 0 && (!srsEntry || (Number(srsEntry.reviewedAt) || 0) < resetAt)) return;

        if(srsEntry && srsEntry.lastReview === today) return;

        const parts = k.split(':');

        const did = parts[0];

        const cIdx = parseInt(parts[1], 10);

        if(isDeckAllowedInSrsQueue(did, k) && ALL_DECKS_COMBINED[did] && ALL_DECKS_COMBINED[did].cards && ALL_DECKS_COMBINED[did].cards[cIdx]){

          dueTodayCardsCount++;

          dueTodayDecks.add(did);

          countedDueKeys.add(k);

        }

      }

    }

  });

  const reviewed = (state.reviewedDecks || []).filter(did => ALL_DECKS_COMBINED[did]);

  const dueDecks = Array.from(new Set([...dueTodayDecks, ...weakDecks])).filter(did => isDeckAllowedInSrsQueue(did));

  reviewed.forEach(did => {

    if(dueDecks.length < 4 && isDeckAllowedInSrsQueue(did) && !dueDecks.includes(did)) dueDecks.push(did);

  });

  if(dueDecks.length === 0 && Object.keys(ALL_DECKS_COMBINED).length > 0){

    dueDecks.push('Ф-001');

  }

  const srsStatsRes = {

    weakCardsCount: weakCardsCount,

    reviewedDecksCount: reviewed.length,

    dueTodayCardsCount: dueTodayCardsCount,

    dueTodayDecksCount: dueTodayDecks.size,

    masteredCardsCount: masteredCardsCount,

    dueDecks: dueDecks

  };
  window.__srsStatsMemo = { key: memoKey, val: srsStatsRes };
  return srsStatsRes;

}

window.getSpacedRepetitionStats = getSpacedRepetitionStats;

// Reference Hub View (#/docs) — Complete Cheat Sheet & Set/Dict/List/SQL/Git Reference

function viewDocsHub(){

  return `

    <div class="container docs-hub">

      <div class="topic-badge">Инженерный справочник · Шпаргалка по структурам данных, Big-O, SQL и Git</div>

      <h1 style="margin-bottom:8px;">📚 Справочник Python Backend</h1>

      <p class="meta" style="margin-bottom:18px;">Полные таблицы операций, асимптотики <span class="math-formula">O(1)</span> / <span class="math-formula">O(n)</span> и синтаксиса, чтобы всегда держать под рукой во время практики и повторения карточек.</p>

      <div class="panel">

        <h2>1. Операции над множествами (<code>set</code>) и их сложность</h2>

        <p class="meta">Хеш-таблица уникальных элементов: проверка <code>x in s</code> работает за <span class="math-formula">O(1)</span> в среднем.</p>

        <div style="overflow-x:auto;">

          <table>

            <thead>

              <tr><th>Операция</th><th>Оператор</th><th>Метод</th><th>Описание и сложность</th></tr>

            </thead>

            <tbody>

              <tr><td>Объединение (Union)</td><td><code>a | b</code></td><td><code>a.union(b)</code></td><td>Все уникальные элементы из <code>a</code> и <code>b</code> · <span class="math-formula">O(len(a)+len(b))</span></td></tr>

              <tr><td>Пересечение (Intersection)</td><td><code>a &amp; b</code></td><td><code>a.intersection(b)</code></td><td>Только элементы, входящие и в <code>a</code>, и в <code>b</code> · <span class="math-formula">O(min(len(a),len(b)))</span></td></tr>

              <tr><td>Разность (Difference)</td><td><code>a - b</code></td><td><code>a.difference(b)</code></td><td>Элементы из <code>a</code>, которых нет в <code>b</code> · <span class="math-formula">O(len(a))</span></td></tr>

              <tr><td>Симметрическая разность (XOR)</td><td><code>a ^ b</code></td><td><code>a.symmetric_difference(b)</code></td><td>Элементы, входящие ровно в одно из множеств (без общих) · <span class="math-formula">O(len(a)+len(b))</span></td></tr>

              <tr><td>Подмножество / Надмножество</td><td><code>a &lt;= b</code> / <code>a &gt;= b</code></td><td><code>a.issubset(b)</code> / <code>a.issuperset(b)</code></td><td>Проверка включения всех элементов · <span class="math-formula">O(len(a))</span></td></tr>

              <tr><td>Добавление / Удаление</td><td>—</td><td><code>s.add(x)</code> / <code>s.discard(x)</code> / <code>s.remove(x)</code></td><td><code>discard(x)</code> не бросает <code>KeyError</code> при отсутствии ключа · <span class="math-formula">O(1)</span></td></tr>

            </tbody>

          </table>

        </div>

      </div>

      <div class="panel">

        <h2>2. Сравнение <code>list</code>, <code>dict</code>, <code>set</code> и <code>collections.deque</code></h2>

        <div style="overflow-x:auto;">

          <table>

            <thead>

              <tr><th>Структура</th><th>Поиск <code>x in c</code></th><th>Вставка в конец</th><th>Вставка/удаление в начало</th><th>Когда применять</th></tr>

            </thead>

            <tbody>

              <tr><td><code>list</code> (динамический массив)</td><td><span class="math-formula">O(n)</span></td><td><span class="math-formula">O(1)</span> амортиз.</td><td><span class="math-formula">O(n)</span> (сдвиг элементов)</td><td>Последовательный доступ по индексу <code>arr[i]</code> за <span class="math-formula">O(1)</span>, стек (<code>append</code>/<code>pop</code>).</td></tr>

              <tr><td><code>dict</code> (хеш-таблица пар)</td><td><span class="math-formula">O(1)</span> по ключу</td><td><span class="math-formula">O(1)</span></td><td>—</td><td>Быстрый поиск по ключу, подсчёт частот, группировка, кэширование.</td></tr>

              <tr><td><code>set</code> (хеш-таблица ключей)</td><td><span class="math-formula">O(1)</span></td><td><span class="math-formula">O(1)</span></td><td>—</td><td>Дедупликация, мгновенная проверка принадлежности <code>x in seen</code>, операции <code>&amp; | - ^</code>.</td></tr>

              <tr><td><code>deque</code> (двусвязный список блоков)</td><td><span class="math-formula">O(n)</span></td><td><span class="math-formula">O(1)</span></td><td><span class="math-formula">O(1)</span> (<code>popleft</code> / <code>appendleft</code>)</td><td>Очередь FIFO, BFS-обход графа, скользящее окно.</td></tr>

            </tbody>

          </table>

        </div>

      </div>

      <div class="panel">

        <h2>3. Генераторы коллекций (Comprehensions) vs Generator Expression</h2>

        <div style="overflow-x:auto;">

          <table>

            <thead>

              <tr><th>Конструкция</th><th>Синтаксис</th><th>Память и поведение</th></tr>

            </thead>

            <tbody>

              <tr><td>Фильтрация (<code>if</code> в конце)</td><td><code>[x for x in items if x &gt; 0]</code></td><td>Оставляет только элементы, прошедшие условие (размер списка может уменьшиться). <code>else</code> здесь запрещён.</td></tr>

              <tr><td>Тернарная замена (<code>if..else</code> в начале)</td><td><code>[x if x &gt; 0 else 0 for x in items]</code></td><td>Преобразует каждый элемент, сохраняя длину списка (обязателен <code>else</code>).</td></tr>

              <tr><td>Генераторное выражение</td><td><code>(x * x for x in range(10**6))</code></td><td>Ленивый итератор (<span class="math-formula">O(1)</span> дополнительной памяти), вычисляет значения по одному в <code>sum(...)</code> / <code>any(...)</code>.</td></tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>`;

}

function renderQuizModal(unitId, trackKey){

  unitId = unitId || '1.1';

  trackKey = trackKey || 'python';

  const tr = (typeof MASTERY_TRACKS !== 'undefined' && MASTERY_TRACKS[trackKey]) ? MASTERY_TRACKS[trackKey] : { routePrefix: '/python' };

  const targetHash = '#' + (tr.routePrefix ? tr.routePrefix.replace(/^#/, '') : 'python') + '/unittest/' + unitId;

  if(typeof unitTestState !== 'undefined' && unitTestState){

    unitTestState.unitId = unitId;

    unitTestState.trackKey = trackKey;

    unitTestState.started = false;

    unitTestState.idx = 0;

    unitTestState.selected = null;

  }

  if(location.hash === targetHash){

    render();

  } else {

    location.hash = targetHash;

  }

}

window.renderQuizModal = renderQuizModal;

// ==================== DRY SINGLE ENGINE: DASHBOARD & SIDEBAR FOCUS ====================

function formatDurationHuman(totalMins){
  const mins = Math.max(1, Math.round(Number(totalMins) || 0));
  if(mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if(m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}

function pluralizeRuCards(n){
  const rem = Math.abs(Number(n) || 0) % 100;
  const last = rem % 10;
  if(rem >= 11 && rem <= 19) return 'карточек';
  if(last === 1) return 'карточка';
  if(last >= 2 && last <= 4) return 'карточки';
  return 'карточек';
}

// 1. Single Source of Truth for Dominant Hero Action Card (Сайдбар + Дашборд)
function getDominantHeroCardData(){
  const rpc = (typeof window !== 'undefined') ? window.__renderPassCache : null;
  if(rpc && rpc.heroData){
    return rpc.heroData;
  }
  const curRev = (typeof window !== 'undefined' && window.__stateRevision) || 1;
  const heroSolvedRef = (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : null;
  const heroIdeLen = (typeof IDE_TASKS !== 'undefined' && Array.isArray(IDE_TASKS)) ? IDE_TASKS.length : 0;
  const todayHeroKey = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const heroMemoKey = curRev + ':' + todayHeroKey + ':' + heroIdeLen;
  if(typeof window !== 'undefined' && window.__heroDataMemo && window.__heroDataMemo.key === heroMemoKey && window.__heroDataMemo.solvedRef === heroSolvedRef){
    if(rpc) rpc.heroData = window.__heroDataMemo.val;
    return window.__heroDataMemo.val;
  }
  ensureExtendedState();

  const openGaps = (state.diagnosticGaps || []).filter(sid => typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[sid] && getSkillMP(sid) < 100);
  let focusTargetSk = openGaps.length > 0 ? PY_SKILLS_BY_ID[openGaps[0]] : null;

  let activeEchProg = null;
  if(typeof getOrderedEchelons === 'function' && typeof getEchelonProgress === 'function'){
    const orderedProgs = getOrderedEchelons().map(e => getEchelonProgress(e.id));
    const nonEmpty = orderedProgs.filter(p => p && !p.isInDevelopment && Array.isArray(p.skills) && p.skills.length > 0);
    activeEchProg = nonEmpty.find(p => p.pct < 100) || nonEmpty[nonEmpty.length - 1] || orderedProgs[0] || null;
    if(!focusTargetSk){
      for(let i = 0; i < nonEmpty.length; i++){
        const cand = nonEmpty[i].skills.find(s => (!state.mastered || !state.mastered.includes(s.id)) && getSkillMP(s.id) < 100);
        if(cand){
          focusTargetSk = cand;
          break;
        }
      }
    }
  }
  if(!focusTargetSk && typeof ALL_PY_SKILLS !== 'undefined' && Array.isArray(ALL_PY_SKILLS)){
    focusTargetSk = ALL_PY_SKILLS.find(s => !state.mastered || !state.mastered.includes(s.id)) || ALL_PY_SKILLS[0] || null;
  }

  const cleanSkillTitle = (focusTargetSk && focusTargetSk.title)
    ? String(focusTargetSk.title).replace(/^[\d.]+\s*[:·•\-]\s*/i, '').replace(/^[·•\-]\s*/, '').replace(/\s*\([^)]*\)\s*$/, '').trim()
    : 'Базовый синтаксис Python';

  const activeUnitId = (focusTargetSk && focusTargetSk.unitId) || '1.1';
  const activeUnit = (typeof ALL_UNITS_COMBINED !== 'undefined' ? ALL_UNITS_COMBINED.find(u => u.id === activeUnitId) : null)
    || (typeof PY_MASTERY !== 'undefined' && PY_MASTERY.units && PY_MASTERY.units[0])
    || null;
  const rawUnitTitle = (activeUnit && activeUnit.title) || 'Базовый синтаксис';
  const cleanUnitTitle = rawUnitTitle
    .replace(/^(?:Юнит|Урок|Модуль)\s+[\d.]+\s*[:·•\-–—]?\s*/i, '')
    .replace(/^[·•\-–—]\s*/, '')
    .trim();

  const curUnitSkills = (activeUnit && Array.isArray(activeUnit.skills) && activeUnit.skills.length) ? activeUnit.skills : [];
  const unitTotal = curUnitSkills.length || 1;
  const unitDoneCount = curUnitSkills.filter(s => getSkillMP(s.id) >= 100).length;
  const focusIdxInUnit = focusTargetSk ? curUnitSkills.findIndex(s => s.id === focusTargetSk.id) : 0;
  const unitStepNum = focusIdxInUnit >= 0 ? (focusIdxInUnit + 1) : 1;

  const tXp = (typeof todayXp === 'function') ? todayXp() : 0;
  const dailyGoal = Number(state.dailyGoal) || 50;
  const goalPct = Math.min(100, Math.round((tXp / dailyGoal) * 100));
  const streakDays = Number(state.streak) || 0;

  const dashSolvedMap = (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : {};
  const hasAnyProgress = Boolean(
    (state.mastered && state.mastered.length > 0) ||
    (state.readNotes && state.readNotes.length > 0) ||
    (state.reviewedDecks && state.reviewedDecks.length > 0) ||
    (Object.keys(dashSolvedMap).some(k => dashSolvedMap[k] === 'solved')) ||
    (state.passedUnitTests && state.passedUnitTests.length > 0) ||
    tXp > 0
  );
  const isNewbie = !hasAnyProgress;

  const focusHasIdeTasks = (typeof skillHasIdeTasks === 'function' && focusTargetSk) ? skillHasIdeTasks(focusTargetSk) : true;
  const focusKIds = (focusTargetSk && focusTargetSk.kIds && focusTargetSk.kIds.length) ? focusTargetSk.kIds : [];
  const focusFIds = (focusTargetSk && typeof getCleanSkillFids === 'function')
    ? getCleanSkillFids(focusTargetSk)
    : ((focusTargetSk && focusTargetSk.fIds && focusTargetSk.fIds.length)
      ? focusTargetSk.fIds
      : ((focusTargetSk && focusTargetSk.deckIds && focusTargetSk.deckIds.length) ? focusTargetSk.deckIds : []));
  const focusTIds = (focusHasIdeTasks && focusTargetSk && focusTargetSk.taskIds && focusTargetSk.taskIds.length) ? focusTargetSk.taskIds : [];

  const doneK = focusKIds.filter(k => state.readNotes && state.readNotes.includes(k)).length;
  const doneF = focusFIds.filter(f => (typeof isDeckCompleted === 'function') ? isDeckCompleted(f) : (state.reviewedDecks && state.reviewedDecks.includes(f))).length;
  const doneT = focusTIds.filter(t => dashSolvedMap[t] === 'solved' || dashSolvedMap[String(t)] === 'solved').length;
  const isUnitExamPassed = Boolean((state.passedUnitTests && state.passedUnitTests.includes(activeUnitId)) || (state.unitTests && state.unitTests[activeUnitId]));

  const isTheoryDone = (focusKIds.length > 0 && doneK >= focusKIds.length);
  const isCardsDone = (focusFIds.length === 0 || doneF >= focusFIds.length);
  const isPracticeDone = !focusHasIdeTasks || (focusTIds.length === 0 || doneT >= focusTIds.length);

  let activeStageKey = 'theory';
  let stageSub = 'Сейчас: конспект';
  if(isNewbie){
    activeStageKey = 'theory';
    stageSub = 'Короткий конспект, затем карточки и практика';
  } else if(!isTheoryDone){
    activeStageKey = 'theory';
    stageSub = 'Сейчас: конспект';
  } else if(!isCardsDone){
    activeStageKey = 'cards';
    stageSub = 'Сейчас: закрепление на карточках';
  } else if(focusHasIdeTasks && !isPracticeDone){
    activeStageKey = 'practice';
    stageSub = 'Сейчас: практика в редакторе';
  } else if(!isUnitExamPassed){
    activeStageKey = 'exam';
    stageSub = 'Сейчас: рубежный зачёт';
  } else {
    activeStageKey = 'done';
    stageSub = 'Все этапы темы освоены';
  }

  const lessonPct = isNewbie ? 0 : (focusTargetSk && typeof getSkillMP === 'function' ? getSkillMP(focusTargetSk.id) : 0);

  const srsProgData = (typeof getSrsDailyProgressData === 'function')
    ? getSrsDailyProgressData()
    : { totalDueRemaining: 0, totalDoneToday: 0 };
  const noteSrsStats = (typeof getNoteSpacedRepetitionStats === 'function') ? getNoteSpacedRepetitionStats() : { dueCount: 0 };
  const cardSrsStats = (typeof getSpacedRepetitionStats === 'function') ? getSpacedRepetitionStats() : { dueTodayCardsCount: 0 };
  const pracSrsStats = (typeof getPracticeSrsStats === 'function') ? getPracticeSrsStats('all') : { availableToday: 0 };
  const notesDueCount = Number(noteSrsStats.dueCount) || 0;
  const cardsDueCount = Number(cardSrsStats.dueTodayCardsCount) || 0;
  const pracDueCount = Number(pracSrsStats.availableToday) || 0;
  const queueLen = (typeof cardsHubState !== 'undefined' && Array.isArray(cardsHubState.dueQueue)) ? cardsHubState.dueQueue.length : 0;
  const collectedDueLen = (typeof collectDueCardsQueue === 'function') ? collectDueCardsQueue().length : 0;

  const srsDue = Math.max(
    Number(srsProgData.totalDueRemaining) || 0,
    pracDueCount + cardsDueCount + notesDueCount,
    queueLen,
    collectedDueLen
  );
  const srsDoneToday = Number(srsProgData.totalDoneToday) || 0;

  const focusTargetTrk = focusTargetSk ? (typeof getTrackForSkill === 'function' ? getTrackForSkill(focusTargetSk.id) : null) : null;
  const lessonDirectRoute = focusTargetSk
    ? (focusTargetTrk ? `#${focusTargetTrk.routePrefix}/skill/${focusTargetSk.id}` : `#/lesson/${focusTargetSk.id}`)
    : '#/path';

  const startProg = (typeof getEchelonProgress === 'function') ? getEchelonProgress('start') : { pct: 0 };
  const juniorProg = (typeof getEchelonProgress === 'function') ? getEchelonProgress('junior') : { pct: 0 };
  const juniorPlusProg = (typeof getEchelonProgress === 'function') ? getEchelonProgress('junior_plus') : { pct: 0 };
  const middleProg = (typeof getEchelonProgress === 'function') ? getEchelonProgress('middle_bigtech') : { pct: 0 };

  let readinessRank = 'Старт подготовки';
  if(startProg.pct >= 100) readinessRank = 'Готов к откликам (Старт)';
  if(juniorProg.pct >= 100) readinessRank = 'Уверенный Junior';
  if(juniorPlusProg.pct >= 100) readinessRank = 'Сильный Junior+';
  if(middleProg.pct >= 100) readinessRank = 'Готов к Middle и BigTech';

  const stages = [
    { key: 'theory', label: 'Конспект', done: isTheoryDone, active: activeStageKey === 'theory', href: lessonDirectRoute },
    { key: 'cards', label: 'Карточки', done: isCardsDone, active: activeStageKey === 'cards', href: lessonDirectRoute },
    ...(focusHasIdeTasks ? [{ key: 'practice', label: 'Практика', done: isPracticeDone, active: activeStageKey === 'practice', href: lessonDirectRoute }] : []),
    { key: 'exam', label: 'Зачёт', done: isUnitExamPassed, active: activeStageKey === 'exam', href: lessonDirectRoute }
  ];

  const common = {
    isNewbie,
    focusTargetSk,
    cleanSkillTitle,
    cleanUnitTitle,
    curUnitSkills,
    unitTotal,
    unitDoneCount,
    unitStepNum,
    lessonDirectRoute,
    stages,
    tXp,
    dailyGoal,
    goalPct,
    streakDays,
    readinessRank,
    activeEchProg
  };

  if(srsDue > 0){
    const dueMins = Math.max(1, Math.round(srsDue * 0.6));
    const srsPct = srsDoneToday > 0 ? Math.min(96, Math.round((srsDoneToday / (srsDoneToday + srsDue)) * 100)) : 0;
    const srsHeroRes = {
      ...common,
      isSrs: true,
      srsDue,
      href: '#/srs',
      title: 'Интервальное повторение',
      eta: `⏱ ~${formatDurationHuman(dueMins)}`,
      btnText: 'Продолжить',
      tip: 'Открыть план повторений на сегодня',
      eyebrow: `Интервальное повторение · ${srsDue} на сегодня`,
      dashTitle: 'Закрепить память на сегодня',
      sub: 'План дня по практике, карточкам и конспектам',
      pct: srsPct,
      dashBtnText: 'Открыть план дня',
      secondaryHref: lessonDirectRoute,
      secondaryHtml: `Или продолжить урок: <b>${escapeHtmlStr(cleanSkillTitle)}</b>`
    };
    if(typeof window !== 'undefined') window.__heroDataMemo = { key: heroMemoKey, solvedRef: heroSolvedRef, val: srsHeroRes };
    if(rpc) rpc.heroData = srsHeroRes;
    return srsHeroRes;
  }

  const lessonHeroRes = {
    ...common,
    isSrs: false,
    srsDue: 0,
    href: lessonDirectRoute,
    title: cleanSkillTitle,
    eta: (focusTargetTrk && focusTargetTrk.key === 'hr') ? '⏱ ~8 мин' : '⏱ ~12 мин',
    btnText: 'Продолжить',
    tip: 'Перейти к текущему уроку',
    eyebrow: isNewbie ? `${cleanUnitTitle} · Первый урок` : `${cleanUnitTitle} · Урок ${unitStepNum} из ${unitTotal}`,
    dashTitle: cleanSkillTitle,
    sub: stageSub,
    pct: lessonPct,
    dashBtnText: isNewbie ? 'Начать обучение' : 'Продолжить',
    secondaryHref: '#/path',
    secondaryHtml: 'Открыть Путь обучения'
  };
  if(typeof window !== 'undefined') window.__heroDataMemo = { key: heroMemoKey, solvedRef: heroSolvedRef, val: lessonHeroRes };
  if(rpc) rpc.heroData = lessonHeroRes;
  return lessonHeroRes;
}
window.getDominantHeroCardData = getDominantHeroCardData;

window.dashTrackFilter = window.dashTrackFilter || 'all';
window.setDashTrackFilter = function(filter){
  window.dashTrackFilter = filter || 'all';
  if(typeof render === 'function') render();
};

viewDashboard = function(){
  const d = getDominantHeroCardData();

  const pluralizeRuTopics = function(n){
    const rem = Math.abs(Number(n) || 0) % 100;
    const last = rem % 10;
    if(rem >= 11 && rem <= 19) return 'тем';
    if(last === 1) return 'тема';
    if(last >= 2 && last <= 4) return 'темы';
    return 'тем';
  };

  const echTier = d.activeEchProg ? d.activeEchProg.tier : 1;
  const echTitle = d.activeEchProg ? escapeHtmlStr(d.activeEchProg.shortTitle || '') : 'Старт';
  const echPct = d.activeEchProg ? (Number(d.activeEchProg.pct) || 0) : 0;

  const horizonEchelons = (typeof getOrderedEchelons === 'function' && typeof getEchelonProgress === 'function')
    ? getOrderedEchelons().map(e => getEchelonProgress(e.id)).filter(p => p && !p.isInDevelopment && p.totalSkills > 0)
    : [];

  const remainingInEch = d.activeEchProg
    ? Math.max(0, (Number(d.activeEchProg.totalSkills) || 0) - (Number(d.activeEchProg.masteredCount) || 0))
    : 0;
  const horizonRemainingText = d.activeEchProg
    ? (remainingInEch > 0
      ? `Осталось ${remainingInEch} ${pluralizeRuTopics(remainingInEch)} до закрытия эшелона`
      : 'Эшелон закрыт ✓')
    : '';

  const horizonNodesHTML = horizonEchelons.map(p => {
    const isDone = p.pct >= 100;
    const isCur = !isDone && d.activeEchProg && p.id === d.activeEchProg.id;
    const shortName = escapeHtmlStr(p.shortTitle || p.title || ('Эшелон ' + p.tier));
    const mark = isDone ? '✓' : (isCur ? '●' : ('Э' + p.tier));
    return `
      <a href="#/map" class="dash-horizon__node${isDone ? ' is-done' : (isCur ? ' is-current' : '')}">
        <div class="dash-horizon__node-top">
          <span class="dash-horizon__node-name">
            <span class="dash-horizon__node-mark" aria-hidden="true">${mark}</span>
            <span>${shortName}</span>
          </span>
          <span class="dash-horizon__node-pct">${p.pct > 0 ? p.pct + '%' : '—'}</span>
        </div>
        <div class="dash-progress">
          <div class="dash-progress__fill${p.pct <= 0 ? ' is-zero' : ''}" style="width:${p.pct}%;"></div>
        </div>
      </a>`;
  }).join('');

  // Реальная лента активности за последние 7 дней (из state.dailyXpByDate, fallback по streakDays без фейковых дат)
  const xpByDate = (state && state.dailyXpByDate && typeof state.dailyXpByDate === 'object') ? state.dailyXpByDate : {};
  const last7Days = [];
  let hasRealHistory = false;
  const nowDate = new Date();
  for(let i = 6; i >= 0; i--){
    const dt = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - i);
    const iso = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
    const xpVal = Number(xpByDate[iso]) || 0;
    if(xpVal > 0) hasRealHistory = true;
    last7Days.push({ iso: iso, xp: xpVal });
  }
  const streakLitCount = Math.min(7, Math.max(0, d.streakDays));
  const rhythmStripHTML = last7Days.map((day, idx) => {
    if(hasRealHistory){
      const cls = day.xp >= d.dailyGoal ? ' is-goal' : (day.xp > 0 ? ' is-hit' : '');
      return `<span class="dash-rhythm-cell${cls}" title="${day.iso}: ${day.xp} XP"></span>`;
    }
    const isLit = streakLitCount > 0 && idx >= (7 - streakLitCount);
    return `<span class="dash-rhythm-cell${isLit ? ' is-hit' : ''}"></span>`;
  }).join('');

  const goalMult = d.dailyGoal > 0 ? Math.floor(d.tXp / d.dailyGoal) : 0;
  const goalStatusText = d.goalPct >= 100
    ? (goalMult >= 2 ? `Цель дня закрыта · ×${goalMult}` : 'Цель дня закрыта ✓')
    : `${d.tXp} из ${d.dailyGoal} XP сегодня`;

  // Освоенный капитал: закреплённые карточки SRS + решённые задачи Zen IDE (мемоизировано по ревизии стейта)
  const capRev = (typeof window !== 'undefined' && window.__stateRevision) || 1;
  const solvedIdeMap = (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : {};
  const totalIdeTasks = (typeof IDE_TASKS !== 'undefined' && Array.isArray(IDE_TASKS)) ? IDE_TASKS.length : 404;
  let knownCardsCount = 0;
  let studiedCardsCount = 0;
  let solvedIdeCount = 0;
  const capMemo = (typeof window !== 'undefined') ? window.__dashCapitalMemo : null;
  if(capMemo && capMemo.rev === capRev && capMemo.solvedRef === solvedIdeMap && capMemo.totalIdeTasks === totalIdeTasks){
    knownCardsCount = capMemo.knownCardsCount;
    studiedCardsCount = capMemo.studiedCardsCount;
    solvedIdeCount = capMemo.solvedIdeCount;
  } else {
    const srsMap = (state && state.cardSrs && typeof state.cardSrs === 'object') ? state.cardSrs : {};
    const cardRatingsMap = (state && state.cardRatings && typeof state.cardRatings === 'object') ? state.cardRatings : {};
    const decksPool = (typeof ALL_DECKS_COMBINED !== 'undefined' && ALL_DECKS_COMBINED) ? ALL_DECKS_COMBINED : {};
    const hasDecksPool = Object.keys(decksPool).length > 0;
    const knownCardsSet = new Set();
    const studiedCardsSet = new Set();

    const cardExistsInDecks = function(k){
      if(!hasDecksPool) return true;
      const parts = k.split(':');
      const did = parts[0];
      const cIdx = parseInt(parts[1], 10);
      return Boolean(decksPool[did] && decksPool[did].cards && decksPool[did].cards[cIdx]);
    };

    Object.keys(srsMap).forEach(k => {
      const item = srsMap[k];
      if(item && typeof item === 'object' && cardExistsInDecks(k)){
        studiedCardsSet.add(k);
        const rVal = Number(cardRatingsMap[k]) || 0;
        if(rVal >= 3 || Number(item.reps) >= 1 || Number(item.interval) >= 1 || Number(item.stability) > 0){
          knownCardsSet.add(k);
        }
      }
    });
    Object.keys(cardRatingsMap).forEach(k => {
      const rVal = Number(cardRatingsMap[k]) || 0;
      if(rVal > 0 && cardExistsInDecks(k)){
        studiedCardsSet.add(k);
        if(rVal >= 3) knownCardsSet.add(k);
      }
    });
    knownCardsCount = knownCardsSet.size;
    studiedCardsCount = studiedCardsSet.size;
    solvedIdeCount = (typeof countSolvedIdeTasks === 'function') ? countSolvedIdeTasks(solvedIdeMap) : 0;
    if(typeof window !== 'undefined'){
      window.__dashCapitalMemo = {
        rev: capRev,
        solvedRef: solvedIdeMap,
        totalIdeTasks: totalIdeTasks,
        knownCardsCount: knownCardsCount,
        studiedCardsCount: studiedCardsCount,
        solvedIdeCount: solvedIdeCount
      };
    }
  }
  const solvedIdePct = totalIdeTasks > 0 ? Math.min(100, Math.round((solvedIdeCount / totalIdeTasks) * 100)) : 0;
  const capitalPct = studiedCardsCount > 0
    ? Math.min(100, Math.round((knownCardsCount / studiedCardsCount) * 100))
    : solvedIdePct;

  const stagesHTML = !d.isSrs ? `
    <div class="dash-stages${d.stages.length === 3 ? ' dash-stages--3' : ''}">
      ${d.stages.map((st, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const upperLabel = st.key === 'theory' ? 'ТЕОРИЯ'
          : (st.key === 'cards' ? 'КАРТОЧКИ'
          : (st.key === 'practice' ? 'ПРАКТИКА' : 'ЗАЧЁТ'));
        return `
        <a href="${st.href}" class="dash-stage-pill${st.done ? ' is-done' : (st.active ? ' is-active' : '')}">
          <span>${st.done ? '✓' : (st.active ? '●' : '○')}</span>
          <span>${num} ${upperLabel}</span>
        </a>`;
      }).join('')}
    </div>` : '';

  const moduleRowsHTML = d.curUnitSkills.map((sk, idx) => {
    const skTitle = String(sk.title || '').replace(/^[\d.]+\s*[:·•\-]\s*/i, '').replace(/^[·•\-]\s*/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    const isDone = getSkillMP(sk.id) >= 100;
    const isCur = d.focusTargetSk && sk.id === d.focusTargetSk.id;
    const trk = (typeof getTrackForSkill === 'function') ? getTrackForSkill(sk.id) : null;
    const skHref = trk ? `#${trk.routePrefix}/skill/${sk.id}` : `#/lesson/${sk.id}`;
    return `
      <a href="${skHref}" class="dash-spoiler__row${isCur ? ' is-cur' : ''}">
        <span>${idx + 1}. ${escapeHtmlStr(skTitle)}</span>
        <span style="color:${isDone ? 'var(--dash-accent)' : (isCur ? 'var(--dash-accent)' : 'var(--dash-muted)')};">${isDone ? '✓' : (isCur ? '●' : '○')}</span>
      </a>`;
  }).join('');

  const trackDefs = [
    { key: 'python', name: 'Python Core', baseRole: 'Фундамент' },
    { key: 'web', name: 'Web & HTTP', baseRole: 'Фундамент' },
    { key: 'backend', name: 'FastAPI & DRF', baseRole: 'Следующий этап' },
    { key: 'databases', name: 'SQL и БД', baseRole: 'Следующий этап' },
    { key: 'algorithms', name: 'Алгоритмы', baseRole: 'Следующий этап' },
    { key: 'architecture', name: 'Архитектура', baseRole: 'Следующий этап' },
    { key: 'infra', name: 'Docker & Инфра', baseRole: 'Следующий этап' }
  ];
  const tracksWithPct = trackDefs.map(tr => {
    const stat = (typeof calculateKhanMastery === 'function') ? calculateKhanMastery(tr.key) : { pct: 0, m: 0, total: 0 };
    const pct = Number(stat.pct) || 0;
    const mastered = Number(stat.m) || 0;
    const total = Number(stat.total) || 0;
    const role = pct >= 100 ? 'Закрыто'
      : (pct >= 60 ? 'Фундамент'
      : (pct > 0 ? 'В фокусе' : tr.baseRole));
    const genWord = (total % 10 === 1 && total % 100 !== 11) ? 'темы' : 'тем';
    return {
      ...tr,
      pct,
      role,
      countLabel: total > 0 ? `${mastered} из ${total} ${genWord}` : '—'
    };
  });

  const curFilter = window.dashTrackFilter || 'all';
  const filteredTracks = tracksWithPct.filter(tr => {
    if(curFilter === 'high') return tr.pct >= 60;
    if(curFilter === 'active') return tr.pct < 60;
    return true;
  });

  const tracksHTML = filteredTracks.length > 0
    ? filteredTracks.map(tr => `
      <a href="#/map" onclick="if(window.selectKhanTrack) window.selectKhanTrack('${tr.key}');" class="dash-glass dash-track-item">
        <div class="dash-track-item__top">
          <span class="dash-track-item__name">${tr.name}</span>
          <span class="dash-track-item__pct${tr.pct > 0 ? ' is-pos' : ''}">${tr.pct > 0 ? tr.pct + '%' : '—'}</span>
        </div>
        <div class="dash-progress">
          <div class="dash-progress__fill${tr.pct <= 0 ? ' is-zero' : ''}" style="width:${tr.pct}%;"></div>
        </div>
        <div class="dash-track-item__sub">
          <span class="dash-track-item__role">${tr.role}</span>
          <span class="dash-track-item__count">${tr.countLabel}</span>
        </div>
      </a>`).join('')
    : `<div class="dash-glass" style="grid-column:1/-1;padding:16px;font-size:0.82rem;color:var(--dash-muted);text-align:center;">В этой категории пока нет направлений — продолжай текущий маршрут.</div>`;

  const hasSpoiler = d.curUnitSkills.length > 0;
  const heroSub = (d.isSrs && d.srsDue > 15)
    ? 'Спокойный мини-спринт из 15 карточек — остальное подождёт'
    : d.sub;
  let ctaLabel = 'Продолжить';
  if(d.isSrs && d.srsDue > 15){
    ctaLabel = 'Начать спринт (15)';
  } else if(d.dashBtnText){
    ctaLabel = d.dashBtnText;
  }

  return `
    <div class="container dashboard-container dash-stage">
      <!-- 1. Горизонт Эшелонов -->
      <div class="dash-glass dash-horizon">
        <div class="dash-horizon__head">
          <div class="dash-rhythm__left">
            <span class="dash-rhythm__rank">${escapeHtmlStr(d.readinessRank)}</span>
            ${d.activeEchProg ? `<span class="dash-rhythm__ech-pill">Эшелон ${echTier} · ${echTitle} <b>${echPct}%</b></span>` : ''}
          </div>
          ${horizonRemainingText ? `<span class="dash-horizon__remaining">${horizonRemainingText}</span>` : ''}
        </div>
        ${horizonNodesHTML ? `<div class="dash-horizon__rail" style="--ech-count:${Math.max(1, Math.min(6, horizonEchelons.length))};">${horizonNodesHTML}</div>` : ''}
      </div>

      <!-- 2. Плоды труда (3 колонки без дублей) -->
      <div class="dash-glass dash-dock">
        <a href="#/path" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Ритм</span>
            <span class="dash-dock__val dash-dock__val--amber">${d.streakDays}<em> ${d.streakDays > 0 ? 'дн. подряд' : 'дн.'}</em></span>
          </div>
          <div class="dash-rhythm-strip" role="img" aria-label="Активность за 7 дней">${rhythmStripHTML}</div>
          <div class="dash-dock__sub">${d.streakDays > 0 ? 'Серия активности · последние 7 дн.' : 'Сделай первый шаг сегодня'}</div>
        </a>
        <a href="${d.lessonDirectRoute}" class="dash-dock__col${d.goalPct >= 100 ? ' is-goal-done' : ''}">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Итог дня</span>
            <span class="dash-dock__val${d.tXp > 0 ? ' dash-dock__val--accent' : ''}">${d.tXp}<em> XP</em></span>
          </div>
          <div class="dash-progress">
            <div class="dash-progress__fill${d.goalPct <= 0 ? ' is-zero' : ''}" style="width:${d.goalPct}%;"></div>
          </div>
          <div class="dash-dock__sub">${goalStatusText}</div>
        </a>
        <a href="#/practice" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Освоенный капитал</span>
            <span class="dash-dock__val dash-dock__val--accent">${knownCardsCount}<em> ${pluralizeRuCards(knownCardsCount)}</em></span>
          </div>
          <div class="dash-progress">
            <div class="dash-progress__fill${capitalPct <= 0 ? ' is-zero' : ''}" style="width:${capitalPct}%;"></div>
          </div>
          <div class="dash-dock__sub">Zen IDE: ${solvedIdeCount} из ${totalIdeTasks} задач</div>
        </a>
      </div>

      <!-- 3. Главная карточка действия (Hero + Родной изумрудный CTA) -->
      <div class="dash-card ${d.isSrs ? 'dash-card--srs' : ''}">
        <div class="dash-eyebrow">
          <span class="pulse-dot ${d.isSrs ? 'dash-dot--amber' : ''}" aria-hidden="true"></span>
          <span>${escapeHtmlStr(d.eyebrow)}</span>
        </div>
        <h1 class="dash-title">${escapeHtmlStr(d.dashTitle)}</h1>
        <p class="dash-sub">${escapeHtmlStr(heroSub)}</p>
        ${stagesHTML}
        ${d.pct > 0 ? `
          <div class="dash-progress-row">
            <div class="dash-progress" role="progressbar" aria-valuenow="${d.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Прогресс"><div class="dash-progress__fill" style="width:${d.pct}%;"></div></div>
            <span class="dash-progress-pct">${d.pct}%</span>
          </div>` : ''}
        <div class="dash-cta-row">
          <a href="${d.href}" class="dominant-btn btn-dominant-cta cocoon-focus-cta dash-cta" title="${escapeHtmlStr(d.tip)}">
            <span>${escapeHtmlStr(ctaLabel)}</span>
          </a>
          <a href="${d.secondaryHref}" class="dash-secondary">${d.secondaryHtml}</a>
        </div>
      </div>

      <!-- 4a. Темы модуля (компактный блок на 12 колонок) -->
      ${hasSpoiler ? `
        <details class="dash-glass dash-spoiler" ${state.dashAccordionOpen ? 'open' : ''} ontoggle="state.dashAccordionOpen = this.open; try{saveState(state);}catch(e){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', e); }">
          <summary>
            <span class="dash-spoiler__title">
              <span class="dash-spoiler__chev" aria-hidden="true">▸</span>
              <span>Темы модуля: ${escapeHtmlStr(d.cleanUnitTitle)}</span>
            </span>
            <span class="dash-spoiler__meta">
              <span>${d.unitDoneCount} из ${d.unitTotal}</span>
              <a href="#/path" class="dash-spoiler__path" onclick="event.stopPropagation();">Путь обучения</a>
            </span>
          </summary>
          <div class="dash-spoiler__list">${moduleRowsHTML}</div>
        </details>` : ''}

      <!-- 4b. Обзор 7 направлений (равная сетка 3 колонки) -->
      <div class="dash-tracks-wrap">
        <div class="dash-tracks-head">
          <span class="dash-tracks__title">Направления бэкенда</span>
          <div class="dash-tabs" role="group" aria-label="Фильтр направлений">
            <button type="button" class="dash-tab-btn${curFilter === 'all' ? ' is-active' : ''}" aria-pressed="${curFilter === 'all' ? 'true' : 'false'}" onclick="window.setDashTrackFilter('all')">Все (7)</button>
            <button type="button" class="dash-tab-btn${curFilter === 'high' ? ' is-active' : ''}" aria-pressed="${curFilter === 'high' ? 'true' : 'false'}" onclick="window.setDashTrackFilter('high')">Освоено &gt; 60%</button>
            <button type="button" class="dash-tab-btn${curFilter === 'active' ? ' is-active' : ''}" aria-pressed="${curFilter === 'active' ? 'true' : 'false'}" onclick="window.setDashTrackFilter('active')">В процессе</button>
          </div>
        </div>
        <div class="dash-tracks">${tracksHTML}</div>
      </div>
    </div>
  `;
};
window.viewDashboard = viewDashboard;

function renderDominantHeroCard(isMobile){
  const d = getDominantHeroCardData();
  const clickAttr = isMobile ? 'onclick="closeMobileDrawer();"' : '';
  const marginStyle = isMobile ? 'margin-bottom:8px;padding:9px 12px;display:block;height:auto;min-height:auto;overflow:visible;box-sizing:border-box;' : '';
  const btnStyle = isMobile ? 'padding:6px 10px;font-size:0.8rem;min-height:34px;height:auto;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border-radius:10px;width:100%;' : '';
  const titleStyle = isMobile ? 'font-size:0.84rem;margin-bottom:7px;line-height:1.25;' : '';

  return `
    <div class="card-laser" style="${marginStyle}cursor:default;user-select:none;">
      <div class="top-meta-row" style="${isMobile ? 'margin-bottom:4px;' : ''}">
        <span class="step-pill"><span class="pulse-dot"></span></span>
        <span class="eta-chip">${d.eta}</span>
      </div>
      <div class="card-mission-title" style="${titleStyle}">${escapeHtmlStr(d.title)}</div>
      <a href="${d.href}" ${clickAttr} class="dominant-btn" style="${btnStyle}text-decoration:none;display:flex;" title="${d.tip}">
        <span>${d.btnText}</span>
      </a>
    </div>
  `;
}

// 2. Single Source of Truth for Thermodynamic Cooldown Progress (Глобальное здоровье памяти)

// Функция мгновенного обновления термодинамических плашек накала памяти
function updateThermodynamicPills(){
  if(typeof getThermodynamicCooldownData !== 'function') return;
  const cdData = getThermodynamicCooldownData();
  ['sidebar', 'drawer'].forEach(pfx => {
    const cdLabel = document.getElementById(`${pfx}-cooldown-label`);
    const cdPill = document.getElementById(`${pfx}-cooldown-pill`);
    if(cdLabel && cdPill){
      const nextClass = cdData.cssClass ? `cooldown-pill sidebar-deck-cell ${cdData.cssClass}` : 'cooldown-pill sidebar-deck-cell';
      const nextTipHtml = `<div class="tooltip-tag" style="color:${cdData.tagColor};">${cdData.tooltipTag}</div>` + (cdData.tooltipDesc ? `<div class="tooltip-body">${cdData.tooltipDesc}</div>` : '');
      const styleKey = `${nextClass}|${cdData.bgGrad}|${cdData.borderCol}|${cdData.shadowGlow}|${cdData.textCol}`;
      if(cdPill.__lastThermoStyleKey !== styleKey){
        cdPill.__lastThermoStyleKey = styleKey;
        cdPill.className = nextClass;
        cdPill.style.background = cdData.bgGrad;
        cdPill.style.borderColor = cdData.borderCol;
        cdPill.style.boxShadow = cdData.shadowGlow;
        cdPill.style.color = cdData.textCol;
        cdPill.style.opacity = '1';
        cdPill.style.cursor = 'default';
      }
      if(cdLabel.__lastHtml !== cdData.labelHtml){
        cdLabel.__lastHtml = cdData.labelHtml;
        cdLabel.innerHTML = cdData.labelHtml;
      }

      let tipEl = cdPill.querySelector('.glass-hud-tooltip');
      if(!tipEl){
        tipEl = document.createElement('div');
        tipEl.className = 'glass-hud-tooltip';
        cdPill.appendChild(tipEl);
      }
      if(tipEl.__lastHtml !== nextTipHtml){
        tipEl.__lastHtml = nextTipHtml;
        tipEl.innerHTML = nextTipHtml;
      }
    }
  });

  // Автоматическая синхронизация текущего уровня прогрева горна за сутки
  try {
    ensureExtendedState();
    const dayVal = (typeof todayXp === 'function') ? todayXp() : (state && state.dailyXpByDate && state.dailyXpByDate[dateIsoKey()] || 0);
    document.querySelectorAll('.sprint-xp-pill').forEach(function(el){
      el.innerHTML = `🔥 +${dayVal}°C<span class="sprint-xp-subtext"> за сутки</span>`;
      el.title = `Прогрев горна за сутки: ${dayVal}°C`;
    });
  } catch(_e){}
}

// Непрерывная физическая шкала накала памяти и прогрева горна (предвычисленный PCHIP Spline)
const _THERMO_PCHIP_FNS = (function(){
  function createPchip(xs, ys){
    const n = xs.length;
    const del = [];
    for(let i = 0; i < n - 1; i++){
      del.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    }
    const d = new Array(n).fill(0);
    for(let i = 1; i < n - 1; i++){
      if(del[i - 1] * del[i] <= 0){
        d[i] = 0;
      } else {
        const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
        const w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]);
        d[i] = (w1 + w2) / (w1 / del[i - 1] + w2 / del[i]);
      }
    }
    d[0] = ((2 * (xs[1] - xs[0]) + (xs[2] - xs[1])) * del[0] - (xs[1] - xs[0]) * del[1]) / (xs[2] - xs[0]);
    if(d[0] * del[0] <= 0) d[0] = 0;
    else if(del[0] * del[1] < 0 && Math.abs(d[0]) > Math.abs(3 * del[0])) d[0] = 3 * del[0];

    d[n - 1] = ((2 * (xs[n - 1] - xs[n - 2]) + (xs[n - 2] - xs[n - 3])) * del[n - 2] - (xs[n - 1] - xs[n - 2]) * del[n - 3]) / (xs[n - 1] - xs[n - 3]);
    if(d[n - 1] * del[n - 2] <= 0) d[n - 1] = 0;
    else if(del[n - 2] * del[n - 3] < 0 && Math.abs(d[n - 1]) > Math.abs(3 * del[n - 2])) d[n - 1] = 3 * del[n - 2];

    return function(x){
      if(x <= xs[0]) return ys[0];
      if(x >= xs[n - 1]) return ys[n - 1];
      let idx = 0;
      for(let i = 0; i < n - 1; i++){
        if(xs[i] <= x && x <= xs[i + 1]){
          idx = i;
          break;
        }
      }
      const h = xs[idx + 1] - xs[idx];
      const t = (x - xs[idx]) / h;
      const t2 = t * t;
      const t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1;
      const h10 = t3 - 2 * t2 + t;
      const h01 = -2 * t3 + 3 * t2;
      const h11 = t3 - t2;
      return h00 * ys[idx] + h10 * h * d[idx] + h01 * ys[idx + 1] + h11 * h * d[idx + 1];
    };
  }
  const XS = [0, 25, 50, 75, 90, 100];
  return {
    c1_r: createPchip(XS, [55,   145,  220,  248,  254,  255]),
    c1_g: createPchip(XS, [65,   20,   32,   115,  215,  255]),
    c1_b: createPchip(XS, [85,   38,   28,   20,   95,   255]),
    c1_a: createPchip(XS, [0.70, 0.78, 0.85, 0.88, 0.94, 1.00]),
    c2_r: createPchip(XS, [30,   95,   180,  230,  245,  254]),
    c2_g: createPchip(XS, [40,   14,   20,   80,   160,  248]),
    c2_b: createPchip(XS, [55,   24,   18,   12,   30,   195]),
    c2_a: createPchip(XS, [0.85, 0.88, 0.90, 0.92, 0.95, 0.98]),
    c3_r: createPchip(XS, [15,   28,   55,   95,   160,  234]),
    c3_g: createPchip(XS, [20,   10,   12,   28,   65,   179]),
    c3_b: createPchip(XS, [30,   15,   12,   8,    12,   8]),
    c3_a: createPchip(XS, [0.95, 0.96, 0.96, 0.96, 0.96, 0.95]),
    br_r: createPchip(XS, [148,  244,  251,  253,  254,  255]),
    br_g: createPchip(XS, [163,  63,   113,  186,  240,  255]),
    br_b: createPchip(XS, [184,  94,   133,  116,  138,  255]),
    br_a: createPchip(XS, [0.38, 0.65, 0.78, 0.85, 0.90, 0.98]),
    gl_r: createPchip(XS, [148,  244,  239,  249,  245,  251]),
    gl_g: createPchip(XS, [163,  63,   68,   115,  158,  191]),
    gl_b: createPchip(XS, [184,  94,   68,   22,   11,   36]),
    gl_a: createPchip(XS, [0.18, 0.35, 0.45, 0.55, 0.65, 0.70]),
    temp_fn: createPchip(XS, [20, 600, 850, 1050, 1200, 1350])
  };
})();

function getThermodynamicCooldownData(){
  ensureExtendedState();
  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const memoKey = (window.__stateRevision || 1) + ':' + today;
  if(window.__thermoCooldownMemo && window.__thermoCooldownMemo.key === memoKey){
    return window.__thermoCooldownMemo.val;
  }
  if(typeof syncStage1LessonsToSrs === 'function') syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};
  const ratings = state.cardRatings || {};
  const decks = (typeof ALL_DECKS_COMBINED !== 'undefined') ? ALL_DECKS_COMBINED : {};

  let totalStudied = 0;
  let overdueCount = 0;
  const countedKeys = new Set();

  Object.keys(srsMap).forEach(k => {
    const item = srsMap[k];
    if(item && typeof item === 'object'){
      const parts = k.split(':');
      const did = parts[0];
      const cIdx = parseInt(parts[1], 10);
      if(!decks[did] || !decks[did].cards || !decks[did].cards[cIdx]) return;
      totalStudied++;
      countedKeys.add(k);
      if(item.dueDate && item.dueDate <= today){
        overdueCount++;
      }
    }
  });

  Object.keys(ratings).forEach(k => {
    if(countedKeys.has(k)) return;
    const r = Number(ratings[k]);
    if(r > 0){
      const parts = k.split(':');
      const did = parts[0];
      const cIdx = parseInt(parts[1], 10);
      if(!decks[did] || !decks[did].cards || !decks[did].cards[cIdx]) return;
      totalStudied++;
      countedKeys.add(k);
      if(r >= 1 && r <= 2){
        overdueCount++;
      }
    }
  });

  const noteSrsStats = (typeof getNoteSpacedRepetitionStats === 'function') ? getNoteSpacedRepetitionStats() : { dueCount: 0, totalStudiedNotesCount: 0 };
  const notesDue = Number(noteSrsStats.dueCount) || 0;
  const notesTotal = Number(noteSrsStats.totalStudiedNotesCount) || notesDue;
  totalStudied += notesTotal;
  overdueCount += notesDue;

  let pct = 100;
  if(totalStudied === 0){
    pct = 100; // Память свежа и готова к знаниям (100% соблюдение No-Demotivating-Zeros)
  } else if(overdueCount >= totalStudied){
    pct = 0;
  } else {
    pct = Math.max(0, Math.min(100, Math.round(((totalStudied - overdueCount) / totalStudied) * 100)));
  }

  // При наличии долга процент не может быть 100%
  if(overdueCount > 0 && pct === 100){
    pct = 99;
  }

  const fns = _THERMO_PCHIP_FNS;
  const c1 = [Math.round(fns.c1_r(pct)), Math.round(fns.c1_g(pct)), Math.round(fns.c1_b(pct)), +fns.c1_a(pct).toFixed(2)];
  const c2 = [Math.round(fns.c2_r(pct)), Math.round(fns.c2_g(pct)), Math.round(fns.c2_b(pct)), +fns.c2_a(pct).toFixed(2)];
  const c3 = [Math.round(fns.c3_r(pct)), Math.round(fns.c3_g(pct)), Math.round(fns.c3_b(pct)), +fns.c3_a(pct).toFixed(2)];
  const border = [Math.round(fns.br_r(pct)), Math.round(fns.br_g(pct)), Math.round(fns.br_b(pct)), +fns.br_a(pct).toFixed(2)];
  const glow = [Math.round(fns.gl_r(pct)), Math.round(fns.gl_g(pct)), Math.round(fns.gl_b(pct)), +fns.gl_a(pct).toFixed(2)];
  const curTemp = Math.round(fns.temp_fn(pct));

  let phaseName = 'Белое каление';
  if(pct < 25) phaseName = 'Остывшая сталь';
  else if(pct < 50) phaseName = 'Тёмно-вишнёвый жар';
  else if(pct < 75) phaseName = 'Ярко-алый горн';
  else if(pct < 90) phaseName = 'Оранжевый накал';
  else if(pct < 100) phaseName = 'Янтарно-золотой кристалл';

  const c1Str = `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, ${c1[3]})`;
  const c2Str = `rgba(${c2[0]}, ${c2[1]}, ${c2[2]}, ${c2[3]})`;
  const c3Str = `rgba(${c3[0]}, ${c3[1]}, ${c3[2]}, ${c3[3]})`;

  const bgGrad = `linear-gradient(145deg, ${c1Str} 0%, ${c2Str} 50%, ${c3Str} 100%)`;
  const borderCol = `rgba(${border[0]}, ${border[1]}, ${border[2]}, ${border[3]})`;
  const tagColor = borderCol;

  // Абсолютно непрерывное многослойное свечение без ступеньки на 100%
  const topHighlightAlpha = +(0.18 + 0.77 * (pct / 100)).toFixed(2);
  const glowRadius = Math.round(8 + 14 * (pct / 100));
  const innerCoreAlpha = (pct >= 75) ? +((pct - 75) / 25 * 0.50).toFixed(2) : 0;
  const coronaAlpha = (pct >= 85) ? +((pct - 85) / 15 * 0.45).toFixed(2) : 0;

  let shadowGlow = `inset 0 1px 1.5px rgba(255, 255, 255, ${topHighlightAlpha}), 0 0 ${glowRadius}px rgba(${glow[0]}, ${glow[1]}, ${glow[2]}, ${glow[3]})`;
  if(innerCoreAlpha > 0){
    shadowGlow += `, inset 0 0 10px rgba(255, 255, 255, ${innerCoreAlpha})`;
  }
  if(coronaAlpha > 0){
    shadowGlow += `, 0 0 ${Math.round(20 + 8 * (pct / 100))}px rgba(251, 191, 36, ${coronaAlpha})`;
  }

  // Единая кристальная типографика с деликатным контурным ореолом для 0 скачков
  const isTriumph = (pct >= 100);
  const textCol = isTriumph ? '#0f172a' : '#ffffff';
  const textShadow = isTriumph
    ? '0 1px 0 rgba(255, 255, 255, 0.65)'
    : ((pct >= 90)
      ? '0 1px 2px rgba(0, 0, 0, 0.75), 0 0 8px rgba(251, 191, 36, 0.65)'
      : '0 1px 2px rgba(0, 0, 0, 0.70)');

  const iconStr = (pct < 25) ? '🥀' : (pct < 50 ? '🌱' : (pct < 75 ? '🌹' : (pct < 90 ? '🌺' : '✨')));
  const cssClass = isTriumph ? 'optics-dazzling-triumph' : '';
  const labelHtml = isTriumph
    ? '<span class="dazzling-gold-text">✨ 100%</span>'
    : `<span style="color:${textCol};font-weight:800;text-shadow:${textShadow};">${iconStr} ${pct}%</span>`;
  const tooltipTag = `${phaseName} (${curTemp}°C)`;
  const tooltipDesc = '';
  const pillStyle = `background:${bgGrad};border-color:${borderCol};box-shadow:${shadowGlow};color:${textCol};`;

  const thermoRes = {
    pct,
    cssClass,
    labelHtml,
    tooltipTag,
    tooltipDesc,
    tagColor,
    bgGrad,
    borderCol,
    shadowGlow,
    textCol,
    pillStyle,
    c1Str,
    c2Str,
    c3Str
  };
  window.__thermoCooldownMemo = { key: memoKey, val: thermoRes };
  return thermoRes;
}

// 3. Single Source of Truth for Unified Navigation Groups
const UNIFIED_NAV_SECTIONS = [
  { id: 'top', title: null, routes: ['/', '/path'] },
  { id: 'trainers', title: 'Тренажёры', routes: ['/srs', '/practice', '/mock'] },
  { id: 'tools', title: 'Инструменты', routes: ['/map', '/docs', '/sandbox'] }
];

function renderUnifiedNavLinks(isMobile, curRoute){
  const rawRoute = (curRoute !== undefined && curRoute !== null)
    ? curRoute
    : (typeof currentRoute === 'function'
        ? currentRoute()
        : (typeof currentRoute === 'string'
            ? currentRoute
            : ((typeof location !== 'undefined' && location.hash) ? location.hash.replace('#', '') : '/')));
  const activeRoute = String(rawRoute || '/');
  const cardSrsStats = (typeof getSpacedRepetitionStats === 'function') ? getSpacedRepetitionStats() : { dueTodayCardsCount: 0 };
  const noteSrsStats = (typeof getNoteSpacedRepetitionStats === 'function') ? getNoteSpacedRepetitionStats() : { dueCount: 0 };
  const pracSrsStats = (typeof getPracticeSrsStats === 'function') ? getPracticeSrsStats() : { availableToday: 0 };
  const hasDueCards = (Number(cardSrsStats.dueTodayCardsCount) || 0) > 0 || (Number(noteSrsStats.dueCount) || 0) > 0 || (Number(pracSrsStats.availableToday) || 0) > 0;

  return UNIFIED_NAV_SECTIONS.map(section => {
    const headerHtml = section.title
      ? (isMobile
          ? `<div class="drawer-nav-section-title">${section.title}</div>`
          : `<div class="nav-group-label">${section.title}</div>`)
      : '';

    const linksHtml = section.routes.map(r => {
      const it = NAV_ITEMS.find(item => item.route === r);
      if(!it) return '';

      const isSrs = (it.route === '/srs');
      const isSrsRootActive = isSrs && (
        activeRoute === '/srs' ||
        activeRoute.indexOf('/srs?') === 0 ||
        activeRoute === '/interval'
      );
      const isSrsChildActive = isSrs && (
        activeRoute === '/cards' ||
        activeRoute.indexOf('/cards') === 0 ||
        activeRoute === '/notes-review' ||
        activeRoute.indexOf('/notes-review') === 0 ||
        activeRoute === '/practice-review' ||
        activeRoute.indexOf('/practice-review') === 0
      );
      const isSrsActive = isSrsRootActive || isSrsChildActive;

      const isMockRouteActive = (it.route === '/mock') && (activeRoute === '/mock' || activeRoute.indexOf('/mock') === 0);
      const hasActiveChild = isSrsChildActive || isMockRouteActive;
      const isActive = isSrs ? isSrsRootActive : (activeRoute === it.route);
      const cls = isMobile
        ? `drawer-nav-link ${isActive ? 'active' : ''} ${hasActiveChild ? 'has-active-child' : ''}`
        : `navlink ${isActive ? 'active' : ''} ${hasActiveChild ? 'has-active-child' : ''}`;
      const clickAttr = isMobile ? 'onclick="closeMobileDrawer();"' : '';

      let dotHtml = '';
      if(it.route === '/srs'){
        dotHtml = hasDueCards ? `<span class="activity-dot" style="${isMobile ? 'margin-left:auto;' : ''}" title="Есть темы для повторения"></span>` : '';
      } else if(it.route === '/mock'){
        const activeEv = (typeof getActiveScheduledEvent === 'function') ? getActiveScheduledEvent() : null;
        const isUpcomingEv = !!(activeEv && !activeEv.completed && Number(activeEv.date) > Date.now());
        if(isUpcomingEv){
          const mockDotTitle = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui && window.PRIVATE_PROFILE_DATA.ui.sidebarMockDotTitle) || 'Активна подготовка к собеседованию';
          dotHtml = `<span class="swr-pulse-dot" style="margin-left:auto;" title="${escapeHtmlStr(mockDotTitle)}"></span>`;
        }
      }

      let subListHtml = '';
      if(it.route === '/srs'){
        const isPracticeReviewActive = isSrsChildActive && (
          activeRoute === '/practice-review' ||
          activeRoute.indexOf('/practice-review') === 0
        );
        const isNotesActive = isSrsChildActive && !isPracticeReviewActive && (
          activeRoute === '/notes-review' ||
          activeRoute.indexOf('/notes-review') === 0 ||
          activeRoute.indexOf('tab=notes') !== -1 ||
          (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.hubTab === 'notes')
        );
        const isCardsActive = isSrsChildActive && !isNotesActive && !isPracticeReviewActive;

        const dueCards = Number(cardSrsStats.dueTodayCardsCount) || 0;
        const dueNotes = Number(noteSrsStats.dueCount) || 0;
        const duePractice = Number(pracSrsStats.availableToday) || 0;

        const cardsDotHtml = dueCards > 0 ? `<span class="nav-sub-breath-dot" title="Есть карточки для повторения"></span>` : '';
        const notesDotHtml = dueNotes > 0 ? `<span class="nav-sub-breath-dot" title="Есть конспекты для повторения"></span>` : '';
        const practiceDotHtml = duePractice > 0 ? `<span class="nav-sub-breath-dot" title="Есть задачи для повторения"></span>` : '';

        const subItemClsCards = `nav-sub-item ${isCardsActive ? 'active' : ''}`;
        const subItemClsNotes = `nav-sub-item ${isNotesActive ? 'active' : ''}`;
        const subItemClsPractice = `nav-sub-item ${isPracticeReviewActive ? 'active' : ''}`;

        subListHtml = `
          <div class="nav-sub-list ${isSrsActive ? 'has-active-child' : ''}" id="${isMobile ? 'drawer' : 'sidebar'}-srs-sublist">
            <a href="#/practice-review" class="${subItemClsPractice}" data-route="/practice-review" data-srs-subtab="practice" ${clickAttr}>
              <span>Практика</span>
              ${practiceDotHtml}
            </a>
            <a href="#/cards" class="${subItemClsCards}" data-route="/cards" data-srs-subtab="cards" ${clickAttr}>
              <span>Карточки</span>
              ${cardsDotHtml}
            </a>
            <a href="#/notes-review" class="${subItemClsNotes}" data-route="/notes-review" data-srs-subtab="notes" ${clickAttr}>
              <span>Конспекты</span>
              ${notesDotHtml}
            </a>
          </div>
        `;
      } else if(it.route === '/mock'){
        const isMockRouteActive = (activeRoute === '/mock' || activeRoute.indexOf('/mock') === 0);
        const tiState = (typeof techInterviewState !== 'undefined' && techInterviewState)
          ? techInterviewState
          : (typeof loadTechInterviewState === 'function' ? loadTechInterviewState() : { activeMode: 'hr' });
        const curMode = (activeRoute === '/mock/tech') ? 'tech' : ((activeRoute === '/mock/hr') ? 'hr' : ((tiState && tiState.activeMode === 'tech') ? 'tech' : 'hr'));
        const isHrSubActive = isMockRouteActive && curMode === 'hr';
        const isTechSubActive = isMockRouteActive && curMode === 'tech';

        const subItemClsHr = `nav-sub-item ${isHrSubActive ? 'active' : ''}`;
        const subItemClsTech = `nav-sub-item ${isTechSubActive ? 'active' : ''}`;

        subListHtml = `
          <div class="nav-sub-list ${isMockRouteActive ? 'has-active-child' : ''}" id="${isMobile ? 'drawer' : 'sidebar'}-mock-sublist">
            <a href="#/mock/hr" class="${subItemClsHr}" data-route="/mock/hr" data-screening-mode="hr" ${clickAttr}>
              <span>HR-скрининг</span>
            </a>
            <a href="#/mock/tech" class="${subItemClsTech}" data-route="/mock/tech" data-screening-mode="tech" ${clickAttr}>
              <span>Техническое интервью</span>
            </a>
          </div>
        `;
      }

      if(isMobile){
        return `
          <a href="#${it.route}" class="${cls}" ${clickAttr}>
            <div style="display:flex;align-items:center;gap:10px;">
              ${ICONS[it.icon] || ''}
              <span>${it.label}</span>
            </div>
            ${dotHtml}
          </a>
          ${subListHtml}
        `;
      } else {
        return `
          <a href="#${it.route}" class="${cls}" data-route="${it.route}">
            ${ICONS[it.icon] || ''}
            <span>${it.label}</span>
            ${dotHtml}
          </a>
          ${subListHtml}
        `;
      }
    }).join('');

    return headerHtml + linksHtml;
  }).join('');
}

// 4. Single Source of Truth for Unified Sidebar Footer HUD
function buildUnifiedSidebarFootHTML(isMobile){
  const cdData = getThermodynamicCooldownData();
  const pomoTime = (typeof pomoState !== 'undefined' && pomoState && pomoState.timeStr) ? pomoState.timeStr : '15:00';
  const prefix = isMobile ? 'drawer' : 'sidebar';
  const streakDays = (typeof state !== 'undefined' && state && state.streak) ? state.streak : 0;

  return `
    <div class="sidebar-hud-deck" id="${prefix}-hud-capsule">
      <button class="sidebar-hud-search-btn" id="${prefix}-quick-search-btn" data-open-quick-search="" ${isMobile ? 'onclick="if(typeof closeMobileDrawer === \'function\') closeMobileDrawer(true);"' : ''} type="button" aria-label="Быстрый поиск по темам" title="Быстрый поиск (Ctrl+K)">
        ${ICONS.search}
        <span>Поиск...</span>
      </button>
      <button class="theme-pill-toggle" id="${isMobile ? 'drawer-theme-btn' : 'theme-toggle-d'}" ${isMobile ? 'onclick="toggleTheme();"' : ''} role="switch" aria-checked="true" aria-label="Сменить тему оформления" title="Сменить тему оформления">
        <span class="theme-pill-track">
          <span class="theme-pill-icon theme-pill-sun" aria-hidden="true">${ICONS.sun}</span>
          <span class="theme-pill-icon theme-pill-moon" aria-hidden="true">${ICONS.moon}</span>
          <span class="theme-pill-thumb" aria-hidden="true"></span>
        </span>
      </button>
      <button class="icon-btn-compact sidebar-settings-btn btn-ghost" id="${prefix}-settings-btn" data-open-settings-modal="" ${isMobile ? 'onclick="if(typeof closeMobileDrawer === \'function\') closeMobileDrawer(true);"' : ''} type="button" title="Настройки" aria-label="Настройки">${ICONS.settings}</button>
      <div class="cooldown-pill sidebar-deck-cell ${cdData.cssClass}" id="${prefix}-cooldown-pill" style="cursor:default;${cdData.pillStyle || ''}">
        <span id="${prefix}-cooldown-label">${cdData.labelHtml}</span>
        <div class="glass-hud-tooltip">
          <div class="tooltip-tag" style="color:${cdData.tagColor};">${cdData.tooltipTag}</div>
          ${cdData.tooltipDesc ? `<div class="tooltip-body">${cdData.tooltipDesc}</div>` : ''}
        </div>
      </div>
    </div>
  `;
}


renderNav = function(){
  const isMobViewport = (typeof window !== 'undefined' && window.innerWidth > 0 && window.innerWidth <= 880);
  const desk = document.getElementById('nav-desktop');
  const heroBox = document.getElementById('sidebar-hero-action-container');
  if(!isMobViewport){
    window.__desktopSidebarNeedsSync = false;
    if(heroBox){
      const nextHeroHtml = renderDominantHeroCard(false);
      if(heroBox.__lastHtml !== nextHeroHtml){
        heroBox.__lastHtml = nextHeroHtml;
        heroBox.innerHTML = nextHeroHtml;
      }
    }
    if(desk){
      const nextDeskHtml = renderUnifiedNavLinks(false);
      if(desk.__lastHtml !== nextDeskHtml){
        desk.__lastHtml = nextDeskHtml;
        desk.innerHTML = nextDeskHtml;
      }
      if(typeof updateSidebarLevelBadge === 'function') updateSidebarLevelBadge();

      // Update Streak in compact footer
      const streakNumEl = document.getElementById('streak-num-d');
      if(streakNumEl){
        streakNumEl.textContent = (typeof state !== 'undefined' && state.streak) ? state.streak : 0;
      }

      // Cooldown pill SSOT (Плавная термодинамическая интерполяция каждого 1%)
      if(typeof updateThermodynamicPills === 'function'){
        updateThermodynamicPills();
      }
    }
  } else {
    window.__desktopSidebarNeedsSync = true;
    const streakNumEl = document.getElementById('streak-num-d');
    if(streakNumEl){
      streakNumEl.textContent = (typeof state !== 'undefined' && state.streak) ? state.streak : 0;
    }
    if(typeof updateThermodynamicPills === 'function'){
      updateThermodynamicPills();
    }
    if(!window.__desktopNavResizeBound && typeof window !== 'undefined' && typeof window.addEventListener === 'function'){
      window.__desktopNavResizeBound = true;
      window.addEventListener('resize', function(){
        if(window.innerWidth > 880 && window.__desktopSidebarNeedsSync){
          window.__desktopSidebarNeedsSync = false;
          if(typeof renderNav === 'function') renderNav();
        }
      });
    }
  }

  const mobItems = NAV_ITEMS.filter(it => it.mobileTab);
  const cardSrsStatsMob = (typeof getSpacedRepetitionStats === 'function') ? getSpacedRepetitionStats() : { dueTodayCardsCount: 0 };
  const noteSrsStatsMob = (typeof getNoteSpacedRepetitionStats === 'function') ? getNoteSpacedRepetitionStats() : { dueCount: 0 };
  const pracSrsStatsMob = (typeof getPracticeSrsStats === 'function') ? getPracticeSrsStats('all') : { availableToday: 0 };
  const cardsDueCountMob = Number(cardSrsStatsMob.dueTodayCardsCount) || 0;
  const notesDueCountMob = Number(noteSrsStatsMob.dueCount) || 0;
  const pracDueCountMob = Number(pracSrsStatsMob.availableToday) || 0;
  const hasDueMob = cardsDueCountMob > 0 || notesDueCountMob > 0 || pracDueCountMob > 0;

  function isMobTabActive(itRoute){
    const h = location.hash || '';
    if(itRoute === '/') return (!h || h === '#/' || h === '#/dashboard');
    if(itRoute === '/srs'){
      return h.startsWith('#/srs') || h.startsWith('#/interval') || h.startsWith('#/cards') || h.startsWith('#/notes-review') || h.startsWith('#/practice-review');
    }
    return h.startsWith('#' + itRoute);
  }

  document.querySelectorAll('.tabbar').forEach(tb => {
    const existingItems = tb.querySelectorAll('.tabbar__item');
    const canPatchInPlace = existingItems.length === mobItems.length && existingItems.length > 0 && Array.prototype.every.call(existingItems, function(el, idx){
      return el && el.classList && typeof el.getAttribute === 'function' && el.getAttribute('data-route') === mobItems[idx].route;
    });
    if(canPatchInPlace){
      mobItems.forEach(function(it, idx){
        const el = existingItems[idx];
        const act = isMobTabActive(it.route);
        el.classList.toggle('active', Boolean(act));
        if(it.hasDueDot){
          const iconWrap = el.querySelector('.tabbar__icon-wrap');
          const curDot = el.querySelector('.tabbar__due-dot');
          if(hasDueMob && !curDot && iconWrap && typeof document !== 'undefined' && typeof document.createElement === 'function'){
            const dot = document.createElement('span');
            dot.className = 'tabbar__due-dot';
            dot.title = 'Есть темы для повторения';
            iconWrap.appendChild(dot);
          } else if(!hasDueMob && curDot && typeof curDot.remove === 'function'){
            curDot.remove();
          }
        }
      });
      return;
    }
    tb.innerHTML = mobItems.map(it => {
      const lbl = it.shortLabel || it.label;
      const act = isMobTabActive(it.route);
      const dotHtml = (it.hasDueDot && hasDueMob) ? '<span class="tabbar__due-dot" title="Есть темы для повторения"></span>' : '';
      return `<a href="#${it.route}" class="tabbar__item ${act ? 'active' : ''}" data-route="${it.route}">
        <span class="tabbar__icon-wrap">${ICONS[it.icon] || ICONS.dot}${dotHtml}</span>
        <span>${lbl}</span>
      </a>`;
    }).join('');
  });
};

// Smooth Theme Transition Wrapper (View Transition API + CSS smooth transition)

const _origToggleTheme = toggleTheme;

toggleTheme = function(){

  const runToggle = function(){

    try{ document.documentElement.classList.add('theme-transitioning'); }catch(e){}

    _origToggleTheme();

    setTimeout(function(){

      try{ document.documentElement.classList.remove('theme-transitioning'); }catch(e){}

    }, 360);

  };

  if(typeof document.startViewTransition === 'function'){

    try{ document.startViewTransition(runToggle); return; }catch(e){}

  }

  runToggle();

};
window.toggleTheme = toggleTheme;

// Floating Bug Report Logger ("🐞 Сообщить о баге")

function getCurrentBugContextString(){

  const route = currentRoute();

  let extra = '';

  if(route.indexOf('/skill/') !== -1 && pySkillViewState){

    extra = ` | skill=${pySkillViewState.sid} tab=${pySkillViewState.tab} note=${pySkillViewState.kId || ''} step=${(pySkillViewState.stepIdx||0)+1} chunk=${(pySkillViewState.chunkIdx||0)+1} deck=${pySkillViewState.fId || ''} card=${(pySkillViewState.cardIdx||0)+1} task=${pySkillViewState.taskId || ''}`;

  } else if(route === '/cards' && cardsHubState){

    extra = ` | deck=${cardsHubState.deckId || ''} card=${(cardsHubState.cardIdx||0)+1}`;

  } else if(route === '/practice' && practiceHubState){

    extra = ` | task=${practiceHubState.taskId || ''}`;

  } else if((route === '/diagnostic' || route === '/topic/diag') && diagState){

    extra = ` | diagStage=${diagState.stage} qIdx=${(diagState.idx||0)+1}`;

  }

  return `#${route}${extra}`;

}

function openBugReportModal(){

  ensureExtendedState();

  if(!Array.isArray(state.bugReports)) state.bugReports = [];

  const existing = document.getElementById('bug-report-modal');

  if(existing) existing.remove();

  const ctxStr = getCurrentBugContextString();

  const listHtml = state.bugReports.length === 0

    ? `<p class="meta">Пока нет сохранённых заметок об ошибках.</p>`

    : state.bugReports.slice().reverse().map((b, idx) =>

        `<div class="panel" style="padding:10px 12px;margin-bottom:8px;">

          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.75rem;" class="meta">

            <span><b>${escapeHtmlStr(b.context || '')}</b></span>

            <span>${escapeHtmlStr(b.createdAt || '')}</span>

          </div>

          <div style="margin-top:4px;font-size:.88rem;white-space:pre-wrap;">${escapeHtmlStr(b.text || '')}</div>

        </div>`

      ).join('');

  const mdExport = state.bugReports.map((b, i) => `${i+1}. [${b.context}] (${b.createdAt}): ${b.text}`).join('\n');

  const modal = document.createElement('div');

  modal.id = 'bug-report-modal';

  modal.className = 'modal-backdrop';

  modal.innerHTML = `

    <div class="modal-card">

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">

        <h2>🐞 Журнал замечаний и багов (${state.bugReports.length})</h2>

        <button class="btn btn-ghost" style="padding:6px 12px;" data-close-bug-modal>✕ Закрыть</button>

      </div>

      <p class="meta" style="margin-bottom:8px;">Текущий экран зафиксирован автоматически: <code>${escapeHtmlStr(ctxStr)}</code></p>

      <textarea id="bug-report-input" class="code-editor" style="min-height:88px;font-family:var(--font-b);" placeholder="Опиши ошибку, опечатку или неудобство на этом экране…"></textarea>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px;">

        <button class="btn btn-primary" data-save-bug-report>💾 Сохранить замечание</button>

        ${state.bugReports.length > 0 ? `<button class="btn btn-clay" data-copy-bug-reports>📋 Скопировать все (${state.bugReports.length})</button>` : ''}

        ${state.bugReports.length > 0 ? `<button class="btn btn-ghost" data-download-bug-reports>⬇️ Скачать .json</button>` : ''}

      </div>

      <textarea id="bug-reports-export-box" class="sr-only" readonly>${escapeHtmlStr(mdExport)}</textarea>

      <div style="max-height:240px;overflow-y:auto;">${listHtml}</div>

    </div>`;

  document.body.appendChild(modal);

}

window.openBugReportModal = openBugReportModal;

let isSettingsModalOpen = false;
let _drawerSavedScrollY = 0;

function openMobileDrawer(){
  const existing = document.getElementById('mobile-drawer-modal');
  if(existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'mobile-drawer-modal';
  modal.className = 'mobile-side-drawer-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  const curRoute = (typeof currentRoute !== 'undefined') ? currentRoute : ((typeof location !== 'undefined' && location.hash) ? location.hash.replace('#', '') : '/');
  const mCount = (typeof state !== 'undefined' && state && Array.isArray(state.mastered)) ? state.mastered.length : 0;
  let level = 'Старт';
  if(mCount >= 80) level = 'Middle';
  else if(mCount >= 50) level = 'Junior+';
  else if(mCount >= 25) level = 'Junior 2';
  else if(mCount >= 10) level = 'Junior 1';

  modal.innerHTML = `
    <div class="mobile-side-drawer-panel">
      <!-- Header with Clickable Logo & Level Badge -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--line);">
        <div style="display:flex;align-items:center;gap:10px;cursor:default;user-select:none;">
          <svg class="brand-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="6" cy="6" r="2.2" fill="currentColor"/>
            <circle cx="18" cy="6" r="2.2" fill="currentColor"/>
            <circle cx="12" cy="18" r="2.2" fill="currentColor"/>
            <path d="M7.8 7.6 10.5 16M16.2 7.6 13.5 16M8.3 6h7.4" stroke="currentColor" stroke-width="2"/>
          </svg>
          <div>
            <div style="font-family:var(--font-d);font-size:1.12rem;font-weight:800;color:var(--ink);line-height:1.15;">Academy</div>
            <div style="font-size:0.78rem;color:var(--ink-muted);font-weight:500;">Python Backend</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="btn btn-ghost mobile-drawer-close-btn" style="padding:0;border-radius:10px;width:34px;height:34px;min-width:34px;min-height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:1px solid transparent;background:transparent;color:var(--ink-soft);transition:all 0.15s;" onclick="closeMobileDrawer();" aria-label="Закрыть меню" title="Закрыть меню">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:17px;height:17px;" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <!-- Single Dominant CTA: Hero-Action Card for Mobile -->
      ${renderDominantHeroCard(true)}

      <!-- Unified Nav Groups (Top, Тренажёры, Инструменты) -->
      ${renderUnifiedNavLinks(true, curRoute)}

      <div style="flex:1 1 auto;min-height:4px;"></div>

      <!-- Unified Footer HUD -->
      <div class="sidebar-foot" style="margin-top:auto;display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
        ${buildUnifiedSidebarFootHTML(true)}
      </div>
    </div>
  `;

  modal.addEventListener('click', function(e){
    if(e.target === modal) closeMobileDrawer();
  });

  // Закрытие мобильного drawer свайпом влево
  const drawerPanelEl = modal.querySelector('.mobile-side-drawer-panel');
  if(drawerPanelEl){
    let swipeStartX = 0, swipeStartY = 0;
    drawerPanelEl.addEventListener('touchstart', function(e){
      if(e.touches && e.touches.length === 1){
        swipeStartX = e.touches[0].clientX;
        swipeStartY = e.touches[0].clientY;
      }
    }, { passive: true });
    drawerPanelEl.addEventListener('touchend', function(e){
      if(!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - swipeStartX;
      const dy = e.changedTouches[0].clientY - swipeStartY;
      if(dx < -55 && Math.abs(dy) < 60) closeMobileDrawer();
    }, { passive: true });
  }

  // Запрет прокрутки фона при касании и свайпах
  modal.addEventListener('touchmove', function(e){
    const panel = modal.querySelector('.mobile-side-drawer-panel');
    if(!panel || e.target === modal || panel === e.target){
      e.preventDefault();
      return;
    }
    if(panel.scrollHeight <= panel.clientHeight){
      e.preventDefault();
      return;
    }
  }, { passive: false });

  // Запрет прокрутки фона колесиком мыши / тачпадом над бэкдропом
  modal.addEventListener('wheel', function(e){
    const panel = modal.querySelector('.mobile-side-drawer-panel');
    if(!panel || e.target === modal){
      e.preventDefault();
    }
  }, { passive: false });

  // Надёжный Scroll Lock фона с запоминанием позиции
  _drawerSavedScrollY = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${_drawerSavedScrollY}px`;
  document.body.style.width = '100%';
  document.body.style.overflow = 'hidden';
  document.body.classList.add('mobile-drawer-open');
  document.documentElement.classList.add('mobile-drawer-open');

  document.body.appendChild(modal);
  if(typeof applyThemeIcon === 'function') applyThemeIcon();
  requestAnimationFrame(() => modal.classList.add('is-open'));
}
window.openMobileDrawer = openMobileDrawer;

function closeMobileDrawer(immediate){
  const savedY = _drawerSavedScrollY || 0;
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';
  document.body.style.overflow = '';
  document.body.classList.remove('mobile-drawer-open');
  document.documentElement.classList.remove('mobile-drawer-open');
  window.scrollTo(0, savedY);

  const m = document.getElementById('mobile-drawer-modal');
  if(!m) return;
  if(immediate){
    if(m && m.parentNode) m.remove();
    return;
  }
  if(m.classList.contains('is-closing')) return;
  m.classList.add('is-closing');
  setTimeout(() => {
    if(m && m.parentNode) m.remove();
  }, 190);
}
window.closeMobileDrawer = closeMobileDrawer;

function openSettingsModal(){

  try { if(typeof closeMobileDrawer === 'function') closeMobileDrawer(true); } catch(_e){}

  ensureExtendedState();

  isSettingsModalOpen = true;

  const existing = document.getElementById('settings-modal');

  if(existing) existing.remove();

  const isGame = (state.pathViewMode !== 'pro');

  const isPro = (state.pathViewMode === 'pro');

  const pathNodeStyle = state.pathNodeStyle === 'button' ? 'button' : 'paw';

  const cutoff = (typeof getDayCutoffHour === 'function') ? getDayCutoffHour() : 4;

  const modal = document.createElement('div');

  modal.id = 'settings-modal';

  modal.className = 'modal-backdrop';

  modal.setAttribute('role', 'dialog');

  modal.setAttribute('aria-modal', 'true');

  modal.innerHTML = `

    <div class="modal-card settings-modal-card">

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">

        <h2 style="margin:0;font-size:1.35rem;display:flex;align-items:center;gap:10px;">

          <span>⚙️</span> Настройки платформы

        </h2>

        <button class="btn btn-ghost" style="padding:6px 12px;" data-close-settings-modal aria-label="Закрыть">✕ Закрыть</button>

      </div>

      <!-- Быстрый доступ ко всем разделам платформы (Mobile Hub) -->

      <div class="settings-section">

        <div class="settings-section-title">🧭 Разделы платформы</div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:8px;margin-top:10px;">

          <a href="#/" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">🏠 Дашборд</a>

          <a href="#/path" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">🗺️ Путь</a>

          <a href="#/map" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">📚 Карта модулей</a>

          <a href="#/practice" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">💻 Практика IDE</a>

          <a href="#/cards" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">🃏 Карточки</a>

          <a href="#/mock" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">💼 Собеседование</a>

          <a href="#/docs" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">📖 Справочник</a>

          <a href="#/sandbox" class="btn btn-ghost" onclick="closeSettingsModal();" style="text-decoration:none;justify-content:flex-start;font-size:0.82rem;padding:9px 12px;border-radius:12px;">🧪 Песочница</a>

        </div>

      </div>

      <!-- Режим экрана обучения -->

      <div class="settings-section">

        <div class="settings-section-title">🎓 Режим экрана «Путь»</div>

        <p class="meta" style="margin-bottom:12px;font-size:0.82rem;">Выберите предпочтительный стиль отображения программы обучения:</p>

        <div class="settings-mode-grid">

          <button type="button" class="settings-mode-card ${isGame ? 'active' : ''}" data-set-path-mode="game">

            <div class="settings-mode-card-header">

              <span class="settings-mode-icon">🎮</span>

              <span class="settings-mode-name">Игровой режим</span>

              ${isGame ? '<span class="settings-mode-badge">Активен</span>' : ''}

            </div>

            <div class="settings-mode-desc">Извилистая игровой путь с анимированными узлами и карточками юнитов.</div>

          </button>

          <button type="button" class="settings-mode-card ${isPro ? 'active' : ''}" data-set-path-mode="pro">

            <div class="settings-mode-card-header">

              <span class="settings-mode-icon">💼</span>

              <span class="settings-mode-name">Профессиональный</span>

              ${isPro ? '<span class="settings-mode-badge">Активен</span>' : ''}

            </div>

            <div class="settings-mode-desc">Структурированный список уроков по главам с верхней Hero-карточкой фокуса и бейджами «Теория + Практика».</div>

          </button>

        </div>

        <div class="path-node-style-picker" role="group" aria-label="Форма узлов игрового Пути">

          <div class="path-node-style-label">Форма узлов</div>

          <button type="button" class="path-node-style-btn ${pathNodeStyle === 'paw' ? 'active' : ''}" data-set-path-node-style="paw" aria-pressed="${pathNodeStyle === 'paw'}">🐾 Лапки</button>

          <button type="button" class="path-node-style-btn ${pathNodeStyle === 'button' ? 'active' : ''}" data-set-path-node-style="button" aria-pressed="${pathNodeStyle === 'button'}">◉ Кнопки</button>

        </div>

      </div>

      <!-- Тема и звук -->

      <div class="settings-section" style="margin-top:20px;">

        <div class="settings-section-title">🎨 Интерфейс и звук</div>

        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;">

          <button type="button" class="btn btn-ghost" id="settings-theme-toggle" style="flex:1;min-width:140px;">

            🌓 Тема: ${document.documentElement.getAttribute('data-theme') === 'light' ? 'Пергамент (Светлая)' : 'Обсидиан (Тёмная)'}

          </button>

          <button type="button" class="btn btn-ghost" id="settings-lang-toggle" style="flex:1;min-width:140px;">

            🌐 Язык: ${state.lang === 'en' ? 'English (EN)' : 'Русский (RU)'}

          </button>

          <button type="button" class="btn btn-ghost" id="settings-sound-toggle" style="flex:1;min-width:140px;">

            ${state.soundEnabled ? '🔊 Звук: Включён' : '🔇 Звук: Выключен'}

          </button>

          <button type="button" class="btn btn-ghost" id="settings-snow-toggle" style="flex:1;min-width:140px;">
            ${(window.isAcademySnowEnabled && window.isAcademySnowEnabled()) ? '❄️ Снег: Включён' : '❄️ Снег: Выключен'}
          </button>

          <button type="button" class="btn btn-ghost" data-action="toggle-srs-finish-mode" style="flex:1;min-width:170px;" title="Переключить режим завершения спринта (Дзен-пауза для глаз)">

            ${((state.srsSprintFinishMode || 'zen') === 'zen') ? '🧘 Дзен-пауза: Вкл' : '🧘 Дзен-пауза: Выкл'}

          </button>

          <button type="button" class="btn btn-ghost" id="settings-hotkeys-toggle" data-toggle-hotkey-hints style="flex:1;min-width:170px;" title="Отображать подсказки горячих клавиш на карточках">

            ${state.showHotkeyHints ? '⌨️ Подсказки клавиш: Вкл' : '⌨️ Подсказки клавиш: Выкл'}

          </button>


        </div>

        <p class="meta" style="margin:8px 0 0;font-size:0.78rem;color:var(--ink-muted);">Подсказки горячих клавиш (<kbd>Пробел</kbd>, <kbd>Esc</kbd>, <kbd>1</kbd>–<kbd>4</kbd>) на кнопках карточек. Сами клавиши активны всегда.</p>

      </div>

      <!-- Интервальное повторение (SRS) -->
      <div class="settings-section" style="margin-top:20px;">
        <div class="settings-section-title">🃏 Интервальное повторение (SRS)</div>
        <div class="sidebar-srs-settings" style="margin-top:10px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div style="font-size:0.85rem;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:6px;">
              <span>🧘</span> <span>Дзен-пауза при завершении спринта</span>
            </div>
            <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:2px;">Передышка и осмысление после повторения карточек</div>
          </div>
          <button type="button" class="btn btn-ghost" data-action="toggle-srs-finish-mode" style="padding:5px 12px;font-size:0.78rem;font-weight:700;border-radius:8px;background:var(--surface);color:${((state.srsSprintFinishMode || 'zen') === 'zen') ? 'var(--emerald)' : 'var(--ink-muted)'};border:1px solid var(--line);cursor:pointer;">
            ${((state.srsSprintFinishMode || 'zen') === 'zen') ? 'ВКЛ' : 'ВЫКЛ'}
          </button>
        </div>
        <div class="sidebar-srs-settings" style="margin-top:8px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div style="font-size:0.85rem;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:6px;">
              <span>⚡</span> <span>Режим «Интенсив» (до скрининга)</span>
            </div>
            <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:2px;">«Не знаю» возвращает карточку через 2–3 шага, короткие интервалы (0/1/1–2/2–3 дн)</div>
          </div>
          <button type="button" class="btn btn-ghost" data-action="toggle-srs-intensive-mode" style="padding:5px 12px;font-size:0.78rem;font-weight:700;border-radius:8px;background:var(--surface);color:${state.srsIntensiveMode ? '#fbbf24' : 'var(--ink-muted)'};border:1px solid var(--line);cursor:pointer;">
            ${state.srsIntensiveMode ? 'ВКЛ' : 'ВЫКЛ'}
          </button>
        </div>
      </div>

      <!-- Окончание суток (смена учебного дня) -->
      <div class="settings-section" style="margin-top:20px;">
        <div class="settings-section-title" style="display:flex;align-items:center;justify-content:space-between;">
          <span style="display:flex;align-items:center;gap:6px;">
            <span>🌙</span> <span>Окончание суток (смена учебного дня)</span>
          </span>
          <span class="settings-cutoff-badge" id="settings-cutoff-badge" style="font-size:0.80rem;font-weight:800;color:#f59e0b;font-family:var(--font-m);background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.30);padding:3px 9px;border-radius:999px;">
            ${String(cutoff).padStart(2, '0')}:00
          </span>
        </div>
        <p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);line-height:1.45;">
          Час смены суток для ударного режима (стрика), суточного опыта и очереди повторений. Занятия до этого часа засчитываются в зачёт предыдущего дня — это защищает стрик от сгорания при ночной учёбе.
        </p>

        <div class="settings-cutoff-controller" style="display:flex;flex-direction:column;gap:12px;padding:14px 16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--line);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <button type="button" class="btn btn-ghost" data-action="adjust-cutoff" data-delta="-1" title="Уменьшить на 1 час" style="width:38px;height:38px;min-width:38px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;font-size:1.15rem;font-weight:700;">
                −
              </button>
              <div style="display:flex;flex-direction:column;">
                <span id="settings-cutoff-display" style="font-size:1.25rem;font-weight:900;color:var(--ink);font-family:var(--font-m);letter-spacing:0.02em;line-height:1.2;">
                  ${String(cutoff).padStart(2, '0')}:00
                </span>
                <span id="settings-cutoff-desc" style="font-size:0.74rem;color:var(--ink-muted);font-weight:600;margin-top:2px;">
                  ${getCutoffDescription(cutoff)}
                </span>
              </div>
            </div>
            <button type="button" class="btn btn-ghost" data-action="adjust-cutoff" data-delta="1" title="Увеличить на 1 час" style="width:38px;height:38px;min-width:38px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;font-size:1.15rem;font-weight:700;">
              +
            </button>
          </div>

          <!-- Плавный ползунок от 00:00 до 23:00 -->
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:0.72rem;font-family:var(--font-m);color:var(--ink-muted);flex-shrink:0;">00:00</span>
            <input type="range" id="settings-cutoff-slider" min="0" max="23" step="1" value="${cutoff}" style="flex:1;accent-color:#f59e0b;cursor:pointer;height:6px;border-radius:999px;">
            <span style="font-size:0.72rem;font-family:var(--font-m);color:var(--ink-muted);flex-shrink:0;">23:00</span>
          </div>

          <!-- Быстрые пресеты -->
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;" role="group" aria-label="Быстрый выбор времени смены суток">
            <button type="button" class="btn btn-ghost cutoff-preset-chip ${cutoff === 0 ? 'active' : ''}" data-set-cutoff="0" style="padding:4px 10px;font-size:0.76rem;border-radius:8px;font-family:var(--font-m);${cutoff === 0 ? 'border-color:#f59e0b;color:#f59e0b;' : ''}">00:00 (Полночь)</button>
            <button type="button" class="btn btn-ghost cutoff-preset-chip ${cutoff === 2 ? 'active' : ''}" data-set-cutoff="2" style="padding:4px 10px;font-size:0.76rem;border-radius:8px;font-family:var(--font-m);${cutoff === 2 ? 'border-color:#f59e0b;color:#f59e0b;' : ''}">02:00</button>
            <button type="button" class="btn btn-ghost cutoff-preset-chip ${cutoff === 4 ? 'active' : ''}" data-set-cutoff="4" style="padding:4px 10px;font-size:0.76rem;border-radius:8px;font-family:var(--font-m);${cutoff === 4 ? 'border-color:#f59e0b;color:#f59e0b;' : ''}">04:00 (Anki)</button>
            <button type="button" class="btn btn-ghost cutoff-preset-chip ${cutoff === 5 ? 'active' : ''}" data-set-cutoff="5" style="padding:4px 10px;font-size:0.76rem;border-radius:8px;font-family:var(--font-m);${cutoff === 5 ? 'border-color:#f59e0b;color:#f59e0b;' : ''}">05:00</button>
            <button type="button" class="btn btn-ghost cutoff-preset-chip ${cutoff === 6 ? 'active' : ''}" data-set-cutoff="6" style="padding:4px 10px;font-size:0.76rem;border-radius:8px;font-family:var(--font-m);${cutoff === 6 ? 'border-color:#f59e0b;color:#f59e0b;' : ''}">06:00 (Утро)</button>
          </div>

          <!-- Информационный статус-плашка -->
          <div id="settings-cutoff-status-info" style="margin-top:4px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);font-size:0.76rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <span style="color:var(--ink-muted);">
              🗓 Учебный день: <strong style="color:var(--ink);">${formatEffectiveDateHuman()}</strong>
            </span>
            <span style="color:var(--emerald);font-weight:700;">
              ⏳ До смены дня: ${formatTimeUntilCutoff(cutoff)}
            </span>
          </div>
        </div>
      </div>

      <!-- Рубежные тесты: разбор и стартовая модалка -->

      <div class="settings-section" style="margin-top:20px;">

        <div class="settings-section-title">🧪 Рубежные тесты</div>

        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;">

          <button type="button" class="btn btn-ghost" data-ut-toggle-explain style="flex:1;min-width:170px;">

            ${state.utShowExplanations ? '📝 Разбор после ответа: Вкл' : '📝 Разбор после ответа: Выкл'}

          </button>

          <button type="button" class="btn btn-ghost" data-ut-toggle-skipmodal style="flex:1;min-width:170px;">

            ${state.utSkipStartModal ? '⏭️ Открывать тест без модалки: Вкл' : '⏭️ Открывать тест без модалки: Выкл'}

          </button>

        </div>

        <p class="meta" style="margin:10px 0 0;font-size:0.78rem;">Стартовая модалка — окно «Готовы начать тест?» перед рубежным тестом. Дублирует тихую ссылку под её кнопками.</p>

      </div>

      <!-- Дневной лимит практического SRS -->
      <div class="settings-section" style="margin-top:18px;border-top:1px solid var(--line);padding-top:16px;">
        <div class="settings-section-title">⏱️ Дневной лимит практического SRS</div>
        <p class="meta" style="margin:4px 0 10px;font-size:0.80rem;color:var(--ink-muted);">
          Ограничивает количество остывших задач на повторение в день в разделе «Интервалка → Практика».
        </p>
        <div class="settings-limit-grid" role="group" aria-label="Дневной лимит практического SRS">
          ${[
            { val: 0, label: 'Без лимита' },
            { val: 3, label: '3 задачи' },
            { val: 5, label: '5 задач' },
            { val: 10, label: '10 задач' }
          ].map(opt => {
            const curLim = (typeof getPracticeDailyLimit === 'function') ? getPracticeDailyLimit() : 0;
            return `<button type="button" class="settings-limit-btn ${curLim === opt.val ? 'active' : ''}" data-set-practice-limit="${opt.val}">${opt.label}</button>`;
          }).join('')}
        </div>
      </div>

      <!-- Данные и сброс -->
      <div class="settings-section" style="margin-top:20px;border-top:1px solid var(--line);padding-top:16px;">
        <div class="settings-section-title" style="display:flex;align-items:center;justify-content:space-between;">
          <span>💾 Управление данными и сохранение</span>
          <span id="settings-save-feedback" style="font-size:0.78rem;font-weight:700;color:var(--emerald);opacity:0;transition:opacity 0.25s ease;">✓ Прогресс сохранён</span>
        </div>
        <p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);">
          Мгновенная фиксация прогресса в памяти браузера и скачивание резервной копии .json:
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary" id="btn-settings-quick-save" data-action="quick-save-backup" style="font-size:0.86rem;font-weight:700;padding:9px 18px;border-radius:12px;display:inline-flex;align-items:center;gap:8px;box-shadow:0 4px 14px ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(16,185,129,0.28)'};">
            <span>💾</span> <span>Сохраниться</span>
          </button>
          <button type="button" class="btn btn-ghost" id="btn-settings-quick-upload" data-action="quick-upload-backup" style="font-size:0.84rem;padding:9px 14px;border-radius:12px;display:inline-flex;align-items:center;gap:6px;">
            <span>📂</span> <span>Загрузить бэкап</span>
          </button>
          <button type="button" class="btn btn-ghost" data-open-handover style="font-size:0.84rem;padding:9px 14px;border-radius:12px;display:inline-flex;align-items:center;gap:6px;">
            <span>🔄</span> <span>Перенос контекста</span>
          </button>
          <button type="button" class="btn btn-ghost" data-open-bug-modal style="font-size:0.84rem;padding:9px 14px;border-radius:12px;display:inline-flex;align-items:center;gap:6px;">
            <span>🐞</span> <span>Журнал замечаний</span>
          </button>
          <input type="file" id="settings-file-input" accept=".json,application/json" style="display:none;">
        </div>
      </div>

      ${(typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:')) ? `
      <!-- Сессия -->
      <div class="settings-section" id="settings-auth-section" style="margin-top:20px;border-top:1px solid var(--line);padding-top:16px;">
        <div class="settings-section-title">🔐 Сессия</div>
        <p class="meta" style="margin:4px 0 10px;font-size:0.78rem;color:var(--ink-muted);">
          ${(window.AUTH_STATUS && window.AUTH_STATUS.authenticated) ? 'Завершить текущую сессию доступа на этом устройстве.' : 'Войти для доступа к личному профилю и синхронизации.'}
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost" id="settings-auth-toggle" data-auth-action="toggle" style="font-size:0.84rem;padding:9px 14px;border-radius:12px;display:inline-flex;align-items:center;gap:8px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span class="auth-btn-label">${(window.AUTH_STATUS && window.AUTH_STATUS.authenticated) ? 'Выйти из сессии' : 'Войти'}</span>
          </button>
        </div>
      </div>
      ` : ''}

      <!-- Опасная зона: Сброс прогресса -->

      <div class="settings-section" style="margin-top:20px;border-top:1px solid rgba(239, 68, 68, 0.25);padding-top:16px;">

        <div class="settings-section-title" style="color:#f87171;display:flex;align-items:center;gap:6px;">

          <span>🚨 Опасная зона</span>

        </div>

        <p class="meta" style="margin:4px 0 10px;font-size:0.78rem;color:var(--ink-muted);">

          Сброс обнулит пройденные микро-шаги, карточки и решения. Резервная копия будет сохранена автоматически.

        </p>

        <div style="display:flex;gap:12px;flex-wrap:wrap;">

          <button type="button" class="btn btn-ghost" id="settings-reset-srs-queue-btn" style="font-size:0.85rem;color:#fbbf24;border-color:rgba(245,158,11,0.34);background:rgba(245,158,11,0.08);">

            🔄 Обнулить очередь SRS (сохранить историю)

          </button>

          <button type="button" class="btn btn-ghost" id="settings-reset-btn" style="font-size:0.85rem;color:#f87171;border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.06);">

            ⚠️ Сбросить прогресс

          </button>

        </div>

      </div>

    </div>`;

  document.body.appendChild(modal);

  const resetSrsQueueBtn = modal.querySelector('#settings-reset-srs-queue-btn');
  if(resetSrsQueueBtn){
    resetSrsQueueBtn.addEventListener('click', () => {
      if(typeof resetSrsQueueKeepHistory === 'function'){
        resetSrsQueueKeepHistory();
        if(typeof playSound === 'function') playSound('click');
      }
    });
  }

  const cutoffSlider = modal.querySelector('#settings-cutoff-slider');
  if(cutoffSlider){
    cutoffSlider.addEventListener('input', (e) => {
      const h = parseInt(e.target.value, 10);
      if(!isNaN(h)){
        setDayCutoffHour(h);
        if(typeof updateCutoffInSettingsModal === 'function'){
          updateCutoffInSettingsModal(h, false);
        }
      }
    });
    cutoffSlider.addEventListener('change', (e) => {
      const h = parseInt(e.target.value, 10);
      if(!isNaN(h)){
        if(typeof showTactileToast === 'function'){
          showTactileToast('✓ Окончание суток: ' + String(h).padStart(2, '0') + ':00');
        }
        if(typeof playSound === 'function') playSound('click');
      }
    });
  }
}

function updateCutoffInSettingsModal(h, updateSlider){
  const hour = Math.max(0, Math.min(23, Math.floor(Number(h) || 0)));
  const hourStr = String(hour).padStart(2, '0') + ':00';
  
  const badge = document.getElementById('settings-cutoff-badge');
  if(badge) badge.textContent = hourStr;
  
  const display = document.getElementById('settings-cutoff-display');
  if(display) display.textContent = hourStr;
  
  const desc = document.getElementById('settings-cutoff-desc');
  if(desc) desc.textContent = getCutoffDescription(hour);
  
  const slider = document.getElementById('settings-cutoff-slider');
  if(slider && updateSlider !== false) slider.value = hour;
  
  // Update preset chips
  document.querySelectorAll('[data-set-cutoff]').forEach(btn => {
    const btnH = parseInt(btn.getAttribute('data-set-cutoff'), 10);
    if(btnH === hour){
      btn.classList.add('active');
      btn.style.borderColor = '#f59e0b';
      btn.style.color = '#f59e0b';
    } else {
      btn.classList.remove('active');
      btn.style.borderColor = '';
      btn.style.color = '';
    }
  });
  
  // Update status info
  const statusEl = document.getElementById('settings-cutoff-status-info');
  if(statusEl){
    statusEl.innerHTML = `
      <span style="color:var(--ink-muted);">
        🗓 Учебный день: <strong style="color:var(--ink);">${formatEffectiveDateHuman()}</strong>
      </span>
      <span style="color:var(--emerald);font-weight:700;">
        ⏳ До смены дня: ${formatTimeUntilCutoff(hour)}
      </span>
    `;
  }

  // Update underlying views (Dashboard, Heatmap, etc.)
  if(typeof updateSprintXpDisplay === 'function') updateSprintXpDisplay();
  if(typeof render === 'function') render();
}
window.updateCutoffInSettingsModal = updateCutoffInSettingsModal;

function closeSettingsModal(){

  isSettingsModalOpen = false;

  const m = document.getElementById('settings-modal');

  if(m) m.remove();

  if(typeof render === 'function') render();

}

function openStreakModal(){

  const existing = document.getElementById('streak-modal');

  if(existing) existing.remove();

  const streakDays = state.streak || 0;

  const streakPlural = (streakDays % 10 === 1 && streakDays % 100 !== 11) ? 'день' : ((streakDays % 10 >= 2 && streakDays % 10 <= 4 && (streakDays % 100 < 10 || streakDays % 100 >= 20)) ? 'дня' : 'дней');

  const modal = document.createElement('div');

  modal.id = 'streak-modal';

  modal.className = 'modal-backdrop';

  modal.setAttribute('role', 'dialog');

  modal.setAttribute('aria-modal', 'true');

  modal.innerHTML = `

    <div class="modal-card streak-modal-card" style="max-width:380px;text-align:center;padding:26px 22px;border-radius:20px;background:${isLightThemeActive() ? 'rgba(255,255,255,0.96)' : 'rgba(18,22,31,0.94)'};backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(245,158,11,0.35);box-shadow:0 16px 40px rgba(0,0,0,0.6), 0 0 24px rgba(245,158,11,0.2);">

      <div style="font-size:3.2rem;margin-bottom:10px;line-height:1;filter:drop-shadow(0 0 16px rgba(245,158,11,0.65));">🔥</div>

      <h3 style="margin:0 0 8px;font-size:1.3rem;font-weight:800;color:var(--ink);">Ударный режим: ${streakDays} ${streakPlural} подряд</h3>

      <p style="font-size:0.85rem;color:var(--ink-muted);line-height:1.5;margin:0 0 18px;">

        Занимайтесь каждый день хотя бы по 2 минуты (1 микро-шаг), чтобы сохранять прогресс и приумножать стрик!

      </p>

      <div style="padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);margin-bottom:12px;font-size:0.80rem;color:#fbbf24;font-weight:700;">

        ⚡ Опыт за сутки: ${todayXp()} XP (Цель: ${state.dailyGoal || 50} XP)

      </div>

      <div style="margin-bottom:20px;font-size:0.75rem;color:var(--ink-muted);display:flex;align-items:center;justify-content:center;gap:6px;">
        <span>🌙 Окончание суток: <strong style="color:var(--ink);">${String((typeof getDayCutoffHour === 'function') ? getDayCutoffHour() : 4).padStart(2,'0')}:00</strong></span>
        <span>·</span>
        <button type="button" data-open-settings-from-streak style="background:none;border:none;padding:0;color:#f59e0b;font-weight:700;font-size:0.75rem;cursor:pointer;text-decoration:underline;">
          настроить
        </button>
      </div>

      <button type="button" class="btn btn-primary" data-close-streak-modal style="width:100%;padding:11px 16px;border-radius:12px;font-weight:700;font-size:0.9rem;background:linear-gradient(135deg, #f59e0b 0%, #d97706 100%);border:none;color:#000;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,0.35);">

        Продолжить ➔

      </button>

    </div>

  `;

  document.body.appendChild(modal);

  const closeBtn = modal.querySelector('[data-close-streak-modal]');

  const closeModal = () => { modal.remove(); };

  if(closeBtn) closeBtn.onclick = closeModal;

  modal.onclick = (e) => { if(e.target === modal) closeModal(); };

}

window.openStreakModal = openStreakModal;

window.openSettingsModal = openSettingsModal;

  // Единая детерминированная функция переключения аккордеона Zone 4

  window.toggleDashAccordion = function(forceState, triggerEl){

    const acc = document.querySelector('.dash-accordion');

    if(!acc) return;

    const isOpen = acc.hasAttribute('open');

    const willOpen = typeof forceState === 'boolean' ? forceState : !isOpen;

    if(willOpen){

      acc.setAttribute('open', '');

    } else {

      acc.removeAttribute('open');

    }

    state.dashAccordionOpen = willOpen;

    window.state = state;

    try { saveState(state); } catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', err); }

    const sum = acc.querySelector('.dash-accordion-summary');

    if(sum) sum.setAttribute('aria-expanded', willOpen ? 'true' : 'false');

    // Безопасный скролл: только после завершения рендера/схлопывания, без дёрганья экрана

    if(!willOpen && triggerEl && (triggerEl.closest ? triggerEl.closest('[data-collapse-dash-accordion]') : (triggerEl.target && triggerEl.target.closest && triggerEl.target.closest('[data-collapse-dash-accordion]')))){

      requestAnimationFrame(() => {

        acc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      });

    }

  };

  // Резервный делегированный переключатель аккордеона

  document.addEventListener('click', function(e){

    const collapseBtn = e.target.closest('[data-collapse-dash-accordion]');

    if(collapseBtn){

      e.preventDefault();

      e.stopPropagation();

      window.toggleDashAccordion(false, collapseBtn);

      return;

    }

    const summary = e.target.closest('.dash-accordion-summary');

    if(summary){

      e.preventDefault();

      e.stopPropagation();

      window.toggleDashAccordion(null, summary);

      return;

    }

  });

  document.addEventListener('click', function(e){

    if(e.target.closest('[data-open-mobile-drawer]')){

      openMobileDrawer();

      return;

    }

  });

  document.addEventListener('click', function(e){

    const pill = e.target.closest('.streak-pill, .sidebar-streak-badge');

    if(pill){

      openStreakModal();

      return;

    }

  });

window.closeSettingsModal = closeSettingsModal;

/* ================= SIDEBAR LEVEL BADGE & QUICK SEARCH ================= */

function updateSidebarLevelBadge(){
  const badge = document.getElementById('sidebar-level-badge');
  if(!badge) return;
  const count = (typeof state !== 'undefined' && state && Array.isArray(state.mastered)) ? state.mastered.length : 0;
  let level = 'Старт';
  if(count >= 80){
    level = 'Middle';
  } else if(count >= 50){
    level = 'Junior+';
  } else if(count >= 20){
    level = 'Junior 2';
  } else if(count >= 3){
    level = 'Junior 1';
  }
  badge.textContent = level;
}
window.updateSidebarLevelBadge = updateSidebarLevelBadge;

function ensureQuickSearchModal(){
  let modal = document.getElementById('sidebar-search-modal');
  if(modal) return modal;
  modal = document.createElement('div');
  modal.id = 'sidebar-search-modal';
  modal.className = 'search-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Быстрый поиск по курсу');
  modal.innerHTML = `
    <div class="search-modal-card">
      <div class="search-modal-input-row">
        <svg class="icon" viewBox="0 0 24 24" style="width:18px;height:18px;stroke:var(--ink-muted);flex-shrink:0;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="search-modal-input" id="sidebar-search-input" placeholder="Поиск тем, навыков и модулей..." autocomplete="off" />
        <span class="search-kbd" style="font-size:0.68rem;cursor:pointer;" id="sidebar-search-esc-btn">ESC</span>
      </div>
      <div class="search-modal-results" id="sidebar-search-results"></div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.addEventListener('click', function(e){
    if(e.target === modal || e.target.closest('#sidebar-search-esc-btn')){
      closeQuickSearchModal();
    }
  });

  const inp = modal.querySelector('#sidebar-search-input');
  const res = modal.querySelector('#sidebar-search-results');

  const renderResults = function(query){
    const q = (query || '').trim().toLowerCase();
    let matches = [];

    // Search in modern units and skills
    const allUnits = (typeof ALL_UNITS_COMBINED !== 'undefined' && Array.isArray(ALL_UNITS_COMBINED)) ? ALL_UNITS_COMBINED : [];
    const allSkills = (typeof ALL_PY_SKILLS !== 'undefined' && Array.isArray(ALL_PY_SKILLS)) ? ALL_PY_SKILLS : [];

    if(!q){
      // Default: show first units and active lessons
      allUnits.slice(0, 6).forEach(function(u){
        const trk = (typeof getTrackForUnit === 'function') ? getTrackForUnit(u.id) : null;
        const rPfx = trk ? trk.routePrefix : '/python';
        const actSk = (u.skills && u.skills.find(s => (typeof getSkillMP === 'function' ? getSkillMP(s.id) : 0) < 80)) || (u.skills && u.skills[0]);
        matches.push({
          href: actSk ? `#${rPfx}/skill/${actSk.id}` : `#/lesson/${u.id}`,
          title: (typeof cleanUnitTitle === 'function') ? cleanUnitTitle(u.id, u.title) : u.title,
          summary: u.desc || 'Урок курса с интерактивной теорией и практикой',
          badge: 'Урок ' + u.id
        });
      });
    } else {
      // 1. Search in units
      allUnits.forEach(function(u){
        const uTitle = (u.title || '').toLowerCase();
        const uDesc = (u.desc || '').toLowerCase();
        const uId = String(u.id || '').toLowerCase();
        if(uTitle.includes(q) || uDesc.includes(q) || uId === q || ('урок ' + uId).includes(q)){
          const trk = (typeof getTrackForUnit === 'function') ? getTrackForUnit(u.id) : null;
          const rPfx = trk ? trk.routePrefix : '/python';
          const actSk = (u.skills && u.skills.find(s => (typeof getSkillMP === 'function' ? getSkillMP(s.id) : 0) < 80)) || (u.skills && u.skills[0]);
          matches.push({
            href: actSk ? `#${rPfx}/skill/${actSk.id}` : `#/lesson/${u.id}`,
            title: (typeof cleanUnitTitle === 'function') ? cleanUnitTitle(u.id, u.title) : u.title,
            summary: u.desc || 'Урок курса с интерактивной теорией и практикой',
            badge: 'Урок ' + u.id
          });
        }
      });

      // 2. Search in skills
      allSkills.forEach(function(s){
        const sTitle = (s.title || '').toLowerCase();
        const sDesc = (s.practiceDesc || '').toLowerCase();
        const sId = String(s.id || '').toLowerCase();
        if(sTitle.includes(q) || sDesc.includes(q) || sId.includes(q)){
          const trk = (typeof getTrackForSkill === 'function') ? getTrackForSkill(s.id) : null;
          const rPfx = (s.routePrefix) || (trk && trk.routePrefix) || '/python';
          matches.push({
            href: `#${rPfx}/skill/${s.id}`,
            title: s.title,
            summary: s.practiceDesc || 'Тема интервального повторения и практики в IDE',
            badge: 'Тема ' + s.id
          });
        }
      });

      // 3. Fallback to NODES if sparse
      if(matches.length < 5 && typeof NODES !== 'undefined' && Array.isArray(NODES)){
        NODES.forEach(function(n){
          const nTitle = (n.title || '').toLowerCase();
          const nSummary = (n.summary || '').toLowerCase();
          if(nTitle.includes(q) || nSummary.includes(q)){
            matches.push({
              href: '#/topic/' + encodeURIComponent(n.id),
              title: n.title,
              summary: n.summary || '',
              badge: 'Раздел'
            });
          }
        });
      }
    }

    matches = matches.slice(0, 10);

    if(matches.length === 0){
      const safeQuery = typeof escapeHtml === 'function' ? escapeHtml(q) : q;
      res.innerHTML = '<div style="padding:18px;color:var(--ink-muted);font-size:0.85rem;text-align:center;">Ничего не найдено по запросу «' + safeQuery + '»</div>';
      return;
    }

    res.innerHTML = matches.map(function(m, idx){
      const safeTitle = typeof escapeHtml === 'function' ? escapeHtml(m.title || '') : (m.title || '');
      const safeSummary = typeof escapeHtml === 'function' ? escapeHtml(m.summary || '') : (m.summary || '');
      return '<a href="' + m.href + '" class="search-result-item" data-search-idx="' + idx + '">' +
        '<div style="display:flex;flex-direction:column;gap:3px;overflow:hidden;">' +
          '<strong style="font-size:0.9rem;color:var(--ink);">' + safeTitle + '</strong>' +
          '<span style="font-size:0.75rem;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + safeSummary + '</span>' +
        '</div>' +
        '<span style="font-size:0.7rem;color:var(--ink-soft);font-family:var(--font-m);flex-shrink:0;margin-left:12px;">' + m.badge + '</span>' +
      '</a>';
    }).join('');

    res.querySelectorAll('.search-result-item').forEach(function(item){
      item.addEventListener('click', function(){
        closeQuickSearchModal();
      });
    });
  };

  inp.addEventListener('input', function(){
    renderResults(inp.value);
  });

  return modal;
}

function openQuickSearchModal(){
  const modal = ensureQuickSearchModal();
  modal.classList.add('is-open');
  const inp = modal.querySelector('#sidebar-search-input');
  if(inp){
    inp.value = '';
    inp.dispatchEvent(new Event('input'));
    setTimeout(function(){ inp.focus(); }, 50);
  }
}
window.openQuickSearchModal = openQuickSearchModal;

function closeQuickSearchModal(){
  const modal = document.getElementById('sidebar-search-modal');
  if(modal){
    modal.classList.remove('is-open');
  }
}
window.closeQuickSearchModal = closeQuickSearchModal;

// Quick search trigger buttons and keyboard shortcut Ctrl+K / Cmd+K
document.addEventListener('click', function(e){
  const btn = e.target.closest('#sidebar-quick-search-btn, #drawer-quick-search-btn, [data-open-quick-search]');
  if(btn){
    e.preventDefault();
    openQuickSearchModal();
  }
});

document.addEventListener('keydown', function(e){
  const activeModeTab = (e.target && e.target.closest) ? e.target.closest('.screening-mode-tab') : null;
  if(activeModeTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)){
    e.preventDefault();
    const curMode = activeModeTab.getAttribute('data-screening-mode') || 'hr';
    const nextMode = (e.key === 'Home') ? 'hr' : (e.key === 'End' ? 'tech' : (curMode === 'hr' ? 'tech' : 'hr'));
    if(typeof techInterviewState !== 'undefined' && typeof saveTechInterviewState === 'function'){
      techInterviewState.activeMode = nextMode;
      saveTechInterviewState(techInterviewState);
      render();
      const nextEl = document.getElementById(nextMode === 'tech' ? 'tab-mode-tech' : 'tab-mode-hr');
      if(nextEl && typeof nextEl.focus === 'function') nextEl.focus();
    }
    return;
  }
  if(mockInterviewState.tab === 'hr'){
    const tiActive = (typeof techInterviewState !== 'undefined' && techInterviewState && techInterviewState.activeMode === 'tech');
    if(tiActive){
      if(techInterviewState.subView === 'cards'){
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if(tag !== 'input' && tag !== 'textarea'){
          if(e.code === 'Space'){
            e.preventDefault();
            techInterviewState.cardFlipped = !techInterviewState.cardFlipped;
            if(typeof playSound === 'function') playSound('flip');
            saveTechInterviewState(techInterviewState);
            render();
            return;
          } else if(['1','2'].includes(e.key) && techInterviewState.cardFlipped){
            e.preventDefault();
            const targetRate = e.key === '2' ? 'know' : 'repeat';
            const rateBtn = document.querySelector('[data-ti-rate="' + targetRate + '"]');
            if(rateBtn) rateBtn.click();
            return;
          } else if(e.key === 'ArrowRight'){
            e.preventDefault();
            const pool = (typeof getTechInterviewPoolCards === 'function') ? getTechInterviewPoolCards(false) : TECH_INTERVIEW_CARDS;
            if(techInterviewState.cardIndex < pool.length - 1){
              techInterviewState.cardIndex++;
              techInterviewState.cardFlipped = false;
              saveTechInterviewState(techInterviewState);
              render();
            }
            return;
          } else if(e.key === 'ArrowLeft'){
            e.preventDefault();
            if(techInterviewState.cardFlipped){
              techInterviewState.cardFlipped = false;
              saveTechInterviewState(techInterviewState);
              render();
            } else if(techInterviewState.cardIndex > 0){
              techInterviewState.cardIndex--;
              techInterviewState.cardFlipped = false;
              saveTechInterviewState(techInterviewState);
              render();
            }
            return;
          } else if(e.key === 'Escape' && techInterviewState.cardFlipped){
            e.preventDefault();
            techInterviewState.cardFlipped = false;
            saveTechInterviewState(techInterviewState);
            render();
            return;
          }
        }
      }
    } else if(mockInterviewState.hrSubTab === 'tasks'){
      if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){
        e.preventDefault();
        const runBtn = document.querySelector('[data-hr-task-run]');
        if(runBtn) runBtn.click();
        return;
      }
    } else if(mockInterviewState.hrSubTab === 'terms'){
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if(tag !== 'input' && tag !== 'textarea'){
        if(e.code === 'Space'){
          e.preventDefault();
          mockInterviewState.hrTermFlipped = !mockInterviewState.hrTermFlipped;
          if(typeof playSound === 'function') playSound('flip');
          render();
          return;
        } else if(['1','2'].includes(e.key) && mockInterviewState.hrTermFlipped){
          e.preventDefault();
          const targetRate = e.key === '2' ? '3' : '1';
          const rateBtn = document.querySelector('[data-hr-rate="' + targetRate + '"]');
          if(rateBtn) rateBtn.click();
          return;
        } else if(e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р'){
          e.preventDefault();
          const thesesBtn = document.querySelector('.hr-top-theses-btn');
          if(thesesBtn) thesesBtn.click();
          return;
        } else if(e.key === 'ArrowRight'){
          e.preventDefault();
          mockInterviewState.hrTermIndex++;
          mockInterviewState.hrTermFlipped = false;
          render();
          return;
        } else if(e.key === 'ArrowLeft'){
          e.preventDefault();
          if(mockInterviewState.hrTermFlipped){
            mockInterviewState.hrTermFlipped = false;
            render();
          } else if(mockInterviewState.hrTermIndex > 0){
            mockInterviewState.hrTermIndex--;
            mockInterviewState.hrTermFlipped = false;
            render();
          }
          return;
        } else if(e.key === 'Escape' && mockInterviewState.hrTermFlipped){
          e.preventDefault();
          mockInterviewState.hrTermFlipped = false;
          render();
          return;
        }
      }
    }
  }
  if((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.keyCode === 75)){
    e.preventDefault();
    const modal = document.getElementById('sidebar-search-modal');
    if(modal && modal.classList.contains('is-open')){
      closeQuickSearchModal();
    } else {
      openQuickSearchModal();
    }
    return;
  }
  if(e.key === 'Escape'){
    closeQuickSearchModal();
  }
});

// Inject Ambient Background Orbs (.ambient-orb--burgundy & .ambient-orb--emerald), Onest Font, Bug Logger FAB, Global Pomodoro Pill & Sidebar Footer Quick Start

(function initCocoonAtmosphereAndSidebar(){

  try{

    if(!localStorage.getItem('academy-obsidian-v2')){

      localStorage.setItem('academy-obsidian-v2', '1');

      state.theme = 'dark';

      saveState(state);

      document.documentElement.setAttribute('data-theme', 'dark');

    } else if(!state.theme){

      state.theme = 'dark';

      document.documentElement.setAttribute('data-theme', 'dark');

    }

    if(document.body && !document.getElementById('ambient-orb-burgundy') && !document.getElementById('ambient-orb-emerald') && !document.querySelector('.ambient-orb')){

      const orb1 = document.createElement('div');

      orb1.id = 'ambient-orb-burgundy';

      orb1.className = 'ambient-orb ambient-orb--burgundy';

      document.body.insertBefore(orb1, document.body.firstChild);

      const orb2 = document.createElement('div');

      orb2.id = 'ambient-orb-emerald';

      orb2.className = 'ambient-orb ambient-orb--emerald';

      document.body.insertBefore(orb2, document.body.firstChild);

    }

  }catch(e){}

  const foot = document.querySelector('.sidebar-foot');

  if(!foot) return;

  // Clean Unified HUD: update streak & attach pop animation
  const streakNumSidebar = document.getElementById('streak-num-sidebar');
  if(streakNumSidebar){
    streakNumSidebar.textContent = (typeof state !== 'undefined' && state.streak) ? state.streak : 0;
  }
  const streakCell = document.getElementById('sidebar-streak-cell');
  if(streakCell && !streakCell.__popBound){
    streakCell.__popBound = true;
    streakCell.addEventListener('click', function(){
      streakCell.classList.add('streak-pop');
      setTimeout(function(){ streakCell.classList.remove('streak-pop'); }, 450);
    });
  }

  // Настройки объединены в нижний ряд иконок сайдбара (.sidebar-settings-btn)

  const topbar = document.querySelector('.topbar');

  if(topbar && !topbar.querySelector('[data-open-settings-modal]')){

    const topSettingsBtn = document.createElement('button');

    topSettingsBtn.className = 'icon-btn';

    topSettingsBtn.setAttribute('data-open-settings-modal', '');

    topSettingsBtn.setAttribute('title', 'Настройки');

    topSettingsBtn.setAttribute('aria-label', 'Настройки');

    topSettingsBtn.innerHTML = '⚙️';

    const rightContainer = topbar.querySelector('div[style*="display:flex"]');

    if(rightContainer){

      rightContainer.insertBefore(topSettingsBtn, rightContainer.firstChild);

// Removed duplicate top bug button per user request 13

    }

  }

  // Плавающая кнопка баг-репорта полностью отключена согласно DESIGN.md
  try {
    ['bug-report-btn', 'bug-fab-btn-floating', 'bug-report-btn-m', 'bug-report-btn-d'].forEach(function(bid){
      const staleBtn = document.getElementById(bid);
      if(staleBtn) staleBtn.remove();
    });
  } catch(_e){}
  // Реакция Sticky Problem Anchor на скролл за пределы условия и фокус экранной клавиатуры в Zen IDE
  if(!window.__zenAnchorFocusBound){
    window.__zenAnchorFocusBound = true;
    const syncZenAnchorVisibility = function(){
      const anchor = document.getElementById('zen-sticky-anchor');
      if(!anchor) return;
      const descEl = document.querySelector('.zen-ide-stage .zen-task-desc');
      if(!descEl){
        anchor.classList.remove('is-visible');
        return;
      }
      const rect = descEl.getBoundingClientRect();
      anchor.classList.toggle('is-visible', rect.bottom < 48);
    };
    window.addEventListener('scroll', syncZenAnchorVisibility, { passive: true });
    document.addEventListener('focusin', function(e){
      const ed = e.target && e.target.closest ? e.target.closest('#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror') : null;
      const anchor = document.getElementById('zen-sticky-anchor');
      if(ed && anchor) anchor.classList.add('is-editor-focused');
    });
    document.addEventListener('focusout', function(e){
      const ed = e.target && e.target.closest ? e.target.closest('#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror') : null;
      if(ed){
        setTimeout(function(){
          const act = document.activeElement;
          const stillIn = act && act.closest && act.closest('#py-skill-editor, .py-code-input, textarea.code-editor, .CodeMirror');
          const anchor = document.getElementById('zen-sticky-anchor');
          if(!stillIn && anchor) anchor.classList.remove('is-editor-focused');
        }, 80);
      }
    });
  }
})();

// Context Handover Modal ("Контекст для переноса в новый чат")

function buildHandoverMarkdown(){

  const solvedMap = getIdeSolvedMap();

  const solvedCount = countSolvedIdeTasks(solvedMap);

  return `# Контекст для продолжения работы в новом чате — Academy Python Backend

## 1. Ключевые файлы и структура проекта

- **Корневая директория проекта**: \`<PROJECT_ROOT>\`

- **Подробный файл хэндовера**: \`<PROJECT_ROOT>/HANDOVER_CONTEXT.md\` (и \`PROJECT_CONTEXT.md\`)

- **Главный интерактивный курс (Single-File SPA)**: \`<PROJECT_ROOT>/academy.html\` (собирается через \`<PROJECT_ROOT>/scripts/assemble_academy.py\`)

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

9. **Тренажёр кода с IDE (\`practice_ide.html\` и \`#/practice\`) + Симулятор собеседования (\`#/mock\`)**:

   - **401 задача** (\`🥚 Уровень 1\` .. \`👑 Уровень 7\`) + **7 Боссов модулей (\`#/<track>/boss\`)** + **Mock Interview Simulator (\`#/mock\`: Live-Coding 20 мин + STAR)**, шимы под **Brython 3.13.0** + резервный **Pyodide 0.26.4**, 4-уровневые сократовские подсказки (Scaffold Fading).

10. **Полная Карта Навыков (\`#/map\` — 18 узлов, 64 интерактивных урока)** и анти-прокрастинационный контур («Правило 2 минут», Помодоро 15/25 мин, Дзен-режим, стрики, 50 XP/день).

## 3. Текущий прогресс ученика

- **Текущий ранг**: ${(typeof curRankBadge !== 'undefined' ? curRankBadge : (getEchelonProgress('start').pct >= 60 ? '🌱 Старт почти готов' : '🌱 Старт подготовки'))}

- **Фокус на дашборде**: ${(typeof focusSk !== 'undefined' && focusSk ? focusSk.id + ' (' + focusSk.title + ')' : 'Основы Python')} · **Этап подготовки**: ${(typeof dashStage !== 'undefined' ? dashStage : 1)}

- **Пробелов диагностики в очереди**: ${(state.diagnosticGaps||[]).length}

${getOrderedEchelons().map(e => { const p = getEchelonProgress(e.id); return `- **Эшелон ${p.tier} (${p.title})**: ${p.isInDevelopment ? 'В разработке' : `${p.curMp} / ${p.maxMp} MP (${p.pct}%)`}`; }).join('\n')}

- **Очки мастерства Карьера и HR**: ${totalHrMP()} / ${maxHrMP()} MP

- **Очки мастерства Python**: ${totalPythonMP()} / ${maxPythonMP()} MP

- **Очки мастерства Web**: ${totalWebMP()} / ${maxWebMP()} MP

- **Очки мастерства Backend**: ${totalBackendMP()} / ${maxBackendMP()} MP

- **Очки мастерства Алгоритмы**: ${totalAlgoMP()} / ${maxAlgoMP()} MP

- **Очки мастерства Базы данных**: ${totalDbMP()} / ${maxDbMP()} MP

- **Очки мастерства Архитектура**: ${totalArchMP()} / ${maxArchMP()} MP

- **Очки мастерства Инфраструктура**: ${totalInfraMP()} / ${maxInfraMP()} MP

- **Пройдено Боссов модулей**: ${(state.passedBosses||[]).length} / 7 · **Раундов собеседования**: ${state.mockCompletedCount || 0}

- **Всего XP**: ${state.xp} XP · **Стрик**: ${state.streak} дн.

- **Пройдено уроков дерева**: ${state.completedLessons.length} / ${Object.keys(LESSONS).length}

- **Изучено конспектов теории**: ${state.readNotes.length} / ${Object.keys(ALL_NOTES_COMBINED).length}

- **Пройдено колод карточек**: ${state.reviewedDecks.length} / ${Object.keys(ALL_DECKS_COMBINED).length}

- **Решено задач IDE**: ${solvedCount} / 401

`;

}

function importAndMergeBackupJsonString(rawText){

  const parsed = JSON.parse(rawText);

  if(!parsed || typeof parsed !== 'object' || Array.isArray(parsed)){

    throw new Error('JSON должен быть объектом с данными прогресса');

  }

  const incState = (parsed && parsed.academyState && typeof parsed.academyState === 'object') ? parsed.academyState : parsed;

  if(incState && typeof incState === 'object'){

    state = mergeProgressStates(state, incState);
    window.state = state;
    if(typeof sanitizeAcademyState === 'function') sanitizeAcademyState(state);

    saveState(state);

  }

  if(parsed && parsed.ideStatus && typeof parsed.ideStatus === 'object'){

    const curIde = getIdeSolvedMap();

    const mergedIde = mergeIdeStatusMaps(curIde, parsed.ideStatus);

    const ideSer = JSON.stringify(mergedIde);

    localStorage.setItem('practice-ide-status', ideSer);

    try{ localStorage.setItem('practice-ide-status-backup', ideSer); }catch(ignore){}

    writeWindowNameBackup(state, mergedIde);

    syncToIndexedDBAsync(state, mergedIde);

  }

  if(parsed && parsed.ideDrafts && typeof parsed.ideDrafts === 'object'){

    const curDr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    const mergedDr = mergeIdeDraftMaps(curDr, parsed.ideDrafts);

    try{ localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr)); }catch(ignore){}

    writeWindowNameBackup(state, getIdeSolvedMap(), mergedDr);

    syncToIndexedDBAsync(state, getIdeSolvedMap(), mergedDr);

  }

  if(parsed && parsed.techInterviewState && typeof parsed.techInterviewState === 'object' && typeof mergeTechInterviewStates === 'function' && typeof saveTechInterviewState === 'function'){

    const curTi = (typeof loadTechInterviewState === 'function') ? loadTechInterviewState() : {};

    const mergedTi = mergeTechInterviewStates(curTi, parsed.techInterviewState);

    if(typeof techInterviewState !== 'undefined') techInterviewState = mergedTi;

    saveTechInterviewState(mergedTi);

  }

}

function openHandoverModal(){

  const existing = document.getElementById('handover-modal');

  if(existing) existing.remove();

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

    techInterviewState: (typeof loadTechInterviewState === 'function' ? loadTechInterviewState() : null)

  };

  const jsonStr = JSON.stringify(exportObj);

  let hasPreReset = false;

  try{ hasPreReset = !!localStorage.getItem(PRE_RESET_BACKUP_KEY); }catch(e){}

  const modal = document.createElement('div');

  modal.id = 'handover-modal';

  modal.className = 'modal-backdrop';

  modal.innerHTML = `

    <div class="modal-card">

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">

        <h2>🔄 Контекст для переноса в новый чат и бэкап</h2>

        <button class="btn btn-ghost" style="padding:6px 12px;" data-close-handover>✕ Закрыть</button>

      </div>

      <p class="meta">Скопируй этот блок и вставь в начале нового чата с ИИ-ассистентом, чтобы он мгновенно понял архитектуру курса и твой текущий прогресс:</p>

      <textarea id="handover-md-box" class="code-editor" style="min-height:190px;font-size:.8rem;" readonly>${escapeHtmlStr(md)}</textarea>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 18px;">

        <button class="btn btn-primary" data-copy-handover>📋 Скопировать промпт для нового чата</button>

      </div>

      <h3 style="margin-bottom:6px;">Экспорт / Импорт прогресса (JSON · безопасное слияние без потери данных)</h3>

      <textarea id="handover-json-box" class="code-editor" style="min-height:80px;font-size:.78rem;">${escapeHtmlStr(jsonStr)}</textarea>

      <div id="handover-import-status" class="meta" style="margin-top:6px;min-height:1.2em;"></div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;align-items:center;">

        <button class="btn btn-clay" data-import-json>📥 Восстановить / объединить из JSON</button>

        <button class="btn btn-ghost" data-download-backup>💾 Скачать .json файл бэкапа</button>

        <button class="btn btn-ghost" data-upload-backup-btn>📂 Загрузить .json файл</button>

        <input type="file" id="handover-file-input" accept=".json,application/json" style="display:none;">

        ${hasPreReset ? `<button class="btn btn-ghost" data-restore-pre-reset>🛟 Восстановить до последнего сброса</button>` : ''}

      </div>

    </div>`;

  document.body.appendChild(modal);

}

// Override render() to handle all routes (#/python, #/web, #/backend, #/algorithms, #/databases, #/architecture, #/infra, #/<track>/boss, #/mock, #/cards, #/practice, #/docs, #/map, #/sandbox, #/diagnostic)

render = function(){

  window.render = render;
  window.renderApp = render;

  window.__renderPassDepth = (window.__renderPassDepth || 0) + 1;
  if(window.__renderPassDepth === 1){
    window.__renderPassCache = {
      skills: Object.create(null),
      echelons: Object.create(null),
      decksDone: Object.create(null),
      heroData: null
    };
  }

  try {

  if(window.state && typeof window.state === 'object' && window.state !== state){
    Object.assign(state, window.state);
  }
  window.state = state;

  if(window.theoryAudioPlayer && window.theoryAudioPlayer.isPlaying){

    window.theoryAudioPlayer.stop();

  }

  ensureExtendedState();

  const route = currentRoute();

  if(route && state.lastRoute !== route){

    state.lastRoute = route;

    if(typeof localSaveState === 'function') localSaveState(state); else saveState(state);

  }

  const root = document.getElementById('view-root');

  let navRoute = route;

  const isSprintFocus = route.indexOf('/skill/') !== -1 || route.indexOf('/lesson/') === 0;

  const isInteractiveRoute = ['/cards', '/notes-review', '/practice-review', '/practice', '/mock', '/interview-sim', '/sandbox'].some(p => route === p || route.indexOf(p + '?') === 0) || route.indexOf('/boss') !== -1;

  const isDashboardRoute = (route === '/' || route === '/dashboard' || !route);

  try{

    document.body.classList.toggle('is-sprint-focus', isSprintFocus);

    document.body.classList.toggle('is-interactive-route', isInteractiveRoute);

    document.body.classList.toggle('is-dashboard-route', isDashboardRoute);

    document.body.classList.toggle('is-path-route', route === '/path');

  }catch(e){}

  if(route === '/' || route === '/dashboard'){

    root.innerHTML = viewDashboard();

    navRoute = '/';

  } else if(route === '/hr'){

    root.innerHTML = viewPythonMastery('hr');

    navRoute = '/hr';

  } else if(route === '/hr/boss'){

    root.innerHTML = viewPythonMastery('hr');

    navRoute = '/hr';

  } else if(route.indexOf('/hr/skill/') === 0){

    const sid = route.slice(10);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = getTrackForSkill(sid).routePrefix;

  } else if(route.indexOf('/hr/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(13), 'hr');

    navRoute = '/hr';

  } else if(route === '/python'){

    root.innerHTML = viewPythonMastery('python');

    navRoute = '/python';

  } else if(route === '/python/boss'){

    root.innerHTML = viewModuleBoss('python');

    navRoute = '/python';

  } else if(route.indexOf('/python/skill/') === 0){

    const sid = route.slice(14);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = getTrackForSkill(sid).routePrefix;

  } else if(route.indexOf('/python/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(17), 'python');

    navRoute = '/python';

  } else if(route === '/web'){

    root.innerHTML = viewPythonMastery('web');

    navRoute = '/web';

  } else if(route === '/web/boss'){

    root.innerHTML = viewModuleBoss('web');

    navRoute = '/web';

  } else if(route.indexOf('/web/skill/') === 0){

    const sid = route.slice(11);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = '/web';

  } else if(route.indexOf('/web/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(14), 'web');

    navRoute = '/web';

  } else if(route === '/backend'){

    root.innerHTML = viewPythonMastery('backend');

    navRoute = '/backend';

  } else if(route === '/backend/boss'){

    root.innerHTML = viewModuleBoss('backend');

    navRoute = '/backend';

  } else if(route.indexOf('/backend/skill/') === 0){

    const sid = route.slice(15);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = '/backend';

  } else if(route.indexOf('/backend/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(18), 'backend');

    navRoute = '/backend';

  } else if(route === '/algorithms'){

    root.innerHTML = viewPythonMastery('algorithms');

    navRoute = '/algorithms';

  } else if(route === '/algorithms/boss'){

    root.innerHTML = viewModuleBoss('algorithms');

    navRoute = '/algorithms';

  } else if(route.indexOf('/algorithms/skill/') === 0){

    const sid = route.slice(18);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = '/algorithms';

  } else if(route.indexOf('/algorithms/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(21), 'algorithms');

    navRoute = '/algorithms';

  } else if(route === '/databases'){

    root.innerHTML = viewPythonMastery('databases');

    navRoute = '/databases';

  } else if(route === '/databases/boss'){

    root.innerHTML = viewModuleBoss('databases');

    navRoute = '/databases';

  } else if(route.indexOf('/databases/skill/') === 0){

    const sid = route.slice(17);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = '/databases';

  } else if(route.indexOf('/databases/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(20), 'databases');

    navRoute = '/databases';

  } else if(route === '/architecture'){

    root.innerHTML = viewPythonMastery('architecture');

    navRoute = '/architecture';

  } else if(route === '/architecture/boss'){

    root.innerHTML = viewModuleBoss('architecture');

    navRoute = '/architecture';

  } else if(route.indexOf('/architecture/skill/') === 0){

    const sid = route.slice(20);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = '/architecture';

  } else if(route.indexOf('/architecture/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(23), 'architecture');

    navRoute = '/architecture';

  } else if(route === '/infra' || route === '/infrastructure'){

    root.innerHTML = viewPythonMastery('infra');

    navRoute = '/infra';

  } else if(route === '/infra/boss' || route === '/infrastructure/boss'){

    root.innerHTML = viewModuleBoss('infra');

    navRoute = '/infra';

  } else if(route.indexOf('/infra/skill/') === 0){

    const sid = route.slice(13);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = '/infra';

  } else if(route.indexOf('/infrastructure/skill/') === 0){

    const sid = route.slice(22);

    root.innerHTML = viewPythonSkill(sid);

    navRoute = '/infra';

  } else if(route.indexOf('/infra/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(16), 'infra');

    navRoute = '/infra';

  } else if(route.indexOf('/infrastructure/unittest/') === 0){

    root.innerHTML = viewPythonUnitTest(route.slice(25), 'infra');

    navRoute = '/infra';

  } else if(route === '/mock' || route === '/mock/hr' || route === '/mock/tech' || route === '/interview-sim'){

    const tiSt = (typeof techInterviewState !== 'undefined' && techInterviewState)
      ? techInterviewState
      : (typeof loadTechInterviewState === 'function' ? loadTechInterviewState() : null);
    if(route === '/mock/tech' && tiSt){
      if(tiSt.activeMode !== 'tech'){
        tiSt.activeMode = 'tech';
        if(typeof saveTechInterviewState === 'function') saveTechInterviewState();
        if(typeof mockInterviewState !== 'undefined' && mockInterviewState) mockInterviewState.tab = 'hr';
      }
    } else if(route === '/mock/hr' && tiSt){
      if(tiSt.activeMode !== 'hr'){
        tiSt.activeMode = 'hr';
        if(typeof saveTechInterviewState === 'function') saveTechInterviewState();
        if(typeof mockInterviewState !== 'undefined' && mockInterviewState) mockInterviewState.tab = 'hr';
      }
    }

    root.innerHTML = viewMockInterview();

    navRoute = (route === '/mock/tech' || (route === '/mock' && tiSt && tiSt.activeMode === 'tech')) ? '/mock/tech' : '/mock/hr';

  } else if(route === '/srs' || route.indexOf('/srs?') === 0 || route === '/interval'){

    root.innerHTML = viewSrsToday();

    navRoute = '/srs';

  } else if(route === '/practice-review' || route.indexOf('/practice-review?') === 0){

    root.innerHTML = viewPracticeReview();

    navRoute = '/practice-review';

  } else if(route === '/cards' || route.indexOf('/cards?') === 0 || route === '/notes-review' || route.indexOf('/notes-review?') === 0){

    const matchTab = route.match(/[?&]tab=(notes|cards)/);

    if(matchTab){

      cardsHubState.hubTab = matchTab[1];

    } else if(route === '/notes-review' || route.indexOf('/notes-review?') === 0){

      cardsHubState.hubTab = 'notes';

    } else {

      // Прямой переход на /cards СТРОГО открывает таб карточек (инвариант нулевого трения)

      cardsHubState.hubTab = 'cards';

    }

    if(cardsHubState.hubTab !== 'notes' && cardsHubState.dueMode !== false){

      cardsHubState.dueMode = true;

    }

    try {

      root.innerHTML = viewCardsHub();

    } catch(renderCardsErr){

      console.error('viewCardsHub render error:', renderCardsErr);

      cardsHubState.dueMode = true;

      cardsHubState.dueQueue = collectDueCardsQueue();

      try {

        root.innerHTML = viewCardsHub();

      } catch(secondErr){

        root.innerHTML = `<div class="container cards-hub-container" style="padding:40px 20px;text-align:center;color:var(--ink);">

          <h2 style="font-size:1.4rem;font-weight:700;margin-bottom:12px;">Очередь повторений обновляется</h2>

          <p style="color:var(--ink-muted);margin-bottom:20px;">Сессия памяти была перезапущена для синхронизации с базой знаний.</p>

          <a href="#/cards" onclick="location.reload()" class="btn-cta-dominant btn-glass-emerald btn-style-glass" style="padding:12px 24px;text-decoration:none;display:inline-flex;">Обновить экран ➔</a>

        </div>`;

      }

    }

    navRoute = (cardsHubState.hubTab === 'notes') ? '/notes-review' : '/cards';

  } else if(route === '/practice' || route.indexOf('/practice?') === 0){

    const match = route.match(/[?&]task=(\d+)/);

    if(match){

      const tid = parseInt(match[1], 10);

      if(IDE_TASKS_BY_ID[tid]){

        selectPracticeTask(tid);

      }

    }

    root.innerHTML = viewPracticeHub();

    navRoute = '/practice';

  } else if(route === '/docs' || route === '/reference'){

    root.innerHTML = viewDocsHub();

    navRoute = '/docs';

  } else if(route === '/path'){

    document.body.classList.add('is-path-route');

    root.innerHTML = (state.pathViewMode === 'pro') ? viewProPath() : viewPathSerpentine();

    navRoute = '/path';

    // V12: активная нода Пути не должна оставаться под таб-баром — синхронная раскладка без скачка через 60мс
    const syncPathPostRender = function(){
      try{
        const activeNode = document.querySelector('.hex-node--active');
        const popover = document.getElementById('path-anchored-popover');
        if(popover && activeNode && window.innerWidth <= 640){
          const parent = popover.offsetParent || popover.parentElement;
          if(parent){
            const pRect = parent.getBoundingClientRect();
            const nRect = activeNode.getBoundingClientRect();
            const cy = nRect.top - pRect.top;
            const popoverH = popover.offsetHeight || 185;
            if(cy > popoverH + 50){
              popover.style.top = `${Math.round(cy - popoverH - 24)}px`;
              const arrow = document.getElementById('popover-arrow');
              if(arrow) arrow.className = 'path-popover-arrow path-popover-arrow--down';
            } else {
              popover.style.top = `${Math.round(cy + nRect.height + 24)}px`;
              const arrow = document.getElementById('popover-arrow');
              if(arrow) arrow.className = 'path-popover-arrow path-popover-arrow--up';
            }
          }
        }

        if(activeNode && typeof activeNode.scrollIntoView === 'function'){
          const r = activeNode.getBoundingClientRect();
          const vh = window.innerHeight || 800;
          if(r.top < 110 || r.bottom > vh - 90){
            const isBootOrReduced = Boolean(window.__isInitialBootRender) || Boolean(document.documentElement && document.documentElement.classList.contains('is-booting')) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            const scrollBehavior = isBootOrReduced ? 'instant' : 'smooth';
            activeNode.scrollIntoView({ behavior: scrollBehavior, block: 'nearest' });
          }
        }

        // Умная плавающая кнопка прыжка к активному уроку
        const jumpBtn = document.getElementById('path-jump-btn');
        if(jumpBtn && activeNode){
          const updateJumpBtn = function(){
            const rect = activeNode.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const isVisible = (rect.top >= 60 && rect.bottom <= vh - 60);
            if(window.scrollY > 30){
              document.body.classList.add('path-scrolled');
            } else {
              document.body.classList.remove('path-scrolled');
            }
            if(isVisible){
              jumpBtn.classList.add('is-hidden');
            } else {
              jumpBtn.classList.remove('is-hidden');
              if(rect.top < 60){
                jumpBtn.classList.add('path-jump-btn--up');
                jumpBtn.title = 'Вернуться к текущему уроку (вверх)';
              } else {
                jumpBtn.classList.remove('path-jump-btn--up');
                jumpBtn.title = 'Перейти к текущему уроку (вниз)';
              }
            }
          };

          const updateRailActive = function() {
            const railBtns = document.querySelectorAll('.pfc-rail-btn');
            if(!railBtns.length) return;
            const viewMid = window.innerHeight / 2;
            let currentActiveChap = 1;
            railBtns.forEach(btn => {
              const startIdx = parseInt(btn.getAttribute('data-jump-chapter'), 10);
              const node = document.querySelector(`.hex-3d-node[data-node-idx="${startIdx}"]`);
              if(node) {
                const rect = node.getBoundingClientRect();
                if(rect.top <= viewMid + 150) {
                  currentActiveChap = parseInt(btn.getAttribute('data-chapter-num'), 10);
                }
              }
            });
            railBtns.forEach(btn => {
              const chapNum = parseInt(btn.getAttribute('data-chapter-num'), 10);
              if(chapNum === currentActiveChap) {
                btn.classList.add('is-scroll-active');
              } else {
                btn.classList.remove('is-scroll-active');
              }
            });
          };

          if(!window._pathJumpScrollBound){
            window._pathJumpScrollBound = true;
            window.addEventListener('scroll', () => { updateJumpBtn(); updateRailActive(); }, { passive: true });
          }

          updateJumpBtn();
          updateRailActive();
        }
      }catch(err){}
    };
    syncPathPostRender();

  } else if(route === '/map' || route === '/matrix' || route === '/skills'){

    document.body.classList.remove('path-scrolled');

    root.innerHTML = (typeof viewMap === 'function') ? viewMap() : (typeof window.viewMap === 'function' ? window.viewMap() : '');

    navRoute = '/map';

  } else if(route === '/sandbox'){

    root.innerHTML = viewSandbox();

  } else if(route === '/diagnostic' || route === '/lesson/quiz'){

    root.innerHTML = viewDiagnostic();

    navRoute = '/';

  } else if(route.indexOf('/skill/') === 0){

    const sid = route.slice(7);
    const resolved = (typeof resolveSkillOrUnit === 'function') ? resolveSkillOrUnit(sid) : null;
    if(resolved){
      root.innerHTML = viewPythonSkill(resolved.id);
      navRoute = (typeof getTrackForSkill === 'function' && getTrackForSkill(resolved.id)) ? getTrackForSkill(resolved.id).routePrefix : '/map';
    } else {
      root.innerHTML = viewDashboard();
      navRoute = '/';
    }

  } else if(route.indexOf('/unit/') === 0){

    const uid = route.slice(6);
    const resolved = (typeof resolveSkillOrUnit === 'function') ? resolveSkillOrUnit(uid) : null;
    if(resolved){
      root.innerHTML = viewPythonSkill(resolved.id);
      navRoute = (typeof getTrackForSkill === 'function' && getTrackForSkill(resolved.id)) ? getTrackForSkill(resolved.id).routePrefix : '/map';
    } else {
      root.innerHTML = viewDashboard();
      navRoute = '/';
    }

  } else if(route.indexOf('/topic/') === 0){

    root.innerHTML = viewTopic(route.slice(7));

    navRoute = '/';

  } else if(route.indexOf('/lesson/') === 0){

    const lid = route.slice(8);
    if(typeof LESSONS !== 'undefined' && LESSONS[lid]){
      root.innerHTML = viewLesson(lid);
      navRoute = '/map';
    } else {
      const resolved = (typeof resolveSkillOrUnit === 'function') ? resolveSkillOrUnit(lid) : null;
      if(resolved){
        root.innerHTML = viewPythonSkill(resolved.id);
        navRoute = (typeof getTrackForSkill === 'function' && getTrackForSkill(resolved.id)) ? getTrackForSkill(resolved.id).routePrefix : '/map';
      } else {
        root.innerHTML = viewLesson(lid);
        navRoute = '/';
      }
    }

  } else if(/^\/(?:hr|python|web|backend|algorithms|databases|architecture|infra|infrastructure)\/(?:lesson|unit)\/(.+)$/.test(route)){

    const m = route.match(/^\/(?:hr|python|web|backend|algorithms|databases|architecture|infra|infrastructure)\/(?:lesson|unit)\/(.+)$/);
    const resolved = (typeof resolveSkillOrUnit === 'function') ? resolveSkillOrUnit(m[1]) : null;
    if(resolved){
      root.innerHTML = viewPythonSkill(resolved.id);
      navRoute = (typeof getTrackForSkill === 'function' && getTrackForSkill(resolved.id)) ? getTrackForSkill(resolved.id).routePrefix : '/map';
    } else {
      root.innerHTML = viewDashboard();
      navRoute = '/';
    }

  } else {

    root.innerHTML = viewDashboard();

    navRoute = '/';

  }

  markActiveNav(isSprintFocus ? null : navRoute);
  if(typeof renderNav === 'function'){
    try { renderNav(); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', _e); }
  }

  // V8: экспресс-песочница навыка растёт по контенту синхронно — без скачка высоты через 60мс
  try{
    const growTa = document.getElementById('skill-lab-scratchpad');
    if(growTa && !growTa.dataset.autogrow){
      growTa.dataset.autogrow = '1';
      const fitTa = () => { growTa.style.height = 'auto'; growTa.style.height = Math.max(112, growTa.scrollHeight + 2) + 'px'; };
      fitTa();
      growTa.addEventListener('input', fitTa);
    }
  }catch(err){}

  const snd1 = document.getElementById('streak-num-d'); if(snd1) snd1.textContent = state.streak;

  const snm1 = document.getElementById('streak-num-m'); if(snm1) snm1.textContent = state.streak;

  const sbStreakEl2 = document.getElementById('streak-num-sidebar');

  if(sbStreakEl2) sbStreakEl2.textContent = state.streak;

  const swEl = document.getElementById('streak-word-d');

  if(swEl && typeof pluralizeRu === 'function'){

    swEl.textContent = pluralizeRu(state.streak, 'день', 'дня', 'дней') + ' подряд';

  }

  const tpEl = document.getElementById('topbar-pomo-time');

  if(tpEl) tpEl.textContent = formatPomo(pomoState.secondsLeft);

  const spEl = document.getElementById('sidebar-pomo-time');

  if(spEl) spEl.textContent = formatPomo(pomoState.secondsLeft);

  const tsBtn = document.getElementById('topbar-sound-btn');

  if(tsBtn) tsBtn.textContent = state.soundEnabled ? '🔊' : '🔇';

  window.__lastRenderedHash = (typeof location !== 'undefined' && location.hash) ? location.hash : '';
  window.__lastRenderedRev = (typeof window !== 'undefined' && window.__stateRevision) || 0;
  window.__lastRenderedAt = Date.now();

  } finally {
    window.__renderPassDepth = Math.max(0, (window.__renderPassDepth || 1) - 1);
    if(window.__renderPassDepth === 0) window.__renderPassCache = null;
  }

};

window.render = render;

window.renderApp = render;

viewSandbox = function(){

  ensureExtendedState();

  const savedCode = (typeof state.sandboxDraft === 'string' && state.sandboxDraft.length > 0) ? state.sandboxDraft : SANDBOX_DEFAULT;

  return `

    <div class="container">

      <h1 style="margin-bottom:6px;">Песочница</h1>

      <p class="meta" style="margin-bottom:18px;">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p>

      <div class="sandbox-grid">

        <div>

          ${buildCodeEditorWithGutterHTML('code-input', savedCode, 'min-height:240px;', '')}

          <div style="margin-top:10px;display:flex;gap:10px;align-items:center;">

            <button class="btn btn-primary" id="run-btn">${ICONS.play} Запустить</button>

            <span class="meta" id="run-status"></span>

          </div>

        </div>

        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>

      </div>

    </div>`;

};

// Also upgrade runSandbox to use getFastPythonRunner()

runSandbox = async function(){

  const btn = document.getElementById('run-btn');

  const out = document.getElementById('code-output');

  const status = document.getElementById('run-status');

  const code = document.getElementById('code-input').value;

  ensureExtendedState();

  state.sandboxDraft = code;

  saveState(state);

  btn.setAttribute('disabled','disabled');

  status.textContent = 'Выполняю…';

  out.textContent = '';

  try{

    const runner = await getFastPythonRunner({ forcePyodide: /\bsqlite3\b/.test(String(code || '')) });

    let buf = '';

    runner.setStdout({ batched: function(s){ buf += s + '\n'; } });

    runner.setStderr({ batched: function(s){ buf += s + '\n'; } });

    try{

      runner.runPython(code);

    }catch(err){

      buf += String(err);

    }

    out.textContent = buf.trim() || '(программа ничего не вывела)';

    status.textContent = '';

    awardXp(2);

  }catch(e){

    out.textContent = 'Не получилось загрузить Python-движок: ' + String(e);

    status.textContent = '';

  }

  btn.removeAttribute('disabled');

};

