import { HEROES } from "@/content/heroes";
import {
  EPIC_GEAR_PITY,
  SUMMON_GEAR_BANDS,
  tierFromGearScore,
} from "./gear";
import type { GearTier, OwnedHero } from "./types";
import { createRng, hashSeed } from "./rng";

function newInstanceId(heroId: string, salt: number): string {
  return `${heroId}-${salt.toString(36)}`;
}

/** Roll starting gear score (pity climbs toward Epic-tier kit, not a rarer hero). */
export function rollStartingGearScore(
  rng: ReturnType<typeof createRng>,
  pity: number,
): number {
  if (pity >= EPIC_GEAR_PITY - 1) {
    return 250 + Math.floor(rng.next() * 170);
  }
  const r = rng.next();
  let acc = 0;
  for (const band of SUMMON_GEAR_BANDS) {
    acc += band.weight;
    if (r < acc) {
      const span = band.max - band.min + 1;
      return band.min + Math.floor(rng.next() * span);
    }
  }
  return 40;
}

export function summonHero(
  pity: number,
  seedParts: (string | number)[],
): { hero: OwnedHero; gearTier: GearTier; nextPity: number } {
  const seed = hashSeed(...seedParts);
  const rng = createRng(seed);
  const def = rng.pick(HEROES);
  const gearScore = rollStartingGearScore(rng, pity);
  const gearTier = tierFromGearScore(gearScore);
  const hero: OwnedHero = {
    instanceId: newInstanceId(def.id, seed),
    heroId: def.id,
    level: 1,
    rank: 1,
    xp: 0,
    gearScore,
  };
  return {
    hero,
    gearTier,
    nextPity: gearTier === "epic" || gearTier === "legendary" ? 0 : pity + 1,
  };
}
