import {
  MAX_ENCHANT_LEVEL,
  RECIPE_DUNGEON_CHANCE,
  RECIPE_FARM_CHANCE,
  RECIPE_QUEST_CLEAR_CHANCE,
} from "@/content/constants";
import { DUNGEON_BY_ID } from "@/content/dungeons";
import { ITEM_BY_ID } from "@/content/items";
import { MATERIAL_BY_ID } from "@/content/materials";
import {
  CRAFT_RECIPE_BY_ID,
  CRAFT_RECIPES,
  ENCHANT_COST_BY_RANK,
  isTrainerRecipe,
  recipeMenuCategory,
} from "@/content/recipes";
import { CRAFT_TRAINER_BY_ID } from "@/content/trainers";
import { REGIONS } from "@/content/stages";
import type { Rng } from "./rng";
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

export function knownRecipeSet(progress: PlayerProgress): Set<string> {
  return new Set(progress.knownRecipes ?? []);
}

/** True when the pattern is known (trainer purchase or grind drop). */
export function recipeUnlocked(
  progress: PlayerProgress,
  recipe: CraftRecipeDef,
): boolean {
  return knownRecipeSet(progress).has(recipe.id);
}

export function canLearnTrainerRecipe(
  progress: PlayerProgress,
  recipeId: string,
): { ok: true; cost: number } | { ok: false; error: string } {
  const recipe = CRAFT_RECIPE_BY_ID[recipeId];
  if (!recipe) return { ok: false, error: "Unknown recipe" };
  if (!isTrainerRecipe(recipe) || recipe.trainerCost == null) {
    return { ok: false, error: "Not sold by a craft trainer" };
  }
  if (recipeUnlocked(progress, recipe)) {
    return { ok: false, error: "Already known" };
  }
  if (progress.gold < recipe.trainerCost) {
    return { ok: false, error: "Not enough gold" };
  }
  return { ok: true, cost: recipe.trainerCost };
}

/** Spend gold to learn a starter/basic pattern from its craft-type trainer. */
export function learnTrainerRecipe(
  progress: PlayerProgress,
  recipeId: string,
): PlayerProgress | { error: string } {
  const check = canLearnTrainerRecipe(progress, recipeId);
  if (!check.ok) return { error: check.error };
  const known = new Set(progress.knownRecipes ?? []);
  known.add(recipeId);
  return {
    ...progress,
    gold: progress.gold - check.cost,
    knownRecipes: [...known],
  };
}

export function canAffordRecipe(
  progress: PlayerProgress,
  recipeId: string,
): { ok: true } | { ok: false; error: string } {
  const recipe = CRAFT_RECIPE_BY_ID[recipeId];
  if (!recipe) return { ok: false, error: "Unknown recipe" };
  if (!recipeUnlocked(progress, recipe)) {
    return { ok: false, error: "Recipe unknown" };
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

/** Vague farm hint for sealed (unknown) grind patterns — no recipe name. */
export function recipeDropHint(recipe: CraftRecipeDef): string {
  if (isTrainerRecipe(recipe)) {
    const trainer = CRAFT_TRAINER_BY_ID[recipeMenuCategory(recipe)];
    return `buy from ${trainer.name} (${trainer.title})`;
  }
  const parts: string[] = [];
  for (const src of recipe.drops) {
    if (src.regionId) {
      const region = REGIONS.find((r) => r.id === src.regionId);
      parts.push(region ? `farm ${region.name}` : "farm zones");
    }
    if (src.dungeonId) {
      const d = DUNGEON_BY_ID[src.dungeonId];
      parts.push(d ? `delve ${d.name}` : "delve dungeons");
    }
  }
  if (!parts.length) return "grind zones and dungeons";
  return parts.join(" or ");
}

/**
 * Roll crafting pattern drops for a zone victory.
 * Quest first-clears use a higher chance; forever farms stay scarce.
 */
export function rollRecipeDropsForStage(
  progress: PlayerProgress,
  regionId: string,
  questClear: boolean,
  rng: Rng,
): { knownRecipes: string[]; found: string[] } {
  const known = new Set(progress.knownRecipes ?? []);
  const found: string[] = [];
  const chance = questClear ? RECIPE_QUEST_CLEAR_CHANCE : RECIPE_FARM_CHANCE;

  for (const recipe of CRAFT_RECIPES) {
    if (known.has(recipe.id)) continue;
    if (isTrainerRecipe(recipe) || recipe.drops.length === 0) continue;
    const matches = recipe.drops.some((d) => d.regionId === regionId);
    if (!matches) continue;
    if (rng.next() > chance) continue;
    known.add(recipe.id);
    found.push(recipe.name);
  }

  return { knownRecipes: [...known], found };
}

/** Roll crafting pattern drops for a dungeon victory. */
export function rollRecipeDropsForDungeon(
  progress: PlayerProgress,
  dungeonId: string,
  rng: Rng,
): { knownRecipes: string[]; found: string[] } {
  const known = new Set(progress.knownRecipes ?? []);
  const found: string[] = [];

  for (const recipe of CRAFT_RECIPES) {
    if (known.has(recipe.id)) continue;
    if (isTrainerRecipe(recipe) || recipe.drops.length === 0) continue;
    const matches = recipe.drops.some((d) => d.dungeonId === dungeonId);
    if (!matches) continue;
    if (rng.next() > RECIPE_DUNGEON_CHANCE) continue;
    known.add(recipe.id);
    found.push(recipe.name);
  }

  return { knownRecipes: [...known], found };
}
