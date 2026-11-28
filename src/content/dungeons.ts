import {
  DUNGEON_BIS_DROP_CHANCE,
  DUNGEON_COMMON_DROP_CHANCE,
  DUNGEON_RARE_DROP_CHANCE,
} from "@/content/constants";
import {
  dungeonEnemyGsMult,
  packDungeonFoes,
} from "@/content/enemies";
import type { DungeonDef, DungeonLootEntry } from "@/game/types";

function loot(
  common: string[],
  rare: string[],
  bis: string,
): DungeonLootEntry[] {
  return [
    ...common.map((itemId) => ({
      itemId,
      chance: DUNGEON_COMMON_DROP_CHANCE / Math.max(1, common.length),
      band: "common" as const,
    })),
    ...rare.map((itemId) => ({
      itemId,
      chance: DUNGEON_RARE_DROP_CHANCE / Math.max(1, rare.length),
      band: "rare" as const,
    })),
    {
      itemId: bis,
      chance: DUNGEON_BIS_DROP_CHANCE,
      band: "bis" as const,
    },
  ];
}

/** Soft advisory party GS — tracks level-scaled trash curve + comfort buffer. */
function softPartyGs(level: number): number {
  return Math.round(5 * level * (dungeonEnemyGsMult(level, false) + 6));
}

/**
 * Relic dungeons — harder than outdoor quests. Recommended level/GS are soft
 * advisories only; entry is never locked. Drop rates stay low so farming
 * repeats is the chase loop.
 */
export const DUNGEONS: DungeonDef[] = [
  {
    id: "willowdeep-crypt",
    name: "Willowdeep Crypt",
    wing: "Brindle Undercroft",
    blurb: "Root-choked tombs under the meadows — first taste of instance gear.",
    recommendedLevel: 8,
    // Soft advisory only — scales with content level power curve.
    recommendedGearScore: softPartyGs(8),
    enemies: packDungeonFoes("willowdeep-crypt", 8, 4, 3),
    firstClear: { gold: 40, xp: 60, shards: 1 },
    farmXp: 18,
    loot: loot(
      ["crypt-cleaver", "crypt-hauberk"],
      ["willow-seal"],
      "deepwarden-brand",
    ),
    materials: [
      { materialId: "crypt-dust", chance: 0.55, min: 1, max: 2 },
      { materialId: "coarse-linen", chance: 0.35, min: 1, max: 2 },
    ],
  },
  {
    id: "boglight-catacombs",
    name: "Boglight Catacombs",
    wing: "Hollowfen Depths",
    blurb: "Flooded ossuaries lit by will-o'-wisps — pack poison resist.",
    recommendedLevel: 18,
    recommendedGearScore: softPartyGs(18),
    requiresDungeonId: "willowdeep-crypt",
    enemies: packDungeonFoes("boglight-catacombs", 18, 4, 4),
    firstClear: { gold: 55, xp: 90, shards: 1 },
    farmXp: 28,
    loot: loot(
      ["boglight-pike", "fen-carapace"],
      ["cairn-loop"],
      "bog-sovereign-mail",
    ),
    materials: [
      { materialId: "boglight-ichor", chance: 0.5, min: 1, max: 2 },
      { materialId: "bog-silk", chance: 0.35, min: 1, max: 2 },
    ],
  },
  {
    id: "cinderhold-depths",
    name: "Cinderhold Depths",
    wing: "Ashen Foundry",
    blurb: "Collapsed forges beneath Ember Pact roads — heat and steel.",
    recommendedLevel: 28,
    recommendedGearScore: softPartyGs(28),
    requiresDungeonId: "boglight-catacombs",
    enemies: packDungeonFoes("cinderhold-depths", 28, 5, 5),
    firstClear: { gold: 70, xp: 120, shards: 2 },
    farmXp: 38,
    loot: loot(
      ["cinder-maul", "ashforge-plate"],
      ["ember-collar"],
      "holdfire-glaive",
    ),
    materials: [
      { materialId: "cinder-core", chance: 0.48, min: 1, max: 2 },
      { materialId: "cinder-ore", chance: 0.4, min: 1, max: 2 },
    ],
  },
  {
    id: "fogcoast-tidevault",
    name: "Fogcoast Tidevault",
    wing: "Mistshore Reliquary",
    blurb: "Tide-locked vaults where salt and silence keep the dead.",
    recommendedLevel: 38,
    recommendedGearScore: softPartyGs(38),
    requiresDungeonId: "cinderhold-depths",
    enemies: packDungeonFoes("fogcoast-tidevault", 38, 5, 5),
    firstClear: { gold: 90, xp: 150, shards: 2 },
    farmXp: 48,
    loot: loot(
      ["fogcutter", "brineweave-vest"],
      ["vault-pearl"],
      "mistlord-scepter",
    ),
    materials: [
      { materialId: "mist-pearl", chance: 0.45, min: 1, max: 2 },
      { materialId: "tide-silk", chance: 0.35, min: 1, max: 2 },
    ],
  },
  {
    id: "briarheart-spire",
    name: "Briarheart Spire",
    wing: "Thornveil Crown",
    blurb: "A living tower of thorns — Wardens once sealed its heart.",
    recommendedLevel: 48,
    recommendedGearScore: softPartyGs(48),
    requiresDungeonId: "fogcoast-tidevault",
    enemies: packDungeonFoes("briarheart-spire", 48, 5, 5),
    firstClear: { gold: 110, xp: 180, shards: 2 },
    farmXp: 58,
    loot: loot(
      ["thornlance", "heartwood-mail"],
      ["spire-briar"],
      "briarheart-aegis",
    ),
    materials: [
      { materialId: "briar-heart", chance: 0.42, min: 1, max: 2 },
      { materialId: "wildfiber", chance: 0.35, min: 1, max: 2 },
    ],
  },
  {
    id: "basalt-maw",
    name: "Basalt Maw",
    wing: "Cinderpeak Throat",
    blurb: "A volcanic gullet that swallows expeditions whole.",
    recommendedLevel: 58,
    recommendedGearScore: softPartyGs(58),
    requiresDungeonId: "briarheart-spire",
    enemies: packDungeonFoes("basalt-maw", 58, 5, 5),
    firstClear: { gold: 130, xp: 220, shards: 3 },
    farmXp: 70,
    loot: loot(
      ["maw-axe", "basalt-greaves"],
      ["magma-signet"],
      "worldscar-edge",
    ),
    materials: [
      { materialId: "maw-ember", chance: 0.4, min: 1, max: 2 },
      { materialId: "volcanic-ore", chance: 0.35, min: 1, max: 2 },
    ],
  },
  {
    id: "oathbreaker-keep",
    name: "Oathbreaker Keep",
    wing: "Iron Reliquary",
    blurb: "Fallen knights still hold the keep against the living.",
    recommendedLevel: 68,
    recommendedGearScore: softPartyGs(68),
    requiresDungeonId: "basalt-maw",
    enemies: packDungeonFoes("oathbreaker-keep", 68, 5, 5),
    firstClear: { gold: 160, xp: 260, shards: 3 },
    farmXp: 85,
    loot: loot(
      ["oathbreaker-blade", "reliquary-cuirass"],
      ["broken-vow"],
      "keeper-judgement",
    ),
    materials: [
      { materialId: "oath-sigil", chance: 0.38, min: 1, max: 2 },
      { materialId: "relic-iron", chance: 0.32, min: 1, max: 2 },
    ],
  },
  {
    id: "starfall-sanctum",
    name: "Starfall Sanctum",
    wing: "Astral Crown",
    blurb: "Where a fallen star cracked the heights — endgame BiS chase.",
    recommendedLevel: 75,
    recommendedGearScore: softPartyGs(75),
    requiresDungeonId: "oathbreaker-keep",
    enemies: packDungeonFoes("starfall-sanctum", 76, 5, 6),
    firstClear: { gold: 200, xp: 320, shards: 4 },
    farmXp: 100,
    loot: loot(
      ["starfall-bow", "astral-plate"],
      ["sanctum-orbit"],
      "eternity-brand",
    ),
    materials: [
      { materialId: "starfall-fragment", chance: 0.35, min: 1, max: 2 },
      { materialId: "starweave-thread", chance: 0.3, min: 1, max: 2 },
    ],
  },
];

export const DUNGEON_BY_ID = Object.fromEntries(
  DUNGEONS.map((d) => [d.id, d]),
) as Record<string, DungeonDef>;

export function isDungeonId(id: string): boolean {
  return id in DUNGEON_BY_ID;
}
