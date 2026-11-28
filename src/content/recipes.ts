import { ITEM_BY_ID } from "@/content/items";
import type {
  CraftMenuCategory,
  CraftRecipeDef,
  EnchantCostDef,
} from "@/game/types";

/**
 * Forge recipes.
 * Starter/basic patterns are bought from the matching craft-type trainer for gold.
 * Higher/rarer patterns drop while grinding zones and dungeons.
 */
export const CRAFT_RECIPES: CraftRecipeDef[] = [
  {
    id: "craft-linen-cowl",
    name: "Linen Cowl",
    blurb: "Starter cloth headpiece from meadow fiber.",
    itemId: "linen-cowl",
    goldCost: 25,
    trainerCost: 12,
    materials: [
      { materialId: "coarse-linen", amount: 6 },
      { materialId: "meadow-herb", amount: 3 },
    ],
    drops: [],
  },
  {
    id: "craft-hide-jerkin",
    name: "Hide Jerkin",
    blurb: "Pasture leather chest for scouts and duelists.",
    itemId: "hide-jerkin",
    goldCost: 35,
    trainerCost: 20,
    materials: [
      { materialId: "soft-hide", amount: 8 },
      { materialId: "coarse-linen", amount: 4 },
    ],
    drops: [],
  },
  {
    id: "craft-reed-mail",
    name: "Reed Mail",
    blurb: "Fen-woven mail that shrugs off bog blades.",
    itemId: "reed-mail",
    goldCost: 50,
    trainerCost: 35,
    materials: [
      { materialId: "bog-silk", amount: 6 },
      { materialId: "marsh-hide", amount: 5 },
      { materialId: "fen-reed", amount: 4 },
    ],
    drops: [],
  },
  {
    id: "craft-copper-greaves",
    name: "Copper Greaves",
    blurb: "Starter plate legs hammered from meadow copper.",
    itemId: "copper-greaves",
    goldCost: 40,
    trainerCost: 28,
    materials: [
      { materialId: "copper-nugget", amount: 8 },
      { materialId: "soft-hide", amount: 4 },
      { materialId: "meadow-herb", amount: 2 },
    ],
    drops: [],
  },
  {
    id: "craft-copper-shortsword",
    name: "Copper Shortsword",
    blurb: "Basic field blade forged at Copperwell.",
    itemId: "copper-shortsword",
    goldCost: 45,
    trainerCost: 32,
    materials: [
      { materialId: "copper-nugget", amount: 10 },
      { materialId: "soft-hide", amount: 3 },
      { materialId: "meadow-herb", amount: 2 },
    ],
    drops: [],
  },
  {
    id: "craft-focus-ring",
    name: "Focus Ring",
    blurb: "Universal ring tempered with crypt dust and herbs.",
    itemId: "enchanted-focus-ring",
    goldCost: 60,
    trainerCost: 30,
    materials: [
      { materialId: "meadow-herb", amount: 4 },
      { materialId: "fen-reed", amount: 3 },
      { materialId: "crypt-dust", amount: 3 },
    ],
    drops: [],
  },
  {
    id: "craft-ember-blade",
    name: "Ember-Tempered Blade",
    blurb: "Ashen ore folded into a reliable field sword.",
    itemId: "ember-tempered-blade",
    goldCost: 75,
    materials: [
      { materialId: "cinder-ore", amount: 8 },
      { materialId: "scorched-hide", amount: 4 },
      { materialId: "crypt-dust", amount: 2 },
    ],
    drops: [
      { regionId: "ashen-marches" },
      { dungeonId: "cinderhold-depths" },
    ],
  },
  {
    id: "craft-tide-robe",
    name: "Tide-Stitched Robe",
    blurb: "Salt-sheened cloth for casters of the fogcoast.",
    itemId: "tide-stitched-robe",
    goldCost: 95,
    materials: [
      { materialId: "tide-silk", amount: 8 },
      { materialId: "fogbloom", amount: 5 },
      { materialId: "brine-salt", amount: 4 },
    ],
    drops: [
      { regionId: "mistshore" },
      { dungeonId: "fogcoast-tidevault" },
    ],
  },
  {
    id: "craft-thornweave",
    name: "Thornweave Leggings",
    blurb: "Wildfiber leggings for Thornveil trails.",
    itemId: "thornweave-leggings",
    goldCost: 110,
    materials: [
      { materialId: "wildfiber", amount: 8 },
      { materialId: "briar-leather", amount: 6 },
      { materialId: "thornroot", amount: 4 },
    ],
    drops: [
      { regionId: "thornveil-wilds" },
      { dungeonId: "briarheart-spire" },
    ],
  },
  {
    id: "craft-peakforge-axe",
    name: "Peakforge Axe",
    blurb: "Volcanic ore axe forged for foothill warbands.",
    itemId: "peakforge-axe",
    goldCost: 140,
    materials: [
      { materialId: "volcanic-ore", amount: 10 },
      { materialId: "basalt-shard", amount: 5 },
      { materialId: "cinder-core", amount: 2 },
    ],
    drops: [
      { regionId: "cinderpeak-foothills" },
      { dungeonId: "basalt-maw" },
    ],
  },
  {
    id: "craft-oathbound-helm",
    name: "Oathbound Helm",
    blurb: "Relic iron helm for plate-bound champions.",
    itemId: "oathbound-helm",
    goldCost: 180,
    materials: [
      { materialId: "relic-iron", amount: 10 },
      { materialId: "sanctified-cloth", amount: 6 },
      { materialId: "oath-sigil", amount: 1 },
    ],
    drops: [
      { regionId: "iron-reliquary" },
      { dungeonId: "oathbreaker-keep" },
    ],
  },
  {
    id: "craft-starloom-staff",
    name: "Starloom Staff",
    blurb: "Astral-thread staff humming with height winds.",
    itemId: "starloom-staff",
    goldCost: 220,
    materials: [
      { materialId: "starweave-thread", amount: 10 },
      { materialId: "void-ore", amount: 6 },
      { materialId: "luminous-petal", amount: 5 },
      { materialId: "starfall-fragment", amount: 1 },
    ],
    drops: [
      { regionId: "astral-heights" },
      { dungeonId: "starfall-sanctum" },
    ],
  },
];

export const CRAFT_RECIPE_BY_ID = Object.fromEntries(
  CRAFT_RECIPES.map((r) => [r.id, r]),
) as Record<string, CraftRecipeDef>;

export const CRAFT_MENU_CATEGORIES: {
  id: CraftMenuCategory;
  label: string;
}[] = [
  { id: "cloth", label: "Cloth" },
  { id: "leather", label: "Leather" },
  { id: "mail", label: "Mail" },
  { id: "plate", label: "Plate" },
  { id: "weapons", label: "Weapons" },
  { id: "jewelry", label: "Jewelry" },
];

const JEWELRY_SLOTS = new Set([
  "neck",
  "finger1",
  "finger2",
  "trinket1",
  "trinket2",
]);

/** True when this pattern is sold by a craft-type trainer (not grind-dropped). */
export function isTrainerRecipe(recipe: CraftRecipeDef): boolean {
  return typeof recipe.trainerCost === "number" && recipe.trainerCost > 0;
}

/** Starter/basic patterns sold by trainers; optionally filtered to one craft type. */
export function trainerRecipes(
  category?: CraftMenuCategory,
): CraftRecipeDef[] {
  return CRAFT_RECIPES.filter(
    (r) =>
      isTrainerRecipe(r) &&
      (category == null || recipeMenuCategory(r) === category),
  );
}

/** Higher/rarer patterns that only drop while grinding. */
export function grindRecipes(): CraftRecipeDef[] {
  return CRAFT_RECIPES.filter((r) => !isTrainerRecipe(r));
}

/** Map a recipe to its forge menu from the crafted item's gear type. */
export function recipeMenuCategory(recipe: CraftRecipeDef): CraftMenuCategory {
  const item = ITEM_BY_ID[recipe.itemId];
  if (!item) return "weapons";
  if (item.weaponKind === "jewelry" || JEWELRY_SLOTS.has(item.slot)) {
    return "jewelry";
  }
  if (item.armorWeight) return item.armorWeight;
  return "weapons";
}

export function recipesForCategory(
  category: CraftMenuCategory,
): CraftRecipeDef[] {
  return CRAFT_RECIPES.filter((r) => recipeMenuCategory(r) === category);
}

/**
 * Enchant costs by rank. Higher ranks need dungeon essences.
 * Each rank adds ENCHANT_POWER_PER_RANK to item power.
 */
export const ENCHANT_COSTS: EnchantCostDef[] = [
  {
    rank: 1,
    goldCost: 20,
    materials: [
      { materialId: "meadow-herb", amount: 3 },
      { materialId: "crypt-dust", amount: 1 },
    ],
  },
  {
    rank: 2,
    goldCost: 40,
    materials: [
      { materialId: "fen-reed", amount: 4 },
      { materialId: "boglight-ichor", amount: 1 },
    ],
  },
  {
    rank: 3,
    goldCost: 70,
    materials: [
      { materialId: "emberwort", amount: 4 },
      { materialId: "cinder-core", amount: 2 },
    ],
  },
  {
    rank: 4,
    goldCost: 110,
    materials: [
      { materialId: "fogbloom", amount: 5 },
      { materialId: "mist-pearl", amount: 2 },
    ],
  },
  {
    rank: 5,
    goldCost: 160,
    materials: [
      { materialId: "thornroot", amount: 5 },
      { materialId: "briar-heart", amount: 2 },
      { materialId: "maw-ember", amount: 1 },
    ],
  },
  {
    rank: 6,
    goldCost: 240,
    materials: [
      { materialId: "pale-marrow", amount: 4 },
      { materialId: "oath-sigil", amount: 2 },
      { materialId: "starfall-fragment", amount: 1 },
    ],
  },
];

export const ENCHANT_COST_BY_RANK = Object.fromEntries(
  ENCHANT_COSTS.map((c) => [c.rank, c]),
) as Record<number, EnchantCostDef>;
