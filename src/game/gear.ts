import { ITEM_BY_ID } from "@/content/items";
import type {
  EquipSlot,
  GearTier,
  HeroEquipment,
  OwnedHero,
  OwnedItem,
  PlayerProgress,
} from "./types";

/** Equipped gear score drives Epic/Legendary — not innate hero rarity. */
export const GEAR_TIER_THRESHOLDS = {
  uncommon: 0,
  rare: 100,
  epic: 250,
  legendary: 500,
} as const;

export const GEAR_TIER_LABEL: Record<GearTier, string> = {
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

export const EQUIP_SLOTS: EquipSlot[] = ["weapon", "armor", "accessory"];

export const MAX_HERO_STARS = 6;
export const EPIC_GEAR_PITY = 40;

export function emptyEquipment(): HeroEquipment {
  return { weapon: null, armor: null, accessory: null };
}

export function tierFromGearScore(gearScore: number): GearTier {
  if (gearScore >= GEAR_TIER_THRESHOLDS.legendary) return "legendary";
  if (gearScore >= GEAR_TIER_THRESHOLDS.epic) return "epic";
  if (gearScore >= GEAR_TIER_THRESHOLDS.rare) return "rare";
  return "uncommon";
}

export function gearTierClass(tier: GearTier): string {
  return `gear-${tier}`;
}

export function gearStatMultiplier(gearScore: number): number {
  return 1 + Math.max(0, gearScore) * 0.0012;
}

/** Star bonus on combat (from duplicate ascension). */
export function starStatMultiplier(stars: number): number {
  return 1 + Math.max(0, stars - 1) * 0.04;
}

export function itemByInstance(
  inventory: OwnedItem[],
  instanceId: string | null | undefined,
): OwnedItem | null {
  if (!instanceId) return null;
  return inventory.find((i) => i.instanceId === instanceId) ?? null;
}

export function computeGearScore(
  hero: OwnedHero,
  inventory: OwnedItem[],
): number {
  let total = 0;
  for (const slot of EQUIP_SLOTS) {
    const owned = itemByInstance(inventory, hero.equipped[slot]);
    if (!owned) continue;
    const def = ITEM_BY_ID[owned.itemId];
    if (def) total += def.power;
  }
  return total;
}

export function equippedItemIds(heroes: OwnedHero[]): Set<string> {
  const used = new Set<string>();
  for (const h of heroes) {
    for (const slot of EQUIP_SLOTS) {
      const id = h.equipped[slot];
      if (id) used.add(id);
    }
  }
  return used;
}

/** Inventory pieces not currently on any hero. */
export function freeInventoryItems(progress: PlayerProgress): OwnedItem[] {
  const used = equippedItemIds(progress.heroes);
  return progress.inventory.filter((i) => !used.has(i.instanceId));
}

export function freeItemsForSlot(
  progress: PlayerProgress,
  slot: EquipSlot,
): OwnedItem[] {
  return freeInventoryItems(progress).filter((i) => {
    const def = ITEM_BY_ID[i.itemId];
    return def?.slot === slot;
  });
}

export function newItemInstanceId(itemId: string, salt: number): string {
  return `item-${itemId}-${salt.toString(36)}`;
}
