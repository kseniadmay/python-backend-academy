import { LESSONS } from '../../data/curriculum_core.js';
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
import { IDE_DRAFTS_KEY, IDE_STATUS_KEYS } from '../core/constants.js';
import { escapeHtmlStr, renderTrustedHtml } from '../core/html.js';
import {
  evictOlderIdeDrafts,
  getIdeSolvedMap,
  saveIdeDraft,
  saveState,
  syncToIndexedDBAsync,
  writeWindowNameBackup,
} from '../core/persistence.js';
import { IDE_TASKS, IDE_TASKS_BY_ID } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState, mergeIdeStatusMaps, safeParseJsonObj } from '../core/state_sanitize.js';
import { pySkillViewState, state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { triggerSparksBurst } from '../ui/effects.js';
import { getCleanSkillFids, getCleanSkillTids } from '../views/python_mastery.js';
import { render } from '../views/router.js';
import {
  ECHELON_ORDER,
  ECHELON_STYLE_TOKENS,
  ECHELONS_BY_ID,
  getEchelonDisplayNum,
  getEchelonMeta,
  getEchelonUnits,
  getOrderedEchelonIds,
  INTERVIEW_ECHELONS,
  resolveEchelonId,
  UNIT_INTERVIEW_META,
  UNIT_TO_ECHELON_ID,
} from './echelons.js';
import { ensurePySkillState } from './lesson_engine.js';
import { getMatchingDecksForNote, getMatchingTasksForNote, isDeckCompleted } from './note_srs.js';

export function _v0_saveIdeDraft(taskId, codeStr) {
  if (taskId === undefined || taskId === null || typeof codeStr !== 'string') return;

  let dr = {};

  try {
    dr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    dr[taskId] = codeStr;

    localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));
  } catch (e) {
    try {
      dr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

      const keys = Object.keys(dr);

      if (keys.length > 10) {
        keys.slice(0, Math.max(1, Math.floor(keys.length / 2))).forEach((k) => {
          delete dr[k];
        });
      } else {
        keys.forEach((k) => {
          delete dr[k];
        });
      }

      dr[taskId] = codeStr;

      localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));
    } catch (e2) {
      try {
        dr = {};

        dr[taskId] = codeStr;

        localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(dr));
      } catch (e3) {
        logRuntimeWarning('domain/tracks', e3);
      }
    }
  }
}

export function _v0_setIdeTaskSolved(taskId, codeStr) {
  if (IDE_TASKS_BY_ID[taskId] || String(taskId).indexOf('boss-') === 0) {
    try {
      ensureExtendedState();
      if (state) {
        if (!Array.isArray(state.completedTasks)) state.completedTasks = [];
        const normTid = typeof taskId === 'number' || /^\d+$/.test(String(taskId)) ? Number(taskId) : taskId;
        if (!state.completedTasks.includes(normTid) && !state.completedTasks.includes(String(normTid))) {
          state.completedTasks.push(normTid);
          saveState(state);
        }
      }
    } catch (_se) {
      logRuntimeWarning('domain/tracks', _se);
    }

    try {
      let st = {};

      IDE_STATUS_KEYS.forEach((k) => {
        {
          const parsed = safeParseJsonObj(localStorage.getItem(k));

          if (parsed) st = mergeIdeStatusMaps(st, parsed);
        }
      });

      st[taskId] = 'mastered';

      const ser = JSON.stringify(st);

      localStorage.setItem('practice-ide-status', ser);

      try {
        localStorage.setItem('practice-ide-status-backup', ser);
      } catch (ignore) {
        logRuntimeWarning('domain/tracks', ignore);
      }

      writeWindowNameBackup(state, st);

      syncToIndexedDBAsync(state, st);
    } catch (e) {
      try {
        evictOlderIdeDrafts();

        const raw = localStorage.getItem('practice-ide-status');

        const st = safeParseJsonObj(raw) || {};

        st[taskId] = 'mastered';

        const ser = JSON.stringify(st);

        localStorage.setItem('practice-ide-status', ser);

        try {
          localStorage.setItem('practice-ide-status-backup', ser);
        } catch (ignore) {
          logRuntimeWarning('domain/tracks', ignore);
        }
      } catch (e2) {
        logRuntimeWarning('domain/tracks', e2);
      }
    }
  }

  if (codeStr) {
    saveIdeDraft(taskId, codeStr);
  }
}

// Russian pluralization helper (1 день / 2 дня / 5 дней)

export function pluralizeRu(n, one, two, five) {
  if (Array.isArray(one)) {
    five = one[2];

    two = one[1];

    one = one[0];
  }

  const abs = Math.abs(Number(n) || 0) % 100;

  const n1 = abs % 10;

  if (abs > 10 && abs < 20) return five;

  if (n1 > 1 && n1 < 5) return two;

  if (n1 === 1) return one;

  return five;
}

export function triggerTactileHaptic(ms) {
  if (globalThis.navigator?.vibrate) {
    try {
      navigator.vibrate(ms || 12);
    } catch (_e) {
      logRuntimeWarning('domain/tracks', _e);
    }
  }
}

export function spawnXpParticle(amount, anchorEl) {
  // Летающая через экран плашка XP удалена: вызываем радиальный разлет искр
  try {
    triggerSparksBurst(anchorEl, amount);
  } catch (_e) {
    logRuntimeWarning('domain/tracks', _e);
  }
}

export function triggerSrsDegreeToast(anchorOrEvent, ratingOrGrade, maybeEvent, dynamicDegrees) {
  try {
    if (!document || !document.body) return;
    let rate = ratingOrGrade;
    if (typeof rate === 'string') {
      const parsed = parseInt(rate, 10);
      if (!isNaN(parsed)) rate = parsed;
      else if (rate === 'again' || rate === 'reset') rate = 1;
      else if (rate === 'hard') rate = 2;
      else if (rate === 'good' || rate === 'pass') rate = 3;
      else if (rate === 'easy') rate = 4;
    }

    let deg = typeof dynamicDegrees === 'number' ? dynamicDegrees : null;
    if (deg === null) {
      if (rate === 1) deg = 0;
      else if (rate === 2) deg = 2;
      else if (rate === 3) deg = 3;
      else if (rate === 4) deg = 6;
      else deg = 3;
    }

    // Для «Не помню» (0°C) всплывашка скрыта (Mastery Learning без негатива)
    if (deg <= 0) return;

    const toastText = `+${deg}°`;
    let colorStyle = '';
    let shadowStyle = '';

    const _isLightDeg = isLightThemeActive();
    if (deg <= 2) {
      colorStyle = _isLightDeg
        ? 'color:#9f1239;background:#fff1f2;border:1.5px solid #e11d48;'
        : 'color:#fda4af;background:rgba(190,18,60,0.24);border:1.5px solid rgba(244,63,94,0.60);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 24px rgba(190,18,60,0.22);'
        : 'box-shadow:0 0 18px rgba(225,29,72,0.52), 0 8px 24px rgba(0,0,0,0.5);';
    } else if (deg <= 5) {
      colorStyle = _isLightDeg
        ? 'color:#9a3412;background:#fff7ed;border:1.5px solid #ea580c;'
        : 'color:#fed7aa;background:rgba(234,88,12,0.24);border:1.5px solid rgba(251,146,60,0.68);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 24px rgba(234,88,12,0.22);'
        : 'box-shadow:0 0 20px rgba(249,115,22,0.58), 0 8px 24px rgba(0,0,0,0.5);';
    } else if (deg <= 11) {
      colorStyle = _isLightDeg
        ? 'color:#854d0e;background:#fefce8;border:1.5px solid #ca8a04;'
        : 'color:#fef08a;background:rgba(234,179,8,0.22);border:1.5px solid rgba(250,204,21,0.72);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 24px rgba(202,138,4,0.24);'
        : 'box-shadow:0 0 22px rgba(250,204,21,0.60), 0 8px 24px rgba(0,0,0,0.5);';
    } else {
      colorStyle = _isLightDeg
        ? 'color:#713f12;background:#fef9c3;border:1.5px solid #eab308;'
        : 'color:#fffbeb;background:rgba(254,243,199,0.24);border:1.5px solid rgba(253,224,71,0.86);';
      shadowStyle = _isLightDeg
        ? 'box-shadow:0 8px 26px rgba(234,179,8,0.30);'
        : 'box-shadow:0 0 24px rgba(254,240,138,0.68), 0 8px 24px rgba(0,0,0,0.5);';
    }

    let originX = window.innerWidth / 2;
    let originY = window.innerHeight / 2;
    let anchorEl = null;
    let evt = null;

    if (anchorOrEvent && anchorOrEvent.target && anchorOrEvent.clientX !== undefined) {
      evt = anchorOrEvent;
      anchorEl = anchorOrEvent.target;
    } else if (anchorOrEvent && anchorOrEvent?.getBoundingClientRect) {
      anchorEl = anchorOrEvent;
    } else if (anchorOrEvent && anchorOrEvent.clientX !== undefined && anchorOrEvent.clientY !== undefined) {
      originX = anchorOrEvent.clientX;
      originY = anchorOrEvent.clientY;
    }

    if (maybeEvent && maybeEvent.clientX !== undefined) {
      evt = maybeEvent;
    }

    if (anchorEl && anchorEl?.getBoundingClientRect) {
      const r = anchorEl.getBoundingClientRect();
      if (r && (r.width > 0 || r.height > 0)) {
        originX = Math.round(r.left + r.width / 2);
        originY = Math.round(r.top);
      }
    } else if (
      evt &&
      typeof evt.clientX === 'number' &&
      typeof evt.clientY === 'number' &&
      (evt.clientX > 0 || evt.clientY > 0)
    ) {
      originX = evt.clientX;
      originY = evt.clientY;
    }

    document.querySelectorAll('.srs-floating-degree-toast').forEach((el) => {
      try {
        if (el && el.parentNode) el.parentNode.removeChild(el);
      } catch (_e) {
        logRuntimeWarning('domain/tracks', _e);
      }
    });

    const toast = document.createElement('div');
    toast.className = 'srs-floating-degree-toast';
    toast.textContent = toastText;
    toast.style.cssText = `position:fixed;left:${originX}px;top:${originY}px;transform:translate(-50%,-100%);pointer-events:none;z-index:100000;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:14.5px;font-weight:800;padding:4px 11px;border-radius:999px;backdrop-filter:none;-webkit-backdrop-filter:none;white-space:nowrap;animation:srsFloatDegreeToast 0.85s cubic-bezier(0.16,1,0.3,1) forwards;${colorStyle}${shadowStyle}`;

    const removeToast = () => {
      try {
        if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
      } catch (_e) {
        logRuntimeWarning('domain/tracks', _e);
      }
    };
    toast.addEventListener('animationend', removeToast, { once: true });
    toast.addEventListener('animationcancel', removeToast, { once: true });

    document.body.appendChild(toast);
    setTimeout(removeToast, 900);
  } catch (_err) {
    logRuntimeWarning('domain/tracks', _err);
  }
}

export function awardXp(amount, anchorEl) {
  ensureExtendedState();
  state.xp += amount;
  const k = dateIsoKey();
  state.dailyXpByDate[k] = (state.dailyXpByDate[k] || 0) + amount;
  saveState(state);
  playSound('xp');
  if (anchorEl && !anchorEl._skipSparksInAward) {
    try {
      triggerSparksBurst(anchorEl, amount);
    } catch (_e) {
      logRuntimeWarning('domain/tracks', _e);
    }
  }
  try {
    const dayVal = todayXp();
    document.querySelectorAll('.sprint-xp-pill').forEach(function (el) {
      renderTrustedHtml(el, `🔥 +${dayVal}°C<span class="sprint-xp-subtext"> за сутки</span>`);
      el.title = `Прогрев горна за сутки: ${dayVal}°C`;
    });
  } catch (e) {
    logRuntimeWarning('domain/tracks', e);
  }
}

export function todayXp() {
  ensureExtendedState();

  return state.dailyXpByDate[dateIsoKey()] || 0;
}

export function buildFcStoriesBarHTML(deckId, totalCards, curIdx) {
  ensureExtendedState();

  const ratings = state.cardRatings || {};

  const deck = ALL_DECKS_COMBINED !== undefined ? ALL_DECKS_COMBINED[deckId] : null;

  const count = Math.max(1, Math.min(60, Number(totalCards) || 1));

  const segs = [];

  for (let i = 0; i < count; i++) {
    const r = Number(ratings[deckId + ':' + i]) || 0;

    let cls = 'fc-story-seg';

    if (i === curIdx) cls += ' fc-story-seg--active seg--current';

    if (r === 4) cls += ' fc-story-seg--r4 seg--easy';
    else if (r === 3) cls += ' fc-story-seg--r3 seg--easy';
    else if (r === 2) cls += ' fc-story-seg--r2 seg--hard';
    else if (r === 1) cls += ' fc-story-seg--r1 seg--again';

    const cObj = deck && deck.cards ? deck.cards[i] : null;

    const rawQ =
      cObj && cObj.q
        ? cObj.q
            .replace(/<[^>]+>/g, '')
            .replace(/\s+/g, ' ')
            .trim()
        : '';

    const previewQ = rawQ ? ` · ${rawQ.slice(0, 50)}${rawQ.length > 50 ? '…' : ''}` : '';

    segs.push(
      `<div class="${cls} u-pointer" data-hub-goto-card="${i}" title="Карточка ${i + 1}${previewQ.replace(/"/g, '&quot;')}"></div>`
    );
  }

  return `<div class="fc-stories-bar" aria-label="Прогресс колоды">${segs.join('')}</div>`;
}

// Helper: Build Interactive CPython Memory Layout SVG/HTML Diagram for Consolidation Lab

export function buildCPythonMemoryDiagramHTML(activeK, skillId) {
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

// Register all 7 Mastery Tracks (Python, Web, Backend, Algorithms, Databases, Architecture, Infrastructure)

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

export const ALL_HR_SKILLS = [];

export const ALL_PY_SKILLS = [];

export const ALL_WEB_SKILLS = [];

export const ALL_BACKEND_SKILLS = [];

export const ALL_ALGO_SKILLS = [];

export const ALL_DB_SKILLS = [];

export const ALL_ARCH_SKILLS = [];

export const ALL_INFRA_SKILLS = [];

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

export function resolveSkillOrUnit(idOrSid) {
  if (!idOrSid) return null;
  const raw = String(idOrSid).trim();
  const clean = raw.replace(/^#\/?/, '').replace(/^(?:lesson|unit|skill)[/-]/i, '');
  if (PY_SKILLS_BY_ID[clean]) return PY_SKILLS_BY_ID[clean];
  if (PY_SKILLS_BY_ID[raw]) return PY_SKILLS_BY_ID[raw];
  const u = Array.isArray(ALL_UNITS_COMBINED)
    ? ALL_UNITS_COMBINED.find((x) => x.id === clean || x.id === raw || x.id === clean.replace(/^u-?/i, ''))
    : null;
  if (u && u.skills && u.skills.length > 0) {
    const activeSk = u.skills.find((s) => getSkillMP(s.id) < 80) || u.skills[0];
    return activeSk || u.skills[0];
  }
  if (/^\d+$/.test(clean)) {
    const uByNum = Array.isArray(ALL_UNITS_COMBINED)
      ? ALL_UNITS_COMBINED.find((x) => x.id === clean + '.1' || x.id === clean)
      : null;
    if (uByNum && uByNum.skills && uByNum.skills.length > 0) {
      return uByNum.skills.find((s) => getSkillMP(s.id) < 80) || uByNum.skills[0];
    }
  }
  return null;
}

export function getTrackForSkill(sid) {
  const s = resolveSkillOrUnit(sid) || PY_SKILLS_BY_ID[sid];
  return (s && MASTERY_TRACKS[s.trackKey]) || MASTERY_TRACKS.python;
}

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

  return (u && MASTERY_TRACKS[u.trackKey]) || MASTERY_TRACKS.python;
}

export function getMpBadgeTier(mp) {
  const v = Number(mp) || 0;
  if (v >= 100) return 100;
  if (v >= 80) return 80;
  if (v > 0) return 50;
  return 0;
}

export function getSkillCompletionBreakdown(sid) {
  const rpc = globalThis.window ? runtimeCache.renderPassCache : null;
  if (rpc && Object.prototype.hasOwnProperty.call(rpc.skills, sid)) {
    return rpc.skills[sid];
  }
  const curRev = runtimeCache.stateRevision || 1;
  const solvedMap = getIdeSolvedMap();
  const ideLen = Array.isArray(IDE_TASKS) ? IDE_TASKS.length : 0;
  const bdStore = globalThis.window
    ? runtimeCache.skillBreakdownMemo ||
      (runtimeCache.skillBreakdownMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) })
    : null;
  if (bdStore) {
    if (bdStore.rev !== curRev || bdStore.solvedRef !== solvedMap || bdStore.ideLen !== ideLen) {
      bdStore.rev = curRev;
      bdStore.solvedRef = solvedMap;
      bdStore.ideLen = ideLen;
      bdStore.map = Object.create(null);
    } else if (Object.prototype.hasOwnProperty.call(bdStore.map, sid)) {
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

  const doneNotes = kIds.filter((k) => state.readNotes.includes(k)).length;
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
  const examPassed = (state.passedUnitTests || []).includes(s.unitId);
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
  const uStore = globalThis.window
    ? runtimeCache.unitSummaryMemo ||
      (runtimeCache.unitSummaryMemo = { rev: -1, solvedRef: null, ideLen: -1, map: Object.create(null) })
    : null;
  if (uStore) {
    if (uStore.rev !== curRev || uStore.solvedRef !== solvedMap || uStore.ideLen !== ideLen) {
      uStore.rev = curRev;
      uStore.solvedRef = solvedMap;
      uStore.ideLen = ideLen;
      uStore.map = Object.create(null);
    } else if (Object.prototype.hasOwnProperty.call(uStore.map, uKey)) {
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

export function getSkillMP(sid) {
  return getSkillCompletionBreakdown(sid).mp;
}

export function setSkillMP(sid, newMp) {
  ensureExtendedState();

  const cur = getSkillMP(sid);

  if (newMp > cur || (newMp >= cur && (state.skillMastery[sid] || 0) < newMp)) {
    state.skillMastery[sid] = newMp;

    saveState(state);

    if (newMp > cur) playSound('mastery');
  }
}

export function totalTrackMP(trackKey) {
  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;

  return tr.skills.reduce((acc, s) => acc + getSkillMP(s.id), 0);
}

export function maxTrackMP(trackKey) {
  const tr = MASTERY_TRACKS[trackKey] || MASTERY_TRACKS.python;

  return tr.skills.length * 100;
}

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

export function mpLabel(mp) {
  if (mp >= 100) return '👑 Мастерство (100%)';

  if (mp >= 80) return 'Материалы пройдены (' + mp + '%)';

  if (mp > 0) return 'В процессе (' + mp + '%)';

  return 'Не начато (0%)';
}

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

export const UNITS_BY_ID = {};

export const TASK_TO_SKILLS_MAP = {};

export const DECK_TO_SKILLS_MAP = {};

export function getDefaultActiveEchelonId() {
  for (let i = 0; i < ECHELON_ORDER.length; i++) {
    const ech = ECHELONS_BY_ID[ECHELON_ORDER[i]];
    if (ech && ech.units.some((uid) => Boolean(UNITS_BY_ID[uid]))) {
      return ech.id;
    }
  }
  return 'start';
}

export function syncDynamicEchelonLabels() {
  ECHELON_ORDER.forEach((echId, idx) => {
    {
      const meta = buildDynamicEchelonMeta(echId);
      INTERVIEW_ECHELONS[echId] = meta;
      INTERVIEW_ECHELONS[idx + 1] = meta;
      meta.units.forEach((uid, rankIdx) => {
        UNIT_INTERVIEW_META[uid] = {
          echelonId: echId,
          tier: idx + 1,
          rank: rankIdx,
          stackTag: 'core',
        };
      });
    }
  });
  ALL_UNITS_COMBINED.forEach((u) => {
    {
      const meta = UNIT_INTERVIEW_META[u.id] || { echelonId: 'start', tier: 1, rank: 0, stackTag: 'core' };
      const em = INTERVIEW_ECHELONS[meta.echelonId] || INTERVIEW_ECHELONS[1];
      u.echelonId = meta.echelonId;
      u.tier = meta.tier;
      u.stackTag = 'core';
      u.tierLabel = em ? em.label : '';
      (u.skills || []).forEach((s) => {
        s.echelonId = meta.echelonId;
        s.tier = meta.tier;
        s.stackTag = 'core';
        s.tierLabel = em ? em.label : '';
      });
    }
  });
}

export function getUnitEchelonId(unitId) {
  return UNIT_TO_ECHELON_ID[unitId] || 'start';
}

export function getSkillEchelonId(skillId) {
  const s = PY_SKILLS_BY_ID[skillId];
  if (!s) return 'start';
  return getUnitEchelonId(s.unitId);
}

export function getEffectiveUnitTier(unitId) {
  return getEchelonDisplayNum(getUnitEchelonId(unitId));
}

export function getEffectiveSkillTier(skillId) {
  return getEchelonDisplayNum(getSkillEchelonId(skillId));
}

export function renderEchelonBadge(idOrNum, extraText) {
  const em = getEchelonMeta(idOrNum);
  return `<span class="echelon-badge ${em.badgeClass}" title="${escapeHtmlStr(em.desc)}">${em.shortLabel}${extraText ? ' · ' + extraText : ''}</span>`;
}

export function getTaskEchelonId(taskId) {
  const skills = TASK_TO_SKILLS_MAP[taskId];
  if (skills && skills.length > 0) {
    let bestId = getSkillEchelonId(skills[0].id);
    let bestNum = getEchelonDisplayNum(bestId);
    for (let i = 1; i < skills.length; i++) {
      const candId = getSkillEchelonId(skills[i].id);
      const candNum = getEchelonDisplayNum(candId);
      if (candNum < bestNum) {
        bestNum = candNum;
        bestId = candId;
      }
    }
    return bestId;
  }
  const tObj = IDE_TASKS_BY_ID[taskId];
  if (!tObj) return 'start';
  const tr = String(tObj.tier || '');
  if (tr.includes('1') || tr.includes('2')) return 'start';
  if (tr.includes('3') || tr.includes('4')) return 'junior';
  if (tr.includes('5') || tr.includes('6')) return 'junior_plus';
  return 'middle_bigtech';
}

export function getTaskInterviewTier(taskId) {
  return getEchelonDisplayNum(getTaskEchelonId(taskId));
}

export function getDeckEchelonId(deckOrId) {
  const deckId = deckOrId && typeof deckOrId === 'object' ? deckOrId.id : deckOrId;
  const skills = DECK_TO_SKILLS_MAP[deckId];
  if (skills && skills.length > 0) {
    let bestId = getSkillEchelonId(skills[0].id);
    let bestNum = getEchelonDisplayNum(bestId);
    for (let i = 1; i < skills.length; i++) {
      const candId = getSkillEchelonId(skills[i].id);
      const candNum = getEchelonDisplayNum(candId);
      if (candNum < bestNum) {
        bestNum = candNum;
        bestId = candId;
      }
    }
    return bestId;
  }
  if (deckOrId && typeof deckOrId === 'object' && deckOrId.unitId) {
    return getUnitEchelonId(deckOrId.unitId);
  }
  return 'start';
}

export function getDeckInterviewTier(deckOrId) {
  if (typeof deckOrId === 'string') {
    const cacheKey = 'v4:' + deckOrId;
    if (runtimeCache.deckTierCache && Object.prototype.hasOwnProperty.call(runtimeCache.deckTierCache, cacheKey)) {
      return runtimeCache.deckTierCache[cacheKey];
    }
    const res = getEchelonDisplayNum(getDeckEchelonId(deckOrId));
    if (!runtimeCache.deckTierCache) runtimeCache.deckTierCache = Object.create(null);
    runtimeCache.deckTierCache[cacheKey] = res;
    return res;
  }
  return getEchelonDisplayNum(getDeckEchelonId(deckOrId));
}

export function getFirstUnmasteredSkillInEchelon(idOrNum, preferredTrackKey) {
  if (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) {
    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const echId = idOrNum ? resolveEchelonId(idOrNum) : null;
    const poolUnits = echId ? getEchelonUnits(echId, trackUnits) : trackUnits;
    for (let i = 0; i < poolUnits.length; i++) {
      const sk = (poolUnits[i].skills || []).find((s) => getSkillMP(s.id) < 100);
      if (sk) return sk;
    }
    return (
      (MASTERY_TRACKS[preferredTrackKey].skills && MASTERY_TRACKS[preferredTrackKey].skills[0]) || ALL_PY_SKILLS[0]
    );
  }
  const units = idOrNum ? getEchelonUnits(idOrNum) : getEchelonUnits('all');
  for (let i = 0; i < units.length; i++) {
    const sk = (units[i].skills || []).find((s) => getSkillMP(s.id) < 100);
    if (sk) return sk;
  }
  if (units.length > 0 && units[0].skills && units[0].skills.length > 0) return units[0].skills[0];
  return ALL_PY_SKILLS[0];
}

// Fast Anti-Procrastination Launcher (prioritizes Diagnostic Gaps -> 6 Echelons in Funnel Order)

export function startTwoMinuteMicroStep(preferredTrackKey, prefKid) {
  ensureExtendedState();

  function goToSkillSprint(sk, kid) {
    const targetHash = '#' + sk.routePrefix + '/skill/' + sk.id;

    ensurePySkillState(sk.id);

    pySkillViewState.tab = 'theory';

    if (kid) pySkillViewState.kId = kid;

    pySkillViewState.sprintCelebration = null;

    if (location.hash === targetHash) render();
    else location.hash = targetHash;
  }

  if (preferredTrackKey && PY_SKILLS_BY_ID[preferredTrackKey]) {
    goToSkillSprint(PY_SKILLS_BY_ID[preferredTrackKey], prefKid);

    return;
  }

  if (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) {
    const trackUnits = MASTERY_TRACKS[preferredTrackKey].data ? MASTERY_TRACKS[preferredTrackKey].data.units : [];
    const orderedUnits = getEchelonUnits('all', trackUnits);
    const prefSkills = [];
    orderedUnits.forEach((u) => {
      (u.skills || []).forEach((s) => {
        prefSkills.push(s);
      });
    });
    prefSkills.sort((a, b) => {
      const gapA = state.diagnosticGaps.includes(a.id) ? 0 : 1;
      const gapB = state.diagnosticGaps.includes(b.id) ? 0 : 1;
      if (gapA !== gapB) return gapA - gapB;
      return getEffectiveSkillTier(a.id) - getEffectiveSkillTier(b.id);
    });

    for (let i = 0; i < prefSkills.length; i++) {
      const sk = prefSkills[i];

      if (getSkillMP(sk.id) < 100) {
        goToSkillSprint(sk);

        return;
      }
    }
  }

  if (state.diagnosticGaps && state.diagnosticGaps.length > 0) {
    for (let i = 0; i < state.diagnosticGaps.length; i++) {
      const gid = state.diagnosticGaps[i];

      const gSk = PY_SKILLS_BY_ID[gid];

      if (gSk && getSkillMP(gSk.id) < 100) {
        goToSkillSprint(gSk);

        return;
      }
    }
  }

  const orderedIds = getOrderedEchelonIds();

  for (let ei = 0; ei < orderedIds.length; ei++) {
    const echUnits = getEchelonUnits(orderedIds[ei]);

    for (let ui = 0; ui < echUnits.length; ui++) {
      const uSkills = echUnits[ui].skills || [];

      for (let si = 0; si < uSkills.length; si++) {
        const sk = uSkills[si];

        if (getSkillMP(sk.id) < 100) {
          goToSkillSprint(sk);

          return;
        }
      }
    }
  }

  const fallbackTr = (preferredTrackKey && MASTERY_TRACKS[preferredTrackKey]) || MASTERY_TRACKS.python;

  const firstSk = (fallbackTr.skills && fallbackTr.skills[0]) || ALL_PY_SKILLS[0];

  if (firstSk) goToSkillSprint(firstSk);
}

export function fallbackCopyText(text) {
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
  } catch (e) {
    logRuntimeWarning('domain/tracks', e);
  }
}

export function pluralRuTopics(n) {
  const abs = Math.abs(n || 0) % 100;

  const n1 = abs % 10;

  if (abs > 10 && abs < 20) return 'тем';

  if (n1 > 1 && n1 < 5) return 'темы';

  if (n1 === 1) return 'тема';

  return 'тем';
}

export function getSkillBeadsPlan(sk) {
  if (!sk) return [];
  const kIds = Array.isArray(sk.kIds) ? sk.kIds.filter((k) => typeof k === 'string' && k) : [];
  const fIds = getCleanSkillFids(sk);
  const tIds = getCleanSkillTids(sk);
  const usedFids = new Set();
  const usedTids = new Set();

  const plan = kIds.map((kId, idx) => {
    const rawDecks = getMatchingDecksForNote(kId, sk);
    const deckIds = [];
    rawDecks.forEach((fid) => {
      if (typeof fid === 'string' && fIds.includes(fid) && !usedFids.has(fid)) {
        usedFids.add(fid);
        deckIds.push(fid);
      }
    });

    const rawTasks = getMatchingTasksForNote(kId, sk);
    const taskIds = [];
    rawTasks.forEach((tid) => {
      {
        const key = String(tid);
        if (tIds.some((t) => String(t) === key) && !usedTids.has(key)) {
          usedTids.add(key);
          taskIds.push(tid);
        }
      }
    });

    return { kId, idx, deckIds, taskIds };
  });

  if (plan.length > 0) {
    const lastCluster = plan[plan.length - 1];
    fIds.forEach((fid) => {
      if (!usedFids.has(fid)) {
        usedFids.add(fid);
        lastCluster.deckIds.push(fid);
      }
    });
    tIds.forEach((tid) => {
      {
        const key = String(tid);
        if (!usedTids.has(key)) {
          usedTids.add(key);
          lastCluster.taskIds.push(tid);
        }
      }
    });
  }

  return plan;
}

export function getSkillFreshnessStatus(skillId) {
  ensureExtendedState();
  const sk = PY_SKILLS_BY_ID[skillId] ? PY_SKILLS_BY_ID[skillId] : null;
  if (!sk) {
    return {
      skillId,
      pct: 0,
      theoryScore: 0,
      practiceScore: 0,
      foundationOk: false,
      status: 'practice',
      label: 'Нужна практика',
    };
  }
  const today = dateIsoKey();
  const mp = getSkillMP(skillId);
  const fIds = getCleanSkillFids(sk);
  const kIds = Array.isArray(sk.notes) && sk.notes.length ? sk.notes : Array.isArray(sk.kIds) ? sk.kIds : [];
  const taskIds = Array.isArray(sk.taskIds) ? sk.taskIds : [];
  const solvedMap = getIdeSolvedMap();

  // 1. Theory freshness (cards + notes)
  let totalTheory = 0;
  let freshTheory = 0;
  if (fIds.length > 0 && state.cardSrs) {
    const cardKeys = Object.keys(state.cardSrs);
    fIds.forEach((fid) => {
      {
        const pfx = fid + ':';
        cardKeys.forEach((ck) => {
          if (ck.indexOf(pfx) === 0) {
            totalTheory++;
            const ce = state.cardSrs[ck];
            if (ce && Number(ce.lastGrade) !== 1 && (!ce.dueDate || String(ce.dueDate) > today)) {
              freshTheory++;
            }
          }
        });
      }
    });
  }
  if (totalTheory === 0 && kIds.length > 0) {
    const readSet = new Set(Array.isArray(state.readNotes) ? state.readNotes : []);
    kIds.forEach((kid) => {
      {
        totalTheory++;
        const ns = state.noteSrs && state.noteSrs[kid];
        if (ns && (!ns.due || String(ns.due) > today)) {
          freshTheory++;
        } else if (!ns && readSet.has(kid)) {
          freshTheory += 0.85;
        }
      }
    });
  }
  const theoryScore = totalTheory > 0 ? Math.round((freshTheory / totalTheory) * 100) : mp >= 80 ? 100 : 0;

  // 2. Practice freshness
  let practiceScore = 100;
  if (taskIds.length > 0) {
    let solvedCount = 0;
    let sumFresh = 0;
    taskIds.forEach((tid) => {
      {
        const isSolved = solvedMap[tid] === 'solved';
        const ts = state.taskSrs && state.taskSrs[String(tid)];
        if (isSolved || ts) {
          solvedCount++;
          if (ts) {
            if (ts.neededHelp || (ts.due && String(ts.due) <= today)) {
              sumFresh += ts.neededHelp ? 55 : 65;
            } else {
              sumFresh += 100;
            }
          } else {
            sumFresh += 90;
          }
        }
      }
    });
    if (solvedCount === 0) {
      practiceScore = 0;
    } else {
      practiceScore = Math.round(sumFresh / taskIds.length);
    }
  }

  const foundationOk = mp >= 80 && (taskIds.length === 0 || practiceScore > 0);
  let pct = Math.round(theoryScore * 0.5 + practiceScore * 0.5);
  // Hard cap: cannot be 100% if either theory or practice is not 100%
  if (taskIds.length > 0 && practiceScore < 100) {
    pct = Math.min(pct, practiceScore === 0 ? 50 : 95);
  }
  if (theoryScore < 100) {
    pct = Math.min(pct, 95);
  }

  let status = 'fresh';
  let label = 'В тонусе';
  if (taskIds.length > 0 && practiceScore < 100 && practiceScore <= theoryScore) {
    status = 'practice';
    label = 'Нужна практика';
  } else if (theoryScore < 100) {
    status = 'theory';
    label = 'Освежить теорию';
  }
  return { skillId, pct, theoryScore, practiceScore, foundationOk, status, label };
}

export const cleanUnitTitle = function (id, title) {
  if (!title) return '';

  return String(title)

    .replace(/^(?:Юнит|Урок|Модуль)\s+[\d.]+\s*[:·•\-–—]?\s*/i, '')

    .replace(
      new RegExp(`^(?:(?:Юнит|Урок|Модуль)\\s*)?${String(id || '').replace('.', '\\.')}\\s*[:·•\\-–—]?\\s*`, 'i'),
      ''
    )

    .trim();
};

export function pluralizeRuCards(n) {
  const rem = Math.abs(Number(n) || 0) % 100;
  const last = rem % 10;
  if (rem >= 11 && rem <= 19) return 'карточек';
  if (last === 1) return 'карточка';
  if (last >= 2 && last <= 4) return 'карточки';
  return 'карточек';
}

export function init_domain_tracks_0() {
  /* @INJECT:EXTRA_LESSONS */

  Object.assign(LESSONS, EXTRA_LESSONS);
}
