import { HERO_BY_ID } from "@/content/heroes";
import {
  LEVEL_XP_BASE,
  LEVEL_XP_PER_LEVEL,
  LEVEL_XP_QUAD,
  MAX_HERO_LEVEL,
} from "@/content/constants";
import { computeGearScore, gearStatMultiplier, starStatMultiplier } from "./gear";
import { resolveTreeStatBonus } from "./skillTree";
import type { OwnedHero, OwnedItem, SkillStatBonus } from "./types";

export function xpToNextLevel(level: number): number {
  if (level >= MAX_HERO_LEVEL) return 0;
  return Math.floor(
    LEVEL_XP_BASE +
      LEVEL_XP_PER_LEVEL * level +
      LEVEL_XP_QUAD * level * level,
  );
}

/** Total XP to advance from `fromLevel` up to (but not past) `toLevel`. */
export function xpBetweenLevels(fromLevel: number, toLevel: number): number {
  let total = 0;
  const lo = Math.max(1, Math.floor(fromLevel));
  const hi = Math.min(MAX_HERO_LEVEL, Math.floor(toLevel));
  for (let L = lo; L < hi; L++) {
    total += xpToNextLevel(L);
  }
  return total;
}

/** Apply raw XP from a starting level (no hero object). */
export function simulateLevelAfterXp(
  startLevel: number,
  amount: number,
): { level: number; xp: number } {
  let level = Math.max(1, Math.min(MAX_HERO_LEVEL, Math.floor(startLevel)));
  let xp = 0;
  let remaining = Math.max(0, Math.floor(amount));
  while (remaining > 0 && level < MAX_HERO_LEVEL) {
    const need = xpToNextLevel(level) - xp;
    if (remaining >= need) {
      remaining -= need;
      level += 1;
      xp = 0;
    } else {
      xp += remaining;
      remaining = 0;
    }
  }
  if (level >= MAX_HERO_LEVEL) xp = 0;
  return { level, xp };
}

export function applyXp(hero: OwnedHero, amount: number): OwnedHero {
  let { level, xp } = hero;
  xp += amount;
  while (level < MAX_HERO_LEVEL && xp >= xpToNextLevel(level)) {
    xp -= xpToNextLevel(level);
    level += 1;
  }
  if (level >= MAX_HERO_LEVEL) xp = 0;
  return { ...hero, level, xp };
}

export function scaleCombatStats(
  base: { baseHp: number; baseAtk: number; baseDef: number; baseSpd: number },
  level: number,
  gearScore = 0,
  stars = 1,
  treeBonus: SkillStatBonus = {},
) {
  // ~0.04/level so L80 power lands near the old L40 peak (~4.1×).
  const mult =
    (1 + (level - 1) * 0.04) *
    gearStatMultiplier(gearScore) *
    starStatMultiplier(stars);
  return {
    hp: Math.round(base.baseHp * mult) + (treeBonus.hp ?? 0),
    atk: Math.round(base.baseAtk * mult) + (treeBonus.atk ?? 0),
    def: Math.round(base.baseDef * mult) + (treeBonus.def ?? 0),
    spd:
      Math.round(base.baseSpd + (level - 1) * 0.5 + gearScore * 0.01) +
      (treeBonus.spd ?? 0),
  };
}

export function scaledStats(
  heroId: string,
  level: number,
  gearScore = 0,
  stars = 1,
  treeBonus: SkillStatBonus = {},
) {
  const def = HERO_BY_ID[heroId];
  if (!def) throw new Error(`Unknown hero ${heroId}`);
  return scaleCombatStats(def, level, gearScore, stars, treeBonus);
}

/** Full character-pane stats from base + equipped gear + stars + tree. */
export function heroDisplayStats(hero: OwnedHero, inventory: OwnedItem[]) {
  const def = HERO_BY_ID[hero.heroId];
  if (!def) throw new Error(`Unknown hero ${hero.heroId}`);
  const gearScore = computeGearScore(hero, inventory);
  const treeBonus = resolveTreeStatBonus(hero);
  const core = scaledStats(
    hero.heroId,
    hero.level,
    gearScore,
    hero.stars,
    treeBonus,
  );
  const starBonus = Math.max(0, hero.stars - 1);
  const crit = Math.round(
    5 + gearScore * 0.035 + starBonus * 1.5 + (treeBonus.crit ?? 0),
  );
  const haste = Math.round(2 + gearScore * 0.02 + starBonus);
  const resist = Math.round(def.baseDef * 0.08 + gearScore * 0.04);
  return {
    gearScore,
    hp: core.hp,
    atk: core.atk,
    def: core.def,
    spd: core.spd,
    crit: Math.min(75, crit),
    haste: Math.min(40, haste),
    resist: Math.min(60, resist),
    treeBonus,
  };
}
