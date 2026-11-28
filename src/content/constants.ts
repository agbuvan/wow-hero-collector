export const SAVE_VERSION = 3;
export const SAVE_KEY = "hoh-save-v3";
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
export const SUMMON_RATES = {
  common: 0.7,
  rare: 0.25,
  epic: 0.05,
} as const;

/** Soft pity: after this many summons without epic, force epic */
export const EPIC_PITY = 40;

export const IDLE_TICK_MS = 60_000; // accrue every minute of offline
export const IDLE_CAP_MS = 8 * 60 * 60 * 1000; // 8h cap
export const IDLE_BASE_GOLD_PER_MIN = 4;
export const IDLE_BASE_XP_PER_MIN = 2;

export const LEVEL_XP_BASE = 40;
export const MAX_HERO_LEVEL = 40;

/** MVP campaign stage count */
export const CAMPAIGN_STAGE_COUNT = 10;
