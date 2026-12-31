import { registerToastHandlers } from '../core/app_bus.js';
import { SoundFx } from '../core/audio.js';
import { html, renderHtml } from '../core/html.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { state } from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import { activateModalFocusTrap, releaseModalFocusTrap } from './modal_focus.js';
import { uiProgressFill } from './primitives.js';

/**
 * @param {string} msg
 * @param {string} [type]
 * @param {{ text?: string, onClick?: () => void } | null} [action]
 */
export function showToast(msg, type = 'info', action = null) {
  try {
    const _isLightToast = isLightThemeActive();
    let toast = document.getElementById('academy-tactile-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'academy-tactile-toast';
      toast.style.cssText =
        'position:fixed;bottom:calc(var(--tabbar-h, 64px) + 20px + env(safe-area-inset-bottom, 16px));left:50%;transform:translateX(-50%) translateY(20px);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:8px 16px;border-radius:12px;font-size:0.80rem;font-weight:600;z-index:100001;opacity:0;pointer-events:none;transition:opacity .25s ease, transform .25s cubic-bezier(0.16, 1, 0.3, 1);display:flex;align-items:center;gap:8px;';
      document.body.appendChild(toast);
    }
    toast.style.background = _isLightToast ? 'rgba(255,255,255,0.96)' : 'rgba(20,24,33,0.92)';
    toast.style.border = _isLightToast ? '1px solid rgba(124,58,237,0.28)' : '1px solid rgba(255,255,255,0.14)';
    toast.style.color = _isLightToast ? '#0f172a' : '#e2e8f0';
    toast.style.boxShadow = _isLightToast ? '0 10px 30px rgba(15,23,42,0.14)' : '0 8px 30px rgba(0,0,0,0.5)';

    const icon = type === 'info' ? 'ℹ️' : type === 'warn' ? '⚠️' : '⚡';

    if (action && action.text) {
      toast.style.pointerEvents = 'auto';
      renderHtml(
        toast,
        html`<span>${icon}</span> <span>${msg}</span> <button type="button" id="academy-toast-action-btn" class="c-toast-action-btn">${action.text}</button>`
      );
      const actionBtn = document.getElementById('academy-toast-action-btn');
      if (actionBtn) {
        actionBtn.onclick = function (e) {
          e.stopPropagation();
          if (toast) {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(12px)';
            toast.style.pointerEvents = 'none';
          }
          action.onClick?.();
        };
      }
    } else {
      toast.style.pointerEvents = 'none';
      renderHtml(toast, html`<span>${icon}</span> <span>${msg}</span>`);
    }

    toast.style.opacity = '1';

    toast.style.transform = 'translateX(-50%) translateY(0)';

    if (runtimeCache.toastTimeout) clearTimeout(runtimeCache.toastTimeout);

    const toastDuration = action && action.text ? 4500 : 2800;

    runtimeCache.toastTimeout = setTimeout(() => {
      if (toast) {
        toast.style.opacity = '0';

        toast.style.transform = 'translateX(-50%) translateY(12px)';

        toast.style.pointerEvents = 'none';
      }
    }, toastDuration);
  } catch (e) {
    logRuntimeWarning('ui/effects', e);
  }
}

/**
 * @param {any} anchorOrEvent
 * @param {any=} maybeEvent
 */
function resolveSparksOrigin(anchorOrEvent, maybeEvent) {
  let originX = window.innerWidth / 2;
  let originY = window.innerHeight / 2;
  /** @type {Element | null} */
  let anchorEl = null;
  /** @type {{ clientX?: number, clientY?: number } | null} */
  let evt = null;
  if (anchorOrEvent && anchorOrEvent.target && anchorOrEvent.clientX !== undefined) {
    evt = anchorOrEvent;
    anchorEl = anchorOrEvent.target;
  } else if (anchorOrEvent && anchorOrEvent.getBoundingClientRect) {
    anchorEl = anchorOrEvent;
  } else if (anchorOrEvent && anchorOrEvent.clientX !== undefined && anchorOrEvent.clientY !== undefined) {
    originX = anchorOrEvent.clientX;
    originY = anchorOrEvent.clientY;
  }
  if (maybeEvent && maybeEvent.clientX !== undefined) evt = maybeEvent;
  if (
    evt &&
    typeof evt.clientX === 'number' &&
    typeof evt.clientY === 'number' &&
    (evt.clientX > 0 || evt.clientY > 0)
  ) {
    originX = evt.clientX;
    originY = evt.clientY;
  } else if (anchorEl && anchorEl.getBoundingClientRect) {
    const r = anchorEl.getBoundingClientRect();
    if (r && (r.width > 0 || r.height > 0)) {
      originX = Math.round(r.left + r.width / 2);
      originY = Math.round(r.top + r.height / 2);
    }
  }
  return { originX, originY, anchorEl };
}

/** @param {any} gradeOrAmount */
function resolveSparksThemeConfig(gradeOrAmount) {
  let grade = gradeOrAmount;
  if (typeof grade === 'string') {
    const parsed = parseInt(grade, 10);
    if (!isNaN(parsed)) grade = parsed;
    else if (grade === 'again' || grade === 'reset') grade = 1;
    else if (grade === 'hard') grade = 2;
    else if (grade === 'good' || grade === 'pass') grade = 3;
    else if (grade === 'easy') grade = 4;
  }
  const light = isLightThemeActive();
  let colors = light
    ? ['#d97706', '#f59e0b', '#7c3aed', '#6d28d9', '#0284c7', '#a78bfa']
    : ['#fbbf24', '#f59e0b', '#34d399', '#10b981', '#38bdf8', '#ffffff', '#fde68a'];
  let sparkCount = 28;
  let minDistance = 60;
  let maxDistance = 110;
  if (grade === 4) {
    colors = light
      ? ['#d97706', '#f59e0b', '#7c3aed', '#0284c7', '#6d28d9', '#c4b5fd']
      : ['#fbbf24', '#f59e0b', '#38bdf8', '#06b6d4', '#ffffff', '#fef08a', '#34d399'];
    sparkCount = 34;
    minDistance = 75;
    maxDistance = 135;
  } else if (grade === 3) {
    colors = light
      ? ['#7c3aed', '#8b5cf6', '#d97706', '#6d28d9', '#a78bfa', '#f59e0b']
      : ['#34d399', '#10b981', '#fbbf24', '#059669', '#6ee7b7', '#ffffff'];
    sparkCount = 26;
    minDistance = 60;
    maxDistance = 105;
  } else if (grade === 2) {
    colors = ['#fbbf24', '#f59e0b', '#d97706', '#fde68a', '#ffffff'];
    sparkCount = 22;
    minDistance = 50;
    maxDistance = 90;
  } else if (grade === 1) {
    colors = ['#fb7185', '#f43f5e', '#fda4af', '#f59e0b', '#fbbf24', '#ffffff'];
    sparkCount = 20;
    minDistance = 45;
    maxDistance = 80;
  } else if (typeof grade === 'number' && grade >= 10) {
    colors = light
      ? ['#d97706', '#f59e0b', '#7c3aed', '#0284c7', '#6d28d9']
      : ['#fbbf24', '#f59e0b', '#34d399', '#38bdf8', '#ffffff'];
    sparkCount = 30;
    minDistance = 70;
    maxDistance = 120;
  }
  if (window.innerWidth > 0 && window.innerWidth <= 640) {
    sparkCount = Math.min(14, Math.max(8, Math.round(sparkCount * 0.5)));
  }
  return { colors, sparkCount, minDistance, maxDistance };
}

/**
 * @param {string} color
 * @param {number} index
 * @param {number} originX
 * @param {number} originY
 */
function createSparkParticle(color, index, originX, originY) {
  const spark = document.createElement('div');
  const isBigSparkle = index % 3 === 0;
  const isClusterSparkle = index % 5 === 0;
  const isTinyOrb = index % 6 === 1;
  spark.style.cssText = `position:absolute;left:${originX}px;top:${originY}px;pointer-events:none;will-change:transform, opacity;`;
  if (isTinyOrb) {
    const orbSize = 3 + Math.random() * 3;
    spark.style.width = orbSize + 'px';
    spark.style.height = orbSize + 'px';
    spark.style.borderRadius = '50%';
    spark.style.background = color;
    spark.style.boxShadow = `0 0 6px ${color}, 0 0 10px #ffffff`;
  } else if (isClusterSparkle) {
    const sSize = 16 + Math.round(Math.random() * 8);
    renderHtml(
      spark,
      html`<svg viewBox="0 0 32 32" width="${sSize}" height="${sSize}" class="u-overflow-visible"><path d="M16,2 Q16,16 30,16 Q16,16 16,30 Q16,16 2,16 Q16,16 16,2 Z" fill="${color}"/><circle cx="16" cy="16" r="2.2" fill="#ffffff"/><path d="M26,2 Q26,6 30,6 Q26,6 26,10 Q26,6 22,6 Q26,6 26,2 Z" fill="#ffffff"/></svg>`
    );
  } else {
    const sSize = isBigSparkle ? 14 + Math.round(Math.random() * 6) : 9 + Math.round(Math.random() * 4);
    renderHtml(
      spark,
      html`<svg viewBox="0 0 24 24" width="${sSize}" height="${sSize}" class="u-overflow-visible"><path d="M12,0 Q12,12 24,12 Q12,12 12,24 Q12,12 0,12 Q12,12 12,0 Z" fill="${color}"/><circle cx="12" cy="12" r="${isBigSparkle ? 2 : 1.4}" fill="#ffffff"/></svg>`
    );
  }
  return spark;
}

/**
 * @param {any} anchorOrEvent
 * @param {any=} gradeOrAmount
 * @param {any=} maybeEvent
 */
export function triggerSparksBurst(anchorOrEvent, gradeOrAmount, maybeEvent) {
  try {
    if (!document || !document.body) return;
    const { originX, originY, anchorEl } = resolveSparksOrigin(anchorOrEvent, maybeEvent);
    if (anchorEl) {
      const anchorAny = /** @type {any} */ (anchorEl);
      if (anchorAny._sparksTriggered) return;
      anchorAny._sparksTriggered = true;
      setTimeout(() => {
        try {
          delete anchorAny._sparksTriggered;
        } catch (_e) {
          logRuntimeWarning('ui/effects', _e);
        }
      }, 300);
    }
    const { colors, sparkCount, minDistance, maxDistance } = resolveSparksThemeConfig(gradeOrAmount);
    const container = document.createElement('div');
    container.className = 'srs-sparks-burst-container';
    container.style.cssText =
      'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:99999;overflow:hidden;';
    document.body.appendChild(container);
    for (let i = 0; i < sparkCount; i++) {
      const spark = createSparkParticle(colors[i % colors.length], i, originX, originY);
      container.appendChild(spark);
      const angle = (i / sparkCount) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
      const distance = minDistance + Math.random() * (maxDistance - minDistance);
      const destX = Math.cos(angle) * distance;
      const destY = Math.sin(angle) * distance + Math.random() * 20 + 8;
      const rotation = (Math.random() - 0.5) * 540;
      spark.animate?.(
        [
          { transform: 'translate(-50%, -50%) scale(0.2) rotate(0deg)', opacity: 1 },
          {
            transform: `translate(calc(-50% + ${destX * 0.45}px), calc(-50% + ${destY * 0.45}px)) scale(1.4) rotate(${rotation * 0.45}deg)`,
            opacity: 1,
            offset: 0.32,
          },
          {
            transform: `translate(calc(-50% + ${destX}px), calc(-50% + ${destY}px)) scale(0) rotate(${rotation}deg)`,
            opacity: 0,
            offset: 1.0,
          },
        ],
        { duration: 500 + Math.random() * 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
      );
    }
    setTimeout(() => {
      try {
        container.remove();
      } catch (_e) {
        logRuntimeWarning('ui/effects', _e);
      }
    }, 850);
  } catch (_err) {
    logRuntimeWarning('ui/effects', _err);
  }
}

export function launchFinaleConfetti() {
  try {
    let canvas = document.getElementById('finaleConfettiCanvas');
    if (!canvas) {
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
    const canvasEl = /** @type {HTMLCanvasElement} */ (canvas);
    canvasEl.width = window.innerWidth;
    canvasEl.height = window.innerHeight;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;
    const colors = isLightThemeActive()
      ? ['#d97706', '#f59e0b', '#7c3aed', '#6d28d9', '#be123c', '#0284c7']
      : ['#facc15', '#fef08a', '#10b981', '#34d399', '#ffffff', '#e11d48'];
    /** @type {Array<{ x: number, y: number, vx: number, vy: number, s: number, c: string, r: number, vr: number, a: number }>} */
    const pts = [];
    for (let i = 0; i < 75; i++) {
      pts.push({
        x: canvasEl.width / 2 + (Math.random() - 0.5) * 180,
        y: canvasEl.height * 0.45,
        vx: (Math.random() - 0.5) * 10,
        vy: -Math.random() * 8 - 4,
        s: Math.random() * 5 + 3,
        c: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * 360,
        vr: (Math.random() - 0.5) * 12,
        a: 1,
      });
    }
    const start = performance.now();
    /** @param {number} now */
    function step(now) {
      if (!ctx) return;
      const dt = now - start;
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      let alive = false;
      pts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.r += p.vr;
        p.a -= 0.009;
        if (p.a > 0) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.r * Math.PI) / 180);
          ctx.globalAlpha = Math.max(0, p.a);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.4);
          ctx.restore();
        }
      });
      if (alive && dt < 3500) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      }
    }
    requestAnimationFrame(step);
  } catch (e) {
    logRuntimeWarning('ui/effects', e);
  }
}

export function openFinaleDiplomaModal() {
  if (SoundFx.playFinaleFanfare) SoundFx.playFinaleFanfare();
  launchFinaleConfetti();
  const overlay = document.getElementById('path-finale-modal-overlay');
  const box = document.getElementById('path-finale-modal-box');
  const body = document.getElementById('path-finale-modal-body');
  if (!overlay || !box || !body) return;
  box.className = 'finale-modal-box';
  const xpCount = (state && state.xp) || 0;
  renderHtml(
    body,
    html`
    <div class="c-cel-badge-gold">Академический диплом инженера</div>
    <div class="efx-trophy-glow">🏆</div>
    <h3 class="u-stat-val">Поздравляем с триумфом!</h3>
    <div class="efx-mono-caption">ID СЕРТИФИКАТА: PBA-2026-ENG-84920</div>
    <p class="efx-body-copy">Вы успешно завершили все главы программы подготовки и аттестационные испытания. Статус квалифицированного специалиста Python Backend подтвержден в реестре выпускников (${xpCount} XP).</p>
    <div class="c-cel-stat-box c-cel-stat-box--row">
      <div><div class="efx-title-emerald">100%</div><div class="u-stat-micro">Мастерство</div></div>
      <div><div class="efx-title-ink">5 / 5</div><div class="u-stat-micro">Аттестаций</div></div>
      <div><div class="c-cel-stat-gold">${xpCount}</div><div class="u-stat-micro">Баллов XP</div></div>
    </div>
    <button type="button" class="path-finale-btn-diploma u-btn-nav-lg" data-ui-click="close-finale-modal">
      <span>💾</span> Скачать диплом инженера (PDF)
    </button>
  `
  );
  overlay.classList.add('open');
  activateModalFocusTrap(box);
}

export function openFinalePortalModal() {
  if (SoundFx.playFinalePortal) SoundFx.playFinalePortal();
  const overlay = document.getElementById('path-finale-modal-overlay');
  const box = document.getElementById('path-finale-modal-box');
  const body = document.getElementById('path-finale-modal-body');
  if (!overlay || !box || !body) return;
  box.className = 'finale-modal-box portal';
  renderHtml(
    body,
    html`
    <div class="c-cel-badge-emerald">Квантовый переход · Высшая лига</div>
    <div class="c-cel-icon-glow">🌀</div>
    <h3 class="u-stat-val">Врата Highload & Senior открыты</h3>
    <p class="efx-muted-desc">Фундамент заложен. Выберите специализацию для перехода на продвинутый уровень распределенных и высоконагруженных систем:</p>
    <div class="efx-list-col">
      <div class="c-cel-perk-box">
        <div class="c-cel-perk-title">1. Distributed SQL & ClickHouse</div>
        <div class="u-stat-sub">Шардирование, репликация, колоночные хранилища</div>
      </div>
      <div class="c-cel-perk-box">
        <div class="c-cel-perk-title">2. Event-driven: Apache Kafka & RabbitMQ</div>
        <div class="u-stat-sub">Потоковая обработка, гарантии доставки, Saga pattern</div>
      </div>
      <div class="c-cel-perk-box">
        <div class="c-cel-perk-title">3. Highload Microservices & Go/Rust</div>
        <div class="u-stat-sub">gRPC, параллелизм, zero-copy оптимизации</div>
      </div>
    </div>
    <button type="button" class="path-finale-btn-portal u-btn-nav-lg" data-ui-click="close-finale-modal">
      Погрузиться в исследования ➔
    </button>
  `
  );
  overlay.classList.add('open');
  activateModalFocusTrap(box);
}

/**
 * @param {number} completedChaps
 * @param {number} totalChaps
 * @param {number} masteryPct
 */
export function openFinaleLockedModal(completedChaps, totalChaps, masteryPct) {
  const overlay = document.getElementById('path-finale-modal-overlay');
  const box = document.getElementById('path-finale-modal-box');
  const body = document.getElementById('path-finale-modal-body');
  if (!overlay || !box || !body) return;
  box.className = 'finale-modal-box locked';
  renderHtml(
    body,
    html`
    <div class="efx-pill-label">Заблокировано</div>
    <div class="efx-hero-dim">🔒</div>
    <h3 class="u-stat-val">Путь инженера продолжается</h3>
    <p class="efx-desc-text">Финальный пьедестал и переход в квантовые врата откроются при 100% прохождении программы.</p>
    <div class="c-cel-stat-box">
      <div class="efx-meta-note">Текущий прогресс: <b>${completedChaps} из ${totalChaps} глав (${masteryPct}%)</b></div>
      <div class="c-cel-prog-track">
        ${uiProgressFill('c-cel-prog-fill', masteryPct)}
      </div>
    </div>
    <button type="button" class="path-finale-btn-diploma efx-cta-btn" data-ui-click="close-finale-modal">
      Продолжить обучение ➔
    </button>
  `
  );
  overlay.classList.add('open');
  activateModalFocusTrap(box);
}

export function closeFinaleModal() {
  const overlay = document.getElementById('path-finale-modal-overlay');
  const box = document.getElementById('path-finale-modal-box');
  if (box) releaseModalFocusTrap(box);
  if (overlay) {
    releaseModalFocusTrap(overlay);
    overlay.classList.remove('open');
  }
}

/** @param {boolean} isUnlocked */
export function handleFinaleClusterClick(isUnlocked) {
  if (isUnlocked) {
    openFinaleDiplomaModal();
  } else {
    const card = document.getElementById('pathFinaleCard');
    if (card) {
      card.style.transform = 'scale(0.98)';
      setTimeout(() => {
        if (card) card.style.transform = '';
      }, 150);
    }
  }
}

// ==================== ZEN SILK SERPENTINE CONTROLLERS ====================
/** @type {Record<string, any> | null} */
export let _currentSilkData = null;

/** @param {Record<string, any> | null} nextVal */
export function set__currentSilkData(nextVal) {
  _currentSilkData = nextVal;
  return _currentSilkData;
}

/** @param {Element | null | undefined} triggerEl */
export function positionSilkPopover(triggerEl) {
  const sheet = document.getElementById('silkSheet');
  if (!sheet) return;
  const wrap = document.querySelector('.path-serpentine-wrap');
  if (triggerEl && wrap) {
    const wrapBox = wrap.getBoundingClientRect();
    const nodeBox = triggerEl.getBoundingClientRect();
    const popoverW = Math.min(410, window.innerWidth - 20);

    let left = nodeBox.left + nodeBox.width / 2 - wrapBox.left - popoverW / 2;
    left = Math.max(12, Math.min(left, wrapBox.width - popoverW - 12));

    const estH = sheet.offsetHeight || 200;
    let top = nodeBox.top - wrapBox.top - estH - 14;
    if (top < 10) {
      top = nodeBox.bottom - wrapBox.top + 14;
      sheet.classList.add('popover-below');
    } else {
      sheet.classList.remove('popover-below');
    }

    sheet.style.top = Math.round(top) + 'px';
    sheet.style.left = Math.round(left) + 'px';

    const arrow = /** @type {HTMLElement | null} */ (sheet.querySelector('.popover-arrow'));
    if (arrow) {
      const beadCenterX = nodeBox.left + nodeBox.width / 2 - wrapBox.left;
      const arrowLeft = beadCenterX - left - 6;
      arrow.style.left = Math.max(16, Math.min(popoverW - 24, arrowLeft)) + 'px';
    }
  }
}

export function getSilkSheetContext() {
  const sheet = document.getElementById('silkSheet');
  const backdrop = document.getElementById('silkBackdrop');
  if (!sheet || !backdrop) return null;
  const isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    sheet,
    backdrop,
    titleEl: document.getElementById('sheetTitle'),
    tagEl: document.getElementById('sheetTag'),
    descEl: document.getElementById('sheetDesc'),
    btn: document.getElementById('silkBtn'),
    chipsEl: document.getElementById('sheetTechChips'),
    pctEl: document.getElementById('sheetPct'),
    isLightTheme,
    clrEmerald: isLightTheme ? '#6d28d9' : '#34d399',
    clrAmber: isLightTheme ? '#b45309' : '#fbbf24',
    clrMuted: isLightTheme ? '#64748b' : '#94a3b8',
  };
}

export const showTactileToast = showToast;

registerToastHandlers({ showToast, showTactileToast, triggerSparksBurst });
