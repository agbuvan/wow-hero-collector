import { HERO_BY_ID } from "@/content/heroes";
import { LEVEL_XP_BASE, MAX_HERO_LEVEL } from "@/content/constants";
import { gearStatMultiplier, starStatMultiplier } from "./gear";
import type { OwnedHero } from "./types";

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
    spd: Math.round(def.baseSpd + (level - 1) * 0.5),
  };
}
