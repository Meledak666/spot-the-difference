// art.js — MIRRORFALL procedural painting kit.
// Every scene is painted with layered vector shapes on canvas: gradient
// skies, silhouetted depth layers, glowing props and foreground framing.
// No image assets, no fonts, no network: the whole illustrated world is
// code, so both twin panels render the identical living scene and only the
// eight named "cracks" (differences) diverge between them.

export const SCENE_W = 600;
export const SCENE_H = 520;

/** Deterministic seeded RNG (mulberry32) so decoration never flickers. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lerp(a, b, t) { return a + (b - a) * t; }
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

/** Vertical gradient fill over a rect; stops = [[offset, colour], ...]. */
export function skyGradient(ctx, stops, x = 0, y = 0, w = SCENE_W, h = SCENE_H) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Radial glow disc (lantern light, moon halo, jellyfish aura). */
export function glowDisc(ctx, x, y, r, colour, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, colour, rot = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}

export function roundedRect(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath(); ctx.fill();
}

export function polygon(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, colour, width = 2) {
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

/** Five-point star / sparkle centred at (x, y). */
export function starShape(ctx, x, y, r, colour, rot = -Math.PI / 2) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

/** Seeded starfield with gentle twinkle; identical in both panels. */
export function starField(ctx, seed, count, t, maxY = 300, colour = "#ffffff") {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * SCENE_W, y = rng() * maxY;
    const r = 0.7 + rng() * 1.7, ph = rng() * Math.PI * 2;
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 + ph));
    disc(ctx, x, y, r, colour);
    ctx.restore();
  }
}

/** Crescent or full moon with halo. phase: 0 = crescent, 1 = full. */
export function moonDisc(ctx, x, y, r, phase, colour = "#ffe9b8", skyColour = "#1b2a4a") {
  glowDisc(ctx, x, y, r * 3.1, "rgba(255,225,160,0.85)", 0.5);
  disc(ctx, x, y, r, colour);
  disc(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, "rgba(210,180,120,0.55)");
  disc(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, "rgba(210,180,120,0.5)");
  if (phase < 1) {
    disc(ctx, x + r * (0.25 + phase * 0.9), y - r * 0.18, r * 0.92, skyColour);
  }
}

/** Jagged mountain / rooftop silhouette ridge along a baseline. */
export function ridgeSilhouette(ctx, seed, baseY, amp, colour, peaks = 9) {
  const rng = makeRng(seed);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-10, SCENE_H);
  ctx.lineTo(-10, baseY - rng() * amp);
  for (let i = 1; i <= peaks; i++) {
    const x = (SCENE_W + 20) * (i / peaks) - 10;
    ctx.lineTo(x - SCENE_W / peaks / 2, baseY - amp * (0.35 + rng() * 0.85));
    ctx.lineTo(x, baseY - rng() * amp * 0.4);
  }
  ctx.lineTo(SCENE_W + 10, SCENE_H);
  ctx.closePath(); ctx.fill();
}

/** Soft layered cloud puffs drifting slowly (same drift in both panels). */
export function cloudBank(ctx, x, y, scale, colour, alpha = 0.9) {
  ctx.save(); ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, 46 * scale, 17 * scale, colour);
  ellipse(ctx, x - 34 * scale, y + 5 * scale, 30 * scale, 13 * scale, colour);
  ellipse(ctx, x + 36 * scale, y + 6 * scale, 32 * scale, 14 * scale, colour);
  ellipse(ctx, x + 4 * scale, y - 12 * scale, 30 * scale, 15 * scale, colour);
  ctx.restore();
}

/** Hanging paper lantern with flickering flame. lit=false shows it dark. */
export function paperLantern(ctx, x, y, r, bodyColour, lit, t, seed = 1) {
  strokeLine(ctx, x, y - r - 26, x, y - r, "rgba(20,16,30,0.8)", 2);
  if (lit) {
    const flicker = 0.82 + 0.18 * Math.sin(t * 7 + seed * 2.3) * Math.sin(t * 3.1 + seed);
    glowDisc(ctx, x, y, r * 3.4, "rgba(255,180,80,0.9)", 0.5 * flicker);
  }
  ellipse(ctx, x, y, r * 0.82, r, bodyColour);
  ctx.save();
  ctx.strokeStyle = "rgba(60,20,20,0.35)"; ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 0.82 + 1.5, r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  if (lit) ellipse(ctx, x, y + r * 0.08, r * 0.34, r * 0.5, "rgba(255,240,190,0.95)");
  roundedRect(ctx, x - r * 0.4, y - r - 4, r * 0.8, 6, 2, "#3a2430");
  roundedRect(ctx, x - r * 0.4, y + r - 2, r * 0.8, 6, 2, "#3a2430");
  strokeLine(ctx, x, y + r + 4, x, y + r + 16, "#c94f4f", 3);
  disc(ctx, x, y + r + 19, 3.5, "#e8b34b");
}

/** Toothed clockwork gear that rotates with time. */
export function clockworkGear(ctx, x, y, r, teeth, colour, t, speed = 0.25, holeColour = "#173a3f") {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(t * speed);
  ctx.fillStyle = colour;
  for (let i = 0; i < teeth; i++) {
    ctx.save(); ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.13, -r * 1.18, r * 0.26, r * 0.34);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = holeColour;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = colour;
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate((i / 4) * Math.PI * 2 + 0.4);
    ctx.fillRect(-r * 0.09, -r * 0.62, r * 0.18, r * 0.62);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Leafy potted plant with optional flower colour. */
export function pottedPlant(ctx, x, y, scale, leafColour, flowerColour, potColour = "#a85b3c", stripes = false) {
  const s = scale;
  ctx.strokeStyle = leafColour; ctx.lineWidth = 3 * s; ctx.lineCap = "round";
  const rng = makeRng(Math.round(x * 7 + y));
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + (rng() - 0.5) * 0.15;
    const len = (44 + rng() * 30) * s;
    const ex = x + Math.cos(a) * len, ey = y - 18 * s + Math.sin(a) * len;
    ctx.beginPath();
    ctx.moveTo(x, y - 16 * s);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y - 16 * s + Math.sin(a) * len * 0.6, ex, ey);
    ctx.stroke();
    ellipse(ctx, ex, ey, 9 * s, 5 * s, leafColour, a);
    if (flowerColour && i % 2 === 0) {
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        disc(ctx, ex + Math.cos(pa) * 5 * s, ey + Math.sin(pa) * 5 * s, 4.2 * s, flowerColour);
      }
      disc(ctx, ex, ey, 3 * s, "#ffe08a");
    }
  }
  polygon(ctx, [[x - 20 * s, y - 18 * s], [x + 20 * s, y - 18 * s], [x + 14 * s, y + 16 * s], [x - 14 * s, y + 16 * s]], potColour);
  roundedRect(ctx, x - 23 * s, y - 24 * s, 46 * s, 9 * s, 3 * s, potColour);
  if (stripes) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,240,210,0.85)"; ctx.lineWidth = 3 * s;
    for (const dy of [-6, 3]) {
      ctx.beginPath(); ctx.moveTo(x - 17 * s, y + dy * s); ctx.lineTo(x + 17 * s, y + dy * s); ctx.stroke();
    }
    ctx.restore();
  }
}

/** Sitting cat silhouette with collar colour and animated tail. */
export function sittingCat(ctx, x, y, scale, bodyColour, collarColour, t) {
  const s = scale;
  const tailSway = Math.sin(t * 1.8) * 6 * s;
  ctx.strokeStyle = bodyColour; ctx.lineWidth = 7 * s; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 16 * s, y - 4 * s);
  ctx.quadraticCurveTo(x + 38 * s, y - 2 * s, x + 36 * s + tailSway, y - 30 * s);
  ctx.stroke();
  ellipse(ctx, x, y - 16 * s, 19 * s, 21 * s, bodyColour);
  disc(ctx, x - 2 * s, y - 44 * s, 14 * s, bodyColour);
  polygon(ctx, [[x - 14 * s, y - 52 * s], [x - 11 * s, y - 66 * s], [x - 3 * s, y - 55 * s]], bodyColour);
  polygon(ctx, [[x + 3 * s, y - 55 * s], [x + 10 * s, y - 66 * s], [x + 12 * s, y - 51 * s]], bodyColour);
  ellipse(ctx, x - 13 * s, y - 2 * s, 10 * s, 5 * s, bodyColour);
  ellipse(ctx, x + 9 * s, y - 2 * s, 10 * s, 5 * s, bodyColour);
  ctx.strokeStyle = collarColour; ctx.lineWidth = 4.5 * s;
  ctx.beginPath(); ctx.arc(x - 2 * s, y - 34 * s, 11 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  disc(ctx, x - 2 * s, y - 23 * s, 3.4 * s, "#ffd76a");
  disc(ctx, x - 7 * s, y - 45 * s, 2 * s, "#ffe9a8");
  disc(ctx, x + 3 * s, y - 45 * s, 2 * s, "#ffe9a8");
}

/** Butterfly with flapping wings; colour is the difference lever. */
export function butterfly(ctx, x, y, scale, colour, t, seed = 0) {
  const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + seed * 2));
  const bob = Math.sin(t * 2.2 + seed * 3) * 5;
  ctx.save(); ctx.translate(x, y + bob);
  ellipse(ctx, -9 * scale * flap, -4 * scale, 10 * scale * flap, 7 * scale, colour, -0.5);
  ellipse(ctx, 9 * scale * flap, -4 * scale, 10 * scale * flap, 7 * scale, colour, 0.5);
  ellipse(ctx, -7 * scale * flap, 5 * scale, 8 * scale * flap, 5.5 * scale, colour, 0.4);
  ellipse(ctx, 7 * scale * flap, 5 * scale, 8 * scale * flap, 5.5 * scale, colour, -0.4);
  ellipse(ctx, 0, 0, 2.4 * scale, 9 * scale, "#2c2135");
  ctx.restore();
}

/** String of festoon bulbs along a sagging catenary-ish curve. */
export function festoonLights(ctx, x1, y1, x2, y2, sag, count, t, oddIndex = -1, oddColour = "#ff5d7a") {
  const palette = ["#ffd76a", "#ff9d5c", "#7ae0c3", "#ff7ab0", "#8ecbff"];
  ctx.strokeStyle = "rgba(24,18,36,0.85)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const px = lerp(lerp(x1, (x1 + x2) / 2, u), lerp((x1 + x2) / 2, x2, u), u);
    const py = lerp(lerp(y1, Math.max(y1, y2) + sag * 2, u), lerp(Math.max(y1, y2) + sag * 2, y2, u), u);
    const colour = i === oddIndex ? oddColour : palette[i % palette.length];
    const tw = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
    glowDisc(ctx, px, py + 7, 15, colour, 0.4 * tw);
    strokeLine(ctx, px, py, px, py + 5, "rgba(24,18,36,0.9)", 2);
    disc(ctx, px, py + 9, 4.4, colour);
    disc(ctx, px - 1.2, py + 7.4, 1.4, "rgba(255,255,255,0.9)");
  }
}

/** Arched window with warm lit panes or dark glass. */
export function archedWindow(ctx, x, y, w, h, lit, frameColour = "#2e2440") {
  ctx.fillStyle = frameColour;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + h / 2);
  ctx.lineTo(x - w / 2, y - h / 2 + w / 2);
  ctx.arc(x, y - h / 2 + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w / 2, y + h / 2);
  ctx.closePath(); ctx.fill();
  const iw = w - 10, ih = h - 10;
  ctx.fillStyle = lit ? "#ffd98c" : "#22344d";
  ctx.beginPath();
  ctx.moveTo(x - iw / 2, y + ih / 2);
  ctx.lineTo(x - iw / 2, y - ih / 2 + iw / 2);
  ctx.arc(x, y - ih / 2 + iw / 2, iw / 2, Math.PI, 0);
  ctx.lineTo(x + iw / 2, y + ih / 2);
  ctx.closePath(); ctx.fill();
  if (lit) glowDisc(ctx, x, y, w * 1.15, "rgba(255,190,90,0.8)", 0.35);
  strokeLine(ctx, x, y - ih / 2, x, y + ih / 2, frameColour, 3);
  strokeLine(ctx, x - iw / 2, y, x + iw / 2, y, frameColour, 3);
}

/** Hanging banner with an emblem: "star", "moon", "key" or "wave". */
export function emblemBanner(ctx, x, y, w, h, clothColour, emblem, emblemColour = "#ffe9b8") {
  strokeLine(ctx, x - w / 2 - 6, y, x + w / 2 + 6, y, "#241a33", 4);
  polygon(ctx, [
    [x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h],
    [x, y + h - h * 0.22], [x - w / 2, y + h],
  ], clothColour);
  ctx.strokeStyle = "rgba(255,233,184,0.55)"; ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2 + 5, y + 6, w - 10, h - 18);
  const cy = y + h * 0.42;
  if (emblem === "star") starShape(ctx, x, cy, w * 0.3, emblemColour);
  else if (emblem === "moon") {
    disc(ctx, x, cy, w * 0.27, emblemColour);
    disc(ctx, x + w * 0.13, cy - w * 0.08, w * 0.23, clothColour);
  } else if (emblem === "key") {
    ctx.strokeStyle = emblemColour; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x - w * 0.12, cy - w * 0.1, w * 0.16, 0, Math.PI * 2); ctx.stroke();
    strokeLine(ctx, x - w * 0.02, cy, x + w * 0.26, cy + w * 0.26, emblemColour, 4);
    strokeLine(ctx, x + w * 0.16, cy + w * 0.16, x + w * 0.26, cy + w * 0.08, emblemColour, 4);
  } else {
    ctx.strokeStyle = emblemColour; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (const dy of [-8, 4]) {
      ctx.beginPath();
      ctx.moveTo(x - w * 0.3, cy + dy);
      ctx.quadraticCurveTo(x - w * 0.12, cy + dy - 9, x, cy + dy);
      ctx.quadraticCurveTo(x + w * 0.14, cy + dy + 9, x + w * 0.3, cy + dy);
      ctx.stroke();
    }
  }
}

/** Fireflies / dust motes drifting on seeded paths. */
export function driftingMotes(ctx, seed, count, t, colour = "#ffe9a8", area = [0, 60, SCENE_W, 420]) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const bx = area[0] + rng() * area[2], by = area[1] + rng() * area[3];
    const ph = rng() * Math.PI * 2, sp = 0.25 + rng() * 0.5;
    const x = bx + Math.sin(t * sp + ph) * 16;
    const y = by + Math.cos(t * sp * 0.8 + ph) * 11;
    const a = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + ph * 3));
    ctx.save(); ctx.globalAlpha = a;
    glowDisc(ctx, x, y, 8, colour, 0.7);
    disc(ctx, x, y, 1.8, "#fff6d8");
    ctx.restore();
  }
}

/** Water surface shimmer: short bright dashes on seeded rows. */
export function waterShimmer(ctx, seed, yTop, yBottom, t, colour = "rgba(190,235,255,0.75)") {
  const rng = makeRng(seed);
  ctx.strokeStyle = colour; ctx.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const y = yTop + rng() * (yBottom - yTop);
    const x = rng() * SCENE_W;
    const w = 12 + rng() * 34;
    const drift = Math.sin(t * 0.9 + i * 1.3) * 7;
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 2.1));
    ctx.lineWidth = 2 + rng() * 1.6;
    ctx.beginPath(); ctx.moveTo(x + drift, y); ctx.lineTo(x + drift + w, y); ctx.stroke();
    ctx.restore();
  }
}

/** Darkened painted frame + vignette that finishes every scene. */
export function sceneVignette(ctx, colour = "rgba(10,6,24,0.55)") {
  const g = ctx.createRadialGradient(300, 250, 210, 300, 260, 470);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}
