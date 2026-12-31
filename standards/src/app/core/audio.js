import { emitAwardXp, requestRender } from './app_bus.js';
import { logRuntimeWarning } from './safe_runtime.js';
import { pomoState, state } from './store.js';

// Web Audio API Synthesizer (SoundFx: zero external audio files)

export const SoundFx = {
  playTimerComplete: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [
        { f: 523.25, t: 0.0, d: 0.35 },
        { f: 659.25, t: 0.12, d: 0.4 },
        { f: 783.99, t: 0.24, d: 0.75 },
      ];
      notes.forEach((n) => {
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
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playFinaleFanfare: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [
        { f: 523.25, t: 0.0, d: 0.12 },
        { f: 659.25, t: 0.11, d: 0.12 },
        { f: 783.99, t: 0.22, d: 0.14 },
        { f: 1046.5, t: 0.36, d: 0.45 },
        { f: 1318.51, t: 0.5, d: 0.65 },
      ];
      notes.forEach((n) => {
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
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playFinalePortal: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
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
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  /** @type {AudioContext | null} */
  _ctx: null,
  /** @returns {AudioContext | null} */
  _getCtx: function () {
    if (!state || !state.soundEnabled) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!this._ctx) this._ctx = new Ctx();
      if (this._ctx.state === 'suspended' && 'resume' in this._ctx) this._ctx.resume();
      return this._ctx;
    } catch (_e) {
      return null;
    }
  },
  playNav: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880.0, now + 0.1); // A5
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playXp: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.exponentialRampToValueAtTime(880.0, now + 0.08); // A5
      osc2.frequency.setValueAtTime(880.0, now + 0.08);
      osc2.frequency.setValueAtTime(1174.66, now + 0.16); // D6
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.28);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.28);
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playTriumph: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc3.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now);
      osc2.frequency.setValueAtTime(659.25, now + 0.08);
      osc3.frequency.setValueAtTime(783.99, now + 0.16);
      osc1.frequency.exponentialRampToValueAtTime(1046.5, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc1.connect(gain);
      osc2.connect(gain);
      osc3.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.55);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.55);
      osc3.start(now + 0.16);
      osc3.stop(now + 0.55);
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playBeacon: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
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
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.75);
      osc2.start(now);
      osc2.stop(now + 0.75);
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playSuccess: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.34);
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playFlip: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  playTick: function () {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
  /** @param {number | string} [grade] */
  playRate: function (grade) {
    try {
      const ctx = this._getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const g = parseInt(String(grade), 10) || 3;
      if (g === 1) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (g === 2) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.06);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      } else if (g === 3) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.05);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (g === 4) {
        const notes = [659.25, 830.61, 987.77];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.connect(gain);
          gain.connect(ctx.destination);
          const t = now + idx * 0.035;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.05, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
          osc.start(t);
          osc.stop(t + 0.12);
        });
      }
    } catch (e) {
      logRuntimeWarning('core/audio', e);
    }
  },
};

/**
 * @param {string} kind
 * @param {number | string} [opt]
 */
export function playSound(kind, opt) {
  if (!state || !state.soundEnabled) return;
  if (kind === 'timerComplete' || kind === 'timer') SoundFx.playTimerComplete();
  else if (kind === 'xp') SoundFx.playXp();
  else if (kind === 'mastery' || kind === 'success' || kind === 'complete') SoundFx.playSuccess();
  else if (kind === 'fanfare') SoundFx.playTriumph();
  else if (kind === 'flip') SoundFx.playFlip();
  else if (kind === 'tick' || kind === 'click') SoundFx.playTick();
  else if (kind === 'error') SoundFx.playRate(1);
  else if (kind === 'rate') SoundFx.playRate(opt);
}

function syncPomoDisplays() {
  const formatted = formatPomo(pomoState.secondsLeft);
  ['pomo-time-display', 'topbar-pomo-time', 'sidebar-pomo-time'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = formatted;
  });
  ['topbar-pomo-btn', 'sidebar-pomo-btn', 'topbar-pomo-pill-el'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.classList.toggle('is-running', !!pomoState.running);
  });
}

/** @param {number} [mins] */
export function togglePomodoro(mins) {
  playSound('tick');
  if (mins && mins !== pomoState.modeMin) {
    pomoState.modeMin = mins;
    pomoState.secondsLeft = mins * 60;
    pomoState.endAt = null;
    pomoState.running = false;
    if (pomoState.intervalId) {
      clearInterval(pomoState.intervalId);
      pomoState.intervalId = null;
    }
  }
  if (pomoState.running) {
    if (pomoState.endAt) {
      pomoState.secondsLeft = Math.max(0, Math.round((pomoState.endAt - Date.now()) / 1000));
    }
    pomoState.endAt = null;
    pomoState.running = false;
    if (pomoState.intervalId) {
      clearInterval(pomoState.intervalId);
      pomoState.intervalId = null;
    }
  } else {
    if (pomoState.secondsLeft <= 0) {
      pomoState.secondsLeft = Math.max(1, Number(pomoState.modeMin) || 25) * 60;
    }
    pomoState.endAt = Date.now() + pomoState.secondsLeft * 1000;
    pomoState.running = true;
    pomoState.intervalId = setInterval(() => {
      const remaining = pomoState.endAt ? Math.max(0, Math.round((pomoState.endAt - Date.now()) / 1000)) : 0;
      pomoState.secondsLeft = remaining;
      if (remaining > 0) {
        syncPomoDisplays();
      } else {
        if (pomoState.intervalId !== null) clearInterval(pomoState.intervalId);
        pomoState.intervalId = null;
        pomoState.endAt = null;
        pomoState.running = false;
        pomoState.secondsLeft = Math.max(1, Number(pomoState.modeMin) || 25) * 60;
        playSound('timerComplete');
        emitAwardXp(25);
        requestRender();
      }
    }, 1000);
  }
  syncPomoDisplays();
  requestRender();
}

/** @param {number} sec */
export function formatPomo(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

const THEORY_AUDIO_TERMS = [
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
  [/\b__next__\b/g, 'дандер некст'],
];

export const theoryAudioPlayer = {
  isPlaying: false,
  isPaused: false,
  rate: 1.0,
  currentText: '',
  /** @type {SpeechSynthesisUtterance | null} */
  utterance: null,
  /** @param {string} text */
  normalizePythonTerms(text) {
    if (!text) return '';
    let t = String(text)
      .replace(/<[^>]*>/g, ' ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1');
    for (const [pat, repl] of THEORY_AUDIO_TERMS) t = t.replace(pat, String(repl));
    return t.replace(/\s+/g, ' ').trim();
  },
  /** @param {string} [text] */
  play(text) {
    if (!globalThis.speechSynthesis) return;
    try {
      globalThis.speechSynthesis.cancel();
    } catch (err) {
      logRuntimeWarning('audio:cancel', err);
    }
    const cleanText = this.normalizePythonTerms(text || this.currentText);
    if (!cleanText) return;
    this.currentText = cleanText;
    try {
      if (!globalThis.SpeechSynthesisUtterance) return;
      const utt = new SpeechSynthesisUtterance(cleanText);
      utt.lang = 'ru-RU';
      utt.rate = this.rate;
      utt.onend = () => {
        this.isPlaying = false;
        this.isPaused = false;
        this.updateUI();
      };
      utt.onerror = () => {
        this.isPlaying = false;
        this.isPaused = false;
        this.updateUI();
      };
      this.utterance = utt;
      globalThis.speechSynthesis.speak(utt);
    } catch (err) {
      logRuntimeWarning('audio:play', err);
    }
    this.isPlaying = true;
    this.isPaused = false;
    this.updateUI();
  },
  pause() {
    if (!globalThis.speechSynthesis || !this.isPlaying || this.isPaused) return;
    try {
      globalThis.speechSynthesis.pause();
    } catch (err) {
      logRuntimeWarning('audio:pause', err);
    }
    this.isPaused = true;
    this.updateUI();
  },
  resume() {
    if (!globalThis.speechSynthesis || !this.isPlaying || !this.isPaused) return;
    try {
      globalThis.speechSynthesis.resume();
    } catch (err) {
      logRuntimeWarning('audio:resume', err);
    }
    this.isPaused = false;
    this.updateUI();
  },
  /** @param {string} [text] */
  togglePlay(text) {
    if (this.isPlaying) {
      if (this.isPaused) this.resume();
      else this.pause();
    } else {
      this.play(text);
    }
  },
  stop() {
    if (!globalThis.speechSynthesis) return;
    try {
      globalThis.speechSynthesis.cancel();
    } catch (err) {
      logRuntimeWarning('audio:stop', err);
    }
    this.isPlaying = false;
    this.isPaused = false;
    this.updateUI();
  },
  rewind10() {
    if (this.currentText) {
      this.stop();
      this.play(this.currentText);
    }
  },
  forward10() {
    if (this.currentText) {
      this.stop();
    }
  },
  toggleRate() {
    const rates = [1.0, 1.25, 1.5];
    this.rate = rates[(rates.indexOf(this.rate) + 1) % rates.length];
    if (this.isPlaying && !this.isPaused) this.play(this.currentText);
    else this.updateUI();
  },
  updateUI() {
    const bar = document.getElementById('theory-audio-bar');
    if (!bar) return;
    const playBtn = bar.querySelector('[data-audio-play]');
    const rateBtn = bar.querySelector('[data-audio-rate]');
    const statusText = bar.querySelector('.audio-status-text');
    if (playBtn) playBtn.textContent = this.isPlaying && !this.isPaused ? '⏸' : '▶';
    if (rateBtn) rateBtn.textContent = `${this.rate}x`;
    if (statusText)
      statusText.textContent =
        this.isPlaying && !this.isPaused ? 'Озвучивание…' : this.isPaused ? 'Пауза' : 'Аудио-компаньон';
  },
};
