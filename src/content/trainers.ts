import type { CraftMenuCategory } from "@/game/types";
import { trainerRecipes } from "@/content/recipes";

/** One NPC trainer per forge craft menu — sells that type's gold-unlock basics. */
export interface CraftTrainerDef {
  id: CraftMenuCategory;
  name: string;
  title: string;
  blurb: string;
  glyph: string;
  label: string;
}

export const CRAFT_TRAINERS: CraftTrainerDef[] = [
  {
    id: "cloth",
    label: "Cloth",
    name: "Maestra Quill",
    title: "Cloth trainer",
    blurb: "Spins meadow linen into starter cloth patterns.",
    glyph: "✂",
  },
  {
    id: "leather",
    label: "Leather",
    name: "Tanner Bramble",
    title: "Leather trainer",
    blurb: "Cures pasture hides for scout and duelist patterns.",
    glyph: "◈",
  },
  {
    id: "mail",
    label: "Mail",
    name: "Chainwright Moss",
    title: "Mail trainer",
    blurb: "Links fen reed and bog silk into starter mail.",
    glyph: "⊕",
  },
  {
    id: "plate",
    label: "Plate",
    name: "Armorer Flint",
    title: "Plate trainer",
    blurb: "Hammers Copperwell nuggets into starter plate.",
    glyph: "⛨",
  },
  {
    id: "weapons",
    label: "Weapons",
    name: "Weaponsmith Varr",
    title: "Weapons trainer",
    blurb: "Forges meadow copper into reliable field blades.",
    glyph: "⚔",
  },
  {
    id: "jewelry",
    label: "Jewelry",
    name: "Jeweler Lumen",
    title: "Jewelry trainer",
    blurb: "Sets crypt dust and herbs into starter jewelry.",
    glyph: "◇",
  },
];

export const CRAFT_TRAINER_BY_ID = Object.fromEntries(
  CRAFT_TRAINERS.map((t) => [t.id, t]),
) as Record<CraftMenuCategory, CraftTrainerDef>;

export function isCraftTrainerId(id: string): id is CraftMenuCategory {
  return CRAFT_TRAINERS.some((t) => t.id === id);
}

/** Trainer that sells this recipe's pattern (if it is a trainer basic). */
export function trainerForRecipeCategory(
  category: CraftMenuCategory,
): CraftTrainerDef {
  return CRAFT_TRAINER_BY_ID[category];
}

/** How many basics this trainer sells / how many the player knows. */
export function trainerRecipeCounts(
  category: CraftMenuCategory,
  knownRecipeIds: string[],
): { known: number; total: number } {
  const recipes = trainerRecipes(category);
  const known = new Set(knownRecipeIds);
  return {
    known: recipes.filter((r) => known.has(r.id)).length,
    total: recipes.length,
  };
}
