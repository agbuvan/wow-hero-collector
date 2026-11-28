import {
  UNIVERSAL_CLASSES,
  classesForArmor,
  classesForWeapon,
} from "@/content/classes";
import type {
  ArmorWeight,
  EquipSlot,
  HeroClass,
  ItemDef,
  WeaponKind,
} from "@/game/types";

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

function armor(
  id: string,
  name: string,
  slot: EquipSlot,
  power: number,
  weight: ArmorWeight,
): ItemDef {
  return {
    id,
    name,
    slot,
    power,
    armorWeight: weight,
    allowedClasses: classesForArmor(weight),
  };
}

function weapon(
  id: string,
  name: string,
  slot: "mainHand" | "offHand",
  power: number,
  kind: WeaponKind,
): ItemDef {
  return {
    id,
    name,
    slot,
    power,
    weaponKind: kind,
    allowedClasses: classesForWeapon(kind),
  };
}

function jewelry(
  id: string,
  name: string,
  slot: EquipSlot,
  power: number,
): ItemDef {
  return {
    id,
    name,
    slot,
    power,
    weaponKind: "jewelry",
    allowedClasses: [...UNIVERSAL_CLASSES],
  };
}

/** Relic catalog — power sums into gear score when equipped. */
export const ITEMS: ItemDef[] = [
  // Main hand
  weapon("oak-blade", "Oak Blade", "mainHand", 18, "sword"),
  weapon("tide-cutter", "Tide Cutter", "mainHand", 32, "sword"),
  weapon("ember-glaive", "Ember Glaive", "mainHand", 48, "glaive"),
  weapon("starfall-edge", "Starfall Edge", "mainHand", 72, "sword"),
  weapon("honor-mace", "Honor Mace", "mainHand", 48, "mace"),
  weapon("reef-blade", "Reef Blade", "mainHand", 48, "sword"),
  weapon("celestial-brand", "Celestial Brand", "mainHand", 110, "brand"),
  weapon("thorn-recurve", "Thorn Recurve", "mainHand", 36, "bow"),
  weapon("void-scepter", "Void Scepter", "mainHand", 55, "scepter"),
  weapon("gilded-rapier", "Gilded Rapier", "mainHand", 64, "rapier"),
  weapon("oak-staff", "Oak Staff", "mainHand", 18, "staff"),
  weapon("practice-rapier", "Practice Rapier", "mainHand", 18, "rapier"),
  weapon("grove-spear", "Grove Spear", "mainHand", 18, "spear"),
  weapon("oak-bow", "Oak Bow", "mainHand", 18, "bow"),
  weapon("ashen-axe", "Ashen Axe", "mainHand", 34, "axe"),
  weapon("oak-glaive", "Oak Glaive", "mainHand", 18, "glaive"),
  weapon("moon-staff", "Moon Staff", "mainHand", 36, "staff"),
  weapon("warden-lance", "Warden Lance", "mainHand", 48, "spear"),

  // Off hand
  weapon("oak-buckler", "Oak Buckler", "offHand", 10, "buckler"),
  weapon("tide-ward", "Tide Ward", "offHand", 22, "shield"),
  weapon("ember-focus", "Ember Focus", "offHand", 34, "focus"),
  weapon("astral-orb", "Astral Orb", "offHand", 50, "orb"),
  weapon("honor-aegis-guard", "Honor Guard", "offHand", 78, "shield"),
  weapon("oak-targe", "Oak Targe", "offHand", 10, "shield"),
  weapon("silk-focus", "Silk Focus", "offHand", 10, "focus"),

  // Chest
  armor("traveler-mail", "Traveler Mail", "chest", 16, "mail"),
  armor("reef-plate", "Reef Plate", "chest", 30, "plate"),
  armor("ashen-cuirass", "Ashen Cuirass", "chest", 46, "plate"),
  armor("astral-vestments", "Astral Vestments", "chest", 70, "cloth"),
  armor("honor-aegis", "Honor Aegis", "chest", 105, "plate"),
  armor("leafscale-coat", "Leafscale Coat", "chest", 34, "leather"),
  armor("obsidian-robes", "Obsidian Robes", "chest", 52, "cloth"),
  armor("crimson-plate", "Crimson Plate", "chest", 60, "plate"),
  armor("traveler-plate", "Traveler Plate", "chest", 16, "plate"),
  armor("traveler-vest", "Traveler Vest", "chest", 16, "leather"),
  armor("traveler-robe", "Traveler Robe", "chest", 16, "cloth"),

  // Head
  armor("traveler-hood", "Traveler Hood", "head", 8, "leather"),
  armor("reef-helm", "Reef Helm", "head", 18, "plate"),
  armor("ashen-crown", "Ashen Crown", "head", 28, "plate"),
  armor("starlit-circlet", "Starlit Circlet", "head", 42, "cloth"),
  armor("mail-coif", "Mail Coif", "head", 10, "mail"),
  armor("silk-cowl", "Silk Cowl", "head", 8, "cloth"),

  // Neck / jewelry
  jewelry("copper-band", "Copper Band", "neck", 12),
  jewelry("moonlit-charm", "Moonlit Charm", "neck", 26),
  jewelry("starweave-amulet", "Starweave Amulet", "neck", 62),
  jewelry("veil-pendant", "Veil Pendant", "neck", 44),

  // Shoulders
  armor("traveler-pads", "Traveler Pads", "shoulders", 7, "leather"),
  armor("reef-pauldrons", "Reef Pauldrons", "shoulders", 16, "plate"),
  armor("ashen-mantle", "Ashen Mantle", "shoulders", 26, "mail"),
  armor("astral-epaulets", "Astral Epaulets", "shoulders", 40, "cloth"),

  // Back (cloaks — universal)
  jewelry("travel-cloak", "Travel Cloak", "back", 6),
  jewelry("tide-cape", "Tide Cape", "back", 14),
  jewelry("cinder-drape", "Cinder Drape", "back", 24),
  jewelry("starweave-cloak", "Starweave Cloak", "back", 38),

  // Wrists
  armor("leather-cuffs", "Leather Cuffs", "wrists", 5, "leather"),
  armor("reef-bracers", "Reef Bracers", "wrists", 12, "plate"),
  armor("ashen-bands", "Ashen Bands", "wrists", 20, "mail"),
  armor("void-bracers", "Void Bracers", "wrists", 32, "cloth"),

  // Hands
  armor("traveler-gloves", "Traveler Gloves", "hands", 6, "leather"),
  armor("reef-gauntlets", "Reef Gauntlets", "hands", 14, "plate"),
  armor("ashen-grips", "Ashen Grips", "hands", 22, "mail"),
  armor("starlit-gloves", "Starlit Gloves", "hands", 36, "cloth"),

  // Waist
  armor("rope-belt", "Rope Belt", "waist", 5, "leather"),
  armor("reef-girdle", "Reef Girdle", "waist", 13, "plate"),
  armor("ashen-sash", "Ashen Sash", "waist", 21, "mail"),
  armor("honor-belt", "Honor Belt", "waist", 34, "plate"),
  armor("silk-sash", "Silk Sash", "waist", 5, "cloth"),

  // Legs
  armor("traveler-pants", "Traveler Pants", "legs", 9, "leather"),
  armor("reef-greaves", "Reef Greaves", "legs", 20, "plate"),
  armor("ashen-leggings", "Ashen Leggings", "legs", 30, "mail"),
  armor("astral-trousers", "Astral Trousers", "legs", 46, "cloth"),

  // Feet
  armor("traveler-boots", "Traveler Boots", "feet", 7, "leather"),
  armor("reef-sabatons", "Reef Sabatons", "feet", 15, "plate"),
  armor("ashen-treads", "Ashen Treads", "feet", 24, "mail"),
  armor("starlit-boots", "Starlit Boots", "feet", 38, "cloth"),

  // Rings
  jewelry("cinder-signet", "Cinder Signet", "finger1", 40),
  jewelry("grove-talisman", "Grove Band", "finger1", 28),
  jewelry("lion-brooch", "Lion Ring", "finger1", 58),
  jewelry("copper-ring", "Copper Ring", "finger1", 10),
  jewelry("tide-band", "Tide Band", "finger2", 11),
  jewelry("ember-loop", "Ember Loop", "finger2", 22),
  jewelry("starweave-ring", "Starweave Ring", "finger2", 48),
  jewelry("veil-circle", "Veil Circle", "finger2", 36),

  // Trinkets
  jewelry("lucky-pebble", "Lucky Pebble", "trinket1", 8),
  jewelry("ember-charm", "Ember Charm", "trinket1", 20),
  jewelry("eternal-crest", "Eternal Crest", "trinket1", 95),
  jewelry("grove-token", "Grove Token", "trinket1", 30),
  jewelry("worn-idol", "Worn Idol", "trinket2", 9),
  jewelry("tide-idol", "Tide Idol", "trinket2", 21),
  jewelry("void-relic", "Void Relic", "trinket2", 45),
  jewelry("honor-seal", "Honor Seal", "trinket2", 70),

  // —— Dungeon & craft gear (stronger than outdoor commons) ——
  // Willowdeep Crypt
  weapon("crypt-cleaver", "Crypt Cleaver", "mainHand", 42, "sword"),
  armor("crypt-hauberk", "Crypt Hauberk", "chest", 38, "mail"),
  jewelry("willow-seal", "Willow Seal", "finger1", 36),
  weapon("deepwarden-brand", "Deepwarden Brand", "mainHand", 88, "brand"),

  // Boglight Catacombs
  weapon("boglight-pike", "Boglight Pike", "mainHand", 58, "spear"),
  armor("fen-carapace", "Fen Carapace", "chest", 52, "leather"),
  jewelry("cairn-loop", "Cairn Loop", "finger2", 48),
  armor("bog-sovereign-mail", "Bog Sovereign Mail", "chest", 118, "mail"),

  // Cinderhold Depths
  weapon("cinder-maul", "Cinder Maul", "mainHand", 74, "mace"),
  armor("ashforge-plate", "Ashforge Plate", "chest", 68, "plate"),
  jewelry("ember-collar", "Ember Collar", "neck", 62),
  weapon("holdfire-glaive", "Holdfire Glaive", "mainHand", 132, "glaive"),

  // Mistshore Vault
  weapon("fogcutter", "Fogcutter", "mainHand", 90, "rapier"),
  armor("brineweave-vest", "Brineweave Vest", "chest", 84, "leather"),
  jewelry("vault-pearl", "Vault Pearl", "trinket1", 78),
  weapon("mistlord-scepter", "Mistlord Scepter", "mainHand", 148, "scepter"),

  // Briarheart Spire
  weapon("thornlance", "Thornlance", "mainHand", 108, "spear"),
  armor("heartwood-mail", "Heartwood Mail", "chest", 100, "mail"),
  jewelry("spire-briar", "Spire Briar", "trinket2", 92),
  armor("briarheart-aegis", "Briarheart Aegis", "chest", 168, "plate"),

  // Basalt Maw
  weapon("maw-axe", "Maw Axe", "mainHand", 124, "axe"),
  armor("basalt-greaves", "Basalt Greaves", "legs", 96, "plate"),
  jewelry("magma-signet", "Magma Signet", "finger1", 108),
  weapon("worldscar-edge", "Worldscar Edge", "mainHand", 186, "sword"),

  // Oathbreaker Keep
  weapon("oathbreaker-blade", "Oathbreaker Blade", "mainHand", 142, "sword"),
  armor("reliquary-cuirass", "Reliquary Cuirass", "chest", 130, "plate"),
  jewelry("broken-vow", "Broken Vow", "neck", 120),
  weapon("keeper-judgement", "Keeper's Judgement", "mainHand", 210, "mace"),

  // Starfall Sanctum
  weapon("starfall-bow", "Starfall Bow", "mainHand", 160, "bow"),
  armor("astral-plate", "Astral Plate", "chest", 150, "plate"),
  jewelry("sanctum-orbit", "Sanctum Orbit", "trinket1", 140),
  weapon("eternity-brand", "Eternity Brand", "mainHand", 240, "brand"),

  // Crafted sets (zone mats → mid-tier legal gear)
  armor("linen-cowl", "Linen Cowl", "head", 22, "cloth"),
  armor("hide-jerkin", "Hide Jerkin", "chest", 34, "leather"),
  armor("reed-mail", "Reed Mail", "chest", 44, "mail"),
  armor("copper-greaves", "Copper Greaves", "legs", 38, "plate"),
  weapon("copper-shortsword", "Copper Shortsword", "mainHand", 42, "sword"),
  weapon("ember-tempered-blade", "Ember-Tempered Blade", "mainHand", 66, "sword"),
  armor("tide-stitched-robe", "Tide-Stitched Robe", "chest", 78, "cloth"),
  armor("thornweave-leggings", "Thornweave Leggings", "legs", 72, "leather"),
  weapon("peakforge-axe", "Peakforge Axe", "mainHand", 96, "axe"),
  armor("oathbound-helm", "Oathbound Helm", "head", 88, "plate"),
  weapon("starloom-staff", "Starloom Staff", "mainHand", 118, "staff"),
  jewelry("enchanted-focus-ring", "Focus Ring", "finger2", 54),
];

export const ITEM_BY_ID = Object.fromEntries(
  ITEMS.map((i) => [i.id, i]),
) as Record<string, ItemDef>;

export const ITEMS_BY_SLOT = Object.fromEntries(
  ALL_SLOTS.map((s) => [s, ITEMS.filter((i) => i.slot === s)]),
) as Record<EquipSlot, ItemDef[]>;

export const STARTER_EQUIP_SLOTS: EquipSlot[] = [
  "mainHand",
  "chest",
  "neck",
];

/** Per-class starter kits so each hero begins in legal gear. */
export const STARTER_KITS_BY_CLASS: Record<
  HeroClass,
  readonly [string, string, string]
> = {
  Knight: ["oak-blade", "traveler-plate", "copper-band"],
  Paladin: ["oak-blade", "traveler-mail", "copper-band"],
  Ranger: ["oak-bow", "traveler-vest", "copper-band"],
  Sorceress: ["oak-staff", "traveler-robe", "copper-band"],
  Duelist: ["practice-rapier", "traveler-vest", "copper-band"],
  Warlord: ["oak-glaive", "traveler-mail", "copper-band"],
  Mystic: ["oak-staff", "traveler-robe", "copper-band"],
  Warden: ["grove-spear", "traveler-vest", "copper-band"],
};

/** @deprecated Prefer STARTER_KITS_BY_CLASS — kept for migration clarity. */
export const STARTER_ITEM_IDS = STARTER_KITS_BY_CLASS.Knight;

/**
 * Summon kit pools by band. Pickers filter by class at roll time so each
 * champion only receives legal pieces.
 */
export const KIT_BANDS = {
  uncommon: {
    mainHand: [
      "oak-blade",
      "tide-cutter",
      "oak-staff",
      "practice-rapier",
      "grove-spear",
      "thorn-recurve",
      "oak-bow",
      "oak-glaive",
    ] as const,
    chest: [
      "traveler-mail",
      "traveler-plate",
      "traveler-vest",
      "traveler-robe",
      "reef-plate",
      "leafscale-coat",
    ] as const,
    neck: ["copper-band", "moonlit-charm"] as const,
  },
  rare: {
    mainHand: [
      "ember-glaive",
      "thorn-recurve",
      "gilded-rapier",
      "void-scepter",
      "moon-staff",
      "ashen-axe",
      "warden-lance",
      "honor-mace",
      "reef-blade",
      "tide-cutter",
    ] as const,
    chest: [
      "ashen-cuirass",
      "leafscale-coat",
      "crimson-plate",
      "obsidian-robes",
      "astral-vestments",
    ] as const,
    neck: ["veil-pendant", "moonlit-charm"] as const,
    offHand: [
      "tide-ward",
      "ember-focus",
      "oak-buckler",
      "oak-targe",
      "silk-focus",
    ] as const,
    finger1: ["cinder-signet", "grove-talisman", "lion-brooch"] as const,
  },
  epic: {
    mainHand: [
      "starfall-edge",
      "void-scepter",
      "celestial-brand",
      "gilded-rapier",
      "warden-lance",
      "moon-staff",
      "thorn-recurve",
      "ember-glaive",
      "honor-mace",
      "reef-blade",
    ] as const,
    chest: [
      "astral-vestments",
      "obsidian-robes",
      "honor-aegis",
      "crimson-plate",
      "leafscale-coat",
    ] as const,
    neck: ["starweave-amulet", "veil-pendant"] as const,
    offHand: [
      "astral-orb",
      "honor-aegis-guard",
      "ember-focus",
      "oak-buckler",
    ] as const,
    finger1: ["lion-brooch", "cinder-signet"] as const,
    finger2: ["starweave-ring", "veil-circle"] as const,
    trinket1: ["eternal-crest", "grove-token"] as const,
    head: [
      "starlit-circlet",
      "ashen-crown",
      "reef-helm",
      "traveler-hood",
      "silk-cowl",
      "mail-coif",
    ] as const,
  },
} as const;
