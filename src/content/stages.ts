import {
  CLEAR_GOLD_SCALE,
  CLEAR_XP_SCALE,
  FARM_XP_SCALE,
} from "@/content/constants";
import type {
  MaterialDropDef,
  RegionDef,
  StageDef,
  StageEnemy,
} from "@/game/types";

const HERO_POOL = [
  "isola-ashcrown",
  "caelina-dawnshield",
  "briar-hartsong",
  "darius-valmont",
  "nyxara-veilspell",
  "vespira-nyxalis",
  "seraphine-vayne",
  "lyrael-thornwind",
] as const;

function mats(
  ...entries: [string, number, number, number][]
): MaterialDropDef[] {
  return entries.map(([materialId, chance, min, max]) => ({
    materialId,
    chance,
    min,
    max,
  }));
}

function foes(level: number, count: number): StageEnemy[] {
  const n = Math.max(2, Math.min(5, count));
  return Array.from({ length: n }, (_, i) => ({
    heroId: HERO_POOL[(level + i) % HERO_POOL.length]!,
    level: Math.max(1, level - (i % 2)),
  }));
}

type AreaSeed = {
  id: string;
  name: string;
  farmTag: string;
  level: number;
  stamina: number;
  enemyCount: number;
  clearGold: number;
  clearXp: number;
  clearShards: number;
  farmXp: number;
  farmMaterials: MaterialDropDef[];
};

type ZoneSeed = RegionDef & { areas: AreaSeed[] };

/** Classic forever-style leveling zones (original IP). */
export const ZONE_SEEDS: ZoneSeed[] = [
  {
    id: "brindle-meadows",
    name: "Brindle Meadows",
    blurb: "Pasture roads and mill paths — the classic first forever zone.",
    levelMin: 1,
    levelMax: 12,
    materialIds: ["coarse-linen", "soft-hide", "meadow-herb"],
    areas: [
      {
        id: "brindle-willowbrook",
        name: "Willowbrook Road",
        farmTag: "Road",
        level: 2,
        stamina: 4,
        enemyCount: 3,
        clearGold: 60,
        clearXp: 80,
        clearShards: 1,
        farmXp: 28,
        farmMaterials: mats(
          ["coarse-linen", 0.7, 1, 3],
          ["meadow-herb", 0.55, 1, 2],
        ),
      },
      {
        id: "brindle-knolls",
        name: "Meadow Knolls",
        farmTag: "Hills",
        level: 5,
        stamina: 5,
        enemyCount: 3,
        clearGold: 80,
        clearXp: 110,
        clearShards: 1,
        farmXp: 36,
        farmMaterials: mats(
          ["soft-hide", 0.65, 1, 3],
          ["coarse-linen", 0.5, 1, 2],
        ),
      },
      {
        id: "brindle-mill",
        name: "Old Mill Hollow",
        farmTag: "Mill",
        level: 9,
        stamina: 5,
        enemyCount: 4,
        clearGold: 100,
        clearXp: 150,
        clearShards: 1,
        farmXp: 48,
        farmMaterials: mats(
          ["meadow-herb", 0.7, 1, 3],
          ["soft-hide", 0.45, 1, 2],
          ["coarse-linen", 0.4, 1, 2],
        ),
      },
    ],
  },
  {
    id: "hollowfen-reach",
    name: "Hollowfen Reach",
    blurb: "Reed paths and boglight cairns — farm the marsh forever.",
    levelMin: 10,
    levelMax: 20,
    materialIds: ["bog-silk", "marsh-hide", "fen-reed"],
    areas: [
      {
        id: "hollowfen-reedpath",
        name: "Reedpath Crossing",
        farmTag: "Crossing",
        level: 12,
        stamina: 5,
        enemyCount: 4,
        clearGold: 120,
        clearXp: 180,
        clearShards: 1,
        farmXp: 55,
        farmMaterials: mats(
          ["fen-reed", 0.7, 1, 3],
          ["bog-silk", 0.5, 1, 2],
        ),
      },
      {
        id: "hollowfen-cairn",
        name: "Boglight Cairn",
        farmTag: "Cairn",
        level: 15,
        stamina: 6,
        enemyCount: 4,
        clearGold: 145,
        clearXp: 220,
        clearShards: 2,
        farmXp: 68,
        farmMaterials: mats(
          ["bog-silk", 0.7, 1, 3],
          ["marsh-hide", 0.55, 1, 2],
        ),
      },
      {
        id: "hollowfen-bridge",
        name: "Fenwatch Bridge",
        farmTag: "Bridge",
        level: 18,
        stamina: 6,
        enemyCount: 5,
        clearGold: 170,
        clearXp: 260,
        clearShards: 2,
        farmXp: 80,
        farmMaterials: mats(
          ["marsh-hide", 0.7, 1, 3],
          ["fen-reed", 0.5, 1, 2],
          ["bog-silk", 0.4, 1, 2],
        ),
      },
    ],
  },
  {
    id: "ashen-marches",
    name: "Ashen Marches",
    blurb: "Charred roads to the Ember Pact — ore and scorched hides.",
    levelMin: 18,
    levelMax: 28,
    materialIds: ["cinder-ore", "scorched-hide", "emberwort"],
    areas: [
      {
        id: "ashen-outskirts",
        name: "Cinder Outskirts",
        farmTag: "Road",
        level: 20,
        stamina: 6,
        enemyCount: 4,
        clearGold: 190,
        clearXp: 300,
        clearShards: 2,
        farmXp: 92,
        farmMaterials: mats(
          ["cinder-ore", 0.65, 1, 3],
          ["emberwort", 0.55, 1, 2],
        ),
      },
      {
        id: "ashen-gate",
        name: "Smoldering Gate",
        farmTag: "Gate",
        level: 23,
        stamina: 7,
        enemyCount: 5,
        clearGold: 220,
        clearXp: 340,
        clearShards: 2,
        farmXp: 105,
        farmMaterials: mats(
          ["scorched-hide", 0.65, 1, 3],
          ["cinder-ore", 0.5, 1, 2],
        ),
      },
      {
        id: "ashen-rise",
        name: "Ember Lord's Rise",
        farmTag: "Rise",
        level: 26,
        stamina: 7,
        enemyCount: 5,
        clearGold: 250,
        clearXp: 390,
        clearShards: 3,
        farmXp: 120,
        farmMaterials: mats(
          ["emberwort", 0.7, 1, 3],
          ["cinder-ore", 0.55, 1, 3],
          ["scorched-hide", 0.4, 1, 2],
        ),
      },
    ],
  },
  {
    id: "mistshore",
    name: "Mistshore",
    blurb: "Fog and salt over Tideborn ruins — silk and fogblooms.",
    levelMin: 26,
    levelMax: 36,
    materialIds: ["tide-silk", "brine-salt", "fogbloom"],
    areas: [
      {
        id: "mistshore-pier",
        name: "Salt Fog Pier",
        farmTag: "Pier",
        level: 28,
        stamina: 7,
        enemyCount: 5,
        clearGold: 280,
        clearXp: 430,
        clearShards: 2,
        farmXp: 130,
        farmMaterials: mats(
          ["tide-silk", 0.7, 1, 3],
          ["brine-salt", 0.5, 1, 2],
        ),
      },
      {
        id: "mistshore-vault",
        name: "Tideborn Vault",
        farmTag: "Vault",
        level: 31,
        stamina: 8,
        enemyCount: 5,
        clearGold: 310,
        clearXp: 480,
        clearShards: 3,
        farmXp: 145,
        farmMaterials: mats(
          ["brine-salt", 0.7, 1, 3],
          ["fogbloom", 0.55, 1, 2],
        ),
      },
      {
        id: "mistshore-spire",
        name: "Fogwatch Spire",
        farmTag: "Spire",
        level: 34,
        stamina: 8,
        enemyCount: 5,
        clearGold: 350,
        clearXp: 540,
        clearShards: 3,
        farmXp: 160,
        farmMaterials: mats(
          ["fogbloom", 0.7, 1, 3],
          ["tide-silk", 0.5, 1, 3],
          ["brine-salt", 0.4, 1, 2],
        ),
      },
    ],
  },
  {
    id: "thornveil-wilds",
    name: "Thornveil Wilds",
    blurb: "Living thickets and briar gates — leather and wildfiber.",
    levelMin: 34,
    levelMax: 46,
    materialIds: ["wildfiber", "briar-leather", "thornroot"],
    areas: [
      {
        id: "thornveil-gate",
        name: "Briar Gate",
        farmTag: "Gate",
        level: 36,
        stamina: 8,
        enemyCount: 5,
        clearGold: 380,
        clearXp: 600,
        clearShards: 3,
        farmXp: 175,
        farmMaterials: mats(
          ["briar-leather", 0.7, 1, 3],
          ["thornroot", 0.55, 1, 2],
        ),
      },
      {
        id: "thornveil-glade",
        name: "Heartwood Glade",
        farmTag: "Grove",
        level: 40,
        stamina: 9,
        enemyCount: 5,
        clearGold: 420,
        clearXp: 680,
        clearShards: 3,
        farmXp: 195,
        farmMaterials: mats(
          ["wildfiber", 0.7, 1, 3],
          ["briar-leather", 0.5, 1, 2],
        ),
      },
      {
        id: "thornveil-crown",
        name: "Veilthorn Crown",
        farmTag: "Crown",
        level: 44,
        stamina: 9,
        enemyCount: 5,
        clearGold: 470,
        clearXp: 760,
        clearShards: 4,
        farmXp: 215,
        farmMaterials: mats(
          ["thornroot", 0.7, 1, 3],
          ["wildfiber", 0.55, 1, 3],
          ["briar-leather", 0.4, 1, 2],
        ),
      },
    ],
  },
  {
    id: "cinderpeak-foothills",
    name: "Cinderpeak Foothills",
    blurb: "Switchbacks and forge-wind gulches — volcanic forever farms.",
    levelMin: 44,
    levelMax: 56,
    materialIds: ["volcanic-ore", "basalt-shard", "ashfern"],
    areas: [
      {
        id: "cinderpeak-switchback",
        name: "Basalt Switchback",
        farmTag: "Mine",
        level: 46,
        stamina: 9,
        enemyCount: 5,
        clearGold: 510,
        clearXp: 840,
        clearShards: 3,
        farmXp: 235,
        farmMaterials: mats(
          ["volcanic-ore", 0.7, 1, 3],
          ["basalt-shard", 0.5, 1, 2],
        ),
      },
      {
        id: "cinderpeak-gulch",
        name: "Forgewind Gulch",
        farmTag: "Gulch",
        level: 50,
        stamina: 10,
        enemyCount: 5,
        clearGold: 560,
        clearXp: 920,
        clearShards: 4,
        farmXp: 255,
        farmMaterials: mats(
          ["ashfern", 0.7, 1, 3],
          ["volcanic-ore", 0.55, 1, 2],
        ),
      },
      {
        id: "cinderpeak-camp",
        name: "Peakfire Camp",
        farmTag: "Camp",
        level: 54,
        stamina: 10,
        enemyCount: 5,
        clearGold: 620,
        clearXp: 1000,
        clearShards: 4,
        farmXp: 280,
        farmMaterials: mats(
          ["basalt-shard", 0.7, 1, 3],
          ["volcanic-ore", 0.55, 1, 3],
          ["ashfern", 0.4, 1, 2],
        ),
      },
    ],
  },
  {
    id: "iron-reliquary",
    name: "Iron Reliquary",
    blurb: "Oath vaults and sanctum courts — late-band relic farms.",
    levelMin: 54,
    levelMax: 66,
    materialIds: ["relic-iron", "sanctified-cloth", "pale-marrow"],
    areas: [
      {
        id: "reliquary-approach",
        name: "Relic Approach",
        farmTag: "Approach",
        level: 56,
        stamina: 10,
        enemyCount: 5,
        clearGold: 680,
        clearXp: 1100,
        clearShards: 4,
        farmXp: 300,
        farmMaterials: mats(
          ["relic-iron", 0.7, 1, 3],
          ["sanctified-cloth", 0.5, 1, 2],
        ),
      },
      {
        id: "reliquary-courtyard",
        name: "Sanctum Courtyard",
        farmTag: "Court",
        level: 60,
        stamina: 11,
        enemyCount: 5,
        clearGold: 740,
        clearXp: 1200,
        clearShards: 4,
        farmXp: 325,
        farmMaterials: mats(
          ["sanctified-cloth", 0.7, 1, 3],
          ["pale-marrow", 0.55, 1, 2],
        ),
      },
      {
        id: "reliquary-vault",
        name: "Vault of Oaths",
        farmTag: "Vault",
        level: 64,
        stamina: 11,
        enemyCount: 5,
        clearGold: 820,
        clearXp: 1320,
        clearShards: 5,
        farmXp: 350,
        farmMaterials: mats(
          ["pale-marrow", 0.7, 1, 3],
          ["relic-iron", 0.55, 1, 3],
          ["sanctified-cloth", 0.4, 1, 2],
        ),
      },
    ],
  },
  {
    id: "astral-heights",
    name: "Astral Heights",
    blurb: "Starfall terraces to the eternal horizon — endgame forever farms.",
    levelMin: 64,
    levelMax: 80,
    materialIds: ["starweave-thread", "void-ore", "luminous-petal"],
    areas: [
      {
        id: "astral-terrace",
        name: "Starfall Terrace",
        farmTag: "Terrace",
        level: 68,
        stamina: 11,
        enemyCount: 5,
        clearGold: 900,
        clearXp: 1450,
        clearShards: 5,
        farmXp: 380,
        farmMaterials: mats(
          ["starweave-thread", 0.7, 1, 3],
          ["luminous-petal", 0.5, 1, 2],
        ),
      },
      {
        id: "astral-spire",
        name: "Concord Spire",
        farmTag: "Spire",
        level: 74,
        stamina: 12,
        enemyCount: 5,
        clearGold: 1000,
        clearXp: 1600,
        clearShards: 5,
        farmXp: 420,
        farmMaterials: mats(
          ["void-ore", 0.7, 1, 3],
          ["starweave-thread", 0.55, 1, 2],
        ),
      },
      {
        id: "astral-horizon",
        name: "Eternal Horizon",
        farmTag: "Horizon",
        level: 80,
        stamina: 12,
        enemyCount: 5,
        clearGold: 1200,
        clearXp: 1800,
        clearShards: 6,
        farmXp: 460,
        farmMaterials: mats(
          ["luminous-petal", 0.7, 1, 3],
          ["void-ore", 0.55, 1, 3],
          ["starweave-thread", 0.45, 1, 2],
        ),
      },
    ],
  },
];

export const REGIONS: RegionDef[] = ZONE_SEEDS.map(
  ({ areas: _areas, ...region }) => region,
);

export const STAGES: StageDef[] = ZONE_SEEDS.flatMap((zone, zi) =>
  zone.areas.map((area, ai) => {
    const index = zi * 3 + ai + 1;
    return {
      id: area.id,
      regionId: zone.id,
      regionName: zone.name,
      name: area.name,
      index,
      difficulty: "normal" as const,
      staminaCost: area.stamina,
      enemies: foes(area.level, area.enemyCount),
      rewards: {
        gold: Math.max(1, Math.round(area.clearGold * CLEAR_GOLD_SCALE)),
        xp: Math.max(1, Math.round(area.clearXp * CLEAR_XP_SCALE)),
        shards: area.clearShards,
      },
      farmXp: Math.max(1, Math.round(area.farmXp * FARM_XP_SCALE)),
      farmTag: area.farmTag,
      farmMaterials: area.farmMaterials,
    };
  }),
);

export const CAMPAIGN_STAGE_COUNT = STAGES.length;

export const STAGE_BY_ID = Object.fromEntries(
  STAGES.map((s) => [s.id, s]),
) as Record<string, StageDef>;

export const REGION_BY_ID = Object.fromEntries(
  REGIONS.map((r) => [r.id, r]),
) as Record<string, RegionDef>;

export function stagesByRegion(regionId: string) {
  return STAGES.filter((s) => s.regionId === regionId);
}
