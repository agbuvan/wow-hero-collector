import { isHeroClass } from "@/content/classes";
import { ITEM_BY_ID } from "@/content/items";
import type { ItemDef, OwnedItem } from "./types";

export function classCanEquip(className: string, item: ItemDef): boolean {
  if (!isHeroClass(className)) return false;
  return item.allowedClasses.includes(className);
}

export function classEquipError(
  className: string,
  item: ItemDef,
): string | null {
  if (classCanEquip(className, item)) return null;
  const label = isHeroClass(className) ? className : "This class";
  return `${label} can't wear ${item.name}`;
}

export function filterItemsForClass(
  items: OwnedItem[],
  className: string,
): { allowed: OwnedItem[]; blocked: OwnedItem[] } {
  const allowed: OwnedItem[] = [];
  const blocked: OwnedItem[] = [];
  for (const owned of items) {
    const def = ITEM_BY_ID[owned.itemId];
    if (!def) continue;
    if (classCanEquip(className, def)) allowed.push(owned);
    else blocked.push(owned);
  }
  return { allowed, blocked };
}
