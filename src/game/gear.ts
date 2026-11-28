import { ENCHANT_POWER_PER_RANK } from "@/content/constants";
import { ITEM_BY_ID } from "@/content/items";
import { classCanEquip } from "./classGear";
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

export const EQUIP_SLOTS: EquipSlot[] = [
  "head",
  "neck",
  "shoulders",
  "back",
  "chest",
  "wrists",
  "hands",
  "waist",
  "legs",
  "feet",
  "finger1",
  "finger2",
  "trinket1",
  "trinket2",
  "mainHand",
  "offHand",
];

export const SLOT_LABEL: Record<EquipSlot, string> = {
  head: "Head",
  neck: "Neck",
  shoulders: "Shoulders",
  back: "Back",
  chest: "Chest",
  wrists: "Wrists",
  hands: "Hands",
  waist: "Waist",
  legs: "Legs",
  feet: "Feet",
  finger1: "Finger",
  finger2: "Finger",
  trinket1: "Trinket",
  trinket2: "Trinket",
  mainHand: "Main Hand",
  offHand: "Off Hand",
};

/** Left column of the character pane (top → bottom). */
export const PANE_LEFT: EquipSlot[] = [
  "head",
  "neck",
  "shoulders",
  "back",
  "chest",
  "wrists",
  "hands",
];

/** Right column of the character pane (top → bottom). */
export const PANE_RIGHT: EquipSlot[] = [
  "waist",
  "legs",
  "feet",
  "finger1",
  "finger2",
  "trinket1",
  "trinket2",
];

/** Bottom weapon row. */
export const PANE_WEAPONS: EquipSlot[] = ["mainHand", "offHand"];

export const MAX_HERO_STARS = 6;
export const EPIC_GEAR_PITY = 40;

export function emptyEquipment(): HeroEquipment {
  return {
    head: null,
    neck: null,
    shoulders: null,
    back: null,
    chest: null,
    wrists: null,
    hands: null,
    waist: null,
    legs: null,
    feet: null,
    finger1: null,
    finger2: null,
    trinket1: null,
    trinket2: null,
    mainHand: null,
    offHand: null,
  };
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

/** Base item power × enchant ranks. */
export function ownedItemPower(owned: OwnedItem): number {
  const def = ITEM_BY_ID[owned.itemId];
  if (!def) return 0;
  const enchant = Math.max(0, owned.enchantLevel ?? 0);
  return Math.round(def.power * (1 + enchant * ENCHANT_POWER_PER_RANK));
}

export function computeGearScore(
  hero: OwnedHero,
  inventory: OwnedItem[],
): number {
  let total = 0;
  for (const slot of EQUIP_SLOTS) {
    const owned = itemByInstance(inventory, hero.equipped[slot]);
    if (!owned) continue;
    total += ownedItemPower(owned);
  }
  return total;
}

/** Sum of equipped gear scores across the current party. */
export function partyGearScore(progress: PlayerProgress): number {
  const heroById = Object.fromEntries(
    progress.heroes.map((h) => [h.instanceId, h]),
  );
  let total = 0;
  for (const slot of progress.team) {
    if (!slot.instanceId) continue;
    const hero = heroById[slot.instanceId];
    if (hero) total += computeGearScore(hero, progress.inventory);
  }
  return total;
}

/** Average level of heroes currently on the team. */
export function partyAverageLevel(progress: PlayerProgress): number {
  const heroById = Object.fromEntries(
    progress.heroes.map((h) => [h.instanceId, h]),
  );
  const levels: number[] = [];
  for (const slot of progress.team) {
    if (!slot.instanceId) continue;
    const hero = heroById[slot.instanceId];
    if (hero) levels.push(hero.level);
  }
  if (!levels.length) return 1;
  return Math.round(levels.reduce((a, b) => a + b, 0) / levels.length);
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

/** Finger / trinket pairs are interchangeable. */
export function slotFamily(slot: EquipSlot): EquipSlot[] {
  if (slot === "finger1" || slot === "finger2") return ["finger1", "finger2"];
  if (slot === "trinket1" || slot === "trinket2")
    return ["trinket1", "trinket2"];
  return [slot];
}

export function itemFitsSlot(itemSlot: EquipSlot, target: EquipSlot): boolean {
  return slotFamily(target).includes(itemSlot);
}

export function freeItemsForSlot(
  progress: PlayerProgress,
  slot: EquipSlot,
  className?: string,
): OwnedItem[] {
  return freeInventoryItems(progress).filter((i) => {
    const def = ITEM_BY_ID[i.itemId];
    if (!def || !itemFitsSlot(def.slot, slot)) return false;
    if (!className) return true;
    return classCanEquip(className, def);
  });
}

/** Power currently worn in a slot (0 if empty). */
export function equippedSlotPower(
  hero: OwnedHero,
  inventory: OwnedItem[],
  slot: EquipSlot,
): number {
  const worn = itemByInstance(inventory, hero.equipped[slot]);
  return worn ? ownedItemPower(worn) : 0;
}

/**
 * Class-legal free inventory pieces stronger than what is equipped
 * (or any legal piece when the slot is empty).
 */
export function betterItemsForSlot(
  progress: PlayerProgress,
  hero: OwnedHero,
  slot: EquipSlot,
  className: string,
): OwnedItem[] {
  const current = equippedSlotPower(hero, progress.inventory, slot);
  return freeItemsForSlot(progress, slot, className).filter(
    (i) => ownedItemPower(i) > current,
  );
}

export function hasBetterGearForSlot(
  progress: PlayerProgress,
  hero: OwnedHero,
  slot: EquipSlot,
  className: string,
): boolean {
  return betterItemsForSlot(progress, hero, slot, className).length > 0;
}

/** Slots where inventory holds an easy upgrade for this hero. */
export function slotsWithBetterGear(
  progress: PlayerProgress,
  hero: OwnedHero,
  className: string,
): EquipSlot[] {
  return EQUIP_SLOTS.filter((slot) =>
    hasBetterGearForSlot(progress, hero, slot, className),
  );
}

/** Slot-matching free items this class is not allowed to wear. */
export function blockedItemsForSlot(
  progress: PlayerProgress,
  slot: EquipSlot,
  className: string,
): OwnedItem[] {
  return freeInventoryItems(progress).filter((i) => {
    const def = ITEM_BY_ID[i.itemId];
    if (!def || !itemFitsSlot(def.slot, slot)) return false;
    return !classCanEquip(className, def);
  });
}

export function newItemInstanceId(itemId: string, salt: number): string {
  return `item-${itemId}-${salt.toString(36)}`;
}
