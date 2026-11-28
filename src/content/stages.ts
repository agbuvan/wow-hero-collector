import {
  CLEAR_GOLD_SCALE,
  CLEAR_XP_SCALE,
  FARM_XP_SCALE,
} from "@/content/constants";
import type {
  GrindSpotDef,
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

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Enemy packs: on-band parties with proper GS win; undergeared / underleveled
 * packs struggle. GS ≈ level×32 (mid kit), leads run hot.
 */
function foes(level: number, count: number, tough = false): StageEnemy[] {
  const n = Math.max(3, Math.min(5, count));
  return Array.from({ length: n }, (_, i) => {
    const isLead = i === 0;
    const raw =
      level + (isLead && tough ? 1 : 0) - (i > 2 ? 1 : 0);
    const lvl = Math.max(1, Math.min(80, raw));
    const gsMult = tough ? 36 : 32;
    return {
      heroId: HERO_POOL[(level + i * 3) % HERO_POOL.length]!,
      level: lvl,
      gearScore: Math.round(lvl * gsMult + (isLead ? lvl * 4 : 0)),
      stars: tough && isLead ? 2 : 1,
    };
  });
}

type ZoneBlueprint = RegionDef & {
  /** Target classic forever density (50–80). */
  questCount: number;
  places: string[];
  verbs: string[];
  farmTags: string[];
  /** Pre-scale clear gold at zone entry → exit. */
  goldRange: [number, number];
  /** Pre-scale clear XP at zone entry → exit. */
  xpRange: [number, number];
  /** Pre-scale forever-farm XP at zone entry → exit. */
  farmXpRange: [number, number];
};

/**
 * Classic forever-style leveling zones (original IP).
 * Quests are generated to classic-zone density; rewards stay scarce via
 * CLEAR_* / FARM_* scales (do not soften the #24 XP curve).
 */
const ZONE_BLUEPRINTS: ZoneBlueprint[] = [
  {
    id: "brindle-meadows",
    name: "Brindle Meadows",
    blurb: "Pasture roads and mill paths — the classic first forever zone.",
    levelMin: 1,
    levelMax: 12,
    materialIds: ["coarse-linen", "soft-hide", "meadow-herb", "copper-nugget"],
    questCount: 64,
    places: [
      "Willowbrook",
      "Meadow Knolls",
      "Old Mill Hollow",
      "Brindle Ford",
      "Pasture Gate",
      "Hayrick Rise",
      "Copperwell",
      "Sheepfold Bend",
      "Miller's Lane",
      "Sunlit Hedgerow",
      "Lowbarn Road",
      "Thatcher's Copse",
      "Reedmill Path",
      "Drover's Rest",
      "Amberfield",
      "Stonestile",
      "Clover Hitch",
      "Windmill Spur",
      "Brookside Camp",
      "Orchard Fence",
      "Cartwright Yard",
      "Softsoil Trail",
      "Lantern Bridge",
      "Greenharrow",
      "Pebblecreek",
      "Farrier's Walk",
      "Barley Rise",
      "Quiet Pasture",
      "Millstone Bank",
      "Hearthlane",
      "Nestled Cot",
      "Dewdrop Hollow",
    ],
    verbs: [
      "Clear",
      "Scout",
      "Patrol",
      "Reclaim",
      "Cull",
      "Secure",
      "Investigate",
      "Drive off",
      "Recover",
      "Defend",
      "Sweep",
      "Quiet",
    ],
    farmTags: ["Road", "Hills", "Mill", "Farm", "Ford", "Grove", "Camp", "Path"],
    goldRange: [18, 55],
    xpRange: [22, 70],
    farmXpRange: [8, 22],
  },
  {
    id: "hollowfen-reach",
    name: "Hollowfen Reach",
    blurb: "Reed paths and boglight cairns — farm the marsh forever.",
    levelMin: 10,
    levelMax: 20,
    materialIds: ["bog-silk", "marsh-hide", "fen-reed"],
    questCount: 62,
    places: [
      "Reedpath Crossing",
      "Boglight Cairn",
      "Fenwatch Bridge",
      "Mistpool",
      "Siltreed Bank",
      "Will-o' Bend",
      "Murkfen Trail",
      "Cairn of Rushes",
      "Hollow Dock",
      "Peatcutter Camp",
      "Lantern Marsh",
      "Soggy Causeway",
      "Blackwater Eddy",
      "Fenlamp Rise",
      "Mosslight Glade",
      "Rotwood Jetty",
      "Bogwalker Path",
      "Stillwater Shelf",
      "Reedcut Flat",
      "Glimmerpool",
      "Sedgewatch",
      "Fogreed Hollow",
      "Cinderfen Edge",
      "Pale Cairn",
      "Drowned Stile",
      "Marshfire Nest",
      "Softmire",
      "Warden's Boardwalk",
      "Tanglepool",
      "Deepfen Spur",
      "Heron Roost",
    ],
    verbs: [
      "Wade",
      "Clear",
      "Scout",
      "Light",
      "Cull",
      "Secure",
      "Investigate",
      "Drain",
      "Patrol",
      "Recover",
      "Silence",
      "Chart",
    ],
    farmTags: ["Crossing", "Cairn", "Bridge", "Marsh", "Pool", "Dock", "Trail", "Nest"],
    goldRange: [40, 90],
    xpRange: [55, 120],
    farmXpRange: [18, 40],
  },
  {
    id: "ashen-marches",
    name: "Ashen Marches",
    blurb: "Charred roads to the Ember Pact — ore and scorched hides.",
    levelMin: 18,
    levelMax: 28,
    materialIds: ["cinder-ore", "scorched-hide", "emberwort"],
    questCount: 60,
    places: [
      "Cinder Outskirts",
      "Smoldering Gate",
      "Ember Lord's Rise",
      "Charroad",
      "Ashfall Ditch",
      "Sootwatch",
      "Pactbrand Camp",
      "Cinderwell",
      "Scorchline",
      "Basalt Marker",
      "Forgeglow Path",
      "Embercoil Ravine",
      "Blackened Arch",
      "Pyre Field",
      "Marcher's Rest",
      "Cinder Spit",
      "Heatcrack Ridge",
      "Smolder Barracks",
      "Ashen Mile",
      "Coalscar Ford",
      "Pactfire Beacon",
      "Charred Stile",
      "Emberwort Hollow",
      "Ironbrand Yard",
      "Singe Hollow",
      "Redglow Quarry",
      "March Tor",
      "Cinder Stair",
      "Burnt Banner Rise",
      "Flarepit",
    ],
    verbs: [
      "Push",
      "Clear",
      "Hold",
      "Reclaim",
      "Cull",
      "Secure",
      "Assault",
      "Scout",
      "Quench",
      "Patrol",
      "Breach",
      "Silence",
    ],
    farmTags: ["Road", "Gate", "Rise", "Camp", "Quarry", "Ridge", "Yard", "Beacon"],
    goldRange: [70, 140],
    xpRange: [95, 180],
    farmXpRange: [30, 58],
  },
  {
    id: "mistshore",
    name: "Mistshore",
    blurb: "Fog and salt over Tideborn ruins — silk and fogblooms.",
    levelMin: 26,
    levelMax: 36,
    materialIds: ["tide-silk", "brine-salt", "fogbloom"],
    questCount: 60,
    places: [
      "Salt Fog Pier",
      "Tideborn Vault",
      "Fogwatch Spire",
      "Brinewalk",
      "Kelpstairs",
      "Driftglass Cove",
      "Pearlnet Quay",
      "Low Tide Arch",
      "Saltlamp Dock",
      "Reefwhisper",
      "Mistladder",
      "Tideborn Gallery",
      "Fogbloom Terrace",
      "Broken Jetty",
      "Brine Market",
      "Seaglass Path",
      "Whalecall Point",
      "Saltwind Ramp",
      "Sunken Choir",
      "Harbor of Veils",
      "Pale Current",
      "Netweaver's Rest",
      "Driftwood Spire",
      "Tideglass Hall",
      "Murmur Pier",
      "Salt-scar Steps",
      "Deepfog Quay",
      "Anchorlight",
      "Spraycliff",
      "Horizon Net",
    ],
    verbs: [
      "Chart",
      "Clear",
      "Dive",
      "Reclaim",
      "Cull",
      "Secure",
      "Investigate",
      "Salvage",
      "Patrol",
      "Hush",
      "Sweep",
      "Anchor",
    ],
    farmTags: ["Pier", "Vault", "Spire", "Cove", "Dock", "Quay", "Reef", "Hall"],
    goldRange: [100, 190],
    xpRange: [140, 250],
    farmXpRange: [42, 75],
  },
  {
    id: "thornveil-wilds",
    name: "Thornveil Wilds",
    blurb: "Living thickets and briar gates — leather and wildfiber.",
    levelMin: 34,
    levelMax: 46,
    materialIds: ["wildfiber", "briar-leather", "thornroot"],
    questCount: 58,
    places: [
      "Briar Gate",
      "Heartwood Glade",
      "Veilthorn Crown",
      "Tangleroot Path",
      "Leafblade Hollow",
      "Wildfiber Copse",
      "Thornladder",
      "Canopy Stair",
      "Briar Nest",
      "Greenwarden Circle",
      "Snapvine Run",
      "Mossveil Dell",
      "Rootbound Arch",
      "Wildhunt Camp",
      "Needleleaf Rise",
      "Shadebark Trail",
      "Bloomthorn Grove",
      "Warden's Snare",
      "Deepcanopy",
      "Thornroot Well",
      "Vinebridge",
      "Silent Thickets",
      "Hartsong Meadow",
      "Briarlight",
      "Overgrown Reliquary",
      "Leafstorm Clearing",
      "Twinepath",
      "Greenveil Spur",
      "Crownroot",
    ],
    verbs: [
      "Cut",
      "Clear",
      "Scout",
      "Reclaim",
      "Cull",
      "Secure",
      "Investigate",
      "Untangle",
      "Patrol",
      "Bind",
      "Sweep",
      "Quiet",
    ],
    farmTags: ["Gate", "Grove", "Crown", "Path", "Camp", "Dell", "Nest", "Circle"],
    goldRange: [135, 250],
    xpRange: [190, 340],
    farmXpRange: [55, 95],
  },
  {
    id: "cinderpeak-foothills",
    name: "Cinderpeak Foothills",
    blurb: "Switchbacks and forge-wind gulches — volcanic forever farms.",
    levelMin: 44,
    levelMax: 56,
    materialIds: ["volcanic-ore", "basalt-shard", "ashfern"],
    questCount: 56,
    places: [
      "Basalt Switchback",
      "Forgewind Gulch",
      "Peakfire Camp",
      "Ashfern Slope",
      "Cinder Ladder",
      "Volcanic Shelf",
      "Sulfur Notch",
      "Forgewind Pass",
      "Basalt Quarry",
      "Heatvein Mine",
      "Peakwatch Tor",
      "Cinderfall Trail",
      "Magma Seam",
      "Ashplume Ridge",
      "Ironvent Camp",
      "Scoria Steps",
      "Furnace Gulch",
      "Blackglass Rise",
      "Peakfire Beacon",
      "Orehorn Cut",
      "Cinder Stairwell",
      "Lava-scar Bend",
      "Forge Echo",
      "Sootpeak Spur",
      "Basalt Gate",
      "Embervent",
      "High Ash Road",
      "Crucible Notch",
    ],
    verbs: [
      "Climb",
      "Clear",
      "Hold",
      "Reclaim",
      "Cull",
      "Secure",
      "Mine",
      "Scout",
      "Breach",
      "Patrol",
      "Quench",
      "Assault",
    ],
    farmTags: ["Mine", "Gulch", "Camp", "Ridge", "Pass", "Quarry", "Shelf", "Gate"],
    goldRange: [180, 320],
    xpRange: [260, 450],
    farmXpRange: [75, 125],
  },
  {
    id: "iron-reliquary",
    name: "Iron Reliquary",
    blurb: "Oath vaults and sanctum courts — late-band relic farms.",
    levelMin: 54,
    levelMax: 66,
    materialIds: ["relic-iron", "sanctified-cloth", "pale-marrow"],
    questCount: 54,
    places: [
      "Relic Approach",
      "Sanctum Courtyard",
      "Vault of Oaths",
      "Iron Cloister",
      "Pale Choir",
      "Oathbinder Hall",
      "Relic Stairs",
      "Sanctified Gallery",
      "Marrow Crypt",
      "Vigil Court",
      "Silent Reliquary",
      "Iron Scriptorium",
      "Pale Altar",
      "Oathgate",
      "Shardvault",
      "Honor Cloister",
      "Sanctum Annex",
      "Votive Walk",
      "Iron Nave",
      "Marrow Gallery",
      "Relic Tribunal",
      "Vowbridge",
      "Sanctum Cellars",
      "Pale Procession",
      "Oath Archives",
      "Iron Choir Loft",
      "Final Relic",
    ],
    verbs: [
      "Consecrate",
      "Clear",
      "Guard",
      "Reclaim",
      "Cull",
      "Secure",
      "Investigate",
      "Catalog",
      "Patrol",
      "Seal",
      "Sweep",
      "Uphold",
    ],
    farmTags: ["Approach", "Court", "Vault", "Hall", "Crypt", "Gallery", "Cloister", "Altar"],
    goldRange: [240, 410],
    xpRange: [340, 560],
    farmXpRange: [95, 155],
  },
  {
    id: "astral-heights",
    name: "Astral Heights",
    blurb: "Starfall terraces to the eternal horizon — endgame forever farms.",
    levelMin: 64,
    levelMax: 80,
    materialIds: ["starweave-thread", "void-ore", "luminous-petal"],
    /** Slightly below mid-zone density; endgame still dozens of trails. */
    questCount: 52,
    places: [
      "Starfall Terrace",
      "Concord Spire",
      "Eternal Horizon",
      "Voidseam Path",
      "Luminous Stair",
      "Astral Gallery",
      "Starweave Court",
      "Nightpetal Garden",
      "Horizon Bridge",
      "Void Ore Vein",
      "Concord Observatory",
      "Celestial Ramp",
      "Pale Star Camp",
      "Eclipse Notch",
      "Astral Reliquary",
      "Skyward Cloister",
      "Lumen Walk",
      "Voidlight Pier",
      "Starforge Balcony",
      "Concord Archives",
      "Petal of Dawn",
      "Far Horizon Gate",
      "Astral Tribunal",
      "Nightfall Terrace",
      "Eternal Vigil",
      "Starfall Crown",
    ],
    verbs: [
      "Ascend",
      "Clear",
      "Chart",
      "Reclaim",
      "Cull",
      "Secure",
      "Investigate",
      "Align",
      "Patrol",
      "Bind",
      "Sweep",
      "Witness",
    ],
    farmTags: [
      "Terrace",
      "Spire",
      "Horizon",
      "Court",
      "Vein",
      "Garden",
      "Bridge",
      "Crown",
    ],
    goldRange: [320, 520],
    xpRange: [450, 720],
    farmXpRange: [120, 190],
  },
];

function materialTable(
  materialIds: string[],
  qi: number,
): MaterialDropDef[] {
  const primary = materialIds[qi % materialIds.length]!;
  const secondary = materialIds[(qi + 1) % materialIds.length]!;
  const tertiary = materialIds[(qi + 2) % materialIds.length]!;
  const entries: [string, number, number, number][] = [
    [primary, 0.68, 1, 3],
    [secondary, 0.48, 1, 2],
  ];
  // Every third quest farms all three mats lightly.
  if (qi % 3 === 2) {
    entries.push([tertiary, 0.35, 1, 2]);
  }
  return mats(...entries);
}

function questName(
  zone: ZoneBlueprint,
  qi: number,
  used: Set<string>,
): string {
  const place = zone.places[qi % zone.places.length]!;
  const verb = zone.verbs[Math.floor(qi / zone.places.length) % zone.verbs.length]!;
  // Alternate patterns for classic forever feel.
  const patterns = [
    `${verb} ${place}`,
    `${place} Patrol`,
    `${place}: ${verb} the Trail`,
    `Trouble at ${place}`,
    `${place} Errand`,
    `Return to ${place}`,
  ];
  let name = patterns[qi % patterns.length]!;
  let n = 2;
  while (used.has(name)) {
    name = `${patterns[qi % patterns.length]} ${n}`;
    n += 1;
  }
  used.add(name);
  return name;
}

const FLAVOR_TEMPLATES = [
  (place: string, verb: string, zone: string) =>
    `A courier from ${place} begs you to ${verb.toLowerCase()} the trail before dusk. ${zone} will not wait.`,
  (place: string, verb: string) =>
    `Whispers say ${place} is no longer safe. ${verb} what nests there — and bring proof.`,
  (place: string) =>
    `Old markers near ${place} have been torn down. Someone wants the path forgotten.`,
  (place: string, verb: string) =>
    `The local watch offers a thin purse to ${verb.toLowerCase()} ${place}. Thin, but honest.`,
  (place: string) =>
    `You find a bloodied note pointing toward ${place}. The ink is still wet.`,
  (place: string, verb: string, zone: string) =>
    `Travelers refuse the road past ${place}. ${verb} the threat, or ${zone} stays closed.`,
  (place: string) =>
    `A hermit at ${place} swears the shadows move against the wind. Investigate, carefully.`,
  (place: string, verb: string) =>
    `Supply wagons never returned from ${place}. ${verb} the route and recover what you can.`,
];

function questFlavor(
  zone: ZoneBlueprint,
  place: string,
  verb: string,
  qi: number,
): string {
  const tmpl = FLAVOR_TEMPLATES[qi % FLAVOR_TEMPLATES.length]!;
  return tmpl(place, verb, zone.name);
}

function questObjectives(
  place: string,
  verb: string,
  tough: boolean,
): string[] {
  const lines = [
    `${verb} the hostiles near ${place}`,
    `Report the trail clear`,
  ];
  if (tough) {
    lines.splice(1, 0, "Defeat the pack leader");
  }
  return lines;
}

/**
 * Build prereq indices: mostly linear spine with light forks that merge.
 * Quest 0 is always open; forks appear every ~7 steps when space allows.
 */
function buildRequireIndices(count: number): number[][] {
  const req: number[][] = Array.from({ length: count }, () => []);
  if (count <= 1) return req;
  let prev = 0;
  let i = 1;
  while (i < count) {
    const remaining = count - i;
    const wantBranch = remaining >= 3 && (i % 7 === 0 || remaining === 3);
    if (wantBranch) {
      req[i] = [prev];
      req[i + 1] = [prev];
      req[i + 2] = [i, i + 1];
      prev = i + 2;
      i += 3;
    } else {
      req[i] = [prev];
      prev = i;
      i += 1;
    }
  }
  return req;
}

function buildZoneQuests(zone: ZoneBlueprint): StageDef[] {
  const usedNames = new Set<string>();
  const count = zone.questCount;
  const requireIdx = buildRequireIndices(count);

  const drafts: StageDef[] = Array.from({ length: count }, (_, qi) => {
    const t = count <= 1 ? 1 : qi / (count - 1);
    const level = Math.max(
      zone.levelMin,
      Math.round(lerp(zone.levelMin + 1, zone.levelMax, t)),
    );
    const place = zone.places[qi % zone.places.length]!;
    const verb =
      zone.verbs[Math.floor(qi / zone.places.length) % zone.verbs.length]!;
    const name = questName(zone, qi, usedNames);
    const farmTag = zone.farmTags[qi % zone.farmTags.length]!;
    const tough = qi === count - 1 || (qi + 1) % 12 === 0;
    const enemyCount =
      tough
        ? 5
        : 3 + (qi % 3 === 0 ? 1 : 0) + (level > zone.levelMin + 4 ? 1 : 0);
    const clearGold = Math.round(lerp(zone.goldRange[0], zone.goldRange[1], t));
    const clearXp = Math.round(lerp(zone.xpRange[0], zone.xpRange[1], t));
    const clearShards =
      tough ? Math.max(1, Math.round(1 + t * 4)) : (qi + 1) % 8 === 0 ? 1 : 0;
    const id = `${zone.id}-${slugify(name)}-${qi + 1}`;

    return {
      id,
      regionId: zone.id,
      regionName: zone.name,
      name,
      index: 0,
      difficulty: tough ? ("hard" as const) : ("normal" as const),
      enemies: foes(level, enemyCount, tough),
      rewards: {
        gold: Math.max(1, Math.round(clearGold * CLEAR_GOLD_SCALE)),
        xp: Math.max(1, Math.round(clearXp * CLEAR_XP_SCALE)),
        ...(clearShards > 0 ? { shards: clearShards } : {}),
      },
      flavor: questFlavor(zone, place, verb, qi),
      objectives: questObjectives(place, verb, tough),
      requires: [],
      farmTag,
      farmMaterials: materialTable(zone.materialIds, qi),
    };
  });

  return drafts.map((draft, qi) => ({
    ...draft,
    requires: (requireIdx[qi] ?? []).map((idx) => drafts[idx]!.id),
  }));
}

/** Open-world grind nodes — separate from the quest log. */
function buildZoneGrinds(zone: ZoneBlueprint): GrindSpotDef[] {
  const mid = Math.round((zone.levelMin + zone.levelMax) / 2);
  const spots: GrindSpotDef[] = [
    {
      id: `grind-${zone.id}-wilds`,
      regionId: zone.id,
      regionName: zone.name,
      name: `Hunt ${zone.name} Wildlife`,
      blurb:
        "Wander open ground for random hostiles — sparse XP, gold, and crafting mats. No quest credit.",
      farmTag: "Wilds",
      level: mid,
      farmXp: Math.max(
        1,
        Math.round(
          lerp(zone.farmXpRange[0], zone.farmXpRange[1], 0.5) * FARM_XP_SCALE,
        ),
      ),
      farmMaterials: materialTable(zone.materialIds, 0),
    },
  ];

  const named = Math.min(3, zone.farmTags.length);
  for (let i = 0; i < named; i++) {
    const t = (i + 1) / (named + 1);
    const level = Math.round(lerp(zone.levelMin + 1, zone.levelMax - 1, t));
    const tag = zone.farmTags[i]!;
    const farmXp = Math.round(
      lerp(zone.farmXpRange[0], zone.farmXpRange[1], t) * FARM_XP_SCALE,
    );
    spots.push({
      id: `grind-${zone.id}-${slugify(tag)}-${i + 1}`,
      regionId: zone.id,
      regionName: zone.name,
      name: `${tag} Patrol`,
      blurb: `Repeatable outdoor packs near the ${tag.toLowerCase()} — grind for XP, bounty gold, and mats.`,
      farmTag: tag,
      level,
      farmXp: Math.max(1, farmXp),
      farmMaterials: materialTable(zone.materialIds, i + 1),
    });
  }
  return spots;
}

/** Roll a random outdoor pack for a grind spot (soft-gated by level only). */
export function rollGrindEnemies(
  spot: GrindSpotDef,
  seed: number,
): StageEnemy[] {
  const jitter = ((seed % 5) + 5) % 5; // 0–4
  const level = Math.max(
    1,
    Math.min(80, spot.level + jitter - 2),
  );
  const count = 3 + (seed % 3); // 3–5
  const tough = seed % 5 === 0;
  return foes(level, count, tough);
}

export const REGIONS: RegionDef[] = ZONE_BLUEPRINTS.map((zone) => ({
  id: zone.id,
  name: zone.name,
  blurb: zone.blurb,
  levelMin: zone.levelMin,
  levelMax: zone.levelMax,
  materialIds: zone.materialIds,
}));

export const STAGES: StageDef[] = ZONE_BLUEPRINTS.flatMap((zone) =>
  buildZoneQuests(zone),
).map((stage, i) => ({ ...stage, index: i + 1 }));

export const GRIND_SPOTS: GrindSpotDef[] = ZONE_BLUEPRINTS.flatMap((zone) =>
  buildZoneGrinds(zone),
);

export const CAMPAIGN_STAGE_COUNT = STAGES.length;

export const STAGE_BY_ID = Object.fromEntries(
  STAGES.map((s) => [s.id, s]),
) as Record<string, StageDef>;

export const GRIND_BY_ID = Object.fromEntries(
  GRIND_SPOTS.map((g) => [g.id, g]),
) as Record<string, GrindSpotDef>;

export const REGION_BY_ID = Object.fromEntries(
  REGIONS.map((r) => [r.id, r]),
) as Record<string, RegionDef>;

export function isGrindId(id: string): boolean {
  return id in GRIND_BY_ID;
}

export function stagesByRegion(regionId: string) {
  return STAGES.filter((s) => s.regionId === regionId);
}

export function grindsByRegion(regionId: string) {
  return GRIND_SPOTS.filter((g) => g.regionId === regionId);
}

/** Quest counts per forever zone (for tooling / reports). */
export const ZONE_QUEST_COUNTS: Record<string, number> = Object.fromEntries(
  ZONE_BLUEPRINTS.map((z) => [z.id, z.questCount]),
);
