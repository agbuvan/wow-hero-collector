import type { GearTier } from "./types";

/** Starting / computed gear score drives display tiers — not innate hero rarity. */
export const GEAR_TIER_THRESHOLDS = {
  uncommon: 0,
  rare: 100,
  epic: 250,
  legendary: 500,
} as const;

export const GEAR_TIER_STARS: Record<GearTier, number> = {
  uncommon: 3,
  rare: 4,
  epic: 5,
  legendary: 6,
};

export const GEAR_TIER_LABEL: Record<GearTier, string> = {
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

/** Soft pity: summons without Epic+ starting gear climb toward a strong kit. */
export const EPIC_GEAR_PITY = 40;

/** Weighted starting gear bands for summons (identity is always the hero; gear varies). */
export const SUMMON_GEAR_BANDS = [
  { maxExclusive: 100, weight: 0.7, min: 20, max: 99 }, // uncommon
  { maxExclusive: 250, weight: 0.25, min: 100, max: 249 }, // rare
  { maxExclusive: 500, weight: 0.05, min: 250, max: 420 }, // epic
] as const;

export const STARTER_GEAR_SCORE = 60;

export function tierFromGearScore(gearScore: number): GearTier {
  if (gearScore >= GEAR_TIER_THRESHOLDS.legendary) return "legendary";
  if (gearScore >= GEAR_TIER_THRESHOLDS.epic) return "epic";
  if (gearScore >= GEAR_TIER_THRESHOLDS.rare) return "rare";
  return "uncommon";
}

export function starsFromGearScore(gearScore: number): number {
  return GEAR_TIER_STARS[tierFromGearScore(gearScore)];
}

export function gearTierClass(tier: GearTier): string {
  return `gear-${tier}`;
}

/** Mild combat power from equipment score. */
export function gearStatMultiplier(gearScore: number): number {
  return 1 + Math.max(0, gearScore) * 0.0012;
}
