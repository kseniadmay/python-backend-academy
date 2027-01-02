import { LESSON_ORDER, NODES_BY_ID } from '../../data/chunks_bridge.js';
import { HR_MASTERY } from '../../data/tracks_bridge.js';
import { getIdeSolvedMap, saveState } from '../core/persistence.js';
import { IDE_TASKS } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  ALL_ALGO_SKILLS,
  ALL_ARCH_SKILLS,
  ALL_BACKEND_SKILLS,
  ALL_DB_SKILLS,
  ALL_HR_SKILLS,
  ALL_INFRA_SKILLS,
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  ALL_WEB_SKILLS,
  getSkillMP,
  getTrackForUnit,
  getUnitCompletionSummary,
  MASTERY_TRACKS,
  PY_SKILLS_BY_ID,
} from './tracks.js';
import { DECK_TO_SKILLS_MAP, TASK_TO_SKILLS_MAP, UNITS_BY_ID } from './tracks_utils.js';

/* bumpStreak deferred until after UPGRADE_JS multi-source hydration */

/** @param {string} id */
export function isMastered(id) {
  if (state.mastered.includes(id)) return true;

  const lessonIds = LESSON_ORDER[id];

  const node = NODES_BY_ID[id];

  if (!lessonIds || !node || lessonIds.length === 0 || lessonIds.length < node.outline.length) return false;

  return lessonIds.every(function (/** @type {string} */ lid) {
    return state.completedLessons.includes(lid);
  });
}

/** @param {import('../types.d.ts').CurriculumNodeObj} node */
export function nodeState(node) {
  if (isMastered(node.id)) return 'mastered';

  const unmet = node.prereqs.filter((/** @type {string} */ p) => !isMastered(p));

  return unmet.length === 0 ? 'available' : 'locked';
}

/** @param {import('../types.d.ts').CurriculumNodeObj} node */
export function unmetPrereqs(node) {
  return node.prereqs.filter((/** @type {string} */ p) => !isMastered(p));
}

/**
 * @param {string} id
 * @param {boolean} on
 */
export function toggleMastered(id, on) {
  state.mastered = state.mastered.filter((x) => x !== id);

  if (on) state.mastered.push(id);

  saveState(state);
}

/* ================= MARKET-READINESS WAVES ARCHITECTURE (4 ECHELONS · 49 UNITS) ================= */

export const ECHELON_ORDER = ['start', 'junior', 'junior_plus', 'middle_bigtech'];

/** @type {Record<string, string>} */
const LEGACY_ECHELON_ID_MAP = {
  hr: 'start',
  screening: 'start',
  algo: 'junior',
  backend: 'junior',
  infra: 'junior_plus',
  system_design: 'middle_bigtech',
  5: 'junior_plus',
  6: 'middle_bigtech',
  tier5: 'junior_plus',
  tier6: 'middle_bigtech',
};

/** @type {Record<string, { id: string, title: string, shortTitle: string, icon: string, focus: string, targetLabel: string, desc: string, units: string[] }>} */
export const ECHELONS_BY_ID = {
  start: {
    id: 'start',
    title: 'Старт',
    shortTitle: 'Старт',
    icon: '🌱',
    focus: 'Первый сервис, GitHub и отклики',
    targetLabel: 'к первым откликам',
    desc: 'Фундамент Python, Git, базовый SQL, HTTP/REST, FastAPI, ORM и Docker – всё для первого сервиса на GitHub, резюме и первых откликов.',
    units: ['1.1', '1.2', '1.4', '1.7', '7.1', '5.1', '2.2', '2.3', '3.1', '5.5', '7.2', '0.1', '0.2'],
  },
  junior: {
    id: 'junior',
    title: 'Junior',
    shortTitle: 'Junior',
    icon: '⚡',
    focus: 'Боевой бэкенд, БД и первые офферы',
    targetLabel: 'к офферу Junior',
    desc: 'Генераторы, асинхронность, pytest, продвинутый SQL, транзакции, Redis, Auth/JWT, слоистый API, базовые алгоритмы, STAR и торг по офферу.',
    units: ['1.3', '1.8', '1.9', '5.2', '5.4', '5.6', '3.5', '3.6', '4.1', '4.2', '0.3', '0.4'],
  },
  junior_plus: {
    id: 'junior_plus',
    title: 'Junior+',
    shortTitle: 'Junior+',
    icon: '🚀',
    focus: 'Продакшен, сети, CI/CD и глубина',
    targetLabel: 'к уровню Junior+',
    desc: 'Продвинутый Python и типизация, проектирование БД, сети и OWASP, SOLID, S3/Observability, Linux, продвинутый Docker, CI/CD, стеки и деревья.',
    units: ['1.5', '1.6', '5.3', '2.1', '2.4', '6.1', '3.8', '7.5', '7.3', '7.4', '4.3', '4.4'],
  },
  middle_bigtech: {
    id: 'middle_bigtech',
    title: 'Middle и BigTech',
    shortTitle: 'Middle / BigTech',
    icon: '🏛️',
    focus: 'System Design, графы/DP и второй стек',
    targetLabel: 'к Middle и BigTech',
    desc: 'Отказоустойчивые интеграции, очереди и мониторинг, Clean/DDD, паттерны GoF, System Design, графы и DP, плюс второй стек (Django, DRF, Flask).',
    units: ['3.7', '7.6', '6.2', '6.3', '6.4', '6.5', '6.6', '4.5', '4.6', '3.2', '3.3', '3.4'],
  },
};

/** @type {Record<number, { color: string, gradient: string }>} */
const ECHELON_STYLE_TOKENS = {
  1: { color: '#34d399', gradient: 'linear-gradient(90deg, #059669, #34d399)' },
  2: { color: '#38bdf8', gradient: 'linear-gradient(90deg, #0284c7, #38bdf8)' },
  3: { color: '#fbbf24', gradient: 'linear-gradient(90deg, #d97706, #fbbf24)' },
  4: { color: '#c084fc', gradient: 'linear-gradient(90deg, #a855f7, #ec4899)' },
};

/** @type {Record<string, string>} */
export const UNIT_TO_ECHELON_ID = {};

/** @type {Record<string, number>} */
export const UNIT_RANK_IN_ECHELON = {};

/** @type {Record<string, import('../types.d.ts').UnitInterviewMeta>} */
export const UNIT_INTERVIEW_META = {};

export function getOrderedEchelonIds() {
  return ECHELON_ORDER.slice();
}

/** @param {string | number} idOrNum */
export function getEchelonDisplayNum(idOrNum) {
  const echId = resolveEchelonId(idOrNum);
  const idx = ECHELON_ORDER.indexOf(echId);
  return idx >= 0 ? idx + 1 : 1;
}

/** @type {Record<string, import('../types.d.ts').EchelonDynamicMeta>} */
export const INTERVIEW_ECHELONS = {};

// Map each of the 18 Skill Tree nodes (#/map & #/topic/<id>) to its corresponding units across the 7 modules

export const NODE_TO_UNITS_MAP = {
  diag: ['1.1', '1.2', '2.2', '4.1', '5.2', '7.1'],

  'py-basics': ['1.1', '1.2', '1.3', '1.4', '1.9'],

  'py-core': ['1.1', '1.2', '1.3', '1.4', '1.9'],

  git: ['7.1'],

  sql: ['5.1', '5.2', '5.3', '5.4'],

  http: ['2.1', '2.2', '2.3'],

  oop: ['1.5', '1.6', '1.7'],

  algo: ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6'],

  algos: ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6'],

  orm: ['5.5', '3.2'],

  async: ['1.8'],

  framework: ['3.1', '3.2', '3.3', '3.4', '3.5', '3.6'],

  fastapi: ['3.1', '3.3', '3.4', '3.5', '3.6'],

  testing: ['7.6'],

  pytest: ['7.6'],

  cache: ['5.6', '3.7', '7.5'],

  redis: ['5.6', '3.7', '7.5'],

  docker: ['7.2', '7.3', '7.4', '3.8'],

  security: ['2.4', '3.5'],

  sec: ['2.4', '3.5'],

  sysdesign: ['6.1', '6.2', '6.3', '6.4', '6.5', '6.6'],

  llm: ['3.1', '2.3'],

  final: ['3.6', '3.8', '7.2', '7.6'],

  capstone: ['3.6', '3.8', '7.2', '7.6'],

  interview: ['1.1', '1.4', '2.2', '3.1', '4.1', '5.2', '5.4', '7.1'],
};

/** @param {string | number | null | undefined} idOrNum */
export function resolveEchelonId(idOrNum) {
  if (idOrNum === 'all') return 'all';
  if (typeof idOrNum === 'string') {
    const clean = idOrNum.trim();
    if (ECHELONS_BY_ID[clean]) return clean;
    if (LEGACY_ECHELON_ID_MAP[clean]) return LEGACY_ECHELON_ID_MAP[clean];
    const tierMatch = clean.match(/^(?:tier)?([1-4])$/i);
    if (tierMatch) {
      return ECHELON_ORDER[Number(tierMatch[1]) - 1] || getDefaultActiveEchelonId();
    }
  }
  if (typeof idOrNum === 'number') {
    const n = Math.floor(idOrNum);
    if (n >= 1 && n <= 4) return ECHELON_ORDER[n - 1] || getDefaultActiveEchelonId();
    if (LEGACY_ECHELON_ID_MAP[String(n)]) return LEGACY_ECHELON_ID_MAP[String(n)];
  }
  return getDefaultActiveEchelonId();
}

/** @param {string | number | null | undefined} idOrNum */
export function getEchelonMeta(idOrNum) {
  const echId = resolveEchelonId(idOrNum);
  return INTERVIEW_ECHELONS[echId] || INTERVIEW_ECHELONS.start || buildDynamicEchelonMeta('start');
}

/**
 * @param {string | number | null | undefined} idOrNum
 * @param {import('../types.d.ts').UnitObj[]=} sourceUnits
 */
export function getEchelonUnits(idOrNum, sourceUnits) {
  /** @type {Record<string, import('../types.d.ts').UnitObj>} */
  const byId = {};
  if (Array.isArray(sourceUnits)) {
    sourceUnits.forEach((u) => {
      if (u?.id) byId[u.id] = u;
    });
  } else {
    Object.assign(byId, UNITS_BY_ID);
  }
  if (idOrNum === 'all') {
    /** @type {import('../types.d.ts').UnitObj[]} */
    const out = [];
    getOrderedEchelonIds().forEach((echId) => {
      {
        const ech = ECHELONS_BY_ID[echId];
        if (ech) {
          ech.units.forEach((uid) => {
            if (byId[uid]) out.push(byId[uid]);
          });
        }
      }
    });
    return out;
  }
  const echId = resolveEchelonId(idOrNum);
  const ech = ECHELONS_BY_ID[echId];
  if (!ech) return [];
  return ech.units.map((uid) => byId[uid]).filter(Boolean);
}

/** @param {string | number | null | undefined} idOrNum */
export function getEchelonProgress(idOrNum) {
  const rpc = globalThis.window ? runtimeCache.renderPassCache : null;
  const cacheKey = String(idOrNum);
  if (rpc && Object.hasOwn(rpc.echelons, cacheKey)) {
    return rpc.echelons[cacheKey];
  }
  const curRev = runtimeCache.stateRevision || 1;
  const echSolvedRef = getIdeSolvedMap();
  const echIdeLen = Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 0;
  if (globalThis.window && !runtimeCache.echProgMemo) {
    runtimeCache.echProgMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) };
  }
  const echMemoStore = globalThis.window ? runtimeCache.echProgMemo : null;
  if (echMemoStore) {
    if (echMemoStore.rev !== curRev || echMemoStore.solvedRef !== echSolvedRef || echMemoStore.ideLen !== echIdeLen) {
      echMemoStore.rev = curRev;
      echMemoStore.solvedRef = echSolvedRef;
      echMemoStore.ideLen = echIdeLen;
      echMemoStore.map = Object.create(null);
    } else if (Object.hasOwn(echMemoStore.map, cacheKey)) {
      return echMemoStore.map[cacheKey];
    }
  }
  const echId = resolveEchelonId(idOrNum);
  if (echMemoStore && Object.hasOwn(echMemoStore.map, echId)) {
    echMemoStore.map[cacheKey] = echMemoStore.map[echId];
    return echMemoStore.map[echId];
  }
  if (rpc && Object.hasOwn(rpc.echelons, echId)) {
    rpc.echelons[cacheKey] = rpc.echelons[echId];
    return rpc.echelons[echId];
  }
  const meta = getEchelonMeta(echId);
  const echDef = ECHELONS_BY_ID[echId] || { units: [] };
  const units = getEchelonUnits(echId);
  /** @type {import('../types.d.ts').SkillObj[]} */
  const skills = [];
  units.forEach((u) => {
    (u.skills || []).forEach((s) => {
      skills.push(s);
    });
  });
  const curMp = skills.reduce((acc, s) => acc + getSkillMP(s.id), 0);
  const maxMp = skills.length * 100;
  const pct = maxMp > 0 ? Math.round((curMp / maxMp) * 100) : 0;
  const mastered = skills.filter((s) => getSkillMP(s.id) >= 100).length;
  const proficient = skills.filter((s) => getSkillMP(s.id) >= 80 && getSkillMP(s.id) < 100).length;
  const plannedUnitsCount = echDef.units.length;
  const missingUnitsCount = Math.max(0, plannedUnitsCount - units.length);
  const isInDevelopment = units.length === 0 && plannedUnitsCount > 0;
  const nextSk = isInDevelopment ? null : skills.find((s) => getSkillMP(s.id) < 100) || skills[0] || null;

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
    proficientCount: proficient,
  };
  if (echMemoStore) {
    echMemoStore.map[cacheKey] = res;
    echMemoStore.map[echId] = res;
  }
  if (rpc) {
    rpc.echelons[cacheKey] = res;
    rpc.echelons[echId] = res;
  }
  return res;
}

/**
 * @param {string | number | null | undefined} echelonTier
 * @param {import('../types.d.ts').UnitObj[]=} allUnits
 */
export function getEchelonUnitsAndChapters(echelonTier, allUnits) {
  const sourceUnits = allUnits || ALL_UNITS_COMBINED;

  const echId = echelonTier === 'all' ? 'all' : resolveEchelonId(echelonTier);

  let units = getEchelonUnits(echId, sourceUnits);

  if (!units.length && echelonTier !== 'all' && !ECHELONS_BY_ID[echId]) {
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

    { num: 7, title: 'Инфраструктура и DevOps', track: 'infra', shortTitle: 'Инфраструктура и DevOps' },
  ];

  /** @type {Array<{ startIdx: number, segId: string, num: number, chapterNum: number, displayNum?: number, title: string, shortTitle: string, track: string, unitsCount: number, units: import('../types.d.ts').UnitObj[] }>} */
  const chapters = [];

  /** @type {{ startIdx: number, segId: string, num: number, chapterNum: number, displayNum?: number, title: string, shortTitle: string, track: string, unitsCount: number, units: import('../types.d.ts').UnitObj[] } | null} */
  let currentChapter = null;

  units.forEach((u, idx) => {
    {
      const tr = getTrackForUnit(u.id);

      const meta = chaptersMeta.find(
        (c) => c.track === tr.key || c.track === (tr.routePrefix || '').replace(/^\//, '')
      ) || { num: 1, title: tr.title, track: tr.key, shortTitle: tr.title };

      if (!currentChapter || currentChapter.track !== meta.track) {
        currentChapter = {
          startIdx: idx,

          segId: meta.track + '-' + (chapters.length + 1),

          num: meta.num,

          chapterNum: meta.num,

          title: `Глава ${meta.num}: ${meta.title}`,

          shortTitle: meta.shortTitle,

          track: meta.track,

          unitsCount: 0,

          units: [],
        };

        chapters.push(currentChapter);
      }

      currentChapter.units.push(u);
    }
  });

  chapters.forEach((c) => {
    c.unitsCount = c.units.length;
  });

  return { units, chapters };
}

/** @param {import('../types.d.ts').UnitObj | null | undefined} u */
export function isUnitCompleted(u) {
  if (!u?.skills || u.skills.length === 0) return false;

  if (getUnitCompletionSummary) {
    return getUnitCompletionSummary(u).fullyCompleted;
  }

  return (state.passedUnitTests || []).includes(u.id) && u.skills.every((s) => getSkillMP(s.id) >= 100);
}

export function registerHrMasteryTrack() {
  if (HR_MASTERY && Array.isArray(HR_MASTERY.units) && HR_MASTERY.units.length > 0 && !MASTERY_TRACKS.hr) {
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
      skills: [],
    };
  }

  Object.values(MASTERY_TRACKS).forEach((tr) => {
    tr.data.units.forEach((u) => {
      u.trackKey = tr.key;

      u.skills.forEach((s) => {
        s.unitId = u.id;

        s.unitTitle = u.title;

        s.trackKey = tr.key;

        s.routePrefix = tr.routePrefix;

        tr.skills.push(s);

        PY_SKILLS_BY_ID[s.id] = s;

        if (tr.key === 'hr') ALL_HR_SKILLS.push(s);
        else if (tr.key === 'python') ALL_PY_SKILLS.push(s);
        else if (tr.key === 'web') ALL_WEB_SKILLS.push(s);
        else if (tr.key === 'backend') ALL_BACKEND_SKILLS.push(s);
        else if (tr.key === 'algorithms') ALL_ALGO_SKILLS.push(s);
        else if (tr.key === 'databases') ALL_DB_SKILLS.push(s);
        else if (tr.key === 'architecture') ALL_ARCH_SKILLS.push(s);
        else if (tr.key === 'infra') ALL_INFRA_SKILLS.push(s);
      });
    });
  });
}

export function initStaticUnitEchelonMeta() {
  (function initStaticUnitMeta() {
    ECHELON_ORDER.forEach((echId, echIdx) => {
      {
        const base = ECHELONS_BY_ID[echId];
        const tierNum = echIdx + 1;
        base.units.forEach((uid, rankIdx) => {
          UNIT_TO_ECHELON_ID[uid] = echId;
          UNIT_RANK_IN_ECHELON[uid] = rankIdx;
          UNIT_INTERVIEW_META[uid] = {
            echelonId: echId,
            tier: tierNum,
            rank: rankIdx,
            stackTag: 'core',
          };
        });
      }
    });
  })();

  ALL_UNITS_COMBINED.forEach((u) => {
    UNITS_BY_ID[u.id] = u;
    (u.skills || []).forEach((/** @type {import('../types.d.ts').SkillObj} */ s) => {
      (s.taskIds || []).forEach((/** @type {number} */ tid) => {
        if (!TASK_TO_SKILLS_MAP[tid]) TASK_TO_SKILLS_MAP[tid] = [];
        TASK_TO_SKILLS_MAP[tid].push(s);
      });
      (s.fIds || []).forEach((/** @type {string} */ fid) => {
        if (!DECK_TO_SKILLS_MAP[fid]) DECK_TO_SKILLS_MAP[fid] = [];
        DECK_TO_SKILLS_MAP[fid].push(s);
      });
    });
  });
}

/** @param {string} echId */
export function buildDynamicEchelonMeta(echId) {
  const base = ECHELONS_BY_ID[echId] || ECHELONS_BY_ID.start;
  const idx = ECHELON_ORDER.indexOf(base.id);
  const tierNum = idx >= 0 ? idx + 1 : 1;
  const st = ECHELON_STYLE_TOKENS[tierNum] || ECHELON_STYLE_TOKENS[1];
  const _isLightEch = isLightThemeActive();
  const _echColor = _isLightEch && tierNum === 1 ? '#6d28d9' : st.color;
  const _echGrad = _isLightEch && tierNum === 1 ? 'linear-gradient(90deg, #6d28d9, #8b5cf6)' : st.gradient;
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
    gradient: _echGrad,
  };
}

export function getOrderedEchelons() {
  return ECHELON_ORDER.map((id) => buildDynamicEchelonMeta(id));
}

export function getDefaultActiveEchelonId() {
  for (let i = 0; i < ECHELON_ORDER.length; i++) {
    const ech = ECHELONS_BY_ID[ECHELON_ORDER[i]];
    if (ech?.units.some((uid) => Boolean(UNITS_BY_ID[uid]))) {
      return ech.id;
    }
  }
  return 'start';
}
