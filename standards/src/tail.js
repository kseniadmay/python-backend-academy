(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const STORAGE_KEY = 'academy_snow_enabled';
  const canvas = /** @type {HTMLCanvasElement | null} */ (document.getElementById('academy-snow-canvas'));
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof requestAnimationFrame !== 'function') return;
  const snowCanvas = canvas;
  const snowCtx = ctx;

  /**
   * @typedef {{
   *   x: number,
   *   y: number,
   *   vx: number,
   *   vy: number,
   *   windPushX: number,
   *   windPushY: number,
   *   zone: string,
   *   kind: string,
   *   tone: string,
   *   radius: number,
   *   depth: number,
   *   baseAlpha: number,
   *   phase: number,
   *   swayAmp: number,
   *   swayFreq: number,
   *   angle: number,
   *   spin: number,
   *   twinklePhase: number,
   *   twinkleSpeed: number,
   * }} SnowParticle
   */

  function readStoredEnabled() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === '0') return false;
      if (v === '1') return true;
    } catch (_err) {
      return false;
    }
    try {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
    } catch (_err) {
      return true;
    }
    return true;
  }

  /** @param {boolean} val */
  function writeStoredEnabled(val) {
    try {
      localStorage.setItem(STORAGE_KEY, val ? '1' : '0');
    } catch (err) {
      globalThis.console?.debug?.('[snow] storage unavailable', err);
    }
  }

  function isLightTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function isFocusRoute() {
    if (document.documentElement.hasAttribute('data-boot-sprint')) return true;
    const h = (window.location.hash || '').replace(/^#/, '');
    if (!h) return false;
    return (
      h.includes('/skill/') ||
      h.includes('/unit/') ||
      h.includes('/lesson/') ||
      h.startsWith('/cards') ||
      h.startsWith('/notes-review') ||
      h.startsWith('/practice-review') ||
      h.startsWith('/mock')
    );
  }

  function shouldRunSnow() {
    return state.enabled && !document.hidden && !isFocusRoute();
  }

  const MIN_FRAME_MS = 1000 / 36;
  const TRANSPARENT_COLOR = 'transparent';

  /** @param {string} name @param {string} fallback */
  function readCssToken(name, fallback) {
    try {
      const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return val || fallback;
    } catch (err) {
      globalThis.console?.debug?.('[snow] css token read failed', err);
      return fallback;
    }
  }

  /**
   * @type {{
   *   enabled: boolean,
   *   light: boolean,
   *   width: number,
   *   height: number,
   *   mobile: boolean,
   *   dpr: number,
   *   speed: number,
   *   opacity: number,
   *   mouseX: number,
   *   mouseY: number,
   *   prevMouseX: number,
   *   prevMouseY: number,
   *   mouseVX: number,
   *   mouseVY: number,
   *   time: number,
   *   lastTime: number,
   *   rafId: number | null,
   *   clearTimer: ReturnType<typeof setTimeout> | null,
   *   spritesReady: boolean,
   *   listenersBound: boolean,
   *   particles: SnowParticle[],
   *   sprites: Record<string, Record<string, HTMLCanvasElement | null>>,
   * }}
   */
  const state = {
    enabled: readStoredEnabled(),
    light: isLightTheme(),
    width: window.innerWidth || 1280,
    height: window.innerHeight || 800,
    mobile: (window.innerWidth || 1280) < 768,
    dpr: 1,
    speed: 0.78,
    opacity: 0.86,
    mouseX: -9999,
    mouseY: -9999,
    prevMouseX: -9999,
    prevMouseY: -9999,
    mouseVX: 0,
    mouseVY: 0,
    time: 0,
    lastTime: 0,
    rafId: null,
    clearTimer: null,
    spritesReady: false,
    listenersBound: false,
    particles: [],
    sprites: {},
  };

  /** @param {boolean} light @param {string} tone */
  function getPalette(light, tone) {
    const key = tone === 'amethyst' || tone === 'ice' ? tone : 'white';
    const fb = light ? 'currentColor' : 'white';
    return {
      stroke: readCssToken(`--snow-${key}-stroke`, fb),
      core: readCssToken(`--snow-${key}-core`, 'white'),
      glow: readCssToken(`--snow-${key}-glow`, TRANSPARENT_COLOR),
      mid: readCssToken(`--snow-${key}-mid`, TRANSPARENT_COLOR),
    };
  }

  /** @param {string} kind @param {string} tone */
  function createSprite(kind, tone) {
    const size = 96;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext?.('2d');
    if (!c) return null;
    const R = 34;
    const pal = getPalette(state.light, tone);
    const transparent = TRANSPARENT_COLOR;
    c.translate(size / 2, size / 2);

    const aura = c.createRadialGradient(0, 0, 1, 0, 0, R * 1.15);
    aura.addColorStop(0, pal.glow);
    aura.addColorStop(0.55, pal.mid);
    aura.addColorStop(1, transparent);
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, R * 1.15, 0, Math.PI * 2);
    c.fill();

    if (kind === 'pearl') {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.72);
      g.addColorStop(0, pal.core);
      g.addColorStop(0.32, pal.stroke);
      g.addColorStop(0.7, pal.mid);
      g.addColorStop(1, transparent);
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, R * 0.72, 0, Math.PI * 2);
      c.fill();
      return off;
    }

    c.strokeStyle = pal.stroke;
    c.fillStyle = pal.core;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((i * Math.PI) / 3);
      if (kind === 'dendrite') {
        c.lineWidth = 2.1;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -R);
        c.stroke();
        const br = [
          { y: -R * 0.34, l: R * 0.34, w: 1.5 },
          { y: -R * 0.58, l: R * 0.28, w: 1.35 },
          { y: -R * 0.78, l: R * 0.17, w: 1.15 },
        ];
        for (let j = 0; j < br.length; j++) {
          c.lineWidth = br[j].w;
          c.beginPath();
          c.moveTo(0, br[j].y);
          c.lineTo(-br[j].l * 0.82, br[j].y - br[j].l * 0.58);
          c.moveTo(0, br[j].y);
          c.lineTo(br[j].l * 0.82, br[j].y - br[j].l * 0.58);
          c.stroke();
        }
      } else if (kind === 'plate') {
        c.lineWidth = 1.9;
        c.beginPath();
        c.moveTo(0, -R * 0.26);
        c.lineTo(0, -R * 0.96);
        c.stroke();
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, -R * 0.3);
        c.lineTo(R * 0.26, -R * 0.15);
        c.stroke();
        c.lineWidth = 1.45;
        c.beginPath();
        c.moveTo(-R * 0.22, -R * 0.54);
        c.lineTo(0, -R * 0.72);
        c.lineTo(R * 0.22, -R * 0.54);
        c.stroke();
        c.beginPath();
        c.arc(0, -R * 0.96, 2.0, 0, Math.PI * 2);
        c.fill();
      } else if (kind === 'lace') {
        c.lineWidth = 1.75;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -R * 0.94);
        c.stroke();
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(0, -R * 0.24);
        c.lineTo(R * 0.21, -R * 0.12);
        c.moveTo(0, -R * 0.52);
        c.lineTo(R * 0.24, -R * 0.42);
        c.lineTo(0, -R * 0.66);
        c.moveTo(0, -R * 0.52);
        c.lineTo(-R * 0.24, -R * 0.42);
        c.lineTo(0, -R * 0.66);
        c.stroke();
        c.lineWidth = 1.25;
        c.beginPath();
        c.moveTo(-R * 0.14, -R * 0.8);
        c.lineTo(0, -R * 0.94);
        c.lineTo(R * 0.14, -R * 0.8);
        c.stroke();
      } else {
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -R * 0.88);
        c.stroke();
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(-R * 0.18, -R * 0.48);
        c.lineTo(0, -R * 0.64);
        c.lineTo(R * 0.18, -R * 0.48);
        c.stroke();
      }
      c.restore();
    }
    c.fillStyle = pal.core;
    c.beginPath();
    c.arc(0, 0, 2.8, 0, Math.PI * 2);
    c.fill();
    return off;
  }

  function rebuildSprites() {
    const kinds = ['dendrite', 'plate', 'lace', 'star', 'pearl'];
    const tones = ['white', 'amethyst', 'ice'];
    state.sprites = {};
    for (let i = 0; i < kinds.length; i++) {
      state.sprites[kinds[i]] = {};
      for (let j = 0; j < tones.length; j++) {
        state.sprites[kinds[i]][tones[j]] = createSprite(kinds[i], tones[j]);
      }
    }
    state.spritesReady = true;
  }

  function targetCount() {
    return state.mobile ? 30 : 70;
  }

  /** @param {boolean} randomY @returns {SnowParticle} */
  function createParticle(randomY) {
    const depth = Math.random();
    let x = Math.random() * state.width;
    let zone = 'center';

    if (!state.mobile && state.width > 760) {
      if (Math.random() < 0.7) {
        const band = Math.max(150, (state.width - 860) * 0.5 + 115);
        x = Math.random() < 0.5 ? Math.random() * band : state.width - Math.random() * band;
        zone = 'edge';
      }
    } else if (Math.random() < 0.55) {
      const mBand = state.width * 0.24;
      x = Math.random() < 0.5 ? Math.random() * mBand : state.width - Math.random() * mBand;
      zone = 'edge';
    }

    const rTone = Math.random();
    const tone = rTone < 0.58 ? 'white' : rTone < 0.82 ? 'ice' : 'amethyst';
    let kind = 'pearl';
    let radius = 2.0 + depth * 3.4;
    let baseAlpha = 0.24 + depth * 0.42;

    if (depth >= 0.28) {
      const kList = ['dendrite', 'plate', 'lace', 'star'];
      kind = kList[Math.floor(Math.random() * kList.length)];
      if (state.mobile) {
        radius = zone === 'center' ? 5.0 + depth * 6.0 : 6.0 + depth * 7.2;
        baseAlpha = zone === 'center' ? 0.3 + depth * 0.34 : 0.4 + depth * 0.42;
      } else {
        radius = zone === 'center' ? 6.8 + depth * 9.5 : 8.2 + depth * 12.2;
        baseAlpha = zone === 'center' ? 0.34 + depth * 0.38 : 0.46 + depth * 0.48;
      }
    }

    return {
      x,
      y: randomY ? Math.random() * state.height : -32 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 0.25,
      vy: 0.32 + depth * 0.88,
      windPushX: 0,
      windPushY: 0,
      zone,
      kind,
      tone,
      radius,
      depth,
      baseAlpha,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 0.18 + Math.random() * 0.42,
      swayFreq: 0.006 + Math.random() * 0.01,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.0025 + Math.random() * 0.0055),
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.026,
    };
  }

  /** @param {boolean} forceRebuild */
  function resize(forceRebuild) {
    const nextW = window.innerWidth || 1280;
    const nextH = window.innerHeight || 800;
    const widthDelta = Math.abs(nextW - state.width);
    const heightDelta = Math.abs(nextH - state.height);
    // Не пересоздаём частицы при мелком мобильном ресайзе (адресная строка)
    if (!forceRebuild && state.particles.length > 0 && widthDelta < 4 && heightDelta < 120) {
      return;
    }
    state.width = nextW;
    state.height = nextH;
    state.mobile = state.width < 768;
    state.dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    snowCanvas.width = Math.floor(state.width * state.dpr);
    snowCanvas.height = Math.floor(state.height * state.dpr);
    snowCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    if (!state.enabled) return;
    const count = targetCount();
    state.particles = [];
    for (let i = 0; i < count; i++) state.particles.push(createParticle(true));
  }

  /** @param {SnowParticle} p */
  function edgeFade(p) {
    if (p.zone === 'center') return state.mobile ? 0.72 : 0.82;
    if (state.mobile) {
      const mHalf = state.width * 0.28;
      const mDist = Math.abs(p.x - state.width * 0.5);
      return mDist < mHalf ? 0.55 : 1;
    }
    const centerHalf = Math.min(420, state.width * 0.33);
    const dist = Math.abs(p.x - state.width * 0.5);
    if (dist < centerHalf * 0.65) return 0.42;
    if (dist < centerHalf) {
      const t = (dist - centerHalf * 0.65) / (centerHalf * 0.35);
      return 0.42 + t * 0.58;
    }
    return 1;
  }

  /** @param {number} ts */
  function tick(ts) {
    if (!shouldRunSnow()) {
      state.rafId = null;
      return;
    }
    if (state.lastTime && ts - state.lastTime < MIN_FRAME_MS) {
      state.rafId = requestAnimationFrame(tick);
      return;
    }
    if (!state.lastTime) state.lastTime = ts;
    const dt = ts - state.lastTime;
    state.lastTime = ts;
    const step = Math.min(dt / 16.67, 2.2);

    snowCtx.clearRect(0, 0, state.width, state.height);
    state.time += 0.006 * step * state.speed;
    const globalWind = Math.sin(state.time * 0.82) * 0.48 + Math.sin(state.time * 1.95) * 0.24;

    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      p.phase += p.swayFreq * step * (0.55 + state.speed * 0.5);
      p.angle += p.spin * step * state.speed;
      p.twinklePhase += p.twinkleSpeed * step;
      p.windPushX *= 0.92 ** step;
      p.windPushY *= 0.92 ** step;

      if (state.mouseX > -1000) {
        const mx = p.x - state.mouseX;
        const my = p.y - state.mouseY;
        const distSq = mx * mx + my * my;
        const rad = state.mobile ? 115 : 165;
        if (distSq < rad * rad && distSq > 4) {
          const dist = Math.sqrt(distSq);
          const factor = (1 - dist / rad) * (0.4 + p.depth * 0.8);
          p.windPushX += ((mx / dist) * 0.42 + state.mouseVX * 0.045) * factor * step;
          p.windPushY += ((my / dist) * 0.24 + state.mouseVY * 0.03) * factor * step;
        }
      }

      const sway = Math.sin(p.phase) * p.swayAmp;
      p.x += (p.vx + sway + globalWind * (0.45 + p.depth * 0.7) + p.windPushX) * state.speed * step;
      p.y += (p.vy + p.windPushY * 0.35) * state.speed * step;

      if (p.y > state.height + 40) {
        state.particles[i] = createParticle(false);
        continue;
      }
      if (p.x < -40) p.x = state.width + 36;
      if (p.x > state.width + 40) p.x = -36;

      const sprite = state.sprites[p.kind] && state.sprites[p.kind][p.tone];
      if (!sprite) continue;
      const shimmer = 0.76 + 0.24 * Math.sin(p.twinklePhase);
      const alpha = Math.max(0.02, Math.min(1, p.baseAlpha * state.opacity * edgeFade(p) * shimmer));
      const drawSize = p.radius * 2.55;

      snowCtx.save();
      snowCtx.globalAlpha = alpha;
      snowCtx.translate(p.x, p.y);
      if (p.kind !== 'pearl') snowCtx.rotate(p.angle);
      snowCtx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      snowCtx.restore();
    }

    state.mouseVX *= 0.85;
    state.mouseVY *= 0.85;
    state.rafId = requestAnimationFrame(tick);
  }

  /** @param {number} x @param {number} y */
  function updatePointer(x, y) {
    if (state.prevMouseX > -1000) {
      state.mouseVX = Math.max(-25, Math.min(25, x - state.prevMouseX));
      state.mouseVY = Math.max(-25, Math.min(25, y - state.prevMouseY));
    }
    state.prevMouseX = x;
    state.prevMouseY = y;
    state.mouseX = x;
    state.mouseY = y;
  }

  function clearPointer() {
    state.mouseX = -9999;
    state.mouseY = -9999;
    state.prevMouseX = -9999;
    state.prevMouseY = -9999;
    state.mouseVX = 0;
    state.mouseVY = 0;
  }

  function ensureListenersBound() {
    if (state.listenersBound) return;
    state.listenersBound = true;
    window.addEventListener(
      'mousemove',
      (e) => {
        if (state.enabled) updatePointer(e.clientX, e.clientY);
      },
      { passive: true }
    );
    window.addEventListener('mouseleave', clearPointer, { passive: true });
    window.addEventListener(
      'touchmove',
      (e) => {
        if (state.enabled && e.touches?.[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    window.addEventListener('touchend', clearPointer, { passive: true });
  }

  function syncSnowRouteState() {
    const active = shouldRunSnow();
    snowCanvas.style.opacity = active ? '1' : '0';
    if (active) startLoop();
    else stopLoop();
  }

  function startLoop() {
    if (!shouldRunSnow() || state.rafId) return;
    if (state.clearTimer) {
      clearTimeout(state.clearTimer);
      state.clearTimer = null;
    }
    ensureListenersBound();
    if (!state.spritesReady) rebuildSprites();
    if (state.particles.length === 0) resize(true);
    state.lastTime = 0;
    state.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (state.rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    clearPointer();
    if (state.clearTimer) clearTimeout(state.clearTimer);
    state.clearTimer = setTimeout(() => {
      state.clearTimer = null;
      if (!shouldRunSnow()) snowCtx.clearRect(0, 0, state.width, state.height);
    }, 360);
  }

  /** @param {boolean} next */
  function setEnabled(next) {
    state.enabled = Boolean(next);
    writeStoredEnabled(state.enabled);
    syncSnowRouteState();
  }

  window.isAcademySnowEnabled = () => state.enabled;
  window.toggleAcademySnow = () => {
    setEnabled(!state.enabled);
    return state.enabled;
  };

  /** @type {ReturnType<typeof setTimeout> | null} */
  let resizeTimer = null;
  window.addEventListener(
    'resize',
    () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => resize(false), 150);
    },
    { passive: true }
  );

  window.addEventListener('hashchange', syncSnowRouteState, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (state.rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    } else if (shouldRunSnow()) {
      startLoop();
    }
  });

  if (typeof MutationObserver === 'function') {
    new MutationObserver(() => {
      const nowLight = isLightTheme();
      if (nowLight !== state.light) {
        state.light = nowLight;
        if (state.spritesReady) rebuildSprites();
      }
      if (!shouldRunSnow() && state.rafId) syncSnowRouteState();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-boot-sprint'],
    });
  }

  canvas.style.opacity = shouldRunSnow() ? '1' : '0';
  if (shouldRunSnow()) {
    resize(true);
    rebuildSprites();
    startLoop();
  }
})();
