import {
  DEFAULT_TEAM_ROWS,
  KILL_GOLD_BASE,
  KILL_GOLD_PER_LEVEL,
  SAVE_VERSION,
  STARTER_HERO_IDS,
  TEAM_SIZE,
  VICTORY_ITEM_DROP_CHANCE,
  VICTORY_MATERIAL_BONUS_CHANCE,
} from "@/content/constants";
import { DUNGEON_BY_ID } from "@/content/dungeons";
import { HERO_BY_ID } from "@/content/heroes";
import {
  ITEM_BY_ID,
  ITEMS,
  STARTER_EQUIP_SLOTS,
  STARTER_KITS_BY_CLASS,
} from "@/content/items";
import { MATERIAL_BY_ID } from "@/content/materials";
import { STAGE_BY_ID, STAGES } from "@/content/stages";
import { classEquipError } from "./classGear";
import {
  rollRecipeDropsForDungeon,
  rollRecipeDropsForStage,
} from "./craft";
import {
  MAX_HERO_STARS,
  emptyEquipment,
  equippedItemIds,
  itemFitsSlot,
  newItemInstanceId,
  partyAverageLevel,
  partyGearScore,
} from "./gear";
import { unlockSkillNode } from "./skillTree";
import type {
  DungeonProgress,
  EquipSlot,
  HeroClass,
  MaterialGain,
  OwnedHero,
  OwnedItem,
  PlayerProgress,
  StageProgress,
  TeamSlot,
  VictoryRewardSummary,
} from "./types";
import { applyXp } from "./stats";
import { createRng, hashSeed } from "./rng";

export { unlockSkillNode };

function makeStarterKit(
  heroId: string,
  i: number,
): { hero: OwnedHero; items: OwnedItem[] } {
  const heroDef = HERO_BY_ID[heroId];
  const className = (heroDef?.className ?? "Knight") as HeroClass;
  const kitIds = STARTER_KITS_BY_CLASS[className] ?? STARTER_KITS_BY_CLASS.Knight;
  const items: OwnedItem[] = kitIds.map((itemId, j) => ({
    instanceId: newItemInstanceId(itemId, i * 10 + j + 1),
    itemId,
  }));
  const equipped = emptyEquipment();
  STARTER_EQUIP_SLOTS.forEach((slot, j) => {
    equipped[slot] = items[j]!.instanceId;
  });
  return {
    items,
    hero: {
      instanceId: `starter-${heroId}-${i}`,
      heroId,
      level: 1,
      stars: 1,
      xp: 0,
      equipped,
      treeRanks: {},
    },
  };
}

export function createNewProgress(now = Date.now()): PlayerProgress {
  const kits = STARTER_HERO_IDS.map((id, i) => makeStarterKit(id, i));
  const heroes = kits.map((k) => k.hero);
  const inventory = kits.flatMap((k) => k.items);
  const team: TeamSlot[] = Array.from({ length: TEAM_SIZE }, (_, i) => ({
    instanceId: heroes[i]?.instanceId ?? null,
    row: DEFAULT_TEAM_ROWS[i] ?? "back",
  }));

  return {
    version: SAVE_VERSION,
    gold: 80,
    shards: 5,
    heroes,
    inventory,
    materials: {},
    knownRecipes: [],
    team,
    stages: {},
    dungeons: {},
    summonPity: 0,
    createdAt: now,
  };
}

/** Split total XP across survivors without dropping remainder to zero. */
function splitXp(total: number, count: number): number[] {
  if (count <= 0 || total <= 0) return [];
  const base = Math.floor(total / count);
  const rem = total % count;
  return Array.from({ length: count }, (_, i) => base + (i < rem ? 1 : 0));
}

/** Soft gold from defeated foes on a stage. */
export function killGoldForStage(stageId: string): number {
  const stage = STAGE_BY_ID[stageId];
  if (!stage) return 0;
  return stage.enemies.reduce(
    (sum, e) => sum + KILL_GOLD_BASE + e.level * KILL_GOLD_PER_LEVEL,
    0,
  );
}

export function isStageUnlocked(
  progress: PlayerProgress,
  stageId: string,
): boolean {
  const stage = STAGE_BY_ID[stageId];
  if (!stage) return false;
  if (stage.index === 1) return true;
  const prev = STAGES.find((s) => s.index === stage.index - 1);
  return !!prev && !!progress.stages[prev.id]?.cleared;
}

export function applyBattleVictory(
  progress: PlayerProgress,
  stageId: string,
  survivingInstanceIds: string[],
): { progress: PlayerProgress; rewards: VictoryRewardSummary } {
  const stage = STAGE_BY_ID[stageId];
  const empty: VictoryRewardSummary = {
    questClear: false,
    questGold: 0,
    questXp: 0,
    questShards: 0,
    killGold: 0,
    farmXp: 0,
    gold: 0,
    xp: 0,
    shards: 0,
    lootCount: 0,
    materials: [],
    recipesFound: [],
  };
  if (!stage) return { progress, rewards: empty };

  let next = progress;
  const prev: StageProgress = next.stages[stageId] ?? {
    stars: 0,
    cleared: false,
  };
  const questClear = !prev.cleared;
  const killGold = killGoldForStage(stageId);
  const questGold = questClear ? stage.rewards.gold : 0;
  const questXp = questClear ? stage.rewards.xp : 0;
  const questShards = questClear ? (stage.rewards.shards ?? 0) : 0;
  const farmXp = stage.farmXp;
  const gold = killGold + questGold;
  const xp = questXp + farmXp;
  const shards = questShards;

  next = {
    ...next,
    gold: next.gold + gold,
    shards: next.shards + shards,
  };

  const stageStars = Math.min(
    3,
    Math.max(
      1,
      survivingInstanceIds.length >= 4
        ? 3
        : survivingInstanceIds.length >= 2
          ? 2
          : 1,
    ),
  );
  next.stages = {
    ...next.stages,
    [stageId]: {
      cleared: true,
      stars: Math.max(prev.stars, stageStars),
    },
  };

  if (xp > 0 && survivingInstanceIds.length) {
    const shares = splitXp(xp, survivingInstanceIds.length);
    const xpById = new Map(
      survivingInstanceIds.map((id, i) => [id, shares[i] ?? 0]),
    );
    next.heroes = next.heroes.map((h) => {
      const gain = xpById.get(h.instanceId) ?? 0;
      return gain > 0 ? applyXp(h, gain) : h;
    });
  }

  const rng = createRng(
    hashSeed(
      stageId,
      survivingInstanceIds.join(","),
      next.createdAt,
      Date.now(),
    ),
  );
  const drops: OwnedItem[] = [];
  for (let i = 0; i < survivingInstanceIds.length; i++) {
    if (rng.next() > VICTORY_ITEM_DROP_CHANCE) continue;
    const def = rng.pick(ITEMS);
    drops.push({
      instanceId: newItemInstanceId(def.id, hashSeed(stageId, i, Date.now())),
      itemId: def.id,
    });
  }
  if (drops.length) {
    next = { ...next, inventory: [...next.inventory, ...drops] };
  }

  const materialGains: MaterialGain[] = [];
  const materialBag = { ...(next.materials ?? {}) };
  for (const drop of stage.farmMaterials) {
    const def = MATERIAL_BY_ID[drop.materialId];
    if (!def) continue;
    let chance = drop.chance;
    if (rng.next() < VICTORY_MATERIAL_BONUS_CHANCE) {
      chance = Math.min(1, chance + 0.2);
    }
    if (rng.next() > chance) continue;
    const span = Math.max(0, drop.max - drop.min);
    const amount = drop.min + Math.floor(rng.next() * (span + 1));
    if (amount <= 0) continue;
    materialBag[def.id] = (materialBag[def.id] ?? 0) + amount;
    materialGains.push({
      materialId: def.id,
      name: def.name,
      amount,
    });
  }
  next = { ...next, materials: materialBag };

  const recipeRoll = rollRecipeDropsForStage(
    next,
    stage.regionId,
    questClear,
    rng,
  );
  next = { ...next, knownRecipes: recipeRoll.knownRecipes };

  return {
    progress: next,
    rewards: {
      questClear,
      questGold,
      questXp,
      questShards,
      killGold,
      farmXp,
      gold,
      xp,
      shards,
      lootCount: drops.length,
      materials: materialGains,
      recipesFound: recipeRoll.found,
    },
  };
}

/** Total stacked crafting materials in the satchel. */
export function materialCount(progress: PlayerProgress): number {
  return Object.values(progress.materials ?? {}).reduce((a, b) => a + b, 0);
}

export type DungeonReadiness = {
  unlocked: boolean;
  ready: boolean;
  reasons: string[];
  partyLevel: number;
  partyGs: number;
  clears: number;
};

/** Gate by prior dungeon clear + level/GS readiness — never stamina. */
export function dungeonReadiness(
  progress: PlayerProgress,
  dungeonId: string,
): DungeonReadiness {
  const dungeon = DUNGEON_BY_ID[dungeonId];
  const partyLevel = partyAverageLevel(progress);
  const partyGs = partyGearScore(progress);
  const clears = progress.dungeons?.[dungeonId]?.clears ?? 0;
  if (!dungeon) {
    return {
      unlocked: false,
      ready: false,
      reasons: ["Unknown dungeon"],
      partyLevel,
      partyGs,
      clears,
    };
  }

  const reasons: string[] = [];
  let unlocked = true;
  if (dungeon.requiresDungeonId) {
    const prior = progress.dungeons?.[dungeon.requiresDungeonId]?.clears ?? 0;
    if (prior < 1) {
      unlocked = false;
      const priorName =
        DUNGEON_BY_ID[dungeon.requiresDungeonId]?.name ?? "prior dungeon";
      reasons.push(`Clear ${priorName} first`);
    }
  }

  if (partyLevel < dungeon.recommendedLevel - 2) {
    reasons.push(`Party Lv ${dungeon.recommendedLevel}+ recommended`);
  }
  if (partyGs < dungeon.recommendedGearScore * 0.75) {
    reasons.push(`Party GS ~${dungeon.recommendedGearScore}+ recommended`);
  }

  const softReady =
    partyLevel >= dungeon.recommendedLevel - 2 &&
    partyGs >= Math.floor(dungeon.recommendedGearScore * 0.75);

  return {
    unlocked,
    ready: unlocked && softReady,
    reasons,
    partyLevel,
    partyGs,
    clears,
  };
}

/** Hard gate: prior dungeon clear + minimum readiness floor. */
export function canEnterDungeon(
  progress: PlayerProgress,
  dungeonId: string,
): { ok: true } | { ok: false; error: string } {
  const dungeon = DUNGEON_BY_ID[dungeonId];
  if (!dungeon) return { ok: false, error: "Unknown dungeon" };
  const readiness = dungeonReadiness(progress, dungeonId);
  if (!readiness.unlocked) {
    return { ok: false, error: readiness.reasons[0] ?? "Locked" };
  }
  // Absolute floor: 4 levels under + 50% GS — still no stamina.
  if (readiness.partyLevel < dungeon.recommendedLevel - 4) {
    return {
      ok: false,
      error: `Party too low (need ~Lv ${dungeon.recommendedLevel})`,
    };
  }
  if (readiness.partyGs < Math.floor(dungeon.recommendedGearScore * 0.5)) {
    return {
      ok: false,
      error: `Gear score too low (need ~${dungeon.recommendedGearScore} GS)`,
    };
  }
  return { ok: true };
}

export function applyDungeonVictory(
  progress: PlayerProgress,
  dungeonId: string,
  survivingInstanceIds: string[],
): { progress: PlayerProgress; rewards: VictoryRewardSummary } {
  const dungeon = DUNGEON_BY_ID[dungeonId];
  const empty: VictoryRewardSummary = {
    questClear: false,
    questGold: 0,
    questXp: 0,
    questShards: 0,
    killGold: 0,
    farmXp: 0,
    gold: 0,
    xp: 0,
    shards: 0,
    lootCount: 0,
    materials: [],
    lootNames: [],
    recipesFound: [],
    dungeon: true,
    dungeonName: dungeon?.name,
  };
  if (!dungeon) return { progress, rewards: empty };

  let next = progress;
  const prev: DungeonProgress = next.dungeons?.[dungeonId] ?? {
    clears: 0,
    bestStars: 0,
  };
  const firstClear = prev.clears === 0;
  const killGold = dungeon.enemies.reduce(
    (sum, e) => sum + KILL_GOLD_BASE + e.level * KILL_GOLD_PER_LEVEL,
    0,
  );
  const questGold = firstClear ? dungeon.firstClear.gold : 0;
  const questXp = firstClear ? dungeon.firstClear.xp : 0;
  const questShards = firstClear ? (dungeon.firstClear.shards ?? 0) : 0;
  const farmXp = dungeon.farmXp;
  const gold = killGold + questGold;
  const xp = questXp + farmXp;
  const shards = questShards;

  next = {
    ...next,
    gold: next.gold + gold,
    shards: next.shards + shards,
  };

  const stageStars = Math.min(
    3,
    Math.max(
      1,
      survivingInstanceIds.length >= 4
        ? 3
        : survivingInstanceIds.length >= 2
          ? 2
          : 1,
    ),
  );
  next.dungeons = {
    ...(next.dungeons ?? {}),
    [dungeonId]: {
      clears: prev.clears + 1,
      bestStars: Math.max(prev.bestStars, stageStars),
    },
  };

  if (xp > 0 && survivingInstanceIds.length) {
    const shares = splitXp(xp, survivingInstanceIds.length);
    const xpById = new Map(
      survivingInstanceIds.map((id, i) => [id, shares[i] ?? 0]),
    );
    next.heroes = next.heroes.map((h) => {
      const gain = xpById.get(h.instanceId) ?? 0;
      return gain > 0 ? applyXp(h, gain) : h;
    });
  }

  const rng = createRng(
    hashSeed(
      dungeonId,
      survivingInstanceIds.join(","),
      next.createdAt,
      Date.now(),
      prev.clears,
    ),
  );

  const drops: OwnedItem[] = [];
  const lootNames: string[] = [];
  for (const entry of dungeon.loot) {
    if (!rng.chance(entry.chance)) continue;
    const def = ITEM_BY_ID[entry.itemId];
    if (!def) continue;
    drops.push({
      instanceId: newItemInstanceId(
        def.id,
        hashSeed(dungeonId, entry.itemId, Date.now(), drops.length),
      ),
      itemId: def.id,
      enchantLevel: 0,
    });
    lootNames.push(def.name);
  }
  if (drops.length) {
    next = { ...next, inventory: [...next.inventory, ...drops] };
  }

  const materialGains: MaterialGain[] = [];
  const materialBag = { ...(next.materials ?? {}) };
  for (const drop of dungeon.materials) {
    const def = MATERIAL_BY_ID[drop.materialId];
    if (!def) continue;
    if (rng.next() > drop.chance) continue;
    const span = Math.max(0, drop.max - drop.min);
    const amount = drop.min + Math.floor(rng.next() * (span + 1));
    if (amount <= 0) continue;
    materialBag[def.id] = (materialBag[def.id] ?? 0) + amount;
    materialGains.push({
      materialId: def.id,
      name: def.name,
      amount,
    });
  }
  next = { ...next, materials: materialBag };

  const recipeRoll = rollRecipeDropsForDungeon(next, dungeonId, rng);
  next = { ...next, knownRecipes: recipeRoll.knownRecipes };

  return {
    progress: next,
    rewards: {
      questClear: firstClear,
      questGold,
      questXp,
      questShards,
      killGold,
      farmXp,
      gold,
      xp,
      shards,
      lootCount: drops.length,
      materials: materialGains,
      lootNames,
      recipesFound: recipeRoll.found,
      dungeon: true,
      dungeonName: dungeon.name,
    },
  };
}

export function teamIsValid(progress: PlayerProgress): boolean {
  const filled = progress.team.filter((t) => t.instanceId).length;
  return filled >= 1;
}

export function equipItem(
  progress: PlayerProgress,
  heroInstanceId: string,
  slot: EquipSlot,
  itemInstanceId: string | null,
): PlayerProgress | { error: string } {
  const hero = progress.heroes.find((h) => h.instanceId === heroInstanceId);
  if (!hero) return { error: "Hero not found" };

  if (itemInstanceId) {
    const item = progress.inventory.find((i) => i.instanceId === itemInstanceId);
    if (!item) return { error: "Item not in inventory" };
    const def = ITEM_BY_ID[item.itemId];
    if (!def || !itemFitsSlot(def.slot, slot)) {
      return { error: "Wrong slot for item" };
    }

    const heroDef = HERO_BY_ID[hero.heroId];
    if (heroDef) {
      const classErr = classEquipError(heroDef.className, def);
      if (classErr) return { error: classErr };
    }

    const used = equippedItemIds(progress.heroes);
    if (
      used.has(itemInstanceId) &&
      hero.equipped[slot] !== itemInstanceId
    ) {
      return { error: "Item already equipped" };
    }
  }

  return {
    ...progress,
    heroes: progress.heroes.map((h) =>
      h.instanceId === heroInstanceId
        ? { ...h, equipped: { ...h.equipped, [slot]: itemInstanceId } }
        : h,
    ),
  };
}

/** Consume a spare duplicate to raise stars on the kept hero. */
export function ascendWithDuplicate(
  progress: PlayerProgress,
  keepInstanceId: string,
  sacrificeInstanceId: string,
): PlayerProgress | { error: string } {
  if (keepInstanceId === sacrificeInstanceId) {
    return { error: "Pick a different spare" };
  }
  const keep = progress.heroes.find((h) => h.instanceId === keepInstanceId);
  const spare = progress.heroes.find(
    (h) => h.instanceId === sacrificeInstanceId,
  );
  if (!keep || !spare) return { error: "Hero not found" };
  if (keep.heroId !== spare.heroId) {
    return { error: "Duplicates must share the same champion" };
  }
  if (keep.stars >= MAX_HERO_STARS) {
    return { error: "Already at max stars" };
  }

  const team = progress.team.map((slot) =>
    slot.instanceId === sacrificeInstanceId
      ? { ...slot, instanceId: null }
      : slot,
  );

  return {
    ...progress,
    team,
    heroes: progress.heroes
      .filter((h) => h.instanceId !== sacrificeInstanceId)
      .map((h) =>
        h.instanceId === keepInstanceId
          ? { ...h, stars: Math.min(MAX_HERO_STARS, h.stars + 1) }
          : h,
      ),
  };
}

export function listDuplicates(
  progress: PlayerProgress,
  heroInstanceId: string,
): OwnedHero[] {
  const keep = progress.heroes.find((h) => h.instanceId === heroInstanceId);
  if (!keep) return [];
  return progress.heroes.filter(
    (h) => h.heroId === keep.heroId && h.instanceId !== keep.instanceId,
  );
}
