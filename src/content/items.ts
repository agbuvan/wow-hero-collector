import type { EquipSlot, ItemDef } from "@/game/types";

const ALL_SLOTS: EquipSlot[] = [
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

/** Relic catalog — power sums into gear score when equipped. */
export const ITEMS: ItemDef[] = [
  // Main hand
  { id: "oak-blade", name: "Oak Blade", slot: "mainHand", power: 18 },
  { id: "tide-cutter", name: "Tide Cutter", slot: "mainHand", power: 32 },
  { id: "ember-glaive", name: "Ember Glaive", slot: "mainHand", power: 48 },
  { id: "starfall-edge", name: "Starfall Edge", slot: "mainHand", power: 72 },
  { id: "celestial-brand", name: "Celestial Brand", slot: "mainHand", power: 110 },
  { id: "thorn-recurve", name: "Thorn Recurve", slot: "mainHand", power: 36 },
  { id: "void-scepter", name: "Void Scepter", slot: "mainHand", power: 55 },
  { id: "gilded-rapier", name: "Gilded Rapier", slot: "mainHand", power: 64 },
  // Off hand
  { id: "oak-buckler", name: "Oak Buckler", slot: "offHand", power: 10 },
  { id: "tide-ward", name: "Tide Ward", slot: "offHand", power: 22 },
  { id: "ember-focus", name: "Ember Focus", slot: "offHand", power: 34 },
  { id: "astral-orb", name: "Astral Orb", slot: "offHand", power: 50 },
  { id: "honor-aegis-guard", name: "Honor Guard", slot: "offHand", power: 78 },
  // Chest
  { id: "traveler-mail", name: "Traveler Mail", slot: "chest", power: 16 },
  { id: "reef-plate", name: "Reef Plate", slot: "chest", power: 30 },
  { id: "ashen-cuirass", name: "Ashen Cuirass", slot: "chest", power: 46 },
  { id: "astral-vestments", name: "Astral Vestments", slot: "chest", power: 70 },
  { id: "honor-aegis", name: "Honor Aegis", slot: "chest", power: 105 },
  { id: "leafscale-coat", name: "Leafscale Coat", slot: "chest", power: 34 },
  { id: "obsidian-robes", name: "Obsidian Robes", slot: "chest", power: 52 },
  { id: "crimson-plate", name: "Crimson Plate", slot: "chest", power: 60 },
  // Head
  { id: "traveler-hood", name: "Traveler Hood", slot: "head", power: 8 },
  { id: "reef-helm", name: "Reef Helm", slot: "head", power: 18 },
  { id: "ashen-crown", name: "Ashen Crown", slot: "head", power: 28 },
  { id: "starlit-circlet", name: "Starlit Circlet", slot: "head", power: 42 },
  // Neck
  { id: "copper-band", name: "Copper Band", slot: "neck", power: 12 },
  { id: "moonlit-charm", name: "Moonlit Charm", slot: "neck", power: 26 },
  { id: "starweave-amulet", name: "Starweave Amulet", slot: "neck", power: 62 },
  { id: "veil-pendant", name: "Veil Pendant", slot: "neck", power: 44 },
  // Shoulders
  { id: "traveler-pads", name: "Traveler Pads", slot: "shoulders", power: 7 },
  { id: "reef-pauldrons", name: "Reef Pauldrons", slot: "shoulders", power: 16 },
  { id: "ashen-mantle", name: "Ashen Mantle", slot: "shoulders", power: 26 },
  { id: "astral-epaulets", name: "Astral Epaulets", slot: "shoulders", power: 40 },
  // Back
  { id: "travel-cloak", name: "Travel Cloak", slot: "back", power: 6 },
  { id: "tide-cape", name: "Tide Cape", slot: "back", power: 14 },
  { id: "cinder-drape", name: "Cinder Drape", slot: "back", power: 24 },
  { id: "starweave-cloak", name: "Starweave Cloak", slot: "back", power: 38 },
  // Wrists
  { id: "leather-cuffs", name: "Leather Cuffs", slot: "wrists", power: 5 },
  { id: "reef-bracers", name: "Reef Bracers", slot: "wrists", power: 12 },
  { id: "ashen-bands", name: "Ashen Bands", slot: "wrists", power: 20 },
  { id: "void-bracers", name: "Void Bracers", slot: "wrists", power: 32 },
  // Hands
  { id: "traveler-gloves", name: "Traveler Gloves", slot: "hands", power: 6 },
  { id: "reef-gauntlets", name: "Reef Gauntlets", slot: "hands", power: 14 },
  { id: "ashen-grips", name: "Ashen Grips", slot: "hands", power: 22 },
  { id: "starlit-gloves", name: "Starlit Gloves", slot: "hands", power: 36 },
  // Waist
  { id: "rope-belt", name: "Rope Belt", slot: "waist", power: 5 },
  { id: "reef-girdle", name: "Reef Girdle", slot: "waist", power: 13 },
  { id: "ashen-sash", name: "Ashen Sash", slot: "waist", power: 21 },
  { id: "honor-belt", name: "Honor Belt", slot: "waist", power: 34 },
  // Legs
  { id: "traveler-pants", name: "Traveler Pants", slot: "legs", power: 9 },
  { id: "reef-greaves", name: "Reef Greaves", slot: "legs", power: 20 },
  { id: "ashen-leggings", name: "Ashen Leggings", slot: "legs", power: 30 },
  { id: "astral-trousers", name: "Astral Trousers", slot: "legs", power: 46 },
  // Feet
  { id: "traveler-boots", name: "Traveler Boots", slot: "feet", power: 7 },
  { id: "reef-sabatons", name: "Reef Sabatons", slot: "feet", power: 15 },
  { id: "ashen-treads", name: "Ashen Treads", slot: "feet", power: 24 },
  { id: "starlit-boots", name: "Starlit Boots", slot: "feet", power: 38 },
  // Rings
  { id: "cinder-signet", name: "Cinder Signet", slot: "finger1", power: 40 },
  { id: "grove-talisman", name: "Grove Band", slot: "finger1", power: 28 },
  { id: "lion-brooch", name: "Lion Ring", slot: "finger1", power: 58 },
  { id: "copper-ring", name: "Copper Ring", slot: "finger1", power: 10 },
  { id: "tide-band", name: "Tide Band", slot: "finger2", power: 11 },
  { id: "ember-loop", name: "Ember Loop", slot: "finger2", power: 22 },
  { id: "starweave-ring", name: "Starweave Ring", slot: "finger2", power: 48 },
  { id: "veil-circle", name: "Veil Circle", slot: "finger2", power: 36 },
  // Trinkets
  { id: "lucky-pebble", name: "Lucky Pebble", slot: "trinket1", power: 8 },
  { id: "ember-charm", name: "Ember Charm", slot: "trinket1", power: 20 },
  { id: "eternal-crest", name: "Eternal Crest", slot: "trinket1", power: 95 },
  { id: "grove-token", name: "Grove Token", slot: "trinket1", power: 30 },
  { id: "worn-idol", name: "Worn Idol", slot: "trinket2", power: 9 },
  { id: "tide-idol", name: "Tide Idol", slot: "trinket2", power: 21 },
  { id: "void-relic", name: "Void Relic", slot: "trinket2", power: 45 },
  { id: "honor-seal", name: "Honor Seal", slot: "trinket2", power: 70 },
];

export const ITEM_BY_ID = Object.fromEntries(
  ITEMS.map((i) => [i.id, i]),
) as Record<string, ItemDef>;

export const ITEMS_BY_SLOT = Object.fromEntries(
  ALL_SLOTS.map((s) => [s, ITEMS.filter((i) => i.slot === s)]),
) as Record<EquipSlot, ItemDef[]>;

/** Starter kit — main hand, chest, neck (~46 GS). */
export const STARTER_ITEM_IDS = [
  "oak-blade",
  "traveler-mail",
  "copper-band",
] as const;

export const STARTER_EQUIP_SLOTS: EquipSlot[] = [
  "mainHand",
  "chest",
  "neck",
];

/** Summon kit bands — core slots filled; rest stay empty placeholders. */
export const KIT_BANDS = {
  uncommon: {
    mainHand: ["oak-blade", "tide-cutter"] as const,
    chest: ["traveler-mail", "reef-plate"] as const,
    neck: ["copper-band", "moonlit-charm"] as const,
  },
  rare: {
    mainHand: ["ember-glaive", "thorn-recurve", "gilded-rapier"] as const,
    chest: ["ashen-cuirass", "leafscale-coat", "crimson-plate"] as const,
    neck: ["veil-pendant", "moonlit-charm"] as const,
    offHand: ["tide-ward", "ember-focus"] as const,
    finger1: ["cinder-signet", "grove-talisman", "lion-brooch"] as const,
  },
  epic: {
    mainHand: ["starfall-edge", "void-scepter", "celestial-brand"] as const,
    chest: ["astral-vestments", "obsidian-robes", "honor-aegis"] as const,
    neck: ["starweave-amulet", "veil-pendant"] as const,
    offHand: ["astral-orb", "honor-aegis-guard"] as const,
    finger1: ["lion-brooch", "cinder-signet"] as const,
    finger2: ["starweave-ring", "veil-circle"] as const,
    trinket1: ["eternal-crest", "grove-token"] as const,
    head: ["starlit-circlet", "ashen-crown"] as const,
  },
} as const;
