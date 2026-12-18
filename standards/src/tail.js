
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  var STORAGE_KEY = 'academy_snow_enabled';
  var canvas = document.getElementById('academy-snow-canvas');
  if (!canvas || typeof canvas.getContext !== 'function') return;
  var ctx = canvas.getContext('2d');
  if (!ctx || typeof requestAnimationFrame !== 'function') return;

  function readStoredEnabled() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      if (v === '0') return false;
      if (v === '1') return true;
    } catch (e) {}
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
    } catch (e) {}
    return true;
  }

  function writeStoredEnabled(val) {
    try { localStorage.setItem(STORAGE_KEY, val ? '1' : '0'); } catch (e) {}
  }

  function isLightTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  var state = {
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
    particles: [],
    sprites: {}
  };

  function getPalette(light, tone) {
    if (!light) {
      if (tone === 'amethyst') {
        return { stroke: 'rgba(208,198,255,0.94)', core: 'rgba(244,240,255,0.98)', glow: 'rgba(164,148,255,0.32)', mid: 'rgba(166,150,255,0.18)' };
      }
      if (tone === 'ice') {
        return { stroke: 'rgba(210,234,255,0.94)', core: 'rgba(244,250,255,0.98)', glow: 'rgba(148,206,255,0.30)', mid: 'rgba(148,202,255,0.16)' };
      }
      return { stroke: 'rgba(238,243,255,0.95)', core: 'rgba(255,255,255,1)', glow: 'rgba(220,232,255,0.28)', mid: 'rgba(210,224,250,0.15)' };
    }
    if (tone === 'amethyst') {
      return { stroke: 'rgba(116,102,218,0.84)', core: 'rgba(255,255,255,0.95)', glow: 'rgba(136,122,236,0.22)', mid: 'rgba(166,156,244,0.11)' };
    }
    if (tone === 'ice') {
      return { stroke: 'rgba(98,134,198,0.82)', core: 'rgba(255,255,255,0.95)', glow: 'rgba(122,166,232,0.20)', mid: 'rgba(150,184,238,0.10)' };
    }
    return { stroke: 'rgba(118,130,174,0.80)', core: 'rgba(255,255,255,0.95)', glow: 'rgba(148,160,208,0.20)', mid: 'rgba(166,178,222,0.09)' };
  }

  function createSprite(kind, tone) {
    var size = 96;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var c = off.getContext && off.getContext('2d');
    if (!c) return null;
    var R = 34;
    var pal = getPalette(state.light, tone);
    c.translate(size / 2, size / 2);

    var aura = c.createRadialGradient(0, 0, 1, 0, 0, R * 1.15);
    aura.addColorStop(0, pal.glow);
    aura.addColorStop(0.55, pal.mid);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, R * 1.15, 0, Math.PI * 2);
    c.fill();

    if (kind === 'pearl') {
      var g = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.72);
      g.addColorStop(0, pal.core);
      g.addColorStop(0.32, pal.stroke);
      g.addColorStop(0.7, pal.mid);
      g.addColorStop(1, 'rgba(0,0,0,0)');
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

    for (var i = 0; i < 6; i++) {
      c.save();
      c.rotate((i * Math.PI) / 3);
      if (kind === 'dendrite') {
        c.lineWidth = 2.1;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R); c.stroke();
        var br = [{ y: -R * 0.34, l: R * 0.34, w: 1.5 }, { y: -R * 0.58, l: R * 0.28, w: 1.35 }, { y: -R * 0.78, l: R * 0.17, w: 1.15 }];
        for (var j = 0; j < br.length; j++) {
          c.lineWidth = br[j].w;
          c.beginPath();
          c.moveTo(0, br[j].y); c.lineTo(-br[j].l * 0.82, br[j].y - br[j].l * 0.58);
          c.moveTo(0, br[j].y); c.lineTo(br[j].l * 0.82, br[j].y - br[j].l * 0.58);
          c.stroke();
        }
      } else if (kind === 'plate') {
        c.lineWidth = 1.9;
        c.beginPath(); c.moveTo(0, -R * 0.26); c.lineTo(0, -R * 0.96); c.stroke();
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(0, -R * 0.30); c.lineTo(R * 0.26, -R * 0.15); c.stroke();
        c.lineWidth = 1.45;
        c.beginPath(); c.moveTo(-R * 0.22, -R * 0.54); c.lineTo(0, -R * 0.72); c.lineTo(R * 0.22, -R * 0.54); c.stroke();
        c.beginPath(); c.arc(0, -R * 0.96, 2.0, 0, Math.PI * 2); c.fill();
      } else if (kind === 'lace') {
        c.lineWidth = 1.75;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.94); c.stroke();
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(0, -R * 0.24); c.lineTo(R * 0.21, -R * 0.12);
        c.moveTo(0, -R * 0.52); c.lineTo(R * 0.24, -R * 0.42); c.lineTo(0, -R * 0.66);
        c.moveTo(0, -R * 0.52); c.lineTo(-R * 0.24, -R * 0.42); c.lineTo(0, -R * 0.66);
        c.stroke();
        c.lineWidth = 1.25;
        c.beginPath(); c.moveTo(-R * 0.14, -R * 0.80); c.lineTo(0, -R * 0.94); c.lineTo(R * 0.14, -R * 0.80); c.stroke();
      } else {
        c.lineWidth = 2.0;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.88); c.stroke();
        c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(-R * 0.18, -R * 0.48); c.lineTo(0, -R * 0.64); c.lineTo(R * 0.18, -R * 0.48); c.stroke();
      }
      c.restore();
    }
    c.fillStyle = pal.core;
    c.beginPath(); c.arc(0, 0, 2.8, 0, Math.PI * 2); c.fill();
    return off;
  }

  function rebuildSprites() {
    var kinds = ['dendrite', 'plate', 'lace', 'star', 'pearl'];
    var tones = ['white', 'amethyst', 'ice'];
    state.sprites = {};
    for (var i = 0; i < kinds.length; i++) {
      state.sprites[kinds[i]] = {};
      for (var j = 0; j < tones.length; j++) {
        state.sprites[kinds[i]][tones[j]] = createSprite(kinds[i], tones[j]);
      }
    }
  }

  function targetCount() {
    return state.mobile ? 30 : 70;
  }

  function createParticle(randomY) {
    var depth = Math.random();
    var x = Math.random() * state.width;
    var zone = 'center';

    if (!state.mobile && state.width > 760) {
      if (Math.random() < 0.70) {
        var band = Math.max(150, (state.width - 860) * 0.5 + 115);
        x = Math.random() < 0.5 ? Math.random() * band : state.width - Math.random() * band;
        zone = 'edge';
      }
    } else if (Math.random() < 0.55) {
      var mBand = state.width * 0.24;
      x = Math.random() < 0.5 ? Math.random() * mBand : state.width - Math.random() * mBand;
      zone = 'edge';
    }

    var rTone = Math.random();
    var tone = rTone < 0.58 ? 'white' : (rTone < 0.82 ? 'ice' : 'amethyst');
    var kind = 'pearl';
    var radius = 2.0 + depth * 3.4;
    var baseAlpha = 0.24 + depth * 0.42;

    if (depth >= 0.28) {
      var kList = ['dendrite', 'plate', 'lace', 'star'];
      kind = kList[Math.floor(Math.random() * kList.length)];
      if (state.mobile) {
        radius = zone === 'center' ? (5.0 + depth * 6.0) : (6.0 + depth * 7.2);
        baseAlpha = zone === 'center' ? (0.30 + depth * 0.34) : (0.40 + depth * 0.42);
      } else {
        radius = zone === 'center' ? (6.8 + depth * 9.5) : (8.2 + depth * 12.2);
        baseAlpha = zone === 'center' ? (0.34 + depth * 0.38) : (0.46 + depth * 0.48);
      }
    }

    return {
      x: x,
      y: randomY ? Math.random() * state.height : -32 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 0.25,
      vy: 0.32 + depth * 0.88,
      windPushX: 0,
      windPushY: 0,
      zone: zone,
      kind: kind,
      tone: tone,
      radius: radius,
      depth: depth,
      baseAlpha: baseAlpha,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 0.18 + Math.random() * 0.42,
      swayFreq: 0.006 + Math.random() * 0.01,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.0025 + Math.random() * 0.0055),
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.026
    };
  }

  function resize() {
    state.width = window.innerWidth || 1280;
    state.height = window.innerHeight || 800;
    state.mobile = state.width < 768;
    state.dpr = Math.min(window.devicePixelRatio || 1, state.mobile ? 1.5 : 2);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    var count = targetCount();
    state.particles = [];
    for (var i = 0; i < count; i++) state.particles.push(createParticle(true));
  }

  function edgeFade(p) {
    if (p.zone === 'center') return state.mobile ? 0.72 : 0.82;
    if (state.mobile) {
      var mHalf = state.width * 0.28;
      var mDist = Math.abs(p.x - state.width * 0.5);
      return mDist < mHalf ? 0.55 : 1;
    }
    var centerHalf = Math.min(420, state.width * 0.33);
    var dist = Math.abs(p.x - state.width * 0.5);
    if (dist < centerHalf * 0.65) return 0.42;
    if (dist < centerHalf) {
      var t = (dist - centerHalf * 0.65) / (centerHalf * 0.35);
      return 0.42 + t * 0.58;
    }
    return 1;
  }

  function tick(ts) {
    if (!state.enabled || document.hidden) {
      state.rafId = null;
      return;
    }
    if (!state.lastTime) state.lastTime = ts;
    var dt = ts - state.lastTime;
    state.lastTime = ts;
    var step = Math.min(dt / 16.67, 2.2);

    ctx.clearRect(0, 0, state.width, state.height);
    state.time += 0.006 * step * state.speed;
    var globalWind = Math.sin(state.time * 0.82) * 0.48 + Math.sin(state.time * 1.95) * 0.24;

    for (var i = 0; i < state.particles.length; i++) {
      var p = state.particles[i];
      p.phase += p.swayFreq * step * (0.55 + state.speed * 0.5);
      p.angle += p.spin * step * state.speed;
      p.twinklePhase += p.twinkleSpeed * step;
      p.windPushX *= Math.pow(0.92, step);
      p.windPushY *= Math.pow(0.92, step);

      if (state.mouseX > -1000) {
        var mx = p.x - state.mouseX;
        var my = p.y - state.mouseY;
        var distSq = mx * mx + my * my;
        var rad = state.mobile ? 115 : 165;
        if (distSq < rad * rad && distSq > 4) {
          var dist = Math.sqrt(distSq);
          var factor = (1 - dist / rad) * (0.4 + p.depth * 0.8);
          p.windPushX += ((mx / dist) * 0.42 + state.mouseVX * 0.045) * factor * step;
          p.windPushY += ((my / dist) * 0.24 + state.mouseVY * 0.03) * factor * step;
        }
      }

      var sway = Math.sin(p.phase) * p.swayAmp;
      p.x += (p.vx + sway + globalWind * (0.45 + p.depth * 0.7) + p.windPushX) * state.speed * step;
      p.y += (p.vy + p.windPushY * 0.35) * state.speed * step;

      if (p.y > state.height + 40) { state.particles[i] = createParticle(false); continue; }
      if (p.x < -40) p.x = state.width + 36;
      if (p.x > state.width + 40) p.x = -36;

      var sprite = state.sprites[p.kind] && state.sprites[p.kind][p.tone];
      if (!sprite) continue;
      var shimmer = 0.76 + 0.24 * Math.sin(p.twinklePhase);
      var alpha = Math.max(0.02, Math.min(1, p.baseAlpha * state.opacity * edgeFade(p) * shimmer));
      var drawSize = p.radius * 2.55;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      if (p.kind !== 'pearl') ctx.rotate(p.angle);
      ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    state.mouseVX *= 0.85;
    state.mouseVY *= 0.85;
    state.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!state.enabled || document.hidden || state.rafId) return;
    state.lastTime = 0;
    state.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (state.rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    ctx.clearRect(0, 0, state.width, state.height);
  }

  function setEnabled(next) {
    state.enabled = !!next;
    writeStoredEnabled(state.enabled);
    canvas.style.opacity = state.enabled ? '1' : '0';
    if (state.enabled) startLoop(); else stopLoop();
  }

  window.isAcademySnowEnabled = function () { return state.enabled; };
  window.toggleAcademySnow = function () { setEnabled(!state.enabled); return state.enabled; };

  function updatePointer(x, y) {
    if (state.prevMouseX > -1000) {
      state.mouseVX = Math.max(-25, Math.min(25, x - state.prevMouseX));
      state.mouseVY = Math.max(-25, Math.min(25, y - state.prevMouseY));
    }
    state.prevMouseX = x; state.prevMouseY = y;
    state.mouseX = x; state.mouseY = y;
  }

  function clearPointer() {
    state.mouseX = -9999; state.mouseY = -9999;
    state.prevMouseX = -9999; state.prevMouseY = -9999;
  }

  window.addEventListener('mousemove', function (e) { updatePointer(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('mouseleave', clearPointer, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchend', clearPointer, { passive: true });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (state.rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    } else if (state.enabled) {
      startLoop();
    }
  });

  if (typeof MutationObserver === 'function') {
    new MutationObserver(function () {
      var nowLight = isLightTheme();
      if (nowLight !== state.light) {
        state.light = nowLight;
        rebuildSprites();
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  resize();
  rebuildSprites();
  canvas.style.opacity = state.enabled ? '1' : '0';
  if (state.enabled) startLoop();
})();
