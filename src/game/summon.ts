import { HEROES } from "@/content/heroes";
import { ITEM_BY_ID, KIT_BANDS } from "@/content/items";
import {
  EPIC_GEAR_PITY,
  computeGearScore,
  emptyEquipment,
  newItemInstanceId,
  tierFromGearScore,
} from "./gear";
import type {
  EquipSlot,
  GearTier,
  OwnedHero,
  OwnedItem,
  PlayerProgress,
} from "./types";
import { createRng, hashSeed, type Rng } from "./rng";

function newHeroInstanceId(heroId: string, salt: number): string {
  return `${heroId}-${salt.toString(36)}`;
}

type KitBand = keyof typeof KIT_BANDS;

function rollKitBand(rng: Rng, pity: number): KitBand {
  if (pity >= EPIC_GEAR_PITY - 1) return "epic";
  const r = rng.next();
  if (r < 0.05) return "epic";
  if (r < 0.3) return "rare";
  return "uncommon";
}

function pickKit(
  rng: Rng,
  band: KitBand,
  salt: number,
): { items: OwnedItem[]; equipped: OwnedHero["equipped"] } {
  const kit = KIT_BANDS[band];
  const slots = Object.keys(kit) as EquipSlot[];
  const items: OwnedItem[] = [];
  const equipped = emptyEquipment();
  slots.forEach((slot, i) => {
    const pool = kit[slot as keyof typeof kit] as readonly string[];
    const itemId = rng.pick([...pool]);
    const instanceId = newItemInstanceId(itemId, salt + i + 1);
    items.push({ instanceId, itemId });
    equipped[slot] = instanceId;
  });
  return { items, equipped };
}

export function summonHero(
  pity: number,
  seedParts: (string | number)[],
): {
  hero: OwnedHero;
  items: OwnedItem[];
  gearTier: GearTier;
  gearScore: number;
  nextPity: number;
} {
  const seed = hashSeed(...seedParts);
  const rng = createRng(seed);
  const def = rng.pick(HEROES);
  const band = rollKitBand(rng, pity);
  const { items, equipped } = pickKit(rng, band, seed);
  const hero: OwnedHero = {
    instanceId: newHeroInstanceId(def.id, seed),
    heroId: def.id,
    level: 1,
    stars: 1,
    xp: 0,
    equipped,
    unlockedNodes: [],
  };
  const gearScore = items.reduce((sum, it) => {
    const d = ITEM_BY_ID[it.itemId];
    return sum + (d?.power ?? 0);
  }, 0);
  const gearTier = tierFromGearScore(gearScore);
  return {
    hero,
    items,
    gearTier,
    gearScore,
    nextPity: gearTier === "epic" || gearTier === "legendary" ? 0 : pity + 1,
  };
}

export function applySummonToProgress(
  progress: PlayerProgress,
  result: ReturnType<typeof summonHero>,
  summonCost: number,
): PlayerProgress {
  return {
    ...progress,
    shards: progress.shards - summonCost,
    heroes: [...progress.heroes, result.hero],
    inventory: [...progress.inventory, ...result.items],
    summonPity: result.nextPity,
  };
}

export function verifySummonGear(
  hero: OwnedHero,
  items: OwnedItem[],
): number {
  return computeGearScore(hero, items);
}
