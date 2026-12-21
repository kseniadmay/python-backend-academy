import { playSound } from '../core/audio.js';
import { renderTrustedHtml } from '../core/html.js';
import { saveState } from '../core/persistence.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { dateIsoKey } from '../core/time_and_streak.js';
import { triggerSparksBurst } from '../ui/effects.js';
import { ALL_DECKS_COMBINED } from './tracks.js';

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
