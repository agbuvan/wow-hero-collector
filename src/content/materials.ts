import type { MaterialDef } from "@/game/types";

/** Crafting materials farmed from forever leveling zones. */
export const MATERIALS: MaterialDef[] = [
  // Tier 1 — Brindle Meadows
  {
    id: "coarse-linen",
    name: "Coarse Linen",
    kind: "cloth",
    tier: 1,
    blurb: "Rough meadow fiber spun for starter clothwork.",
  },
  {
    id: "soft-hide",
    name: "Soft Hide",
    kind: "leather",
    tier: 1,
    blurb: "Light pasture leather from meadow beasts.",
  },
  {
    id: "meadow-herb",
    name: "Meadow Herb",
    kind: "herb",
    tier: 1,
    blurb: "Common greenery along Willowbrook lanes.",
  },

  // Tier 2 — Hollowfen Reach
  {
    id: "bog-silk",
    name: "Bog Silk",
    kind: "cloth",
    tier: 2,
    blurb: "Damp filament pulled from fen nests.",
  },
  {
    id: "marsh-hide",
    name: "Marsh Hide",
    kind: "leather",
    tier: 2,
    blurb: "Waterlogged leather cured for swamp gear.",
  },
  {
    id: "fen-reed",
    name: "Fen Reed",
    kind: "herb",
    tier: 2,
    blurb: "Hollow stems used in salves and bindings.",
  },

  // Tier 3 — Ashen Marches
  {
    id: "cinder-ore",
    name: "Cinder Ore",
    kind: "ore",
    tier: 3,
    blurb: "Smoldering rock from Ember Pact roads.",
  },
  {
    id: "scorched-hide",
    name: "Scorched Hide",
    kind: "leather",
    tier: 3,
    blurb: "Fire-toughened leather from ashen beasts.",
  },
  {
    id: "emberwort",
    name: "Emberwort",
    kind: "herb",
    tier: 3,
    blurb: "Heat-loving weed that sparks when crushed.",
  },

  // Tier 4 — Mistshore
  {
    id: "tide-silk",
    name: "Tide Silk",
    kind: "cloth",
    tier: 4,
    blurb: "Salt-sheened thread from fogcoast wrecks.",
  },
  {
    id: "brine-salt",
    name: "Brine Salt",
    kind: "essence",
    tier: 4,
    blurb: "Crystal salt for tempering and alchemy.",
  },
  {
    id: "fogbloom",
    name: "Fogbloom",
    kind: "herb",
    tier: 4,
    blurb: "Pale blossoms that open only in sea mist.",
  },

  // Tier 5 — Thornveil Wilds
  {
    id: "wildfiber",
    name: "Wildfiber",
    kind: "cloth",
    tier: 5,
    blurb: "Twining plant-cloth from Thornveil thickets.",
  },
  {
    id: "briar-leather",
    name: "Briar Leather",
    kind: "leather",
    tier: 5,
    blurb: "Thorn-scored hide prized by Wardens.",
  },
  {
    id: "thornroot",
    name: "Thornroot",
    kind: "herb",
    tier: 5,
    blurb: "Bitter root used in poisons and tonics.",
  },

  // Tier 6 — Cinderpeak Foothills
  {
    id: "volcanic-ore",
    name: "Volcanic Ore",
    kind: "ore",
    tier: 6,
    blurb: "Dense ore veined with living heat.",
  },
  {
    id: "basalt-shard",
    name: "Basalt Shard",
    kind: "essence",
    tier: 6,
    blurb: "Fractured mountain glass for hard fittings.",
  },
  {
    id: "ashfern",
    name: "Ashfern",
    kind: "herb",
    tier: 6,
    blurb: "Fern that thrives in forge-wind ash.",
  },

  // Tier 7 — Iron Reliquary
  {
    id: "relic-iron",
    name: "Relic Iron",
    kind: "ore",
    tier: 7,
    blurb: "Sacred scrap from oath-bound vaults.",
  },
  {
    id: "sanctified-cloth",
    name: "Sanctified Cloth",
    kind: "cloth",
    tier: 7,
    blurb: "Blessed weave recovered from reliquaries.",
  },
  {
    id: "pale-marrow",
    name: "Pale Marrow",
    kind: "essence",
    tier: 7,
    blurb: "Ossified essence used in solemn rites.",
  },

  // Tier 8 — Astral Heights
  {
    id: "starweave-thread",
    name: "Starweave Thread",
    kind: "cloth",
    tier: 8,
    blurb: "Thread that gleams like a night sky.",
  },
  {
    id: "void-ore",
    name: "Void Ore",
    kind: "ore",
    tier: 8,
    blurb: "Heavy ore humming with astral silence.",
  },
  {
    id: "luminous-petal",
    name: "Luminous Petal",
    kind: "herb",
    tier: 8,
    blurb: "Petals that store starlight for craft.",
  },
];

export const MATERIAL_BY_ID = Object.fromEntries(
  MATERIALS.map((m) => [m.id, m]),
) as Record<string, MaterialDef>;

export const MATERIAL_KIND_LABEL: Record<MaterialDef["kind"], string> = {
  cloth: "Cloth",
  ore: "Ore",
  leather: "Leather",
  herb: "Herb",
  essence: "Essence",
};
