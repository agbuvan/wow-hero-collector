export const SAVE_VERSION = 16;
export const SAVE_KEY = "hoh-save-v16";
export const GAME_TITLE = "Heroes of Honor";
export const GAME_TAGLINE = "Summon legends. Become eternal.";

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
 * Gold and forever-farm XP stay sparse vs the steep curve.
 * Quest clear XP is band-calibrated in stages.ts (full zone clear ≈
 * 5-hero party from levelMin → near levelMax) — not scaled here.
 */
export const CLEAR_GOLD_SCALE = 0.4;
/** Unused for quest clears (band-tuned). Kept for tooling compatibility. */
export const CLEAR_XP_SCALE = 1;
export const FARM_XP_SCALE = 0.32;

/**
 * Fraction of the levelMin→levelMax XP band that a full quest clear grants
 * per hero (split across TEAM_SIZE). 1.0 lands at levelMax (e.g. Brindle 1→12).
 * Open-world grind remains for gold/mats and catch-up XP.
 */
export const ZONE_CLEAR_XP_BAND_FRACTION = 1;

/** Chance each survivor drops a gear item on victory */
export const VICTORY_ITEM_DROP_CHANCE = 0.4;

/** Extra chance to roll a zone crafting material on victory */
export const VICTORY_MATERIAL_BONUS_CHANCE = 0.15;

/**
 * Recipe pattern drops while grinding. Quest first-clears are higher;
 * forever farm / dungeon repeats stay scarce so repeats matter.
 */
export const RECIPE_QUEST_CLEAR_CHANCE = 0.28;
export const RECIPE_FARM_CHANCE = 0.08;
export const RECIPE_DUNGEON_CHANCE = 0.12;

/** Max enchant ranks on a single owned item. */
export const MAX_ENCHANT_LEVEL = 6;

/** Power multiplier per enchant rank (stacking). Rank 6 ≈ +60%. */
export const ENCHANT_POWER_PER_RANK = 0.1;

/**
 * Dungeon loot philosophy: rare BiS-ish pieces so repeats matter.
 * Common filler ~22%, rare ~10%, signature BiS ~4% per clear (independent rolls).
 */
export const DUNGEON_COMMON_DROP_CHANCE = 0.22;
export const DUNGEON_RARE_DROP_CHANCE = 0.1;
export const DUNGEON_BIS_DROP_CHANCE = 0.04;
