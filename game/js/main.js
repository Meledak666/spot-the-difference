// main.js — MIRRORFALL game controller: chapter & mode state, the twin
// panel render loop, Twin Lens magnifier, hint pulses, particles,
// scoring and streaks, keyboard reticle, overlays (map, journal, help,
// settings, pause, chapter complete) and achievement wiring.

import { CHAPTERS, TOTAL_DIFFERENCES } from "./scenes.js";
import { SCENE_W, SCENE_H, makeRng, clamp } from "./art.js";
import {
  unlockAudio, setSoundEnabled, playFoundChime, playWrongThud,
  playHintShimmer, playLensToggle, playChapterFanfare, playTimeWarning,
  playUiClick, startAmbientPad,
} from "./audio.js";
import {
  ACHIEVEMENTS, loadSave, recordChapterClear, recordJournalEntry,
  unlockAchievement, updateSetting, totalStars,
} from "./save.js";

const $ = (id) => document.getElementById(id);
const panels = [
  { canvas: $("panel-original"), ctx: $("panel-original").getContext("2d"), mirror: false },
  { canvas: $("panel-mirror"), ctx: $("panel-mirror").getContext("2d"), mirror: true },
];

const MODES = {
  story: { label: "Story", timed: false, countdown: 0, hints: 3, penalties: true },
  rush: { label: "Rush", timed: true, countdown: 90, hints: 2, penalties: true },
  zen: { label: "Zen", timed: false, countdown: 0, hints: Infinity, penalties: false },
  daily: { label: "Daily Mirror", timed: false, countdown: 0, hints: 3, penalties: true },
  shuffle: { label: "Shuffle", timed: false, countdown: 0, hints: 3, penalties: true },
};

const state = {
  chapterIndex: 0,
  mode: "story",
  seedCode: "",
  activeDiffs: [],
  activeIds: new Set(),
  found: new Map(), // diffId -> { order, at }
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  elapsed: 0,
  running: false,
  finished: false,
  lensOn: false,
  pointer: null, // { panel, x, y } in design coords
  reticle: { panel: 0, x: 300, y: 260, visible: false },
  hintPulse: null, // { diff, until }
  particles: [],
  wrongMarks: [],
  sceneTime: 8,
  lastTickSecond: -1,
  overlayOpen: false,
};

let toastTimer = null;
function showToast(html, ms = 2600) {
  const toast = $("toast");
  toast.innerHTML = html;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), ms);
}

function chapter() { return CHAPTERS[state.chapterIndex]; }
function modeConfig() { return MODES[state.mode]; }
function remaining() { return state.activeDiffs.length - state.found.size; }

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededSubset(diffs, seedText, count) {
  const rng = makeRng(hashSeed(seedText));
  const pool = [...diffs];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function dailySeedText(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `daily-${y}-${m}-${d}`;
}

function randomSeedCode() {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += letters[Math.floor(Math.random() * letters.length)];
  return code;
}

/** Start (or restart) a chapter in the current mode. */
function startChapter(chapterIndex, { keepSeed = false } = {}) {
  if (state.mode === "daily") {
    state.seedCode = dailySeedText();
    chapterIndex = hashSeed(state.seedCode) % CHAPTERS.length;
  } else if (state.mode === "shuffle" && !keepSeed) {
    state.seedCode = randomSeedCode();
    chapterIndex = hashSeed(state.seedCode) % CHAPTERS.length;
  }
  state.chapterIndex = clamp(chapterIndex, 0, CHAPTERS.length - 1);
  const ch = chapter();
  if (state.mode === "daily" || state.mode === "shuffle") {
    state.activeDiffs = seededSubset(ch.diffs, `${state.seedCode}:${ch.id}`, 6);
  } else {
    state.activeDiffs = [...ch.diffs];
  }
  state.activeIds = new Set(state.activeDiffs.map((d) => d.id));
  state.found = new Map();
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintsLeft = modeConfig().hints;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.elapsed = 0;
  state.lastTickSecond = -1;
  state.finished = false;
  state.running = true;
  state.hintPulse = null;
  state.particles = [];
  state.wrongMarks = [];
  closeOverlay();
  renderChips();
  updateHud();
  startAmbientPad(ch.chord);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function timeLeft() {
  return modeConfig().countdown - state.elapsed;
}

function updateHud() {
  const ch = chapter();
  $("chapter-kicker").textContent =
    `Chapter ${ch.number} of 6 · ${modeConfig().label}${state.mode === "daily" || state.mode === "shuffle" ? ` · seed ${state.seedCode}` : ""}`;
  $("chapter-title").textContent = ch.title;
  $("left-count").textContent = String(remaining());
  $("score-value").textContent = String(state.score);
  const streakEl = $("streak-value");
  streakEl.textContent = `×${1 + Math.min(state.streak, 7)}`;
  streakEl.classList.toggle("hot", state.streak >= 3);
  $("hint-count").textContent = state.hintsLeft === Infinity ? "∞" : `×${state.hintsLeft}`;
  $("btn-hint").disabled = state.hintsLeft <= 0 || state.finished || remaining() === 0;
  $("found-fraction").textContent = `${state.found.size} / ${state.activeDiffs.length}`;
  $("seed-label").textContent =
    state.mode === "daily" ? `Today's mirror · ${state.seedCode.replace("daily-", "")}` :
    state.mode === "shuffle" ? `Shuffle seed · ${state.seedCode}` :
    `${ch.subtitle}`;
  const timerPill = $("timer-pill");
  if (state.mode === "zen") {
    $("timer-value").textContent = "∞";
    timerPill.classList.remove("danger");
  } else if (modeConfig().timed) {
    $("timer-value").textContent = formatTime(timeLeft());
    timerPill.classList.toggle("danger", timeLeft() <= 10 && !state.finished);
  } else {
    $("timer-value").textContent = formatTime(state.elapsed);
    timerPill.classList.remove("danger");
  }
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === state.mode);
  });
  $("btn-prev").disabled = state.chapterIndex === 0;
  $("btn-next").disabled = state.chapterIndex === CHAPTERS.length - 1;
}

function renderChips() {
  const wrap = $("found-chips");
  wrap.innerHTML = "";
  for (const diff of state.activeDiffs) {
    const chip = document.createElement("span");
    const found = state.found.has(diff.id);
    chip.className = found ? "chip found" : "chip";
    chip.textContent = found ? `✦ ${diff.name}` : `✦ a ${diff.type} crack…`;
    wrap.appendChild(chip);
  }
}

function awardAchievement(id) {
  const earned = unlockAchievement(id);
  if (earned) {
    showToast(`🏆 Achievement — <b>${earned.title}</b>: ${earned.detail}`, 3400);
  }
  return earned;
}

/* ------------------------------------------------------------------ */
/* Rendering: both panels paint the same living scene; only the      */
/* active cracks, markers and effects diverge.                        */
/* ------------------------------------------------------------------ */

function panelTransform(panel) {
  const { canvas } = panel;
  const scale = Math.min(canvas.width / SCENE_W, canvas.height / SCENE_H);
  return {
    scale,
    ox: (canvas.width - SCENE_W * scale) / 2,
    oy: (canvas.height - SCENE_H * scale) / 2,
  };
}

function resizePanels() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (const panel of panels) {
    const rect = panel.canvas.getBoundingClientRect();
    panel.canvas.width = Math.max(300, Math.round(rect.width * dpr));
    panel.canvas.height = Math.max(260, Math.round(rect.height * dpr));
  }
}

function diffCentre(diff, mirror) {
  return mirror && diff.altX !== undefined
    ? { x: diff.altX, y: diff.altY }
    : { x: diff.x, y: diff.y };
}

function drawFoundMarker(ctx, diff, mirror, now) {
  const { x, y } = diffCentre(diff, mirror);
  const info = state.found.get(diff.id);
  const age = now - info.at;
  const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
  const r = Math.max(27, diff.r * 0.86) * pop;
  const highContrast = loadSave().settings.highContrast;
  ctx.save();
  ctx.lineCap = "round";
  if (highContrast) {
    ctx.strokeStyle = "#000000"; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.strokeStyle = "rgba(40,16,8,0.75)"; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    const grad = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    grad.addColorStop(0, "#ffe9a8");
    grad.addColorStop(0.55, "#ffb84d");
    grad.addColorStop(1, "#ff6b9d");
    ctx.strokeStyle = grad; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = "#fff6d8"; ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 7]);
    ctx.lineDashOffset = -now * 14;
    ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Order badge: which crack this was in the sequence.
  const bx = x + r * 0.78, by = y - r * 0.78;
  ctx.fillStyle = "#7a2e4d";
  ctx.beginPath(); ctx.arc(bx, by, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(bx, by, 12.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#fff3d6";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(info.order), bx, by + 0.5);
  ctx.restore();
}

function drawHintPulse(ctx, mirror, now) {
  if (!state.hintPulse || now > state.hintPulse.until) return;
  const { x, y } = diffCentre(state.hintPulse.diff, mirror);
  const remain = state.hintPulse.until - now;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = ((now * 0.85 + i / 3) % 1);
    ctx.globalAlpha = (1 - phase) * Math.min(1, remain) * 0.95;
    ctx.strokeStyle = "#2ec4b6";
    ctx.lineWidth = 5 - phase * 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 26 + phase * 74, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = Math.min(1, remain);
  ctx.fillStyle = "#bff5ec";
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("✦", x, y - 58);
  ctx.restore();
}

function drawWrongMarks(ctx, panelIndex, now) {
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panelIndex) continue;
    const age = now - mark.at;
    if (age > 0.8) continue;
    const a = 1 - age / 0.8;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = "#ff4d6d";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    const r = 13 + age * 16;
    ctx.beginPath();
    ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
    ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
    ctx.stroke();
    ctx.globalAlpha = a * 0.6;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(mark.x, mark.y, r + 13, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawParticles(ctx, now) {
  for (const p of state.particles) {
    const age = now - p.born;
    if (age < 0 || age > p.life) continue;
    const u = age / p.life;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 130 * age * age;
    ctx.save();
    ctx.globalAlpha = 1 - u;
    ctx.fillStyle = p.colour;
    ctx.translate(x, y);
    ctx.rotate(p.spin + age * 5);
    const s = p.size * (1 - u * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.32, -s * 0.32); ctx.lineTo(s, 0);
    ctx.lineTo(s * 0.32, s * 0.32); ctx.lineTo(0, s); ctx.lineTo(-s * 0.32, s * 0.32);
    ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.32, -s * 0.32);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function spawnFoundBurst(diff) {
  const now = performance.now() / 1000;
  const colours = ["#ffd76a", "#ff6b9d", "#2ec4b6", "#fff3d6", "#ffb84d"];
  for (const mirror of [false, true]) {
    const { x, y } = diffCentre(diff, mirror);
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 55 + Math.random() * 130;
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 46,
        born: now, life: 0.85 + Math.random() * 0.5,
        size: 5 + Math.random() * 7,
        colour: colours[i % colours.length],
        spin: Math.random() * Math.PI,
      });
    }
  }
}

/** The Twin Lens: one magnifier, synchronised on both panels at once. */
function drawTwinLens(ctx, mirror, now) {
  if (!state.lensOn || !state.pointer) return;
  const { x, y } = state.pointer;
  const lensR = 78;
  const zoom = 2.15;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, lensR, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);
  chapter().paint(ctx, state.sceneTime, mirror ? state.activeIds : new Set());
  for (const diff of state.activeDiffs) {
    if (state.found.has(diff.id)) drawFoundMarker(ctx, diff, mirror, now);
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "rgba(30,14,8,0.8)"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(x, y, lensR + 3, 0, Math.PI * 2); ctx.stroke();
  const grad = ctx.createLinearGradient(x - lensR, y - lensR, x + lensR, y + lensR);
  grad.addColorStop(0, "#ffe9a8"); grad.addColorStop(0.5, "#c9973f"); grad.addColorStop(1, "#8a6428");
  ctx.strokeStyle = grad; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, lensR + 3, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,246,216,0.85)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, lensR - 4, 0, Math.PI * 2); ctx.stroke();
  // Crosshair and handle.
  ctx.strokeStyle = "rgba(255,246,216,0.75)"; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - 15, y); ctx.lineTo(x - 5, y);
  ctx.moveTo(x + 5, y); ctx.lineTo(x + 15, y);
  ctx.moveTo(x, y - 15); ctx.lineTo(x, y - 5);
  ctx.moveTo(x, y + 5); ctx.lineTo(x, y + 15);
  ctx.stroke();
  ctx.strokeStyle = "#8a6428"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + lensR * 0.72, y + lensR * 0.72);
  ctx.lineTo(x + lensR * 1.12, y + lensR * 1.12);
  ctx.stroke();
  ctx.fillStyle = "#33182a";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  const label = mirror ? "MIRROR ×2.2" : "ORIGINAL ×2.2";
  const tw = ctx.measureText(label).width + 18;
  ctx.fillStyle = "rgba(255,217,140,0.94)";
  ctx.beginPath();
  ctx.roundRect(x - tw / 2, y - lensR - 26, tw, 21, 10);
  ctx.fill();
  ctx.fillStyle = "#33182a";
  ctx.fillText(label, x, y - lensR - 11.5);
  ctx.restore();
}

function drawReticle(ctx, panelIndex, now) {
  if (!state.reticle.visible || state.reticle.panel !== panelIndex) return;
  const { x, y } = state.reticle;
  ctx.save();
  ctx.strokeStyle = "#2ec4b6"; ctx.lineWidth = 3.4;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -now * 22;
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#bff5ec"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 42, y); ctx.lineTo(x - 20, y);
  ctx.moveTo(x + 20, y); ctx.lineTo(x + 42, y);
  ctx.moveTo(x, y - 42); ctx.lineTo(x, y - 20);
  ctx.moveTo(x, y + 20); ctx.lineTo(x, y + 42);
  ctx.stroke();
  ctx.restore();
}

function renderPanel(panel, panelIndex, now) {
  const { ctx, canvas } = panel;
  const { scale, ox, oy } = panelTransform(panel);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#12082e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, SCENE_W, SCENE_H); ctx.clip();
  chapter().paint(ctx, state.sceneTime, panel.mirror ? state.activeIds : new Set());
  drawHintPulse(ctx, panel.mirror, now);
  for (const diff of state.activeDiffs) {
    if (state.found.has(diff.id)) drawFoundMarker(ctx, diff, panel.mirror, now);
  }
  drawWrongMarks(ctx, panelIndex, now);
  drawParticles(ctx, now);
  drawTwinLens(ctx, panel.mirror, now);
  drawReticle(ctx, panelIndex, now);
  ctx.restore();
}

let lastFrame = performance.now();
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (!loadSave().settings.reducedMotion) state.sceneTime += dt;
  if (state.running && !state.finished && !state.overlayOpen) {
    state.elapsed += dt;
    if (modeConfig().timed) {
      const left = Math.ceil(timeLeft());
      if (left <= 10 && left >= 1 && left !== state.lastTickSecond) {
        state.lastTickSecond = left;
        playTimeWarning();
      }
      if (timeLeft() <= 0) onTimeOut();
    }
    updateHud();
  }
  state.particles = state.particles.filter((p) => now - p.born < p.life + 0.1);
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 0.9);
  panels.forEach((panel, i) => renderPanel(panel, i, now));
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------------ */
/* Gameplay: marking cracks, hints, scoring, chapter completion.      */
/* ------------------------------------------------------------------ */

function markAt(panelIndex, x, y) {
  if (!state.running || state.finished || state.overlayOpen) return;
  unlockAudio();
  const mirror = panels[panelIndex].mirror;
  let best = null;
  let bestDist = Infinity;
  for (const diff of state.activeDiffs) {
    if (state.found.has(diff.id)) continue;
    const c = diffCentre(diff, mirror);
    const dist = Math.hypot(x - c.x, y - c.y);
    if (dist < diff.r + 16 && dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best) {
    const now = performance.now() / 1000;
    state.found.set(best.id, { order: state.found.size + 1, at: now });
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintPulse && state.hintPulse.diff.id === best.id) state.hintPulse = null;
    spawnFoundBurst(best);
    playFoundChime(state.streak - 1);
    recordJournalEntry(chapter().id, best.id);
    renderChips();
    updateHud();
    showToast(`✦ <b>${best.name}</b> &nbsp;+${gained}${remaining() > 0 ? ` · ${remaining()} left` : ""}`);
    awardAchievement("first-crack");
    if (state.streak >= 5) awardAchievement("streak-five");
    const journalCount = loadSave().journal.length;
    if (journalCount >= 24) awardAchievement("journal-24");
    if (journalCount >= TOTAL_DIFFERENCES) awardAchievement("journal-48");
    if (remaining() === 0) setTimeout(completeChapter, 950);
  } else {
    // Clicking an already-found crack is not a mistake.
    for (const diff of state.activeDiffs) {
      if (!state.found.has(diff.id)) continue;
      const c = diffCentre(diff, mirror);
      if (Math.hypot(x - c.x, y - c.y) < diff.r + 10) return;
    }
    state.mistakes += 1;
    state.streak = 0;
    state.wrongMarks.push({ panel: panelIndex, x, y, at: performance.now() / 1000 });
    playWrongThud();
    if (modeConfig().penalties) {
      state.score = Math.max(0, state.score - 25);
      if (modeConfig().timed) state.elapsed += 5;
      showToast(state.mode === "rush" ? "No crack there — <b>−5s</b>" : "No crack there — <b>−25</b>", 1500);
    } else {
      showToast("No crack there. Breathe, and look again.", 1500);
    }
    updateHud();
    if (modeConfig().timed && timeLeft() <= 0) onTimeOut();
  }
}

function useHint() {
  if (state.finished || state.overlayOpen || state.hintsLeft <= 0) return;
  const unfound = state.activeDiffs.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  unlockAudio();
  // The ledger hints in chapter order: each hint reveals the next crack.
  const diff = unfound[0];
  if (state.hintsLeft !== Infinity) state.hintsLeft -= 1;
  state.hintsUsed += 1;
  if (modeConfig().penalties) state.score = Math.max(0, state.score - 50);
  state.hintPulse = { diff, until: performance.now() / 1000 + 3.2 };
  playHintShimmer();
  showToast(`The Archive whispers: a <b>${diff.type}</b> crack pulses…`, 2400);
  updateHud();
}

function starRating() {
  const flaws = state.mistakes + state.hintsUsed;
  if (flaws === 0) return 3;
  if (flaws <= 3) return 2;
  return 1;
}

function completeChapter() {
  if (state.finished) return;
  state.finished = true;
  state.running = false;
  if (modeConfig().timed) state.score += Math.max(0, Math.floor(timeLeft())) * 5;
  const stars = starRating();
  recordChapterClear(chapter().id, chapter().number, stars, state.score, state.mode);
  playChapterFanfare();
  updateHud();
  if (chapter().number === 1) awardAchievement("chapter-one");
  const cleared = Object.keys(loadSave().stars).length;
  if (cleared >= 3) awardAchievement("half-archive");
  if (cleared >= 6) awardAchievement("full-archive");
  if (state.mistakes === 0 && state.hintsUsed === 0) awardAchievement("flawless");
  if (state.mode === "rush") awardAchievement("rush-clear");
  if (state.mode === "daily") awardAchievement("daily-mirror");
  const starHtml = [1, 2, 3].map((i) => (i <= stars ? "★" : '<span class="dim">★</span>')).join("");
  const isLast = state.chapterIndex === CHAPTERS.length - 1;
  openOverlay(
    `${chapter().title} — restored!`,
    `<p class="overlay-sub">Every crack sealed. The two worlds agree again… for now.</p>
     <div class="complete-stars">${starHtml}</div>
     <div class="complete-stats">
       <div><b>${state.score}</b><span>Score</span></div>
       <div><b>${formatTime(state.elapsed)}</b><span>Time</span></div>
       <div><b>×${1 + Math.min(state.bestStreak, 7)}</b><span>Best streak</span></div>
       <div><b>${state.mistakes}</b><span>Mistakes</span></div>
       <div><b>${totalStars()} / 18</b><span>Archive stars</span></div>
     </div>
     <div class="overlay-actions">
       ${isLast ? "" : '<button class="tool-btn accent" id="ov-next" type="button">Next chapter ▶</button>'}
       <button class="tool-btn" id="ov-replay" type="button">Replay</button>
       <button class="tool-btn" id="ov-map" type="button">Chapter map</button>
       <button class="tool-btn" id="ov-journal" type="button">Read the journal</button>
     </div>`,
  );
  const next = $("ov-next");
  if (next) next.addEventListener("click", () => { playUiClick(); startChapter(state.chapterIndex + 1); });
  $("ov-replay").addEventListener("click", () => { playUiClick(); startChapter(state.chapterIndex, { keepSeed: true }); });
  $("ov-map").addEventListener("click", () => { playUiClick(); openMap(); });
  $("ov-journal").addEventListener("click", () => { playUiClick(); openJournal(); });
}

function onTimeOut() {
  if (state.finished) return;
  state.finished = true;
  state.running = false;
  playWrongThud();
  updateHud();
  openOverlay(
    "The mirror closed…",
    `<p class="overlay-sub">Time ran out with <b>${remaining()} crack${remaining() === 1 ? "" : "s"}</b> still hiding in ${chapter().title}.</p>
     <div class="complete-stats">
       <div><b>${state.found.size} / ${state.activeDiffs.length}</b><span>Found</span></div>
       <div><b>${state.score}</b><span>Score</span></div>
       <div><b>${state.mistakes}</b><span>Mistakes</span></div>
     </div>
     <div class="overlay-actions">
       <button class="tool-btn accent" id="ov-retry" type="button">Try again</button>
       <button class="tool-btn" id="ov-zen" type="button">Continue in Zen</button>
       <button class="tool-btn" id="ov-map2" type="button">Chapter map</button>
     </div>`,
  );
  $("ov-retry").addEventListener("click", () => { playUiClick(); startChapter(state.chapterIndex, { keepSeed: true }); });
  $("ov-zen").addEventListener("click", () => { playUiClick(); setMode("zen"); });
  $("ov-map2").addEventListener("click", () => { playUiClick(); openMap(); });
}

function setMode(mode) {
  if (!MODES[mode]) return;
  state.mode = mode;
  startChapter(state.chapterIndex);
  showToast(
    mode === "rush" ? "Rush: <b>90 seconds</b>, wrong taps cost 5s. Go!" :
    mode === "zen" ? "Zen: no clock, no penalties, endless hints." :
    mode === "daily" ? `Daily Mirror <b>${state.seedCode.replace("daily-", "")}</b> — six cracks, one seed for everyone.` :
    mode === "shuffle" ? `Shuffle seed <b>${state.seedCode}</b> — six cracks, remixed.` :
    "Story: restore all six chapters, earn 18 stars.",
    3000,
  );
}

/* ------------------------------------------------------------------ */
/* Overlays: map, journal, help, settings, pause.                     */
/* ------------------------------------------------------------------ */

function openOverlay(title, bodyHtml) {
  $("overlay-title").textContent = title;
  $("overlay-body").innerHTML = bodyHtml;
  $("overlay").classList.remove("hidden");
  state.overlayOpen = true;
}

function closeOverlay() {
  $("overlay").classList.add("hidden");
  state.overlayOpen = false;
}

function openMap() {
  const save = loadSave();
  const cards = CHAPTERS.map((ch, i) => {
    const locked = ch.number > save.unlocked;
    const stars = save.stars[ch.id] || 0;
    const starHtml = [1, 2, 3].map((n) => (n <= stars ? "★" : '<span class="dim">★</span>')).join("");
    return `<button class="map-card" type="button" data-chapter="${i}" ${locked ? "disabled" : ""}>
      <canvas width="300" height="260" data-thumb="${i}"></canvas>
      <div class="map-meta">
        <div class="map-kicker">Chapter ${ch.number}${locked ? " · 🔒 restore the previous chapter" : ""}</div>
        <div class="map-title">${ch.title}</div>
        <div class="map-stars">${starHtml}</div>
      </div>
    </button>`;
  }).join("");
  openOverlay(
    "The Twin Archive",
    `<p class="overlay-sub">Six twin worlds, ${TOTAL_DIFFERENCES} cracks, ${totalStars()} of 18 stars earned. Arcade modes (Rush, Zen, Daily, Shuffle) may visit any chapter.</p>
     <div class="map-grid">${cards}</div>`,
  );
  document.querySelectorAll("[data-thumb]").forEach((thumb) => {
    const ch = CHAPTERS[Number(thumb.dataset.thumb)];
    const ctx = thumb.getContext("2d");
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    ch.paint(ctx, 12.3, new Set());
  });
  document.querySelectorAll(".map-card").forEach((card) => {
    card.addEventListener("click", () => {
      playUiClick();
      if (state.mode === "daily" || state.mode === "shuffle") state.mode = "story";
      startChapter(Number(card.dataset.chapter));
    });
  });
}

function openJournal() {
  const save = loadSave();
  const entries = [];
  for (const ch of CHAPTERS) {
    for (const diff of ch.diffs) {
      const found = save.journal.includes(`${ch.id}/${diff.id}`);
      entries.push(found
        ? `<div class="journal-entry"><div class="journal-where">${ch.title} · ${diff.type} crack</div><h3>✦ ${diff.name}</h3><p>${diff.lore}</p></div>`
        : `<div class="journal-entry locked"><div class="journal-where">${ch.title}</div><h3>✦ An unrecorded crack…</h3><p>Find it to write this page of the ledger.</p></div>`);
    }
  }
  const achievements = ACHIEVEMENTS.map((a) => {
    const earned = save.achievements.includes(a.id);
    return `<div class="achievement ${earned ? "earned" : ""}"><b>${earned ? "🏆" : "☆"} ${a.title}</b><span>${a.detail}</span></div>`;
  }).join("");
  openOverlay(
    "The Archivist's Journal",
    `<p class="overlay-sub">${save.journal.length} of ${TOTAL_DIFFERENCES} cracks recorded · ${save.achievements.length} of ${ACHIEVEMENTS.length} achievements</p>
     <div class="journal-list">${entries.join("")}</div>
     <h2 style="margin-top:26px;font-size:23px">Achievements</h2>
     <div class="achievement-grid">${achievements}</div>`,
  );
}

function openHelp() {
  openOverlay(
    "How to play",
    `<div class="help-body">
      <p>Two pictures hang side by side: the <b>ORIGINAL</b> world and its <b>MIRROR</b>.
      They are identical except for the <b>cracks</b> — small betrayals where the mirror
      changed, hid, or invented something. The counter at the top says how many still hide.</p>
      <p><b>Click or tap</b> a crack in either panel to seal it. Golden rings mark the
      cracks you have found, numbered in the order you found them. The chips below name
      each crack once sealed — and hint at the <i>kind</i> of crack still hiding.</p>
      <p>Chain finds without a mistake to raise your <b>streak multiplier</b>. A wrong tap
      breaks the streak, costs 25 points (and 5 seconds in Rush). <b>Hints</b> make one
      crack pulse in both panels at once.</p>
      <p>The <b>Twin Lens</b> is the archivist's pride: a magnifier that moves on
      <i>both</i> panels simultaneously, so you can compare the same spot at ×2.2 zoom.</p>
      <p><b>Modes:</b> Story (six chapters, 18 stars) · Rush (90 seconds) · Zen (no clock,
      no penalties) · Daily Mirror (one seeded remix a day) · Shuffle (endless seeded remixes).</p>
      <p><b>Keyboard:</b> <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> move the reticle,
      <kbd>Tab</kbd> switches panel, <kbd>Enter</kbd> marks, <kbd>H</kbd> hint,
      <kbd>Z</kbd> Twin Lens, <kbd>P</kbd> pause, <kbd>R</kbd> restart.</p>
      <p>Everything is painted in code and played offline — no downloads, no accounts,
      just you and the mirror.</p>
     </div>`,
  );
}

function openSettings() {
  const s = loadSave().settings;
  const row = (name, title, detail) => `
    <div class="setting-row">
      <div>${title}<small>${detail}</small></div>
      <button class="toggle-btn ${s[name] ? "on" : ""}" type="button" data-setting="${name}">${s[name] ? "On" : "Off"}</button>
    </div>`;
  openOverlay(
    "Settings",
    row("sound", "Sound", "Synthesised chimes and ambient chapter pads") +
    row("reducedMotion", "Reduced motion", "Freeze the living scenes (fireflies, water, gears)") +
    row("highContrast", "High-contrast markers", "Bold black-and-white rings instead of gold") +
    `<p class="overlay-sub" style="margin-top:18px">Progress, stars and the journal are saved on this device only.</p>`,
  );
  document.querySelectorAll("[data-setting]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.setting;
      const value = !loadSave().settings[name];
      updateSetting(name, value);
      btn.classList.toggle("on", value);
      btn.textContent = value ? "On" : "Off";
      if (name === "sound") {
        setSoundEnabled(value);
        if (value) { unlockAudio(); startAmbientPad(chapter().chord); }
      }
      playUiClick();
    });
  });
}

function openPause() {
  if (state.finished) return;
  openOverlay(
    "Paused",
    `<p class="overlay-sub">${chapter().title} · ${remaining()} crack${remaining() === 1 ? "" : "s"} still hiding · score ${state.score}</p>
     <div class="overlay-actions">
       <button class="tool-btn accent" id="ov-resume" type="button">Resume</button>
       <button class="tool-btn" id="ov-restart" type="button">Restart chapter</button>
       <button class="tool-btn" id="ov-map3" type="button">Chapter map</button>
     </div>`,
  );
  $("ov-resume").addEventListener("click", () => { playUiClick(); closeOverlay(); });
  $("ov-restart").addEventListener("click", () => { playUiClick(); startChapter(state.chapterIndex, { keepSeed: true }); });
  $("ov-map3").addEventListener("click", () => { playUiClick(); openMap(); });
}

/* ------------------------------------------------------------------ */
/* Input: pointer marking, Twin Lens tracking, keyboard reticle.      */
/* ------------------------------------------------------------------ */

function pointerDesignCoords(panel, event) {
  const rect = panel.canvas.getBoundingClientRect();
  const { scale, ox, oy } = panelTransform(panel);
  const px = ((event.clientX - rect.left) / rect.width) * panel.canvas.width;
  const py = ((event.clientY - rect.top) / rect.height) * panel.canvas.height;
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

panels.forEach((panel, panelIndex) => {
  panel.canvas.addEventListener("pointermove", (event) => {
    const { x, y } = pointerDesignCoords(panel, event);
    state.pointer = { panel: panelIndex, x: clamp(x, 0, SCENE_W), y: clamp(y, 0, SCENE_H) };
  });
  panel.canvas.addEventListener("pointerleave", () => { state.pointer = null; });
  panel.canvas.addEventListener("pointerdown", (event) => {
    const { x, y } = pointerDesignCoords(panel, event);
    state.pointer = { panel: panelIndex, x: clamp(x, 0, SCENE_W), y: clamp(y, 0, SCENE_H) };
    state.reticle.visible = false;
    if (x >= 0 && x <= SCENE_W && y >= 0 && y <= SCENE_H) markAt(panelIndex, x, y);
  });
});

function toggleLens() {
  state.lensOn = !state.lensOn;
  $("btn-lens").setAttribute("aria-pressed", String(state.lensOn));
  unlockAudio();
  playLensToggle(state.lensOn);
  if (state.lensOn && !state.pointer) {
    state.pointer = { panel: 0, x: 300, y: 260 };
  }
  showToast(state.lensOn
    ? "Twin Lens on — move over either panel; <b>both</b> magnify together."
    : "Twin Lens off.", 2000);
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (event.key === "Escape") { closeOverlay(); return; }
  if (state.overlayOpen) return;
  const step = event.shiftKey ? 48 : 18;
  const arrows = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (arrows[key]) {
    event.preventDefault();
    state.reticle.visible = true;
    state.reticle.x = clamp(state.reticle.x + arrows[key][0], 8, SCENE_W - 8);
    state.reticle.y = clamp(state.reticle.y + arrows[key][1], 8, SCENE_H - 8);
    state.pointer = { panel: state.reticle.panel, x: state.reticle.x, y: state.reticle.y };
  } else if (event.key === "Tab") {
    event.preventDefault();
    state.reticle.visible = true;
    state.reticle.panel = state.reticle.panel === 0 ? 1 : 0;
    panels[state.reticle.panel].canvas.focus();
  } else if (event.key === "Enter" || event.key === " ") {
    if (state.reticle.visible) {
      event.preventDefault();
      markAt(state.reticle.panel, state.reticle.x, state.reticle.y);
    }
  } else if (key === "h") {
    useHint();
  } else if (key === "z") {
    toggleLens();
  } else if (key === "p") {
    openPause();
  } else if (key === "r") {
    startChapter(state.chapterIndex, { keepSeed: true });
  }
});

/* ------------------------------------------------------------------ */
/* Wiring and boot. Deep links: ?chapter=2&mode=rush                  */
/* ------------------------------------------------------------------ */

$("btn-hint").addEventListener("click", useHint);
$("btn-lens").addEventListener("click", toggleLens);
$("btn-map").addEventListener("click", () => { unlockAudio(); playUiClick(); openMap(); });
$("btn-journal").addEventListener("click", () => { unlockAudio(); playUiClick(); openJournal(); });
$("btn-help").addEventListener("click", () => { unlockAudio(); playUiClick(); openHelp(); });
$("btn-settings").addEventListener("click", () => { unlockAudio(); playUiClick(); openSettings(); });
$("btn-pause").addEventListener("click", () => { unlockAudio(); playUiClick(); openPause(); });
$("overlay-close").addEventListener("click", () => { playUiClick(); closeOverlay(); });
$("overlay").addEventListener("pointerdown", (event) => {
  if (event.target === $("overlay")) closeOverlay();
});
$("btn-prev").addEventListener("click", () => { playUiClick(); startChapter(state.chapterIndex - 1); });
$("btn-next").addEventListener("click", () => { playUiClick(); startChapter(state.chapterIndex + 1); });
$("btn-restart").addEventListener("click", () => { playUiClick(); startChapter(state.chapterIndex, { keepSeed: true }); });
document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => { unlockAudio(); playUiClick(); setMode(btn.dataset.mode); });
});
document.addEventListener("pointerdown", unlockAudio, { once: true });
window.addEventListener("resize", resizePanels);

function boot() {
  const save = loadSave();
  setSoundEnabled(save.settings.sound);
  const params = new URLSearchParams(window.location.search);
  const modeParam = params.get("mode");
  if (modeParam && MODES[modeParam]) state.mode = modeParam;
  const chapterParam = Number(params.get("chapter"));
  const startIndex = Number.isInteger(chapterParam) && chapterParam >= 1 && chapterParam <= CHAPTERS.length
    ? chapterParam - 1
    : 0;
  resizePanels();
  startChapter(startIndex);
  requestAnimationFrame(() => { resizePanels(); });
  showToast("Two worlds, <b>eight cracks</b>. Click a difference in either panel!", 3600);
  requestAnimationFrame(frame);
}

boot();
