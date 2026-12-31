import { trustedIconHtml } from './html.js';

/* ================= ICONS ================= */

/** @param {string} raw */
const _svg = (raw) => trustedIconHtml(raw);

/** @type {Record<string, import('./html.js').TrustedHtml>} */
export const ICONS = {
  home: _svg('<svg class="icon" viewBox="0 0 24 24"><path d="M4 11.5 12 4l8 7.5M6 10v9h5v-5h2v5h5v-9"/></svg>'),
  map: _svg(
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>'
  ),
  terminal: _svg(
    '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M13 15h4"/></svg>'
  ),
  flame: _svg(
    '<svg class="icon" viewBox="0 0 24 24"><path d="M12 3c-.5 3-3 4-3 7.5A3.5 3.5 0 0 0 12 14a3.5 3.5 0 0 0 3-5c1.5 1 2 2.7 2 4.2A5 5 0 0 1 12 21a5 5 0 0 1-5-5.2C7 12 9 9 9 7c1 1 1.2 2 1.2 2S11 5 12 3Z"/></svg>'
  ),
  lock: _svg(
    '<svg class="icon" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>'
  ),
  check: _svg(
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>'
  ),
  checkSm: _svg(
    '<svg class="fc-pill-icon icon-inline-shrink" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>'
  ),
  dot: _svg('<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/></svg>'),
  chevronLeft: _svg('<svg class="icon" viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg>'),
  play: _svg('<svg class="icon" viewBox="0 0 24 24"><path d="M8 5v14l11-7Z"/></svg>'),
  arrowRight: _svg('<svg class="icon" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'),
  sun: _svg(
    '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></svg>'
  ),
  moon: _svg(
    '<svg class="icon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/></svg>'
  ),
  search: _svg(
    '<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
  ),
  settings: _svg(
    '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
  ),
  bullet: _svg('<svg class="icon icon-dot-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>'),
};

/* ================= DATA: skill tree ================= */

/* ================= STATE ================= */

export const STORE_KEY = 'academy_state_v1';

// Глобальный водораздел очереди SRS (обнуляет накопленную очередь без удаления истории cardSrs/cardRatings/noteSrs/taskSrs)
export const SRS_QUEUE_RESET_EPOCH_TS = 1796922700000;

/* ================= NAV LABELS ================= */

export const NAV_ITEMS = [
  { route: '/', icon: 'home', label: 'Дашборд', shortLabel: 'Дашборд', mobileTab: true, group: 'main' },
  { route: '/path', icon: 'path', label: 'Путь', shortLabel: 'Путь', mobileTab: true, group: 'main' },
  {
    route: '/srs',
    icon: 'cards',
    label: 'Интервалка',
    shortLabel: 'Интервалка',
    mobileTab: true,
    group: 'main',
    hasDueDot: true,
  },
  { route: '/practice', icon: 'code', label: 'Zen IDE', shortLabel: 'IDE', mobileTab: true, group: 'main' },
  { route: '/map', icon: 'map', label: 'Матрица навыков', shortLabel: 'Матрица', group: 'trainer' },
  { route: '/notes-review', icon: 'book', label: 'Конспекты', shortLabel: 'Конспекты', group: 'trainer' },
  { route: '/mock', icon: 'mock', label: 'Собеседование', shortLabel: 'Интервью', group: 'trainer' },
  { route: '/python', icon: 'python', label: 'Python Core', shortLabel: 'Python', group: 'module' },
  { route: '/web', icon: 'globe', label: 'Web и HTTP', shortLabel: 'Web', group: 'module' },
  { route: '/backend', icon: 'server', label: 'Backend', shortLabel: 'Backend', group: 'module' },
  { route: '/algorithms', icon: 'bolt', label: 'Алгоритмы', shortLabel: 'Алгоритмы', group: 'module' },
  { route: '/databases', icon: 'database', label: 'Базы данных', shortLabel: 'БД', group: 'module' },
  { route: '/architecture', icon: 'arch', label: 'Архитектура', shortLabel: 'Архит.', group: 'module' },
  { route: '/infra', icon: 'rocket', label: 'Инфраструктура', shortLabel: 'Инфра', group: 'module' },
  { route: '/docs', icon: 'book', label: 'Справочник', shortLabel: 'Справочник', group: 'tool' },
  { route: '/sandbox', icon: 'terminal', label: 'Песочница', shortLabel: 'Песочница', group: 'tool' },
];

export const MATRIX_DOMAIN_META = {
  hr: { title: 'Карьера и HR' },
  python: { title: 'Python Core' },
  web: { title: 'Web и HTTP' },
  backend: { title: 'FastAPI и Backend' },
  databases: { title: 'Базы данных и SQL' },
  algorithms: { title: 'Алгоритмы и структуры' },
  architecture: { title: 'Архитектура' },
  infra: { title: 'Docker и инфраструктура' },
};

export const SANDBOX_DEFAULT = `print("Привет! Это твоя первая программа в браузере.")
for i in range(1, 4):
    print(f"Шаг {i}: код действительно выполняется.")
`;

/* ================= PYODIDE SANDBOX ================= */

export const PYODIDE_VERSION = '0.26.4';

export const BRYTHON_VERSION = '3.13.0';

export const BRYTHON_CDN_BASE = `https://cdnjs.cloudflare.com/ajax/libs/brython/${BRYTHON_VERSION}/`;

export const BRYTHON_CORE_URL = BRYTHON_CDN_BASE + 'brython.min.js';

export const BRYTHON_CORE_SRI = 'sha384-loFUB06AesqohOkc5BD/kaAbwFmuoxlKnUG0LBtxlSC4OUim6q6ZYem0IAwLwmby';

export const BRYTHON_STDLIB_URL = BRYTHON_CDN_BASE + 'brython_stdlib.js';

export const BRYTHON_STDLIB_SRI = 'sha384-BIluYjjFBnRHElVQS47WE5vCvY7GCXDub63y8+/W2C4hS+Q9AE0TrzPD9CUHf6Oe';

export const PYODIDE_CDN_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

export const PYODIDE_SCRIPT_URL = PYODIDE_CDN_BASE + 'pyodide.js';

export const PYODIDE_SCRIPT_SRI = 'sha384-i3R37b3tF+HWudsUf1VSEOY2YxwSNMqY8DQa9Z0O3xh+NkJ9o+yjcGyIi5huj+nB';

// Add icons for new sections
ICONS.path = _svg(
  '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H12"/></svg>'
);
ICONS.book = _svg(
  '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
);
ICONS.python = _svg(
  '<svg class="icon" viewBox="0 0 24 24"><path d="M12 2c-4 0-4 2-4 4v2h4v1H6c-2.5 0-4 1.8-4 4.5S3.5 18 6 18h2v-2.5c0-1.7 1.3-3 3-3h5c1.4 0 2.5-1.1 2.5-2.5V6c0-2-1.5-4-6.5-4z"/><path d="M12 22c4 0 4-2 4-4v-2h-4v-1h6c2.5 0 4-1.8 4-4.5S20.5 6 18 6h-2v2.5c0 1.7-1.3 3-3 3H8c-1.4 0-2.5 1.1-2.5 2.5V18c0 2 1.5 4 6.5 4z"/></svg>'
);
ICONS.globe = _svg(
  '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>'
);
ICONS.server = _svg(
  '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/></svg>'
);
ICONS.cards = _svg(
  '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="14" height="15" rx="2.5"/><path d="M7 5V3.5A1.5 1.5 0 0 1 8.5 2h10A2.5 2.5 0 0 1 21 4.5v11a1.5 1.5 0 0 1-1.5 1.5H17"/></svg>'
);
ICONS.code = _svg('<svg class="icon" viewBox="0 0 24 24"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/></svg>');
ICONS.bolt = _svg('<svg class="icon" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>');
ICONS.database = _svg(
  '<svg class="icon" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>'
);
ICONS.arch = _svg(
  '<svg class="icon" viewBox="0 0 24 24"><path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3 2 8h20L12 3z"/></svg>'
);
ICONS.rocket = _svg(
  '<svg class="icon" viewBox="0 0 24 24"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>'
);
ICONS.crown = _svg(
  '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>'
);
ICONS.mock = ICONS.crown;

// Extend state fields for Mastery Learning, Anti-Procrastination & Bulletproof Persistence

export const ACADEMY_SCHEMA_VERSION = 3;

export const LEGACY_ACADEMY_KEYS = [
  STORE_KEY,
  'py_backend_academy_v1',
  'py-backend-academy-v2',
  'academy_state_backup_v1',
];

export const IDE_STATUS_KEYS = ['practice-ide-status', 'practice-ide-status-backup'];

export const IDE_DRAFTS_KEY = 'practice-ide-drafts';

export const PRE_RESET_BACKUP_KEY = 'academy_state_pre_reset_backup';

export const WIN_NAME_PREFIX = '__ACADEMY_SYNC_V1__:';

/**
 * Валидирует endpoint синхронизации: разрешает только относительный путь `/...` (не `//...`)
 * либо абсолютный URL строго того же `origin` (защита от утечки Bearer-токена).
 * @param {unknown} rawEndpoint
 * @param {string} [baseOrigin]
 * @returns {string}
 */
export function resolveSafeSyncEndpoint(rawEndpoint, baseOrigin) {
  const fallback = '/api/v1/sync';
  if (typeof rawEndpoint !== 'string') return fallback;
  const trimmed = rawEndpoint.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  const refOrigin = baseOrigin && baseOrigin !== 'null' ? baseOrigin : '';
  if (!refOrigin) return fallback;
  try {
    const parsed = new URL(trimmed, refOrigin);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.origin === refOrigin) {
      return parsed.href;
    }
  } catch (_e) {
    return fallback;
  }
  return fallback;
}

/** @type {string} */
export const PROGRESS_SYNC_ENDPOINT = resolveSafeSyncEndpoint(
  globalThis.window?.ACADEMY_SYNC_ENDPOINT,
  globalThis.location?.origin
);

export const PROGRESS_SYNC_TIMEOUT_MS = 12000;

export const PROGRESS_SYNC_KEEPALIVE_MAX_BYTES = 60000;

export const PROGRESS_SYNC_TOKEN_KEY = 'academy_sync_access_code';

export const PROGRESS_SYNC_DEVICE_KEY = 'academy_sync_device_id';

export const PROGRESS_SYNC_REVISION_KEY = 'academy_sync_server_revision';

export const PROGRESS_SYNC_INTERVAL_MS = 20000;

// Тематические карточки и интервальное повторение (Clean 3-Stage Atomic Pipeline)

export const NOTE_STEP_CHECKS = {};

// === Phase 1.2: Practical SRS, 2-Fail Note Loop & Skill Freshness ===
export const PRACTICE_DOMAIN_LABELS = {
  all: 'Все модули',
  py: 'Python Core',
  web: 'Web & HTTP',
  backend: 'Backend & FastAPI',
  algo: 'Алгоритмы',
  db: 'Базы данных',
  arch: 'Архитектура',
  infra: 'Инфраструктура',
};

export const TECH_INTERVIEW_THEORY_REV = 1;

export const TI_TURBO_SRS_MS = {
  min10: 10 * 60 * 1000,
  h4: 4 * 60 * 60 * 1000,
  d1: 24 * 60 * 60 * 1000,
  d2: 2 * 24 * 60 * 60 * 1000,
  d3: 3 * 24 * 60 * 60 * 1000,
  d5: 5 * 24 * 60 * 60 * 1000,
  d6: 6 * 24 * 60 * 60 * 1000,
  d7: 7 * 24 * 60 * 60 * 1000,
  d12: 12 * 24 * 60 * 60 * 1000,
  d14: 14 * 24 * 60 * 60 * 1000,
};

export const PRIVATE_PROFILE_SESSION_KEY = 'academy_private_profile_cache_v1';

export const ROUTE_ICONS = {
  bolt: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
  cal: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
  snake:
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="3"></circle><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"></path><circle cx="18" cy="5" r="3"></circle></svg>',
  checkThin:
    '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
};

export const TRAIL_ICON_PATHS = {
  star: '<path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9z"/>',
  book: '<path d="M6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
  code: '<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/>',
  terminal: '<path d="M4 17l6-5-6-5"/><path d="M12 19h8"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15.3 15.3 0 0 1 0 18 15.3 15.3 0 0 1 0-18z"/>',
  layers: '<path d="M12 2l10 6-10 6L2 8z"/><path d="M2 14l10 6 10-6"/>',
  zap: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
  database:
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  cloud: '<path d="M17.5 19a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12.6 1.7A4.2 4.2 0 0 0 6.8 19z"/>',
  wrench: '<path d="M14.7 6.3a4.8 4.8 0 0 0-6 6L3 18l3 3 5.7-5.7a4.8 4.8 0 0 0 6-6L14 13l-3-3z"/>',
  branch:
    '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 15V3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  trophy:
    '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v1a3 3 0 0 0 3 3"/><path d="M17 5h3v1a3 3 0 0 1-3 3"/>',
};

// ================= NOTE SPACED REPETITION ENGINE (SRS 1/3/7/21/30) =================

export const NOTE_SRS_SCHEDULE = [1, 3, 7, 21, 30];

// 3. Single Source of Truth for Unified Navigation Groups
export const UNIFIED_NAV_SECTIONS = [
  { id: 'top', title: null, routes: ['/', '/path'] },
  { id: 'trainers', title: 'Тренажёры', routes: ['/srs', '/practice', '/mock'] },
  { id: 'tools', title: 'Инструменты', routes: ['/map', '/docs', '/sandbox'] },
];
