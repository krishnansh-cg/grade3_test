/**
 * audioEngine.js — Fully synthetic audio using the Web Audio API.
 *
 * Why synthetic? No audio files exist in the project. The Web Audio API lets us
 * generate every sound — ambient drone, music, SFX — in real-time using
 * oscillators, noise, envelopes, and filters. This works in every browser with
 * zero network requests.
 *
 * Architecture:
 *  - One shared AudioContext (created on first user interaction per browser policy)
 *  - Ambient drone: layered oscillators → lowpass → master gain
 *  - Module music: chord arpeggiator + melody line driven by a per-module scale
 *  - SFX: short procedural envelopes (attack/decay/sustain/release)
 *  - Master mute: set masterGain.gain to 0 / restore instantly
 */

// ─── Shared state ─────────────────────────────────────────────────────────────
let _ctx = null;        // AudioContext singleton
let _master = null;     // GainNode — global volume
let _ambientNodes = []; // currently playing ambient oscillators
let _musicNodes = [];   // currently playing music nodes
let _musicTimeout = []; // setTimeout IDs for music arpeggiator
let _muted = false;

// ─── Bootstrap ────────────────────────────────────────────────────────────────

export function getContext() {
  if (!_ctx) {
    _ctx = new (window.AudioContext || window.webkitAudioContext)();
    _master = _ctx.createGain();
    _master.gain.setValueAtTime(_muted ? 0 : 1, _ctx.currentTime);
    _master.connect(_ctx.destination);
  }
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

export function setMuted(muted) {
  _muted = muted;
  if (_master) {
    _master.gain.cancelScheduledValues(_ctx.currentTime);
    _master.gain.setTargetAtTime(muted ? 0 : 1, _ctx.currentTime, 0.05);
  }
}

export function isMuted() { return _muted; }

// ─── Low-level helpers ────────────────────────────────────────────────────────

/** Create a gain node connected to master */
function gain(value = 1) {
  const ctx = getContext();
  const g = ctx.createGain();
  g.gain.setValueAtTime(value, ctx.currentTime);
  g.connect(_master);
  return g;
}

/** Create an oscillator wired to a destination gain node */
function osc(type, freq, dest) {
  const ctx = getContext();
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime);
  o.connect(dest);
  return o;
}

/** Quick Attack-Decay-Sustain-Release envelope on a gain node */
function adsr(gainNode, { a = 0.01, d = 0.1, s = 0.6, r = 0.3, peak = 1 } = {}) {
  const ctx = getContext();
  const t = ctx.currentTime;
  gainNode.gain.cancelScheduledValues(t);
  gainNode.gain.setValueAtTime(0, t);
  gainNode.gain.linearRampToValueAtTime(peak, t + a);
  gainNode.gain.linearRampToValueAtTime(peak * s, t + a + d);
  return (holdSecs) => {
    // Call this returned function to begin release
    const rel = ctx.currentTime;
    gainNode.gain.cancelScheduledValues(rel);
    gainNode.gain.setValueAtTime(gainNode.gain.value, rel);
    gainNode.gain.linearRampToValueAtTime(0, rel + r);
  };
}

/** White-noise buffer (1 second, mono, reused) */
let _noiseBuffer = null;
function getNoiseBuffer() {
  const ctx = getContext();
  if (_noiseBuffer) return _noiseBuffer;
  const frames = ctx.sampleRate;
  _noiseBuffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = _noiseBuffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  return _noiseBuffer;
}

function noiseSource() {
  const ctx = getContext();
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer();
  src.loop = true;
  return src;
}

/** Stop and disconnect all nodes in an array */
function stopAll(nodes) {
  nodes.forEach(n => {
    try { n.stop?.(); } catch (_) {}
    try { n.disconnect(); } catch (_) {}
  });
}

// ─── AMBIENT DRONE ────────────────────────────────────────────────────────────
/**
 * Deep space ambient: three detuned sine oscillators (very low frequency)
 * + filtered noise for "cosmic breath".
 * Volume is kept very low so music/SFX sit on top naturally.
 */
export function startAmbient() {
  if (_ambientNodes.length) return; // already running
  const ctx = getContext();

  // Ambient gain — very quiet
  const ambGain = ctx.createGain();
  ambGain.gain.setValueAtTime(0, ctx.currentTime);
  ambGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 3); // slow fade-in
  ambGain.connect(_master);

  // Three slightly detuned drone tones (low C, G, E — open fifth + third)
  const freqs = [55.0, 82.4, 110.0]; // A1, E2, A2
  const drones = freqs.map(f => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(f + (Math.random() - 0.5) * 0.4, ctx.currentTime);
    o.connect(ambGain);
    o.start();
    return o;
  });

  // Slow LFO on the ambient gain for breathing effect
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.07, ctx.currentTime); // ~every 14 seconds
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(0.015, ctx.currentTime);
  lfo.connect(lfoGain);
  lfoGain.connect(ambGain.gain);
  lfo.start();

  // Filtered noise — "cosmic wind"
  const noise = noiseSource();
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(200, ctx.currentTime);
  filter.Q.setValueAtTime(0.5, ctx.currentTime);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.018, ctx.currentTime);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(_master);
  noise.start();

  _ambientNodes = [...drones, lfo, lfoGain, ambGain, noise, filter, noiseGain];
}

export function stopAmbient() {
  stopAll(_ambientNodes);
  _ambientNodes = [];
}

// ─── MODULE MUSIC ─────────────────────────────────────────────────────────────
/**
 * Each module has a musical character:
 *   m1 (Sequences)   — C major, upbeat
 *   m2 (Loops)       — G major, marching
 *   m3 (Conditionals)— D minor, mysterious
 *   m4 (Integration) — A major, heroic
 *   final            — E major, triumphant
 *   menu             — C major, calm
 */
const MODULE_SCALES = {
  menu:  { root: 261.63, scale: [0,4,7,12],       tempo: 1.2, vol: 0.07 },
  m1:    { root: 261.63, scale: [0,4,7,12,16],     tempo: 1.0, vol: 0.08 },
  m2:    { root: 196.00, scale: [0,4,7,9,12],      tempo: 0.8, vol: 0.08 },
  m3:    { root: 293.66, scale: [0,3,7,10,12],     tempo: 1.1, vol: 0.07 },
  m4:    { root: 220.00, scale: [0,4,7,11,12],     tempo: 0.9, vol: 0.09 },
  final: { root: 329.63, scale: [0,4,7,9,12,16],  tempo: 0.7, vol: 0.10 },
};

function semisToFreq(rootHz, semitones) {
  return rootHz * Math.pow(2, semitones / 12);
}

let _currentMusicKey = null;

export function playMusic(trackKey) {
  if (trackKey === _currentMusicKey) return;
  stopMusic();

  const ctx = getContext();
  const def = MODULE_SCALES[trackKey] || MODULE_SCALES.menu;
  _currentMusicKey = trackKey;

  const musicGain = ctx.createGain();
  musicGain.gain.setValueAtTime(0, ctx.currentTime);
  musicGain.gain.linearRampToValueAtTime(def.vol, ctx.currentTime + 1.5);

  // Warm lowpass filter to round off the melody
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, ctx.currentTime);
  filter.Q.setValueAtTime(1, ctx.currentTime);
  musicGain.connect(filter);
  filter.connect(_master);

  // Slight reverb via delay
  const delay = ctx.createDelay(0.5);
  delay.delayTime.setValueAtTime(0.35, ctx.currentTime);
  const delayGain = ctx.createGain();
  delayGain.gain.setValueAtTime(0.18, ctx.currentTime);
  musicGain.connect(delay);
  delay.connect(delayGain);
  delayGain.connect(filter);

  _musicNodes = [musicGain, filter, delay, delayGain];

  // Arpeggiator — plays scale notes in sequence
  let step = 0;
  const notes = def.scale;
  const interval = def.tempo; // seconds per note

  function tick() {
    if (_currentMusicKey !== trackKey) return; // cancelled

    const ctx2 = getContext();
    const freq = semisToFreq(def.root, notes[step % notes.length]);
    step++;

    // Short plucked triangle tone
    const o = ctx2.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, ctx2.currentTime);
    const env = ctx2.createGain();
    env.gain.setValueAtTime(0, ctx2.currentTime);
    env.gain.linearRampToValueAtTime(0.6, ctx2.currentTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.001, ctx2.currentTime + interval * 0.85);
    o.connect(env);
    env.connect(musicGain);
    o.start(ctx2.currentTime);
    o.stop(ctx2.currentTime + interval);

    const id = setTimeout(tick, interval * 1000);
    _musicTimeout.push(id);
  }

  tick();
}

export function stopMusic() {
  _musicTimeout.forEach(clearTimeout);
  _musicTimeout = [];

  if (_musicNodes.length) {
    const g = _musicNodes[0]; // musicGain
    try {
      g.gain.cancelScheduledValues(getContext().currentTime);
      g.gain.setTargetAtTime(0, getContext().currentTime, 0.3);
    } catch (_) {}
    setTimeout(() => stopAll(_musicNodes), 600);
    _musicNodes = [];
  }
  _currentMusicKey = null;
}

// ─── SOUND EFFECTS ────────────────────────────────────────────────────────────

const SFX = {

  /** Soft ascending chime — correct answer / item collected */
  correct() {
    const ctx = getContext();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime + i * 0.08);
      g.gain.linearRampToValueAtTime(0.22, ctx.currentTime + i * 0.08 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.35);
      g.connect(_master);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, ctx.currentTime + i * 0.08);
      o.connect(g);
      o.start(ctx.currentTime + i * 0.08);
      o.stop(ctx.currentTime + i * 0.08 + 0.4);
    });
  },

  /** Low descending buzz — wrong answer */
  wrong() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(180, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.45);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.5);
    // Add noise burst
    const ns = noiseSource();
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.setValueAtTime(300, ctx.currentTime);
    nf.Q.setValueAtTime(1.5, ctx.currentTime);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.1, ctx.currentTime);
    ng.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    ng.connect(_master);
    ns.connect(nf);
    nf.connect(ng);
    ns.start(ctx.currentTime);
    ns.stop(ctx.currentTime + 0.32);
  },

  /** Light click + high tick — block drag pickup */
  drag_pickup() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(1200, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.12);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.14);
  },

  /** Satisfying soft thud + click — block snap drop */
  drag_drop() {
    const ctx = getContext();
    // Body thud
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(340, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.18);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.2);
    // High click
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.12, ctx.currentTime + 0.02);
    g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    g2.connect(_master);
    const o2 = ctx.createOscillator();
    o2.type = 'square';
    o2.frequency.setValueAtTime(2200, ctx.currentTime + 0.02);
    o2.connect(g2);
    o2.start(ctx.currentTime + 0.02);
    o2.stop(ctx.currentTime + 0.11);
  },

  /** Soft click — generic button press */
  button() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.1);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.12);
  },

  /** 1-star reward — single warm ding */
  star_1() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.65);
  },

  /** 2-star reward — two dings */
  star_2() {
    SFX.star_1();
    const ctx = getContext();
    setTimeout(() => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      g.connect(_master);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(783.99, ctx.currentTime); // G5
      o.connect(g);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 0.65);
    }, 250);
  },

  /** 3-star reward — ascending chord fanfare */
  star_3() {
    const ctx = getContext();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        g.connect(_master);
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, ctx.currentTime);
        o.connect(g);
        o.start(ctx.currentTime);
        o.stop(ctx.currentTime + 0.85);
      }, i * 160);
    });
  },

  /** Bright sparkle — hint popup */
  hint() {
    const ctx = getContext();
    [1046.5, 1318.5].forEach((f, i) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime + i * 0.06);
      g.gain.linearRampToValueAtTime(0.16, ctx.currentTime + i * 0.06 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.06 + 0.3);
      g.connect(_master);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, ctx.currentTime + i * 0.06);
      o.connect(g);
      o.start(ctx.currentTime + i * 0.06);
      o.stop(ctx.currentTime + i * 0.06 + 0.35);
    });
  },

  /** Rising sweep — activity starts / RUN PROGRAM pressed */
  activity_start() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(220, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.4);
    o.connect(g);
    // Lowpass to soften sawtooth
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1200, ctx.currentTime);
    o.disconnect(g);
    o.connect(f);
    f.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.6);
  },

  /** Triumphant fanfare — module unlocked */
  module_unlock() {
    const ctx = getContext();
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    melody.forEach((f, i) => {
      setTimeout(() => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        g.connect(_master);
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, ctx.currentTime);
        o.connect(g);
        o.start(ctx.currentTime);
        o.stop(ctx.currentTime + 0.38);
      }, i * 120);
    });
  },

  /** Joyful glissando + shimmer — hero celebrates / activity won */
  hero_celebrate() {
    const ctx = getContext();
    // Upward glissando
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(330, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.5);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.95);
    // Shimmer — high pitched noise burst
    setTimeout(() => {
      const ns = noiseSource();
      const nf = ctx.createBiquadFilter();
      nf.type = 'highpass';
      nf.frequency.setValueAtTime(4000, ctx.currentTime);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.08, ctx.currentTime);
      ng.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      ng.connect(_master);
      ns.connect(nf);
      nf.connect(ng);
      ns.start(ctx.currentTime);
      ns.stop(ctx.currentTime + 0.38);
    }, 300);
  },

  /** Low thud + descending tone — hero fails */
  hero_fail() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.3, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(220, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.7);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.75);
    // Short noise thud
    const ns = noiseSource();
    const nf = ctx.createBiquadFilter();
    nf.type = 'lowpass';
    nf.frequency.setValueAtTime(400, ctx.currentTime);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.25, ctx.currentTime);
    ng.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    ng.connect(_master);
    ns.connect(nf);
    nf.connect(ng);
    ns.start(ctx.currentTime);
    ns.stop(ctx.currentTime + 0.22);
  },

  /** Light pop — concept popup appears */
  concept_pop() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(440, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.28);
  },

  /** Hero takes a step — movement tick */
  hero_step() {
    const ctx = getContext();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.1, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    g.connect(_master);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(380, ctx.currentTime + 0.09);
    o.connect(g);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 0.1);
  },
};

/**
 * Play a sound effect by key. Safe to call even before audio is initialized —
 * getContext() will resume the context as needed.
 */
export function playSfx(key) {
  if (_muted) return;
  const fn = SFX[key];
  if (!fn) { console.warn(`[audioEngine] Unknown SFX: ${key}`); return; }
  try {
    getContext(); // ensure context alive
    fn();
  } catch (err) {
    console.warn(`[audioEngine] SFX error (${key}):`, err);
  }
}

/** Duck music volume (e.g. during concept popup) */
export function duckMusic(duck) {
  if (!_musicNodes.length) return;
  const musicGain = _musicNodes[0];
  const ctx = getContext();
  const target = duck ? 0.01 : (MODULE_SCALES[_currentMusicKey]?.vol ?? 0.08);
  musicGain.gain.cancelScheduledValues(ctx.currentTime);
  musicGain.gain.setTargetAtTime(_muted ? 0 : target, ctx.currentTime, 0.3);
}
