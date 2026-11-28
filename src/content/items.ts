import type { ItemDef } from "@/game/types";

/** Relic catalog — power sums into gear score when equipped. */
export const ITEMS: ItemDef[] = [
  // Weapons
  { id: "oak-blade", name: "Oak Blade", slot: "weapon", power: 18 },
  { id: "tide-cutter", name: "Tide Cutter", slot: "weapon", power: 32 },
  { id: "ember-glaive", name: "Ember Glaive", slot: "weapon", power: 48 },
  { id: "starfall-edge", name: "Starfall Edge", slot: "weapon", power: 72 },
  { id: "celestial-brand", name: "Celestial Brand", slot: "weapon", power: 110 },
  { id: "thorn-recurve", name: "Thorn Recurve", slot: "weapon", power: 36 },
  { id: "void-scepter", name: "Void Scepter", slot: "weapon", power: 55 },
  { id: "gilded-rapier", name: "Gilded Rapier", slot: "weapon", power: 64 },
  // Armor
  { id: "traveler-mail", name: "Traveler Mail", slot: "armor", power: 16 },
  { id: "reef-plate", name: "Reef Plate", slot: "armor", power: 30 },
  { id: "ashen-cuirass", name: "Ashen Cuirass", slot: "armor", power: 46 },
  { id: "astral-vestments", name: "Astral Vestments", slot: "armor", power: 70 },
  { id: "honor-aegis", name: "Honor Aegis", slot: "armor", power: 105 },
  { id: "leafscale-coat", name: "Leafscale Coat", slot: "armor", power: 34 },
  { id: "obsidian-robes", name: "Obsidian Robes", slot: "armor", power: 52 },
  { id: "crimson-plate", name: "Crimson Plate", slot: "armor", power: 60 },
  // Accessories
  { id: "copper-band", name: "Copper Band", slot: "accessory", power: 12 },
  { id: "moonlit-charm", name: "Moonlit Charm", slot: "accessory", power: 26 },
  { id: "cinder-signet", name: "Cinder Signet", slot: "accessory", power: 40 },
  { id: "starweave-amulet", name: "Starweave Amulet", slot: "accessory", power: 62 },
  { id: "eternal-crest", name: "Eternal Crest", slot: "accessory", power: 95 },
  { id: "grove-talisman", name: "Grove Talisman", slot: "accessory", power: 28 },
  { id: "veil-pendant", name: "Veil Pendant", slot: "accessory", power: 44 },
  { id: "lion-brooch", name: "Lion Brooch", slot: "accessory", power: 58 },
];

export const ITEM_BY_ID = Object.fromEntries(
  ITEMS.map((i) => [i.id, i]),
) as Record<string, ItemDef>;

export const ITEMS_BY_SLOT = {
  weapon: ITEMS.filter((i) => i.slot === "weapon"),
  armor: ITEMS.filter((i) => i.slot === "armor"),
  accessory: ITEMS.filter((i) => i.slot === "accessory"),
} as const;

/** Starter kit — modest uncommon set (~46 GS). */
export const STARTER_ITEM_IDS = [
  "oak-blade",
  "traveler-mail",
  "copper-band",
] as const;

/** Summon kit bands by total power target. */
export const KIT_BANDS = {
  uncommon: {
    weapon: ["oak-blade", "tide-cutter"] as const,
    armor: ["traveler-mail", "reef-plate"] as const,
    accessory: ["copper-band", "moonlit-charm"] as const,
  },
  rare: {
    weapon: ["ember-glaive", "thorn-recurve", "gilded-rapier"] as const,
    armor: ["ashen-cuirass", "leafscale-coat", "crimson-plate"] as const,
    accessory: ["cinder-signet", "grove-talisman", "lion-brooch"] as const,
  },
  epic: {
    weapon: ["starfall-edge", "void-scepter", "celestial-brand"] as const,
    armor: ["astral-vestments", "obsidian-robes", "honor-aegis"] as const,
    accessory: ["starweave-amulet", "veil-pendant", "eternal-crest"] as const,
  },
} as const;
