export const SAVE_VERSION = 12;
export const SAVE_KEY = "hoh-save-v12";
export const GAME_TITLE = "Heroes of Honor";
export const GAME_TAGLINE = "Summon legends. Become eternal.";

export const STAMINA_MAX = 60;
export const STAMINA_REGEN_MS = 3 * 60 * 1000; // 1 stamina / 3 min

export const TEAM_SIZE = 5;
/** Front row slots: 0,1 — Back row: 2,3,4 */
export const DEFAULT_TEAM_ROWS = ["front", "front", "back", "back", "back"] as const;

export const STARTER_HERO_IDS = [
  "caelina-dawnshield",
  "nyxara-veilspell",
  "isola-ashcrown",
] as const;

export const SUMMON_COST = 1;

/** Soft gold from defeating foes (quests still grant the stage clear purse). */
export const KILL_GOLD_BASE = 2;
export const KILL_GOLD_PER_LEVEL = 2;

/**
 * XP to next level ≈ BASE + PER_LEVEL·L + QUAD·L².
 * Tuned for a long grind to 80 (~1M XP total; late levels dominate).
 */
export const LEVEL_XP_BASE = 80;
export const LEVEL_XP_PER_LEVEL = 40;
export const LEVEL_XP_QUAD = 5.5;
export const MAX_HERO_LEVEL = 80;

/**
 * Applied when baking zone stage rewards from design seeds.
 * Keeps clear purses and forever-farm XP sparse vs the steep curve.
 */
export const CLEAR_GOLD_SCALE = 0.4;
export const CLEAR_XP_SCALE = 0.28;
export const FARM_XP_SCALE = 0.32;

/** Chance each survivor drops a gear item on victory */
export const VICTORY_ITEM_DROP_CHANCE = 0.4;

/** Extra chance to roll a zone crafting material on victory */
export const VICTORY_MATERIAL_BONUS_CHANCE = 0.15;
