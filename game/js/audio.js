// audio.js — fully synthesised sound for MIRRORFALL (WebAudio, no files).
// Found-cracks chime up a pentatonic ladder as the streak grows, wrong
// taps thud softly, hints shimmer, chapters end in a small fanfare, and
// each chapter hums its own quiet ambient pad chord underneath.

let ctx = null;
let master = null;
let padNodes = [];
let enabled = true;

export function setSoundEnabled(on) {
  enabled = on;
  if (master) master.gain.value = on ? 0.9 : 0;
  if (!on) stopAmbientPad();
}

export function isSoundEnabled() { return enabled; }

/** Create/resume the context; must be called from a user gesture. */
export function unlockAudio() {
  if (!enabled) return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
}

function tone(freq, { type = "sine", dur = 0.35, gain = 0.16, delay = 0, slideTo = null } = {}) {
  if (!ctx || !enabled) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env); env.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

/** Pentatonic ladder: each streak step rings one note higher. */
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function playFoundChime(streak) {
  const note = LADDER[Math.min(streak, LADDER.length - 1)];
  tone(note, { type: "sine", dur: 0.5, gain: 0.18 });
  tone(note * 2, { type: "sine", dur: 0.32, gain: 0.06, delay: 0.03 });
  tone(note * 1.5, { type: "triangle", dur: 0.4, gain: 0.08, delay: 0.07 });
}

export function playWrongThud() {
  tone(146.83, { type: "triangle", dur: 0.28, gain: 0.14, slideTo: 98 });
}

export function playHintShimmer() {
  tone(1567.98, { type: "sine", dur: 0.6, gain: 0.07 });
  tone(2093, { type: "sine", dur: 0.7, gain: 0.05, delay: 0.12 });
  tone(2637, { type: "sine", dur: 0.8, gain: 0.035, delay: 0.24 });
}

export function playLensToggle(on) {
  tone(on ? 880 : 659.25, { type: "sine", dur: 0.18, gain: 0.07, slideTo: on ? 1318.5 : 523.25 });
}

export function playChapterFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((n, i) => {
    tone(n, { type: "triangle", dur: 0.55, gain: 0.15, delay: i * 0.13 });
    tone(n * 2, { type: "sine", dur: 0.4, gain: 0.045, delay: i * 0.13 });
  });
}

export function playTimeWarning() {
  tone(1046.5, { type: "square", dur: 0.09, gain: 0.035 });
  tone(1046.5, { type: "square", dur: 0.09, gain: 0.035, delay: 0.16 });
}

export function playUiClick() {
  tone(740, { type: "sine", dur: 0.08, gain: 0.05 });
}

/** Quiet detuned pad chord per chapter; crossfades on chapter change. */
export function startAmbientPad(chordFreqs) {
  if (!ctx || !enabled) return;
  stopAmbientPad();
  const padGain = ctx.createGain();
  padGain.gain.value = 0;
  padGain.gain.linearRampToValueAtTime(0.028, ctx.currentTime + 2.2);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  padGain.connect(filter); filter.connect(master);
  padNodes = [padGain];
  for (const freq of chordFreqs) {
    for (const detune of [-4, 3]) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(padGain);
      osc.start();
      padNodes.push(osc);
    }
  }
}

export function stopAmbientPad() {
  if (!ctx) { padNodes = []; return; }
  const nodes = padNodes;
  padNodes = [];
  if (nodes.length === 0) return;
  const [gainNode, ...oscs] = nodes;
  try {
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    for (const osc of oscs) osc.stop(ctx.currentTime + 0.9);
  } catch { /* already stopped */ }
}
