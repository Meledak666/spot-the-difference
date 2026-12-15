// scenes.js — the six illustrated chapters of MIRRORFALL and their
// 48 named differences ("cracks"). Each painter receives the set S of
// active alterations: the ORIGINAL panel paints with an empty set, the
// MIRROR panel with the chapter's difference ids (or a seeded subset in
// Daily / Shuffle modes). Animation time t is shared, so both worlds
// breathe identically and only the cracks diverge.

import {
  SCENE_W, SCENE_H, makeRng, lerp, skyGradient, glowDisc, disc, ellipse,
  roundedRect, polygon, strokeLine, starShape, starField, moonDisc,
  ridgeSilhouette, cloudBank, paperLantern, clockworkGear, pottedPlant,
  sittingCat, butterfly, festoonLights, archedWindow, emblemBanner,
  driftingMotes, waterShimmer, sceneVignette,
} from "./art.js";

const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ */
/* Chapter 1 — The Clockwork Conservatory (teal & gold dusk)           */
/* ------------------------------------------------------------------ */

function paintConservatory(ctx, t, S) {
  skyGradient(ctx, [[0, "#0d2b3e"], [0.45, "#14505a"], [0.75, "#1d7a6e"], [1, "#2a9d7a"]]);
  starField(ctx, 11, 90, t, 240);
  // Crack: the moon is a crescent here, full in the mirror.
  moonDisc(ctx, 492, 80, 30, S.has("moon-phase") ? 1 : 0.12, "#ffe9b8", "#123a4c");
  cloudBank(ctx, 150 + Math.sin(t * 0.05) * 8, 74, 0.9, "#bfe8dd", 0.35);
  cloudBank(ctx, 360, 52, 0.65, "#bfe8dd", 0.28);

  // Glass dome ribs over the whole scene.
  ctx.save();
  ctx.strokeStyle = "rgba(190,240,225,0.30)"; ctx.lineWidth = 3;
  for (const rx of [150, 240, 330, 420]) {
    ctx.beginPath(); ctx.ellipse(300, 470, rx, 430, 0, Math.PI, TAU); ctx.stroke();
  }
  for (const ry of [120, 210, 300]) {
    ctx.beginPath(); ctx.ellipse(300, 470, 470, ry + 160, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  ctx.restore();
  disc(ctx, 300, 42, 9, "#e8b34b");
  starShape(ctx, 300, 42, 15, "#ffd76a");

  ridgeSilhouette(ctx, 21, 372, 90, "#0f3d42", 11);
  // Back wall with arched windows.
  roundedRect(ctx, 56, 300, 488, 128, 10, "#123f3a");
  roundedRect(ctx, 56, 300, 488, 14, 6, "#e8b34b");
  archedWindow(ctx, 140, 364, 52, 86, true, "#0b2c2c");
  archedWindow(ctx, 238, 364, 52, 86, true, "#0b2c2c");
  archedWindow(ctx, 336, 364, 52, 86, true, "#0b2c2c");
  // Crack: this window is lit here, dark in the mirror.
  archedWindow(ctx, 434, 364, 52, 86, !S.has("window-dark"), "#0b2c2c");

  // Turning clockwork in the rafters.
  clockworkGear(ctx, 196, 168, 44, 12, "#c9973f", t, 0.22, "#14505a");
  clockworkGear(ctx, 262, 128, 28, 10, "#e8b34b", t, -0.34, "#17565e");
  clockworkGear(ctx, 150, 232, 24, 9, "#a87c33", t, -0.28, "#14505a");
  // Tower clock between the gears.
  disc(ctx, 356, 176, 36, "#f4e3bb");
  ctx.strokeStyle = "#8a6428"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(356, 176, 36, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    disc(ctx, 356 + Math.cos(a) * 29, 176 + Math.sin(a) * 29, 2.2, "#8a6428");
  }
  strokeLine(ctx, 356, 176, 356 + 15, 176 - 13, "#3a2c14", 4.5);
  strokeLine(ctx, 356, 176, 356 - 4, 176 - 24, "#3a2c14", 3.5);
  disc(ctx, 356, 176, 4, "#c94f4f");

  // Crack: banner emblem is a star here, a moon in the mirror.
  emblemBanner(ctx, 86, 128, 56, 96, "#7a2e4d", S.has("banner-emblem") ? "moon" : "star");
  emblemBanner(ctx, 300, 236, 44, 72, "#14505a", "wave", "#bfe8dd");

  // Crack: the hanging lantern burns here, unlit in the mirror.
  paperLantern(ctx, 516, 216, 24, "#ff8c5a", !S.has("lantern-dark"), t, 3);
  paperLantern(ctx, 64, 300, 17, "#ffd76a", true, t, 5);

  // Terrace floor with chequered tiles.
  polygon(ctx, [[0, 428], [600, 428], [600, 520], [0, 520]], "#0d3330");
  const rng = makeRng(31);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 12; col++) {
      if ((row + col) % 2 === 0) {
        ctx.save(); ctx.globalAlpha = 0.16 + rng() * 0.08;
        ctx.fillStyle = "#bfe8dd";
        ctx.fillRect(col * 50 + row * 6 - 12, 432 + row * 22, 46, 18);
        ctx.restore();
      }
    }
  }
  glowDisc(ctx, 300, 470, 240, "rgba(255,205,110,0.5)", 0.22);

  // Crack: roses bloom pink here, violet in the mirror.
  pottedPlant(ctx, 104, 452, 1.15, "#2e9d6e", S.has("rose-colour") ? "#9d6bff" : "#ff6b9d", "#a85b3c", true);
  pottedPlant(ctx, 540, 462, 0.95, "#27ae7d", "#ffd76a", "#7a4a8c");
  pottedPlant(ctx, 392, 470, 0.8, "#2e9d6e", null, "#a85b3c");

  // The archivist's cat on its pedestal.
  roundedRect(ctx, 206, 452, 74, 52, 6, "#17565e");
  roundedRect(ctx, 198, 442, 90, 14, 5, "#e8b34b");
  // Crack: collar is crimson here, teal in the mirror.
  sittingCat(ctx, 240, 446, 1.05, "#241a33", S.has("cat-collar") ? "#2ec4b6" : "#e63950", t);

  // Brass telescope on a tripod. Crack: it aims the other way in the mirror.
  const aim = S.has("telescope-aim") ? 0.42 : -1;
  strokeLine(ctx, 462, 446, 438, 496, "#5a3d1e", 6);
  strokeLine(ctx, 462, 446, 486, 496, "#5a3d1e", 6);
  strokeLine(ctx, 462, 446, 462, 498, "#5a3d1e", 6);
  ctx.save();
  ctx.translate(462, 438); ctx.rotate(aim * 0.62);
  roundedRect(ctx, -52, -11, 104, 22, 10, "#c9973f");
  roundedRect(ctx, 30, -14, 26, 28, 8, "#e8b34b");
  roundedRect(ctx, -62, -8, 16, 16, 6, "#8a6428");
  disc(ctx, 56, 0, 9, "#bfe8ff");
  ctx.restore();
  disc(ctx, 462, 446, 8, "#8a6428");

  // Butterflies. Crack: a second one joins in the mirror.
  butterfly(ctx, 356, 296, 1.0, "#ffb84d", t, 1);
  if (S.has("butterfly-extra")) butterfly(ctx, 178, 262, 0.95, "#7ae0c3", t, 4);

  // Foreground leaves framing the corners.
  for (const [lx, ly, flip] of [[8, 520, 1], [592, 520, -1], [4, 120, 1]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.scale(flip, 1);
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, 26 + i * 9, -14 - i * 22, 30 - i * 3, 11, i % 2 ? "#0f4d3a" : "#14604a", -0.7 + i * 0.22);
    }
    ctx.restore();
  }
  driftingMotes(ctx, 41, 26, t, "#ffe9a8", [30, 90, 540, 360]);
  sceneVignette(ctx);
}

const CONSERVATORY_DIFFS = [
  { id: "moon-phase", x: 492, y: 80, r: 36, type: "shape", name: "The moon filled itself in", lore: "In the mirror the crescent remembers being whole. The archivist writes: do not trust a sky that heals overnight." },
  { id: "banner-emblem", x: 86, y: 168, r: 34, type: "symbol", name: "The banner changed its oath", lore: "A star for the gardeners, a moon for the night shift. Someone re-swore the conservatory while nobody watched." },
  { id: "lantern-dark", x: 516, y: 216, r: 32, type: "missing", name: "The lantern lost its flame", lore: "The paper is warm, the wick is dry, and the light is simply elsewhere. Classic mirror theft." },
  { id: "window-dark", x: 434, y: 364, r: 36, type: "missing", name: "A window went dark", lore: "Three windows keep their evening promise. The fourth has started keeping secrets instead." },
  { id: "butterfly-extra", x: 178, y: 262, r: 30, type: "extra", name: "A second butterfly arrived", lore: "One butterfly is weather. Two, appearing from nowhere, is a signature." },
  { id: "rose-colour", x: 104, y: 408, r: 38, type: "colour", name: "The roses turned violet", lore: "Pink in the morning ledger, violet in the mirror. The bees have filed a formal complaint." },
  { id: "cat-collar", x: 238, y: 410, r: 34, type: "colour", name: "The cat changed collars", lore: "Crimson on Mondays, teal in mirrors. The cat, questioned, said nothing at all." },
  { id: "telescope-aim", x: 462, y: 422, r: 42, type: "direction", name: "The telescope swung round", lore: "It was watching the comet. In the mirror it watches the door, as if expecting someone." },
];

/* ------------------------------------------------------------------ */
/* Chapter 2 — The Lantern Night Market (magenta & tangerine)          */
/* ------------------------------------------------------------------ */

function marketStall(ctx, x, y, w, awningA, awningB, goodsColours, seed) {
  // Counter and posts.
  roundedRect(ctx, x - w / 2, y, w, 58, 5, "#4a2438");
  roundedRect(ctx, x - w / 2 - 4, y - 8, w + 8, 12, 4, "#6e3450");
  strokeLine(ctx, x - w / 2 + 6, y - 78, x - w / 2 + 6, y, "#33182a", 6);
  strokeLine(ctx, x + w / 2 - 6, y - 78, x + w / 2 - 6, y, "#33182a", 6);
  // Striped scalloped awning.
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - w / 2 - 12 + (i * (w + 24)) / stripes;
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    ctx.beginPath();
    ctx.moveTo(sx, y - 104);
    ctx.lineTo(sx + (w + 24) / stripes, y - 104);
    ctx.lineTo(sx + (w + 24) / stripes - 4, y - 72);
    ctx.arc(sx + (w + 24) / stripes / 2 - 2, y - 72, (w + 24) / stripes / 2 - 2, 0, Math.PI);
    ctx.lineTo(sx + 4, y - 72);
    ctx.closePath(); ctx.fill();
  }
  // Goods: glowing jars, fruit piles, folded cloth.
  const rng = makeRng(seed);
  for (let i = 0; i < 6; i++) {
    const gx = x - w / 2 + 18 + i * ((w - 30) / 5);
    const c = goodsColours[i % goodsColours.length];
    if (i % 3 === 0) {
      glowDisc(ctx, gx, y - 24, 17, c, 0.55);
      roundedRect(ctx, gx - 8, y - 36, 16, 26, 5, c);
      roundedRect(ctx, gx - 5, y - 42, 10, 7, 2, "#33182a");
    } else if (i % 3 === 1) {
      disc(ctx, gx - 8, y - 16, 9, c); disc(ctx, gx + 8, y - 16, 9, c);
      disc(ctx, gx, y - 28, 9, c);
      ellipse(ctx, gx, y - 39, 6, 3.4, "#3fae6a", -0.5);
    } else {
      roundedRect(ctx, gx - 13, y - 30 + rng() * 4, 26, 9, 3, c);
      roundedRect(ctx, gx - 11, y - 21, 22, 8, 3, goodsColours[(i + 1) % goodsColours.length]);
    }
  }
}

function paintNightMarket(ctx, t, S) {
  skyGradient(ctx, [[0, "#1d0f38"], [0.42, "#4a1a5e"], [0.72, "#93316b"], [1, "#e86a4e"]]);
  starField(ctx, 51, 70, t, 190);
  moonDisc(ctx, 84, 66, 21, 0.3, "#ffe9b8", "#2c1450");
  cloudBank(ctx, 430, 60, 0.8, "#ffb8a8", 0.3);
  // Rooftop silhouettes with lit windows.
  ridgeSilhouette(ctx, 61, 300, 120, "#3d1c63", 8);
  const rng = makeRng(67);
  for (let i = 0; i < 26; i++) {
    const wx = 20 + rng() * 560, wy = 238 + rng() * 56;
    ctx.save(); ctx.globalAlpha = 0.55 + rng() * 0.45;
    roundedRect(ctx, wx, wy, 9, 12, 2, rng() > 0.3 ? "#ffd98c" : "#7ae0c3");
    ctx.restore();
  }
  // Crack: the roof cat is gone in the mirror.
  if (!S.has("roof-cat-gone")) sittingCat(ctx, 392, 214, 0.72, "#180c2c", "#ffd76a", t);

  // Festoon lights. Crack: one bulb burns the wrong colour in the mirror.
  festoonLights(ctx, -6, 118, 306, 92, 34, 11, t, S.has("bulb-colour") ? 4 : -1, "#5cff8f");
  festoonLights(ctx, 300, 92, 606, 126, 36, 11, t, -1);
  festoonLights(ctx, -6, 196, 606, 176, 26, 15, t);

  // Hanging lanterns. Crack: an extra lantern appears in the mirror.
  paperLantern(ctx, 150, 168, 20, "#ff5d7a", true, t, 2);
  paperLantern(ctx, 452, 158, 17, "#ffb84d", true, t, 6);
  if (S.has("lantern-extra")) paperLantern(ctx, 528, 196, 19, "#7ae0c3", true, t, 8);

  // Three stalls. Crack: the middle awning changes its stripes.
  marketStall(ctx, 116, 356, 168, "#ff5d7a", "#ffe3ec", ["#ffd76a", "#ff8c5a", "#7ae0c3"], 71);
  marketStall(ctx, 306, 368, 182, S.has("awning-colour") ? "#ff9d2e" : "#12b5a5", "#fff3d6", ["#ff7ab0", "#8ecbff", "#ffd76a"], 73);
  marketStall(ctx, 492, 356, 164, "#7a4ae0", "#e3d6ff", ["#5cff8f", "#ffb84d", "#ff5d7a"], 79);

  // Fish sign over the right stall. Crack: it changes colour in the mirror.
  const fishColour = S.has("fish-sign") ? "#2ec4b6" : "#ff9d2e";
  strokeLine(ctx, 452, 252, 452, 272, "#33182a", 4);
  ctx.save(); ctx.translate(452, 288);
  ellipse(ctx, 0, 0, 34, 16, fishColour);
  polygon(ctx, [[30, 0], [50, -15], [50, 15]], fishColour);
  disc(ctx, -20, -3, 4, "#33182a");
  ctx.strokeStyle = "rgba(51,24,42,0.6)"; ctx.lineWidth = 2.4;
  for (const fx of [-6, 6, 17]) {
    ctx.beginPath(); ctx.arc(fx, 0, 10, -1.1, 1.1); ctx.stroke();
  }
  ctx.restore();
  glowDisc(ctx, 452, 288, 52, fishColour, 0.3);

  // Warm glow spilling from each stall onto the cobbles.
  glowDisc(ctx, 116, 392, 105, "rgba(255,140,90,0.85)", 0.32);
  glowDisc(ctx, 306, 404, 115, "rgba(255,190,110,0.85)", 0.34);
  glowDisc(ctx, 492, 392, 105, "rgba(200,140,255,0.85)", 0.3);

  // Canal foreground with a moored boat.
  skyGradient(ctx, [[0, "#5e2150"], [1, "#1d0f38"]], 0, 424, 600, 96);
  // Lantern reflections streaking down the canal.
  for (const [rx, rc] of [[116, "#ff8c5a"], [220, "#ffd76a"], [306, "#ffb84d"], [404, "#ff7ab0"], [492, "#c9a8ff"], [552, "#7ae0c3"]]) {
    ctx.save();
    ctx.globalAlpha = 0.34 + 0.12 * Math.sin(t * 2.2 + rx);
    skyGradient(ctx, [[0, rc], [1, "rgba(0,0,0,0)"]], rx - 7, 428, 14, 82);
    ctx.restore();
  }
  waterShimmer(ctx, 83, 432, 512, t, "rgba(255,190,150,0.8)");
  const bob = Math.sin(t * 1.3) * 3;
  ctx.save(); ctx.translate(158, 466 + bob);
  polygon(ctx, [[-72, 0], [72, 0], [48, 26], [-48, 26]], "#6e3450");
  roundedRect(ctx, -76, -8, 152, 10, 4, "#93316b");
  strokeLine(ctx, 0, -6, 0, -86, "#33182a", 5);
  // Crack: the sail's emblem is a star here, a wave in the mirror.
  polygon(ctx, [[4, -84], [4, -12], [58, -12]], "#fff3d6");
  if (S.has("sail-emblem")) {
    ctx.strokeStyle = "#e86a4e"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (const dy of [-46, -32]) {
      ctx.beginPath();
      ctx.moveTo(12, dy);
      ctx.quadraticCurveTo(24, dy - 9, 34, dy);
      ctx.quadraticCurveTo(44, dy + 9, 52, dy);
      ctx.stroke();
    }
  } else {
    starShape(ctx, 26, -42, 15, "#e86a4e");
  }
  polygon(ctx, [[-4, -78], [-4, -14], [-42, -14]], "#ffd9c9");
  paperLantern(ctx, -58, -34, 12, "#ffd76a", true, t, 9);
  ctx.restore();

  // Crates by the canal. Crack: the stack loses a crate in the mirror.
  const crate = (x, y, c) => {
    roundedRect(ctx, x, y, 44, 34, 4, c);
    ctx.strokeStyle = "rgba(40,18,10,0.55)"; ctx.lineWidth = 2.4;
    ctx.strokeRect(x + 4, y + 4, 36, 26);
    strokeLine(ctx, x + 4, y + 4, x + 40, y + 30, "rgba(40,18,10,0.4)", 2);
  };
  crate(36, 452, "#a85b3c"); crate(84, 452, "#8a4a30");
  if (!S.has("crate-missing")) crate(60, 418, "#c47a4a");
  disc(ctx, 70, 446, 8, "#ff8c5a"); disc(ctx, 88, 448, 7, "#ffd76a");

  // Parasol by the right stall. Crack: its pattern vanishes in the mirror.
  ctx.save(); ctx.translate(536, 448);
  strokeLine(ctx, 0, 0, 6, -78, "#33182a", 5);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI, a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = S.has("parasol-pattern") ? "#e63950" : (i % 2 === 0 ? "#e63950" : "#fff3d6");
    ctx.beginPath();
    ctx.moveTo(6, -78);
    ctx.arc(6, -78, 52, a1, a2);
    ctx.closePath(); ctx.fill();
  }
  disc(ctx, 6, -132, 5, "#ffd76a");
  ctx.restore();

  driftingMotes(ctx, 89, 20, t, "#ffc9a8", [20, 120, 560, 320]);
  sceneVignette(ctx, "rgba(16,4,28,0.6)");
}

const NIGHT_MARKET_DIFFS = [
  { id: "bulb-colour", x: 128, y: 128, r: 30, type: "colour", name: "One bulb burns green", lore: "Eleven bulbs keep the market's warm promise. One has started telling the truth in green." },
  { id: "roof-cat-gone", x: 392, y: 196, r: 32, type: "missing", name: "The roof cat vanished", lore: "She supervises the market from the tiles every night. In the mirror, the tiles supervise themselves." },
  { id: "lantern-extra", x: 528, y: 196, r: 32, type: "extra", name: "An extra lantern hangs here", lore: "Nobody hung it, nobody lit it, and yet it glows like it has always belonged. It has not." },
  { id: "awning-colour", x: 306, y: 282, r: 44, type: "colour", name: "The awning changed stripes", lore: "Teal for the spice seller, tangerine in the mirror. The spices deny everything." },
  { id: "fish-sign", x: 452, y: 288, r: 40, type: "colour", name: "The fish sign turned teal", lore: "The sign painter swears by orange. The mirror swears by teal. The fish swears by nothing." },
  { id: "sail-emblem", x: 184, y: 424, r: 40, type: "symbol", name: "The sail forgot its star", lore: "A star to steer by, replaced with waves. The boat now navigates by optimism." },
  { id: "crate-missing", x: 82, y: 436, r: 36, type: "count", name: "A crate is missing", lore: "Three crates of lantern oil left the dock. Two arrived in the mirror. The third is the story." },
  { id: "parasol-pattern", x: 542, y: 392, r: 40, type: "pattern", name: "The parasol lost its stripes", lore: "Stripes are how the parasol says 'shade, but festive'. The mirror prefers its shade plain." },
];

/* ------------------------------------------------------------------ */
/* Chapter 3 — The Sunken Library (abyss blue & candle gold)           */
/* ------------------------------------------------------------------ */

function bookShelf(ctx, x, y, w, rows, seed, accentRow = -1, accentColour = "#ff5d7a") {
  roundedRect(ctx, x, y, w, rows * 62 + 16, 6, "#1a2c4a");
  const palette = ["#c94f4f", "#e8b34b", "#2ec4b6", "#7a4ae0", "#ff8c5a", "#3fae6a", "#8ecbff", "#ff7ab0"];
  const rng = makeRng(seed);
  for (let row = 0; row < rows; row++) {
    const shelfY = y + 12 + row * 62;
    let bx = x + 10;
    while (bx < x + w - 22) {
      const bw = 11 + rng() * 9, bh = 38 + rng() * 12;
      const colour = row === accentRow ? accentColour : palette[Math.floor(rng() * palette.length)];
      roundedRect(ctx, bx, shelfY + 48 - bh, bw, bh, 2, colour);
      ctx.save(); ctx.globalAlpha = 0.5;
      roundedRect(ctx, bx + 2, shelfY + 52 - bh, bw - 4, 4, 1, "#fff3d6");
      ctx.restore();
      bx += bw + 2.5;
      if (rng() > 0.92) bx += 14;
    }
    roundedRect(ctx, x + 4, shelfY + 48, w - 8, 7, 3, "#2c4470");
  }
}

function jellyfish(ctx, x, y, scale, colour, t, seed = 0) {
  const bob = Math.sin(t * 1.1 + seed * 2.4) * 7;
  ctx.save(); ctx.translate(x, y + bob);
  glowDisc(ctx, 0, 0, 44 * scale, colour, 0.4);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(0, 0, 22 * scale, Math.PI, 0);
  ctx.quadraticCurveTo(22 * scale, 12 * scale, 12 * scale, 10 * scale);
  ctx.quadraticCurveTo(6 * scale, 16 * scale, 0, 10 * scale);
  ctx.quadraticCurveTo(-6 * scale, 16 * scale, -12 * scale, 10 * scale);
  ctx.quadraticCurveTo(-22 * scale, 12 * scale, -22 * scale, 0);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.55;
  ellipse(ctx, -7 * scale, -9 * scale, 8 * scale, 5 * scale, "#ffffff", -0.4);
  ctx.restore();
  ctx.strokeStyle = colour; ctx.lineWidth = 2.6 * scale; ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(t * 2 + seed + i) * 5 * scale;
    ctx.beginPath();
    ctx.moveTo(i * 8 * scale, 10 * scale);
    ctx.quadraticCurveTo(i * 8 * scale + sway, 30 * scale, i * 7 * scale - sway, 48 * scale);
    ctx.stroke();
  }
  ctx.restore();
}

function paintSunkenLibrary(ctx, t, S) {
  skyGradient(ctx, [[0, "#061a38"], [0.5, "#0a2c56"], [1, "#0e4470"]]);
  // God rays from the surface far above.
  ctx.save();
  for (let i = 0; i < 5; i++) {
    ctx.globalAlpha = 0.05 + 0.02 * Math.sin(t * 0.7 + i * 1.9);
    polygon(ctx, [[60 + i * 120, 0], [130 + i * 120, 0], [210 + i * 120, 520], [90 + i * 120, 520]], "#bfe8ff");
  }
  ctx.restore();
  // Rising bubbles.
  const rng = makeRng(97);
  for (let i = 0; i < 34; i++) {
    const bx = rng() * 600, speed = 12 + rng() * 22, r = 1.6 + rng() * 3.6;
    const by = 520 - ((rng() * 560 + t * speed) % 560);
    ctx.save(); ctx.globalAlpha = 0.35 + rng() * 0.4;
    ctx.strokeStyle = "#bfe8ff"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(bx + Math.sin(t + i) * 4, by, r, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  // The great round window. Crack: the whale is gone in the mirror.
  glowDisc(ctx, 300, 168, 150, "rgba(120,200,255,0.8)", 0.35);
  disc(ctx, 300, 168, 104, "#123f6e");
  disc(ctx, 300, 168, 96, "#1a5a8c");
  waterShimmer(ctx, 101, 110, 230, t, "rgba(190,235,255,0.6)");
  if (!S.has("whale-gone")) {
    ctx.save();
    ctx.translate(300 + Math.sin(t * 0.24) * 16, 168 + Math.sin(t * 0.5) * 4);
    ellipse(ctx, 0, 0, 62, 21, "#0a2c4c");
    polygon(ctx, [[56, -2], [88, -22], [86, 12]], "#0a2c4c");
    polygon(ctx, [[-8, 16], [10, 34], [22, 14]], "#0a2c4c");
    disc(ctx, -44, -4, 3.4, "#bfe8ff");
    ctx.strokeStyle = "rgba(191,232,255,0.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-30, 6, 16, 0.3, 1.7); ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(300, 168, 104, 0, TAU); ctx.stroke();
  ctx.lineWidth = 4;
  strokeLine(ctx, 300, 64, 300, 272, "#c9973f", 4);
  strokeLine(ctx, 196, 168, 404, 168, "#c9973f", 4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    disc(ctx, 300 + Math.cos(a) * 104, 168 + Math.sin(a) * 104, 5, "#e8b34b");
  }

  // Jellyfish drift. Crack: a fourth joins in the mirror.
  jellyfish(ctx, 96, 104, 0.9, "rgba(255,122,176,0.9)", t, 1);
  jellyfish(ctx, 508, 210, 0.75, "rgba(122,224,195,0.9)", t, 3);
  jellyfish(ctx, 428, 84, 0.6, "rgba(142,203,255,0.9)", t, 5);
  if (S.has("jelly-extra")) jellyfish(ctx, 478, 120, 0.85, "rgba(255,183,77,0.92)", t, 7);

  // Small fish silhouettes cruising the stacks (identical in both panels).
  for (const [fx, fy, fs, ph] of [[210, 330, 0.8, 0], [404, 356, 0.65, 2.2], [250, 96, 0.55, 4.1]]) {
    const swim = Math.sin(t * 0.7 + ph) * 14;
    ctx.save(); ctx.translate(fx + swim, fy + Math.sin(t * 1.6 + ph) * 4); ctx.scale(fs, fs);
    ctx.globalAlpha = 0.75;
    ellipse(ctx, 0, 0, 17, 8, "#7ab8d9");
    polygon(ctx, [[14, 0], [27, -9], [27, 9]], "#7ab8d9");
    disc(ctx, -9, -2, 2.2, "#0a2c56");
    ctx.restore();
  }
  // Shelves. Crack: one shelf-row of spines changes colour in the mirror.
  bookShelf(ctx, 26, 196, 148, 3, 103, S.has("spines-colour") ? 1 : -1, "#5cff8f");
  bookShelf(ctx, 426, 268, 148, 2, 107);
  // Rolling ladder. Crack: it stands shifted in the mirror.
  const ladderX = S.has("ladder-shift") ? 216 : 188;
  ctx.save(); ctx.translate(ladderX, 0); ctx.rotate(0.1);
  strokeLine(ctx, 0, 238, 0, 452, "#8a6428", 6);
  strokeLine(ctx, 34, 238, 34, 452, "#8a6428", 6);
  for (let i = 0; i < 6; i++) strokeLine(ctx, 0, 262 + i * 34, 34, 262 + i * 34, "#c9973f", 5);
  ctx.restore();

  // Porthole with a visiting fish. Crack: the fish is gone in the mirror.
  disc(ctx, 512, 300, 34, "#123f6e");
  if (!S.has("porthole-fish")) {
    ctx.save(); ctx.translate(512 + Math.sin(t * 1.4) * 5, 300);
    ellipse(ctx, 0, 0, 19, 10, "#ffb84d");
    polygon(ctx, [[16, 0], [30, -10], [30, 10]], "#ff8c5a");
    disc(ctx, -11, -2, 2.6, "#123f6e");
    ctx.restore();
  }
  ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(512, 300, 34, 0, TAU); ctx.stroke();

  // Reading desk: open book, candle, hourglass.
  roundedRect(ctx, 196, 452, 208, 16, 5, "#4a3220");
  strokeLine(ctx, 216, 468, 210, 512, "#33220f", 8);
  strokeLine(ctx, 384, 468, 390, 512, "#33220f", 8);
  polygon(ctx, [[238, 452], [288, 440], [288, 420], [238, 430]], "#f4e3bb");
  polygon(ctx, [[338, 452], [288, 440], [288, 420], [338, 430]], "#e8d5a8");
  // Crack: the book's emblem is a star here, a moon in the mirror.
  if (S.has("book-emblem")) {
    disc(ctx, 264, 436, 8, "#7a4ae0");
    disc(ctx, 268, 433, 7, "#f4e3bb");
  } else {
    starShape(ctx, 264, 436, 9, "#c94f4f");
  }
  ctx.strokeStyle = "rgba(90,60,30,0.6)"; ctx.lineWidth = 1.6;
  for (const dy of [0, 6]) {
    strokeLine(ctx, 298, 430 + dy, 328, 438 + dy, "rgba(90,60,30,0.6)", 1.6);
  }
  // Crack: the candle burns here, snuffed in the mirror.
  roundedRect(ctx, 356, 420, 13, 32, 3, "#f4e3bb");
  if (!S.has("candle-dark")) {
    const flicker = 0.85 + 0.15 * Math.sin(t * 9);
    glowDisc(ctx, 362, 408, 40, "rgba(255,180,80,0.9)", 0.55 * flicker);
    ellipse(ctx, 362, 408, 5.5, 10 * flicker, "#ffb84d");
    ellipse(ctx, 362, 411, 2.6, 5.5, "#fff3d6");
  } else {
    ctx.strokeStyle = "rgba(200,220,240,0.7)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(362, 418);
    ctx.quadraticCurveTo(368, 406, 362, 396);
    ctx.stroke();
  }
  // Hourglass. Crack: its sand has run through in the mirror.
  ctx.save(); ctx.translate(404, 428);
  roundedRect(ctx, -15, -26, 30, 6, 3, "#8a6428");
  roundedRect(ctx, -15, 20, 30, 6, 3, "#8a6428");
  polygon(ctx, [[-12, -20], [12, -20], [3, 0], [-3, 0]], "rgba(191,232,255,0.35)");
  polygon(ctx, [[-3, 0], [3, 0], [12, 20], [-12, 20]], "rgba(191,232,255,0.35)");
  if (S.has("hourglass-sand")) {
    polygon(ctx, [[-10, 20], [10, 20], [0, 4]], "#ffd76a");
  } else {
    polygon(ctx, [[-10, -20], [10, -20], [0, -4]], "#ffd76a");
    strokeLine(ctx, 0, -2, 0, 14, "#ffd76a", 2);
    ellipse(ctx, 0, 18, 7, 3, "#ffd76a");
  }
  ctx.restore();

  // Coral garden framing the desk.
  const coral = "#ff6b9d";
  ctx.strokeStyle = coral; ctx.lineWidth = 7; ctx.lineCap = "round";
  const branch = (x, y, a, len, w) => {
    if (len < 12) { disc(ctx, x, y, 4.5, coral); return; }
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
    branch(ex, ey, a - 0.45, len * 0.72, w * 0.75);
    branch(ex, ey, a + 0.4, len * 0.72, w * 0.75);
  };
  branch(84, 512, -Math.PI / 2, 42, 8);
  branch(540, 514, -Math.PI / 2 + 0.2, 34, 7);
  ellipse(ctx, 150, 506, 34, 13, "#1a4a6e");
  ellipse(ctx, 452, 508, 42, 14, "#1a4a6e");
  starShape(ctx, 150, 498, 11, "#ffb84d", 0.4);
  driftingMotes(ctx, 109, 18, t, "#bfe8ff", [20, 60, 560, 400]);
  sceneVignette(ctx, "rgba(2,10,28,0.62)");
}

const SUNKEN_LIBRARY_DIFFS = [
  { id: "whale-gone", x: 300, y: 168, r: 52, type: "missing", name: "The whale swam away", lore: "She reads over the archivist's shoulder every evening. In the mirror the window is only water." },
  { id: "jelly-extra", x: 478, y: 128, r: 36, type: "extra", name: "A fourth jellyfish glows", lore: "Three lanterns of the deep, and suddenly a fourth, amber and uninvited." },
  { id: "spines-colour", x: 100, y: 292, r: 44, type: "colour", name: "A shelf of spines turned green", lore: "The whole row re-bound itself overnight. The catalogue insists it was always so. It was not." },
  { id: "ladder-shift", x: 202, y: 346, r: 40, type: "moved", name: "The ladder rolled aside", lore: "Ladders in this library roll only for readers. In the mirror it rolled for someone else." },
  { id: "porthole-fish", x: 512, y: 300, r: 38, type: "missing", name: "The porthole fish left", lore: "He visits at candle-lighting to check the chapter. Tonight the porthole is empty." },
  { id: "book-emblem", x: 264, y: 436, r: 30, type: "symbol", name: "The book changed its mark", lore: "A star for the first edition, a moon for the mirror's. The text, rudely, is identical." },
  { id: "candle-dark", x: 362, y: 416, r: 32, type: "missing", name: "The candle was snuffed", lore: "Warm wax, thin smoke, no flame. Whatever reads here prefers the dark." },
  { id: "hourglass-sand", x: 404, y: 428, r: 32, type: "state", name: "The hourglass ran out", lore: "In the mirror the sand has already fallen. Somewhere, a deadline quietly passed." },
];

/* ------------------------------------------------------------------ */
/* Chapter 4 — The Alpine Sky-Train (violet dawn & snow)              */
/* ------------------------------------------------------------------ */

function pineTree(ctx, x, y, scale, colour = "#1d4a3a", snow = "#eaf6ff") {
  const s = scale;
  roundedRect(ctx, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 2, "#4a3220");
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (34 + i * 26) * s;
    polygon(ctx, [[x - w / 2, top + 30 * s], [x + w / 2, top + 30 * s], [x, top]], colour);
    polygon(ctx, [[x - w * 0.22, top + 14 * s], [x + w * 0.22, top + 14 * s], [x, top]], snow);
  }
}

function paintSkyTrain(ctx, t, S) {
  skyGradient(ctx, [[0, "#2c1a56"], [0.4, "#6e3a8c"], [0.68, "#e86a8c"], [1, "#ffb84d"]]);
  starField(ctx, 113, 46, t, 150);
  disc(ctx, 300, 330, 54, "#ffd98c");
  glowDisc(ctx, 300, 330, 150, "rgba(255,190,110,0.9)", 0.5);
  cloudBank(ctx, 120 + Math.sin(t * 0.06) * 10, 210, 0.85, "#ffd9e3", 0.75);
  cloudBank(ctx, 478, 168, 0.7, "#ffd9e3", 0.65);
  cloudBank(ctx, 330, 96, 0.55, "#e3d6ff", 0.5);

  // Peaks. Crack: the summit flag is gone in the mirror.
  polygon(ctx, [[-20, 400], [150, 190], [320, 400]], "#4a2c6e");
  polygon(ctx, [[110, 240], [150, 190], [192, 240], [168, 228], [150, 244], [132, 228]], "#eaf6ff");
  polygon(ctx, [[230, 400], [452, 150], [620, 400]], "#3a2260");
  polygon(ctx, [[404, 204], [452, 150], [502, 204], [476, 190], [452, 208], [428, 190]], "#eaf6ff");
  if (!S.has("summit-flag")) {
    strokeLine(ctx, 452, 150, 452, 116, "#241a33", 3.5);
    polygon(ctx, [[452, 116], [482, 124], [452, 134]], "#e63950");
  }
  ridgeSilhouette(ctx, 127, 430, 70, "#2c1a4a", 10);

  // Birds. Crack: one more joins the skein in the mirror.
  const bird = (x, y, s) => {
    const flap = Math.sin(t * 6 + x) * 4 * s;
    ctx.strokeStyle = "#241a33"; ctx.lineWidth = 2.6 * s; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 11 * s, y + flap);
    ctx.quadraticCurveTo(x - 4 * s, y - 5 * s, x, y);
    ctx.quadraticCurveTo(x + 4 * s, y - 5 * s, x + 11 * s, y + flap);
    ctx.stroke();
  };
  bird(356, 92, 1); bird(392, 76, 0.85); bird(326, 72, 0.75);
  if (S.has("bird-extra")) bird(424, 104, 0.95);

  // Hot-air balloon. Crack: its stripes change colour in the mirror.
  const balloonBob = Math.sin(t * 0.7) * 6;
  ctx.save(); ctx.translate(112, 128 + balloonBob);
  const stripeA = S.has("balloon-stripes") ? "#12b5a5" : "#e63950";
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : "#fff3d6";
    ctx.beginPath();
    ctx.ellipse(0, 0, 40 - Math.abs(i - 2) * 9, 46, 0, 0, TAU);
    ctx.save(); ctx.clip();
    ctx.fillRect(-40 + i * 16, -48, 16, 96);
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(36,26,51,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 46, 0, 0, TAU); ctx.stroke();
  strokeLine(ctx, -18, 40, -12, 64, "#4a3220", 2.4);
  strokeLine(ctx, 18, 40, 12, 64, "#4a3220", 2.4);
  roundedRect(ctx, -15, 64, 30, 20, 3, "#8a5a30");
  disc(ctx, 0, 58, 6, "#ffb84d");
  glowDisc(ctx, 0, 58, 20, "rgba(255,180,80,0.9)", 0.6);
  ctx.restore();

  // Viaduct arches and track.
  roundedRect(ctx, 0, 384, 600, 12, 4, "#241a33");
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = "#33224f"; ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(50 + i * 100, 452, 42, Math.PI, 0);
    ctx.stroke();
    roundedRect(ctx, 96 + i * 100, 396, 10, 124, 3, "#33224f");
  }
  polygon(ctx, [[0, 520], [0, 486], [600, 470], [600, 520]], "#1d1236");
  for (const [px, ps] of [[36, 0.9], [84, 0.7], [520, 1.0], [566, 0.75], [452, 0.65]]) {
    pineTree(ctx, px, 512, ps);
  }
  // Crack: the star topper on the tall pine is gone in the mirror.
  if (!S.has("pine-star")) starShape(ctx, 520, 418, 13, "#ffd76a");

  // The train: locomotive and two carriages, steam puffs rising.
  const trainY = 384;
  for (let i = 0; i < 5; i++) {
    const puff = ((t * 0.5 + i * 0.22) % 1);
    ctx.save(); ctx.globalAlpha = 0.55 * (1 - puff);
    disc(ctx, 128 - puff * 46, trainY - 86 - puff * 54, 9 + puff * 17, "#f4ecff");
    ctx.restore();
  }
  // Carriages first (behind), then the locomotive.
  const carriage = (x, colour, number, passenger) => {
    roundedRect(ctx, x, trainY - 62, 118, 52, 9, colour);
    roundedRect(ctx, x - 4, trainY - 72, 126, 14, 6, "#241a33");
    for (let i = 0; i < 3; i++) {
      const wx = x + 16 + i * 36;
      roundedRect(ctx, wx, trainY - 54, 26, 28, 5, "#ffd98c");
      if (passenger && i === 1) {
        disc(ctx, wx + 13, trainY - 42, 8, "#4a2c4a");
        ellipse(ctx, wx + 13, trainY - 28, 10, 7, "#4a2c4a");
      }
    }
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 21px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(number, x + 59, trainY - 14);
    disc(ctx, x + 24, trainY - 4, 11, "#180c2c");
    disc(ctx, x + 94, trainY - 4, 11, "#180c2c");
    disc(ctx, x + 24, trainY - 4, 4.5, "#c9973f");
    disc(ctx, x + 94, trainY - 4, 4.5, "#c9973f");
  };
  // Crack: a passenger sits in the middle window here, absent in the mirror.
  carriage(212, "#7a2e6e", "7", !S.has("passenger-gone"));
  // Crack: the rear carriage number changes in the mirror.
  carriage(342, "#14505a", S.has("carriage-number") ? "3" : "9", false);
  // Locomotive.
  roundedRect(ctx, 66, trainY - 56, 128, 46, 10, "#b03050");
  roundedRect(ctx, 150, trainY - 88, 48, 80, 8, "#8c2440");
  roundedRect(ctx, 160, trainY - 80, 28, 26, 5, "#ffd98c");
  polygon(ctx, [[66, trainY - 10], [40, trainY - 2], [66, trainY - 2]], "#5e1830");
  roundedRect(ctx, 96, trainY - 84, 20, 30, 4, "#241a33");
  disc(ctx, 106, trainY - 86, 13, "#33224f");
  disc(ctx, 76, trainY - 40, 9, "#ffd76a");
  glowDisc(ctx, 70, trainY - 40, 34, "rgba(255,215,106,0.9)", 0.55);
  disc(ctx, 96, trainY - 4, 15, "#180c2c");
  disc(ctx, 150, trainY - 4, 15, "#180c2c");
  disc(ctx, 182, trainY - 4, 11, "#180c2c");
  disc(ctx, 96, trainY - 4, 6, "#c9973f");
  disc(ctx, 150, trainY - 4, 6, "#c9973f");
  strokeLine(ctx, 194, trainY - 34, 212, trainY - 34, "#241a33", 5);
  strokeLine(ctx, 330, trainY - 34, 342, trainY - 34, "#241a33", 5);

  // Signal gantry. Crack: it shows green here, red in the mirror.
  strokeLine(ctx, 512, 384, 512, 292, "#241a33", 7);
  roundedRect(ctx, 494, 262, 36, 52, 8, "#180c2c");
  const signalRed = S.has("signal-colour");
  disc(ctx, 512, 278, 9, signalRed ? "#ff4d4d" : "#4a2438");
  disc(ctx, 512, 300, 9, signalRed ? "#1d3a2c" : "#3fe07a");
  glowDisc(ctx, 512, signalRed ? 278 : 300, 26, signalRed ? "rgba(255,77,77,0.9)" : "rgba(63,224,122,0.9)", 0.6);

  // Platform lamp. Crack: lit here, dark in the mirror.
  strokeLine(ctx, 84, 470, 84, 396, "#241a33", 6);
  if (!S.has("lamp-dark")) glowDisc(ctx, 84, 388, 44, "rgba(255,205,110,0.9)", 0.6);
  disc(ctx, 84, 388, 11, S.has("lamp-dark") ? "#4a3a56" : "#ffe9b8");
  ctx.strokeStyle = "#241a33"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(84, 388, 13, 0, TAU); ctx.stroke();
  polygon(ctx, [[68, 380], [100, 380], [84, 364]], "#241a33");

  driftingMotes(ctx, 131, 16, t, "#ffd9e3", [20, 80, 560, 340]);
  sceneVignette(ctx, "rgba(20,8,40,0.55)");
}

const SKY_TRAIN_DIFFS = [
  { id: "balloon-stripes", x: 112, y: 128, r: 46, type: "colour", name: "The balloon changed stripes", lore: "Crimson for the morning post, teal in the mirror. The post, presumably, is now delivered elsewhere." },
  { id: "summit-flag", x: 464, y: 126, r: 32, type: "missing", name: "The summit flag is gone", lore: "Someone climbed the mirror-peak and took the flag down. Or the wind there blows the other way." },
  { id: "bird-extra", x: 424, y: 104, r: 30, type: "extra", name: "A fourth bird joined", lore: "Three birds commute over the viaduct. In the mirror a fourth has started the same journey." },
  { id: "passenger-gone", x: 277, y: 342, r: 34, type: "missing", name: "The passenger vanished", lore: "Window seat, middle carriage, reading something. In the mirror: only the reading light remains." },
  { id: "carriage-number", x: 401, y: 366, r: 32, type: "number", name: "The carriage renumbered itself", lore: "Carriage 9 on the roster, carriage 3 in the mirror. The conductor refuses to discuss it." },
  { id: "signal-colour", x: 512, y: 288, r: 34, type: "colour", name: "The signal turned red", lore: "Green for the dawn express, red in the mirror. One of these trains is not expected." },
  { id: "lamp-dark", x: 84, y: 388, r: 32, type: "missing", name: "The platform lamp went out", lore: "It burns for the first train every day. In the mirror, the first train comes in darkness." },
  { id: "pine-star", x: 520, y: 412, r: 32, type: "missing", name: "The pine lost its star", lore: "The stationmaster tops the tall pine each winter. The mirror's winter, apparently, is starless." },
];

/* ------------------------------------------------------------------ */
/* Chapter 5 — The Aurora Lighthouse (polar night & sea ice)           */
/* ------------------------------------------------------------------ */

function auroraRibbon(ctx, t, baseY, colour, alpha, phase) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-20, baseY + Math.sin(t * 0.4 + phase) * 14);
  for (let x = 0; x <= 620; x += 40) {
    ctx.lineTo(x, baseY + Math.sin(x * 0.012 + t * 0.5 + phase) * 26 - x * 0.05);
  }
  for (let x = 620; x >= -20; x -= 40) {
    ctx.lineTo(x, baseY + 64 + Math.sin(x * 0.012 + t * 0.5 + phase + 0.7) * 30 - x * 0.05);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function paintAuroraLighthouse(ctx, t, S) {
  skyGradient(ctx, [[0, "#04122e"], [0.5, "#0a2c4c"], [1, "#14505e"]]);
  starField(ctx, 139, 130, t, 280);
  // Crack: the aurora's main ribbon burns pink in the mirror.
  auroraRibbon(ctx, t, 96, S.has("aurora-colour") ? "#ff5da2" : "#3fe0a0", 0.34, 0);
  auroraRibbon(ctx, t, 128, "#2ec4b6", 0.26, 2.1);
  auroraRibbon(ctx, t, 64, "#7a6bff", 0.22, 4.2);
  moonDisc(ctx, 536, 70, 24, 0.85, "#f4ecff", "#0a2444");
  // Constellation. Crack: an extra star joins it in the mirror.
  const constellation = [[96, 96], [128, 76], [162, 92], [190, 66], [224, 84]];
  ctx.strokeStyle = "rgba(220,240,255,0.55)"; ctx.lineWidth = 1.8;
  ctx.beginPath();
  constellation.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of constellation) {
    starShape(ctx, x, y, 7, "#eaf6ff");
    glowDisc(ctx, x, y, 16, "rgba(200,230,255,0.9)", 0.5);
  }
  if (S.has("star-extra")) {
    starShape(ctx, 150, 122, 8, "#ffe9a8");
    glowDisc(ctx, 150, 122, 20, "rgba(255,233,168,0.9)", 0.6);
    strokeLine(ctx, 162, 92, 150, 122, "rgba(255,233,168,0.6)", 1.8);
  }

  ridgeSilhouette(ctx, 149, 356, 96, "#0d2c4a", 9);
  // Snowy shore and frozen sea.
  polygon(ctx, [[0, 520], [0, 402], [210, 388], [420, 404], [600, 392], [600, 520]], "#dceef8");
  polygon(ctx, [[0, 520], [0, 452], [600, 438], [600, 520]], "#b8d8ec");
  waterShimmer(ctx, 151, 456, 512, t, "rgba(255,255,255,0.85)");
  ctx.strokeStyle = "rgba(90,140,180,0.5)"; ctx.lineWidth = 2;
  const rng = makeRng(157);
  for (let i = 0; i < 9; i++) {
    const cx = rng() * 560 + 20, cy = 452 + rng() * 52;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 26 + rng() * 40, cy + 5);
    ctx.lineTo(cx + 60 + rng() * 40, cy - 3);
    ctx.stroke();
  }

  // Keeper's cottage. Crack: its window is lit here, dark in the mirror;
  // and its chimney smoke is missing in the mirror.
  if (!S.has("smoke-gone")) {
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.22 + i * 0.25) % 1;
      ctx.save(); ctx.globalAlpha = 0.5 * (1 - u);
      disc(ctx, 168 + u * 26, 292 - u * 52, 7 + u * 13, "#eaf6ff");
      ctx.restore();
    }
  }
  roundedRect(ctx, 84, 338, 108, 66, 6, "#7a3a4a");
  polygon(ctx, [[74, 342], [138, 300], [202, 342]], "#4a2438");
  polygon(ctx, [[84, 338], [138, 304], [192, 338], [176, 338], [138, 314], [100, 338]], "#eaf6ff");
  roundedRect(ctx, 158, 302, 16, 30, 3, "#5e2c3a");
  archedWindow(ctx, 116, 368, 34, 48, !S.has("cottage-window"), "#33182a");
  roundedRect(ctx, 150, 358, 28, 46, 4, "#4a2438");
  disc(ctx, 172, 382, 3.4, "#ffd76a");
  pineTree(ctx, 52, 420, 0.95, "#14503e");
  pineTree(ctx, 226, 414, 0.75, "#14503e");

  // The lighthouse on its rock. Crack: the beam sweeps the other shore
  // in the mirror.
  polygon(ctx, [[392, 452], [428, 372], [508, 372], [548, 452]], "#2c3e56");
  polygon(ctx, [[428, 372], [508, 372], [524, 404], [412, 404]], "#dceef8");
  const beamLeft = !S.has("beam-direction");
  ctx.save();
  ctx.globalAlpha = 0.30 + 0.05 * Math.sin(t * 0.9);
  if (beamLeft) {
    polygon(ctx, [[468, 196], [60, 300], [60, 392]], "#ffe9a8");
  } else {
    polygon(ctx, [[468, 196], [600, 268], [600, 380]], "#ffe9a8");
  }
  ctx.restore();
  for (let i = 0; i < 4; i++) {
    const y = 372 - i * 46, w = 58 - i * 6;
    roundedRect(ctx, 468 - w / 2, y - 46, w, 48, 5, i % 2 === 0 ? "#e63950" : "#f4ecff");
  }
  roundedRect(ctx, 440, 178, 56, 12, 4, "#241a33");
  roundedRect(ctx, 448, 142, 40, 38, 5, "#ffd98c");
  glowDisc(ctx, 468, 161, 58, "rgba(255,220,140,0.95)", 0.75);
  disc(ctx, 468, 161, 13, "#fff6d8");
  polygon(ctx, [[442, 144], [494, 144], [468, 116]], "#241a33");
  disc(ctx, 468, 112, 5, "#ffd76a");
  archedWindow(ctx, 468, 330, 26, 40, true, "#4a2438");

  // Fishing boat frozen in. Crack: its sail changes colour in the mirror.
  ctx.save(); ctx.translate(262, 462);
  polygon(ctx, [[-52, 0], [52, 0], [34, 22], [-34, 22]], "#5e2c3a");
  roundedRect(ctx, -56, -7, 112, 9, 4, "#7a3a4a");
  strokeLine(ctx, 0, -4, 0, -72, "#33182a", 4.5);
  polygon(ctx, [[4, -70], [4, -10], [44, -10]], S.has("sail-colour") ? "#2ec4b6" : "#ff8c5a");
  polygon(ctx, [[-4, -62], [-4, -10], [-34, -10]], "#f4ecff");
  paperLantern(ctx, -40, -28, 10, "#ffd76a", true, t, 4);
  ctx.restore();

  // Seal on the ice. Crack: it has slipped away in the mirror.
  if (!S.has("seal-gone")) {
    ellipse(ctx, 362, 474, 34, 15, "#8aa8c0");
    disc(ctx, 392, 462, 12, "#8aa8c0");
    disc(ctx, 396, 459, 2.2, "#0a2c4c");
    ellipse(ctx, 398, 466, 6, 4, "#dceef8");
    polygon(ctx, [[330, 470], [312, 458], [314, 478]], "#7a98b0");
    ellipse(ctx, 356, 486, 15, 6, "#7a98b0", 0.3);
    ctx.save(); ctx.globalAlpha = 0.4;
    ellipse(ctx, 362, 468, 26, 7, "#ffffff", -0.08);
    ctx.restore();
  }
  // Channel buoy. Crack: it changes colour in the mirror.
  const buoyColour = S.has("buoy-colour") ? "#ffd76a" : "#e63950";
  polygon(ctx, [[78, 496], [92, 462], [106, 496]], buoyColour);
  roundedRect(ctx, 74, 492, 36, 9, 3, "#4a2438");
  disc(ctx, 92, 456, 6, buoyColour);
  glowDisc(ctx, 92, 456, 20, buoyColour, 0.45);

  driftingMotes(ctx, 163, 22, t, "#eaf6ff", [10, 60, 580, 380]);
  sceneVignette(ctx, "rgba(2,10,30,0.58)");
}

const AURORA_LIGHTHOUSE_DIFFS = [
  { id: "aurora-colour", x: 300, y: 96, r: 52, type: "colour", name: "The aurora blushed pink", lore: "Green is the sky's handwriting here. In the mirror it writes in rose, and signs nothing." },
  { id: "star-extra", x: 150, y: 122, r: 30, type: "extra", name: "A new star joined the pattern", lore: "Five stars make the Keeper's Hook. The mirror has added a sixth, and the hook now points somewhere." },
  { id: "smoke-gone", x: 176, y: 272, r: 36, type: "missing", name: "The chimney stopped smoking", lore: "No smoke, no fire, no keeper's tea. In the mirror the cottage is holding its breath." },
  { id: "cottage-window", x: 116, y: 368, r: 34, type: "missing", name: "The cottage window went dark", lore: "One lit window means someone is home. The mirror prefers the cottage unoccupied." },
  { id: "beam-direction", x: 300, y: 300, altX: 540, altY: 316, r: 56, type: "direction", name: "The beam guards the wrong shore", lore: "The light sweeps the harbour here. In the mirror it sweeps the empty ice, warning nobody." },
  { id: "sail-colour", x: 282, y: 430, r: 38, type: "colour", name: "The sail changed colour", lore: "Tangerine sails are this harbour's flag. Teal, in the mirror, is somebody else's." },
  { id: "seal-gone", x: 362, y: 468, r: 40, type: "missing", name: "The seal slipped away", lore: "He naps on the same ice every night. In the mirror the ice is smooth, and faintly smug." },
  { id: "buoy-colour", x: 92, y: 476, r: 34, type: "colour", name: "The buoy turned yellow", lore: "Red means the channel, yellow means caution. The mirror has opinions about the channel." },
];

/* ------------------------------------------------------------------ */
/* Chapter 6 — The Mirror Archive (the surreal finale)                 */
/* ------------------------------------------------------------------ */

function floatingIsland(ctx, x, y, w, topColour, rockColour, t, seed = 0) {
  const bob = Math.sin(t * 0.6 + seed * 2) * 5;
  ctx.save(); ctx.translate(x, y + bob);
  ellipse(ctx, 0, 0, w / 2, w * 0.14, topColour);
  polygon(ctx, [[-w / 2 + 6, 2], [w / 2 - 6, 2], [w * 0.16, w * 0.52], [-w * 0.1, w * 0.4]], rockColour);
  ctx.save(); ctx.globalAlpha = 0.5;
  polygon(ctx, [[-w * 0.2, 4], [w * 0.05, 4], [-w * 0.05, w * 0.34]], "#ffffff");
  ctx.restore();
  ctx.restore();
  return bob;
}

function paintMirrorArchive(ctx, t, S) {
  skyGradient(ctx, [[0, "#12082e"], [0.45, "#33145e"], [0.75, "#6e2a7a"], [1, "#b84a7a"]]);
  starField(ctx, 167, 150, t, 360, "#ffe9ff");
  // Twin moons. Crack: the left moon is silver in the mirror.
  moonDisc(ctx, 118, 92, 34, 0.9, S.has("moon-colour") ? "#dfe8ff" : "#ffd76a", "#24104a");
  moonDisc(ctx, 492, 76, 24, 0.15, "#ffb8d9", "#24104a");
  cloudBank(ctx, 300, 120, 0.8, "#c9a8ff", 0.35);
  cloudBank(ctx, 96, 250, 0.65, "#c9a8ff", 0.3);
  cloudBank(ctx, 520, 300, 0.7, "#ffb8d9", 0.3);

  // The great arch door of the Archive, centre stage.
  glowDisc(ctx, 300, 330, 190, "rgba(255,183,217,0.7)", 0.32);
  ctx.fillStyle = "#241040";
  ctx.beginPath();
  ctx.moveTo(216, 470); ctx.lineTo(216, 300);
  ctx.arc(300, 300, 84, Math.PI, 0);
  ctx.lineTo(384, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a1a6e";
  ctx.beginPath();
  ctx.moveTo(232, 470); ctx.lineTo(232, 306);
  ctx.arc(300, 306, 68, Math.PI, 0);
  ctx.lineTo(368, 470); ctx.closePath(); ctx.fill();
  // Door leaf with starfield inside.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(244, 470); ctx.lineTo(244, 312);
  ctx.arc(300, 312, 56, Math.PI, 0);
  ctx.lineTo(356, 470); ctx.closePath(); ctx.clip();
  skyGradient(ctx, [[0, "#0a1a4a"], [1, "#33145e"]], 244, 250, 112, 220);
  starField(ctx, 173, 40, t, 460);
  ctx.restore();
  strokeLine(ctx, 300, 256, 300, 470, "#c9973f", 4);
  // Crack: the door's emblem is a star here, a moon in the mirror.
  if (S.has("door-emblem")) {
    disc(ctx, 300, 330, 19, "#ffe9b8");
    disc(ctx, 308, 324, 16, "#1a2c56");
  } else {
    starShape(ctx, 300, 330, 22, "#ffd76a");
  }
  glowDisc(ctx, 300, 330, 46, "rgba(255,215,106,0.9)", 0.45);
  disc(ctx, 282, 402, 6, "#ffd76a");
  disc(ctx, 318, 402, 6, "#ffd76a");
  ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(300, 300, 84, Math.PI, 0); ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    starShape(ctx, 300 + Math.cos(a) * 84, 300 + Math.sin(a) * 84, 8, "#ffd76a");
  }
  // Steps down from the door.
  roundedRect(ctx, 196, 470, 208, 14, 5, "#33145e");
  roundedRect(ctx, 172, 484, 256, 14, 5, "#241040");
  roundedRect(ctx, 146, 498, 308, 22, 6, "#180a33");

  // Floating islands with a waterfall. Crack: the falls run dry in the mirror.
  floatingIsland(ctx, 104, 356, 128, "#2e9d7a", "#4a2c6e", t, 1);
  pineTree(ctx, 78, 356, 0.8, "#14503e", "#c9ffe3");
  pineTree(ctx, 126, 360, 0.6, "#14503e", "#c9ffe3");
  const fallsBob = floatingIsland(ctx, 492, 252, 140, "#3fae8c", "#5e2c7a", t, 3);
  if (!S.has("waterfall-gone")) {
    ctx.save();
    ctx.globalAlpha = 0.75;
    const fy = 262 + fallsBob;
    skyGradient(ctx, [[0, "#bfe8ff"], [1, "rgba(122,224,255,0.15)"]], 470, fy, 30, 190);
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2.4;
    for (const dx of [476, 486, 496]) {
      ctx.beginPath();
      ctx.moveTo(dx, fy + 4);
      ctx.quadraticCurveTo(dx + Math.sin(t * 3 + dx) * 4, fy + 90, dx, fy + 178);
      ctx.stroke();
    }
    ellipse(ctx, 486, fy + 186, 34, 9, "rgba(191,232,255,0.55)");
    ctx.restore();
  }
  floatingIsland(ctx, 428, 150, 84, "#2e9d7a", "#4a2c6e", t, 5);

  // The floating key. Crack: it is gone in the mirror.
  if (!S.has("key-gone")) {
    const keyBob = Math.sin(t * 1.2) * 6;
    ctx.save(); ctx.translate(300, 150 + keyBob); ctx.rotate(-0.5 + Math.sin(t * 0.8) * 0.08);
    glowDisc(ctx, 0, 0, 52, "rgba(255,215,106,0.9)", 0.5);
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-26, 0, 17, 0, TAU); ctx.stroke();
    strokeLine(ctx, -10, 0, 44, 0, "#ffd76a", 8);
    strokeLine(ctx, 30, 0, 30, 17, "#ffd76a", 7);
    strokeLine(ctx, 44, 0, 44, 21, "#ffd76a", 7);
    starShape(ctx, -26, 0, 8, "#fff3d6");
    ctx.restore();
  }

  // Owl on a branch. Crack: its eyes are shut in the mirror.
  ctx.strokeStyle = "#33182a"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(330, 262);
  ctx.quadraticCurveTo(392, 244, 452, 256);
  ctx.stroke();
  ctx.save(); ctx.translate(392, 224);
  ellipse(ctx, 0, 0, 24, 30, "#6e4a8c");
  ellipse(ctx, 0, 8, 16, 20, "#c9a8e8");
  polygon(ctx, [[-20, -22], [-14, -40], [-4, -26]], "#6e4a8c");
  polygon(ctx, [[20, -22], [14, -40], [4, -26]], "#6e4a8c");
  disc(ctx, -10, -12, 9, "#f4ecff");
  disc(ctx, 10, -12, 9, "#f4ecff");
  if (S.has("owl-eyes")) {
    strokeLine(ctx, -16, -12, -4, -12, "#33182a", 3.4);
    strokeLine(ctx, 4, -12, 16, -12, "#33182a", 3.4);
  } else {
    disc(ctx, -10, -12, 4.6, "#241040");
    disc(ctx, 10, -12, 4.6, "#241040");
    disc(ctx, -8.4, -13.6, 1.6, "#ffffff");
    disc(ctx, 11.6, -13.6, 1.6, "#ffffff");
  }
  polygon(ctx, [[-5, -2], [5, -2], [0, 6]], "#ffb84d");
  ellipse(ctx, -24, 4, 9, 20, "#5e3a7a", 0.35);
  ellipse(ctx, 24, 4, 9, 20, "#5e3a7a", -0.35);
  ctx.restore();

  // Blossom tree. Crack: its blossom is white in the mirror.
  const blossom = S.has("blossom-colour") ? "#f4ecff" : "#ff8fc0";
  ctx.strokeStyle = "#33182a"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(500, 512);
  ctx.quadraticCurveTo(492, 452, 478, 424);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(484, 440); ctx.quadraticCurveTo(452, 420, 438, 398); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(488, 432); ctx.quadraticCurveTo(516, 412, 532, 392); ctx.stroke();
  const rng = makeRng(179);
  for (let i = 0; i < 42; i++) {
    const bx = 486 + (rng() - 0.5) * 128, by = 388 + (rng() - 0.5) * 78;
    ctx.save(); ctx.globalAlpha = 0.75 + rng() * 0.25;
    disc(ctx, bx, by, 9 + rng() * 11, blossom);
    ctx.restore();
  }
  for (let i = 0; i < 14; i++) {
    const px = 430 + rng() * 150;
    const py = 420 + ((rng() * 90 + t * 14) % 90);
    ctx.save(); ctx.globalAlpha = 0.8;
    ellipse(ctx, px + Math.sin(t * 2 + i) * 6, py, 5, 3.4, blossom, t + i);
    ctx.restore();
  }

  // Floating hourglass. Crack: its sand has fallen in the mirror.
  const hgBob = Math.sin(t * 0.9 + 2) * 5;
  ctx.save(); ctx.translate(150, 452 + hgBob);
  glowDisc(ctx, 0, 0, 48, "rgba(255,183,217,0.8)", 0.4);
  roundedRect(ctx, -24, -40, 48, 9, 4, "#c9973f");
  roundedRect(ctx, -24, 31, 48, 9, 4, "#c9973f");
  polygon(ctx, [[-19, -31], [19, -31], [4, 0], [-4, 0]], "rgba(220,240,255,0.4)");
  polygon(ctx, [[-4, 0], [4, 0], [19, 31], [-19, 31]], "rgba(220,240,255,0.4)");
  if (S.has("archive-hourglass")) {
    polygon(ctx, [[-16, 31], [16, 31], [0, 6]], "#ff8fc0");
  } else {
    polygon(ctx, [[-16, -31], [16, -31], [0, -6]], "#ff8fc0");
    strokeLine(ctx, 0, -2, 0, 22, "#ff8fc0", 2.6);
    ellipse(ctx, 0, 28, 11, 4, "#ff8fc0");
  }
  ctx.restore();

  // Bridge lantern. Crack: lit here, dark in the mirror.
  paperLantern(ctx, 210, 446, 17, "#ff8fc0", !S.has("bridge-lantern"), t, 7);
  paperLantern(ctx, 396, 446, 17, "#7ae0c3", true, t, 11);

  driftingMotes(ctx, 181, 30, t, "#ffb8d9", [10, 60, 580, 420]);
  sceneVignette(ctx, "rgba(10,2,28,0.6)");
}

const MIRROR_ARCHIVE_DIFFS = [
  { id: "moon-colour", x: 118, y: 92, r: 42, type: "colour", name: "The gold moon turned silver", lore: "Two moons keep the Archive's hours: one gold, one rose. In the mirror the gold one has gone silver, and time feels cheaper." },
  { id: "key-gone", x: 300, y: 150, r: 42, type: "missing", name: "The floating key is gone", lore: "It turns in the air above the door, waiting for a hand. In the mirror the air is empty and the door is smug." },
  { id: "owl-eyes", x: 392, y: 216, r: 36, type: "state", name: "The owl closed its eyes", lore: "The Archive owl watches both worlds at once. In the mirror it has decided to watch neither." },
  { id: "waterfall-gone", x: 486, y: 340, r: 44, type: "missing", name: "The waterfall ran dry", lore: "The island weeps into the void, beautifully, forever. In the mirror it has stopped, and the silence is worse." },
  { id: "door-emblem", x: 300, y: 330, r: 38, type: "symbol", name: "The door changed its emblem", lore: "A star for the archivists who enter, a moon for those who only dream of entering. The mirror has chosen for you." },
  { id: "blossom-colour", x: 486, y: 388, r: 48, type: "colour", name: "The blossom turned white", lore: "Pink blossom means the Archive remembers spring. White means it is trying to forget." },
  { id: "archive-hourglass", x: 150, y: 452, r: 40, type: "state", name: "The great hourglass emptied", lore: "Every grain is a shelved memory. In the mirror they have all fallen, and the shelves are bare." },
  { id: "bridge-lantern", x: 210, y: 446, r: 34, type: "missing", name: "The bridge lantern went out", lore: "One lantern for the way in, one for the way back. In the mirror, only the way back is lit." },
];

/* ------------------------------------------------------------------ */
/* Chapter registry                                                    */
/* ------------------------------------------------------------------ */

export const CHAPTERS = [
  {
    id: "conservatory", number: 1, title: "The Clockwork Conservatory",
    subtitle: "Where the garden keeps time and the cat keeps secrets",
    palette: ["#14505a", "#e8b34b", "#ff6b9d"], chord: [196, 247, 294],
    paint: paintConservatory, diffs: CONSERVATORY_DIFFS,
  },
  {
    id: "night-market", number: 2, title: "The Lantern Night Market",
    subtitle: "Every stall sells something; the mirror buys in secret",
    palette: ["#93316b", "#ffb84d", "#12b5a5"], chord: [220, 262, 330],
    paint: paintNightMarket, diffs: NIGHT_MARKET_DIFFS,
  },
  {
    id: "sunken-library", number: 3, title: "The Sunken Library",
    subtitle: "Books below the tide, read by candle and whale-light",
    palette: ["#0a2c56", "#ffd76a", "#ff7ab0"], chord: [175, 220, 262],
    paint: paintSunkenLibrary, diffs: SUNKEN_LIBRARY_DIFFS,
  },
  {
    id: "sky-train", number: 4, title: "The Alpine Sky-Train",
    subtitle: "The dawn express crosses a viaduct of thin air",
    palette: ["#6e3a8c", "#ffb84d", "#e63950"], chord: [247, 294, 370],
    paint: paintSkyTrain, diffs: SKY_TRAIN_DIFFS,
  },
  {
    id: "aurora-lighthouse", number: 5, title: "The Aurora Lighthouse",
    subtitle: "A keeper, a seal, and a sky that writes in green",
    palette: ["#0a2c4c", "#3fe0a0", "#e63950"], chord: [165, 196, 247],
    paint: paintAuroraLighthouse, diffs: AURORA_LIGHTHOUSE_DIFFS,
  },
  {
    id: "mirror-archive", number: 6, title: "The Mirror Archive",
    subtitle: "The door at the end of every reflection",
    palette: ["#33145e", "#ffd76a", "#ff8fc0"], chord: [147, 185, 220],
    paint: paintMirrorArchive, diffs: MIRROR_ARCHIVE_DIFFS,
  },
];

export const TOTAL_DIFFERENCES = CHAPTERS.reduce((n, c) => n + c.diffs.length, 0);
