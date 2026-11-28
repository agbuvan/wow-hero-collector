import { HEROES } from "@/content/heroes";
import { EPIC_PITY, SUMMON_RATES } from "@/content/constants";
import type { OwnedHero, Rarity } from "./types";
import { createRng, hashSeed } from "./rng";

function newInstanceId(heroId: string, salt: number): string {
  return `${heroId}-${salt.toString(36)}`;
}

export function rollRarity(rng: ReturnType<typeof createRng>, pity: number): Rarity {
  if (pity >= EPIC_PITY - 1) return "epic";
  const r = rng.next();
  if (r < SUMMON_RATES.epic) return "epic";
  if (r < SUMMON_RATES.epic + SUMMON_RATES.rare) return "rare";
  return "common";
}

export function summonHero(
  pity: number,
  seedParts: (string | number)[],
): { hero: OwnedHero; rarity: Rarity; nextPity: number } {
  const seed = hashSeed(...seedParts);
  const rng = createRng(seed);
  const rarity = rollRarity(rng, pity);
  const pool = HEROES.filter((h) => h.rarity === rarity);
  const def = rng.pick(pool.length ? pool : HEROES);
  const hero: OwnedHero = {
    instanceId: newInstanceId(def.id, seed),
    heroId: def.id,
    level: 1,
    rank: 1,
    xp: 0,
  };
  return {
    hero,
    rarity,
    nextPity: rarity === "epic" ? 0 : pity + 1,
  };
}
