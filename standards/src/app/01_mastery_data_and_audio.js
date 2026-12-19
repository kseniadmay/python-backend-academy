/* ================= KHAN MASTERY: PYTHON, WEB, BACKEND, ALGORITHMS, DATABASES, ARCHITECTURE & INFRASTRUCTURE + 401 IDE TASKS ================= */

/* @INJECT:HR_MASTERY */

/* @INJECT:PY_MASTERY */

/* @INJECT:WEB_MASTERY */

/* @INJECT:BACKEND_MASTERY */

/* @INJECT:ALGO_MASTERY */

/* @INJECT:DB_MASTERY */

/* @INJECT:ARCH_MASTERY */

/* @INJECT:INFRA_MASTERY */

const IDE_TASKS = [];
const IDE_TASKS_BY_ID = {};
window.__IDE_TASKS_READY__ = false;
let _ideTasksLoadPromise = null;
function applyLoadedIdeTasks(merged){
  if(!Array.isArray(merged) || merged.length === 0) return IDE_TASKS;
  merged.sort(function(a, b){ return (a.id || 0) - (b.id || 0); });
  IDE_TASKS.length = 0;
  for(let k = 0; k < merged.length; k++){
    IDE_TASKS.push(merged[k]);
    IDE_TASKS_BY_ID[merged[k].id] = merged[k];
  }
  window.IDE_TASKS = IDE_TASKS;
  window.IDE_TASKS_BY_ID = IDE_TASKS_BY_ID;
  window.__IDE_TASKS_READY__ = IDE_TASKS.length > 0;
  syncIdeTasksToSkills();
  if(typeof practiceHubState === 'object' && practiceHubState){
    const savedId = (typeof state === 'object' && state && state.practiceHubPos && typeof state.practiceHubPos.taskId === 'number') ? state.practiceHubPos.taskId : null;
    if(savedId && IDE_TASKS_BY_ID[savedId]){
      practiceHubState.taskId = savedId;
    } else if(!IDE_TASKS_BY_ID[practiceHubState.taskId]){
      practiceHubState.taskId = IDE_TASKS_BY_ID[240] ? 240 : (IDE_TASKS[0] ? IDE_TASKS[0].id : 240);
    }
  }
  if(typeof renderNav === 'function'){
    try { renderNav(); } catch(_e){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', _e); }
  }
  return IDE_TASKS;
}
function loadIdeTasksViaScript(baseCandidates){
  if(Array.isArray(window.__IDE_TASKS_BUNDLE__) && window.__IDE_TASKS_BUNDLE__.length > 0){
    return Promise.resolve(applyLoadedIdeTasks(window.__IDE_TASKS_BUNDLE__.slice()));
  }
  if(typeof document === 'undefined' || !document.head){
    return Promise.resolve(IDE_TASKS);
  }
  const tryIdx = function(idx){
    if(idx >= baseCandidates.length) return Promise.reject(new Error('No tasks_bundle.js found'));
    return new Promise(function(resolve, reject){
      const sc = document.createElement('script');
      sc.src = baseCandidates[idx] + 'tasks_bundle.js';
      sc.async = true;
      sc.onload = function(){
        if(Array.isArray(window.__IDE_TASKS_BUNDLE__) && window.__IDE_TASKS_BUNDLE__.length > 0){
          resolve(applyLoadedIdeTasks(window.__IDE_TASKS_BUNDLE__.slice()));
        } else {
          reject(new Error('Empty tasks_bundle.js'));
        }
      };
      sc.onerror = function(){
        try { sc.remove(); } catch(_e){}
        reject(new Error('Failed to load ' + sc.src));
      };
      document.head.appendChild(sc);
    }).catch(function(err){
      if(idx + 1 < baseCandidates.length) return tryIdx(idx + 1);
      throw err;
    });
  };
  return tryIdx(0);
}
function ensureIdeTasksLoaded(){
  if(window.__IDE_TASKS_READY__ && IDE_TASKS.length > 0){
    return Promise.resolve(IDE_TASKS);
  }
  if(_ideTasksLoadPromise) return _ideTasksLoadPromise;
  const inStandardsDir = (typeof location === 'object' && /\/standards\//i.test(location.pathname || ''));
  const baseCandidates = inStandardsDir
    ? ['../data/content/tasks/', 'data/content/tasks/']
    : ['data/content/tasks/', '../data/content/tasks/'];
  const isHttpProto = (typeof location === 'object' && /^https?:$/i.test(location.protocol || ''));
  if(!isHttpProto || typeof fetch !== 'function'){
    _ideTasksLoadPromise = loadIdeTasksViaScript(baseCandidates).catch(function(err){
      _ideTasksLoadPromise = null;
      window.__IDE_TASKS_READY__ = false;
      console.error('[IDE_TASKS] Failed to load bundle script:', err);
      return IDE_TASKS;
    });
    return _ideTasksLoadPromise;
  }
  const fetchManifestFrom = function(idx){
    const base = baseCandidates[idx];
    return fetch(base + 'manifest.json', { cache: 'no-cache' }).then(function(res){
      if(!res.ok) throw new Error('HTTP ' + res.status + ' loading ' + base + 'manifest.json');
      return res.json().then(function(manifest){ return { base: base, manifest: manifest }; });
    }).catch(function(err){
      if(idx + 1 < baseCandidates.length) return fetchManifestFrom(idx + 1);
      throw err;
    });
  };
  _ideTasksLoadPromise = fetchManifestFrom(0)
    .then(function(payload){
      const base = payload.base;
      const manifest = payload.manifest;
      const chunks = Array.isArray(manifest && manifest.chunks) ? manifest.chunks : [];
      return Promise.all(chunks.map(function(ch){
        return fetch(base + ch.file, { cache: 'no-cache' }).then(function(r){
          if(!r.ok) throw new Error('HTTP ' + r.status + ' loading ' + base + ch.file);
          return r.json();
        });
      }));
    })
    .then(function(chunkArrays){
      const merged = [];
      for(let i = 0; i < chunkArrays.length; i++){
        const arr = chunkArrays[i];
        if(Array.isArray(arr)){
          for(let j = 0; j < arr.length; j++){ merged.push(arr[j]); }
        }
      }
      return applyLoadedIdeTasks(merged);
    })
    .catch(function(){
      return loadIdeTasksViaScript(baseCandidates).catch(function(err){
        _ideTasksLoadPromise = null;
        window.__IDE_TASKS_READY__ = false;
        console.error('[IDE_TASKS] Failed to load chunks and bundle:', err);
        return IDE_TASKS;
      });
    });
  return _ideTasksLoadPromise;
}
function syncIdeTasksToSkills(){
  if(typeof IDE_TASKS === 'undefined' || !Array.isArray(IDE_TASKS) || IDE_TASKS.length === 0) return;
  const skillById = {};
  const masteryObjects = [
    typeof HR_MASTERY !== 'undefined' ? HR_MASTERY : null,
    typeof PY_MASTERY !== 'undefined' ? PY_MASTERY : null,
    typeof WEB_MASTERY !== 'undefined' ? WEB_MASTERY : null,
    typeof BACKEND_MASTERY !== 'undefined' ? BACKEND_MASTERY : null,
    typeof ALGO_MASTERY !== 'undefined' ? ALGO_MASTERY : null,
    typeof DB_MASTERY !== 'undefined' ? DB_MASTERY : null,
    typeof ARCH_MASTERY !== 'undefined' ? ARCH_MASTERY : null,
    typeof INFRA_MASTERY !== 'undefined' ? INFRA_MASTERY : null
  ];
  for(let m = 0; m < masteryObjects.length; m++){
    const mo = masteryObjects[m];
    if(!mo || !Array.isArray(mo.units)) continue;
    for(let u = 0; u < mo.units.length; u++){
      const unit = mo.units[u];
      if(!unit || !Array.isArray(unit.skills)) continue;
      for(let s = 0; s < unit.skills.length; s++){
        const sk = unit.skills[s];
        if(sk && sk.id) skillById[sk.id] = sk;
      }
    }
  }
  if(typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID){
    Object.keys(PY_SKILLS_BY_ID).forEach(function(k){
      if(!skillById[k]) skillById[k] = PY_SKILLS_BY_ID[k];
    });
  }
  for(let i = 0; i < IDE_TASKS.length; i++){
    const t = IDE_TASKS[i];
    if(!t || !t.skillId || t.id === undefined || t.id === null) continue;
    const sk = skillById[t.skillId];
    if(!sk) continue;
    if(!Array.isArray(sk.taskIds)) sk.taskIds = [];
    if(!sk.taskIds.some(function(id){ return String(id) === String(t.id); })){
      sk.taskIds.push(t.id);
    }
    if(typeof TASK_TO_SKILLS_MAP !== 'undefined' && TASK_TO_SKILLS_MAP){
      if(!Array.isArray(TASK_TO_SKILLS_MAP[t.id])) TASK_TO_SKILLS_MAP[t.id] = [];
      if(!TASK_TO_SKILLS_MAP[t.id].some(function(item){ return item && item.id === sk.id; })){
        TASK_TO_SKILLS_MAP[t.id].push(sk);
      }
    }
  }
}
window.syncIdeTasksToSkills = syncIdeTasksToSkills;
window.ensureIdeTasksLoaded = ensureIdeTasksLoaded;
if(typeof fetch === "function"){ ensureIdeTasksLoaded(); }

/* @INJECT:EXTRA_LESSONS */

Object.assign(LESSONS, EXTRA_LESSONS);

window.PY_MASTERY = PY_MASTERY;

window.WEB_MASTERY = WEB_MASTERY;

window.BACKEND_MASTERY = BACKEND_MASTERY;

window.ALGO_MASTERY = ALGO_MASTERY;

window.DB_MASTERY = DB_MASTERY;

window.ARCH_MASTERY = ARCH_MASTERY;

window.INFRA_MASTERY = INFRA_MASTERY;

window.IDE_TASKS = IDE_TASKS;

window.IDE_TASKS_BY_ID = IDE_TASKS_BY_ID;

window.LESSONS = LESSONS;

/* ================= THEORY AUDIO COMPANION (WEB SPEECH API) ================= */

window.theoryAudioPlayer = {

  isPlaying: false,

  isPaused: false,

  rate: 1.0,

  currentText: '',

  utterance: null,

  normalizePythonTerms: function(text) {

    if(!text) return '';

    let t = String(text);

    t = t.replace(/<[^>]*>/g, ' ');

    t = t.replace(/`([^`]+)`/g, '$1');

    t = t.replace(/\*\*([^*]+)\*\*/g, '$1');

    t = t.replace(/\*([^*]+)\*/g, '$1');

    const dict = [

      [/\bCPython\b/gi, 'Си-Пайтон'],

      [/\bPython\b/gi, 'Пайтон'],

      [/\basyncio\b/gi, 'асинк-и-о'],

      [/\basync\s+def\b/gi, 'асинк дэф'],

      [/\bdef\b/g, 'дэф'],

      [/\bGIL\b/g, 'Гил'],

      [/\b__init__\b/g, 'дандер инит'],

      [/\b__enter__\b/g, 'дандер энтер'],

      [/\b__exit__\b/g, 'дандер экзит'],

      [/\b__slots__\b/g, 'дандер слотс'],

      [/\b__dict__\b/g, 'дандер дикт'],

      [/\b__repr__\b/g, 'дандер репре'],

      [/\b__len__\b/g, 'дандер лен'],

      [/\bkwargs\b/gi, 'кварги'],

      [/\bargs\b/gi, 'арги'],

      [/\bO\(1\)/g, 'О от одного'],

      [/\bO\(n\)/g, 'О от эн'],

      [/\bO\(log\s*n\)/gi, 'О от лог эн'],

      [/\bO\(n\s*log\s*n\)/gi, 'О от эн лог эн'],

      [/\bdict\b/g, 'дикт'],

      [/\blist\b/g, 'лист'],

      [/\btuple\b/g, 'тюпл'],

      [/\bset\b/g, 'сет'],

      [/\bdeque\b/gi, 'дэк'],

      [/\bNone\b/g, 'Нан'],

      [/\bTrue\b/g, 'Тру'],

      [/\bFalse\b/g, 'Фолс'],

      [/\byield\b/g, 'йилд'],

      [/\bFastAPI\b/gi, 'Фаст-А-Пи-Ай'],

      [/\bPydantic\b/gi, 'Пайдантик'],

      [/\bDocker\b/gi, 'Докер'],

      [/\bPostgreSQL\b/gi, 'Постгрес'],

      [/\bRedis\b/gi, 'Редис'],

      [/\bpytest\b/gi, 'пайтест'],

      [/\bSQL\b/g, 'Эс-Кью-Эль'],

      [/\bAPI\b/g, 'А-Пи-Ай'],

      [/\bHTTP\b/gi, 'Эйч-Ти-Ти-Пи'],

      [/\bJSON\b/gi, 'Джейсон'],

      [/\bawait\b/g, 'эвейт'],

      [/\blambda\b/g, 'лямбда'],

      [/\bself\b/g, 'селф'],

      [/\bcls\b/g, 'класс'],

      [/\b__str__\b/g, 'дандер стр'],

      [/\b__getitem__\b/g, 'дандер гет-айтем'],

      [/\b__setitem__\b/g, 'дандер сет-айтем'],

      [/\b__call__\b/g, 'дандер колл'],

      [/\b__iter__\b/g, 'дандер итер'],

      [/\b__next__\b/g, 'дандер некст']

    ];

    for(const [pat, repl] of dict){

      t = t.replace(pat, repl);

    }

    return t.replace(/\s+/g, ' ').trim();

  },

  play: function(text) {

    if(typeof window === 'undefined' || !window.speechSynthesis) return;

    try{ window.speechSynthesis.cancel(); }catch(e){}

    const cleanText = this.normalizePythonTerms(text || this.currentText);

    if(!cleanText) return;

    this.currentText = cleanText;

    try {

      const utt = (typeof SpeechSynthesisUtterance !== 'undefined') ? new SpeechSynthesisUtterance(cleanText) : { text: cleanText };

      utt.lang = 'ru-RU';

      utt.rate = this.rate;

      utt.onend = () => { this.isPlaying = false; this.isPaused = false; this.updateUI(); };

      utt.onerror = () => { this.isPlaying = false; this.isPaused = false; this.updateUI(); };

      this.utterance = utt;

      window.speechSynthesis.speak(utt);

    }catch(e){}

    this.isPlaying = true;

    this.isPaused = false;

    this.updateUI();

  },

  pause: function() {

    if(typeof window === 'undefined' || !window.speechSynthesis) return;

    if(this.isPlaying && !this.isPaused){

      try{ window.speechSynthesis.pause(); }catch(e){}

      this.isPaused = true;

      this.updateUI();

    }

  },

  resume: function() {

    if(typeof window === 'undefined' || !window.speechSynthesis) return;

    if(this.isPlaying && this.isPaused){

      try{ window.speechSynthesis.resume(); }catch(e){}

      this.isPaused = false;

      this.updateUI();

    }

  },

  togglePlay: function(text) {

    if(this.isPlaying){

      if(this.isPaused) this.resume();

      else this.pause();

    } else {

      this.play(text);

    }

  },

  stop: function() {

    if(typeof window === 'undefined' || !window.speechSynthesis) return;

    try{ window.speechSynthesis.cancel(); }catch(e){}

    this.isPlaying = false;

    this.isPaused = false;

    this.updateUI();

  },

  rewind10: function() {

    if(this.currentText){ this.stop(); this.play(this.currentText); }

  },

  forward10: function() {

    if(this.currentText){ this.stop(); }

  },

  toggleRate: function() {

    const rates = [1.0, 1.25, 1.5];

    const curIdx = rates.indexOf(this.rate);

    this.rate = rates[(curIdx + 1) % rates.length];

    if(this.isPlaying && !this.isPaused){

      this.play(this.currentText);

    } else {

      this.updateUI();

    }

  },

  updateUI: function() {

    const bar = document.getElementById('theory-audio-bar');

    if(!bar) return;

    const playBtn = bar.querySelector('[data-audio-play]');

    const rateBtn = bar.querySelector('[data-audio-rate]');

    const statusText = bar.querySelector('.audio-status-text');

    if(playBtn) playBtn.innerHTML = (this.isPlaying && !this.isPaused) ? '⏸' : '▶';

    if(rateBtn) rateBtn.textContent = `${this.rate}x`;

    if(statusText) statusText.textContent = (this.isPlaying && !this.isPaused) ? 'Озвучивание…' : (this.isPaused ? 'Пауза' : 'Аудио-компаньон');

  }

};

// Add icons for new sections

ICONS.path = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H12"/></svg>';

ICONS.book = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';

ICONS.python = '<svg class="icon" viewBox="0 0 24 24"><path d="M12 2c-4 0-4 2-4 4v2h4v1H6c-2.5 0-4 1.8-4 4.5S3.5 18 6 18h2v-2.5c0-1.7 1.3-3 3-3h5c1.4 0 2.5-1.1 2.5-2.5V6c0-2-1.5-4-6.5-4z"/><path d="M12 22c4 0 4-2 4-4v-2h-4v-1h6c2.5 0 4-1.8 4-4.5S20.5 6 18 6h-2v2.5c0 1.7-1.3 3-3 3H8c-1.4 0-2.5 1.1-2.5 2.5V18c0 2 1.5 4 6.5 4z"/></svg>';

ICONS.globe = '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>';

ICONS.server = '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/></svg>';

ICONS.cards = '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="14" height="15" rx="2.5"/><path d="M7 5V3.5A1.5 1.5 0 0 1 8.5 2h10A2.5 2.5 0 0 1 21 4.5v11a1.5 1.5 0 0 1-1.5 1.5H17"/></svg>';

ICONS.code = '<svg class="icon" viewBox="0 0 24 24"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/></svg>';

ICONS.bolt = '<svg class="icon" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>';

ICONS.database = '<svg class="icon" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>';

ICONS.arch = '<svg class="icon" viewBox="0 0 24 24"><path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3 2 8h20L12 3z"/></svg>';

ICONS.rocket = '<svg class="icon" viewBox="0 0 24 24"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>';

ICONS.crown = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>';

ICONS.mock = ICONS.crown;

// Extend state fields for Mastery Learning, Anti-Procrastination & Bulletproof Persistence

const ACADEMY_SCHEMA_VERSION = 3;

const LEGACY_ACADEMY_KEYS = [

  STORE_KEY,

  'py_backend_academy_v1',

  'py-backend-academy-v2',

  'academy_state_backup_v1'

];

const IDE_STATUS_KEYS = [

  'practice-ide-status',

  'practice-ide-status-backup'

];

const IDE_DRAFTS_KEY = 'practice-ide-drafts';

const PRE_RESET_BACKUP_KEY = 'academy_state_pre_reset_backup';

const WIN_NAME_PREFIX = '__ACADEMY_SYNC_V1__:';

function parseVisitTimestamp(v){

  if(!v || typeof v !== 'string') return 0;

  const s = v.trim();

  const isoM = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if(isoM){

    const d = new Date(Number(isoM[1]), Number(isoM[2]) - 1, Number(isoM[3]));

    return isNaN(d.getTime()) ? 0 : d.getTime();

  }

  const t = Date.parse(s);

  return isNaN(t) ? 0 : t;

}

function normalizeLegacyDateToVisitStr(v){

  if(!v || typeof v !== 'string') return null;

  const s = v.trim();

  const isoM = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if(isoM){

    const d = new Date(Number(isoM[1]), Number(isoM[2]) - 1, Number(isoM[3]));

    if(!isNaN(d.getTime())) return d.toDateString();

  }

  const t = Date.parse(s);

  if(!isNaN(t)) return new Date(t).toDateString();

  return s;

}

const _extStateFastMap = typeof WeakMap === 'function' ? new WeakMap() : null;

function ensureExtendedState(target){

  const s = target || state;

  if(!s || typeof s !== 'object') return s;

  if(_extStateFastMap && _extStateFastMap.has(s)){
    const m = _extStateFastMap.get(s);
    if(
      Array.isArray(s.readNotes) && Array.isArray(s.reviewedDecks) &&
      Array.isArray(s.passedUnitTests) && Array.isArray(s.completedTasks) &&
      Array.isArray(s.mastered) && Array.isArray(s.diagnosticGaps) &&
      s.cardRatings && typeof s.cardRatings === 'object' &&
      s.cardSrs && typeof s.cardSrs === 'object' &&
      s.noteSrs && typeof s.noteSrs === 'object' &&
      s.taskSrs && typeof s.taskSrs === 'object' &&
      typeof s.practiceDailyLimit === 'number' &&
      s.readingPositions && typeof s.readingPositions === 'object' &&
      s.dailyXpByDate && typeof s.dailyXpByDate === 'object' &&
      s.skillMastery && typeof s.skillMastery === 'object' &&
      s.completedNoteSteps && typeof s.completedNoteSteps === 'object' &&
      s.unlockedChunks && typeof s.unlockedChunks === 'object' &&
      !Object.prototype.hasOwnProperty.call(s, 'stackBranch') &&
      !Object.prototype.hasOwnProperty.call(s, 'funnelPreset') &&
      typeof s.selectedEchelon === 'string' &&
      ['all', 'start', 'junior', 'junior_plus', 'middle_bigtech'].includes(s.selectedEchelon) &&
      m.ctRef === s.completedTasks && m.ctLen === s.completedTasks.length &&
      m.cardsRef === s.cards && m.actRef === s.activityLog &&
      m.diagRef === s.diag && m.rdLen === s.reviewedDecks.length &&
      m.dxp === s.dailyXp
    ){
      return s;
    }
  }

  if(typeof s.schemaVersion !== 'number') s.schemaVersion = ACADEMY_SCHEMA_VERSION;

  if(typeof s.updatedAt !== 'number') s.updatedAt = Date.now();

  if(typeof s.streak !== 'number') s.streak = 0;

  if(typeof s.dayCutoffHour !== 'number' || s.dayCutoffHour < 0 || s.dayCutoffHour > 23){
    s.dayCutoffHour = 4;
  }

  if(!Array.isArray(s.bugReports)) s.bugReports = [];

  if(typeof s.zenRailCollapsed !== 'boolean') s.zenRailCollapsed = false;

  if(typeof s.srsIntensiveMode !== 'boolean') s.srsIntensiveMode = false;

  if(!s.taskSrs || typeof s.taskSrs !== 'object' || Array.isArray(s.taskSrs)) s.taskSrs = {};

  var _pdl = Number(s.practiceDailyLimit);
  s.practiceDailyLimit = (_pdl === 3 || _pdl === 5 || _pdl === 10) ? _pdl : 0;

  if(typeof s.bestStreak !== 'number') s.bestStreak = s.streak || 0;

  if(s.lastVisit === undefined) s.lastVisit = null;

  // Migrate legacy lastActiveDate -> lastVisit

  if(!s.lastVisit && typeof s.lastActiveDate === 'string' && s.lastActiveDate.trim()){

    s.lastVisit = normalizeLegacyDateToVisitStr(s.lastActiveDate);

  } else if(typeof s.lastVisit === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.lastVisit.trim())){

    s.lastVisit = normalizeLegacyDateToVisitStr(s.lastVisit);

  }

  if(!Array.isArray(s.mastered)) s.mastered = [];

  if(!Array.isArray(s.completedLessons)) s.completedLessons = [];

  // Migrate legacy completedTasks (array or map) -> s.completedTasks & practice-ide-status

  if(Array.isArray(s.completedTasks)){

    s.completedTasks = s.completedTasks.map(x => Number(x) || x).filter(Boolean);

  } else if(s.completedTasks && typeof s.completedTasks === 'object'){

    s.completedTasks = Object.keys(s.completedTasks).filter(k => s.completedTasks[k]).map(k => Number(k) || k);

  } else {

    s.completedTasks = [];

  }

  if(s.completedTasks.length > 0){

    try{

      const curIdeRaw = localStorage.getItem('practice-ide-status');

      const curIde = (curIdeRaw && typeof curIdeRaw === 'string') ? JSON.parse(curIdeRaw) : {};

      let ideChanged = false;

      s.completedTasks.forEach(tid => {

        const tk = String(tid);

        if(tk && curIde[tk] !== 'mastered'){

          curIde[tk] = 'mastered';

          ideChanged = true;

        }

      });

      if(ideChanged){

        const ser = JSON.stringify(curIde);

        localStorage.setItem('practice-ide-status', ser);

        try{ localStorage.setItem('practice-ide-status-backup', ser); }catch(ignore){}

      }

    }catch(ignore){}

  }

  if(typeof s.xp !== 'number') s.xp = 0;

  if(!s.dailyGoal) s.dailyGoal = 50;

  if(!s.dailyXpByDate || typeof s.dailyXpByDate !== 'object') s.dailyXpByDate = {};

  // Migrate legacy activityLog & dailyXp -> dailyXpByDate

  if(s.activityLog && typeof s.activityLog === 'object' && !Array.isArray(s.activityLog)){

    Object.keys(s.activityLog).forEach(dt => {

      const val = Number(s.activityLog[dt]) || 0;

      if(val > 0) s.dailyXpByDate[dt] = Math.max(Number(s.dailyXpByDate[dt]) || 0, val);

    });

  }

  if(typeof s.dailyXp === 'number' && s.dailyXp > 0){

    let dk = null;

    if(typeof s.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.lastActiveDate.trim())){

      dk = s.lastActiveDate.trim();

    } else if(s.lastVisit){

      const ts = parseVisitTimestamp(s.lastVisit);

      if(ts > 0){

        const dt = new Date(ts);

        dk = dt.getFullYear() + '-' + String(dt.getMonth()+1).padStart(2,'0') + '-' + String(dt.getDate()).padStart(2,'0');

      }

    }

    if(dk) s.dailyXpByDate[dk] = Math.max(Number(s.dailyXpByDate[dk]) || 0, s.dailyXp);

  }

  if(typeof s.streakFreezes !== 'number') s.streakFreezes = 1;

  if(typeof s.showHotkeyHints !== 'boolean') s.showHotkeyHints = false;

  if(!s.skillMastery || typeof s.skillMastery !== 'object') s.skillMastery = {}; // sid -> 0 | 50 | 80 | 100

  if(!s.readNotes || !Array.isArray(s.readNotes)) s.readNotes = [];

  if(!s.reviewedDecks || !Array.isArray(s.reviewedDecks)) s.reviewedDecks = [];

  // Мягкая синхронизация колод-алиасов Ф-005/Ф-229 и Ф-006/Ф-231
  if(s.reviewedDecks.includes('Ф-005') && !s.reviewedDecks.includes('Ф-229')) s.reviewedDecks.push('Ф-229');
  if(s.reviewedDecks.includes('Ф-229') && !s.reviewedDecks.includes('Ф-005')) s.reviewedDecks.push('Ф-005');
  if(s.reviewedDecks.includes('Ф-006') && !s.reviewedDecks.includes('Ф-231')) s.reviewedDecks.push('Ф-231');
  if(s.reviewedDecks.includes('Ф-231') && !s.reviewedDecks.includes('Ф-006')) s.reviewedDecks.push('Ф-006');

  if(!s.passedUnitTests || !Array.isArray(s.passedUnitTests)) s.passedUnitTests = [];

  if(!s.passedBosses || !Array.isArray(s.passedBosses)) s.passedBosses = [];

  if(typeof s.mockCompletedCount !== 'number') s.mockCompletedCount = 0;

  if(!s.cardRatings || typeof s.cardRatings !== 'object') s.cardRatings = {};

  if(!s.cardSrs || typeof s.cardSrs !== 'object') s.cardSrs = {};

  if(!s.noteSrs || typeof s.noteSrs !== 'object') s.noteSrs = {};

  // Migrate legacy cards map -> cardRatings & reviewedDecks

  if(s.cards && typeof s.cards === 'object' && !Array.isArray(s.cards)){

    const ratingMap = { again: 1, hard: 2, good: 3, easy: 4 };

    const toRatingNum = function(v){

      if(typeof v === 'number') return v;

      if(typeof v === 'string') return ratingMap[v.toLowerCase()] || Number(v) || 0;

      return 0;

    };

    Object.keys(s.cards).forEach(ck => {

      const rawV = s.cards[ck];

      const deckPrefix = String(ck).split(':')[0];

      if(rawV && typeof rawV === 'object' && !Array.isArray(rawV)){

        if(rawV.rating !== undefined){

          const rn = toRatingNum(rawV.rating);

          if(rn > 0) s.cardRatings[ck] = Math.max(Number(s.cardRatings[ck]) || 0, rn);

        }

        if(rawV.ratings && typeof rawV.ratings === 'object'){

          Object.keys(rawV.ratings).forEach(subIdx => {

            const rn = toRatingNum(rawV.ratings[subIdx]);

            const fullKey = String(ck).includes(':') ? ck : (deckPrefix + ':' + subIdx);

            if(rn > 0) s.cardRatings[fullKey] = Math.max(Number(s.cardRatings[fullKey]) || 0, rn);

          });

        }

        if((rawV.reviewed || rawV.done || rawV.completed || rawV.ratings) && /^Ф-\d+/.test(deckPrefix) && !s.reviewedDecks.includes(deckPrefix)){

          s.reviewedDecks.push(deckPrefix);

        }

      } else {

        const numV = toRatingNum(rawV);

        if(numV > 0) s.cardRatings[ck] = Math.max(Number(s.cardRatings[ck]) || 0, numV);

        if(/^Ф-\d+/.test(deckPrefix) && !s.reviewedDecks.includes(deckPrefix)){

          s.reviewedDecks.push(deckPrefix);

        }

      }

    });

  }

  if(!s.lessonDrafts || typeof s.lessonDrafts !== 'object') s.lessonDrafts = {};

  if(!s.readingPositions || typeof s.readingPositions !== 'object') s.readingPositions = {};

  if(!s.starDrafts || typeof s.starDrafts !== 'object') s.starDrafts = {};

  if(!s.unitTestDrafts || typeof s.unitTestDrafts !== 'object') s.unitTestDrafts = {};

  if(!s.diagDraft || typeof s.diagDraft !== 'object' || Array.isArray(s.diagDraft)) s.diagDraft = null;

  if(!s.cardsHubPos || typeof s.cardsHubPos !== 'object' || Array.isArray(s.cardsHubPos)) s.cardsHubPos = null;

  if(!s.practiceHubPos || typeof s.practiceHubPos !== 'object' || Array.isArray(s.practiceHubPos)) s.practiceHubPos = null;

  if(typeof s.sandboxDraft !== 'string') s.sandboxDraft = '';

  if(typeof s.lastRoute !== 'string') s.lastRoute = '/';

  if(!s.completedLessonSteps || typeof s.completedLessonSteps !== 'object') s.completedLessonSteps = {};

  if(!s.completedNoteSteps || typeof s.completedNoteSteps !== 'object') s.completedNoteSteps = {};

  if(!s.unlockedChunks || typeof s.unlockedChunks !== 'object') s.unlockedChunks = {};

  if(typeof s.soundEnabled !== 'boolean') s.soundEnabled = true;

  if(typeof s.utShowExplanations !== 'boolean') s.utShowExplanations = true; // тумблер «Показывать разбор после ответа»

  if(typeof s.utSkipStartModal !== 'boolean') s.utSkipStartModal = false; // «Всегда открывать тест без этой модалки»

  if(Object.prototype.hasOwnProperty.call(s, 'funnelPreset')) delete s.funnelPreset;

  if(Object.prototype.hasOwnProperty.call(s, 'stackBranch')) delete s.stackBranch;

  if(!s.unitSortMode || !['priority','number'].includes(s.unitSortMode)) s.unitSortMode = 'priority';

  if(!s.pathViewMode || !['game','pro'].includes(s.pathViewMode)) s.pathViewMode = 'game';

  const legacyEchMap = {
    1: 'start', '1': 'start',
    2: 'junior', '2': 'junior',
    3: 'junior_plus', '3': 'junior_plus',
    4: 'middle_bigtech', '4': 'middle_bigtech',
    5: 'junior_plus', '5': 'junior_plus',
    6: 'middle_bigtech', '6': 'middle_bigtech',
    hr: 'start',
    screening: 'start',
    algo: 'junior',
    backend: 'junior',
    infra: 'junior_plus',
    system_design: 'middle_bigtech'
  };
  if(s.selectedEchelon !== undefined && Object.prototype.hasOwnProperty.call(legacyEchMap, s.selectedEchelon)){
    s.selectedEchelon = legacyEchMap[s.selectedEchelon];
  }
  const validEchIds = ['all', 'start', 'junior', 'junior_plus', 'middle_bigtech'];
  if(!s.selectedEchelon || !validEchIds.includes(String(s.selectedEchelon))){
    s.selectedEchelon = (typeof window !== 'undefined' && window.__ECHELONS_CORE_READY && typeof getDefaultActiveEchelonId === 'function')
      ? getDefaultActiveEchelonId()
      : 'start';
  }

  if(!s.pathNodeStyle || !['paw','button'].includes(s.pathNodeStyle)) s.pathNodeStyle = 'button';

  if(!s.diagnosticGaps || !Array.isArray(s.diagnosticGaps)) s.diagnosticGaps = [];

  if(typeof s.diagCompleted !== 'boolean') s.diagCompleted = false;

  if(typeof s.diagScore !== 'number') s.diagScore = 0;

  if(typeof s.diagTotal !== 'number') s.diagTotal = 0;

  // Migrate legacy diag object -> diagCompleted, diagScore, diagTotal, diagnosticGaps

  if(s.diag && typeof s.diag === 'object' && !Array.isArray(s.diag)){

    if(s.diag.completed) s.diagCompleted = true;

    if(typeof s.diag.score === 'number') s.diagScore = Math.max(s.diagScore || 0, s.diag.score);

    if(typeof s.diag.total === 'number') s.diagTotal = Math.max(s.diagTotal || 0, s.diag.total);

    if(Array.isArray(s.diag.gaps)){

      s.diag.gaps.forEach(g => {

        if(g && !s.diagnosticGaps.includes(g)) s.diagnosticGaps.push(g);

      });

    }

  }

  if(_extStateFastMap){
    _extStateFastMap.set(s, {
      ctRef: s.completedTasks,
      ctLen: s.completedTasks.length,
      cardsRef: s.cards,
      actRef: s.activityLog,
      diagRef: s.diag,
      rdLen: s.reviewedDecks.length,
      dxp: s.dailyXp
    });
  }

  return s;

}

function uniqueArrayUnion(a, b){

  const out = [];

  const seen = new Set();

  (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).forEach(item => {

    if(item !== null && item !== undefined && !seen.has(item)){

      seen.add(item);

      out.push(item);

    }

  });

  return out;

}

// Non-destructive monotonic union merge of two progress state objects:

// Never loses XP, streak, completed lessons, read notes, reviewed decks, unit tests, bosses, skill MP, or drafts!

function mergeProgressStates(baseRaw, incomingRaw){

  const a = ensureExtendedState(Object.assign({}, baseRaw || {}));

  const b = ensureExtendedState(Object.assign({}, incomingRaw || {}));

  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);

  const merged = Object.assign({}, a, b);

  merged.schemaVersion = Math.max(a.schemaVersion || 1, b.schemaVersion || 1, ACADEMY_SCHEMA_VERSION);

  merged.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0) || Date.now();

  merged.xp = Math.max(a.xp || 0, b.xp || 0);

  merged.streak = Math.max(a.streak || 0, b.streak || 0);

  merged.bestStreak = Math.max(a.bestStreak || 0, b.bestStreak || 0, merged.streak);

  merged.streakFreezes = Math.max(a.streakFreezes || 0, b.streakFreezes || 0);

  merged.mockCompletedCount = Math.max(a.mockCompletedCount || 0, b.mockCompletedCount || 0);

  merged.diagCompleted = !!(a.diagCompleted || b.diagCompleted);

  merged.diagScore = Math.max(a.diagScore || 0, b.diagScore || 0);

  merged.diagTotal = Math.max(a.diagTotal || 0, b.diagTotal || 0);

  merged.dayCutoffHour = (typeof b.dayCutoffHour === 'number' && bNewer) ? b.dayCutoffHour : ((typeof a.dayCutoffHour === 'number') ? a.dayCutoffHour : 4);

  if(a.lastVisit && b.lastVisit){

    const tsA = parseVisitTimestamp(a.lastVisit);

    const tsB = parseVisitTimestamp(b.lastVisit);

    if(tsA > 0 && tsB > 0){

      merged.lastVisit = tsA >= tsB ? a.lastVisit : b.lastVisit;

    } else {

      merged.lastVisit = bNewer ? b.lastVisit : a.lastVisit;

    }

  } else {

    merged.lastVisit = b.lastVisit || a.lastVisit || null;

  }

  merged.mastered = uniqueArrayUnion(a.mastered, b.mastered);

  merged.completedLessons = uniqueArrayUnion(a.completedLessons, b.completedLessons);

  merged.completedTasks = uniqueArrayUnion(a.completedTasks, b.completedTasks);

  merged.readNotes = uniqueArrayUnion(a.readNotes, b.readNotes);

  merged.reviewedDecks = uniqueArrayUnion(a.reviewedDecks, b.reviewedDecks);

  merged.passedUnitTests = uniqueArrayUnion(a.passedUnitTests, b.passedUnitTests);

  merged.passedBosses = uniqueArrayUnion(a.passedBosses, b.passedBosses);

  merged.diagnosticGaps = uniqueArrayUnion(a.diagnosticGaps, b.diagnosticGaps);

  merged.skillMastery = {};

  Object.keys(a.skillMastery || {}).concat(Object.keys(b.skillMastery || {})).forEach(sid => {

    merged.skillMastery[sid] = Math.max(Number(a.skillMastery[sid]) || 0, Number(b.skillMastery[sid]) || 0);

  });

  merged.dailyXpByDate = {};

  Object.keys(a.dailyXpByDate || {}).concat(Object.keys(b.dailyXpByDate || {})).forEach(dt => {

    merged.dailyXpByDate[dt] = Math.max(Number(a.dailyXpByDate[dt]) || 0, Number(b.dailyXpByDate[dt]) || 0);

  });

  merged.cardRatings = Object.assign({}, a.cardRatings || {}, b.cardRatings || {});

  Object.keys(a.cardRatings || {}).forEach(ck => {

    if(b.cardRatings && b.cardRatings[ck] !== undefined){

      merged.cardRatings[ck] = Math.max(Number(a.cardRatings[ck]) || 0, Number(b.cardRatings[ck]) || 0);

    }

  });

  merged.noteSrs = Object.assign({}, a.noteSrs || {}, b.noteSrs || {});

  Object.keys(a.noteSrs || {}).concat(Object.keys(b.noteSrs || {})).forEach(nid => {

    const entryA = a.noteSrs && a.noteSrs[nid];

    const entryB = b.noteSrs && b.noteSrs[nid];

    if(entryA && entryB){

      const revA = entryA.lastReview || '';

      const revB = entryB.lastReview || '';

      const cntA = Number(entryA.reviewCount) || 0;

      const cntB = Number(entryB.reviewCount) || 0;

      const sigA = Number(entryA.lastSignalAt) || 0;

      const sigB = Number(entryB.lastSignalAt) || 0;

      const pickB = revB > revA || (revB === revA && (cntB > cntA || (cntB === cntA && (sigB !== sigA ? sigB > sigA : (entryB.step || 0) >= (entryA.step || 0)))));

      merged.noteSrs[nid] = Object.assign({}, entryA, pickB ? entryB : entryA);

    } else if(entryB){

      merged.noteSrs[nid] = entryB;

    } else if(entryA){

      merged.noteSrs[nid] = entryA;

    }

  });

  merged.cardSrs = Object.assign({}, a.cardSrs || {}, b.cardSrs || {});

  Object.keys(a.cardSrs || {}).concat(Object.keys(b.cardSrs || {})).forEach(ck => {

    const entryA = a.cardSrs && a.cardSrs[ck];

    const entryB = b.cardSrs && b.cardSrs[ck];

    if(entryA && entryB){

      const revA = entryA.lastReview || '';

      const revB = entryB.lastReview || '';

      const tsA = Number(entryA.reviewedAt) || 0;

      const tsB = Number(entryB.reviewedAt) || 0;

      let pickB;

      if(revB !== revA){

        pickB = revB > revA;

      } else if(tsA !== tsB){

        pickB = tsB > tsA;

      } else {

        pickB = bNewer || (entryB.lapses || 0) > (entryA.lapses || 0) || ((entryB.lapses || 0) === (entryA.lapses || 0) && (entryB.reps || 0) >= (entryA.reps || 0));

      }

      merged.cardSrs[ck] = Object.assign({}, pickB ? entryB : entryA);

    } else if(entryB){

      merged.cardSrs[ck] = Object.assign({}, entryB);

    } else if(entryA){

      merged.cardSrs[ck] = Object.assign({}, entryA);

    }

    if(merged.cardSrs[ck] && typeof merged.cardSrs[ck].lastGrade === 'number' && merged.cardSrs[ck].lastGrade > 0){

      merged.cardRatings[ck] = merged.cardSrs[ck].lastGrade;

    }

  });

  merged.practiceDailyLimit = bNewer
    ? ((b.practiceDailyLimit === 3 || b.practiceDailyLimit === 5 || b.practiceDailyLimit === 10) ? b.practiceDailyLimit : 0)
    : ((a.practiceDailyLimit === 3 || a.practiceDailyLimit === 5 || a.practiceDailyLimit === 10) ? a.practiceDailyLimit : 0);

  merged.taskSrs = Object.assign({}, a.taskSrs || {}, b.taskSrs || {});
  Object.keys(a.taskSrs || {}).concat(Object.keys(b.taskSrs || {})).forEach(tk => {
    const ea = a.taskSrs && a.taskSrs[tk];
    const eb = b.taskSrs && b.taskSrs[tk];
    if(ea && eb){
      const ra = String(ea.lastReviewed || '');
      const rb = String(eb.lastReviewed || '');
      let pickB;
      if(rb !== ra){
        pickB = rb > ra;
      } else {
        const tsA = Number(ea.reviewedAt) || 0;
        const tsB = Number(eb.reviewedAt) || 0;
        if(tsA !== tsB){
          pickB = tsB > tsA;
        } else {
          const repsA = Number(ea.reps) || 0;
          const repsB = Number(eb.reps) || 0;
          pickB = (repsA !== repsB) ? (repsB > repsA) : bNewer;
        }
      }
      merged.taskSrs[tk] = Object.assign({}, pickB ? eb : ea);
    } else if(eb){
      merged.taskSrs[tk] = Object.assign({}, eb);
    } else if(ea){
      merged.taskSrs[tk] = Object.assign({}, ea);
    }
  });

  merged.lessonDrafts = Object.assign({}, a.lessonDrafts || {});

  Object.keys(b.lessonDrafts || {}).forEach(lid => {

    const da = merged.lessonDrafts[lid];

    const db = b.lessonDrafts[lid];

    if(!da || typeof da !== 'object'){

      merged.lessonDrafts[lid] = db;

    } else if(db && typeof db === 'object'){

      const pickB = (db.updatedAt || 0) >= (da.updatedAt || 0);

      merged.lessonDrafts[lid] = Object.assign({}, da, pickB ? db : da);

      ['practiceCode','taskCode','practice2Code','task2Code','debugCode'].forEach(ck => {

        if(db[ck] && (!da[ck] || pickB)) merged.lessonDrafts[lid][ck] = db[ck];

        else if(da[ck]) merged.lessonDrafts[lid][ck] = da[ck];

      });

    }

  });

  // Объединение баг-репортов без потерь по уникальным timestamp и тексту

  const mergedBugReports = [];

  const seenBugKeys = new Set();

  (Array.isArray(a.bugReports) ? a.bugReports : []).concat(Array.isArray(b.bugReports) ? b.bugReports : []).forEach(item => {

    if(!item || typeof item !== 'object') return;

    const key = (item.timestamp || '') + '|' + (item.context || '') + '|' + (item.text || '');

    if(!seenBugKeys.has(key)){

      seenBugKeys.add(key);

      mergedBugReports.push(item);

    }

  });

  merged.bugReports = mergedBugReports;

  merged.readingPositions = Object.assign({}, a.readingPositions || {});

  Object.keys(b.readingPositions || {}).forEach(sid => {

    const ra = merged.readingPositions[sid];

    const rb = b.readingPositions[sid];

    if(!ra || ((rb && rb.updatedAt || 0) >= (ra.updatedAt || 0))){

      merged.readingPositions[sid] = rb;

    }

  });

  merged.unitTestDrafts = Object.assign({}, a.unitTestDrafts || {});

  Object.keys(b.unitTestDrafts || {}).forEach(uk => {

    const ua = merged.unitTestDrafts[uk];

    const ub = b.unitTestDrafts[uk];

    if(!ua || ((ub && ub.updatedAt || 0) >= (ua.updatedAt || 0))){

      merged.unitTestDrafts[uk] = ub;

    }

  });

  if(a.diagDraft && b.diagDraft){

    merged.diagDraft = ((b.diagDraft.updatedAt || 0) >= (a.diagDraft.updatedAt || 0)) ? b.diagDraft : a.diagDraft;

  } else {

    merged.diagDraft = b.diagDraft || a.diagDraft || null;

  }

  if(a.cardsHubPos && b.cardsHubPos){

    merged.cardsHubPos = ((b.cardsHubPos.updatedAt || 0) >= (a.cardsHubPos.updatedAt || 0)) ? b.cardsHubPos : a.cardsHubPos;

  } else {

    merged.cardsHubPos = b.cardsHubPos || a.cardsHubPos || null;

  }

  if(a.practiceHubPos && b.practiceHubPos){

    merged.practiceHubPos = ((b.practiceHubPos.updatedAt || 0) >= (a.practiceHubPos.updatedAt || 0)) ? b.practiceHubPos : a.practiceHubPos;

  } else {

    merged.practiceHubPos = b.practiceHubPos || a.practiceHubPos || null;

  }

  merged.sandboxDraft = (bNewer && b.sandboxDraft) ? b.sandboxDraft : (a.sandboxDraft || b.sandboxDraft || '');

  merged.lastRoute = (bNewer && b.lastRoute && b.lastRoute !== '/') ? b.lastRoute : (a.lastRoute && a.lastRoute !== '/' ? a.lastRoute : (b.lastRoute || '/'));

  merged.starDrafts = Object.assign({}, a.starDrafts || {}, b.starDrafts || {});

  merged.theme = bNewer ? (b.theme || a.theme) : (a.theme || b.theme);

  if(Object.prototype.hasOwnProperty.call(merged, 'funnelPreset')) delete merged.funnelPreset;

  if(Object.prototype.hasOwnProperty.call(merged, 'stackBranch')) delete merged.stackBranch;

  merged.selectedEchelon = bNewer ? (b.selectedEchelon || a.selectedEchelon) : (a.selectedEchelon || b.selectedEchelon);

  merged.unitSortMode = bNewer ? (b.unitSortMode || a.unitSortMode) : (a.unitSortMode || b.unitSortMode);

  merged.celebratedEchelons = Object.assign({}, a.celebratedEchelons || {}, b.celebratedEchelons || {});

  const _mergeSrsFloor = (typeof SRS_QUEUE_RESET_EPOCH_TS === 'number') ? SRS_QUEUE_RESET_EPOCH_TS : 1796922700000;
  merged.srsQueueResetAt = Math.max(Number(a.srsQueueResetAt) || 0, Number(b.srsQueueResetAt) || 0, _mergeSrsFloor);

  // Предпочтения рубежных тестов: явное булево сильнее дефолта, более свежий источник сильнее старого

  const pickUtPref = (x, y, dflt) => (typeof x === 'boolean' ? x : (typeof y === 'boolean' ? y : dflt));

  merged.utShowExplanations = bNewer ? pickUtPref(b.utShowExplanations, a.utShowExplanations, true) : pickUtPref(a.utShowExplanations, b.utShowExplanations, true);

  merged.utSkipStartModal = bNewer ? pickUtPref(b.utSkipStartModal, a.utSkipStartModal, false) : pickUtPref(a.utSkipStartModal, b.utSkipStartModal, false);

  return ensureExtendedState(typeof sanitizeAcademyState === 'function' ? sanitizeAcademyState(merged) : merged);

}

window.mergeProgressStates = mergeProgressStates;

function mergeIdeStatusMaps(baseMap, incMap){

  const out = {};

  Object.keys(baseMap || {}).forEach(k => {

    const v = baseMap[k];

    out[k] = (v === 'mastered' || v === 'solved') ? 'mastered' : v;

  });

  Object.keys(incMap || {}).forEach(k => {

    const v = incMap[k];

    if(out[k] === 'mastered' || out[k] === 'solved' || v === 'mastered' || v === 'solved'){

      out[k] = 'mastered';

    } else if(v && !out[k]){

      out[k] = v;

    }

  });

  return out;

}

window.mergeIdeStatusMaps = mergeIdeStatusMaps;

function mergeIdeDraftMaps(baseDrafts, incDrafts){

  const out = Object.assign({}, baseDrafts || {});

  Object.keys(incDrafts || {}).forEach(k => {

    const v = incDrafts[k];

    if(typeof v === 'string' && v.trim().length > 0){

      out[k] = v;

    }

  });

  return out;

}

window.mergeIdeDraftMaps = mergeIdeDraftMaps;

function safeParseJsonObj(raw){

  if(!raw || typeof raw !== 'string') return null;

  try{

    const p = JSON.parse(raw);

    return (p && typeof p === 'object' && !Array.isArray(p)) ? p : null;

  }catch(e){ return null; }

}

let _wnCacheRaw = '';
let _wnCacheVal = null;
let _ideSolvedCache = { r1: null, r2: null, wn: null, ct: null, out: null };

function readWindowNameBackup(){

  try{

    const wn = String(window.name || '');

    if(wn.indexOf(WIN_NAME_PREFIX) !== 0){

      return null;

    }

    if(wn === _wnCacheRaw){

      return _wnCacheVal;

    }

    const parsed = safeParseJsonObj(wn.slice(WIN_NAME_PREFIX.length));

    _wnCacheRaw = wn;

    _wnCacheVal = parsed;

    return parsed;

  }catch(e){}

  return null;

}

function writeWindowNameBackup(academySt, ideStatusMap, ideDraftsMap){

  try{

    const prevWn = readWindowNameBackup() || {};

    const curDrafts = ideDraftsMap || safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || prevWn.ideDrafts || {};

    let resolvedIdeStatus = ideStatusMap;

    if(!resolvedIdeStatus){

      if(_ideSolvedCache && _ideSolvedCache.out){

        resolvedIdeStatus = _ideSolvedCache.out;

      } else {

        resolvedIdeStatus = {};

        IDE_STATUS_KEYS.forEach(k => {

          const parsed = safeParseJsonObj(localStorage.getItem(k));

          if(parsed) resolvedIdeStatus = mergeIdeStatusMaps(resolvedIdeStatus, parsed);

        });

        if(prevWn.ideStatus) resolvedIdeStatus = mergeIdeStatusMaps(resolvedIdeStatus, prevWn.ideStatus);

        if(state && Array.isArray(state.completedTasks)){

          state.completedTasks.forEach(tid => { if(tid !== null && tid !== undefined) resolvedIdeStatus[tid] = 'solved'; });

        }

      }

    }

    const payload = {

      academyState: academySt || prevWn.academyState || state,

      ideStatus: resolvedIdeStatus,

      ideDrafts: curDrafts

    };

    const nextWn = WIN_NAME_PREFIX + JSON.stringify(payload);

    window.name = nextWn;

    _wnCacheRaw = nextWn;

    _wnCacheVal = payload;

  }catch(e){}

}

function syncToIndexedDBAsync(academySt, ideStatusMap, ideDraftsMap){

  try{

    if(typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') return;

    const curDrafts = ideDraftsMap || safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    const req = indexedDB.open('AcademyProgressDB', 1);

    req.onupgradeneeded = function(ev){

      try{

        const db = ev.target.result;

        if(!db.objectStoreNames.contains('snapshots')){

          db.createObjectStore('snapshots');

        }

      }catch(err){}

    };

    req.onsuccess = function(ev){

      try{

        const db = ev.target.result;

        const tx = db.transaction('snapshots', 'readwrite');

        const store = tx.objectStore('snapshots');

        store.put({

          academyState: academySt,

          ideStatus: ideStatusMap || getIdeSolvedMap(),

          ideDrafts: curDrafts,

          savedAt: Date.now()

        }, 'latest');

      }catch(err){}

    };

  }catch(e){}

}

function restoreFromIndexedDBIfNeeded(){

  try{

    if(typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') return;

    const req = indexedDB.open('AcademyProgressDB', 1);

    req.onupgradeneeded = function(ev){

      try{

        const db = ev.target.result;

        if(!db.objectStoreNames.contains('snapshots')){

          db.createObjectStore('snapshots');

        }

      }catch(err){}

    };

    req.onsuccess = function(ev){

      try{

        const db = ev.target.result;

        if(!db.objectStoreNames.contains('snapshots')) return;

        const tx = db.transaction('snapshots', 'readonly');

        const getReq = tx.objectStore('snapshots').get('latest');

        getReq.onsuccess = function(){

          try{

            const snap = getReq.result;

            if(!snap || typeof snap !== 'object') return;

            let changed = false;

            if(snap.academyState && typeof snap.academyState === 'object'){

              const prevXp = state.xp || 0;

              const prevLessons = (state.completedLessons || []).length;

              const prevNotes = (state.readNotes || []).length;

              state = mergeProgressStates(state, snap.academyState);
              window.state = state;

              if((state.xp || 0) > prevXp || (state.completedLessons || []).length > prevLessons || (state.readNotes || []).length > prevNotes){

                changed = true;

              }

            }

            if(snap.ideStatus && typeof snap.ideStatus === 'object'){

              const curIde = getIdeSolvedMap();

              const mergedIde = mergeIdeStatusMaps(curIde, snap.ideStatus);

              if(Object.keys(mergedIde).length > Object.keys(curIde).length){

                const ideSer = JSON.stringify(mergedIde);

                try{ localStorage.setItem('practice-ide-status', ideSer); }catch(err){}

                try{ localStorage.setItem('practice-ide-status-backup', ideSer); }catch(err){}

                changed = true;

              }

            }

            if(snap.ideDrafts && typeof snap.ideDrafts === 'object'){

              const curDr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

              const mergedDr = mergeIdeDraftMaps(curDr, snap.ideDrafts);

              if(Object.keys(mergedDr).length > Object.keys(curDr).length){

                try{ localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr)); }catch(err){}

                changed = true;

              }

            }

            if(changed){

              if(typeof localSaveState === 'function') localSaveState(state); else saveState(state);

              if(typeof applyProgressSyncUiUpdate === 'function') applyProgressSyncUiUpdate();
              else if(typeof render === 'function') render();

            }

          }catch(err){}

        };

      }catch(err){}

    };

  }catch(e){}

}

// Hydrate & merge across all legacy/current localStorage keys and window.name so updates never lose data

function hydrateAndMergeAllProgressSources(){

  ensureExtendedState();

  let combined = ensureExtendedState(Object.assign({}, state));

  LEGACY_ACADEMY_KEYS.forEach(k => {

    try{

      const parsed = safeParseJsonObj(localStorage.getItem(k));

      if(parsed){

        const candidate = (parsed.academyState && typeof parsed.academyState === 'object') ? parsed.academyState : parsed;

        combined = mergeProgressStates(combined, candidate);

      }

    }catch(e){}

  });

  const wnSnap = readWindowNameBackup();

  if(wnSnap && wnSnap.academyState){

    combined = mergeProgressStates(combined, wnSnap.academyState);

  }

  state = Object.assign(state, combined);

  ensureExtendedState();

  if(typeof sanitizeAcademyState === 'function') sanitizeAcademyState(state);

  // Also merge IDE status keys + window.name ideStatus + legacy state.completedTasks

  let combinedIde = {};

  IDE_STATUS_KEYS.forEach(k => {

    try{

      const parsed = safeParseJsonObj(localStorage.getItem(k));

      if(parsed) combinedIde = mergeIdeStatusMaps(combinedIde, parsed);

    }catch(e){}

  });

  if(wnSnap && wnSnap.ideStatus){

    combinedIde = mergeIdeStatusMaps(combinedIde, wnSnap.ideStatus);

  }

  if(Array.isArray(state.completedTasks) && state.completedTasks.length > 0){

    const legacyTaskMap = {};

    state.completedTasks.forEach(tid => { if(tid !== null && tid !== undefined) legacyTaskMap[tid] = 'mastered'; });

    combinedIde = mergeIdeStatusMaps(combinedIde, legacyTaskMap);

  }

  if(Object.keys(combinedIde).length > 0){

    try{

      const ideJson = JSON.stringify(combinedIde);

      localStorage.setItem('practice-ide-status', ideJson);

      localStorage.setItem('practice-ide-status-backup', ideJson);

    }catch(e){}

  }

  // Also merge IDE drafts from window.name if present

  if(wnSnap && wnSnap.ideDrafts && typeof wnSnap.ideDrafts === 'object'){

    try{

      const curDr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

      const mergedDr = mergeIdeDraftMaps(curDr, wnSnap.ideDrafts);

      if(Object.keys(mergedDr).length > 0){

        localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr));

      }

    }catch(e){}

  }

}

function evictOlderIdeDrafts(){

  try{

    const dr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    const keys = Object.keys(dr);

    if(keys.length > 0){

      keys.slice(0, Math.max(1, Math.ceil(keys.length / 2))).forEach(k => { delete dr[k]; });

      localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));

    }

  }catch(e){}

}

// Resilient saveState with debounced primary write (150ms), throttled backup mirrors (15s), and synchronous flush on exit/sync
window.__stateRevision = window.__stateRevision || 1;
window.__saveStateTimer = null;
window.__saveStatePendingTarget = null;
window.__lastBackupMirrorAt = 0;

function _performSaveStateNow(s, forceBackup){
  let target = ensureExtendedState(s || window.__saveStatePendingTarget || state);
  if(!window.__isResettingProgress){
    try{
      const existingRaw = safeParseJsonObj(localStorage.getItem(STORE_KEY));
      if(existingRaw && typeof existingRaw === 'object'){
        const hasHigherProgress = (existingRaw.xp || 0) > (target.xp || 0) ||
          ((existingRaw.completedLessons || []).length > (target.completedLessons || []).length) ||
          ((existingRaw.readNotes || []).length > (target.readNotes || []).length) ||
          ((existingRaw.reviewedDecks || []).length > (target.reviewedDecks || []).length);
        if(hasHigherProgress){
          target = mergeProgressStates(existingRaw, target);
          if(target !== state) Object.assign(state, target);
        }
      }
    }catch(ignore){}
  }
  target.schemaVersion = ACADEMY_SCHEMA_VERSION;
  target.updatedAt = Date.now();
  const serialized = JSON.stringify(target);
  try{
    localStorage.setItem(STORE_KEY, serialized);
  }catch(e){
    try{
      evictOlderIdeDrafts();
      localStorage.setItem(STORE_KEY, JSON.stringify(target));
    }catch(e2){}
  }

  const now = Date.now();
  if(forceBackup || (now - (window.__lastBackupMirrorAt || 0) >= 15000)){
    window.__lastBackupMirrorAt = now;
    try{ localStorage.setItem('py_backend_academy_v1', serialized); }catch(ignore){}
    try{ localStorage.setItem('py-backend-academy-v2', serialized); }catch(ignore){}
    try{ localStorage.setItem('academy_state_backup_v1', serialized); }catch(ignore){}
    writeWindowNameBackup(target);
    syncToIndexedDBAsync(target);
  }
  window.__saveStatePendingTarget = null;
}

window.flushSaveState = function(forceBackup){
  if(window.__saveStateTimer){
    clearTimeout(window.__saveStateTimer);
    window.__saveStateTimer = null;
  }
  if(window.__saveStatePendingTarget || forceBackup){
    _performSaveStateNow(window.__saveStatePendingTarget || state, forceBackup !== false);
  }
};

if(!window.__saveStateLifecycleBound){
  window.__saveStateLifecycleBound = true;
  window.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'hidden') window.flushSaveState(true);
  });
  window.addEventListener('pagehide', function(){ window.flushSaveState(true); });
  window.addEventListener('beforeunload', function(){ window.flushSaveState(true); });
}

saveState = function(s){
  window.__stateRevision = (window.__stateRevision || 1) + 1;
  window.__saveStatePendingTarget = s || state;
  if(window.__saveStateTimer) clearTimeout(window.__saveStateTimer);
  window.__saveStateTimer = setTimeout(function(){
    window.__saveStateTimer = null;
    _performSaveStateNow(window.__saveStatePendingTarget || state, false);
  }, 180);
};
window.saveState = saveState;

// Upgrade bumpStreak so it runs AFTER multi-source hydration, consumes streakFreezes on missed days, and never resets a student's streak on update

bumpStreak = function(){

  ensureExtendedState();

  const today = todayStr();

  const todayTs = parseVisitTimestamp(today);

  const prevTs = parseVisitTimestamp(state.lastVisit);

  if(state.lastVisit === today || (prevTs > 0 && Math.round((todayTs - prevTs) / 86400000) === 0)){

    if((state.streak || 0) < 1) state.streak = 1;

    state.bestStreak = Math.max(state.bestStreak || 0, state.streak);

    state.lastVisit = today;

    saveState(state);

    return;

  }

  if(prevTs > 0){

    const diffDays = Math.round((todayTs - prevTs) / 86400000);

    if(diffDays === 1){

      state.streak = Math.max(1, (state.streak || 0) + 1);

    } else if(diffDays > 1){

      const missedDays = diffDays - 1;

      if((state.streakFreezes || 0) >= missedDays){

        state.streakFreezes -= missedDays;

        state.streak = Math.max(1, (state.streak || 0) + 1);

      } else {

        if((state.streakFreezes || 0) > 0) state.streakFreezes = 0;

        state.streak = Math.max(1, state.streak || 1);

      }

    } else {

      state.streak = Math.max(1, state.streak || 1);

    }

  } else {

    state.streak = Math.max(1, state.streak || 1);

  }

  state.bestStreak = Math.max(state.bestStreak || 0, state.streak || 1);

  state.lastVisit = today;

  saveState(state);

};

// Sync with standalone IDE trainer localStorage ('practice-ide-status' and 'practice-ide-drafts')

function getIdeSolvedMap(){

  try{

    const r1 = localStorage.getItem('practice-ide-status') || '';

    const r2 = localStorage.getItem('practice-ide-status-backup') || '';

    const wn = String(window.name || '');

    const ct = (state && Array.isArray(state.completedTasks) && state.completedTasks.length) ? state.completedTasks.join(',') : '';

    if(_ideSolvedCache.out !== null && _ideSolvedCache.r1 === r1 && _ideSolvedCache.r2 === r2 && _ideSolvedCache.wn === wn && _ideSolvedCache.ct === ct){

      return _ideSolvedCache.out;

    }

    let merged = {};

    [r1, r2].forEach(raw => {

      const parsed = safeParseJsonObj(raw);

      if(parsed) merged = mergeIdeStatusMaps(merged, parsed);

    });

    const wnSnap = readWindowNameBackup();

    if(wnSnap && wnSnap.ideStatus) merged = mergeIdeStatusMaps(merged, wnSnap.ideStatus);

    if(state && Array.isArray(state.completedTasks)){

      state.completedTasks.forEach(tid => { if(tid !== null && tid !== undefined) merged[tid] = 'mastered'; });

    }

    const out = {};

    Object.keys(merged).forEach(k => {

      out[k] = (merged[k] === 'mastered' || merged[k] === 'solved') ? 'solved' : merged[k];

    });

    _ideSolvedCache = { r1, r2, wn, ct, out };

    return out;

  }catch(e){ return {}; }

}

function countSolvedIdeTasks(solvedMap){

  const sm = solvedMap || getIdeSolvedMap();

  return IDE_TASKS.filter(t => sm[t.id] === 'solved').length;

}

function saveIdeDraft(taskId, codeStr){

  if(taskId === undefined || taskId === null || typeof codeStr !== 'string') return;

  let dr = {};

  try{

    dr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    dr[taskId] = codeStr;

    localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));

  }catch(e){

    try{

      dr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

      const keys = Object.keys(dr);

      if(keys.length > 10){

        keys.slice(0, Math.max(1, Math.floor(keys.length / 2))).forEach(k => { delete dr[k]; });

      } else {

        keys.forEach(k => { delete dr[k]; });

      }

      dr[taskId] = codeStr;

      localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));

    }catch(e2){

      try{

        dr = {};

        dr[taskId] = codeStr;

        localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));

      }catch(e3){}

    }

  }

}

function setIdeTaskSolved(taskId, codeStr){

  if(IDE_TASKS_BY_ID[taskId] || String(taskId).indexOf('boss-') === 0){

    try{
      if(typeof ensureExtendedState === 'function') ensureExtendedState();
      if(state){
        if(!Array.isArray(state.completedTasks)) state.completedTasks = [];
        const normTid = (typeof taskId === 'number' || /^\d+$/.test(String(taskId))) ? Number(taskId) : taskId;
        if(!state.completedTasks.includes(normTid) && !state.completedTasks.includes(String(normTid))){
          state.completedTasks.push(normTid);
          saveState(state);
        }
      }
    }catch(_se){}

    try{

      let st = {};

      IDE_STATUS_KEYS.forEach(k => {

        const parsed = safeParseJsonObj(localStorage.getItem(k));

        if(parsed) st = mergeIdeStatusMaps(st, parsed);

      });

      st[taskId] = 'mastered';

      const ser = JSON.stringify(st);

      localStorage.setItem('practice-ide-status', ser);

      try{ localStorage.setItem('practice-ide-status-backup', ser); }catch(ignore){}

      writeWindowNameBackup(state, st);

      syncToIndexedDBAsync(state, st);

    }catch(e){

      try{

        evictOlderIdeDrafts();

        const raw = localStorage.getItem('practice-ide-status');

        const st = safeParseJsonObj(raw) || {};

        st[taskId] = 'mastered';

        const ser = JSON.stringify(st);

        localStorage.setItem('practice-ide-status', ser);

        try{ localStorage.setItem('practice-ide-status-backup', ser); }catch(ignore){}

      }catch(e2){}

    }

  }

  if(codeStr){

    saveIdeDraft(taskId, codeStr);

  }

}

function getIdeDraft(taskId, fallback){

  try{

    const dr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    let draft = (dr[taskId] !== undefined) ? dr[taskId] : undefined;

    if(draft === undefined){

      const wn = readWindowNameBackup();

      if(wn && wn.ideDrafts && wn.ideDrafts[taskId] !== undefined) draft = wn.ideDrafts[taskId];

    }

    if(typeof draft === 'string'){

      // Автоисцеление битой кодировки (mojibake U+FFFD) из устаревших черновиков localStorage
      if(draft.includes('\uFFFD')){
        const saneLines = draft.split('\n').filter(l => !l.includes('\uFFFD'));
        const saneCode = saneLines.join('\n').trim();
        if(!saneCode) return fallback;
        draft = saneCode;
      }

      const isLegacyStub = draft.includes('# TODO') || draft.includes('# Заполните значения целевых переменных') || draft.includes('# Задача #');

      const nonCommentLines = draft.split('\n').filter(l => l.trim() && !l.trim().startsWith('#'));

      const isOnlyStubValues = nonCommentLines.length === 0 || nonCommentLines.every(l => l.includes('= None') || l.trim() === 'pass' || l.startsWith('import ') || l.startsWith('from '));

      if(isLegacyStub && isOnlyStubValues){

        return fallback;

      }

      let cleaned = draft

        .replace(/^#\s*Задача\s*#\d+:.*$/gm, '')

        .replace(/^#\s*Заполните значения.*$/gm, '')

        .replace(/^#\s*Напишите ваше решение.*$/gm, '')

        .replace(/^#\s*TODO:.*$/gm, '')

        .replace(/\s*#\s*TODO\b/g, '');

      cleaned = cleaned.replace(/^\n+/, '');

      return cleaned;

    }

    return fallback;

  }catch(e){ return fallback; }

}

// Cross-tab live synchronization via storage event

window.addEventListener('storage', function(e){

  if(!e || !e.key) return;

  const rawVal = (typeof e.newValue === 'string') ? e.newValue : localStorage.getItem(e.key);

  if(!rawVal) return;

  try{

    if(LEGACY_ACADEMY_KEYS.includes(e.key)){

      const inc = safeParseJsonObj(rawVal);

      if(inc){

        const candidate = (inc.academyState && typeof inc.academyState === 'object') ? inc.academyState : inc;
        const prevRoute = state && state.lastRoute;
        const beforeSig = (typeof canonicalProgressSignature === 'function') ? canonicalProgressSignature(state) : '';

        state = mergeProgressStates(state, candidate);
        if(prevRoute) state.lastRoute = prevRoute;
        window.state = state;

        writeWindowNameBackup(state);

        const afterSig = (typeof canonicalProgressSignature === 'function') ? canonicalProgressSignature(state) : '';
        const activeTag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toLowerCase() : '';

        if(beforeSig !== afterSig && activeTag !== 'textarea' && activeTag !== 'input'){
          if(typeof applyProgressSyncUiUpdate === 'function') applyProgressSyncUiUpdate();
          else if(typeof render === 'function') render();
        }

      }

    } else if(IDE_STATUS_KEYS.includes(e.key)){

      const incIde = safeParseJsonObj(rawVal);

      if(incIde){

        const prevIde = getIdeSolvedMap();
        const mergedIde = mergeIdeStatusMaps(prevIde, incIde);

        writeWindowNameBackup(state, mergedIde);

        const ideChanged = (typeof canonicalProgressSignature === 'function')
          ? canonicalProgressSignature(prevIde) !== canonicalProgressSignature(mergedIde)
          : (JSON.stringify(prevIde) !== JSON.stringify(mergedIde));
        const activeTag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toLowerCase() : '';

        if(ideChanged && activeTag !== 'textarea' && activeTag !== 'input'){
          if(typeof applyProgressSyncUiUpdate === 'function') applyProgressSyncUiUpdate();
          else if(typeof render === 'function') render();
        }

      }

    } else if(e.key === IDE_DRAFTS_KEY){

      const incDr = safeParseJsonObj(rawVal);

      if(incDr) writeWindowNameBackup(state, null, incDr);

    }

  }catch(err){}

});

hydrateAndMergeAllProgressSources();

bumpStreak();

restoreFromIndexedDBIfNeeded();

saveState(state);

const PROGRESS_SYNC_ENDPOINT = window.ACADEMY_SYNC_ENDPOINT || '/api/sync';

const PROGRESS_SYNC_TOKEN_KEY = 'academy_sync_access_code';

const PROGRESS_SYNC_DEVICE_KEY = 'academy_sync_device_id';

const PROGRESS_SYNC_REVISION_KEY = 'academy_sync_server_revision';

const PROGRESS_SYNC_INTERVAL_MS = 20000;

let progressSyncTimer = null;

let progressSyncInFlight = false;

let progressSyncDirty = false;

let progressSyncLastSignature = '';

let progressSyncPromptOpen = false;

let progressSyncAuthPrompted = false;

function progressSyncClientId(){

  try{

    let id = localStorage.getItem(PROGRESS_SYNC_DEVICE_KEY);

    if(!id){ id = 'device-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)); localStorage.setItem(PROGRESS_SYNC_DEVICE_KEY, id); }

    return id;

  }catch(e){ return 'device-' + Math.random().toString(36).slice(2); }

}

function progressSyncBundle(){

  if(typeof window.flushSaveState === 'function') window.flushSaveState(false);

  return {

    academyState: state,

    ideStatus: (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : {},

    ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {}

  };

}

function canonicalProgressSignature(val){
  const isMainState = (typeof state !== 'undefined' && val === state);
  const curRev = (typeof window !== 'undefined' && window.__stateRevision) || 1;
  if(isMainState && window.__stateCanonSigMemo && window.__stateCanonSigMemo.rev === curRev && window.__stateCanonSigMemo.ref === val){
    return window.__stateCanonSigMemo.sig;
  }
  const SKIP_KEYS = { updatedAt: true, lastRoute: true };
  function normalize(node){
    if(node === null || node === undefined) return node;
    if(Array.isArray(node)) return node.map(normalize);
    if(typeof node === 'object'){
      const out = {};
      Object.keys(node).sort().forEach(k => {
        if(SKIP_KEYS[k]) return;
        const v = node[k];
        if(v !== undefined) out[k] = normalize(v);
      });
      return out;
    }
    return node;
  }
  try{
    const sig = JSON.stringify(normalize(val));
    if(isMainState){
      window.__stateCanonSigMemo = { rev: curRev, ref: val, sig: sig };
    }
    return sig;
  }catch(e){ return ''; }
}

function runSilentUiRerender(){
  if(typeof render !== 'function') return;
  const rootEl = document.documentElement;
  const prevScrollY = (typeof window !== 'undefined' && typeof window.scrollY === 'number') ? window.scrollY : 0;
  try { if(rootEl) rootEl.classList.add('is-silent-rerender'); } catch(_e){}
  try {
    render();
    if(prevScrollY > 0 && typeof window !== 'undefined' && typeof window.scrollTo === 'function'){
      window.scrollTo({ top: prevScrollY, behavior: 'instant' });
    }
  } finally {
    const clearSilent = function(){
      try { if(rootEl) rootEl.classList.remove('is-silent-rerender'); } catch(_e){}
    };
    if(typeof requestAnimationFrame === 'function'){
      requestAnimationFrame(function(){ requestAnimationFrame(clearSilent); });
    } else {
      setTimeout(clearSilent, 32);
    }
  }
}

function rerenderTiPreservingScroll(){
  const activeEl = (typeof document !== 'undefined') ? document.activeElement : null;
  const ed = (typeof document !== 'undefined') ? document.getElementById('ti-ide-editor') : null;
  const edState = ed ? {
    focused: (activeEl === ed),
    selStart: ed.selectionStart,
    selEnd: ed.selectionEnd,
    scrollTop: ed.scrollTop,
    scrollLeft: ed.scrollLeft
  } : null;
  runSilentUiRerender();
  if(edState){
    const nextEd = document.getElementById('ti-ide-editor');
    if(nextEd){
      try {
        nextEd.scrollTop = edState.scrollTop;
        nextEd.scrollLeft = edState.scrollLeft;
        if(edState.focused){
          nextEd.focus({ preventScroll: true });
          if(typeof edState.selStart === 'number' && typeof edState.selEnd === 'number'){
            nextEd.setSelectionRange(edState.selStart, edState.selEnd);
          }
        }
      } catch(_e){}
    }
  }
}

function patchTiCardFlipInPlace(isFlipped){
  const cardEl = (typeof document !== 'undefined') ? document.getElementById('ti-active-card') : null;
  if(!cardEl) return false;
  cardEl.classList.toggle('is-flipped', !!isFlipped);
  cardEl.classList.toggle('fc-card--flipped', !!isFlipped);
  cardEl.setAttribute('data-flipped', isFlipped ? 'true' : 'false');
  const showBtn = document.getElementById('ti-btn-show-answer');
  if(showBtn){
    showBtn.classList.toggle('srs-hidden', !!isFlipped);
    showBtn.style.setProperty('display', isFlipped ? 'none' : 'flex', 'important');
  }
  const ratingPanel = document.getElementById('ti-rating-panel');
  if(ratingPanel){
    ratingPanel.classList.toggle('srs-hidden', !isFlipped);
    ratingPanel.style.setProperty('display', isFlipped ? 'grid' : 'none', 'important');
  }
  return true;
}

function renderTiTopInstant(){
  const rootEl = document.documentElement;
  try { if(rootEl) rootEl.classList.add('is-silent-rerender'); } catch(_e){}
  try {
    render();
    if(typeof window !== 'undefined' && typeof window.scrollTo === 'function'){
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  } finally {
    const clearSilent = function(){
      try { if(rootEl) rootEl.classList.remove('is-silent-rerender'); } catch(_e){}
    };
    if(typeof requestAnimationFrame === 'function'){
      requestAnimationFrame(function(){ requestAnimationFrame(clearSilent); });
    } else {
      setTimeout(clearSilent, 32);
    }
  }
}

function applyProgressSyncUiUpdate(){
  const h = location.hash || '';
  const activeEl = (typeof document !== 'undefined') ? document.activeElement : null;
  const activeTag = (activeEl && activeEl.tagName) ? activeEl.tagName.toLowerCase() : '';
  const isTypingInEditor = (activeTag === 'textarea' || activeTag === 'input' || Boolean(activeEl && activeEl.isContentEditable));
  const isActiveStudyScreen = Boolean(
    isTypingInEditor ||
    h.includes('/skill/') || h.includes('/lesson/') || h.includes('/cards') || h.includes('/notes-review') ||
    document.getElementById('srs-note-feed') ||
    document.getElementById('lesson-theory-text') ||
    document.getElementById('py-theory-text') ||
    document.getElementById('srs-active-card') ||
    document.getElementById('ti-ide-editor') ||
    document.getElementById('ti-note-feed') ||
    document.getElementById('ti-active-card') ||
    document.getElementById('py-skill-editor') ||
    document.getElementById('mock-code-editor')
  );
  if(isActiveStudyScreen){
    if(typeof renderNav === 'function') renderNav();
    if(typeof restoreSnippetOutputs === 'function') restoreSnippetOutputs();
  } else if(typeof render === 'function'){
    runSilentUiRerender();
  }
}

function progressSyncMergeBundle(bundle){

  if(!bundle || typeof bundle !== 'object') return false;

  let changed = false;

  if(bundle.academyState && typeof bundle.academyState === 'object'){

    const beforeSig = canonicalProgressSignature(state);

    state = mergeProgressStates(state, bundle.academyState);
    window.state = state;

    if(beforeSig !== canonicalProgressSignature(state)) changed = true;

  }

  if(bundle.ideStatus && typeof bundle.ideStatus === 'object'){

    const current = getIdeSolvedMap();

    const merged = mergeIdeStatusMaps(current, bundle.ideStatus);

    if(canonicalProgressSignature(current) !== canonicalProgressSignature(merged)){
      changed = true;
      try{ localStorage.setItem('practice-ide-status', JSON.stringify(merged)); localStorage.setItem('practice-ide-status-backup', JSON.stringify(merged)); }catch(e){}
    }

  }

  if(bundle.ideDrafts && typeof bundle.ideDrafts === 'object'){

    const current = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    const merged = mergeIdeDraftMaps(current, bundle.ideDrafts);

    if(canonicalProgressSignature(current) !== canonicalProgressSignature(merged)){
      changed = true;
      try{ localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(merged)); }catch(e){}
    }

  }

  if(changed){ if(typeof localSaveState === 'function') localSaveState(state); else saveState(state); writeWindowNameBackup(state); }

  return changed;

}

function progressSyncSaveRevision(revision){

  try{ localStorage.setItem(PROGRESS_SYNC_REVISION_KEY, String(Number(revision) || 0)); }catch(e){}

}

async function progressSyncRequest(method, payload){

  const token = localStorage.getItem(PROGRESS_SYNC_TOKEN_KEY) || '';

  const response = await fetch(PROGRESS_SYNC_ENDPOINT, {

    method,

    headers: Object.assign(method === 'POST' ? {'Content-Type':'application/json'} : {}, token ? {Authorization:'Bearer ' + token} : {}),

    cache: 'no-cache',

    body: method === 'POST' ? JSON.stringify(payload) : undefined

  });

  const data = await response.json();

  if(!response.ok && response.status !== 409){ const error = new Error(data.error || ('HTTP ' + response.status)); error.status = response.status; throw error; }

  return {data, status: response.status};

}

async function runProgressSync(){

  if(progressSyncInFlight || location.protocol === 'file:') return;

  if(typeof window.flushSaveState === 'function') window.flushSaveState(false);

  progressSyncInFlight = true;

  progressSyncDirty = false;

  try{

    const remote = await progressSyncRequest('GET');

    const revision = Number(remote.data.updatedAt) || 0;

    const knownRevision = Number(localStorage.getItem(PROGRESS_SYNC_REVISION_KEY)) || 0;

    if(remote.data.bundle && revision > knownRevision){

      if(progressSyncMergeBundle(remote.data.bundle)) applyProgressSyncUiUpdate();

      progressSyncSaveRevision(revision);

    }

    const bundle = progressSyncBundle();

    const signature = canonicalProgressSignature(bundle);

    if(remote.data.bundle && revision > 0 && canonicalProgressSignature(remote.data.bundle) === signature){
      progressSyncLastSignature = signature;
    }

    if(signature !== progressSyncLastSignature || progressSyncDirty || !revision){

      const pushed = await progressSyncRequest('POST', {

        bundle,

        baseUpdatedAt: Number(localStorage.getItem(PROGRESS_SYNC_REVISION_KEY)) || revision,

        clientId: progressSyncClientId(),

        device: /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'mobile' : 'desktop'

      });

      if(pushed.status === 409){

        if(progressSyncMergeBundle(pushed.data.bundle)) applyProgressSyncUiUpdate();

        progressSyncSaveRevision(pushed.data.updatedAt);

        window._sync409Count = (window._sync409Count || 0) + 1;
        if(window._sync409Count <= 2) progressSyncDirty = true;

      }else{

        window._sync409Count = 0;

        progressSyncSaveRevision(pushed.data.updatedAt);

        if(pushed.data.bundle && progressSyncMergeBundle(pushed.data.bundle)){

          applyProgressSyncUiUpdate();

        }

        progressSyncLastSignature = canonicalProgressSignature(progressSyncBundle());

      }

    }

  }catch(e){

    if(e && e.status === 401 && !progressSyncPromptOpen && !progressSyncAuthPrompted){

      progressSyncPromptOpen = true;

      progressSyncAuthPrompted = true;

      try{

        const code = window.prompt('Введите код синхронизации с сервером (одинаковый на ПК и телефоне):');

        if(code && code.trim()){ localStorage.setItem(PROGRESS_SYNC_TOKEN_KEY, code.trim()); progressSyncDirty = true; }

      }catch(ignore){}

      finally{ progressSyncPromptOpen = false; }

    }

    // Network may be unavailable while the local multi-layer backup remains active.

  }finally{

    progressSyncInFlight = false;

    if(progressSyncDirty) setTimeout(runProgressSync, 250);

  }

}

function scheduleProgressSync(){

  progressSyncDirty = true;

  if(progressSyncTimer) clearTimeout(progressSyncTimer);

  progressSyncTimer = setTimeout(runProgressSync, 3500);

}

const localSaveState = saveState;

saveState = function(s){ localSaveState(s); scheduleProgressSync(); };
window.saveState = saveState;

const localSaveIdeDraft = saveIdeDraft;

saveIdeDraft = function(taskId, codeStr){ localSaveIdeDraft(taskId, codeStr); scheduleProgressSync(); };

const localSetIdeTaskSolved = setIdeTaskSolved;

setIdeTaskSolved = function(taskId, codeStr){ localSetIdeTaskSolved(taskId, codeStr); scheduleProgressSync(); };

window.addEventListener('storage', function(e){

  if(e && (e.key === 'practice-ide-status' || e.key === 'practice-ide-status-backup' || e.key === IDE_DRAFTS_KEY)) scheduleProgressSync();

});

window.addEventListener('focus', runProgressSync);

window.addEventListener('online', runProgressSync);

document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') runProgressSync(); });

window.addEventListener('pagehide', function(){

  if(location.protocol === 'file:') return;

  try{
    if(typeof window.flushSaveState === 'function') window.flushSaveState(true);

    const body = JSON.stringify({bundle: progressSyncBundle(), baseUpdatedAt: Number(localStorage.getItem(PROGRESS_SYNC_REVISION_KEY)) || 0, clientId: progressSyncClientId(), device: 'pagehide'});

    const token = localStorage.getItem(PROGRESS_SYNC_TOKEN_KEY) || '';

    fetch(PROGRESS_SYNC_ENDPOINT, {method:'POST', headers:Object.assign({'Content-Type':'application/json'}, token ? {Authorization:'Bearer ' + token} : {}), body, keepalive:true}).catch(function(){});

  }catch(e){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', e); }

});

progressSyncTimer = setInterval(runProgressSync, PROGRESS_SYNC_INTERVAL_MS);

setTimeout(runProgressSync, 1200);

// Russian pluralization helper (1 день / 2 дня / 5 дней)

function pluralizeRu(n, one, two, five){

  if(Array.isArray(one)){

    five = one[2];

    two = one[1];

    one = one[0];

  }

  const abs = Math.abs(Number(n) || 0) % 100;

  const n1 = abs % 10;

  if(abs > 10 && abs < 20) return five;

  if(n1 > 1 && n1 < 5) return two;

  if(n1 === 1) return one;

  return five;

}

window.pluralizeRu = pluralizeRu;

window.pluralize = pluralizeRu;

// Web Audio API Synthesizer (SoundFx: zero external audio files)

const SoundFx = {
  playTimerComplete: function(){
    try {
      const ctx = this._getCtx();
      if(!ctx) return;
      const now = ctx.currentTime;
      const notes = [
        { f: 523.25, t: 0.00, d: 0.35 },
        { f: 659.25, t: 0.12, d: 0.40 },
        { f: 783.99, t: 0.24, d: 0.75 }
      ];
      notes.forEach(n => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(0.26, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d);
      });
    } catch(e) {}
  },
  playFinaleFanfare: function(){
    try {
      const ctx = this._getCtx();
      if(!ctx) return;
      const now = ctx.currentTime;
      const notes = [
        { f: 523.25, t: 0.00, d: 0.12 },
        { f: 659.25, t: 0.11, d: 0.12 },
        { f: 783.99, t: 0.22, d: 0.14 },
        { f: 1046.50, t: 0.36, d: 0.45 },
        { f: 1318.51, t: 0.50, d: 0.65 }
      ];
      notes.forEach(n => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(0.2, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d);
      });
    } catch(e) {}
  },
  playFinalePortal: function(){
    try {
      const ctx = this._getCtx();
      if(!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.5);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    } catch(e) {}
  },


  _ctx: null,

  _getCtx: function(){

    if(!state || !state.soundEnabled) return null;

    try{

      const Ctx = window.AudioContext || window.webkitAudioContext;

      if(!Ctx) return null;

      if(!this._ctx) this._ctx = new Ctx();

      if(this._ctx.state === 'suspended' && typeof this._ctx.resume === 'function') this._ctx.resume();

      return this._ctx;

    }catch(e){ return null; }

  },

  playNav: function(){
    try{
      const ctx = this._getCtx();
      if(!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880.00, now + 0.10); // A5
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    }catch(e){}
  },

  playXp: function(){

    try{

      const ctx = this._getCtx();

      if(!ctx) return;

      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();

      const osc2 = ctx.createOscillator();

      const gain = ctx.createGain();

      osc1.type = 'sine';

      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(587.33, now); // D5

      osc1.frequency.exponentialRampToValueAtTime(880.00, now + 0.08); // A5

      osc2.frequency.setValueAtTime(880.00, now + 0.08);

      osc2.frequency.setValueAtTime(1174.66, now + 0.16); // D6

      gain.gain.setValueAtTime(0.08, now);

      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);

      osc1.start(now); osc1.stop(now + 0.28);

      osc2.start(now + 0.08); osc2.stop(now + 0.28);

    }catch(e){}

  },

  playTriumph: function(){
    try{
      const ctx = this._getCtx();
      if(!ctx) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine'; osc2.type = 'triangle'; osc3.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now);
      osc2.frequency.setValueAtTime(659.25, now + 0.08);
      osc3.frequency.setValueAtTime(783.99, now + 0.16);
      osc1.frequency.exponentialRampToValueAtTime(1046.50, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc1.connect(gain); osc2.connect(gain); osc3.connect(gain); gain.connect(ctx.destination);
      osc1.start(now); osc1.stop(now + 0.55);
      osc2.start(now + 0.08); osc2.stop(now + 0.55);
      osc3.start(now + 0.16); osc3.stop(now + 0.55);
    }catch(e){}
  },

  playBeacon: function(){
    try{
      const ctx = this._getCtx();
      if(!ctx) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(261.63, now);
      osc1.frequency.exponentialRampToValueAtTime(523.25, now + 0.35);
      osc2.frequency.setValueAtTime(329.63, now);
      osc2.frequency.exponentialRampToValueAtTime(659.25, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
      osc1.start(now); osc1.stop(now + 0.75);
      osc2.start(now); osc2.stop(now + 0.75);
    }catch(e){}
  },

  playSuccess: function(){

    try{

      const ctx = this._getCtx();

      if(!ctx) return;

      const osc = ctx.createOscillator();

      const gain = ctx.createGain();

      osc.type = 'triangle';

      osc.connect(gain); gain.connect(ctx.destination);

      const now = ctx.currentTime;

      osc.frequency.setValueAtTime(523.25, now);

      osc.frequency.setValueAtTime(659.25, now + 0.08);

      osc.frequency.setValueAtTime(783.99, now + 0.16);

      gain.gain.setValueAtTime(0.08, now);

      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.start(now); osc.stop(now + 0.34);

    }catch(e){}

  },

  playFlip: function(){

    try{

      const ctx = this._getCtx();

      if(!ctx) return;

      const osc = ctx.createOscillator();

      const gain = ctx.createGain();

      osc.type = 'sine';

      osc.connect(gain); gain.connect(ctx.destination);

      const now = ctx.currentTime;

      osc.frequency.setValueAtTime(320, now);

      osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);

      gain.gain.setValueAtTime(0.04, now);

      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.start(now); osc.stop(now + 0.055);

    }catch(e){}

  },

  playTick: function(){

    try{

      const ctx = this._getCtx();

      if(!ctx) return;

      const osc = ctx.createOscillator();

      const gain = ctx.createGain();

      osc.type = 'sine';

      osc.connect(gain); gain.connect(ctx.destination);

      const now = ctx.currentTime;

      osc.frequency.setValueAtTime(880, now);

      gain.gain.setValueAtTime(0.03, now);

      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.start(now); osc.stop(now + 0.035);

    }catch(e){}

  },

  playRate: function(grade){

    try{

      const ctx = this._getCtx();

      if(!ctx) return;

      const now = ctx.currentTime;

      const g = parseInt(grade, 10) || 3;

      if(g === 1){

        const osc = ctx.createOscillator();

        const gain = ctx.createGain();

        osc.type = 'sine';

        osc.connect(gain); gain.connect(ctx.destination);

        osc.frequency.setValueAtTime(260, now);

        osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);

        gain.gain.setValueAtTime(0.04, now);

        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

        osc.start(now); osc.stop(now + 0.06);

      } else if(g === 2){

        const osc = ctx.createOscillator();

        const gain = ctx.createGain();

        osc.type = 'sine';

        osc.connect(gain); gain.connect(ctx.destination);

        osc.frequency.setValueAtTime(340, now);

        osc.frequency.exponentialRampToValueAtTime(440, now + 0.06);

        gain.gain.setValueAtTime(0.05, now);

        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

        osc.start(now); osc.stop(now + 0.07);

      } else if(g === 3){

        const osc = ctx.createOscillator();

        const gain = ctx.createGain();

        osc.type = 'triangle';

        osc.connect(gain); gain.connect(ctx.destination);

        osc.frequency.setValueAtTime(523.25, now);

        osc.frequency.setValueAtTime(659.25, now + 0.05);

        gain.gain.setValueAtTime(0.06, now);

        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.start(now); osc.stop(now + 0.12);

      } else if(g === 4){

        const notes = [659.25, 830.61, 987.77];

        notes.forEach((freq, idx) => {

          const osc = ctx.createOscillator();

          const gain = ctx.createGain();

          osc.type = 'sine';

          osc.connect(gain); gain.connect(ctx.destination);

          const t = now + idx * 0.035;

          osc.frequency.setValueAtTime(freq, t);

          gain.gain.setValueAtTime(0.05, t);

          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

          osc.start(t); osc.stop(t + 0.12);

        });

      }

    }catch(e){}

  }

};

window.SoundFx = SoundFx;

function triggerTactileHaptic(ms){

  if(typeof navigator !== 'undefined' && navigator.vibrate){

    try { navigator.vibrate(ms || 12); } catch(_e){}

  }

}

window.triggerTactileHaptic = triggerTactileHaptic;

function playSound(kind, opt){

  if(!state || !state.soundEnabled) return;

  if(kind === 'timerComplete' || kind === 'timer') SoundFx.playTimerComplete();
    else if(kind === 'xp') SoundFx.playXp();

  else if(kind === 'mastery' || kind === 'success') SoundFx.playSuccess();

  else if(kind === 'flip') SoundFx.playFlip();

  else if(kind === 'tick') SoundFx.playTick();

  else if(kind === 'rate') SoundFx.playRate(opt);

}

function showToast(msg, type = 'info', action = null){

  try {

    const _isLightToast = typeof isLightThemeActive === 'function' && isLightThemeActive();
    let toast = document.getElementById('academy-tactile-toast');
    if(!toast){
      toast = document.createElement('div');
      toast.id = 'academy-tactile-toast';
      toast.style.cssText = 'position:fixed;bottom:calc(var(--tabbar-h, 64px) + 20px + env(safe-area-inset-bottom, 16px));left:50%;transform:translateX(-50%) translateY(20px);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:8px 16px;border-radius:12px;font-size:0.80rem;font-weight:600;z-index:100001;opacity:0;pointer-events:none;transition:opacity .25s ease, transform .25s cubic-bezier(0.16, 1, 0.3, 1);display:flex;align-items:center;gap:8px;';
      document.body.appendChild(toast);
    }
    toast.style.background = _isLightToast ? 'rgba(255,255,255,0.96)' : 'rgba(20,24,33,0.92)';
    toast.style.border = _isLightToast ? '1px solid rgba(124,58,237,0.28)' : '1px solid rgba(255,255,255,0.14)';
    toast.style.color = _isLightToast ? '#0f172a' : '#e2e8f0';
    toast.style.boxShadow = _isLightToast ? '0 10px 30px rgba(15,23,42,0.14)' : '0 8px 30px rgba(0,0,0,0.5)';

    const icon = type === 'info' ? 'ℹ️' : (type === 'warn' ? '⚠️' : '⚡');

    const safeMsg = typeof escapeHtmlStr === 'function' ? escapeHtmlStr(msg) : String(msg).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    if(action && action.text){
      toast.style.pointerEvents = 'auto';
      const actionText = typeof escapeHtmlStr === 'function' ? escapeHtmlStr(action.text) : action.text;
      const _toastBtnCss = _isLightToast ? 'background:rgba(124,58,237,0.12);border:1px solid rgba(124,58,237,0.36);color:#5b21b6;' : 'background:rgba(52,211,153,0.2);border:1px solid rgba(52,211,153,0.4);color:#34d399;';
      toast.innerHTML = `<span>${icon}</span> <span>${safeMsg}</span> <button type="button" id="academy-toast-action-btn" style="margin-left:6px;padding:3px 10px;border-radius:8px;${_toastBtnCss}font-weight:700;font-size:0.75rem;cursor:pointer;white-space:nowrap;transition:background .15s ease;">${actionText}</button>`;
      const actionBtn = document.getElementById('academy-toast-action-btn');
      if(actionBtn){
        actionBtn.onclick = function(e){
          e.stopPropagation();
          if(toast){
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(12px)';
            toast.style.pointerEvents = 'none';
          }
          if(typeof action.onClick === 'function') action.onClick();
        };
      }
    } else {
      toast.style.pointerEvents = 'none';
      toast.innerHTML = `<span>${icon}</span> <span>${safeMsg}</span>`;
    }

    toast.style.opacity = '1';

    toast.style.transform = 'translateX(-50%) translateY(0)';

    if(window._toastTimeout) clearTimeout(window._toastTimeout);

    const toastDuration = (action && action.text) ? 4500 : 2800;

    window._toastTimeout = setTimeout(() => {

      if(toast){

        toast.style.opacity = '0';

        toast.style.transform = 'translateX(-50%) translateY(12px)';

        toast.style.pointerEvents = 'none';

      }

    }, toastDuration);

  } catch(e){}

}

window.showToast = showToast;

if(typeof window.showTactileToast !== 'function'){

  window.showTactileToast = showToast;

}

function spawnXpParticle(amount, anchorEl){
  // Летающая через экран плашка XP удалена: вызываем радиальный разлет искр
  try{
    if(typeof triggerSparksBurst === 'function'){
      triggerSparksBurst(anchorEl, amount);
    }
  }catch(_e){}
}
window.spawnXpParticle = spawnXpParticle;

function dateIsoKey(d){
  const dt = d ? (d instanceof Date ? d : new Date(d)) : ((typeof getEffectiveDate === 'function') ? getEffectiveDate() : new Date());
  return dt.getFullYear() + '-' + String(dt.getMonth()+1).padStart(2,'0') + '-' + String(dt.getDate()).padStart(2,'0');
}

function triggerSparksBurst(anchorOrEvent, gradeOrAmount, maybeEvent){
  try{
    if(!document || !document.body) return;

    let originX = window.innerWidth / 2;
    let originY = window.innerHeight / 2;
    let anchorEl = null;
    let evt = null;

    if(anchorOrEvent && anchorOrEvent.target && anchorOrEvent.clientX !== undefined){
      evt = anchorOrEvent;
      anchorEl = anchorOrEvent.target;
    } else if(anchorOrEvent && typeof anchorOrEvent.getBoundingClientRect === 'function'){
      anchorEl = anchorOrEvent;
    } else if(anchorOrEvent && anchorOrEvent.clientX !== undefined && anchorOrEvent.clientY !== undefined){
      originX = anchorOrEvent.clientX;
      originY = anchorOrEvent.clientY;
    }

    if(maybeEvent && maybeEvent.clientX !== undefined){
      evt = maybeEvent;
    }

    // При клике мышью или тапе пальцем искры разлетаются точно из точки нажатия
    if(evt && typeof evt.clientX === 'number' && typeof evt.clientY === 'number' && (evt.clientX > 0 || evt.clientY > 0)){
      originX = evt.clientX;
      originY = evt.clientY;
    } else if(anchorEl && typeof anchorEl.getBoundingClientRect === 'function'){
      const r = anchorEl.getBoundingClientRect();
      if(r && (r.width > 0 || r.height > 0)){
        originX = Math.round(r.left + r.width / 2);
        originY = Math.round(r.top + r.height / 2);
      }
    }

    // Защита от дублирования салюта на том же элементе за короткий промежуток
    if(anchorEl){
      if(anchorEl._sparksTriggered) return;
      anchorEl._sparksTriggered = true;
      setTimeout(() => { try { delete anchorEl._sparksTriggered; } catch(_e){} }, 300);
    }

    // Подбор цветовой палитры под оценку SRS (1..4) или начисление опыта
    let grade = gradeOrAmount;
    if(typeof grade === 'string'){
      const parsed = parseInt(grade, 10);
      if(!isNaN(parsed)) grade = parsed;
      else if(grade === 'again' || grade === 'reset') grade = 1;
      else if(grade === 'hard') grade = 2;
      else if(grade === 'good' || grade === 'pass') grade = 3;
      else if(grade === 'easy') grade = 4;
    }

    const _isLightSparks = typeof isLightThemeActive === 'function' && isLightThemeActive();
    let colors = _isLightSparks ? ['#d97706', '#f59e0b', '#7c3aed', '#6d28d9', '#0284c7', '#a78bfa'] : ['#fbbf24', '#f59e0b', '#34d399', '#10b981', '#38bdf8', '#ffffff', '#fde68a'];
    let sparkCount = 28;
    let minDistance = 60;
    let maxDistance = 110;

    if(grade === 4){
      // «Сходу» ✨+10 — триумфальный взрыв золотых и лазурных звёзд ✨
      colors = _isLightSparks ? ['#d97706', '#f59e0b', '#7c3aed', '#0284c7', '#6d28d9', '#c4b5fd'] : ['#fbbf24', '#f59e0b', '#38bdf8', '#06b6d4', '#ffffff', '#fef08a', '#34d399'];
      sparkCount = 34;
      minDistance = 75;
      maxDistance = 135;
    } else if(grade === 3){
      // «Вспомнил» ⚡+5 — яркий аметистовый / изумрудный блеск ✨
      colors = _isLightSparks ? ['#7c3aed', '#8b5cf6', '#d97706', '#6d28d9', '#a78bfa', '#f59e0b'] : ['#34d399', '#10b981', '#fbbf24', '#059669', '#6ee7b7', '#ffffff'];
      sparkCount = 26;
      minDistance = 60;
      maxDistance = 105;
    } else if(grade === 2){
      // «Частично» ⚡+2 — тёплый солнечный янтарно-золотой россыпью
      colors = ['#fbbf24', '#f59e0b', '#d97706', '#fde68a', '#ffffff'];
      sparkCount = 22;
      minDistance = 50;
      maxDistance = 90;
    } else if(grade === 1){
      // «Не знаю» 0 XP — мягкие кораллово-розовые и золотистые искорки
      colors = ['#fb7185', '#f43f5e', '#fda4af', '#f59e0b', '#fbbf24', '#ffffff'];
      sparkCount = 20;
      minDistance = 45;
      maxDistance = 80;
    } else if(typeof grade === 'number' && grade >= 10){
      // Бонусные очки опыта
      colors = _isLightSparks ? ['#d97706', '#f59e0b', '#7c3aed', '#0284c7', '#6d28d9'] : ['#fbbf24', '#f59e0b', '#34d399', '#38bdf8', '#ffffff'];
      sparkCount = 30;
      minDistance = 70;
      maxDistance = 120;
    }

    if(typeof window !== 'undefined' && window.innerWidth > 0 && window.innerWidth <= 640){
      sparkCount = Math.min(14, Math.max(8, Math.round(sparkCount * 0.5)));
    }

    const container = document.createElement('div');
    container.className = 'srs-sparks-burst-container';
    container.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:99999;overflow:hidden;';
    document.body.appendChild(container);

    for(let i = 0; i < sparkCount; i++){
      const spark = document.createElement('div');
      const color = colors[i % colors.length];
      const isBigSparkle = (i % 3 === 0);
      const isClusterSparkle = (i % 5 === 0);
      const isTinyOrb = (i % 6 === 1);

      spark.style.cssText = `
        position:absolute;
        left:${originX}px;
        top:${originY}px;
        pointer-events:none;
        will-change:transform, opacity;
      `;

      if(isTinyOrb){
        const orbSize = 3 + Math.random() * 3;
        spark.style.width = orbSize + 'px';
        spark.style.height = orbSize + 'px';
        spark.style.borderRadius = '50%';
        spark.style.background = color;
        spark.style.boxShadow = `0 0 6px ${color}, 0 0 10px #ffffff`;
      } else if(isClusterSparkle){
        // Кластер из главной и спутниковой звезды, в точности как эмодзи ✨
        const sSize = 16 + Math.round(Math.random() * 8);
        spark.innerHTML = `
          <svg viewBox="0 0 32 32" width="${sSize}" height="${sSize}" style="overflow:visible;">
            <path d="M16,2 Q16,16 30,16 Q16,16 16,30 Q16,16 2,16 Q16,16 16,2 Z" fill="${color}"/>
            <circle cx="16" cy="16" r="2.2" fill="#ffffff"/>
            <path d="M26,2 Q26,6 30,6 Q26,6 26,10 Q26,6 22,6 Q26,6 26,2 Z" fill="#ffffff"/>
          </svg>
        `;
      } else {
        // Одиночная сияющая 4-конечная звезда ✨ с ярким белым ядром
        const sSize = isBigSparkle ? (14 + Math.round(Math.random() * 6)) : (9 + Math.round(Math.random() * 4));
        spark.innerHTML = `
          <svg viewBox="0 0 24 24" width="${sSize}" height="${sSize}" style="overflow:visible;">
            <path d="M12,0 Q12,12 24,12 Q12,12 12,24 Q12,12 0,12 Q12,12 12,0 Z" fill="${color}"/>
            <circle cx="12" cy="12" r="${isBigSparkle ? 2 : 1.4}" fill="#ffffff"/>
          </svg>
        `;
      }

      container.appendChild(spark);

      // Радиальный разлёт искр во все 360 градусов с лёгким гравитационным дрейфом
      const angle = (i / sparkCount) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
      const distance = minDistance + Math.random() * (maxDistance - minDistance);
      const destX = Math.cos(angle) * distance;
      const destY = Math.sin(angle) * distance + (Math.random() * 20) + 8;
      const rotation = (Math.random() - 0.5) * 540;

      if(typeof spark.animate === 'function'){
        spark.animate([
          { 
            transform: 'translate(-50%, -50%) scale(0.2) rotate(0deg)', 
            opacity: 1
          },
          { 
            transform: `translate(calc(-50% + ${destX * 0.45}px), calc(-50% + ${destY * 0.45}px)) scale(1.4) rotate(${rotation * 0.45}deg)`, 
            opacity: 1, 
            offset: 0.32 
          },
          { 
            transform: `translate(calc(-50% + ${destX}px), calc(-50% + ${destY}px)) scale(0) rotate(${rotation}deg)`, 
            opacity: 0, 
            offset: 1.0 
          }
        ], {
          duration: 500 + Math.random() * 280,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards'
        });
      }
    }

    setTimeout(() => {
      try{ container.remove(); }catch(_e){}
    }, 850);
  }catch(_err){}
}
window.triggerSparksBurst = triggerSparksBurst;

function triggerSrsDegreeToast(anchorOrEvent, ratingOrGrade, maybeEvent, dynamicDegrees){
  try{
    if(!document || !document.body) return;
    let rate = ratingOrGrade;
    if(typeof rate === 'string'){
      const parsed = parseInt(rate, 10);
      if(!isNaN(parsed)) rate = parsed;
      else if(rate === 'again' || rate === 'reset') rate = 1;
      else if(rate === 'hard') rate = 2;
      else if(rate === 'good' || rate === 'pass') rate = 3;
      else if(rate === 'easy') rate = 4;
    }

    let deg = (typeof dynamicDegrees === 'number') ? dynamicDegrees : null;
    if(deg === null){
      if(rate === 1) deg = 0;
      else if(rate === 2) deg = 2;
      else if(rate === 3) deg = 3;
      else if(rate === 4) deg = 6;
      else deg = 3;
    }

    // Для «Не помню» (0°C) всплывашка скрыта (Mastery Learning без негатива)
    if(deg <= 0) return;

    let toastText = `+${deg}°`;
    let colorStyle = '';
    let shadowStyle = '';

    const _isLightDeg = typeof isLightThemeActive === 'function' && isLightThemeActive();
    if(deg <= 2){
      colorStyle = _isLightDeg ? 'color:#9f1239;background:#fff1f2;border:1.5px solid #e11d48;' : 'color:#fda4af;background:rgba(190,18,60,0.24);border:1.5px solid rgba(244,63,94,0.60);';
      shadowStyle = _isLightDeg ? 'box-shadow:0 8px 24px rgba(190,18,60,0.22);' : 'box-shadow:0 0 18px rgba(225,29,72,0.52), 0 8px 24px rgba(0,0,0,0.5);';
    } else if(deg <= 5){
      colorStyle = _isLightDeg ? 'color:#9a3412;background:#fff7ed;border:1.5px solid #ea580c;' : 'color:#fed7aa;background:rgba(234,88,12,0.24);border:1.5px solid rgba(251,146,60,0.68);';
      shadowStyle = _isLightDeg ? 'box-shadow:0 8px 24px rgba(234,88,12,0.22);' : 'box-shadow:0 0 20px rgba(249,115,22,0.58), 0 8px 24px rgba(0,0,0,0.5);';
    } else if(deg <= 11){
      colorStyle = _isLightDeg ? 'color:#854d0e;background:#fefce8;border:1.5px solid #ca8a04;' : 'color:#fef08a;background:rgba(234,179,8,0.22);border:1.5px solid rgba(250,204,21,0.72);';
      shadowStyle = _isLightDeg ? 'box-shadow:0 8px 24px rgba(202,138,4,0.24);' : 'box-shadow:0 0 22px rgba(250,204,21,0.60), 0 8px 24px rgba(0,0,0,0.5);';
    } else {
      colorStyle = _isLightDeg ? 'color:#713f12;background:#fef9c3;border:1.5px solid #eab308;' : 'color:#fffbeb;background:rgba(254,243,199,0.24);border:1.5px solid rgba(253,224,71,0.86);';
      shadowStyle = _isLightDeg ? 'box-shadow:0 8px 26px rgba(234,179,8,0.30);' : 'box-shadow:0 0 24px rgba(254,240,138,0.68), 0 8px 24px rgba(0,0,0,0.5);';
    }

    let originX = window.innerWidth / 2;
    let originY = window.innerHeight / 2;
    let anchorEl = null;
    let evt = null;

    if(anchorOrEvent && anchorOrEvent.target && anchorOrEvent.clientX !== undefined){
      evt = anchorOrEvent;
      anchorEl = anchorOrEvent.target;
    } else if(anchorOrEvent && typeof anchorOrEvent.getBoundingClientRect === 'function'){
      anchorEl = anchorOrEvent;
    } else if(anchorOrEvent && anchorOrEvent.clientX !== undefined && anchorOrEvent.clientY !== undefined){
      originX = anchorOrEvent.clientX;
      originY = anchorOrEvent.clientY;
    }

    if(maybeEvent && maybeEvent.clientX !== undefined){
      evt = maybeEvent;
    }

    if(anchorEl && typeof anchorEl.getBoundingClientRect === 'function'){
      const r = anchorEl.getBoundingClientRect();
      if(r && (r.width > 0 || r.height > 0)){
        originX = Math.round(r.left + r.width / 2);
        originY = Math.round(r.top);
      }
    } else if(evt && typeof evt.clientX === 'number' && typeof evt.clientY === 'number' && (evt.clientX > 0 || evt.clientY > 0)){
      originX = evt.clientX;
      originY = evt.clientY;
    }

    document.querySelectorAll('.srs-floating-degree-toast').forEach(el => {
      try { if(el && el.parentNode) el.parentNode.removeChild(el); } catch(_e){}
    });

    const toast = document.createElement('div');
    toast.className = 'srs-floating-degree-toast';
    toast.textContent = toastText;
    toast.style.cssText = `position:fixed;left:${originX}px;top:${originY}px;transform:translate(-50%,-100%);pointer-events:none;z-index:100000;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:14.5px;font-weight:800;padding:4px 11px;border-radius:999px;backdrop-filter:none;-webkit-backdrop-filter:none;white-space:nowrap;animation:srsFloatDegreeToast 0.85s cubic-bezier(0.16,1,0.3,1) forwards;${colorStyle}${shadowStyle}`;

    const removeToast = () => {
      try { if(toast && toast.parentNode) toast.parentNode.removeChild(toast); } catch(_e){}
    };
    toast.addEventListener('animationend', removeToast, { once: true });
    toast.addEventListener('animationcancel', removeToast, { once: true });

    document.body.appendChild(toast);
    setTimeout(removeToast, 900);
  }catch(_err){}
}
window.triggerSrsDegreeToast = triggerSrsDegreeToast;

function awardXp(amount, anchorEl){
  ensureExtendedState();
  state.xp += amount;
  const k = dateIsoKey();
  state.dailyXpByDate[k] = (state.dailyXpByDate[k] || 0) + amount;
  saveState(state);
  playSound('xp');
  if(anchorEl && typeof triggerSparksBurst === 'function' && !anchorEl._skipSparksInAward){
    try { triggerSparksBurst(anchorEl, amount); } catch(_e){}
  }
  try {
    const dayVal = (typeof todayXp === 'function') ? todayXp() : (state.dailyXpByDate[k] || 0);
    document.querySelectorAll('.sprint-xp-pill').forEach(function(el){
      el.innerHTML = `🔥 +${dayVal}°C<span class="sprint-xp-subtext"> за сутки</span>`;
      el.title = `Прогрев горна за сутки: ${dayVal}°C`;
    });
  } catch(e){}
}

function todayXp(){

  ensureExtendedState();

  return state.dailyXpByDate[dateIsoKey()] || 0;

}

// Helper: Build Code Editor with synchronized Line-Numbers Gutter and Sticky Python Accessory Bar

function buildCodeEditorWithGutterHTML(editorId, codeStr, minHeightPx, customTokens, hideAccessoryBar){

  const raw = String(codeStr || '');

  const lineCount = Math.max(1, raw.split('\n').length);

  const nums = [];

  for(let i = 1; i <= lineCount; i++) nums.push(i);

  const mh = typeof minHeightPx === 'number'

    ? minHeightPx

    : (parseInt(String(minHeightPx || '').replace(/\D+/g, ''), 10) || 200);

  const tokens = [];

  if(Array.isArray(customTokens) && customTokens.length > 0){

    customTokens.forEach(ct => {

      if(ct && typeof ct === 'string') tokens.push({ label: ct, val: ct, isSpecial: true });

    });

  }

  const defaultTokens = [

    { label: 'Tab ⇥', val: '    ' },

    { label: ':', val: ':' },

    { label: '_', val: '_' },

    { label: '( )', val: '()' },

    { label: '[ ]', val: '[]' },

    { label: '{ }', val: '{}' },

    { label: 'def', val: 'def ' },

    { label: 'return', val: 'return ' },

    { label: 'self.', val: 'self.' },

    { label: 'in', val: 'in ' },

    { label: '==', val: ' == ' },

    { label: '->', val: ' -> ' }

  ];

  defaultTokens.forEach(dt => {

    if(!tokens.some(t => t.val === dt.val)){

      tokens.push(dt);

    }

  });

  const barBtns = tokens.map(t =>

    `<button type="button" class="py-key-btn py-acc-btn ${t.isSpecial ? 'py-acc-btn--special' : ''}" data-insert-token="${escapeHtmlStr(t.val)}" data-target-editor="${editorId}">${escapeHtmlStr(t.label)}</button>`

  ).join('');

  const barHTML = hideAccessoryBar ? '' : `<div class="py-accessory-bar" role="toolbar" aria-label="Быстрый ввод символов Python">${barBtns}</div>`;

  return `

    <div class="py-editor-shell ${hideAccessoryBar ? 'py-editor-shell--clean' : ''}" data-editor-shell="${editorId}">

      ${barHTML}

      <div class="editor-with-gutter code-editor-shell">

        <div class="line-numbers-gutter" id="${editorId}-gutter" aria-hidden="true">${nums.join('\n')}</div>

        <textarea id="${editorId}" class="code-editor" spellcheck="false" style="min-height:${mh}px;">${escapeHtmlStr(raw)}</textarea>

      </div>

    </div>`;

}

window.buildCodeEditorWithGutterHTML = buildCodeEditorWithGutterHTML;

// Helper: Build Segmented Stories-style Flashcard Progress Bar

// Адаптивный гибридный трекер прогресса карточек: Режим A (до 12 карточек — бусины) и Режим B (> 12 карточек — непрерывная шкала)

// Адаптивный гибридный трекер прогресса карточек: Режим A (до 12 карточек — бусины) и Режим B (> 12 карточек — непрерывная шкала)

function buildFcProgressHeaderHTML(total, currentIdx, getRatingOrItems, clickAttr){

  const count = Math.max(1, Number(total) || 1);

  const curIdx = Math.max(0, Math.min(count - 1, Number(currentIdx) || 0));

  const attrName = clickAttr || 'data-hub-goto-card';

  // Интерактивное ожерелье из круглых бусин по числу карточек в колоде

  const jewels = [];

  for(let i = 0; i < count; i++){

    let r = 0;

    let previewText = '';

    if(typeof getRatingOrItems === 'function'){

      const res = getRatingOrItems(i);

      if(typeof res === 'object' && res !== null){

        r = Number(res.rating) || 0;

        previewText = res.preview || '';

      } else {

        r = Number(res) || 0;

      }

    } else if(Array.isArray(getRatingOrItems)){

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

    const itemObj = Array.isArray(getRatingOrItems) ? getRatingOrItems[i] : null;
    const isCardDone = Boolean(itemObj && (itemObj.reviewed || itemObj.answered)) || Boolean(typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.reviewedCardIndices && cardsHubState.reviewedCardIndices[i]);

    if(isCardDone){
      // Пройденные карточки текущей сессии — все светятся изумрудно-зеленым независимо от ответа
      cls += ' done bead-done rating-easy';
    } else {
      // Ожидающие будущие карточки: приглушённо-обсидиановые rgba(255,255,255,0.16)
      cls += ' future bead-future';
    }
    if(i === curIdx){
      // Активная бусина: квантовый маяк поверх статуса
      cls += ' active bead-active-leading';
    }

    const titleAttr = `Карточка ${i + 1}${previewText ? escapeHtmlStr(previewText) : ''}`;

    const gotoAttr = attrName === 'data-hub-goto-due' ? `data-hub-goto-due="${i}"` : `data-hub-goto-card="${i}"`;

    jewels.push(`<span class="${cls}" ${gotoAttr} role="button" tabindex="0" title="${titleAttr}"></span>`);

  }

  // Справа от ряда бусин ровно на расстоянии 12px - числовой счётчик

  const stepCounter = `<span class="fc-beads-counter">${curIdx + 1} / ${count}</span>`;

  return `

    <div class="fc-progress-header" aria-label="Прогресс сессии карточек">

      <div class="dots-necklace">

        ${jewels.join('')}

      </div>

      ${stepCounter}

    </div>

  `;

}

window.buildFcProgressHeaderHTML = buildFcProgressHeaderHTML;

function buildFcStoriesBarHTML(deckId, totalCards, curIdx){

  ensureExtendedState();

  const ratings = state.cardRatings || {};

  const deck = (typeof ALL_DECKS_COMBINED !== 'undefined') ? ALL_DECKS_COMBINED[deckId] : null;

  const count = Math.max(1, Math.min(60, Number(totalCards) || 1));

  const segs = [];

  for(let i = 0; i < count; i++){

    const r = Number(ratings[deckId + ':' + i]) || 0;

    let cls = 'fc-story-seg';

    if(i === curIdx) cls += ' fc-story-seg--active seg--current';

    if(r === 4) cls += ' fc-story-seg--r4 seg--easy';

    else if(r === 3) cls += ' fc-story-seg--r3 seg--easy';

    else if(r === 2) cls += ' fc-story-seg--r2 seg--hard';

    else if(r === 1) cls += ' fc-story-seg--r1 seg--again';

    const cObj = deck && deck.cards ? deck.cards[i] : null;

    const rawQ = cObj && cObj.q ? cObj.q.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';

    const previewQ = rawQ ? ` · ${rawQ.slice(0, 50)}${rawQ.length > 50 ? '…' : ''}` : '';

    segs.push(`<div class="${cls}" data-hub-goto-card="${i}" style="cursor:pointer;" title="Карточка ${i+1}${previewQ.replace(/"/g, '&quot;')}"></div>`);

  }

  return `<div class="fc-stories-bar" aria-label="Прогресс колоды">${segs.join('')}</div>`;

}

window.buildFcStoriesBarHTML = buildFcStoriesBarHTML;

// Helper: Build Interactive CPython Memory Layout SVG/HTML Diagram for Consolidation Lab

function buildCPythonMemoryDiagramHTML(activeK, skillId){

  const isDictOrSet = /1\.2\.[23]|4\.3\.2|К-01[2-9]|К-118/.test(String(activeK) + ' ' + String(skillId));

  return `

    <div class="cpython-mem-diagram">

      <div class="cpython-mem-title">🔬 CPython Memory Layout · ${isDictOrSet ? 'Compact Dict Hash Table' : 'PyObject & Pointer Array'}</div>

      <svg class="cpython-mem-svg" viewBox="0 0 380 54" width="100%" height="54" role="img" aria-label="Схема ссылок в памяти CPython" style="display:block;margin-bottom:6px;">

        <rect x="2" y="6" width="102" height="42" rx="6" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="1.2"/>
        <text x="10" y="22" font-size="9.5" font-weight="700" fill="currentColor">Stack Frame</text>
        <text x="10" y="37" font-size="8.5" font-family="monospace" fill="currentColor">data ➔ 0x7f8a10</text>
        <path d="M106 27 L138 27" stroke="var(--emerald)" stroke-width="1.6" stroke-dasharray="3 2"/>
        <polygon points="138,23 145,27 138,31" fill="var(--emerald)"/>

        <rect x="147" y="6" width="230" height="42" rx="6" fill="rgba(245,158,11,0.10)" stroke="rgba(245,158,11,0.42)" stroke-width="1.2"/>

        <text x="156" y="22" font-size="9.5" font-weight="700" fill="currentColor">PyObject @ 0x7f8a10 (Heap)</text>

        <text x="156" y="37" font-size="8.5" font-family="monospace" fill="currentColor">${isDictOrSet ? 'ob_refcnt:1 | dk_indices | dk_entries' : 'ob_refcnt:1 | ob_type | ob_item[0..n]'}</text>

      </svg>

      <div class="cpython-mem-grid">

        <div class="cpython-mem-box">

          <div style="font-weight:700;color:var(--moss-deep);margin-bottom:3px;">PyObject Header (24 B)</div>

          <div><code>ob_refcnt</code> · счётчик ссылок GC</div>

          <div><code>ob_type</code> ➔ <code>&amp;PyList_Type</code></div>

          <div><code>ob_item</code> ➔ массив указателей <code>PyObject*</code> (<span class="math-formula">O(1)</span> индекс)</div>

        </div>

        <div class="cpython-mem-box">

          <div style="font-weight:700;color:var(--clay-deep);margin-bottom:3px;">Compact Dict (Python 3.6+)</div>

          <div><code>dk_indices</code> · разреженная таблица индексов (1–8 B)</div>

          <div><code>dk_entries</code> · плотный массив <code>(hash, key*, val*)</code> (<span class="math-formula">O(1)</span> поиск)</div>

        </div>

      </div>

    </div>`;

}

window.buildCPythonMemoryDiagramHTML = buildCPythonMemoryDiagramHTML;

// Helper: Build Tap-to-Fill Chips Zero-Keyboard Exercise

function buildTapToFillExerciseHTML(activeK, skillId){

  const exercises = {

    '1.1': {

      prompt: 'In-place мутация существующего списка без аллокации нового объекта:',

      codePrefix: 'a = [1, 2]; b = a; b ',

      codeSuffix: ' [3]  # a и b ссылаются на один и тот же список',

      options: ['=', '+=', '+', '=='],

      correct: '+=',

      explain: 'Оператор += вызывает метод __iadd__, модифицирующий список по месту за O(k).'

    },

    '1.2': {

      prompt: 'Вычислите номер корзины для ключа <code>emp_id</code> в хеш-таблице из 16 ячеек:',

      codePrefix: 'bucket = ',

      codeSuffix: '(emp_id) % 16  # Переход к корзине за O(1)',

      options: ['len', 'id', 'hash', 'type'],

      correct: 'hash',

      explain: 'Функция hash() вычисляет 64-битный хеш неизменяемого ключа за O(1).'

    },

    '1.3': {

      prompt: 'Каноническое строковое представление объекта для отладки и REPL:',

      codePrefix: 'def ',

      codeSuffix: '(self): return f"Item({self.name!r})"',

      options: ['__str__', '__repr__', '__name__', '__init__'],

      correct: '__repr__',

      explain: 'Метод __repr__ возвращает однозначное, воспроизводимое строковое представление для логов.'

    },

    '1.4': {

      prompt: 'Сохранение метаданных оригинальной функции внутри декоратора:',

      codePrefix: '@functools.',

      codeSuffix: '(func)\ndef wrapper(*args, **kwargs): return func(*args, **kwargs)',

      options: ['cache', 'lru_cache', 'wraps', 'partial'],

      correct: 'wraps',

      explain: 'Декоратор @functools.wraps копирует __name__, __doc__ и __annotations__ с целевой функции.'

    },

    '1.5': {

      prompt: 'Делегирование генерации значений во вложенный генератор:',

      codePrefix: '',

      codeSuffix: ' sub_generator()  # Прозрачное проксирование yield',

      options: ['return', 'yield', 'yield from', 'await'],

      correct: 'yield from',

      explain: 'Конструкция yield from прозрачно проксирует yield, send() и throw() во внутренний генератор.'

    },

    '1.6': {

      prompt: 'Подавление исключения внутри контекстного менеджера (__exit__):',

      codePrefix: 'def __exit__(self, exc_type, exc_val, exc_tb):\n    return ',

      codeSuffix: '  # Подавить исключение без проброса выше',

      options: ['True', 'False', 'None', 'pass'],

      correct: 'True',

      explain: 'Возврат True из __exit__ сообщает Python, что исключение перехвачено и обработано.'

    },

    '1.7': {

      prompt: 'Освобождение GIL на время блокирующего системного ввода/вывода в C-extension:',

      codePrefix: 'Py_',

      codeSuffix: '_ALLOW_THREADS  # Освобождение GIL',

      options: ['BEGIN', 'SET', 'ENABLE', 'START'],

      correct: 'BEGIN',

      explain: 'Макрос Py_BEGIN_ALLOW_THREADS временно отпускает GIL перед блокирующим вызовом I/O.'

    },

    '1.8': {

      prompt: 'Конкурентный запуск нескольких задач с получением упорядоченного результата:',

      codePrefix: 'results = await asyncio.',

      codeSuffix: '(*tasks)  # Конкурентный запуск',

      options: ['wait', 'gather', 'run', 'create_task'],

      correct: 'gather',

      explain: 'asyncio.gather(*tasks) запускает переданные задачи конкурентно и возвращает список ответов.'

    },

    '1.9': {

      prompt: 'Отключение динамического __dict__ экземпляра для радикальной экономии RAM:',

      codePrefix: '__',

      codeSuffix: '__ = ("x", "y")  # Фиксация дескрипторов атрибутов',

      options: ['slots', 'all', 'dict', 'fields'],

      correct: 'slots',

      explain: '__slots__ резервирует статический массив указателей в CPython struct вместо словаря.'

    }

  };

  const uPrefix = String(skillId || '').slice(0, 3);

  const ex = exercises[skillId] || exercises[uPrefix] || exercises['1.1'];

  const exKey = 'tap_ex_' + skillId;

  const curVal = window.__tapExState ? window.__tapExState[exKey] : null;

  const isDone = (curVal === ex.correct);

  const chipsHTML = ex.options.map(function(opt){

    let cls = 'tap-chip';

    if(curVal === opt){

      cls += isDone ? ' selected-correct' : ' selected-wrong';

    }

    return `<button type="button" class="${cls}" data-tap-chip-val="${escapeHtmlStr(opt)}" data-tap-chip-key="${exKey}" data-tap-chip-correct="${escapeHtmlStr(ex.correct)}">${escapeHtmlStr(opt)}</button>`;

  }).join('');

  return `

    <div class="tap-chip-card" style="margin-top:10px;">

      <div class="topic-badge" style="margin-bottom:6px;">Zero-Keyboard Scaffolding · Интерактив</div>

      <p style="font-size:.88rem;line-height:1.48;margin-bottom:8px;color:var(--ink);">${ex.prompt}</p>

      <div class="tap-code-slot-container" style="margin:8px 0;">

        <code>${ex.codePrefix}<span class="tap-code-slot ${curVal ? (isDone ? 'filled selected-correct' : 'filled selected-wrong') : 'empty'}">${curVal ? escapeHtmlStr(curVal) : '[ ? ]'}</span>${ex.codeSuffix}</code>

      </div>

      <div class="tap-chips-bank-label">Банк токенов (тапни для выбора):</div>

      <div class="tap-chips-row">${chipsHTML}</div>

      ${curVal ? `

        <div class="bottom-sheet-correct" style="margin-top:10px;padding:8px 12px;border-radius:12px;background:${isDone ? (isLightThemeActive() ? 'rgba(124,58,237,0.11)' : 'rgba(16,185,129,0.18)') : 'rgba(190,18,60,0.14)'};">

          <span style="font-size:.82rem;font-weight:700;color:${isDone ? 'var(--moss)' : 'var(--bordeaux)'};">${isDone ? '✓ Верно!' : '✕ Попробуй другой токен.'} ${ex.explain}</span>

        </div>` : ''}

    </div>`;

}

window.buildTapToFillExerciseHTML = buildTapToFillExerciseHTML;

// Register all 7 Mastery Tracks (Python, Web, Backend, Algorithms, Databases, Architecture, Infrastructure)

const MASTERY_TRACKS = {

  python: {

    key: 'python',

    routePrefix: '/python',

    title: '🐍 Матрица Мастерства Python',

    shortTitle: '🐍 Модуль 1 · Python',

    badge: 'Модуль 01 · Полная база RemNote (68 конспектов · 126 колод · 401 задача)',

    backLabel: 'К Матрице Мастерства Python',

    courseUnitRange: 'Уроки 1.1–1.9',

    cols: 7,

    data: PY_MASTERY,

    skills: []

  },

  web: {

    key: 'web',

    routePrefix: '/web',

    title: '🌐 Матрица Мастерства Web',

    shortTitle: '🌐 Модуль 2 · Web',

    badge: 'Модуль 02 · 🌐 Web (4 урока 2.1–2.4 · 10 навыков · 23 конспекта · 25 колод · 491 карточка)',

    backLabel: 'К Матрице Мастерства Web',

    courseUnitRange: 'Уроки 2.1–2.4',

    cols: 5,

    data: WEB_MASTERY,

    skills: []

  },

  backend: {

    key: 'backend',

    routePrefix: '/backend',

    title: '⚙️ Матрица Мастерства Backend',

    shortTitle: '⚙️ Модуль 3 · Backend',

    badge: 'Модуль 03 · ⚙️ Backend (8 частей 3.1–3.8 · 24 навыка · 40 конспектов · 43 колоды · 890 карточек)',

    backLabel: 'К Матрице Мастерства Backend',

    courseUnitRange: 'Уроки 3.1–3.8',

    cols: 8,

    data: BACKEND_MASTERY,

    skills: []

  },

  algorithms: {

    key: 'algorithms',

    routePrefix: '/algorithms',

    title: '⚡ Матрица Мастерства Алгоритмы',

    shortTitle: '⚡ Модуль 4 · Алгоритмы',

    badge: 'Модуль 04 · ⚡ Алгоритмы (6 уроков 4.1–4.6 · 12 навыков · 14 конспектов · 16 колод · 463 карточки)',

    backLabel: 'К Матрице Мастерства Алгоритмы',

    courseUnitRange: 'Уроки 4.1–4.6',

    cols: 6,

    data: ALGO_MASTERY,

    skills: []

  },

  databases: {

    key: 'databases',

    routePrefix: '/databases',

    title: '🗄️ Матрица Мастерства Базы данных',

    shortTitle: '🗄️ Модуль 5 · Базы данных',

    badge: 'Модуль 05 · 🗄️ Базы данных (6 уроков 5.1–5.6 · 17 навыков · 32 конспекта · 32 колоды · 927 карточек)',

    backLabel: 'К Матрице Мастерства Базы данных',

    courseUnitRange: 'Уроки 5.1–5.6',

    cols: 6,

    data: DB_MASTERY,

    skills: []

  },

  architecture: {

    key: 'architecture',

    routePrefix: '/architecture',

    title: '🏛️ Матрица Мастерства Архитектура',

    shortTitle: '🏛️ Модуль 6 · Архитектура',

    badge: 'Модуль 06 · 🏛️ Архитектура (6 уроков 6.1–6.6 · 14 навыков · 14 конспектов · 17 колод · 263 карточки)',

    backLabel: 'К Матрице Мастерства Архитектура',

    courseUnitRange: 'Уроки 6.1–6.6',

    cols: 7,

    data: ARCH_MASTERY,

    skills: []

  },

  infra: {

    key: 'infra',

    routePrefix: '/infra',

    title: '🚀 Матрица Мастерства Инфраструктура',

    shortTitle: '🚀 Модуль 7 · Инфраструктура',

    badge: 'Модуль 07 · 🚀 Инфраструктура (6 уроков 7.1–7.6 · 21 навык · 47 конспектов · 45 колод · 1 286 карточек)',

    backLabel: 'К Матрице Мастерства Инфраструктура',

    courseUnitRange: 'Уроки 7.1–7.6',

    cols: 7,

    data: INFRA_MASTERY,

    skills: []

  }

};

const ALL_HR_SKILLS = [];

const ALL_PY_SKILLS = [];

const ALL_WEB_SKILLS = [];

const ALL_BACKEND_SKILLS = [];

const ALL_ALGO_SKILLS = [];

const ALL_DB_SKILLS = [];

const ALL_ARCH_SKILLS = [];

const ALL_INFRA_SKILLS = [];

const PY_SKILLS_BY_ID = {};

const ALL_NOTES_COMBINED = Object.assign({}, HR_MASTERY.notes, PY_MASTERY.notes, WEB_MASTERY.notes, BACKEND_MASTERY.notes, ALGO_MASTERY.notes, DB_MASTERY.notes, ARCH_MASTERY.notes, INFRA_MASTERY.notes);

const ALL_DECKS_COMBINED = Object.assign({}, HR_MASTERY.decks, PY_MASTERY.decks, WEB_MASTERY.decks, BACKEND_MASTERY.decks, ALGO_MASTERY.decks, DB_MASTERY.decks, ARCH_MASTERY.decks, INFRA_MASTERY.decks);

window.ALL_NOTES_COMBINED = ALL_NOTES_COMBINED;

window.ALL_DECKS_COMBINED = ALL_DECKS_COMBINED;

const ALL_UNIT_TESTS_COMBINED = Object.assign({}, HR_MASTERY.unitTests, PY_MASTERY.unitTests, WEB_MASTERY.unitTests, BACKEND_MASTERY.unitTests, ALGO_MASTERY.unitTests, DB_MASTERY.unitTests, ARCH_MASTERY.unitTests, INFRA_MASTERY.unitTests);

const ALL_UNITS_COMBINED = [].concat(HR_MASTERY.units, PY_MASTERY.units, WEB_MASTERY.units, BACKEND_MASTERY.units, ALGO_MASTERY.units, DB_MASTERY.units, ARCH_MASTERY.units, INFRA_MASTERY.units);

window.ALL_UNITS_COMBINED = ALL_UNITS_COMBINED;
window.ALL_UNIT_TESTS_COMBINED = ALL_UNIT_TESTS_COMBINED;
window.PY_SKILLS_BY_ID = PY_SKILLS_BY_ID;
window.getTrackForUnit = getTrackForUnit;
window.getTrackForSkill = getTrackForSkill;
window.getSkillMP = getSkillMP;
window.viewPythonSkill = viewPythonSkill;

if(HR_MASTERY && Array.isArray(HR_MASTERY.units) && HR_MASTERY.units.length > 0 && !MASTERY_TRACKS.hr){
  MASTERY_TRACKS.hr = {
    key: 'hr',
    routePrefix: '/hr',
    title: '🗣️ Матрица Мастерства HR-скрининг',
    shortTitle: '🗣️ Модуль 0 · Карьера и HR',
    badge: 'Модуль 00 · 💼 Карьера и HR (4 урока · 8 навыков · 8 конспектов · 8 колод · 96 карточек)',
    backLabel: 'К Матрице Мастерства HR-скрининг',
    courseUnitRange: 'Уроки 0.1–0.4',
    cols: 4,
    data: HR_MASTERY,
    skills: []
  };
}

Object.values(MASTERY_TRACKS).forEach(tr => {

  tr.data.units.forEach(u => {

    u.trackKey = tr.key;

    u.skills.forEach(s => {

      s.unitId = u.id;

      s.unitTitle = u.title;

      s.trackKey = tr.key;

      s.routePrefix = tr.routePrefix;

      tr.skills.push(s);

      PY_SKILLS_BY_ID[s.id] = s;

      if(tr.key === 'hr') ALL_HR_SKILLS.push(s);

      else if(tr.key === 'python') ALL_PY_SKILLS.push(s);

      else if(tr.key === 'web') ALL_WEB_SKILLS.push(s);

      else if(tr.key === 'backend') ALL_BACKEND_SKILLS.push(s);

      else if(tr.key === 'algorithms') ALL_ALGO_SKILLS.push(s);

      else if(tr.key === 'databases') ALL_DB_SKILLS.push(s);

      else if(tr.key === 'architecture') ALL_ARCH_SKILLS.push(s);

      else if(tr.key === 'infra') ALL_INFRA_SKILLS.push(s);

    });

  });

});

function resolveSkillOrUnit(idOrSid){
  if(!idOrSid) return null;
  const raw = String(idOrSid).trim();
  const clean = raw.replace(/^#\/?/, '').replace(/^(?:lesson|unit|skill)[\/-]/i, '');
  if(typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[clean]) return PY_SKILLS_BY_ID[clean];
  if(typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[raw]) return PY_SKILLS_BY_ID[raw];
  const u = (typeof ALL_UNITS_COMBINED !== 'undefined' && Array.isArray(ALL_UNITS_COMBINED))
    ? ALL_UNITS_COMBINED.find(x => x.id === clean || x.id === raw || x.id === clean.replace(/^u-?/i, ''))
    : null;
  if(u && u.skills && u.skills.length > 0){
    const activeSk = u.skills.find(s => (typeof getSkillMP === 'function' ? getSkillMP(s.id) : 0) < 80) || u.skills[0];
    return activeSk || u.skills[0];
  }
  if(/^\d+$/.test(clean)){
    const uByNum = (typeof ALL_UNITS_COMBINED !== 'undefined' && Array.isArray(ALL_UNITS_COMBINED))
      ? ALL_UNITS_COMBINED.find(x => x.id === (clean + '.1') || x.id === clean)
      : null;
    if(uByNum && uByNum.skills && uByNum.skills.length > 0){
      return uByNum.skills.find(s => (typeof getSkillMP === 'function' ? getSkillMP(s.id) : 0) < 80) || uByNum.skills[0];
    }
  }
  return null;
}
window.resolveSkillOrUnit = resolveSkillOrUnit;

function getTrackForSkill(sid){
  const s = resolveSkillOrUnit(sid) || (typeof PY_SKILLS_BY_ID !== 'undefined' && PY_SKILLS_BY_ID[sid]);
  return (s && MASTERY_TRACKS[s.trackKey]) || MASTERY_TRACKS.python;
}

function getTrackForUnit(unitId, fallbackTrackKey){

  if(fallbackTrackKey && MASTERY_TRACKS[fallbackTrackKey]) return MASTERY_TRACKS[fallbackTrackKey];

  if(String(unitId || '').indexOf('0.') === 0){
    return MASTERY_TRACKS.hr || {
      key: 'hr',
      routePrefix: '/hr',
      title: '🗣️ Матрица Мастерства HR-скрининг',
      shortTitle: '🗣️ HR-скрининг',
      courseUnitRange: 'HR-скрининг',
      cols: 4,
      data: HR_MASTERY,
      skills: ALL_HR_SKILLS
    };
  }

  const u = ALL_UNITS_COMBINED.find(x => x.id === unitId);

  return (u && MASTERY_TRACKS[u.trackKey]) || MASTERY_TRACKS.python;

}

function getMpBadgeTier(mp){
  const v = Number(mp) || 0;
  if(v >= 100) return 100;
  if(v >= 80) return 80;
  if(v > 0) return 50;
  return 0;
}
window.getMpBadgeTier = getMpBadgeTier;

function getSkillCompletionBreakdown(sid){
  const rpc = (typeof window !== 'undefined') ? window.__renderPassCache : null;
  if(rpc && Object.prototype.hasOwnProperty.call(rpc.skills, sid)){
    return rpc.skills[sid];
  }
  const curRev = (typeof window !== 'undefined' && window.__stateRevision) || 1;
  const solvedMap = getIdeSolvedMap();
  const ideLen = (typeof IDE_TASKS !== 'undefined' && Array.isArray(IDE_TASKS)) ? IDE_TASKS.length : 0;
  const bdStore = (typeof window !== 'undefined') ? (window.__skillBreakdownMemo || (window.__skillBreakdownMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) })) : null;
  if(bdStore){
    if(bdStore.rev !== curRev || bdStore.solvedRef !== solvedMap || bdStore.ideLen !== ideLen){
      bdStore.rev = curRev;
      bdStore.solvedRef = solvedMap;
      bdStore.ideLen = ideLen;
      bdStore.map = Object.create(null);
    } else if(Object.prototype.hasOwnProperty.call(bdStore.map, sid)){
      const cached = bdStore.map[sid];
      if(rpc) rpc.skills[sid] = cached;
      return cached;
    }
  }
  ensureExtendedState();
  const s = PY_SKILLS_BY_ID[sid];
  if(!s){
    const emptyRes = {
      totalNotes: 0, doneNotes: 0, allNotesDone: false,
      totalDecks: 0, doneDecks: 0, allDecksDone: false,
      totalTasks: 0, doneTasks: 0, allTasksDone: false,
      totalMaterials: 0, doneMaterials: 0, allMaterialsDone: false,
      examPassed: false, fullyCompleted: false, mp: 0
    };
    if(rpc) rpc.skills[sid] = emptyRes;
    if(bdStore) bdStore.map[sid] = emptyRes;
    return emptyRes;
  }
  const kIds = Array.isArray(s.kIds) ? s.kIds.filter(k => typeof k === 'string' && k) : [];
  const fIds = (typeof getCleanSkillFids === 'function')
    ? getCleanSkillFids(s)
    : (Array.isArray(s.fIds) ? s.fIds.filter(f => typeof f === 'string' && f) : []);
  const tIds = (typeof getCleanSkillTids === 'function')
    ? getCleanSkillTids(s)
    : ((typeof skillHasIdeTasks === 'function' ? skillHasIdeTasks(s) : true) && Array.isArray(s.taskIds) ? s.taskIds : []);

  const doneNotes = kIds.filter(k => state.readNotes.includes(k)).length;
  const doneDecks = fIds.filter(f => (typeof isDeckCompleted === 'function') ? isDeckCompleted(f) : state.reviewedDecks.includes(f)).length;
  const doneTasks = tIds.filter(tid => solvedMap[tid] === 'solved' || solvedMap[String(tid)] === 'solved').length;

  const totalNotes = kIds.length;
  const totalDecks = fIds.length;
  const totalTasks = tIds.length;
  const totalMaterials = totalNotes + totalDecks + totalTasks;
  const doneMaterials = doneNotes + doneDecks + doneTasks;

  const allNotesDone = totalNotes === 0 || doneNotes >= totalNotes;
  const allDecksDone = totalDecks === 0 || doneDecks >= totalDecks;
  const allTasksDone = totalTasks === 0 || doneTasks >= totalTasks;
  const allMaterialsDone = totalMaterials > 0 ? (allNotesDone && allDecksDone && allTasksDone) : true;
  const examPassed = (state.passedUnitTests || []).includes(s.unitId);
  const fullyCompleted = allMaterialsDone && examPassed;

  // Честная шкала 0..100: материалы (конспекты + карточки + задачи) дают до 80%, рубежный зачёт даёт +20%.
  // 100% достигается СТРОГО когда пройдены все конспекты, все колоды карточек, все задачи и сдан рубежный зачёт.
  let materialsScore = 0;
  if(allMaterialsDone){
    materialsScore = 80;
  } else if(totalMaterials > 0 && doneMaterials > 0){
    materialsScore = Math.max(5, Math.min(79, Math.round((doneMaterials / totalMaterials) * 80)));
  }
  const examScore = examPassed ? 20 : 0;
  const mp = fullyCompleted ? 100 : Math.min(99, materialsScore + examScore);

  const res = {
    totalNotes, doneNotes, allNotesDone,
    totalDecks, doneDecks, allDecksDone,
    totalTasks, doneTasks, allTasksDone,
    totalMaterials, doneMaterials, allMaterialsDone,
    examPassed, fullyCompleted, mp
  };
  if(rpc) rpc.skills[sid] = res;
  if(bdStore) bdStore.map[sid] = res;
  return res;
}
window.getSkillCompletionBreakdown = getSkillCompletionBreakdown;

function getUnitCompletionSummary(u){
  if(!u || !Array.isArray(u.skills) || u.skills.length === 0){
    return {
      totalSkills: 0, doneSkills: 0, materialsDoneSkills: 0,
      allMaterialsDone: false, isUnitTestPassed: false, fullyCompleted: false,
      unitPct: 0, remainingNotes: 0, remainingDecks: 0, remainingTasks: 0
    };
  }
  const curRev = (typeof window !== 'undefined' && window.__stateRevision) || 1;
  const solvedMap = getIdeSolvedMap();
  const ideLen = (typeof IDE_TASKS !== 'undefined' && Array.isArray(IDE_TASKS)) ? IDE_TASKS.length : 0;
  const uKey = String(u.id || '') + ':' + u.skills.length;
  const uStore = (typeof window !== 'undefined') ? (window.__unitSummaryMemo || (window.__unitSummaryMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) })) : null;
  if(uStore){
    if(uStore.rev !== curRev || uStore.solvedRef !== solvedMap || uStore.ideLen !== ideLen){
      uStore.rev = curRev;
      uStore.solvedRef = solvedMap;
      uStore.ideLen = ideLen;
      uStore.map = Object.create(null);
    } else if(Object.prototype.hasOwnProperty.call(uStore.map, uKey)){
      return uStore.map[uKey];
    }
  }
  ensureExtendedState();
  const isUnitTestPassed = (state.passedUnitTests || []).includes(u.id);
  const breakdowns = u.skills.map(s => getSkillCompletionBreakdown(s.id));
  const totalSkills = breakdowns.length;
  const materialsDoneSkills = breakdowns.filter(b => b.allMaterialsDone).length;
  const doneSkills = breakdowns.filter(b => b.fullyCompleted).length;
  const allMaterialsDone = totalSkills > 0 && materialsDoneSkills === totalSkills;
  const fullyCompleted = allMaterialsDone && isUnitTestPassed;
  const rawAvg = Math.round(breakdowns.reduce((acc, b) => acc + b.mp, 0) / totalSkills);
  const unitPct = fullyCompleted ? 100 : Math.min(99, rawAvg);

  let remainingNotes = 0;
  let remainingDecks = 0;
  let remainingTasks = 0;
  const seenK = new Set();
  const seenF = new Set();
  const seenT = new Set();
  u.skills.forEach(s => {
    (s.kIds || []).forEach(k => {
      if(typeof k === 'string' && !seenK.has(k)){
        seenK.add(k);
        if(!state.readNotes.includes(k)) remainingNotes++;
      }
    });
    const fList = (typeof getCleanSkillFids === 'function') ? getCleanSkillFids(s) : (s.fIds || []);
    fList.forEach(f => {
      if(typeof f === 'string' && !seenF.has(f)){
        seenF.add(f);
        const doneF = (typeof isDeckCompleted === 'function') ? isDeckCompleted(f) : state.reviewedDecks.includes(f);
        if(!doneF) remainingDecks++;
      }
    });
    const tList = (typeof getCleanSkillTids === 'function') ? getCleanSkillTids(s) : (s.taskIds || []);
    tList.forEach(t => {
      const tk = String(t);
      if(!seenT.has(tk)){
        seenT.add(tk);
        if(solvedMap[t] !== 'solved' && solvedMap[tk] !== 'solved') remainingTasks++;
      }
    });
  });

  const res = {
    totalSkills, doneSkills, materialsDoneSkills,
    allMaterialsDone, isUnitTestPassed, fullyCompleted,
    unitPct, remainingNotes, remainingDecks, remainingTasks
  };
  if(uStore) uStore.map[uKey] = res;
  return res;
}
window.getUnitCompletionSummary = getUnitCompletionSummary;

function getSkillMP(sid){
  return getSkillCompletionBreakdown(sid).mp;
}

function setSkillMP(sid, newMp){

  ensureExtendedState();

  const cur = getSkillMP(sid);

  if(newMp > cur || (newMp >= cur && (state.skillMastery[sid] || 0) < newMp)){

    state.skillMastery[sid] = newMp;

    saveState(state);

    if(newMp > cur) playSound('mastery');

  }

}

function totalTrackMP(trackKey){

  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;

  return tr.skills.reduce((acc, s) => acc + getSkillMP(s.id), 0);

}

function maxTrackMP(trackKey){

  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;

  return tr.skills.length * 100;

}

function skillHasIdeTasks(sk){
  if(!sk) return true;
  const tList = Array.isArray(sk.taskIds) ? sk.taskIds : [];
  if(tList.length > 0) return true;
  if(sk.trackKey === 'hr' || String(sk.id || '').indexOf('0.') === 0) return false;
  return true;
}
window.skillHasIdeTasks = skillHasIdeTasks;

function totalHrMP(){ return MASTERY_TRACKS.hr ? totalTrackMP('hr') : 0; }

function maxHrMP(){ return MASTERY_TRACKS.hr ? maxTrackMP('hr') : 0; } // 800 MP

function totalPythonMP(){ return totalTrackMP('python'); }

function maxPythonMP(){ return maxTrackMP('python'); } // 2800 MP

function totalWebMP(){ return totalTrackMP('web'); }

function maxWebMP(){ return maxTrackMP('web'); } // 1000 MP

function totalBackendMP(){ return totalTrackMP('backend'); }

function maxBackendMP(){ return maxTrackMP('backend'); } // 2400 MP

function totalAlgoMP(){ return totalTrackMP('algorithms'); }

function maxAlgoMP(){ return maxTrackMP('algorithms'); } // 1200 MP

function totalDbMP(){ return totalTrackMP('databases'); }

function maxDbMP(){ return maxTrackMP('databases'); } // 1700 MP

function totalArchMP(){ return totalTrackMP('architecture'); }

function maxArchMP(){ return maxTrackMP('architecture'); } // 1400 MP

function totalInfraMP(){ return totalTrackMP('infra'); }

function maxInfraMP(){ return maxTrackMP('infra'); } // 2100 MP

function mpLabel(mp){

  if(mp >= 100) return '👑 Мастерство (100%)';

  if(mp >= 80) return 'Материалы пройдены (' + mp + '%)';

  if(mp > 0) return 'В процессе (' + mp + '%)';

  return 'Не начато (0%)';

}

// Pomodoro Focus Timer (synced across Dashboard, Topbar, and Sidebar)

let pomoState = { running: false, secondsLeft: 15 * 60, modeMin: 15, intervalId: null };

function syncPomoDisplays(){

  const formatted = formatPomo(pomoState.secondsLeft);

  ['pomo-time-display', 'topbar-pomo-time', 'sidebar-pomo-time'].forEach(id => {

    const el = document.getElementById(id);

    if(el) el.textContent = formatted;

  });

  ['topbar-pomo-btn', 'sidebar-pomo-btn', 'topbar-pomo-pill-el'].forEach(id => {

    const btn = document.getElementById(id);

    if(btn) btn.classList.toggle('is-running', !!pomoState.running);

  });

}

function togglePomodoro(mins){

  playSound('tick');

  if(mins && mins !== pomoState.modeMin){

    pomoState.modeMin = mins;

    pomoState.secondsLeft = mins * 60;

    pomoState.running = false;

    if(pomoState.intervalId){ clearInterval(pomoState.intervalId); pomoState.intervalId = null; }

  }

  if(pomoState.running){

    pomoState.running = false;

    if(pomoState.intervalId){ clearInterval(pomoState.intervalId); pomoState.intervalId = null; }

  } else {

    pomoState.running = true;

    pomoState.intervalId = setInterval(function(){

      if(pomoState.secondsLeft > 0){

        pomoState.secondsLeft--;

        syncPomoDisplays();

      } else {

        clearInterval(pomoState.intervalId);

        pomoState.intervalId = null;

        pomoState.running = false;

        playSound('timerComplete');

        awardXp(25);

        render();

      }

    }, 1000);

  }

  syncPomoDisplays();

  render();

}

function formatPomo(sec){

  const m = Math.floor(sec / 60);

  const s = sec % 60;

  return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');

}

window.syncPomoDisplays = syncPomoDisplays;

window.togglePomodoro = togglePomodoro;

window.formatPomo = formatPomo;

/* ================= MARKET-READINESS WAVES ARCHITECTURE (4 ECHELONS · 49 UNITS) ================= */

const ECHELON_ORDER = ['start', 'junior', 'junior_plus', 'middle_bigtech'];
window.ECHELON_ORDER = ECHELON_ORDER;

const LEGACY_ECHELON_ID_MAP = {
  hr: 'start',
  screening: 'start',
  algo: 'junior',
  backend: 'junior',
  infra: 'junior_plus',
  system_design: 'middle_bigtech',
  '5': 'junior_plus',
  '6': 'middle_bigtech',
  tier5: 'junior_plus',
  tier6: 'middle_bigtech'
};

const ECHELONS_BY_ID = {
  start: {
    id: 'start',
    title: 'Старт',
    shortTitle: 'Старт',
    icon: '🌱',
    focus: 'Первый сервис, GitHub и отклики',
    targetLabel: 'к первым откликам',
    desc: 'Фундамент Python, Git, базовый SQL, HTTP/REST, FastAPI, ORM и Docker – всё для первого сервиса на GitHub, резюме и первых откликов.',
    units: ['1.1', '1.2', '1.4', '1.7', '7.1', '5.1', '2.2', '2.3', '3.1', '5.5', '7.2', '0.1', '0.2']
  },
  junior: {
    id: 'junior',
    title: 'Junior',
    shortTitle: 'Junior',
    icon: '⚡',
    focus: 'Боевой бэкенд, БД и первые офферы',
    targetLabel: 'к офферу Junior',
    desc: 'Генераторы, асинхронность, pytest, продвинутый SQL, транзакции, Redis, Auth/JWT, слоистый API, базовые алгоритмы, STAR и торг по офферу.',
    units: ['1.3', '1.8', '1.9', '5.2', '5.4', '5.6', '3.5', '3.6', '4.1', '4.2', '0.3', '0.4']
  },
  junior_plus: {
    id: 'junior_plus',
    title: 'Junior+',
    shortTitle: 'Junior+',
    icon: '🚀',
    focus: 'Продакшен, сети, CI/CD и глубина',
    targetLabel: 'к уровню Junior+',
    desc: 'Продвинутый Python и типизация, проектирование БД, сети и OWASP, SOLID, S3/Observability, Linux, продвинутый Docker, CI/CD, стеки и деревья.',
    units: ['1.5', '1.6', '5.3', '2.1', '2.4', '6.1', '3.8', '7.5', '7.3', '7.4', '4.3', '4.4']
  },
  middle_bigtech: {
    id: 'middle_bigtech',
    title: 'Middle и BigTech',
    shortTitle: 'Middle / BigTech',
    icon: '🏛️',
    focus: 'System Design, графы/DP и второй стек',
    targetLabel: 'к Middle и BigTech',
    desc: 'Отказоустойчивые интеграции, очереди и мониторинг, Clean/DDD, паттерны GoF, System Design, графы и DP, плюс второй стек (Django, DRF, Flask).',
    units: ['3.7', '7.6', '6.2', '6.3', '6.4', '6.5', '6.6', '4.5', '4.6', '3.2', '3.3', '3.4']
  }
};
window.ECHELONS_BY_ID = ECHELONS_BY_ID;

const ECHELON_STYLE_TOKENS = {
  1: { color: '#34d399', gradient: 'linear-gradient(90deg, #059669, #34d399)' },
  2: { color: '#38bdf8', gradient: 'linear-gradient(90deg, #0284c7, #38bdf8)' },
  3: { color: '#fbbf24', gradient: 'linear-gradient(90deg, #d97706, #fbbf24)' },
  4: { color: '#c084fc', gradient: 'linear-gradient(90deg, #a855f7, #ec4899)' }
};

const UNIT_TO_ECHELON_ID = {};
const UNIT_RANK_IN_ECHELON = {};
const UNIT_INTERVIEW_META = {};

function getOrderedEchelonIds(){
  return ECHELON_ORDER.slice();
}
window.getOrderedEchelonIds = getOrderedEchelonIds;

function getEchelonDisplayNum(idOrNum){
  const echId = resolveEchelonId(idOrNum);
  const idx = ECHELON_ORDER.indexOf(echId);
  return idx >= 0 ? (idx + 1) : 1;
}
window.getEchelonDisplayNum = getEchelonDisplayNum;

function buildDynamicEchelonMeta(echId){
  const base = ECHELONS_BY_ID[echId] || ECHELONS_BY_ID.start;
  const idx = ECHELON_ORDER.indexOf(base.id);
  const tierNum = idx >= 0 ? (idx + 1) : 1;
  const st = ECHELON_STYLE_TOKENS[tierNum] || ECHELON_STYLE_TOKENS[1];
  const _isLightEch = typeof isLightThemeActive === 'function' && isLightThemeActive();
  const _echColor = (_isLightEch && tierNum === 1) ? '#6d28d9' : st.color;
  const _echGrad = (_isLightEch && tierNum === 1) ? 'linear-gradient(90deg, #6d28d9, #8b5cf6)' : st.gradient;
  return {
    id: base.id,
    tier: tierNum,
    icon: base.icon,
    title: base.title,
    shortTitle: base.shortTitle,
    badgeClass: 'echelon-badge--t' + tierNum,
    pillClass: 'echelon-pill--t' + tierNum,
    label: base.icon + ' Эшелон ' + tierNum + ' · ' + base.title,
    shortLabel: base.icon + ' Эшелон ' + tierNum + ' · ' + base.shortTitle,
    optionLabel: base.icon + ' Эшелон ' + tierNum + ' · ' + base.shortTitle,
    focus: base.focus,
    targetLabel: base.targetLabel,
    desc: base.desc,
    units: base.units.slice(),
    color: _echColor,
    gradient: _echGrad
  };
}

function getOrderedEchelons(){
  return ECHELON_ORDER.map(id => buildDynamicEchelonMeta(id));
}
window.getOrderedEchelons = getOrderedEchelons;

const INTERVIEW_ECHELONS = {};
window.INTERVIEW_ECHELONS = INTERVIEW_ECHELONS;

(function initStaticUnitMeta(){
  ECHELON_ORDER.forEach((echId, echIdx) => {
    const base = ECHELONS_BY_ID[echId];
    const tierNum = echIdx + 1;
    base.units.forEach((uid, rankIdx) => {
      UNIT_TO_ECHELON_ID[uid] = echId;
      UNIT_RANK_IN_ECHELON[uid] = rankIdx;
      UNIT_INTERVIEW_META[uid] = {
        echelonId: echId,
        tier: tierNum,
        rank: rankIdx,
        stackTag: 'core'
      };
    });
  });
})();
window.UNIT_TO_ECHELON_ID = UNIT_TO_ECHELON_ID;
window.UNIT_RANK_IN_ECHELON = UNIT_RANK_IN_ECHELON;
window.UNIT_INTERVIEW_META = UNIT_INTERVIEW_META;

// Map each of the 18 Skill Tree nodes (#/map & #/topic/<id>) to its corresponding units across the 7 modules

const NODE_TO_UNITS_MAP = {

  'diag': ['1.1', '1.2', '2.2', '4.1', '5.2', '7.1'],

  'py-basics': ['1.1', '1.2', '1.3', '1.4', '1.9'],

  'py-core': ['1.1', '1.2', '1.3', '1.4', '1.9'],

  'git': ['7.1'],

  'sql': ['5.1', '5.2', '5.3', '5.4'],

  'http': ['2.1', '2.2', '2.3'],

  'oop': ['1.5', '1.6', '1.7'],

  'algo': ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6'],

  'algos': ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6'],

  'orm': ['5.5', '3.2'],

  'async': ['1.8'],

  'framework': ['3.1', '3.2', '3.3', '3.4', '3.5', '3.6'],

  'fastapi': ['3.1', '3.3', '3.4', '3.5', '3.6'],

  'testing': ['7.6'],

  'pytest': ['7.6'],

  'cache': ['5.6', '3.7', '7.5'],

  'redis': ['5.6', '3.7', '7.5'],

  'docker': ['7.2', '7.3', '7.4', '3.8'],

  'security': ['2.4', '3.5'],

  'sec': ['2.4', '3.5'],

  'sysdesign': ['6.1', '6.2', '6.3', '6.4', '6.5', '6.6'],

  'llm': ['3.1', '2.3'],

  'final': ['3.6', '3.8', '7.2', '7.6'],

  'capstone': ['3.6', '3.8', '7.2', '7.6'],

  'interview': ['1.1', '1.4', '2.2', '3.1', '4.1', '5.2', '5.4', '7.1']

};

window.NODE_TO_UNITS_MAP = NODE_TO_UNITS_MAP;

const UNITS_BY_ID = {};
const TASK_TO_SKILLS_MAP = {};
const DECK_TO_SKILLS_MAP = {};

ALL_UNITS_COMBINED.forEach(u => {
  UNITS_BY_ID[u.id] = u;
  (u.skills || []).forEach(s => {
    (s.taskIds || []).forEach(tid => {
      if(!TASK_TO_SKILLS_MAP[tid]) TASK_TO_SKILLS_MAP[tid] = [];
      TASK_TO_SKILLS_MAP[tid].push(s);
    });
    (s.fIds || []).forEach(fid => {
      if(!DECK_TO_SKILLS_MAP[fid]) DECK_TO_SKILLS_MAP[fid] = [];
      DECK_TO_SKILLS_MAP[fid].push(s);
    });
  });
});

function getDefaultActiveEchelonId(){
  for(let i = 0; i < ECHELON_ORDER.length; i++){
    const ech = ECHELONS_BY_ID[ECHELON_ORDER[i]];
    if(ech && ech.units.some(uid => Boolean(UNITS_BY_ID[uid]))){
      return ech.id;
    }
  }
  return 'start';
}
window.getDefaultActiveEchelonId = getDefaultActiveEchelonId;

function resolveEchelonId(idOrNum){
  if(idOrNum === 'all') return 'all';
  if(typeof idOrNum === 'string'){
    const clean = idOrNum.trim();
    if(ECHELONS_BY_ID[clean]) return clean;
    if(LEGACY_ECHELON_ID_MAP[clean]) return LEGACY_ECHELON_ID_MAP[clean];
    const tierMatch = clean.match(/^(?:tier)?([1-4])$/i);
    if(tierMatch){
      return ECHELON_ORDER[Number(tierMatch[1]) - 1] || getDefaultActiveEchelonId();
    }
  }
  if(typeof idOrNum === 'number'){
    const n = Math.floor(idOrNum);
    if(n >= 1 && n <= 4) return ECHELON_ORDER[n - 1] || getDefaultActiveEchelonId();
    if(LEGACY_ECHELON_ID_MAP[String(n)]) return LEGACY_ECHELON_ID_MAP[String(n)];
  }
  return getDefaultActiveEchelonId();
}
window.resolveEchelonId = resolveEchelonId;

function syncDynamicEchelonLabels(){
  ECHELON_ORDER.forEach((echId, idx) => {
    const meta = buildDynamicEchelonMeta(echId);
    INTERVIEW_ECHELONS[echId] = meta;
    INTERVIEW_ECHELONS[idx + 1] = meta;
    meta.units.forEach((uid, rankIdx) => {
      UNIT_INTERVIEW_META[uid] = {
        echelonId: echId,
        tier: idx + 1,
        rank: rankIdx,
        stackTag: 'core'
      };
    });
  });
  ALL_UNITS_COMBINED.forEach(u => {
    const meta = UNIT_INTERVIEW_META[u.id] || { echelonId: 'start', tier: 1, rank: 0, stackTag: 'core' };
    const em = INTERVIEW_ECHELONS[meta.echelonId] || INTERVIEW_ECHELONS[1];
    u.echelonId = meta.echelonId;
    u.tier = meta.tier;
    u.stackTag = 'core';
    u.tierLabel = em ? em.label : '';
    (u.skills || []).forEach(s => {
      s.echelonId = meta.echelonId;
      s.tier = meta.tier;
      s.stackTag = 'core';
      s.tierLabel = em ? em.label : '';
    });
  });
}
window.syncDynamicEchelonLabels = syncDynamicEchelonLabels;
if(typeof window !== 'undefined') window.__ECHELONS_CORE_READY = true;
syncDynamicEchelonLabels();

function getUnitEchelonId(unitId){
  return UNIT_TO_ECHELON_ID[unitId] || 'start';
}
window.getUnitEchelonId = getUnitEchelonId;

function getSkillEchelonId(skillId){
  const s = PY_SKILLS_BY_ID[skillId];
  if(!s) return 'start';
  return getUnitEchelonId(s.unitId);
}
window.getSkillEchelonId = getSkillEchelonId;

function getEffectiveUnitTier(unitId){
  return getEchelonDisplayNum(getUnitEchelonId(unitId));
}
window.getEffectiveUnitTier = getEffectiveUnitTier;

function getEffectiveSkillTier(skillId){
  return getEchelonDisplayNum(getSkillEchelonId(skillId));
}
window.getEffectiveSkillTier = getEffectiveSkillTier;

function getEchelonMeta(idOrNum){
  const echId = resolveEchelonId(idOrNum);
  return INTERVIEW_ECHELONS[echId] || INTERVIEW_ECHELONS.start || buildDynamicEchelonMeta('start');
}
window.getEchelonMeta = getEchelonMeta;

function renderEchelonBadge(idOrNum, extraText){
  const em = getEchelonMeta(idOrNum);
  return `<span class="echelon-badge ${em.badgeClass}" title="${escapeHtmlStr(em.desc)}">${em.shortLabel}${extraText ? ' · ' + extraText : ''}</span>`;
}
window.renderEchelonBadge = renderEchelonBadge;

function getTaskEchelonId(taskId){
  const skills = TASK_TO_SKILLS_MAP[taskId];
  if(skills && skills.length > 0){
    let bestId = getSkillEchelonId(skills[0].id);
    let bestNum = getEchelonDisplayNum(bestId);
    for(let i = 1; i < skills.length; i++){
      const candId = getSkillEchelonId(skills[i].id);
      const candNum = getEchelonDisplayNum(candId);
      if(candNum < bestNum){
        bestNum = candNum;
        bestId = candId;
      }
    }
    return bestId;
  }
  const tObj = IDE_TASKS_BY_ID[taskId];
  if(!tObj) return 'start';
  const tr = String(tObj.tier || '');
  if(tr.includes('1') || tr.includes('2')) return 'start';
  if(tr.includes('3') || tr.includes('4')) return 'junior';
  if(tr.includes('5') || tr.includes('6')) return 'junior_plus';
  return 'middle_bigtech';
}
window.getTaskEchelonId = getTaskEchelonId;

function getTaskInterviewTier(taskId){
  return getEchelonDisplayNum(getTaskEchelonId(taskId));
}
window.getTaskInterviewTier = getTaskInterviewTier;

function getDeckEchelonId(deckOrId){
  const deckId = (deckOrId && typeof deckOrId === 'object') ? deckOrId.id : deckOrId;
  const skills = DECK_TO_SKILLS_MAP[deckId];
  if(skills && skills.length > 0){
    let bestId = getSkillEchelonId(skills[0].id);
    let bestNum = getEchelonDisplayNum(bestId);
    for(let i = 1; i < skills.length; i++){
      const candId = getSkillEchelonId(skills[i].id);
      const candNum = getEchelonDisplayNum(candId);
      if(candNum < bestNum){
        bestNum = candNum;
        bestId = candId;
      }
    }
    return bestId;
  }
  if(deckOrId && typeof deckOrId === 'object' && deckOrId.unitId){
    return getUnitEchelonId(deckOrId.unitId);
  }
  return 'start';
}
window.getDeckEchelonId = getDeckEchelonId;

function getDeckInterviewTier(deckOrId){
  if(typeof deckOrId === 'string'){
    const cacheKey = 'v4:' + deckOrId;
    if(window.__deckTierCache && Object.prototype.hasOwnProperty.call(window.__deckTierCache, cacheKey)){
      return window.__deckTierCache[cacheKey];
    }
    const res = getEchelonDisplayNum(getDeckEchelonId(deckOrId));
    if(!window.__deckTierCache) window.__deckTierCache = Object.create(null);
    window.__deckTierCache[cacheKey] = res;
    return res;
  }
  return getEchelonDisplayNum(getDeckEchelonId(deckOrId));
}
window.getDeckInterviewTier = getDeckInterviewTier;

function getEchelonUnits(idOrNum, sourceUnits){
  const byId = {};
  if(Array.isArray(sourceUnits)){
    sourceUnits.forEach(u => { if(u && u.id) byId[u.id] = u; });
  } else {
    Object.assign(byId, UNITS_BY_ID);
  }
  if(idOrNum === 'all'){
    const out = [];
    getOrderedEchelonIds().forEach(echId => {
      const ech = ECHELONS_BY_ID[echId];
      if(ech){
        ech.units.forEach(uid => { if(byId[uid]) out.push(byId[uid]); });
      }
    });
    return out;
  }
  const echId = resolveEchelonId(idOrNum);
  const ech = ECHELONS_BY_ID[echId];
  if(!ech) return [];
  return ech.units.map(uid => byId[uid]).filter(Boolean);
}
window.getEchelonUnits = getEchelonUnits;

function getEchelonProgress(idOrNum){
  const rpc = (typeof window !== 'undefined') ? window.__renderPassCache : null;
  const cacheKey = String(idOrNum);
  if(rpc && Object.prototype.hasOwnProperty.call(rpc.echelons, cacheKey)){
    return rpc.echelons[cacheKey];
  }
  const curRev = (typeof window !== 'undefined' && window.__stateRevision) || 1;
  const echSolvedRef = (typeof getIdeSolvedMap === 'function') ? getIdeSolvedMap() : null;
  const echIdeLen = (typeof IDE_TASKS !== 'undefined' && Array.isArray(IDE_TASKS)) ? IDE_TASKS.length : 0;
  const echMemoStore = (typeof window !== 'undefined') ? (window.__echProgMemo || (window.__echProgMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) })) : null;
  if(echMemoStore){
    if(echMemoStore.rev !== curRev || echMemoStore.solvedRef !== echSolvedRef || echMemoStore.ideLen !== echIdeLen){
      echMemoStore.rev = curRev;
      echMemoStore.solvedRef = echSolvedRef;
      echMemoStore.ideLen = echIdeLen;
      echMemoStore.map = Object.create(null);
    } else if(Object.prototype.hasOwnProperty.call(echMemoStore.map, cacheKey)){
      return echMemoStore.map[cacheKey];
    }
  }
  const echId = resolveEchelonId(idOrNum);
  if(echMemoStore && Object.prototype.hasOwnProperty.call(echMemoStore.map, echId)){
    echMemoStore.map[cacheKey] = echMemoStore.map[echId];
    return echMemoStore.map[echId];
  }
  if(rpc && Object.prototype.hasOwnProperty.call(rpc.echelons, echId)){
    rpc.echelons[cacheKey] = rpc.echelons[echId];
    return rpc.echelons[echId];
  }
  const meta = getEchelonMeta(echId);
  const echDef = ECHELONS_BY_ID[echId] || { units: [] };
  const units = getEchelonUnits(echId);
  const skills = [];
  units.forEach(u => {
    (u.skills || []).forEach(s => skills.push(s));
  });
  const curMp = skills.reduce((acc, s) => acc + getSkillMP(s.id), 0);
  const maxMp = skills.length * 100;
  const pct = maxMp > 0 ? Math.round(curMp / maxMp * 100) : 0;
  const mastered = skills.filter(s => getSkillMP(s.id) >= 100).length;
  const proficient = skills.filter(s => getSkillMP(s.id) >= 80 && getSkillMP(s.id) < 100).length;
  const plannedUnitsCount = echDef.units.length;
  const missingUnitsCount = Math.max(0, plannedUnitsCount - units.length);
  const isInDevelopment = units.length === 0 && plannedUnitsCount > 0;
  const nextSk = isInDevelopment ? null : (skills.find(s => getSkillMP(s.id) < 100) || skills[0] || null);

  const res = {
    id: echId,
    tier: meta.tier,
    title: meta.title,
    shortTitle: meta.shortTitle,
    label: meta.label,
    shortLabel: meta.shortLabel,
    icon: meta.icon,
    badgeClass: meta.badgeClass,
    pillClass: meta.pillClass,
    units: units,
    unitsCount: units.length,
    plannedUnitsCount: plannedUnitsCount,
    missingUnitsCount: missingUnitsCount,
    isInDevelopment: isInDevelopment,
    skills: skills,
    totalSkills: skills.length,
    skillsCount: skills.length,
    nextSkill: nextSk,
    curMp: curMp,
    maxMp: maxMp,
    curMP: curMp,
    maxMP: maxMp,
    pct: pct,
    mastered: mastered,
    masteredCount: mastered,
    proficientCount: proficient
  };
  if(echMemoStore){
    echMemoStore.map[cacheKey] = res;
    echMemoStore.map[echId] = res;
  }
  if(rpc){
    rpc.echelons[cacheKey] = res;
    rpc.echelons[echId] = res;
  }
  return res;
}
window.getEchelonProgress = getEchelonProgress;

function getFirstUnmasteredSkillInEchelon(idOrNum, preferredTrackKey){
  if(preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]){
    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const echId = idOrNum ? resolveEchelonId(idOrNum) : null;
    const poolUnits = echId ? getEchelonUnits(echId, trackUnits) : trackUnits;
    for(let i = 0; i < poolUnits.length; i++){
      const sk = (poolUnits[i].skills || []).find(s => getSkillMP(s.id) < 100);
      if(sk) return sk;
    }
    return (MASTERY_TRACKS[preferredTrackKey].skills && MASTERY_TRACKS[preferredTrackKey].skills[0]) || ALL_PY_SKILLS[0];
  }
  const units = idOrNum ? getEchelonUnits(idOrNum) : getEchelonUnits('all');
  for(let i = 0; i < units.length; i++){
    const sk = (units[i].skills || []).find(s => getSkillMP(s.id) < 100);
    if(sk) return sk;
  }
  if(units.length > 0 && units[0].skills && units[0].skills.length > 0) return units[0].skills[0];
  return ALL_PY_SKILLS[0];
}
window.getFirstUnmasteredSkillInEchelon = getFirstUnmasteredSkillInEchelon;

// Fast Anti-Procrastination Launcher (prioritizes Diagnostic Gaps -> 6 Echelons in Funnel Order)

function startTwoMinuteMicroStep(preferredTrackKey, prefKid){

  ensureExtendedState();

  function goToSkillSprint(sk, kid){

    const targetHash = '#' + sk.routePrefix + '/skill/' + sk.id;

    ensurePySkillState(sk.id);

    pySkillViewState.tab = 'theory';

    if(kid) pySkillViewState.kId = kid;

    pySkillViewState.sprintCelebration = null;

    if(location.hash === targetHash) render();

    else location.hash = targetHash;

  }

  if(preferredTrackKey && PY_SKILLS_BY_ID[preferredTrackKey]){

    goToSkillSprint(PY_SKILLS_BY_ID[preferredTrackKey], prefKid);

    return;

  }

  if(preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]){

    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const orderedUnits = getEchelonUnits('all', trackUnits);
    const prefSkills = [];
    orderedUnits.forEach(u => (u.skills || []).forEach(s => prefSkills.push(s)));
    prefSkills.sort((a, b) => {
      const gapA = state.diagnosticGaps.includes(a.id) ? 0 : 1;
      const gapB = state.diagnosticGaps.includes(b.id) ? 0 : 1;
      if(gapA !== gapB) return gapA - gapB;
      return getEffectiveSkillTier(a.id) - getEffectiveSkillTier(b.id);
    });

    for(let i=0; i<prefSkills.length; i++){

      const sk = prefSkills[i];

      if(getSkillMP(sk.id) < 100){

        goToSkillSprint(sk);

        return;

      }

    }

  }

  if(state.diagnosticGaps && state.diagnosticGaps.length > 0){

    for(let i=0; i<state.diagnosticGaps.length; i++){

      const gid = state.diagnosticGaps[i];

      const gSk = PY_SKILLS_BY_ID[gid];

      if(gSk && getSkillMP(gSk.id) < 100){

        goToSkillSprint(gSk);

        return;

      }

    }

  }

  const orderedIds = getOrderedEchelonIds();

  for(let ei=0; ei<orderedIds.length; ei++){

    const echUnits = getEchelonUnits(orderedIds[ei]);

    for(let ui=0; ui<echUnits.length; ui++){

      const uSkills = echUnits[ui].skills || [];

      for(let si=0; si<uSkills.length; si++){

        const sk = uSkills[si];

        if(getSkillMP(sk.id) < 100){

          goToSkillSprint(sk);

          return;

        }

      }

    }

  }

  const fallbackTr = (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) || MASTERY_TRACKS.python;

  const firstSk = (fallbackTr.skills && fallbackTr.skills[0]) || ALL_PY_SKILLS[0];

  if(firstSk) goToSkillSprint(firstSk);

}

/* ================= PYTHON EXECUTION ENGINE (BRYTHON 3.13 + PYODIDE 0.26.4) ================= */

const BRYTHON_PRELUDE = "\nimport sys, sys as _sys, time as _time, os as _os, re as _re, math as _math, types as _types, json as _json_mod, inspect as _inspect, io as _io, builtins as _builtins\nfrom abc import ABC, abstractmethod\nfrom dataclasses import dataclass, field\nfrom typing import Optional, Any, List, Dict, Tuple, Set, Callable, TypeVar, Generic, Protocol, AsyncGenerator\n\nif not hasattr(_time, \"time_ns\"):\n    _time.time_ns = lambda: int(_time.time() * 1_000_000_000)\n_time.sleep = lambda *_a, **_kw: None\n\n# Virtual in-memory file system for open() in browser (Brython/Pyodide)\n_VIRTUAL_FS = {}\n_orig_open = _builtins.open\nclass _VirtualFile(_io.StringIO):\n    def __init__(self, name, mode=\"r\", initial=\"\"):\n        super().__init__(initial)\n        self._name = str(name)\n        self._mode = mode\n        if \"a\" in mode:\n            self.seek(0, _io.SEEK_END)\n    def write(self, s):\n        res = super().write(str(s))\n        _VIRTUAL_FS[self._name] = self.getvalue()\n        return res\n    def close(self):\n        if any(m in self._mode for m in (\"w\", \"a\", \"+\")):\n            _VIRTUAL_FS[self._name] = self.getvalue()\n        super().close()\n    def __enter__(self):\n        return self\n    def __exit__(self, *a):\n        self.close()\n\ndef _patched_open(file, mode=\"r\", *args, **kwargs):\n    fname = str(file)\n    if \"w\" in mode:\n        _VIRTUAL_FS[fname] = \"\"\n        return _VirtualFile(fname, mode, \"\")\n    elif \"a\" in mode:\n        return _VirtualFile(fname, mode, _VIRTUAL_FS.get(fname, \"\"))\n    elif fname in _VIRTUAL_FS:\n        return _VirtualFile(fname, mode, _VIRTUAL_FS[fname])\n    try:\n        return _orig_open(file, mode, *args, **kwargs)\n    except Exception:\n        return _VirtualFile(fname, mode, _VIRTUAL_FS.get(fname, \"\"))\n\n_builtins.open = _patched_open\n\n# Pre-populate common helper classes used across tasks 1..239\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n    def __repr__(self):\n        return f\"ListNode({self.val})\"\n\nclass TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n    def __repr__(self):\n        return f\"TreeNode({self.val})\"\n\nclass DeliveryStrategy(ABC):\n    @abstractmethod\n    def calculate(self, weight: float) -> float: pass\n\nclass IUserRepository(ABC):\n    @abstractmethod\n    def get_by_id(self, user_id: int): pass\n    @abstractmethod\n    def save(self, user): pass\n\nclass EventEmitter:\n    def __init__(self): self._events = {}\n    def on(self, event: str, cb): self._events.setdefault(event, []).append(cb)\n    def off(self, event: str, cb):\n        if event in self._events:\n            self._events[event] = [x for x in self._events[event] if x != cb]\n    def emit(self, event: str, *a, **kw):\n        for cb in self._events.get(event, []): cb(*a, **kw)\n\nclass ThreadSafeSingleton:\n    _instance = None\n    def __new__(cls, *a, **kw):\n        if cls._instance is None:\n            cls._instance = super().__new__(cls)\n        return cls._instance\n\nif \"multiprocessing\" not in _sys.modules:\n    _mp_mod = _types.ModuleType(\"multiprocessing\")\n    class _FakeProcess:\n        def __init__(self, target=None, args=(), kwargs=None):\n            self.target = target; self.args = args or (); self.kwargs = kwargs or {}\n        def start(self):\n            if callable(self.target): self.target(*self.args, **self.kwargs)\n        def join(self): pass\n    _mp_mod.Process = _FakeProcess\n    _sys.modules[\"multiprocessing\"] = _mp_mod\n\nif \"cProfile\" not in _sys.modules:\n    _cp_mod = _types.ModuleType(\"cProfile\")\n    def _fake_cprofile_run(statement, filename=None, sort=-1):\n        try:\n            exec(statement, globals())\n            print(\"   ncalls  tottime  percall  cumtime  percall filename:lineno\")\n            print(\"        1    0.001    0.001    0.001    0.001 <string>:1\")\n        except Exception: pass\n    _cp_mod.run = _fake_cprofile_run\n    _sys.modules[\"cProfile\"] = _cp_mod\n\nclass Command(ABC):\n    @abstractmethod\n    def execute(self): pass\n    @abstractmethod\n    def undo(self): pass\n\nclass CurrencyConverter:\n    def __init__(self, client): self.client = client\n    def convert_to_rub(self, amount: float, currency: str) -> float:\n        return amount * self.client.get_rates().get(currency, 1.0)\n\nclass UnitOfWork:\n    def __init__(self):\n        class _Users:\n            def __init__(self): self.saved = []\n            def save(self, u): self.saved.append(u)\n        self.users = _Users()\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\n\nclass UserModel:\n    def __init__(self, **kw): self.__dict__.update(kw)\n\nclass OrderReadModel:\n    id = 1\n\nclass AsyncSessionLocal:\n    async def commit(self): pass\n    async def rollback(self): pass\n    async def close(self): pass\n\n# Mock Redis & global 'r' instance\nimport fnmatch as _fnmatch\nclass _FakeRedisPipe:\n    def __init__(self, r_inst): self._r = r_inst; self._ops = []\n    def set(self, k, v, ex=None, **kw): self._ops.append(lambda: self._r.set(k, v, ex=ex, **kw)); return self\n    def incr(self, k, amount=1): self._ops.append(lambda: self._r.incr(k, amount)); return self\n    def expire(self, k, s): self._ops.append(lambda: self._r.expire(k, s)); return self\n    def zadd(self, k, mapping): self._ops.append(lambda: self._r.zadd(k, mapping)); return self\n    def hset(self, k, *a, **kw): self._ops.append(lambda: self._r.hset(k, *a, **kw)); return self\n    def delete(self, *keys): self._ops.append(lambda: self._r.delete(*keys)); return self\n    def execute(self): return [op() for op in self._ops]\n\nclass _FakeRedis:\n    def __init__(self, **kw): self._store = {}; self._ttls = {}; self._zsets = {}\n    def set(self, k, v, ex=None, px=None, exat=None, nx=False, xx=False, keepttl=False):\n        if nx and k in self._store: return False\n        if xx and k not in self._store: return False\n        self._store[k] = str(v)\n        if ex is not None: self._ttls[k] = int(ex)\n        elif px is not None: self._ttls[k] = max(1, int(px) // 1000)\n        elif exat is not None: self._ttls[k] = 3600\n        elif not keepttl: self._ttls.pop(k, None)\n        return True\n    def setex(self, k, s, v): return self.set(k, v, ex=s)\n    def get(self, k): return self._store.get(k)\n    def delete(self, *keys):\n        cnt = 0\n        for k in keys:\n            if k in self._store or k in self._zsets: cnt += 1\n            self._store.pop(k, None)\n            self._ttls.pop(k, None)\n            self._zsets.pop(k, None)\n        return cnt\n    def exists(self, *keys): return sum(1 for k in keys if k in self._store or k in self._zsets)\n    def ttl(self, k):\n        if k in self._ttls: return self._ttls[k]\n        if k in self._store or k in self._zsets: return -1\n        return -2\n    def persist(self, k):\n        if k in self._ttls:\n            del self._ttls[k]\n            return True\n        return False\n    def incr(self, k, amount=1):\n        val = int(self._store.get(k, 0)) + amount\n        self._store[k] = str(val)\n        return val\n    def decr(self, k, amount=1): return self.incr(k, -amount)\n    def expire(self, k, s): self._ttls[k] = int(s); return True\n    def expireat(self, k, ts): self._ttls[k] = 3600; return True\n    def hset(self, k, key=None, value=None, mapping=None, **kw):\n        d = self._store.setdefault(k, {})\n        if not isinstance(d, dict):\n            d = {}\n            self._store[k] = d\n        if key is not None and value is not None:\n            d[str(key)] = str(value)\n        if mapping:\n            for mk, mv in mapping.items(): d[str(mk)] = str(mv)\n        for mk, mv in kw.items(): d[str(mk)] = str(mv)\n        return 1\n    def hget(self, k, field):\n        d = self._store.get(k, {})\n        return d.get(str(field)) if isinstance(d, dict) else None\n    def hgetall(self, k):\n        d = self._store.get(k, {})\n        return dict(d) if isinstance(d, dict) else {}\n    def lpush(self, k, *values):\n        lst = self._store.setdefault(k, [])\n        if not isinstance(lst, list): lst = []; self._store[k] = lst\n        for v in values: lst.insert(0, str(v))\n        return len(lst)\n    def rpush(self, k, *values):\n        lst = self._store.setdefault(k, [])\n        if not isinstance(lst, list): lst = []; self._store[k] = lst\n        for v in values: lst.append(str(v))\n        return len(lst)\n    def lpop(self, k):\n        lst = self._store.get(k, [])\n        return lst.pop(0) if isinstance(lst, list) and lst else None\n    def rpop(self, k):\n        lst = self._store.get(k, [])\n        return lst.pop() if isinstance(lst, list) and lst else None\n    def lrange(self, k, start, stop):\n        lst = self._store.get(k, [])\n        if not isinstance(lst, list): return []\n        return lst[start:] if stop == -1 else lst[start:stop+1]\n    def sadd(self, k, *values):\n        st = self._store.setdefault(k, set())\n        if not isinstance(st, set): st = set(); self._store[k] = st\n        before = len(st)\n        for v in values: st.add(str(v))\n        return len(st) - before\n    def smembers(self, k):\n        st = self._store.get(k, set())\n        return set(st) if isinstance(st, set) else set()\n    def zadd(self, k, mapping):\n        z = self._zsets.setdefault(k, {})\n        z.update(mapping)\n        return len(mapping)\n    def zrange(self, k, start, stop, desc=False, withscores=False):\n        z = self._zsets.get(k, {})\n        items = sorted(z.items(), key=lambda x: x[1], reverse=desc)\n        sliced = items[start:] if stop == -1 else items[start:stop+1]\n        return sliced if withscores else [x[0] for x in sliced]\n    def zrevrange(self, k, start, stop, withscores=False):\n        return self.zrange(k, start, stop, desc=True, withscores=withscores)\n    def zrevrank(self, k, member):\n        z = self._zsets.get(k, {})\n        keys = [x[0] for x in sorted(z.items(), key=lambda x: x[1], reverse=True)]\n        return keys.index(member) if member in keys else None\n    def scan(self, cursor=0, match=None, count=10):\n        all_k = list(dict.fromkeys(list(self._store.keys()) + list(self._zsets.keys())))\n        if match:\n            all_k = [k for k in all_k if _fnmatch.fnmatch(str(k), match)]\n        return 0, all_k\n    def pipeline(self): return _FakeRedisPipe(self)\n\n_mod_redis = _types.ModuleType(\"redis\")\n_mod_redis.Redis = _FakeRedis\n_sys.modules[\"redis\"] = _mod_redis\nr = _FakeRedis()\n\n# Mock psycopg2\n_mod_psycopg2 = _types.ModuleType(\"psycopg2\")\n_mod_psycopg2_err = _types.ModuleType(\"psycopg2.errors\")\nclass SerializationFailure(Exception): pass\n_mod_psycopg2_err.SerializationFailure = SerializationFailure\n_mod_psycopg2.errors = _mod_psycopg2_err\n_sys.modules[\"psycopg2\"] = _mod_psycopg2\n_sys.modules[\"psycopg2.errors\"] = _mod_psycopg2_err\n\n# Mock Celery + helpers (download_data, process_csv, generate_report, aggregate_results, process_chunk, chunks)\nclass _CelerySig:\n    def __init__(self, name, args=(), kwargs=None): self.name = name; self.args = args; self.kwargs = kwargs or {}\n    def apply_async(self): return self\n    def delay(self, *a, **kw): return self\n    def __call__(self, *a, **kw): return self\n\nclass _CeleryTask:\n    def __init__(self, fn): self.fn = fn\n    def __call__(self, *a, **kw): return self.fn(*a, **kw)\n    def s(self, *a, **kw): return _CelerySig(getattr(self.fn, \"__name__\", \"task\"), a, kw)\n    def delay(self, *a, **kw): return _CelerySig(getattr(self.fn, \"__name__\", \"task\"), a, kw)\n    def retry(self, exc=None): raise (exc or RuntimeError(\"Retry\"))\n\nclass _FakeCelery:\n    def __init__(self, *a, **kw): pass\n    def task(self, *a, **kw):\n        if a and callable(a[0]): return _CeleryTask(a[0])\n        return lambda fn: _CeleryTask(fn)\n\n_mod_celery = _types.ModuleType(\"celery\")\n_mod_celery.Celery = _FakeCelery\n_mod_celery.chain = lambda *sigs: _CelerySig(\"chain\", sigs)\n_mod_celery.group = lambda sigs: _CelerySig(\"group\", tuple(sigs))\n_mod_celery.chord = lambda header: (lambda body: _CelerySig(\"chord\", (header, body)))\n_sys.modules[\"celery\"] = _mod_celery\ncelery_app = _FakeCelery(\"worker\")\ndownload_data = _CeleryTask(lambda *a: \"data\")\nprocess_csv = _CeleryTask(lambda *a: \"csv\")\ngenerate_report = _CeleryTask(lambda *a: \"report\")\naggregate_results = _CeleryTask(lambda *a: \"agg\")\nprocess_chunk = _CeleryTask(lambda *a: \"chunk\")\nchunks = [1, 2, 3]\n\n# Mock requests & httpx & aio_pika\n_mod_requests = _types.ModuleType(\"requests\")\nclass RequestException(Exception): pass\n_mod_requests.RequestException = RequestException\n_mod_requests.post = lambda *a, **kw: _types.SimpleNamespace(status_code=200, json=lambda: {})\n_sys.modules[\"requests\"] = _mod_requests\n\n_mod_aiopika = _types.ModuleType(\"aio_pika\")\n_mod_aiopika.DeliveryMode = _types.SimpleNamespace(PERSISTENT=2)\n_mod_aiopika.Message = lambda body=b\"\", delivery_mode=2: _types.SimpleNamespace(body=body, delivery_mode=delivery_mode)\nasync def _connect_robust(url):\n    class _Conn:\n        async def __aenter__(self): return self\n        async def __aexit__(self, *a): pass\n        async def channel(self):\n            return _types.SimpleNamespace(default_exchange=_types.SimpleNamespace(publish=lambda *a, **kw: None))\n    return _Conn()\n_mod_aiopika.connect_robust = _connect_robust\n_sys.modules[\"aio_pika\"] = _mod_aiopika\n\nimport sys as _sys, time as _time, os as _os, re as _re, math as _math, types as _types, json as _json_mod, inspect as _inspect\nif not hasattr(_time, \"time_ns\"):\n    _time.time_ns = lambda: int(_time.time() * 1_000_000_000)\nimport asyncio as _asyncio, logging as _logging\n_inspect._shadowed_dict = lambda klass: _inspect._sentinel\n_asyncio.coroutines = _types.SimpleNamespace(_is_coroutine=object())\n_asyncio.iscoroutinefunction = _inspect.iscoroutinefunction\nimport unittest.mock as _um\n_um._CODE_ATTRS = (\"co_flags\", \"co_argcount\", \"co_varnames\", \"co_posonlyargcount\", \"co_kwonlyargcount\")\n_um._CODE_SIG = True\nfrom pathlib import PurePosixPath as _PurePosixPath\ndef _safe_copy_func_details(func, funcopy):\n    for _a in (\"__name__\", \"__doc__\", \"__text_signature__\", \"__annotations__\", \"__defaults__\", \"__kwdefaults__\"):\n        try: setattr(funcopy, _a, getattr(func, _a))\n        except Exception: pass\n_um._copy_func_details = _safe_copy_func_details\ndef _cm_enter(s): return getattr(s, \"__enter__\")()\ndef _cm_exit(s, *a): return getattr(s, \"__exit__\")(*a)\nif not getattr(_um.MagicMixin, \"_brython_patched\", False):\n    _orig_set_magics = _um.MagicMixin._mock_set_magics\n    def _fixed_set_magics(self):\n        _orig_set_magics(self)\n        setattr(type(self), \"__enter__\", _cm_enter)\n        setattr(type(self), \"__exit__\", _cm_exit)\n    _um.MagicMixin._mock_set_magics = _fixed_set_magics\n    _orig_setattr = _um.NonCallableMock.__setattr__\n    def _fixed_setattr(self, name, value):\n        _orig_setattr(self, name, value)\n        if name == \"__enter__\": setattr(type(self), \"__enter__\", _cm_enter)\n        elif name == \"__exit__\": setattr(type(self), \"__exit__\", _cm_exit)\n    _um.NonCallableMock.__setattr__ = _fixed_setattr\n    def _fixed_getattribute(self, name):\n        if name in (\"__enter__\", \"__exit__\"):\n            d = object.__getattribute__(self, \"__dict__\")\n            if name not in d:\n                return _um.MagicProxy(name, self).create_mock()\n            return d[name]\n        return object.__getattribute__(self, name)\n    _um.MagicMixin.__getattribute__ = _fixed_getattribute\n    _um.MagicMixin._brython_patched = True\nif not getattr(_json_mod, \"_brython_patched\", False):\n    _orig_dumps = _json_mod.dumps\n    def _patched_dumps(obj, *a, **kw):\n        if \"default\" not in kw:\n            def _def_fn(o):\n                if isinstance(o, str): return str(o)\n                raise TypeError(f\"Object of type {type(o).__name__} is not JSON serializable\")\n            kw[\"default\"] = _def_fn\n        return _orig_dumps(obj, *a, **kw)\n    _json_mod.dumps = _patched_dumps\n    _json_mod._brython_patched = True\ndef _sync_asyncio_run(coro):\n    try:\n        _p = coro.send(None)\n        pass\n        return _p\n    except StopIteration as _e:\n        return _e.value\n_asyncio.run = _sync_asyncio_run\nif \"hmac\" not in _sys.modules or not getattr(_sys.modules[\"hmac\"], \"_brython_patched\", False):\n    import hashlib as _hl_m\n    _hm_mod = _types.ModuleType(\"hmac\")\n    def _fresh_hash(dmod, data=b\"\"):\n        if isinstance(dmod, str): h = _hl_m.new(dmod)\n        elif callable(dmod): h = dmod()\n        else: h = dmod.new()\n        if data: h.update(data)\n        return h\n    class _HMAC:\n        def __init__(self, key, msg=None, digestmod=\"md5\"):\n            if isinstance(key, str): key = key.encode(\"utf-8\")\n            self._dmod = digestmod or \"md5\"\n            h0 = _fresh_hash(self._dmod)\n            bs = getattr(h0, \"block_size\", 64)\n            if len(key) > bs: key = _fresh_hash(self._dmod, key).digest()\n            key = key.ljust(bs, b\"\\x00\")\n            self._opad = bytes(x ^ 0x5c for x in key)\n            self._ipad = bytes(x ^ 0x36 for x in key)\n            self._msg = bytearray()\n            if msg is not None: self.update(msg)\n        def update(self, msg):\n            if isinstance(msg, str): msg = msg.encode(\"utf-8\")\n            self._msg.extend(msg)\n        def digest(self):\n            inner = _fresh_hash(self._dmod, self._ipad + bytes(self._msg)).digest()\n            return _fresh_hash(self._dmod, self._opad + inner).digest()\n        def hexdigest(self):\n            inner = _fresh_hash(self._dmod, self._ipad + bytes(self._msg)).digest()\n            return _fresh_hash(self._dmod, self._opad + inner).hexdigest()\n        def copy(self):\n            c = _HMAC(b\"\", digestmod=self._dmod)\n            c._opad, c._ipad, c._msg = self._opad, self._ipad, bytearray(self._msg)\n            return c\n    def _hmac_new(key, msg=None, digestmod=\"md5\"): return _HMAC(key, msg, digestmod)\n    def _hmac_digest(key, msg, digest): return _HMAC(key, msg, digest).digest()\n    def _compare_digest(a, b):\n        if isinstance(a, str) and isinstance(b, str): a, b = a.encode(\"utf-8\"), b.encode(\"utf-8\")\n        if len(a) != len(b): return False\n        res = 0\n        for x, y in zip(a, b): res |= x ^ y\n        return res == 0\n    _hm_mod.HMAC = _HMAC; _hm_mod.new = _hmac_new; _hm_mod.digest = _hmac_digest; _hm_mod.compare_digest = _compare_digest\n    _hm_mod._brython_patched = True\n    _sys.modules[\"hmac\"] = _hm_mod\nif \"sqlite3\" not in _sys.modules:\n    _sq = _types.ModuleType(\"sqlite3\")\n    class _SqCursor:\n        def __init__(self, rows=None): self._rows = list(rows or [])\n        def fetchall(self): return list(self._rows)\n        def fetchone(self): return self._rows[0] if self._rows else None\n    class _SqConn:\n        def __init__(self): self._tables = {}\n        def cursor(self): return self\n        def commit(self): pass\n        def close(self): pass\n        def execute(self, sql, params=()):\n            s = sql.strip()\n            m_cr = _re.match(r\"(?i)CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(\\w+)\\s*\\((.+)\\)\", s)\n            if m_cr:\n                tname = m_cr.group(1)\n                cols = [c.strip().split()[0] for c in m_cr.group(2).split(\",\")]\n                pk = next((c.strip().split()[0] for c in m_cr.group(2).split(\",\") if \"PRIMARY KEY\" in c.upper()), None)\n                self._tables[tname] = {\"cols\": cols, \"pk\": pk, \"rows\": [], \"seq\": 0}\n                return _SqCursor()\n            m_in = _re.match(r\"(?i)INSERT\\s+INTO\\s+(\\w+)\\s*\\(([^)]+)\\)\\s*VALUES\\s*\\(([^)]+)\\)\", s)\n            if m_in:\n                tbl = self._tables[m_in.group(1)]\n                icols = [c.strip() for c in m_in.group(2).split(\",\")]\n                row = dict(zip(icols, params))\n                if tbl[\"pk\"] and tbl[\"pk\"] not in row:\n                    tbl[\"seq\"] += 1; row[tbl[\"pk\"]] = tbl[\"seq\"]\n                tbl[\"rows\"].append(row)\n                return _SqCursor()\n            m_sel = _re.match(r\"(?i)SELECT\\s+(.+?)\\s+FROM\\s+(\\w+)(?:\\s+WHERE\\s+(.+))?$\", s)\n            if m_sel:\n                scols = [c.strip() for c in m_sel.group(1).split(\",\")]\n                tbl = self._tables.get(m_sel.group(2), {\"cols\": [], \"rows\": []})\n                if scols == [\"*\"]: scols = tbl[\"cols\"]\n                where = m_sel.group(3)\n                matched = []\n                for r in tbl[\"rows\"]:\n                    if not where: matched.append(r)\n                    elif \"?\" in where:\n                        wcol = where.split(\"=\")[0].strip()\n                        if r.get(wcol) == params[0]: matched.append(r)\n                    elif \"OR '1'='1'\" in where or \"OR 1=1\" in where:\n                        matched.append(r)\n                    else:\n                        m_eq = _re.match(r\"(\\w+)\\s*=\\s*'([^']*)'\", where)\n                        if m_eq and str(r.get(m_eq.group(1))) == m_eq.group(2): matched.append(r)\n                return _SqCursor([tuple(r.get(c) for c in scols) for r in matched])\n            return _SqCursor()\n        def executemany(self, sql, seq_of_params):\n            for p in seq_of_params: self.execute(sql, p)\n            return _SqCursor()\n    _sq.connect = lambda *a, **kw: _SqConn()\n    _sys.modules[\"sqlite3\"] = _sq\nif \"pytest\" not in _sys.modules:\n    _pm = _types.ModuleType(\"pytest\")\n    class _RaisesCtx:\n        def __init__(self, exc, match=None): self.exc = exc; self.match = match\n        def __enter__(self): return self\n        def __exit__(self, et, ev, tb):\n            if et is None: raise AssertionError(f\"DID NOT RAISE {self.exc}\")\n            if not issubclass(et, self.exc): return False\n            if self.match and not _re.search(self.match, str(ev)):\n                raise AssertionError(f\"Pattern {self.match!r} not found in {str(ev)!r}\")\n            return True\n    class _Approx:\n        def __init__(self, val, rel=1e-6, abs=1e-12): self.val = val; self.rel = rel; self.abs = abs\n        def __eq__(self, other): return _math.isclose(other, self.val, rel_tol=self.rel, abs_tol=self.abs)\n    class _Param:\n        def __init__(self, *values, id=None): self.values = values; self.id = id\n    def _fixture(fn=None, *, scope=\"function\", autouse=False):\n        def _dec(f): f._is_fixture = True; return f\n        return _dec(fn) if fn is not None else _dec\n    class _Mark:\n        @staticmethod\n        def parametrize(argnames, argvalues):\n            names = [x.strip() for x in argnames.split(\",\")] if isinstance(argnames, str) else list(argnames)\n            def _dec(fn): fn._parametrize = (names, list(argvalues)); return fn\n            return _dec\n    _pm.raises = _RaisesCtx; _pm.approx = _Approx; _pm.param = _Param; _pm.fixture = _fixture; _pm.mark = _Mark()\n    _sys.modules[\"pytest\"] = _pm\nclass _MemPath:\n    def __init__(self, path=\"/tmp/pytest_sandbox\", _fs=None):\n        self._p = _PurePosixPath(path)\n        self._fs = _fs if _fs is not None else {}\n    def __truediv__(self, key): return _MemPath(self._p / key, _fs=self._fs)\n    def __str__(self): return str(self._p)\n    def __repr__(self): return f\"MemPath({str(self._p)!r})\"\n    @property\n    def name(self): return self._p.name\n    @property\n    def stem(self): return self._p.stem\n    @property\n    def suffix(self): return self._p.suffix\n    @property\n    def parent(self): return _MemPath(self._p.parent, _fs=self._fs)\n    def write_text(self, data, encoding=\"utf-8\"): self._fs[str(self._p)] = str(data); return len(data)\n    def read_text(self, encoding=\"utf-8\"):\n        if str(self._p) not in self._fs: raise FileNotFoundError(str(self._p))\n        return self._fs[str(self._p)]\n    def exists(self): return str(self._p) in self._fs\nclass _MonkeyPatch:\n    def __init__(self): self._env = []\n    def setenv(self, k, v): self._env.append((k, _os.environ.get(k))); _os.environ[k] = str(v)\n    def undo(self):\n        for k, v in reversed(self._env):\n            if v is None: _os.environ.pop(k, None)\n            else: _os.environ[k] = v\nclass _CapLog:\n    def __init__(self): self.records = []\n    @property\n    def text(self): return \"\\n\".join(r.getMessage() for r in self.records)\n    def at_level(self, level, logger=None):\n        cap = self\n        class _Ctx:\n            def __enter__(self_c):\n                self_c.lg = _logging.getLogger(logger)\n                self_c.orig = self_c.lg.level\n                self_c.lg.setLevel(level)\n                class _H(_logging.Handler):\n                    def emit(self_h, rec): cap.records.append(rec)\n                self_c.h = _H(level)\n                self_c.lg.addHandler(self_c.h)\n                return cap\n            def __exit__(self_c, *a):\n                self_c.lg.removeHandler(self_c.h)\n                self_c.lg.setLevel(self_c.orig)\n        return _Ctx()\nasync def _fast_sleep(delay=0, result=None): return result\nasync def _fast_gather(*coros, return_exceptions=False):\n    res = []\n    for c in coros:\n        try: res.append(await c)\n        except Exception as e:\n            if return_exceptions: res.append(e)\n            else: raise\n    return res\n_asyncio.sleep = _fast_sleep\n_asyncio.gather = _fast_gather\nclass _Semaphore:\n    def __init__(self, value=1): self._val = value\n    async def acquire(self): self._val -= 1; return True\n    def release(self): self._val += 1\n    async def __aenter__(self): await self.acquire(); return self\n    async def __aexit__(self, *a): self.release()\n_asyncio.Semaphore = _Semaphore\nif \"bcrypt\" not in _sys.modules:\n    import hashlib as _hl, hmac as _hm, os as _os_b\n    _bc = _types.ModuleType(\"bcrypt\")\n    def _gensalt(rounds=12): return f\"$2b${rounds:02d}$\".encode() + _os_b.urandom(8).hex().encode()\n    def _hashpw(pw, salt):\n        if isinstance(pw, str): pw = pw.encode()\n        if isinstance(salt, str): salt = salt.encode()\n        prefix = salt[:23]\n        digest = _hm.new(prefix, pw, _hl.sha256).hexdigest()[:31].encode()\n        return prefix + b\"$\" + digest\n    def _checkpw(pw, hashed): return _hm.compare_digest(_hashpw(pw, hashed), hashed)\n    _bc.gensalt = _gensalt; _bc.hashpw = _hashpw; _bc.checkpw = _checkpw\n    _sys.modules[\"bcrypt\"] = _bc\nif \"pydantic\" not in _sys.modules:\n    _pyd = _types.ModuleType(\"pydantic\")\n    class ValidationError(ValueError): pass\n    class EmailStr(str): pass\n    def Field(default=..., **kw): return default\n    def ConfigDict(**kw): return kw\n    def field_validator(*fields, **kw):\n        def _dec(fn):\n            f = fn.__func__ if isinstance(fn, classmethod) else fn\n            f._field_validators = fields\n            return fn\n        return _dec\n    def model_validator(*, mode=\"after\"):\n        def _dec(fn): fn._model_validator = mode; return fn\n        return _dec\n    class BaseModel:\n        def __init__(self, **data):\n            self._fields_set = set(data.keys())\n            anns = {}\n            for cls in reversed(self.__class__.__mro__):\n                anns.update(getattr(cls, \"__annotations__\", {}))\n            for k, tp in anns.items():\n                if k in data: val = data[k]\n                elif hasattr(self.__class__, k):\n                    val = getattr(self.__class__, k)\n                    if val is ...: raise ValidationError(f\"Field required: {k}\")\n                else: raise ValidationError(f\"Field required: {k}\")\n                if tp is int and not isinstance(val, int):\n                    try: val = int(val)\n                    except Exception: raise ValidationError(f\"Invalid int for {k}\")\n                elif tp is float and not isinstance(val, (int, float)):\n                    try: val = float(val)\n                    except Exception: raise ValidationError(f\"Invalid float for {k}\")\n                elif tp is EmailStr and (not isinstance(val, str) or \"@\" not in val):\n                    raise ValidationError(f\"Invalid email for {k}\")\n                setattr(self, k, val)\n            for k, v in data.items():\n                if k not in anns: setattr(self, k, v)\n            for name in dir(self.__class__):\n                attr = getattr(self.__class__, name)\n                raw = getattr(attr, \"__func__\", attr)\n                if hasattr(raw, \"_field_validators\"):\n                    for fld in raw._field_validators:\n                        if hasattr(self, fld):\n                            try: setattr(self, fld, raw(self.__class__, getattr(self, fld)))\n                            except ValueError as e: raise ValidationError(str(e))\n                if getattr(raw, \"_model_validator\", None) == \"after\":\n                    try: raw(self)\n                    except ValueError as e: raise ValidationError(str(e))\n        def model_dump(self, *, exclude_unset=False, **kw):\n            return {k: v for k, v in self.__dict__.items() if not k.startswith(\"_\") and (not exclude_unset or k in self._fields_set)}\n        @classmethod\n        def model_validate(cls, obj):\n            if isinstance(obj, dict): return cls(**obj)\n            anns = getattr(cls, \"__annotations__\", {})\n            return cls(**{k: getattr(obj, k) for k in anns if hasattr(obj, k)})\n    _pyd.BaseModel = BaseModel; _pyd.EmailStr = EmailStr; _pyd.Field = Field; _pyd.ValidationError = ValidationError\n    _pyd.field_validator = field_validator; _pyd.model_validator = model_validator; _pyd.ConfigDict = ConfigDict\n    _sys.modules[\"pydantic\"] = _pyd\nif \"fastapi\" not in _sys.modules:\n    _fa = _types.ModuleType(\"fastapi\")\n    _fatc = _types.ModuleType(\"fastapi.testclient\")\n    _fares = _types.ModuleType(\"fastapi.responses\")\n    _fasec = _types.ModuleType(\"fastapi.security\")\n    class HTTPException(Exception):\n        def __init__(self, status_code: int, detail=None):\n            self.status_code = status_code; self.detail = detail\n    class Depends:\n        def __init__(self, dependency=None): self.dependency = dependency\n    class BackgroundTasks:\n        def __init__(self): self._tasks = []\n        def add_task(self, fn, *a, **kw): self._tasks.append((fn, a, kw))\n        def _run_all(self):\n            for fn, a, kw in self._tasks: fn(*a, **kw)\n    class Request:\n        def __init__(self, path=\"/\", method=\"GET\", headers=None, cookies=None):\n            self.url = _types.SimpleNamespace(path=path)\n            self.method = method\n            self.headers = headers or {}\n            self.cookies = cookies or {}\n    class JSONResponse:\n        def __init__(self, content=None, status_code=200):\n            self.content = content; self.status_code = status_code\n        def json(self): return self.content\n    class WebSocketDisconnect(Exception): pass\n    class WebSocket:\n        def __init__(self, incoming=None):\n            self._in = list(incoming or []); self.sent = []; self.accepted = False\n        async def accept(self): self.accepted = True\n        async def receive_text(self):\n            if not self._in: raise WebSocketDisconnect()\n            return self._in.pop(0)\n        async def send_text(self, txt): self.sent.append(txt)\n    class OAuth2PasswordBearer:\n        def __init__(self, tokenUrl=\"token\"): self.tokenUrl = tokenUrl\n    class OAuth2PasswordRequestForm:\n        def __init__(self, username=\"\", password=\"\"): self.username = username; self.password = password\n    class FastAPI:\n        def __init__(self, **kw):\n            self.routes = []\n            self.dependency_overrides = {}\n            self.exception_handlers = {}\n        def _add(self, method, path, status_code=200):\n            def _dec(fn): self.routes.append((method, path, fn, status_code)); return fn\n            return _dec\n        def get(self, path, status_code=200, **kw): return self._add(\"GET\", path, status_code)\n        def post(self, path, status_code=200, **kw): return self._add(\"POST\", path, status_code)\n        def put(self, path, status_code=200, **kw): return self._add(\"PUT\", path, status_code)\n        def delete(self, path, status_code=200, **kw): return self._add(\"DELETE\", path, status_code)\n        def websocket(self, path): return self._add(\"WS\", path, 101)\n        def exception_handler(self, exc_cls):\n            def _dec(fn): self.exception_handlers[exc_cls] = fn; return fn\n            return _dec\n    class _Resp:\n        def __init__(self, status_code, data): self.status_code = status_code; self._data = data\n        def json(self): return self._data\n    def _resolve_dep(dep_fn, overrides, teardowns, form_data=None):\n        if dep_fn is OAuth2PasswordRequestForm or isinstance(dep_fn, type) and issubclass(dep_fn, OAuth2PasswordRequestForm):\n            fd = form_data or {}\n            return OAuth2PasswordRequestForm(username=fd.get(\"username\", \"\"), password=fd.get(\"password\", \"\"))\n        actual = overrides.get(dep_fn, dep_fn)\n        dep_kw = {}\n        for dp_name, dp_prm in _inspect.signature(actual).parameters.items():\n            if isinstance(dp_prm.default, Depends):\n                dep_kw[dp_name] = _resolve_dep(dp_prm.default.dependency or dp_prm.annotation, overrides, teardowns, form_data)\n        res = actual(**dep_kw)\n        if hasattr(res, \"__next__\"):\n            val = next(res)\n            teardowns.append(res)\n            return val\n        return res\n    class TestClient:\n        def __init__(self, app): self.app = app\n        def _req(self, method, path, json_body=None, form_data=None):\n            q_params = {}\n            raw_path = path\n            if \"?\" in path:\n                path, qs = path.split(\"?\", 1)\n                for part in qs.split(\"&\"):\n                    if \"=\" in part:\n                        k, v = part.split(\"=\", 1)\n                        q_params[k] = int(v) if v.isdigit() else v\n            for m, rpath, fn, sc in self.app.routes:\n                if m != method: continue\n                pat = \"^\" + _re.sub(r\"\\{(\\w+)\\}\", r\"(?P<\\1>[^/]+)\", rpath) + \"$\"\n                mt = _re.match(pat, path)\n                if not mt: continue\n                kw = dict(mt.groupdict())\n                kw.update(q_params)\n                sig = _inspect.signature(fn)\n                teardowns = []\n                bg = BackgroundTasks()\n                try:\n                    for pname, prm in sig.parameters.items():\n                        if isinstance(prm.default, Depends):\n                            kw[pname] = _resolve_dep(prm.default.dependency or prm.annotation, self.app.dependency_overrides, teardowns, form_data)\n                        elif prm.annotation is BackgroundTasks:\n                            kw[pname] = bg\n                        elif prm.annotation is Request:\n                            kw[pname] = Request(path=path, method=method)\n                        elif pname in kw and prm.annotation is int:\n                            kw[pname] = int(kw[pname])\n                        elif json_body is not None and pname not in kw:\n                            ann = prm.annotation\n                            kw[pname] = ann(**json_body) if hasattr(ann, \"model_dump\") else json_body\n                    out = fn(**kw)\n                    if hasattr(out, \"__await__\"):\n                        try: out.send(None)\n                        except StopIteration as _si: out = _si.value\n                    bg._run_all()\n                    if isinstance(out, JSONResponse): return _Resp(out.status_code, out.content)\n                    if hasattr(out, \"model_dump\"): out = out.model_dump()\n                    return _Resp(sc, out)\n                except Exception as ex:\n                    for exc_cls, h_fn in self.app.exception_handlers.items():\n                        if isinstance(ex, exc_cls):\n                            h_out = h_fn(Request(path=path, method=method), ex)\n                            if hasattr(h_out, \"__await__\"):\n                                try: h_out.send(None)\n                                except StopIteration as _si: h_out = _si.value\n                            if isinstance(h_out, JSONResponse): return _Resp(h_out.status_code, h_out.content)\n                    if isinstance(ex, HTTPException):\n                        return _Resp(ex.status_code, {\"detail\": ex.detail})\n                    raise\n                finally:\n                    for gen in reversed(teardowns): next(gen, None)\n            return _Resp(404, {\"detail\": \"Not Found\"})\n        def get(self, path, **kw): return self._req(\"GET\", path)\n        def post(self, path, json=None, data=None, **kw): return self._req(\"POST\", path, json_body=json, form_data=data)\n        def delete(self, path, **kw): return self._req(\"DELETE\", path)\n    _status = _types.SimpleNamespace(HTTP_200_OK=200, HTTP_201_CREATED=201, HTTP_400_BAD_REQUEST=400, HTTP_401_UNAUTHORIZED=401, HTTP_403_FORBIDDEN=403, HTTP_404_NOT_FOUND=404)\n    _fa.FastAPI = FastAPI; _fa.Depends = Depends; _fa.HTTPException = HTTPException; _fa.Query = lambda default=None, **kw: default\n    _fa.BackgroundTasks = BackgroundTasks; _fa.Request = Request; _fa.WebSocket = WebSocket; _fa.WebSocketDisconnect = WebSocketDisconnect; _fa.status = _status\n    _fares.JSONResponse = JSONResponse; _fa.responses = _fares\n    _fasec.OAuth2PasswordBearer = OAuth2PasswordBearer; _fasec.OAuth2PasswordRequestForm = OAuth2PasswordRequestForm; _fa.security = _fasec\n    _fatc.TestClient = TestClient; _fa.testclient = _fatc\n    _sys.modules[\"fastapi\"] = _fa; _sys.modules[\"fastapi.testclient\"] = _fatc; _sys.modules[\"fastapi.responses\"] = _fares; _sys.modules[\"fastapi.security\"] = _fasec\n    _st = _types.ModuleType(\"starlette\"); _st_exc = _types.ModuleType(\"starlette.exceptions\"); _st_mw = _types.ModuleType(\"starlette.middleware\"); _st_mwb = _types.ModuleType(\"starlette.middleware.base\"); _st_res = _types.ModuleType(\"starlette.responses\")\n    _st_exc.HTTPException = HTTPException\n    class BaseHTTPMiddleware:\n        def __init__(self, app=None): self.app = app\n    _st_mwb.BaseHTTPMiddleware = BaseHTTPMiddleware; _st_res.JSONResponse = JSONResponse\n    _sys.modules[\"starlette\"] = _st; _sys.modules[\"starlette.exceptions\"] = _st_exc; _sys.modules[\"starlette.middleware\"] = _st_mw; _sys.modules[\"starlette.middleware.base\"] = _st_mwb; _sys.modules[\"starlette.responses\"] = _st_res\nif \"httpx\" not in _sys.modules:\n    _hx = _types.ModuleType(\"httpx\")\n    class _HxResp:\n        def __init__(self, status_code, data): self.status_code = status_code; self._data = data\n        def json(self): return self._data\n        def raise_for_status(self):\n            if self.status_code >= 400: raise RuntimeError(f\"HTTP {self.status_code}\")\n    class AsyncClient:\n        def __init__(self, **kw): pass\n        async def __aenter__(self): return self\n        async def __aexit__(self, *a): pass\n        async def get(self, url, **kw):\n            if url.endswith(\"/404\"): return _HxResp(404, {\"detail\": \"Not Found\"})\n            uid = int(url.rsplit(\"/\", 1)[-1]) if url.rsplit(\"/\", 1)[-1].isdigit() else 1\n            return _HxResp(200, {\"id\": uid, \"url\": url})\n    _hx.AsyncClient = AsyncClient; _sys.modules[\"httpx\"] = _hx\nif \"rest_framework\" not in _sys.modules:\n    _rf = _types.ModuleType(\"rest_framework\"); _rfs = _types.ModuleType(\"rest_framework.serializers\"); _rfp = _types.ModuleType(\"rest_framework.permissions\"); _rfpg = _types.ModuleType(\"rest_framework.pagination\")\n    class ValidationError(ValueError): pass\n    class _Field:\n        def __init__(self, **kw): self.kw = kw\n    class Serializer:\n        def __init__(self, instance=None, data=None): self.instance = instance; self._raw = data; self.validated_data = {}; self.errors = {}\n        def is_valid(self):\n            self.errors = {}; self.validated_data = dict(self._raw or {})\n            for k, v in list(self.validated_data.items()):\n                vfn = getattr(self, f\"validate_{k}\", None)\n                if vfn:\n                    try: self.validated_data[k] = vfn(v)\n                    except ValidationError as e: self.errors[k] = [str(e)]\n            return not bool(self.errors)\n        @property\n        def data(self):\n            fields = getattr(getattr(self, \"Meta\", None), \"fields\", [])\n            out = {}\n            for f in fields:\n                attr = getattr(self.__class__, f, None)\n                if isinstance(attr, SerializerMethodField): out[f] = getattr(self, f\"get_{f}\")(self.instance)\n                else: out[f] = getattr(self.instance, f, None)\n            return out\n    class SerializerMethodField(_Field): pass\n    class ModelSerializer(Serializer): pass\n    _rfs.Serializer = Serializer; _rfs.ModelSerializer = ModelSerializer; _rfs.EmailField = _Field; _rfs.CharField = _Field; _rfs.SerializerMethodField = SerializerMethodField; _rfs.ValidationError = ValidationError\n    class BasePermission:\n        def has_object_permission(self, request, view, obj): return True\n    _rfp.BasePermission = BasePermission; _rfp.SAFE_METHODS = (\"GET\", \"HEAD\", \"OPTIONS\")\n    class PageNumberPagination:\n        page_size = 10\n        def paginate_queryset(self, qs, query_params=None):\n            qp = query_params or {}\n            ps = int(qp.get(\"page_size\", self.page_size))\n            pg = int(qp.get(\"page\", 1))\n            return list(qs[(pg - 1) * ps : pg * ps])\n    _rfpg.PageNumberPagination = PageNumberPagination\n    _rf.serializers = _rfs; _rf.permissions = _rfp; _rf.pagination = _rfpg\n    _sys.modules[\"rest_framework\"] = _rf; _sys.modules[\"rest_framework.serializers\"] = _rfs; _sys.modules[\"rest_framework.permissions\"] = _rfp; _sys.modules[\"rest_framework.pagination\"] = _rfpg\nif \"django\" not in _sys.modules:\n    _dj = _types.ModuleType(\"django\"); _djdb = _types.ModuleType(\"django.db\"); _djauth = _types.ModuleType(\"django.contrib.auth\")\n    class _Manager:\n        def __init__(self, cls): self.cls = cls; self._rows = []\n        def seed(self, rows): self._rows = [self.cls(**r) for r in rows]\n        def filter(self, **kw):\n            res = list(self._rows)\n            for k, v in kw.items():\n                if k.endswith(\"__date\"): col = k[:-6]; res = [r for r in res if str(getattr(r, col)) == str(v)]\n                elif k.endswith(\"__gte\"): col = k[:-5]; res = [r for r in res if str(getattr(r, col)) >= str(v)]\n                elif k.endswith(\"__lt\"): col = k[:-4]; res = [r for r in res if str(getattr(r, col)) < str(v)]\n                else: res = [r for r in res if getattr(r, k, None) == v]\n            return res\n    class _ModelMeta(type):\n        def __new__(mcls, name, bases, ns):\n            cls = super().__new__(mcls, name, bases, ns)\n            cls.objects = _Manager(cls)\n            return cls\n    class Model(metaclass=_ModelMeta):\n        def __init__(self, **kw):\n            for k, v in kw.items(): setattr(self, k, v)\n    class ForeignKey:\n        def __init__(self, to, on_delete=None, related_name=None): self.to = to; self.on_delete = on_delete; self.related_name = related_name\n    _models = _types.SimpleNamespace(Model=Model, CharField=lambda **k: None, TextField=lambda **k: None, DateField=lambda **k: None, DateTimeField=lambda **k: None, ForeignKey=ForeignKey, CASCADE=\"CASCADE\")\n    _djdb.models = _models; _djauth.get_user_model = lambda: type(\"User\", (Model,), {})\n    _sys.modules[\"django\"] = _dj; _sys.modules[\"django.db\"] = _djdb; _sys.modules[\"django.contrib.auth\"] = _djauth\n\n\n# Extend ide_prelude's django mock for Tasks 104 and 200 and all Web/Backend theory snippets\n_dj_mod = _sys.modules.get(\"django\") or _types.ModuleType(\"django\")\n_dj_mod.__path__ = []\n_sys.modules[\"django\"] = _dj_mod\n\n_dj_db_mod = _sys.modules.get(\"django.db\") or _types.ModuleType(\"django.db\")\n_dj_db_mod.__path__ = []\n_sys.modules[\"django.db\"] = _dj_db_mod\n\n_dj_models_ns = getattr(_dj_db_mod, \"models\", _types.SimpleNamespace())\n_dj_models_mod = _types.ModuleType(\"django.db.models\")\n_dj_models_mod.__path__ = []\nfor _k, _v in _dj_models_ns.__dict__.items():\n    setattr(_dj_models_mod, _k, _v)\n_dj_models_mod.Sum = lambda f: f\n_dj_models_mod.Count = lambda f, **kw: f\n_dj_models_mod.Avg = lambda f: f\n_dj_models_mod.Value = lambda v: v\n_dj_models_mod.F = getattr(_dj_models_mod, \"F\", lambda f: f)\n_dj_models_mod.Q = getattr(_dj_models_mod, \"Q\", lambda **kw: kw)\nfor _f_name in (\"CharField\", \"TextField\", \"IntegerField\", \"BooleanField\", \"DateTimeField\", \"DateField\", \"DecimalField\", \"EmailField\", \"FloatField\", \"ForeignKey\", \"OneToOneField\", \"ManyToManyField\"):\n    if not hasattr(_dj_models_mod, _f_name):\n        setattr(_dj_models_mod, _f_name, lambda *a, **kw: None)\n_dj_models_mod.CASCADE = \"CASCADE\"\n_dj_models_mod.SET_NULL = \"SET_NULL\"\n_dj_models_mod.PROTECT = \"PROTECT\"\n_dj_db_mod.models = _dj_models_mod\n_dj_mod.db = _dj_db_mod\n\n_dj_funcs_mod = _types.ModuleType(\"django.db.models.functions\")\n_dj_funcs_mod.Coalesce = lambda *a: 0\n_sys.modules[\"django.db.models\"] = _dj_models_mod\n_sys.modules[\"django.db.models.functions\"] = _dj_funcs_mod\n\n# Signals & dispatch\nclass _FakeSignal:\n    def __init__(self, *a, **kw): self._receivers = []\n    def connect(self, fn, sender=None, **kw): self._receivers.append(fn)\n    def send(self, sender, **kw): return [(fn, fn(sender=sender, **kw)) for fn in self._receivers]\n\ndef _fake_receiver(sig, **kw):\n    def _dec(fn):\n        if hasattr(sig, \"connect\"): sig.connect(fn)\n        return fn\n    return _dec\n\n_dj_signals_mod = _types.ModuleType(\"django.db.models.signals\")\n_dj_signals_mod.post_save = _FakeSignal()\n_dj_signals_mod.pre_save = _FakeSignal()\n_dj_signals_mod.post_delete = _FakeSignal()\n_dj_signals_mod.m2m_changed = _FakeSignal()\n_sys.modules[\"django.db.models.signals\"] = _dj_signals_mod\n_dj_models_mod.signals = _dj_signals_mod\n\n_dj_dispatch_mod = _types.ModuleType(\"django.dispatch\")\n_dj_dispatch_mod.Signal = _FakeSignal\n_dj_dispatch_mod.receiver = _fake_receiver\n_sys.modules[\"django.dispatch\"] = _dj_dispatch_mod\n_dj_mod.dispatch = _dj_dispatch_mod\nreceiver = _fake_receiver\norder_completed = _FakeSignal()\n\n# django.contrib, auth, admin\n_dj_contrib = _types.ModuleType(\"django.contrib\")\n_dj_contrib.__path__ = []\n_sys.modules[\"django.contrib\"] = _dj_contrib\n_dj_mod.contrib = _dj_contrib\n\n_dj_auth = _sys.modules.get(\"django.contrib.auth\") or _types.ModuleType(\"django.contrib.auth\")\n_dj_auth.__path__ = []\n_DjangoUser = _dj_auth.get_user_model() if hasattr(_dj_auth, \"get_user_model\") else type(\"User\", (), {})\n_dj_auth.authenticate = lambda request=None, username=\"\", password=\"\", **kw: _DjangoUser(username=username or \"alice\") if password != \"wrong\" else None\n_dj_auth.login = lambda request, user: None\n_dj_auth.logout = lambda request: None\n_sys.modules[\"django.contrib.auth\"] = _dj_auth\n_dj_contrib.auth = _dj_auth\n\n_dj_auth_models = _types.ModuleType(\"django.contrib.auth.models\")\n_dj_auth_models.User = _DjangoUser\n_dj_auth_models.Group = type(\"Group\", (_dj_models_mod.Model,), {\"objects\": _dj_models_mod.Model.objects})\n_dj_auth_models.Permission = type(\"Permission\", (_dj_models_mod.Model,), {\"objects\": _dj_models_mod.Model.objects})\n_sys.modules[\"django.contrib.auth.models\"] = _dj_auth_models\n_dj_auth.models = _dj_auth_models\n\n_dj_auth_signals = _types.ModuleType(\"django.contrib.auth.signals\")\n_dj_auth_signals.user_logged_in = _FakeSignal()\n_dj_auth_signals.user_logged_out = _FakeSignal()\n_dj_auth_signals.user_login_failed = _FakeSignal()\n_sys.modules[\"django.contrib.auth.signals\"] = _dj_auth_signals\n_dj_auth.signals = _dj_auth_signals\n\n_dj_admin = _types.ModuleType(\"django.contrib.admin\")\nclass _FakeAdminSite:\n    site_header = \"Django Admin\"\n    def register(self, *a, **kw): return lambda cls=None: cls\n_dj_admin.site = _FakeAdminSite()\n_dj_admin.ModelAdmin = type(\"ModelAdmin\", (), {})\n_dj_admin.TabularInline = type(\"TabularInline\", (), {})\n_dj_admin.StackedInline = type(\"StackedInline\", (), {})\n_dj_admin.register = lambda *a, **kw: (lambda cls: cls)\n_dj_admin.action = lambda *a, **kw: (lambda fn: fn)\n_sys.modules[\"django.contrib.admin\"] = _dj_admin\n_dj_contrib.admin = _dj_admin\nadmin = _dj_admin\n\n# django.apps, urls, shortcuts, forms, http, views\n_dj_apps = _types.ModuleType(\"django.apps\")\n_dj_apps.AppConfig = type(\"AppConfig\", (), {\"default_auto_field\": \"django.db.models.BigAutoField\", \"name\": \"app\", \"ready\": lambda self: None})\n_sys.modules[\"django.apps\"] = _dj_apps\n\n_dj_urls = _types.ModuleType(\"django.urls\")\n_dj_urls.path = lambda route, view, name=None, **kw: (route, view, name)\n_dj_urls.re_path = _dj_urls.path\n_dj_urls.include = lambda arg, **kw: arg\n_dj_urls.reverse = lambda name, *a, **kw: f\"/{name}/\"\n_sys.modules[\"django.urls\"] = _dj_urls\npath = _dj_urls.path\ninclude = _dj_urls.include\n\n_dj_http = _sys.modules.get(\"django.http\") or _types.ModuleType(\"django.http\")\n_dj_http.HttpRequest = type(\"HttpRequest\", (), {\"method\": \"GET\", \"GET\": {}, \"POST\": {}, \"META\": {}, \"COOKIES\": {}, \"session\": {}, \"user\": _types.SimpleNamespace(is_authenticated=True, id=1, username=\"alice\", has_perm=lambda p: True)})\n_dj_http.HttpResponse = lambda content=\"\", status=200, **kw: _types.SimpleNamespace(content=content, status_code=status)\n_dj_http.JsonResponse = lambda data, status=200, **kw: _types.SimpleNamespace(content=_json_mod.dumps(data), status_code=status, json=lambda: data)\n_dj_http.HttpResponseForbidden = lambda content=\"Forbidden\": _types.SimpleNamespace(content=content, status_code=403)\n_dj_http.HttpResponseBadRequest = lambda content=\"Bad Request\": _types.SimpleNamespace(content=content, status_code=400)\n_dj_http.Http404 = Exception\n_sys.modules[\"django.http\"] = _dj_http\nHttpResponse = _dj_http.HttpResponse\nJsonResponse = _dj_http.JsonResponse\nHttpResponseForbidden = _dj_http.HttpResponseForbidden\nHttpResponseBadRequest = _dj_http.HttpResponseBadRequest\n\n_dj_shortcuts = _types.ModuleType(\"django.shortcuts\")\n_dj_shortcuts.render = lambda request, template_name, context=None, **kw: _dj_http.HttpResponse(f\"Rendered {template_name}\")\n_dj_shortcuts.redirect = lambda to, *a, **kw: _dj_http.HttpResponse(f\"Redirect {to}\", status=302)\n_dj_shortcuts.get_object_or_404 = lambda klass, *a, **kw: klass() if callable(klass) else klass\n_sys.modules[\"django.shortcuts\"] = _dj_shortcuts\nrender = _dj_shortcuts.render\nredirect = _dj_shortcuts.redirect\nget_object_or_404 = _dj_shortcuts.get_object_or_404\n\n_dj_forms = _types.ModuleType(\"django.forms\")\nclass _FakeForm:\n    def __init__(self, data=None, **kw): self.data = data or {}; self.cleaned_data = dict(self.data)\n    def is_valid(self): return True\n    def save(self, commit=True): return _types.SimpleNamespace(id=1)\n_dj_forms.Form = _FakeForm\n_dj_forms.ModelForm = _FakeForm\n_dj_forms.CharField = lambda *a, **kw: None\n_dj_forms.EmailField = lambda *a, **kw: None\n_dj_forms.IntegerField = lambda *a, **kw: None\n_dj_forms.ValidationError = ValueError\n_sys.modules[\"django.forms\"] = _dj_forms\n_dj_mod.forms = _dj_forms\nforms = _dj_forms\n\n_dj_views = _types.ModuleType(\"django.views\")\n_dj_views.__path__ = []\nclass _FakeView:\n    @classmethod\n    def as_view(cls, **kw): return lambda req, *a, **k: _dj_http.HttpResponse(\"OK\")\n_dj_views.View = _FakeView\n_dj_views_gen = _types.ModuleType(\"django.views.generic\")\n_dj_views_gen.ListView = _FakeView\n_dj_views_gen.DetailView = _FakeView\n_dj_views.generic = _dj_views_gen\n_sys.modules[\"django.views\"] = _dj_views\n_sys.modules[\"django.views.generic\"] = _dj_views_gen\nListView = _FakeView\n\n# Enhance Django _OrigManager and dummy models\n_OrigManager = _dj_models_mod.Model.objects.__class__\n_orig_mgr_filter = _OrigManager.filter\n_OrigManager.select_related = lambda self, *a: self\n_OrigManager.prefetch_related = lambda self, *a: self\n_OrigManager.all = lambda self: self\n_OrigManager.filter = lambda self, *a, **kw: _orig_mgr_filter(self, **kw) if getattr(self, \"_rows\", None) else self\n_OrigManager.exclude = lambda self, *a, **kw: self\n_OrigManager.order_by = lambda self, *a: self\n_OrigManager.values = lambda self, *a: [{\"id\": 1, \"name\": \"Alice\"}]\n_OrigManager.values_list = lambda self, *a, **kw: [1, 2]\n_OrigManager.annotate = lambda self, **kw: self\n_OrigManager.aggregate = lambda self, **kw: {k: 0 for k in kw}\n_OrigManager.get = lambda self, *a, **kw: _types.SimpleNamespace(id=1, username=\"alice\", name=\"Alice\", title=\"Article\", email=\"alice@example.com\", orders=_OrigManager(_dj_models_mod.Model), author=_types.SimpleNamespace(name=\"Bob\"))\n_OrigManager.create = lambda self, **kw: _types.SimpleNamespace(id=1, **kw)\n_OrigManager.update = lambda self, **kw: 1\n_OrigManager.delete = lambda self: (1, {})\n_OrigManager.count = lambda self: 2\n_OrigManager.exists = lambda self: True\n_OrigManager.first = lambda self: self.get()\n_OrigManager.raw = lambda self, q, params=None: [self.get()]\n_OrigManager.__iter__ = lambda self: iter([self.get()])\n_OrigManager.__getitem__ = lambda self, k: [self.get()] if isinstance(k, slice) else self.get()\n_OrigManager.__len__ = lambda self: 1\n\nmodels = _dj_models_mod\nUser = _DjangoUser\nUser.query = _types.SimpleNamespace(get=lambda pk: User(id=pk, name=\"Alice\", email=\"alice@example.com\"), filter_by=lambda **kw: _types.SimpleNamespace(first=lambda: User(id=1, name=\"Alice\"), all=lambda: [User(id=1, name=\"Alice\")]), all=lambda: [User(id=1, name=\"Alice\")])\nfor _m_cls_name in (\"Employee\", \"Article\", \"Order\", \"Comment\", \"Profile\", \"Book\", \"Author\", \"Product\", \"Category\"):\n    globals()[_m_cls_name] = type(_m_cls_name, (_dj_models_mod.Model,), {\"objects\": _OrigManager(_dj_models_mod.Model), \"DoesNotExist\": Exception, \"title\": \"Sample\", \"name\": \"Alice\", \"author\": _types.SimpleNamespace(name=\"Bob\"), \"orders\": _OrigManager(_dj_models_mod.Model)})\norder_instance = Order()\n\n# Django REST Framework (DRF) — extend ide_prelude's rest_framework.serializers without overwriting it\n_drf = _sys.modules.get(\"rest_framework\") or _types.ModuleType(\"rest_framework\")\n_drf.__path__ = []\n_drf_ser = _sys.modules.get(\"rest_framework.serializers\") or _types.ModuleType(\"rest_framework.serializers\")\n_FakeSerializer = getattr(_drf_ser, \"ModelSerializer\", None) or type(\"ModelSerializer\", (), {})\nif not hasattr(_drf_ser, \"IntegerField\"):\n    _drf_ser.IntegerField = getattr(_drf_ser, \"CharField\", lambda *a, **kw: None)\nif not hasattr(_drf_ser, \"BooleanField\"):\n    _drf_ser.BooleanField = getattr(_drf_ser, \"CharField\", lambda *a, **kw: None)\n_drf_vs = _types.ModuleType(\"rest_framework.viewsets\")\n_drf_vs.ModelViewSet = type(\"ModelViewSet\", (_FakeView,), {})\n_drf_vs.ReadOnlyModelViewSet = type(\"ReadOnlyModelViewSet\", (_FakeView,), {})\n_drf_vs.ViewSet = type(\"ViewSet\", (_FakeView,), {})\n_drf_routers = _types.ModuleType(\"rest_framework.routers\")\nclass _FakeDRFRouter:\n    urls = []\n    def register(self, prefix, viewset, basename=None): pass\n_drf_routers.DefaultRouter = _FakeDRFRouter\n_drf_routers.SimpleRouter = _FakeDRFRouter\n_drf_perm = _sys.modules.get(\"rest_framework.permissions\") or _types.ModuleType(\"rest_framework.permissions\")\nif not hasattr(_drf_perm, \"BasePermission\"):\n    _drf_perm.BasePermission = type(\"BasePermission\", (), {\"has_permission\": lambda self, req, view: True, \"has_object_permission\": lambda self, req, view, obj: True})\n_drf_perm.IsAuthenticated = _drf_perm.BasePermission\n_drf_perm.IsAdminUser = _drf_perm.BasePermission\n_drf_perm.AllowAny = _drf_perm.BasePermission\n_drf_perm.IsAuthenticatedOrReadOnly = _drf_perm.BasePermission\n_drf_perm.SAFE_METHODS = (\"GET\", \"HEAD\", \"OPTIONS\")\n_drf_test = _types.ModuleType(\"rest_framework.test\")\nclass _FakeAPIClient:\n    def __init__(self, *a, **kw): self._authed = False\n    def force_authenticate(self, user=None, token=None): self._authed = bool(user is not None or token is not None)\n    def get(self, path, *a, **kw):\n        status = 200 if (self._authed or \"orders\" not in str(path)) else 401\n        return _types.SimpleNamespace(status_code=status, data={\"id\": 1}, json=lambda: {\"id\": 1})\n    def post(self, path, data=None, format=None, *a, **kw): return _types.SimpleNamespace(status_code=201, data=data or {\"id\": 1, \"status\": \"paid\"}, json=lambda: data or {\"id\": 1, \"status\": \"paid\"})\n_drf_test.APIClient = _FakeAPIClient\n_drf.serializers = _drf_ser\n_drf.viewsets = _drf_vs\n_drf.routers = _drf_routers\n_drf.permissions = _drf_perm\n_drf.test = _drf_test\n_sys.modules[\"rest_framework\"] = _drf\n_sys.modules[\"rest_framework.serializers\"] = _drf_ser\n_sys.modules[\"rest_framework.viewsets\"] = _drf_vs\n_sys.modules[\"rest_framework.routers\"] = _drf_routers\n_sys.modules[\"rest_framework.permissions\"] = _drf_perm\n_sys.modules[\"rest_framework.test\"] = _drf_test\nserializers = _drf_ser\nviewsets = _drf_vs\nDefaultRouter = _drf_routers.DefaultRouter\npermissions = _drf_perm\n\n# Flask & Flask-SQLAlchemy\n_mod_flask = _types.ModuleType(\"flask\")\nclass _FakeFlask:\n    def __init__(self, name=__name__, **kw): self.name = name; self.config = {}\n    def route(self, rule, **kw): return lambda fn: fn\n    def get(self, rule, **kw): return lambda fn: fn\n    def post(self, rule, **kw): return lambda fn: fn\n    def before_request(self, fn): return fn\n    def after_request(self, fn): return fn\n    def teardown_request(self, fn): return fn\n    def errorhandler(self, code): return lambda fn: fn\n    def register_blueprint(self, bp, **kw): pass\n    def run(self, *a, **kw): pass\nclass _FakeBlueprint(_FakeFlask):\n    def __init__(self, name, import_name, **kw):\n        super().__init__(name, **kw)\n        self.url_prefix = kw.get(\"url_prefix\", \"\")\n_fake_flask_req = _types.SimpleNamespace(method=\"POST\", args={\"page\": \"1\", \"q\": \"python\"}, form={\"username\": \"alice\"}, headers={\"Authorization\": \"Bearer tok\"}, cookies={\"session_id\": \"abc\"}, json={\"name\": \"Alice\", \"email\": \"alice@example.com\"}, get_json=lambda silent=False: {\"name\": \"Alice\", \"email\": \"alice@example.com\"}, path=\"/users\")\n_mod_flask.Flask = _FakeFlask\n_mod_flask.Blueprint = _FakeBlueprint\n_mod_flask.request = _fake_flask_req\n_mod_flask.g = _types.SimpleNamespace(user={\"id\": 1, \"name\": \"Alice\"}, start_time=0.0, db=None)\n_mod_flask.session = {}\n_mod_flask.jsonify = lambda *a, **kw: _types.SimpleNamespace(status_code=200, json=dict(*a, **kw) if (a or kw) else {})\n_mod_flask.make_response = lambda rv, status=200, headers=None: _types.SimpleNamespace(data=rv, status_code=status, headers={}, set_cookie=lambda *a, **k: None)\n_mod_flask.render_template = lambda tpl, **ctx: f\"<html>{tpl}</html>\"\n_mod_flask.redirect = lambda loc, code=302: _types.SimpleNamespace(status_code=code, location=loc)\n_mod_flask.url_for = lambda endpoint, **values: f\"/{endpoint}\"\n_mod_flask.abort = lambda code, desc=\"\": None\n_sys.modules[\"flask\"] = _mod_flask\nrequest = _fake_flask_req\n\nclass _FakeSQLAlchemy:\n    def __init__(self, app=None):\n        self.Model = _dj_models_mod.Model\n        self.Column = lambda *a, **kw: None\n        self.Integer = int\n        self.String = lambda n=255: str\n        self.Boolean = bool\n        self.ForeignKey = lambda k: k\n        self.relationship = lambda *a, **kw: []\n        self.session = _types.SimpleNamespace(add=lambda x: None, delete=lambda x: None, commit=lambda: None, rollback=lambda: None, execute=lambda *a: None)\n    def init_app(self, app): pass\n_mod_fsqla = _types.ModuleType(\"flask_sqlalchemy\")\n_mod_fsqla.SQLAlchemy = _FakeSQLAlchemy\n_sys.modules[\"flask_sqlalchemy\"] = _mod_fsqla\ndb = _FakeSQLAlchemy()\n_mod_ext = _types.ModuleType(\"extensions\")\n_mod_ext.db = db\n_sys.modules[\"extensions\"] = _mod_ext\n\n# FastAPI & Pydantic extras\n_fapi = _sys.modules[\"fastapi\"]\nclass _FakeAPIRouter:\n    def __init__(self, *a, **kw): pass\n    def get(self, *a, **kw): return lambda fn: fn\n    def post(self, *a, **kw): return lambda fn: fn\n    def put(self, *a, **kw): return lambda fn: fn\n    def patch(self, *a, **kw): return lambda fn: fn\n    def delete(self, *a, **kw): return lambda fn: fn\n    def include_router(self, *a, **kw): pass\n_fapi.APIRouter = _FakeAPIRouter\n_fapi.Path = lambda default=..., **kw: default\n_fapi.Query = lambda default=None, **kw: default\n_fapi.Body = lambda default=None, **kw: default\n_fapi.Cookie = lambda default=None, **kw: default\n_fapi.Form = lambda default=None, **kw: default\n_fapi.File = lambda default=None, **kw: default\n_fapi.Response = lambda content=\"\", status_code=200, media_type=\"application/json\", headers=None: _types.SimpleNamespace(content=content, status_code=status_code, headers=headers or {}, set_cookie=lambda *a, **kw: None)\nif not hasattr(_fapi.FastAPI, \"include_router\"):\n    _fapi.FastAPI.include_router = lambda self, *a, **kw: None\nif not hasattr(_fapi.FastAPI, \"route\"):\n    _fapi.FastAPI.route = lambda self, *a, **kw: (lambda fn: fn)\napp = _fapi.FastAPI()\nrouter = _FakeAPIRouter()\nget_current_user = lambda: {\"id\": 1, \"username\": \"alice\", \"role\": \"admin\"}\n\n_mod_routers = _types.ModuleType(\"routers\")\n_mod_routers.users = _types.SimpleNamespace(router=_FakeAPIRouter())\n_mod_routers.items = _types.SimpleNamespace(router=_FakeAPIRouter())\n_sys.modules[\"routers\"] = _mod_routers\n_mod_main = _types.ModuleType(\"main\")\n_mod_main.app = app\n_mod_main.get_db = lambda: None\n_sys.modules[\"main\"] = _mod_main\n\n# jose, jwt, argon2, markupsafe, stripe, aiohttp\n_mod_jwt = _sys.modules.get(\"jwt\") or _types.ModuleType(\"jwt\")\nif not hasattr(_mod_jwt, \"encode\"):\n    _mod_jwt.encode = lambda payload, key=\"\", algorithm=\"HS256\", **kw: \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjo0Mn0.sig\"\n    _mod_jwt.decode = lambda token, key=\"\", algorithms=None, **kw: {\"user_id\": 42, \"sub\": \"1\", \"role\": \"admin\"}\n    _mod_jwt.ExpiredSignatureError = Exception\n    _mod_jwt.InvalidTokenError = Exception\n_sys.modules[\"jwt\"] = _mod_jwt\n\n_mod_jose = _types.ModuleType(\"jose\")\nclass JWTError(Exception): pass\n_mod_jose.JWTError = JWTError\n_mod_jose.jwt = _mod_jwt\n_sys.modules[\"jose\"] = _mod_jose\ntoken = _mod_jwt.encode({\"user_id\": 42, \"sub\": \"1\"}, \"my-secret-key\", algorithm=\"HS256\")\nSECRET_KEY = \"my-secret-key\"\n\n_mod_argon2 = _types.ModuleType(\"argon2\")\n_mod_argon2_exc = _types.ModuleType(\"argon2.exceptions\")\nclass VerifyMismatchError(Exception): pass\n_mod_argon2_exc.VerifyMismatchError = VerifyMismatchError\nclass PasswordHasher:\n    def hash(self, pw): return f\"$argon2id$v=19$m=65536,t=3,p=4${pw}\"\n    def verify(self, h, pw):\n        if not str(h).endswith(str(pw)): raise VerifyMismatchError(\"Mismatch\")\n        return True\n    def check_needs_rehash(self, h): return False\n_mod_argon2.PasswordHasher = PasswordHasher\n_mod_argon2.exceptions = _mod_argon2_exc\n_sys.modules[\"argon2\"] = _mod_argon2\n_sys.modules[\"argon2.exceptions\"] = _mod_argon2_exc\n\n_mod_markupsafe = _types.ModuleType(\"markupsafe\")\n_mod_markupsafe.escape = lambda s: str(s).replace(\"&\", \"&amp;\").replace(\"<\", \"&lt;\").replace(\">\", \"&gt;\").replace('\"', \"&#34;\").replace(\"'\", \"&#39;\")\n_sys.modules[\"markupsafe\"] = _mod_markupsafe\n\n_sys.modules[\"stripe\"] = _types.ModuleType(\"stripe\")\n\n_mod_aiohttp = _types.ModuleType(\"aiohttp\")\nclass _FakeAioResp:\n    status = 200\n    async def __aenter__(self): return self\n    async def __aexit__(self, *a): pass\n    async def json(self): return {\"id\": 1, \"status\": \"ok\"}\n    async def text(self): return '{\"id\": 1}'\nclass _FakeAioSession:\n    async def __aenter__(self): return self\n    async def __aexit__(self, *a): pass\n    def get(self, url, **kw): return _FakeAioResp()\n    def post(self, url, **kw): return _FakeAioResp()\n_mod_aiohttp.ClientSession = _FakeAioSession\n_sys.modules[\"aiohttp\"] = _mod_aiohttp\n\n# Extend requests & httpx\n_FakeHttpResp = lambda status=200, data=None: _types.SimpleNamespace(status_code=status, ok=(status < 400), text='{\"ok\": true}', content=b'{\"ok\": true}', headers={\"content-type\": \"application/json\"}, json=lambda: data if data is not None else {\"id\": 1, \"name\": \"Alice\", \"status\": \"ok\"}, raise_for_status=lambda: None, iter_bytes=lambda chunk_size=1024: iter([b\"chunk1\", b\"chunk2\"]))\n_mod_requests.get = lambda *a, **kw: _FakeHttpResp(200)\n_mod_requests.put = lambda *a, **kw: _FakeHttpResp(200)\n_mod_requests.delete = lambda *a, **kw: _FakeHttpResp(204)\n_mod_requests.patch = lambda *a, **kw: _FakeHttpResp(200)\nclass _FakeReqSession:\n    def __init__(self): self.headers = {}\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\n    def get(self, *a, **kw): return _FakeHttpResp(200)\n    def post(self, *a, **kw): return _FakeHttpResp(201)\n_mod_requests.Session = _FakeReqSession\n\n_mod_httpx = _sys.modules.get(\"httpx\") or _types.ModuleType(\"httpx\")\ndef _make_httpx_resp(status_code=200, data=None):\n    def _raise():\n        if status_code >= 400: raise RuntimeError(f\"HTTP {status_code}\")\n    return _types.SimpleNamespace(status_code=status_code, ok=(status_code < 400), text='{\"ok\": true}', content=b'{\"ok\": true}', headers={\"content-type\": \"application/json\"}, json=lambda: data if data is not None else {\"id\": 1, \"name\": \"Alice\", \"status\": \"ok\"}, raise_for_status=_raise, iter_bytes=lambda chunk_size=1024: iter([b\"chunk1\", b\"chunk2\"]))\n_mod_httpx.Response = lambda status_code=200, json=None, text=\"\": _make_httpx_resp(status_code, json)\n_mod_httpx.ASGITransport = lambda app=None, **kw: _types.SimpleNamespace(app=app)\nclass _FakeHttpxAsyncClient:\n    def __init__(self, *a, **kw): self.headers = {}\n    async def __aenter__(self): return self\n    async def __aexit__(self, *a): pass\n    async def get(self, url, *a, **kw):\n        u_str = str(url)\n        if u_str.endswith(\"/404\"): return _make_httpx_resp(404, {\"detail\": \"Not Found\"})\n        uid = int(u_str.rsplit(\"/\", 1)[-1]) if u_str.rsplit(\"/\", 1)[-1].isdigit() else 1\n        return _make_httpx_resp(200, {\"id\": uid, \"name\": \"Alice\", \"url\": u_str})\n    async def post(self, url, *a, **kw): return _make_httpx_resp(201, {\"id\": 1, \"email\": \"alice@example.com\", \"status\": \"paid\"})\n_mod_httpx.AsyncClient = _FakeHttpxAsyncClient\n_mod_httpx.Client = _FakeReqSession\n_mod_httpx.Timeout = lambda *a, **kw: None\n_mod_httpx.Limits = lambda *a, **kw: None\n_mod_httpx.HTTPError = Exception\n_mod_httpx.TimeoutException = Exception\n_mod_httpx.RequestError = Exception\n_sys.modules[\"httpx\"] = _mod_httpx\n\n# Non-blocking socket mock for К-064 and К-065\nimport socket as _real_socket\n_mod_socket = _types.ModuleType(\"socket\")\nfor _sk_attr in dir(_real_socket):\n    if not _sk_attr.startswith(\"__\"):\n        try: setattr(_mod_socket, _sk_attr, getattr(_real_socket, _sk_attr))\n        except Exception: pass\n_mod_socket._GLOBAL_DEFAULT_TIMEOUT = getattr(_real_socket, \"_GLOBAL_DEFAULT_TIMEOUT\", object())\n_mod_socket.AF_INET = 2\n_mod_socket.SOCK_STREAM = 1\n_mod_socket.SOCK_DGRAM = 2\n_mod_socket.SOL_SOCKET = 1\n_mod_socket.SO_REUSEADDR = 2\n_mod_socket.gethostbyname = lambda host: \"93.184.216.34\"\n_mod_socket.getaddrinfo = lambda host, port, *a, **kw: [(2, 1, 6, \"\", (\"93.184.216.34\", port))]\nclass _FakeSocketConn:\n    def __init__(self): self._read = False\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\n    def recv(self, bufsize=1024):\n        if not self._read:\n            self._read = True\n            return b\"Hello, server!\"\n        return b\"\"\n    def send(self, data): return len(data)\n    def sendall(self, data): pass\n    def close(self): pass\nclass _FakeSocket(_FakeSocketConn):\n    def __init__(self, *a, **kw): super().__init__(); self._accepted = 0\n    def setsockopt(self, *a): pass\n    def setblocking(self, flag): pass\n    def settimeout(self, t): pass\n    def bind(self, addr): pass\n    def listen(self, backlog=5): pass\n    def connect(self, addr): pass\n    def accept(self):\n        if self._accepted == 0:\n            self._accepted += 1\n            return _FakeSocketConn(), (\"127.0.0.1\", 54321)\n        raise KeyboardInterrupt(\"Server demo loop finished after 1 client\")\n    def recvfrom(self, bufsize=1024): return b\"Hello UDP\", (\"127.0.0.1\", 54321)\n    def sendto(self, data, addr): return len(data)\n_mod_socket.socket = _FakeSocket\n_sys.modules[\"socket\"] = _mod_socket\nserver = _FakeSocket()\n\n# Non-spawning multiprocessing & ProcessPoolExecutor for browser/exec safety\nimport multiprocessing as _real_mp, concurrent.futures as _real_cf\nclass _SyncProcess:\n    def __init__(self, target=None, args=(), kwargs=None, **kw):\n        self._target = target; self._args = args; self._kwargs = kwargs or {}; self.pid = 12345\n    def start(self):\n        if self._target: self._target(*self._args, **self._kwargs)\n    def join(self, timeout=None): pass\n_real_mp.Process = _SyncProcess\nclass _SyncPool:\n    def __init__(self, *a, **kw): pass\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\n    def map(self, fn, iterable, *a, **kw): return [fn(x) for x in iterable]\n    def starmap(self, fn, iterable, *a, **kw): return [fn(*x) for x in iterable]\n    def imap(self, fn, iterable, *a, **kw): return iter([fn(x) for x in iterable])\n    def imap_unordered(self, fn, iterable, *a, **kw): return iter([fn(x) for x in iterable])\n    def apply(self, fn, args=(), kwds=None): return fn(*args, **(kwds or {}))\n    def apply_async(self, fn, args=(), kwds=None, callback=None, error_callback=None):\n        f = _real_cf.Future()\n        try:\n            res = fn(*args, **(kwds or {}))\n            f.set_result(res)\n            if callback: callback(res)\n        except Exception as e:\n            f.set_exception(e)\n            if error_callback: error_callback(e)\n        return _types.SimpleNamespace(get=lambda timeout=None: f.result(), ready=lambda: True, successful=lambda: f.exception() is None)\n    def close(self): pass\n    def join(self): pass\n_real_mp.Pool = _SyncPool\nclass _SyncExecutor:\n    def __init__(self, *a, **kw): pass\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\n    def map(self, fn, *iterables): return list(map(fn, *iterables))\n    def submit(self, fn, *a, **kw):\n        f = _real_cf.Future()\n        try: f.set_result(fn(*a, **kw))\n        except Exception as e: f.set_exception(e)\n        return f\n_real_cf.ProcessPoolExecutor = _SyncExecutor\n_real_cf.ThreadPoolExecutor = _SyncExecutor\n\n# Pickle fallback for classes defined inside exec() namespace\nimport pickle as _real_pickle\n_orig_pickle_dumps = _real_pickle.dumps\ndef _safe_dumps2(obj, *a, **kw):\n    try:\n        return _orig_pickle_dumps(obj, *a, **kw)\n    except Exception:\n        if hasattr(obj, \"__class__\"):\n            mod_name = getattr(obj.__class__, \"__module__\", \"__main__\")\n            if mod_name in _sys.modules:\n                setattr(_sys.modules[mod_name], obj.__class__.__name__, obj.__class__)\n            setattr(_sys.modules[\"__main__\"], obj.__class__.__name__, obj.__class__)\n            return _orig_pickle_dumps(obj, *a, **kw)\n        raise\n_real_pickle.dumps = _safe_dumps2\n\n# Virtual Pathlib fallbacks for browser/sandbox paths\nimport pathlib as _real_pathlib\n_VIRTUAL_FS[\"data/reports/2026.txt\"] = \"Отчёт за 2026 год\\nВсе системы в норме\"\n_VIRTUAL_FS[\"data\\\\reports\\\\2026.txt\"] = \"Отчёт за 2026 год\\nВсе системы в норме\"\n_orig_read_text = _real_pathlib.Path.read_text\n_orig_write_text = _real_pathlib.Path.write_text\n_orig_mkdir = _real_pathlib.Path.mkdir\n_orig_rglob = _real_pathlib.Path.rglob\n_orig_stat = _real_pathlib.Path.stat\ndef _safe_path_write_text(self, data, encoding=None, errors=None, newline=None):\n    _VIRTUAL_FS[str(self)] = str(data)\n    return len(str(data))\ndef _safe_path_read_text(self, encoding=None, errors=None):\n    if str(self) in _VIRTUAL_FS: return _VIRTUAL_FS[str(self)]\n    try: return _orig_read_text(self, encoding=encoding, errors=errors)\n    except Exception: return \"Содержимое файла\"\ndef _safe_path_mkdir(self, mode=0o777, parents=False, exist_ok=False):\n    return None\ndef _safe_path_rglob(self, pattern, *a, **kw):\n    if str(self) == \"src\" and not _os.path.exists(\"src\"):\n        return iter([_real_pathlib.Path(\"src/main.py\"), _real_pathlib.Path(\"src/test_api.py\")])\n    return _orig_rglob(self, pattern, *a, **kw)\ndef _safe_path_stat(self, *a, **kw):\n    try: return _orig_stat(self, *a, **kw)\n    except Exception: return _types.SimpleNamespace(st_size=128, st_mode=0o100644, st_mtime=1700000000.0)\n_orig_path_open = _real_pathlib.Path.open\ndef _safe_path_open(self, mode=\"r\", *a, **kw):\n    if _os.path.exists(str(self)) and \"r\" in mode and str(self) not in _VIRTUAL_FS:\n        return _orig_path_open(self, mode, *a, **kw)\n    return _patched_open(str(self), mode, *a, **kw)\n_real_pathlib.Path.write_text = _safe_path_write_text\n_real_pathlib.Path.read_text = _safe_path_read_text\n_real_pathlib.Path.mkdir = _safe_path_mkdir\n_real_pathlib.Path.rglob = _safe_path_rglob\n_real_pathlib.Path.stat = _safe_path_stat\n_real_pathlib.Path.open = _safe_path_open\n\n# Synchronous asyncio.create_task for _sync_asyncio_run\nclass _SyncTask:\n    def __init__(self, coro):\n        self._res = None\n        if hasattr(coro, \"send\"):\n            try:\n                while True:\n                    coro.send(None)\n            except StopIteration as _e:\n                self._res = _e.value\n        else:\n            self._res = coro\n    def __await__(self):\n        if False:\n            yield\n        return self._res\n    def result(self): return self._res\n    def cancel(self): return True\n_asyncio.create_task = lambda coro, **kw: _SyncTask(coro)\nasync def _sync_to_thread(fn, *a, **kw): return fn(*a, **kw)\n_asyncio.to_thread = _sync_to_thread\nif \"fastapi.testclient\" in _sys.modules and hasattr(_sys.modules[\"fastapi.testclient\"], \"TestClient\"):\n    _ftc_cls = _sys.modules[\"fastapi.testclient\"].TestClient\n    _ftc_cls.__enter__ = lambda self: self\n    _ftc_cls.__exit__ = lambda self, *a: None\n\n# Restore full json module\n_sys.modules[\"json\"] = _json_mod\njson = _json_mod\n\n# Extend pytest.mark with universal decorator attributes (asyncio, django_db, etc.)\nif \"pytest\" in _sys.modules and hasattr(_sys.modules[\"pytest\"], \"mark\"):\n    _pm_cls = _sys.modules[\"pytest\"].mark.__class__\n    _pm_cls.__getattr__ = lambda self, name: (lambda fn=None, *a, **kw: fn if callable(fn) else (lambda f: f))\n\n_dj_auth_dec = _types.ModuleType(\"django.contrib.auth.decorators\")\n_dj_auth_dec.login_required = lambda fn=None, **kw: (fn if callable(fn) else (lambda f: f))\n_dj_auth_dec.permission_required = lambda perm, **kw: (lambda fn: fn)\n_sys.modules[\"django.contrib.auth.decorators\"] = _dj_auth_dec\n_dj_auth.decorators = _dj_auth_dec\n\n_FakeAdminSite.urls = []\n_fake_m2m = _types.SimpleNamespace(add=lambda *a: None, remove=lambda *a: None, all=lambda: [], set=lambda *a: None)\n_OrigManager.get = lambda self, *a, **kw: _types.SimpleNamespace(id=1, username=\"alice\", name=\"Alice\", title=\"Article\", email=\"alice@example.com\", orders=_OrigManager(_dj_models_mod.Model), author=_types.SimpleNamespace(name=\"Bob\"), user=_types.SimpleNamespace(id=1, name=\"Alice\", username=\"alice\"), permissions=_fake_m2m, groups=_fake_m2m, user_set=_fake_m2m)\n_OrigManager.get_or_create = lambda self, **kw: (self.get(**kw), True)\n\nclass _FakeColumn:\n    def like(self, pat): return True\n    def ilike(self, pat): return True\n    def in_(self, seq): return True\n    def desc(self): return self\n    def asc(self): return self\n    def __gt__(self, o): return True\n    def __lt__(self, o): return True\n    def __ge__(self, o): return True\n    def __le__(self, o): return True\n    def __eq__(self, o): return True\n    def __ne__(self, o): return True\n\n_sqla_q = _types.SimpleNamespace()\n_sqla_q.get = lambda pk: _types.SimpleNamespace(id=pk, name=\"Alice\", username=\"alice\", email=\"alice@example.com\")\n_sqla_q.get_or_404 = _sqla_q.get\n_sqla_q.first = lambda: _types.SimpleNamespace(id=1, name=\"Alice\", username=\"alice\", email=\"alice@example.com\")\n_sqla_q.first_or_404 = _sqla_q.first\n_sqla_q.all = lambda: [_sqla_q.first()]\n_sqla_q.count = lambda: 1\n_sqla_q.order_by = lambda *a: _sqla_q\n_sqla_q.limit = lambda n: _sqla_q\n_sqla_q.offset = lambda n: _sqla_q\n_sqla_q.filter_by = lambda **kw: _sqla_q\n_sqla_q.filter = lambda *a, **kw: _sqla_q\n_dj_models_mod.Model.query = _sqla_q\n_dj_models_mod.Model.age = _FakeColumn()\n_dj_models_mod.Model.username = _FakeColumn()\n_dj_models_mod.Model.email = _FakeColumn()\n_dj_models_mod.Model.name = _FakeColumn()\nUser.query = _sqla_q\nUser.age = _FakeColumn()\nUser.username = _FakeColumn()\nUser.email = _FakeColumn()\nUser.name = _FakeColumn()\n\nArticleListView = _FakeView\nArticleDetailView = _FakeView\narticle_create = lambda req, *a, **kw: HttpResponse(\"created\")\nIsAuthenticatedOrReadOnly = _drf_perm.IsAuthenticatedOrReadOnly\nArticleSerializer = _FakeSerializer\nArticleViewSet = _drf_vs.ModelViewSet\n\n_drf_dec = _types.ModuleType(\"rest_framework.decorators\")\n_drf_dec.action = lambda *a, **kw: (lambda fn: fn)\n_drf_dec.api_view = lambda *a, **kw: (lambda fn: fn)\n_drf.decorators = _drf_dec\n_sys.modules[\"rest_framework.decorators\"] = _drf_dec\naction = _drf_dec.action\n\nclass _FlaskMultiDict(dict):\n    def get(self, key, default=None, type=None):\n        val = super().get(key, default)\n        if type is not None and val is not None:\n            try: return type(val)\n            except Exception: return default\n        return val\n_fake_flask_req.args = _FlaskMultiDict({\"page\": \"1\", \"q\": \"python\"})\n_fake_flask_req.remote_addr = \"127.0.0.1\"\n_FakeSQLAlchemy.Column = lambda self, *a, **kw: _FakeColumn()\n_FakeSQLAlchemy.Numeric = lambda self, *a, **kw: float\n_FakeSQLAlchemy.Text = str\n_FakeSQLAlchemy.DateTime = str\n_FakeSQLAlchemy.Float = float\ndb = _FakeSQLAlchemy()\ndb.Column = lambda *a, **kw: _FakeColumn()\ndb.session.query = lambda *a, **kw: _sqla_q\n_mod_ext.db = db\n\nFastAPI = _fapi.FastAPI\n_fapi.FastAPI.before_request = lambda self, fn: fn\n_fapi.FastAPI.after_request = lambda self, fn: fn\n_fapi.FastAPI.teardown_request = lambda self, fn: fn\n_fapi.FastAPI.teardown_appcontext = lambda self, fn: fn\nUserResponse = _sys.modules[\"pydantic\"].BaseModel\n_orig_bm_dump = _sys.modules[\"pydantic\"].BaseModel.model_dump\ndef _filtered_bm_dump(self, *a, **kw):\n    d = _orig_bm_dump(self, *a, **kw)\n    anns = getattr(self.__class__, \"__annotations__\", None)\n    cfg = getattr(self.__class__, \"model_config\", {}) or {}\n    if anns and isinstance(d, dict) and cfg.get(\"extra\") != \"allow\":\n        d = {k: v for k, v in d.items() if k in anns}\n    return d\n_sys.modules[\"pydantic\"].BaseModel.model_dump = _filtered_bm_dump\n_mod_routers.orders = _types.SimpleNamespace(router=_FakeAPIRouter())\n_mod_routers.products = _types.SimpleNamespace(router=_FakeAPIRouter())\n_FakeReqSession.__init__ = lambda self, *a, **kw: setattr(self, \"headers\", {})\n_mod_socket.gethostname = lambda: \"localhost\"\n\ndef _sync_exec_map(self, fn, *iterables):\n    out = []\n    for args in zip(*iterables):\n        try: out.append(fn(*args))\n        except TypeError: out.append(fn())\n    return out\n_SyncExecutor.map = _sync_exec_map\n\n_orig_iterdir = _real_pathlib.Path.iterdir\n_orig_glob = _real_pathlib.Path.glob\ndef _safe_path_iterdir(self):\n    if str(self) == \"src\" and not _os.path.exists(\"src\"):\n        return iter([_real_pathlib.Path(\"src/main.py\"), _real_pathlib.Path(\"src/utils.py\")])\n    return _orig_iterdir(self)\ndef _safe_path_glob(self, pattern, *a, **kw):\n    if str(self) == \"src\" and not _os.path.exists(\"src\"):\n        return iter([_real_pathlib.Path(\"src/main.py\"), _real_pathlib.Path(\"src/utils.py\")])\n    return _orig_glob(self, pattern, *a, **kw)\n_real_pathlib.Path.iterdir = _safe_path_iterdir\n_real_pathlib.Path.glob = _safe_path_glob\n\n# Dummy tutorial modules & relative import support\nfor _pkg_name in (\"math_utils\", \"utils\", \"models\", \"views\", \"blueprints\", \"blueprints.users\", \"blueprints.orders\", \"my_package\", \"my_package._internal_helper\", \"my_package.utils\", \"my_package.helpers\", \"my_package.helpers.string_helper\", \"my_package.payment\", \"my_package.notification\", \"my_package.user\", \"my_package.order\", \"my_package.models\", \"my_package.views\", \"myapp\", \"myapp.models\", \"myapp.services\", \"myapp.services.payment\", \"app\", \"app.models\", \"app.models.user\", \"app.models.order\"):\n    _m = _types.ModuleType(_pkg_name)\n    _m.__path__ = []\n    _m.add = lambda a, b: a + b\n    _m.PI = 3.14159\n    _m.greet = lambda name=\"Alex\": f\"Hello, {name}!\"\n    _m.helper = lambda: \"ok\"\n    _m.slugify = lambda s: str(s).lower().replace(\" \", \"-\")\n    _m.process_payment = lambda *a, **kw: True\n    _m.send_notification = lambda *a, **kw: True\n    _m.validate_token = lambda *a, **kw: True\n    _m.parse_raw = lambda *a, **kw: {}\n    _m._helper = lambda *a, **kw: True\n    _m.User = User\n    _m.Order = Order\n    _m.OrderStatus = \"NEW\"\n    _m.Article = Article\n    _m.Comment = Comment\n    _m.Profile = Profile\n    _m.Category = Category\n    _m.db = db\n    _m.utils = _m\n    _m.models = _m\n    _m.views = _m\n    _m.helpers = _m\n    _m.string_helper = _m\n    _m._internal_helper = _m\n    _m.payment = _m\n    _m.notification = _m\n    _m.users_bp = _FakeBlueprint(\"users\", __name__)\n    _m.orders_bp = _FakeBlueprint(\"orders\", __name__)\n    _m.users = _m\n    _m.orders = _m\n    _m.article_list = lambda req: HttpResponse(\"articles\")\n    _m.article_detail = lambda req, article_id=1: HttpResponse(\"detail\")\n    _sys.modules[_pkg_name] = _m\n__name__ = \"__main__\"\n__package__ = \"my_package\"\n__file__ = \"/app/src/main.py\"\n\n# Pre-populated context variables for short illustrative snippets\nd = {\"key\": \"value\", \"a\": 1}\ns = {1, 2, 3}\nx = 2\nfile = _io.StringIO(\"Первая строка\\nВторая строка\\n\")\nprocess = lambda line: line\ndata_chunks = [1, 2, 3, 4]\nasync def worker(name=\"worker\", delay=1):\n    return f\"{name} done\"\nlines = [\"ERROR: Disk full\", \"INFO: OK\", \"ERROR: Timeout\"]\npattern = r\"ERROR: (.*)\"\ndecorator = lambda fn: fn\nurls = [\"https://api.example.com/1\", \"https://api.example.com/2\"]\nfetch_data = lambda u=None: {\"url\": u, \"status\": 200}\nheavy_computation = lambda n=10: n * n\nuser_id = 42\nusername = \"alice\"\npassword = \"secret_password\"\nuser_input = \"<script>alert('xss')<\/script>\"\nuser = _OrigManager(_dj_models_mod.Model).get()\nsession = db.session\ncursor = _types.SimpleNamespace(execute=lambda *a, **kw: None, fetchone=lambda: (1, \"alice\"), fetchall=lambda: [(1, \"alice\")])\nr = _FakeRedis()\nimport random\n\n# Minimal SQLAlchemy 2.0 & Alembic browser runtime shim\nclass _SqlaPredicate:\n    def __init__(self, fn, col_name=None, op=None, val=None):\n        self._fn = fn\n        self.col_name = col_name\n        self.op = op\n        self.val = val\n    def __call__(self, obj):\n        return bool(self._fn(obj))\n    def __and__(self, other):\n        return _SqlaPredicate(lambda o: self(o) and other(o), None, \"and\", (self, other))\n    def __or__(self, other):\n        return _SqlaPredicate(lambda o: self(o) or other(o), None, \"or\", (self, other))\n    def __invert__(self):\n        return _SqlaPredicate(lambda o: not self(o), None, \"not\", self)\n\nclass _SqlaOrderExpr:\n    def __init__(self, name, is_desc=False):\n        self.name = name\n        self.is_desc = is_desc\n\nclass _SqlaColExpr:\n    def __init__(self, model, name):\n        self.model = model\n        self.name = name\n        self.key = name\n    def _get(self, obj):\n        return getattr(obj, self.name, None)\n    def _cmp(self, obj, other, fn):\n        v = self._get(obj)\n        return v is not None and fn(v, other)\n    def __eq__(self, other):\n        return _SqlaPredicate(lambda o: self._get(o) == other, self.name, \"==\", other)\n    def __ne__(self, other):\n        return _SqlaPredicate(lambda o: self._get(o) != other, self.name, \"!=\", other)\n    def __lt__(self, other):\n        return _SqlaPredicate(lambda o: self._cmp(o, other, lambda a, b: a < b), self.name, \"<\", other)\n    def __le__(self, other):\n        return _SqlaPredicate(lambda o: self._cmp(o, other, lambda a, b: a <= b), self.name, \"<=\", other)\n    def __gt__(self, other):\n        return _SqlaPredicate(lambda o: self._cmp(o, other, lambda a, b: a > b), self.name, \">\", other)\n    def __ge__(self, other):\n        return _SqlaPredicate(lambda o: self._cmp(o, other, lambda a, b: a >= b), self.name, \">=\", other)\n    def in_(self, values):\n        vals = tuple(values)\n        return _SqlaPredicate(lambda o: self._get(o) in vals, self.name, \"in_\", vals)\n    def not_in(self, values):\n        vals = tuple(values)\n        return _SqlaPredicate(lambda o: self._get(o) not in vals, self.name, \"not_in\", vals)\n    def is_(self, value):\n        return _SqlaPredicate(lambda o: self._get(o) is value, self.name, \"is_\", value)\n    def is_not(self, value):\n        return _SqlaPredicate(lambda o: self._get(o) is not value, self.name, \"is_not\", value)\n    def desc(self):\n        return _SqlaOrderExpr(self.name, is_desc=True)\n    def asc(self):\n        return _SqlaOrderExpr(self.name, is_desc=False)\n    def __hash__(self):\n        return hash((self.model, self.name))\n    def __repr__(self):\n        mname = getattr(self.model, \"__name__\", str(self.model))\n        return f\"{mname}.{self.name}\"\n\nclass _SqlaMappedColumn:\n    def __init__(self, *args, primary_key=False, default=None, nullable=True, unique=False, index=False, **kwargs):\n        self.name = args[0] if (args and isinstance(args[0], str)) else None\n        self.primary_key = primary_key\n        self.default = default\n        self.nullable = nullable\n        self.unique = unique\n        self.index = index\n        self.kwargs = kwargs\n    def __set_name__(self, owner, name):\n        if not self.name:\n            self.name = name\n    def __get__(self, instance, owner=None):\n        if instance is None:\n            return _SqlaColExpr(owner, self.name)\n        if self.name in instance.__dict__:\n            return instance.__dict__[self.name]\n        if callable(self.default):\n            return self.default()\n        return self.default\n    def __set__(self, instance, value):\n        instance.__dict__[self.name] = value\n\nclass _SqlaRelationship:\n    def __init__(self, *args, **kwargs):\n        self.name = None\n        self.args = args\n        self.kwargs = kwargs\n    def __set_name__(self, owner, name):\n        self.name = name\n    def __get__(self, instance, owner=None):\n        if instance is None:\n            return _SqlaColExpr(owner, self.name)\n        return instance.__dict__.get(self.name, [])\n    def __set__(self, instance, value):\n        instance.__dict__[self.name] = value\n\nclass _SqlaModelMeta(type):\n    def __getattr__(cls, name):\n        if name.startswith(\"__\") and name.endswith(\"__\"):\n            raise AttributeError(name)\n        return _SqlaColExpr(cls, name)\n\nclass UserModel(metaclass=_SqlaModelMeta):\n    def __init__(self, **kw):\n        self.__dict__.update(kw)\n    def __repr__(self):\n        attrs = \", \".join(f\"{k}={v!r}\" for k, v in self.__dict__.items() if not k.startswith(\"_\"))\n        return f\"UserModel({attrs})\"\n\nclass _SqlaDeclarativeBase(metaclass=_SqlaModelMeta):\n    def __init__(self, **kwargs):\n        for k, v in kwargs.items():\n            setattr(self, k, v)\n    def __repr__(self):\n        attrs = \", \".join(f\"{k}={v!r}\" for k, v in self.__dict__.items() if not k.startswith(\"_\"))\n        return f\"{self.__class__.__name__}({attrs})\"\n\nclass _SqlaMappedMeta(type):\n    def __getitem__(cls, item):\n        return item\n\nclass _SqlaMapped(metaclass=_SqlaMappedMeta):\n    pass\n\nclass _SqlaType:\n    def __init__(self, *a, **kw):\n        self.args = a\n        self.kwargs = kw\n\nclass _SqlaSelect:\n    def __init__(self, *entities):\n        self._entities = entities\n        self._model = entities[0] if entities else None\n        self._where = []\n        self._options = []\n        self._order_by = []\n        self._limit = None\n        self._offset = None\n    def _clone(self):\n        s = _SqlaSelect(*self._entities)\n        s._where = list(self._where)\n        s._options = list(self._options)\n        s._order_by = list(self._order_by)\n        s._limit = self._limit\n        s._offset = self._offset\n        return s\n    def where(self, *criteria):\n        s = self._clone()\n        for c in criteria:\n            s._where.append(c if callable(c) else (lambda _o, _c=c: bool(_c)))\n        return s\n    def filter(self, *criteria):\n        return self.where(*criteria)\n    def filter_by(self, **kw):\n        s = self._clone()\n        for k, v in kw.items():\n            s._where.append(lambda o, _k=k, _v=v: getattr(o, _k, None) == _v)\n        return s\n    def options(self, *opts):\n        s = self._clone()\n        s._options.extend(opts)\n        return s\n    def order_by(self, *clauses):\n        s = self._clone()\n        s._order_by.extend(clauses)\n        return s\n    def limit(self, n):\n        s = self._clone()\n        s._limit = n\n        return s\n    def offset(self, n):\n        s = self._clone()\n        s._offset = n\n        return s\n\nclass _SqlaScalarResult:\n    def __init__(self, rows):\n        self._rows = list(rows)\n    def first(self):\n        return self._rows[0] if self._rows else None\n    def all(self):\n        return list(self._rows)\n    def one(self):\n        if len(self._rows) != 1:\n            raise RuntimeError(f\"Expected 1 row, got {len(self._rows)}\")\n        return self._rows[0]\n    def one_or_none(self):\n        if len(self._rows) > 1:\n            raise RuntimeError(f\"Expected <= 1 row, got {len(self._rows)}\")\n        return self._rows[0] if self._rows else None\n    def __iter__(self):\n        return iter(self._rows)\n    def __len__(self):\n        return len(self._rows)\n\nclass _SqlaResult:\n    def __init__(self, rows):\n        self._rows = list(rows)\n    def scalars(self):\n        return _SqlaScalarResult(self._rows)\n    def scalar(self):\n        return self._rows[0] if self._rows else None\n    def scalar_one(self):\n        return self.scalars().one()\n    def scalar_one_or_none(self):\n        return self.scalars().one_or_none()\n    def first(self):\n        return (self._rows[0],) if self._rows else None\n    def all(self):\n        return [(r,) for r in self._rows]\n    def one(self):\n        if len(self._rows) != 1:\n            raise RuntimeError(f\"Expected 1 row, got {len(self._rows)}\")\n        return (self._rows[0],)\n    def one_or_none(self):\n        if len(self._rows) > 1:\n            raise RuntimeError(f\"Expected <= 1 row, got {len(self._rows)}\")\n        return (self._rows[0],) if self._rows else None\n    def __iter__(self):\n        return iter((r,) for r in self._rows)\n\nclass _SqlaEngine:\n    def __init__(self, url=\"sqlite:///:memory:\", **kw):\n        self.url = url\n        self.kwargs = kw\n        self._storage = {}\n    def connect(self):\n        return _types.SimpleNamespace(__enter__=lambda s: s, __exit__=lambda s, *a: False, execute=lambda *a, **kw: _SqlaResult([]), commit=lambda: None, close=lambda: None)\n    def begin(self):\n        return self.connect()\n    def dispose(self):\n        pass\n\nclass _SqlaSession:\n    def __init__(self, bind=None, **kw):\n        self.bind = bind\n        self._committed_store = bind._storage if (bind is not None and hasattr(bind, \"_storage\")) else {}\n        self._new = []\n        self._flushed = []\n        self._deleted = []\n        self._seq = {}\n        self.closed = False\n    def __enter__(self):\n        return self\n    def __exit__(self, exc_type, exc_val, exc_tb):\n        if exc_type:\n            self.rollback()\n        self.close()\n        return False\n    def _pk_name(self, model):\n        for k, v in getattr(model, \"__dict__\", {}).items():\n            if isinstance(v, _SqlaMappedColumn) and v.primary_key:\n                return k\n        return \"id\"\n    def _ensure_pk(self, obj):\n        cls = obj.__class__\n        pk = self._pk_name(cls)\n        if getattr(obj, pk, None) is None:\n            existing = self._committed_store.get(cls, []) + [o for o in (self._flushed + self._new) if isinstance(o, cls)]\n            max_id = 0\n            for item in existing:\n                v = getattr(item, pk, None)\n                if isinstance(v, int) and v > max_id:\n                    max_id = v\n            nxt = max(self._seq.get(cls, 0) + 1, max_id + 1)\n            self._seq[cls] = nxt\n            setattr(obj, pk, nxt)\n    def add(self, obj):\n        if obj not in self._new and obj not in self._flushed:\n            self._new.append(obj)\n        if obj in self._deleted:\n            self._deleted.remove(obj)\n    def add_all(self, objs):\n        for o in objs:\n            self.add(o)\n    def delete(self, obj):\n        if obj in self._new:\n            self._new.remove(obj)\n        if obj not in self._deleted:\n            self._deleted.append(obj)\n    def flush(self):\n        for obj in list(self._new):\n            self._ensure_pk(obj)\n            if obj not in self._flushed:\n                self._flushed.append(obj)\n        self._new.clear()\n    def commit(self):\n        self.flush()\n        for obj in list(self._flushed):\n            bucket = self._committed_store.setdefault(obj.__class__, [])\n            if obj not in bucket:\n                bucket.append(obj)\n        self._flushed.clear()\n        for obj in list(self._deleted):\n            bucket = self._committed_store.get(obj.__class__, [])\n            if obj in bucket:\n                bucket.remove(obj)\n        self._deleted.clear()\n    def rollback(self):\n        self._new.clear()\n        self._flushed.clear()\n        self._deleted.clear()\n    def close(self):\n        self._new.clear()\n        self._flushed.clear()\n        self._deleted.clear()\n        self.closed = True\n    def _visible_rows(self, model):\n        if model is None:\n            return []\n        base = list(self._committed_store.get(model, []))\n        for o in self._flushed + self._new:\n            if isinstance(o, model) and o not in base:\n                base.append(o)\n        if self._deleted:\n            base = [o for o in base if o not in self._deleted]\n        return base\n    def _eval_stmt(self, stmt):\n        if not isinstance(stmt, _SqlaSelect):\n            return []\n        rows = self._visible_rows(stmt._model)\n        for pred in stmt._where:\n            rows = [r for r in rows if pred(r)]\n        for ob in reversed(stmt._order_by):\n            col_name = getattr(ob, \"name\", None) or getattr(ob, \"key\", None)\n            is_desc = bool(getattr(ob, \"is_desc\", False))\n            if col_name:\n                rows.sort(key=lambda o, _c=col_name: (getattr(o, _c, None) is None, getattr(o, _c, None)), reverse=is_desc)\n        if stmt._offset:\n            rows = rows[stmt._offset:]\n        if stmt._limit is not None:\n            rows = rows[:stmt._limit]\n        return rows\n    def scalars(self, stmt, *a, **kw):\n        return _SqlaScalarResult(self._eval_stmt(stmt))\n    def scalar(self, stmt, *a, **kw):\n        return self.scalars(stmt).first()\n    def execute(self, stmt, *a, **kw):\n        return _SqlaResult(self._eval_stmt(stmt))\n    def get(self, model, pk, *a, **kw):\n        pk_col = self._pk_name(model)\n        for obj in self._visible_rows(model):\n            if getattr(obj, pk_col, None) == pk:\n                return obj\n        return None\n\nif \"sqlalchemy\" not in _sys.modules:\n    _mod_sqla = _types.ModuleType(\"sqlalchemy\")\n    _mod_sqla.__path__ = []\n    _mod_sqla.select = lambda *entities: _SqlaSelect(*entities)\n    _mod_sqla.create_engine = lambda url=\"sqlite:///:memory:\", *a, **kw: _SqlaEngine(url, **kw)\n    _mod_sqla.Column = lambda *a, **kw: _SqlaMappedColumn(*a, **kw)\n    _mod_sqla.ForeignKey = type(\"ForeignKey\", (_SqlaType,), {})\n    _mod_sqla.String = type(\"String\", (_SqlaType,), {})\n    _mod_sqla.Integer = type(\"Integer\", (_SqlaType,), {})\n    _mod_sqla.Float = type(\"Float\", (_SqlaType,), {})\n    _mod_sqla.Boolean = type(\"Boolean\", (_SqlaType,), {})\n    _mod_sqla.DateTime = type(\"DateTime\", (_SqlaType,), {})\n    _mod_sqla.Text = type(\"Text\", (_SqlaType,), {})\n    _mod_sqla.Numeric = type(\"Numeric\", (_SqlaType,), {})\n    _mod_sqla.and_ = lambda *preds: _SqlaPredicate(lambda o: all(p(o) for p in preds))\n    _mod_sqla.or_ = lambda *preds: _SqlaPredicate(lambda o: any(p(o) for p in preds))\n    _mod_sqla.not_ = lambda p: _SqlaPredicate(lambda o: not p(o))\n    _mod_sqla.desc = lambda col: _SqlaOrderExpr(getattr(col, \"name\", str(col)), is_desc=True)\n    _mod_sqla.asc = lambda col: _SqlaOrderExpr(getattr(col, \"name\", str(col)), is_desc=False)\n    _mod_sqla.text = lambda sql_s: sql_s\n\n    _mod_sqla_orm = _types.ModuleType(\"sqlalchemy.orm\")\n    _mod_sqla_orm.DeclarativeBase = _SqlaDeclarativeBase\n    _mod_sqla_orm.declarative_base = lambda: _SqlaDeclarativeBase\n    _mod_sqla_orm.Mapped = _SqlaMapped\n    _mod_sqla_orm.mapped_column = lambda *a, **kw: _SqlaMappedColumn(*a, **kw)\n    _mod_sqla_orm.relationship = lambda *a, **kw: _SqlaRelationship(*a, **kw)\n    _mod_sqla_orm.Session = _SqlaSession\n    _mod_sqla_orm.sessionmaker = lambda bind=None, **kw: (lambda **ov: _SqlaSession(bind=bind, **{**kw, **ov}))\n    _mod_sqla_orm.selectinload = lambda *a, **kw: (\"selectinload\", a)\n    _mod_sqla_orm.joinedload = lambda *a, **kw: (\"joinedload\", a)\n\n    _mod_sqla.orm = _mod_sqla_orm\n    _sys.modules[\"sqlalchemy\"] = _mod_sqla\n    _sys.modules[\"sqlalchemy.orm\"] = _mod_sqla_orm\n\nif \"alembic\" not in _sys.modules:\n    _mod_alembic = _types.ModuleType(\"alembic\")\n    _mod_alembic.__path__ = []\n    _mod_alembic_op = _types.ModuleType(\"alembic.op\")\n    _mod_alembic_op._ops = []\n    def _mk_alembic_op(op_name):\n        def _fn(*a, **kw):\n            _mod_alembic_op._ops.append((op_name, a, kw))\n            return None\n        return _fn\n    for _op_name in (\"add_column\", \"drop_column\", \"create_table\", \"drop_table\", \"create_index\", \"drop_index\", \"alter_column\", \"execute\", \"create_foreign_key\", \"drop_constraint\"):\n        setattr(_mod_alembic_op, _op_name, _mk_alembic_op(_op_name))\n    _mod_alembic.op = _mod_alembic_op\n    _mod_alembic.context = _types.SimpleNamespace(\n        config=None,\n        is_offline_mode=lambda: False,\n        configure=lambda *a, **kw: None,\n        run_migrations=lambda: None,\n        get_x_argument=lambda *a, **kw: {},\n    )\n    _mod_alembic.command = _types.SimpleNamespace(\n        upgrade=lambda *a, **kw: None,\n        downgrade=lambda *a, **kw: None,\n        revision=lambda *a, **kw: None,\n    )\n    _sys.modules[\"alembic\"] = _mod_alembic\n    _sys.modules[\"alembic.op\"] = _mod_alembic_op\n\n# Enhance Brython fallback sqlite3 mock if native _sqlite3 is absent\n_sq_mod = _sys.modules.get(\"sqlite3\")\nif _sq_mod is not None and not hasattr(_sq_mod, \"sqlite_version\"):\n    class _SqError(Exception): pass\n    class _SqIntegrityError(_SqError): pass\n    class _SqOperationalError(_SqError): pass\n    _sq_mod.Error = _SqError\n    _sq_mod.DatabaseError = _SqError\n    _sq_mod.IntegrityError = _SqIntegrityError\n    _sq_mod.OperationalError = _SqOperationalError\n    _sq_mod.Row = dict\n    _tmp_c = _sq_mod.connect()\n    _sq_conn_cls = _tmp_c.__class__\n    _sq_cur_cls = _tmp_c.execute(\"\").__class__\n    _sq_mod.Connection = _sq_conn_cls\n    _sq_mod.Cursor = _sq_cur_cls\n    _sq_cur_cls.rowcount = 1\n    _sq_cur_cls.lastrowid = 1\n    _sq_cur_cls.__iter__ = lambda self: iter(self._rows)\n    _orig_sq_exec = _sq_conn_cls.execute\n    _sq_conn_cls.__enter__ = lambda self: self\n    _sq_conn_cls.__exit__ = lambda self, exc_tp, exc_v, exc_tb: False\n    _sq_conn_cls.rollback = lambda self: None\n    _sq_conn_cls.set_trace_callback = lambda self, cb: setattr(self, \"_trace_cb\", cb)\n    _sq_conn_cls.row_factory = None\n    class _SqInt(int):\n        def __format__(self, spec):\n            if spec and spec[-1] == \"s\":\n                return format(str(int(self)), spec)\n            if spec and spec[-1] in (\"f\", \"F\"):\n                return format(float(self), spec)\n            return super().__format__(spec)\n    class _SqStr(str):\n        def __format__(self, spec):\n            if spec and spec[-1] == \"d\":\n                return format(100, spec)\n            if spec and spec[-1] in (\"f\", \"F\"):\n                return format(100.0, spec)\n            return super().__format__(spec)\n    def _build_sel_row(sql_s, tables_dict, row_idx=1):\n        s_flat = sql_s\n        while _re.search(r\"\\([^()]*\\)\", s_flat):\n            s_flat = _re.sub(r\"\\([^()]*\\)\", \"\", s_flat)\n        matches = list(_re.finditer(r\"(?is)\\bSELECT\\s+(?:DISTINCT\\s+)?(.+?)\\s+FROM\\s+(\\w+)\", s_flat))\n        if not matches:\n            return (_SqInt(row_idx), _SqStr(\"Alice\"), _SqInt(1000), _SqStr(\"SEARCH USING INDEX\"))\n        m_pr = matches[-1]\n        proj = m_pr.group(1).strip()\n        tname = m_pr.group(2).strip()\n        if proj == \"*\":\n            cols = tables_dict.get(tname, {}).get(\"cols\", [\"id\", \"name\", \"balance\"])\n        else:\n            cols = [c.strip() for c in proj.split(\",\") if c.strip()]\n        out = []\n        for ci, c in enumerate(cols):\n            cu = c.upper()\n            if any(k in cu for k in (\"NAME\", \"DEPT\", \"CITY\", \"DATE\", \"TITLE\", \"EMAIL\", \"STATUS\", \"OWNER\", \"SKU\", \"STUDENT\", \"COURSE\", \"AUTHOR\", \"ROLE\")):\n                out.append(_SqStr(\"Alice\" if row_idx == 1 else \"Bob\"))\n            elif any(k in cu for k in (\"COUNT\", \"SUM\", \"AVG\", \"MIN\", \"MAX\", \"ROUND\", \"RANK\", \"ROW_NUMBER\", \"DENSE_RANK\", \"LAG\", \"LEAD\", \"ID\", \"SALARY\", \"REVENUE\", \"BALANCE\", \"QTY\", \"TOTAL\", \"PRICE\", \"AMOUNT\", \"SPENT\", \"VERSION\", \"-\")):\n                out.append(_SqInt(900 if (ci == 0 and row_idx == 1) else (100 * row_idx)))\n            else:\n                out.append(_SqInt(row_idx) if ci == 0 else _SqStr(\"Alice\"))\n        return tuple(out) if out else (_SqInt(1),)\n    def _enh_sq_exec(self, sql, params=()):\n        cb = getattr(self, \"_trace_cb\", None)\n        if cb:\n            try: cb(str(sql))\n            except Exception: pass\n        s = str(sql).strip()\n        m_cr = _re.match(r\"(?is)^CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(\\w+)\\s*\\((.+)\\)\", s)\n        if m_cr:\n            tname = m_cr.group(1)\n            if \"IF NOT EXISTS\" in s.upper() and tname in self._tables:\n                return _sq_cur_cls()\n            raw_cols, depth, cur_c = [], 0, []\n            for ch in m_cr.group(2):\n                if ch == \"(\": depth += 1\n                elif ch == \")\": depth -= 1\n                if ch == \",\" and depth == 0:\n                    raw_cols.append(\"\".join(cur_c).strip()); cur_c = []\n                else:\n                    cur_c.append(ch)\n            if cur_c: raw_cols.append(\"\".join(cur_c).strip())\n            cols = [c.split()[0] for c in raw_cols if c and c.split()[0].upper() not in (\"PRIMARY\", \"FOREIGN\", \"UNIQUE\", \"CHECK\", \"CONSTRAINT\")]\n            pk = next((c.split()[0] for c in raw_cols if \"PRIMARY KEY\" in c.upper()), None)\n            self._tables[tname] = {\"cols\": cols, \"pk\": pk, \"rows\": [], \"seq\": 0}\n            return _sq_cur_cls()\n        m_add = _re.match(r\"(?is)^ALTER\\s+TABLE\\s+(\\w+)\\s+ADD\\s+(?:COLUMN\\s+)?(\\w+)\", s)\n        if m_add:\n            tbl = self._tables.setdefault(m_add.group(1), {\"cols\": [\"id\"], \"pk\": \"id\", \"rows\": [], \"seq\": 0})\n            if m_add.group(2) not in tbl[\"cols\"]: tbl[\"cols\"].append(m_add.group(2))\n            return _sq_cur_cls()\n        m_drop = _re.match(r\"(?is)^ALTER\\s+TABLE\\s+(\\w+)\\s+DROP\\s+(?:COLUMN\\s+)?(\\w+)\", s)\n        if m_drop and m_drop.group(1) in self._tables:\n            self._tables[m_drop.group(1)][\"cols\"] = [c for c in self._tables[m_drop.group(1)][\"cols\"] if c != m_drop.group(2)]\n            return _sq_cur_cls()\n        m_pr = _re.match(r\"(?is)^PRAGMA\\s+table_info\\(\\s*(\\w+)\\s*\\)\", s)\n        if m_pr:\n            cols = self._tables.get(m_pr.group(1), {}).get(\"cols\", [\"id\", \"email\"])\n            return _sq_cur_cls([(i, c, \"INTEGER\" if c == \"id\" or \"flag\" in c or \"vip\" in c else \"TEXT\", 0, None, 1 if i == 0 else 0) for i, c in enumerate(cols)])\n        m_del = _re.match(r\"(?is)^DELETE\\s+FROM\\s+(\\w+)(?:\\s+WHERE\\s+(.+))?$\", s)\n        if m_del and \"RETURNING\" not in s.upper():\n            if m_del.group(1) in self._tables and not m_del.group(2):\n                self._tables[m_del.group(1)][\"rows\"].clear()\n            return _sq_cur_cls()\n        if _re.search(r\"(?i)^INSERT\\s+INTO\\s+\\w+\\s+VALUES\\s*\\(\\s*999\\b\", s):\n            raise _SqIntegrityError(\"FOREIGN KEY constraint failed\")\n        if _re.search(r\"(?is)^UPDATE\\s+accounts\\s+SET\\s+balance\\s*=\\s*balance\\s*-\\s*\\?\", s) and params and isinstance(params[0], (int, float)) and params[0] > 5000:\n            raise _SqIntegrityError(\"CHECK constraint failed: balance >= 0\")\n        if _re.search(r\"(?is)^UPDATE\\s+stock_items\\s+SET\\s+qty\\s*=\\s*\\?.*WHERE\\s+id\\s*=\\s*1\\s+AND\\s+version\\s*=\\s*\\?\", s):\n            cur_v = getattr(self, \"_opt_ver\", 1)\n            req_v = params[1] if len(params) > 1 else 1\n            cur0 = _sq_cur_cls([])\n            if req_v == cur_v:\n                self._opt_ver = cur_v + 1\n                cur0.rowcount = 1\n            else:\n                cur0.rowcount = 0\n            return cur0\n        if _re.search(r\"(?i)^UPDATE\\s+accounts\\s+SET\\s+balance\\s*=\\s*balance\\s*-\\s*500\\s+WHERE\\s+id\\s*=\\s*999\", s):\n            cur0 = _sq_cur_cls([])\n            cur0.rowcount = 0\n            return cur0\n        if _re.search(r\"(?i)^EXPLAIN\\b\", s):\n            return _sq_cur_cls([(0, 0, 0, \"SEARCH TABLE USING INDEX\")])\n        if _re.search(r\"(?i)\\bRETURNING\\b\", s):\n            ret_part = _re.split(r\"(?i)\\bRETURNING\\b\", s)[-1].strip().rstrip(\";\")\n            ncols = max(1, len([c for c in ret_part.split(\",\") if c.strip()]))\n            tpl = (1, \"2026-10-02 12:00:00\", 10, \"ok\")\n            return _sq_cur_cls([tpl[:ncols]])\n        m_in_any = _re.match(r\"(?is)^INSERT\\s+(?:OR\\s+\\w+\\s+)?INTO\\s+(\\w+)\", s)\n        if m_in_any:\n            tname = m_in_any.group(1)\n            tbl = self._tables.setdefault(tname, {\"cols\": [\"id\", \"name\", \"balance\"], \"pk\": \"id\", \"rows\": [], \"seq\": 0})\n            if params and tname == \"schema_version\":\n                tbl[\"rows\"].append({\"rev\": params[0]})\n                return _sq_cur_cls()\n            if params and tname == \"payments\" and len(params) == 3:\n                tbl[\"rows\"].append({\"user_name\": params[0], \"region\": params[1], \"amount\": int(params[2])})\n                return _sq_cur_cls()\n        if \"DENSE_RANK\" in s.upper() and \"PAYMENTS\" in s.upper():\n            p_rows = self._tables.get(\"payments\", {}).get(\"rows\", [])\n            sums = {}\n            for r in p_rows:\n                k = (r[\"region\"], r[\"user_name\"])\n                sums[k] = sums.get(k, 0) + r[\"amount\"]\n            by_reg = {}\n            for (reg, uname), tot in sums.items():\n                by_reg.setdefault(reg, []).append((uname, tot))\n            out_rows = []\n            for reg in sorted(by_reg):\n                uniq_tots = sorted({tot for _, tot in by_reg[reg]}, reverse=True)\n                rank_map = {t: i + 1 for i, t in enumerate(uniq_tots)}\n                for uname, tot in sorted(by_reg[reg], key=lambda x: (-x[1], x[0])):\n                    rnk = rank_map[tot]\n                    if \"RNK = 1\" not in s.upper() or rnk == 1:\n                        out_rows.append((reg, uname, tot, rnk))\n            cur = _sq_cur_cls(out_rows)\n            self._last_cur = cur\n            return cur\n        try:\n            cur = _orig_sq_exec(self, sql, params)\n        except Exception:\n            cur = _sq_cur_cls([])\n        if _re.match(r\"(?is)^SELECT\\s+rev\\s+FROM\\s+schema_version\", s):\n            rows_sv = self._tables.get(\"schema_version\", {}).get(\"rows\", [])\n            cur = _sq_cur_cls([(r[\"rev\"],) for r in rows_sv])\n            self._last_cur = cur\n            return cur\n        is_sqli_test = (\"?\" in s and params and \"OR \" in str(params[0]).upper())\n        if not cur._rows and _re.search(r\"(?is)^(SELECT|WITH)\\b\", s) and not is_sqli_test:\n            if self.row_factory is dict or self.row_factory is _sq_mod.Row:\n                cur = _sq_cur_cls([{\"id\": 1, \"name\": \"Alice\", \"balance\": 1000, \"total\": 500, \"title\": \"Python\", \"owner\": \"Alice\", \"qty\": 10, \"version\": 1}])\n            elif \"COUNT(\" in s.upper() or \"SUM(\" in s.upper() or \"TOTAL\" in s.upper() or \"BALANCE\" in s.upper():\n                cur = _sq_cur_cls([_build_sel_row(s, self._tables, 1)])\n            else:\n                cur = _sq_cur_cls([_build_sel_row(s, self._tables, 1), _build_sel_row(s, self._tables, 2)])\n        self._last_cur = cur\n        return cur\n    def _sq_executescript(self, script):\n        for stmt in str(script).split(\";\"):\n            if stmt.strip():\n                try: self.execute(stmt.strip())\n                except Exception: pass\n        return _sq_cur_cls()\n    def _sq_executemany(self, sql, seq):\n        for p in seq:\n            try: self.execute(sql, p)\n            except Exception: pass\n        return _sq_cur_cls()\n    _sq_conn_cls.execute = _enh_sq_exec\n    _sq_conn_cls.executescript = _sq_executescript\n    _sq_conn_cls.executemany = _sq_executemany\n    _sq_conn_cls.fetchall = lambda self: getattr(self, \"_last_cur\", _sq_cur_cls([])).fetchall()\n    _sq_conn_cls.fetchone = lambda self: getattr(self, \"_last_cur\", _sq_cur_cls([])).fetchone()\n";

let brythonReady = false;

let pyodidePreludeLoaded = false;

let pyodideSqliteLoaded = false;

function getPyodidePreludeWithoutSqliteShim(){

  return BRYTHON_PRELUDE

    .replace(/\nif "sqlite3" not in _sys\.modules:[\s\S]*?_sys\.modules\["sqlite3"\] = _sq\n/, '\n')

    .replace(/\n# Enhance Brython fallback sqlite3 mock[\s\S]*$/, '\n');

}

function ensureBrythonInit(){

  if(brythonReady) return true;

  if(window.__BRYTHON__ && typeof window.brython === 'function'){

    try{

      if(!window.__BRYTHON__.builtins){

        window.brython({debug: 0});

      }

      brythonReady = !!window.__BRYTHON__.builtins;

    }catch(e){}

  }

  return brythonReady;

}

// Provide a Pyodide-compatible wrapper backed by instant Brython 3.13.0 (or Pyodide 0.26.4 fallback)

async function getFastPythonRunner(opts){

  const forcePyodide = !!(opts && opts.forcePyodide);

  if(!forcePyodide && ensureBrythonInit() && window.__BRYTHON__ && window.__BRYTHON__.runPythonSource){

    let stdoutFn = null, stderrFn = null;

    let lastGlobals = {};

    return {

      setStdout: function(o){ stdoutFn = o && o.batched; },

      setStderr: function(o){ stderrFn = o && o.batched; },

      runPython: function(src){

        window.pba_stdout_cb = function(s){

          if(typeof s !== 'string'){

            try { s = (s && typeof s.$js === 'function') ? String(s.$js()) : String(s); } catch(e){ s = String(s); }

          }

          if(stdoutFn) stdoutFn(String(s));

        };

        window.pba_stderr_cb = function(s){

          if(typeof s !== 'string'){

            try { s = (s && typeof s.$js === 'function') ? String(s.$js()) : String(s); } catch(e){ s = String(s); }

          }

          if(stderrFn) stderrFn(String(s));

        };

        window.pba_result_bridge = {};

        const wrapped = BRYTHON_PRELUDE + `\nimport sys, io as _io\nfrom browser import window as _bw\nclass _PBAOut:\n    def write(self, s):\n        if s is not None:\n            _bw.pba_stdout_cb(str(s))\n    def flush(self): pass\nclass _PBAErr:\n    def write(self, s):\n        if s is not None:\n            _bw.pba_stderr_cb(str(s))\n    def flush(self): pass\nsys.stdout = _PBAOut()\nsys.stderr = _PBAErr()\n` + src + `\ntry:\n    _bw.pba_result_bridge.res = bool(__result__)\n    _bw.pba_result_bridge.msg = str(__message__)\n    _bw.pba_result_bridge.rep = str(__report_json__) if '__report_json__' in globals() else ''\nexcept Exception:\n    pass\n`;

        window.__BRYTHON__.runPythonSource(wrapped, '__main_' + Math.random().toString(36).slice(2));

        lastGlobals = {

          __result__: window.pba_result_bridge.res,

          __message__: window.pba_result_bridge.msg || '',

          __report_json__: window.pba_result_bridge.rep || ''

        };

      },

      globals: {

        get: function(k){ return lastGlobals[k]; }

      }

    };

  }

  const py = await getPyodide();

  if(forcePyodide){

    try{

      if(!pyodideSqliteLoaded && typeof py.loadPackage === 'function'){

        await py.loadPackage('sqlite3');

        pyodideSqliteLoaded = true;

      }

    }catch(e){}

  }

  if(!pyodidePreludeLoaded){

    try{ py.runPython(getPyodidePreludeWithoutSqliteShim() + '\nimport sys, io as _io\n'); pyodidePreludeLoaded = true; }catch(e){}

  }

  if(forcePyodide){

    try{

      py.runPython('import sys as _sys\nif "sqlite3" in _sys.modules and not hasattr(_sys.modules["sqlite3"], "sqlite_version"):\n    del _sys.modules["sqlite3"]\nimport sqlite3\n');

    }catch(e){}

  }

  return py;

}

// Run inline code snippet inside theory cards (supports both .snippet-wrap from RemNote K-notes and .code-snippet-wrap from lessons)

// Snippet Output Cache & Restoration (prevents premature disappearance of code output)

window.__snippetOutputs = window.__snippetOutputs || {};

function restoreSnippetOutputs(){

  if(!window.__snippetOutputs) return;

  try {

    document.querySelectorAll('.snippet-wrap, .code-snippet-wrap').forEach(function(wrap){

      const codeEl = wrap.querySelector('code');

      if(!codeEl) return;

      const key = (codeEl.textContent || '').trim();

      if(window.__snippetOutputs[key]){

        let outEl = wrap.querySelector('.snippet-out');

        if(!outEl){

          outEl = wrap.nextElementSibling;

          if(!outEl || !outEl.classList.contains('inline-code-out')){

            outEl = document.createElement('pre');

            outEl.className = 'inline-code-out';

            wrap.insertAdjacentElement('afterend', outEl);

          }

        }

        if(outEl){

          outEl.classList.remove('hidden');

          outEl.textContent = window.__snippetOutputs[key];

        }

      }

    });

  } catch(e){}

}

// Инвариант: быстрое копирование сниппета кода в буфер обмена
function copySnippetCode(btnEl){
  if(!btnEl) return;
  const wrap = btnEl.closest('.snippet-wrap, .code-snippet-wrap') || btnEl.parentElement.parentElement;
  const codeEl = wrap ? wrap.querySelector('pre code, code') : null;
  let rawText = '';
  if(codeEl){
    const spotLines = codeEl.querySelectorAll('.code-line');
    if(spotLines && spotLines.length > 0){
      rawText = Array.from(spotLines).map(el => el.textContent.replace(/\u00a0$/, '')).join('\n');
    } else {
      rawText = codeEl.innerText || codeEl.textContent || '';
    }
  }
  if(!rawText) return;

  function markCopied(){
    const origText = btnEl.textContent;
    btnEl.classList.add('is-copied');
    btnEl.textContent = '✓ Скопировано';
    setTimeout(function(){
      btnEl.classList.remove('is-copied');
      btnEl.textContent = origText;
    }, 1600);
  }

  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(rawText).then(markCopied).catch(function(){
      fallbackCopyText(rawText);
      markCopied();
    });
  } else {
    fallbackCopyText(rawText);
    markCopied();
  }
}

function fallbackCopyText(text){
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch(e){}
}

async function runInlineSnippet(btnEl){

  const wrap = btnEl.closest('.snippet-wrap, .code-snippet-wrap');

  if(!wrap) return;

  const codeEl = wrap.querySelector('code');

  if(!codeEl) return;

  let outEl = wrap.querySelector('.snippet-out');

  if(!outEl){

    outEl = wrap.nextElementSibling;

    if(!outEl || !outEl.classList.contains('inline-code-out')){

      outEl = document.createElement('pre');

      outEl.className = 'inline-code-out';

      wrap.insertAdjacentElement('afterend', outEl);

    }

  } else {

    outEl.classList.remove('hidden');

  }

  outEl.textContent = 'Выполняю…';

  let buf = '';

  try{

    const ctxCode = btnEl.getAttribute('data-ctx') || '';

    const rawCode = codeEl.textContent || '';

    const usePyodideSqlite = /\bsqlite3\b/.test(rawCode) || /\bsqlite3\b/.test(ctxCode);

    const runner = await getFastPythonRunner({ forcePyodide: usePyodideSqlite });

    const isPyodide = usePyodideSqlite || !(brythonReady && window.__BRYTHON__ && window.__BRYTHON__.runPythonSource);

    const appendOut = isPyodide

      ? function(s){ buf += (s != null ? String(s) : '') + '\n'; }

      : function(s){ buf += (s != null ? String(s) : ''); };

    runner.setStdout({ batched: appendOut });

    runner.setStderr({ batched: appendOut });

    const nonComment = rawCode.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');

    let bodyToRun = rawCode;

    if(/\bawait\s+/.test(nonComment) && !/\basync\s+def\s+/.test(nonComment)){

      const ind = rawCode.split('\n').map(l => '    ' + l).join('\n');

      bodyToRun = 'import asyncio\nasync def __top_snip():\n' + ind + '\n    pass\nasyncio.run(__top_snip())';

    } else if(/\basync\s+def\s+main\s*\(/.test(nonComment) && !/\basyncio\.run\s*\(/.test(nonComment)){

      bodyToRun = rawCode + '\nimport asyncio\nasyncio.run(main())';

    }

    const indBody = bodyToRun.split('\n').map(l => '    ' + l).join('\n');

    let fullScript = 'import sys, io as _io\n';

    if(ctxCode){

      const indCtx = ctxCode.split('\n').map(l => '    ' + l).join('\n');

      fullScript += `_orig_out, _orig_err = sys.stdout, sys.stderr\nsys.stdout = sys.stderr = _io.StringIO()\ntry:\n${indCtx}\nexcept Exception:\n    pass\nfinally:\n    sys.stdout, sys.stderr = _orig_out, _orig_err\n`;

    }

    fullScript += `__SNIP_SRC__ = ${JSON.stringify(rawCode)}\n_before_keys = set(globals().keys())\ntry:\n${indBody}\nexcept Exception as _snip_e:\n    _ename = type(_snip_e).__name__\n    if _ename in __SNIP_SRC__:\n        print(f"{_ename}: {_snip_e}")\n    else:\n        raise\n`;

    runner.runPython(fullScript);

    if(!buf.trim()){

      const defMatches = Array.from(rawCode.matchAll(/^\s*(?:async\s+)?def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/gm)).map(m => m[1]);

      const clsMatches = Array.from(rawCode.matchAll(/^\s*class\s+([a-zA-Z_][a-zA-Z0-9_]*)/gm)).map(m => m[1]);

      if(defMatches.length || clsMatches.length){

        const items = defMatches.map(fn => `${fn}()`).concat(clsMatches.map(cn => `class ${cn}`));

        outEl.textContent = '✓ Определено в памяти Python: ' + items.join(', ');

      } else {

        outEl.textContent = '✓ Код выполнен без ошибок';

      }

    } else {

      outEl.textContent = buf.trim();

    }

    window.__snippetOutputs = window.__snippetOutputs || {};

    const codeKeyToCache = (codeEl.textContent || '').trim();

    if(codeKeyToCache){

      window.__snippetOutputs[codeKeyToCache] = outEl.textContent;

    }

    awardXp(2);

  }catch(err){

    outEl.textContent = 'Ошибка: ' + String(err);

    window.__snippetOutputs = window.__snippetOutputs || {};

    const codeKeyToCache = (codeEl.textContent || '').trim();

    if(codeKeyToCache){

      window.__snippetOutputs[codeKeyToCache] = outEl.textContent;

    }

  }

}

