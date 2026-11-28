export const SAVE_VERSION = 10;
export const SAVE_KEY = "hoh-save-v10";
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

export const IDLE_TICK_MS = 60_000; // accrue every minute of offline
export const IDLE_CAP_MS = 8 * 60 * 60 * 1000; // 8h cap
export const IDLE_BASE_GOLD_PER_MIN = 4;
export const IDLE_BASE_XP_PER_MIN = 4;

/** XP to next level ≈ BASE + PER_LEVEL·L + QUAD·L² (gentle climb to 80). */
export const LEVEL_XP_BASE = 35;
export const LEVEL_XP_PER_LEVEL = 18;
export const LEVEL_XP_QUAD = 0.35;
export const MAX_HERO_LEVEL = 80;

/** MVP campaign stage count */
export const CAMPAIGN_STAGE_COUNT = 10;

/** Chance each survivor drops a loot item on victory */
export const VICTORY_ITEM_DROP_CHANCE = 0.55;
