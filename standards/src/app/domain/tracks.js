import { LESSONS } from '../../data/chunks_bridge.js';
import {
  ALGO_MASTERY,
  ARCH_MASTERY,
  BACKEND_MASTERY,
  DB_MASTERY,
  EXTRA_LESSONS,
  HR_MASTERY,
  INFRA_MASTERY,
  PY_MASTERY,
  WEB_MASTERY,
} from '../../data/tracks_bridge.js';
import { playSound } from '../core/audio.js';
import { getIdeSolvedMap, saveState } from '../core/persistence.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { getCleanSkillFids } from './tracks_utils.js';

/** @type {Record<string, import('../types.d.ts').TrackConfig>} */
export const MASTERY_TRACKS = {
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

    skills: [],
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

    skills: [],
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

    skills: [],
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

    skills: [],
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

    skills: [],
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

    skills: [],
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

    skills: [],
  },
};

/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_HR_SKILLS = [];
/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_PY_SKILLS = [];
/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_WEB_SKILLS = [];
/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_BACKEND_SKILLS = [];
/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_ALGO_SKILLS = [];
/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_DB_SKILLS = [];
/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_ARCH_SKILLS = [];
/** @type {import('../types.d.ts').SkillObj[]} */
export const ALL_INFRA_SKILLS = [];
/** @type {Record<string, import('../types.d.ts').SkillObj>} */
export const PY_SKILLS_BY_ID = {};

export const ALL_NOTES_COMBINED = Object.assign(
  {},
  HR_MASTERY.notes,
  PY_MASTERY.notes,
  WEB_MASTERY.notes,
  BACKEND_MASTERY.notes,
  ALGO_MASTERY.notes,
  DB_MASTERY.notes,
  ARCH_MASTERY.notes,
  INFRA_MASTERY.notes
);

export const ALL_DECKS_COMBINED = Object.assign(
  {},
  HR_MASTERY.decks,
  PY_MASTERY.decks,
  WEB_MASTERY.decks,
  BACKEND_MASTERY.decks,
  ALGO_MASTERY.decks,
  DB_MASTERY.decks,
  ARCH_MASTERY.decks,
  INFRA_MASTERY.decks
);

export const ALL_UNIT_TESTS_COMBINED = Object.assign(
  {},
  HR_MASTERY.unitTests,
  PY_MASTERY.unitTests,
  WEB_MASTERY.unitTests,
  BACKEND_MASTERY.unitTests,
  ALGO_MASTERY.unitTests,
  DB_MASTERY.unitTests,
  ARCH_MASTERY.unitTests,
  INFRA_MASTERY.unitTests
);

/** @type {import('../types.d.ts').UnitObj[]} */
export const ALL_UNITS_COMBINED = [].concat(
  HR_MASTERY.units,
  PY_MASTERY.units,
  WEB_MASTERY.units,
  BACKEND_MASTERY.units,
  ALGO_MASTERY.units,
  DB_MASTERY.units,
  ARCH_MASTERY.units,
  INFRA_MASTERY.units
);

/** @param {string | number | null | undefined} idOrSid */
export function resolveSkillOrUnit(idOrSid) {
  if (!idOrSid) return null;
  const raw = String(idOrSid).trim();
  const clean = raw.replace(/^#\/?/, '').replace(/^(?:lesson|unit|skill)[/-]/i, '');
  if (PY_SKILLS_BY_ID[clean]) return PY_SKILLS_BY_ID[clean];
  if (PY_SKILLS_BY_ID[raw]) return PY_SKILLS_BY_ID[raw];
  const u = Array.isArray(ALL_UNITS_COMBINED)
    ? ALL_UNITS_COMBINED.find((x) => x.id === clean || x.id === raw || x.id === clean.replace(/^u-?/i, ''))
    : null;
  if (u?.skills && u.skills.length > 0) {
    const activeSk = u.skills.find((s) => getSkillMP(s.id) < 80) || u.skills[0];
    return activeSk || u.skills[0];
  }
  if (/^\d+$/.test(clean)) {
    const uByNum = Array.isArray(ALL_UNITS_COMBINED)
      ? ALL_UNITS_COMBINED.find((x) => x.id === clean + '.1' || x.id === clean)
      : null;
    if (uByNum?.skills && uByNum.skills.length > 0) {
      return uByNum.skills.find((s) => getSkillMP(s.id) < 80) || uByNum.skills[0];
    }
  }
  return null;
}

/** @param {string} sid */
export function getTrackForSkill(sid) {
  const s = resolveSkillOrUnit(sid) || PY_SKILLS_BY_ID[sid];
  return (s?.trackKey && MASTERY_TRACKS[s.trackKey]) || MASTERY_TRACKS.python;
}

/** @param {string} unitId @param {string} [fallbackTrackKey] */
export function getTrackForUnit(unitId, fallbackTrackKey) {
  if (fallbackTrackKey && MASTERY_TRACKS[fallbackTrackKey]) return MASTERY_TRACKS[fallbackTrackKey];

  if (String(unitId || '').indexOf('0.') === 0) {
    return (
      MASTERY_TRACKS.hr || {
        key: 'hr',
        routePrefix: '/hr',
        title: '🗣️ Матрица Мастерства HR-скрининг',
        shortTitle: '🗣️ HR-скрининг',
        courseUnitRange: 'HR-скрининг',
        cols: 4,
        data: HR_MASTERY,
        skills: ALL_HR_SKILLS,
      }
    );
  }

  const u = ALL_UNITS_COMBINED.find((x) => x.id === unitId);

  return (u?.trackKey && MASTERY_TRACKS[u.trackKey]) || MASTERY_TRACKS.python;
}

/** @param {number | string} mp */
export function getMpBadgeTier(mp) {
  const v = Number(mp) || 0;
  if (v >= 100) return 100;
  if (v >= 80) return 80;
  if (v > 0) return 50;
  return 0;
}

/** @param {string} sid */
export function getSkillCompletionBreakdown(sid) {
  const rpc = globalThis.window ? runtimeCache.renderPassCache : null;
  if (rpc && Object.hasOwn(rpc.skills, sid)) {
    return rpc.skills[sid];
  }
  const curRev = runtimeCache.stateRevision || 1;
  const solvedMap = getIdeSolvedMap();
  const ideLen = Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 0;
  if (globalThis.window && !runtimeCache.skillBreakdownMemo)
    runtimeCache.skillBreakdownMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) };
  const bdStore = globalThis.window ? runtimeCache.skillBreakdownMemo : null;
  if (bdStore) {
    if (bdStore.rev !== curRev || bdStore.solvedRef !== solvedMap || bdStore.ideLen !== ideLen) {
      bdStore.rev = curRev;
      bdStore.solvedRef = solvedMap;
      bdStore.ideLen = ideLen;
      bdStore.map = Object.create(null);
    } else if (Object.hasOwn(bdStore.map, sid)) {
      const cached = bdStore.map[sid];
      if (rpc) rpc.skills[sid] = cached;
      return cached;
    }
  }
  ensureExtendedState();
  const s = PY_SKILLS_BY_ID[sid];
  if (!s) {
    const emptyRes = {
      totalNotes: 0,
      doneNotes: 0,
      allNotesDone: false,
      totalDecks: 0,
      doneDecks: 0,
      allDecksDone: false,
      totalTasks: 0,
      doneTasks: 0,
      allTasksDone: false,
      totalMaterials: 0,
      doneMaterials: 0,
      allMaterialsDone: false,
      examPassed: false,
      fullyCompleted: false,
      mp: 0,
    };
    if (rpc) rpc.skills[sid] = emptyRes;
    if (bdStore) bdStore.map[sid] = emptyRes;
    return emptyRes;
  }
  const kIds = Array.isArray(s.kIds) ? s.kIds.filter((k) => typeof k === 'string' && k) : [];
  const fIds = getCleanSkillFids(s);
  const tIds = getCleanSkillTids(s);

  const doneNotes = kIds.filter((/** @type {string} */ k) => state.readNotes.includes(k)).length;
  const doneDecks = fIds.filter((f) => (isDeckCompleted ? isDeckCompleted(f) : state.reviewedDecks.includes(f))).length;
  const doneTasks = tIds.filter((tid) => solvedMap[tid] === 'solved' || solvedMap[String(tid)] === 'solved').length;

  const totalNotes = kIds.length;
  const totalDecks = fIds.length;
  const totalTasks = tIds.length;
  const totalMaterials = totalNotes + totalDecks + totalTasks;
  const doneMaterials = doneNotes + doneDecks + doneTasks;

  const allNotesDone = totalNotes === 0 || doneNotes >= totalNotes;
  const allDecksDone = totalDecks === 0 || doneDecks >= totalDecks;
  const allTasksDone = totalTasks === 0 || doneTasks >= totalTasks;
  const allMaterialsDone = totalMaterials > 0 ? allNotesDone && allDecksDone && allTasksDone : true;
  const examPassed = (state.passedUnitTests || []).includes(s.unitId || '');
  const fullyCompleted = allMaterialsDone && examPassed;

  // Честная шкала 0..100: материалы (конспекты + карточки + задачи) дают до 80%, рубежный зачёт даёт +20%.
  // 100% достигается СТРОГО когда пройдены все конспекты, все колоды карточек, все задачи и сдан рубежный зачёт.
  let materialsScore = 0;
  if (allMaterialsDone) {
    materialsScore = 80;
  } else if (totalMaterials > 0 && doneMaterials > 0) {
    materialsScore = Math.max(5, Math.min(79, Math.round((doneMaterials / totalMaterials) * 80)));
  }
  const examScore = examPassed ? 20 : 0;
  const mp = fullyCompleted ? 100 : Math.min(99, materialsScore + examScore);

  const res = {
    totalNotes,
    doneNotes,
    allNotesDone,
    totalDecks,
    doneDecks,
    allDecksDone,
    totalTasks,
    doneTasks,
    allTasksDone,
    totalMaterials,
    doneMaterials,
    allMaterialsDone,
    examPassed,
    fullyCompleted,
    mp,
  };
  if (rpc) rpc.skills[sid] = res;
  if (bdStore) bdStore.map[sid] = res;
  return res;
}

/** @param {import('../types.d.ts').UnitObj | null | undefined} u */
export function getUnitCompletionSummary(u) {
  if (!u || !Array.isArray(u.skills) || u.skills.length === 0) {
    return {
      totalSkills: 0,
      doneSkills: 0,
      materialsDoneSkills: 0,
      allMaterialsDone: false,
      isUnitTestPassed: false,
      fullyCompleted: false,
      unitPct: 0,
      remainingNotes: 0,
      remainingDecks: 0,
      remainingTasks: 0,
    };
  }
  const curRev = runtimeCache.stateRevision || 1;
  const solvedMap = getIdeSolvedMap();
  const ideLen = Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 0;
  const uKey = String(u.id || '') + ':' + u.skills.length;
  if (globalThis.window && !runtimeCache.unitSummaryMemo)
    runtimeCache.unitSummaryMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) };
  const uStore = globalThis.window ? runtimeCache.unitSummaryMemo : null;
  if (uStore) {
    if (uStore.rev !== curRev || uStore.solvedRef !== solvedMap || uStore.ideLen !== ideLen) {
      uStore.rev = curRev;
      uStore.solvedRef = solvedMap;
      uStore.ideLen = ideLen;
      uStore.map = Object.create(null);
    } else if (Object.hasOwn(uStore.map, uKey)) {
      return uStore.map[uKey];
    }
  }
  ensureExtendedState();
  const isUnitTestPassed = (state.passedUnitTests || []).includes(u.id);
  const breakdowns = u.skills.map((s) => getSkillCompletionBreakdown(s.id));
  const totalSkills = breakdowns.length;
  const materialsDoneSkills = breakdowns.filter((b) => b.allMaterialsDone).length;
  const doneSkills = breakdowns.filter((b) => b.fullyCompleted).length;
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
  u.skills.forEach((s) => {
    {
      (s.kIds || []).forEach((k) => {
        if (typeof k === 'string' && !seenK.has(k)) {
          seenK.add(k);
          if (!state.readNotes.includes(k)) remainingNotes++;
        }
      });
      const fList = getCleanSkillFids(s);
      fList.forEach((f) => {
        if (typeof f === 'string' && !seenF.has(f)) {
          seenF.add(f);
          const doneF = isDeckCompleted(f);
          if (!doneF) remainingDecks++;
        }
      });
      const tList = getCleanSkillTids(s);
      tList.forEach((t) => {
        {
          const tk = String(t);
          if (!seenT.has(tk)) {
            seenT.add(tk);
            if (solvedMap[t] !== 'solved' && solvedMap[tk] !== 'solved') remainingTasks++;
          }
        }
      });
    }
  });

  const res = {
    totalSkills,
    doneSkills,
    materialsDoneSkills,
    allMaterialsDone,
    isUnitTestPassed,
    fullyCompleted,
    unitPct,
    remainingNotes,
    remainingDecks,
    remainingTasks,
  };
  if (uStore) uStore.map[uKey] = res;
  return res;
}

/** @param {string} sid */
export function getSkillMP(sid) {
  const computed = getSkillCompletionBreakdown(sid).mp;
  const stored = state?.skillMastery ? Number(state.skillMastery[sid]) || 0 : 0;
  return Math.max(computed, stored);
}

/** @param {string} sid @param {number} newMp */
export function setSkillMP(sid, newMp) {
  ensureExtendedState();
  const cur = getSkillMP(sid);
  if (newMp > cur || (newMp >= cur && (state.skillMastery[sid] || 0) < newMp)) {
    state.skillMastery[sid] = newMp;
    saveState(state);
    if (newMp > cur) playSound('mastery');
  }
}

/** @param {string} trackKey */
export function totalTrackMP(trackKey) {
  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;
  return tr.skills.reduce((acc, s) => acc + getSkillMP(s.id), 0);
}
/** @param {string} trackKey */
export function maxTrackMP(trackKey) {
  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;
  return tr.skills.length * 100;
}

/** @param {import('../types.d.ts').SkillObj | null | undefined} sk */
export function skillHasIdeTasks(sk) {
  if (!sk) return true;
  const tList = Array.isArray(sk.taskIds) ? sk.taskIds : [];
  if (tList.length > 0) return true;
  if (sk.trackKey === 'hr' || String(sk.id || '').indexOf('0.') === 0) return false;
  return true;
}

export function totalHrMP() {
  return MASTERY_TRACKS.hr ? totalTrackMP('hr') : 0;
}

export function maxHrMP() {
  return MASTERY_TRACKS.hr ? maxTrackMP('hr') : 0;
}

// 800 MP

export function totalPythonMP() {
  return totalTrackMP('python');
}

export function maxPythonMP() {
  return maxTrackMP('python');
}

// 2800 MP

export function totalWebMP() {
  return totalTrackMP('web');
}

export function maxWebMP() {
  return maxTrackMP('web');
}

// 1000 MP

export function totalBackendMP() {
  return totalTrackMP('backend');
}

export function maxBackendMP() {
  return maxTrackMP('backend');
}

// 2400 MP

export function totalAlgoMP() {
  return totalTrackMP('algorithms');
}

export function maxAlgoMP() {
  return maxTrackMP('algorithms');
}

// 1200 MP

export function totalDbMP() {
  return totalTrackMP('databases');
}

export function maxDbMP() {
  return maxTrackMP('databases');
}

// 1700 MP

export function totalArchMP() {
  return totalTrackMP('architecture');
}

export function maxArchMP() {
  return maxTrackMP('architecture');
}

// 1400 MP

export function totalInfraMP() {
  return totalTrackMP('infra');
}

export function maxInfraMP() {
  return maxTrackMP('infra');
}

// 2100 MP

/** @param {number} mp */
export function mpLabel(mp) {
  if (mp >= 100) return '👑 Мастерство (100%)';
  if (mp >= 80) return 'Материалы пройдены (' + mp + '%)';
  if (mp > 0) return 'В процессе (' + mp + '%)';
  return 'Не начато (0%)';
}

export function registerExtraLessonsData() {
  /* @INJECT:EXTRA_LESSONS */

  Object.assign(LESSONS, EXTRA_LESSONS);
}

/** @param {import('../types.d.ts').SkillObj | null | undefined} sk */
export function getCleanSkillTids(sk) {
  if (!sk) return [];
  if (!skillHasIdeTasks(sk)) return [];
  const raw = Array.isArray(sk.taskIds) && sk.taskIds.length ? sk.taskIds : [];
  const seen = new Set();
  /** @type {Array<number | string>} */
  const out = [];
  raw.forEach((tid) => {
    const tVal = /** @type {unknown} */ (tid);
    if ((typeof tVal === 'number' || typeof tVal === 'string') && tVal !== '' && !seen.has(String(tVal))) {
      seen.add(String(tVal));
      out.push(tVal);
    }
  });
  return out;
}

/** @param {string | null | undefined} fid */
export function isDeckCompleted(fid) {
  if (!fid || typeof fid !== 'string') return false;
  const rpc = globalThis.window ? runtimeCache.renderPassCache : null;
  if (rpc && Object.hasOwn(rpc.decksDone, fid)) return rpc.decksDone[fid];
  ensureExtendedState();
  let res = false;
  if (state && Array.isArray(state.reviewedDecks) && state.reviewedDecks.includes(fid)) {
    res = true;
  } else if (ALL_DECKS_COMBINED[fid]) {
    const deck = ALL_DECKS_COMBINED[fid];
    const totalCards =
      Array.isArray(deck.cards) && deck.cards.length > 0
        ? deck.cards.length
        : deck._stub
          ? Math.max(0, Number(deck.cardCount) || 0)
          : 0;
    if (totalCards > 0) {
      let allRated = true;
      for (let idx = 0; idx < totalCards; idx++) {
        const ck = fid + ':' + idx;
        const ce = state?.cardSrs?.[ck];
        const hasRealReview =
          Number(state?.cardRatings?.[ck]) > 0 ||
          Boolean(
            ce &&
              ((ce.lastReview !== null && ce.lastReview !== undefined) ||
                Number(ce.reps) > 0 ||
                Number(ce.lastGrade) > 0)
          );
        if (!hasRealReview) {
          allRated = false;
          break;
        }
      }
      if (allRated) res = true;
    }
  }
  if (rpc) rpc.decksDone[fid] = res;
  return res;
}
