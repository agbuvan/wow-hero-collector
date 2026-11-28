import {
  MAX_ENCHANT_LEVEL,
} from "@/content/constants";
import { ITEM_BY_ID } from "@/content/items";
import { MATERIAL_BY_ID } from "@/content/materials";
import {
  CRAFT_RECIPE_BY_ID,
  ENCHANT_COST_BY_RANK,
} from "@/content/recipes";
import { DUNGEON_BY_ID } from "@/content/dungeons";
import { newItemInstanceId } from "./gear";
import { hashSeed } from "./rng";
import type {
  CraftRecipeDef,
  OwnedItem,
  PlayerProgress,
} from "./types";

function hasMaterials(
  progress: PlayerProgress,
  needs: { materialId: string; amount: number }[],
): boolean {
  const bag = progress.materials ?? {};
  return needs.every((n) => (bag[n.materialId] ?? 0) >= n.amount);
}

function spendMaterials(
  progress: PlayerProgress,
  needs: { materialId: string; amount: number }[],
): Record<string, number> {
  const bag = { ...(progress.materials ?? {}) };
  for (const n of needs) {
    bag[n.materialId] = (bag[n.materialId] ?? 0) - n.amount;
    if (bag[n.materialId]! <= 0) delete bag[n.materialId];
  }
  return bag;
}

export function recipeUnlocked(
  progress: PlayerProgress,
  recipe: CraftRecipeDef,
): boolean {
  if (recipe.requiresStageId) {
    if (!progress.stages[recipe.requiresStageId]?.cleared) return false;
  }
  if (recipe.requiresDungeonId) {
    const d = progress.dungeons?.[recipe.requiresDungeonId];
    if (!d || d.clears < 1) return false;
  }
  return true;
}

export function canAffordRecipe(
  progress: PlayerProgress,
  recipeId: string,
): { ok: true } | { ok: false; error: string } {
  const recipe = CRAFT_RECIPE_BY_ID[recipeId];
  if (!recipe) return { ok: false, error: "Unknown recipe" };
  if (!recipeUnlocked(progress, recipe)) {
    return { ok: false, error: "Recipe locked" };
  }
  if (progress.gold < recipe.goldCost) {
    return { ok: false, error: "Not enough gold" };
  }
  if (!hasMaterials(progress, recipe.materials)) {
    return { ok: false, error: "Missing materials" };
  }
  const def = ITEM_BY_ID[recipe.itemId];
  if (!def) return { ok: false, error: "Unknown craft result" };
  return { ok: true };
}

export function craftItem(
  progress: PlayerProgress,
  recipeId: string,
): PlayerProgress | { error: string } {
  const recipe = CRAFT_RECIPE_BY_ID[recipeId];
  if (!recipe) return { error: "Unknown recipe" };
  const check = canAffordRecipe(progress, recipeId);
  if (!check.ok) return { error: check.error };

  const item: OwnedItem = {
    instanceId: newItemInstanceId(
      recipe.itemId,
      hashSeed(recipeId, progress.inventory.length, Date.now()),
    ),
    itemId: recipe.itemId,
    enchantLevel: 0,
  };

  return {
    ...progress,
    gold: progress.gold - recipe.goldCost,
    materials: spendMaterials(progress, recipe.materials),
    inventory: [...progress.inventory, item],
  };
}

export function canEnchantItem(
  progress: PlayerProgress,
  itemInstanceId: string,
): { ok: true; nextRank: number } | { ok: false; error: string } {
  const owned = progress.inventory.find((i) => i.instanceId === itemInstanceId);
  if (!owned) return { ok: false, error: "Item not in inventory" };
  const def = ITEM_BY_ID[owned.itemId];
  if (!def) return { ok: false, error: "Unknown item" };
  const current = owned.enchantLevel ?? 0;
  if (current >= MAX_ENCHANT_LEVEL) {
    return { ok: false, error: "Max enchant reached" };
  }
  const nextRank = current + 1;
  const cost = ENCHANT_COST_BY_RANK[nextRank];
  if (!cost) return { ok: false, error: "No enchant recipe for rank" };
  if (progress.gold < cost.goldCost) {
    return { ok: false, error: "Not enough gold" };
  }
  if (!hasMaterials(progress, cost.materials)) {
    return { ok: false, error: "Missing materials" };
  }
  return { ok: true, nextRank };
}

export function enchantItem(
  progress: PlayerProgress,
  itemInstanceId: string,
): PlayerProgress | { error: string } {
  const check = canEnchantItem(progress, itemInstanceId);
  if (!check.ok) return { error: check.error };
  const cost = ENCHANT_COST_BY_RANK[check.nextRank]!;
  return {
    ...progress,
    gold: progress.gold - cost.goldCost,
    materials: spendMaterials(progress, cost.materials),
    inventory: progress.inventory.map((i) =>
      i.instanceId === itemInstanceId
        ? { ...i, enchantLevel: check.nextRank }
        : i,
    ),
  };
}

export function materialLabel(materialId: string): string {
  return MATERIAL_BY_ID[materialId]?.name ?? materialId;
}

export function dungeonUnlockHint(dungeonId: string): string {
  const d = DUNGEON_BY_ID[dungeonId];
  return d ? `Clear ${d.name} once` : "Clear required dungeon";
}
