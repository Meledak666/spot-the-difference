// save.js — persistent progress for MIRRORFALL: unlocked chapters, stars,
// the lore journal of every crack ever found, achievements, best scores
// and player settings. Stored locally only (localStorage); the game is
// fully offline and sends nothing anywhere.

const SAVE_KEY = "mirrorfall-twin-archive-v1";

export const ACHIEVEMENTS = [
  { id: "first-crack", title: "First Crack", detail: "Find your first difference" },
  { id: "chapter-one", title: "Garden Keeper", detail: "Restore the Clockwork Conservatory" },
  { id: "half-archive", title: "Half the Archive", detail: "Restore three chapters" },
  { id: "full-archive", title: "Master Archivist", detail: "Restore all six chapters" },
  { id: "flawless", title: "Flawless Eye", detail: "Finish a chapter with no mistakes or hints" },
  { id: "streak-five", title: "On a Streak", detail: "Find five differences in a row" },
  { id: "rush-clear", title: "Against the Clock", detail: "Clear a chapter in Rush mode" },
  { id: "journal-24", title: "Field Notes", detail: "Record 24 cracks in the journal" },
  { id: "journal-48", title: "The Complete Ledger", detail: "Record all 48 cracks in the journal" },
  { id: "daily-mirror", title: "Daily Reflection", detail: "Clear a Daily Mirror" },
];

function defaultSave() {
  return {
    unlocked: 1,
    stars: {},
    journal: [],
    achievements: [],
    bestScores: {},
    settings: { sound: true, reducedMotion: false, highContrast: false },
  };
}

let cache = null;

export function loadSave() {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      cache = { ...defaultSave(), ...parsed, settings: { ...defaultSave().settings, ...(parsed.settings || {}) } };
      return cache;
    }
  } catch { /* private mode / file protocol: play unsaved */ }
  cache = defaultSave();
  return cache;
}

export function persistSave() {
  if (!cache) return;
  try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(cache)); } catch { /* unsaved is fine */ }
}

export function recordChapterClear(chapterId, chapterNumber, stars, score, mode) {
  const save = loadSave();
  if (chapterNumber >= save.unlocked && chapterNumber < 6) save.unlocked = chapterNumber + 1;
  if (chapterNumber === 6) save.unlocked = 6;
  save.stars[chapterId] = Math.max(save.stars[chapterId] || 0, stars);
  const key = `${chapterId}:${mode}`;
  save.bestScores[key] = Math.max(save.bestScores[key] || 0, score);
  persistSave();
  return save;
}

export function recordJournalEntry(chapterId, diffId) {
  const save = loadSave();
  const key = `${chapterId}/${diffId}`;
  if (!save.journal.includes(key)) {
    save.journal.push(key);
    persistSave();
    return true;
  }
  return false;
}

/** Unlock an achievement; returns its definition if newly earned. */
export function unlockAchievement(id) {
  const save = loadSave();
  if (save.achievements.includes(id)) return null;
  save.achievements.push(id);
  persistSave();
  return ACHIEVEMENTS.find((a) => a.id === id) || null;
}

export function updateSetting(name, value) {
  const save = loadSave();
  save.settings[name] = value;
  persistSave();
  return save.settings;
}

export function totalStars() {
  return Object.values(loadSave().stars).reduce((n, s) => n + s, 0);
}
