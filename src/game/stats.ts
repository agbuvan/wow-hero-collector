import { HERO_BY_ID } from "@/content/heroes";
import { LEVEL_XP_BASE, MAX_HERO_LEVEL } from "@/content/constants";
import { computeGearScore, gearStatMultiplier, starStatMultiplier } from "./gear";
import type { OwnedHero, OwnedItem } from "./types";

export function xpToNextLevel(level: number): number {
  return Math.floor(LEVEL_XP_BASE * Math.pow(1.15, level - 1));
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

export function scaledStats(
  heroId: string,
  level: number,
  gearScore = 0,
  stars = 1,
) {
  const def = HERO_BY_ID[heroId];
  if (!def) throw new Error(`Unknown hero ${heroId}`);
  const mult =
    (1 + (level - 1) * 0.08) *
    gearStatMultiplier(gearScore) *
    starStatMultiplier(stars);
  return {
    hp: Math.round(def.baseHp * mult),
    atk: Math.round(def.baseAtk * mult),
    def: Math.round(def.baseDef * mult),
    spd: Math.round(def.baseSpd + (level - 1) * 0.5 + gearScore * 0.01),
  };
}

/** Full character-pane stats from base + equipped gear + stars. */
export function heroDisplayStats(hero: OwnedHero, inventory: OwnedItem[]) {
  const def = HERO_BY_ID[hero.heroId];
  if (!def) throw new Error(`Unknown hero ${hero.heroId}`);
  const gearScore = computeGearScore(hero, inventory);
  const core = scaledStats(hero.heroId, hero.level, gearScore, hero.stars);
  const starBonus = Math.max(0, hero.stars - 1);
  const crit = Math.round(5 + gearScore * 0.035 + starBonus * 1.5);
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
  };
}
