import {
  DEFAULT_TEAM_ROWS,
  SAVE_VERSION,
  STAMINA_MAX,
  STAMINA_REGEN_MS,
  STARTER_HERO_IDS,
  TEAM_SIZE,
  VICTORY_ITEM_DROP_CHANCE,
} from "@/content/constants";
import { HERO_BY_ID } from "@/content/heroes";
import {
  ITEM_BY_ID,
  ITEMS,
  STARTER_EQUIP_SLOTS,
  STARTER_KITS_BY_CLASS,
} from "@/content/items";
import { STAGE_BY_ID, STAGES } from "@/content/stages";
import { classEquipError } from "./classGear";
import {
  MAX_HERO_STARS,
  emptyEquipment,
  equippedItemIds,
  itemFitsSlot,
  newItemInstanceId,
} from "./gear";
import { unlockSkillNode } from "./skillTree";
import type {
  EquipSlot,
  HeroClass,
  OwnedHero,
  OwnedItem,
  PlayerProgress,
  StageProgress,
  TeamSlot,
} from "./types";
import { applyXp } from "./stats";
import { computeIdleAccrual } from "./idle";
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
      unlockedNodes: [],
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
    gold: 200,
    shards: 5,
    stamina: STAMINA_MAX,
    staminaUpdatedAt: now,
    heroes,
    inventory,
    team,
    stages: {},
    idle: { lastClaimAt: now, lastAccrualAt: now },
    summonPity: 0,
    createdAt: now,
  };
}

export function refreshStamina(
  progress: PlayerProgress,
  now = Date.now(),
): PlayerProgress {
  if (progress.stamina >= STAMINA_MAX) {
    return { ...progress, staminaUpdatedAt: now };
  }
  const elapsed = now - progress.staminaUpdatedAt;
  const gained = Math.floor(elapsed / STAMINA_REGEN_MS);
  if (gained <= 0) return progress;
  const stamina = Math.min(STAMINA_MAX, progress.stamina + gained);
  const staminaUpdatedAt =
    progress.staminaUpdatedAt + gained * STAMINA_REGEN_MS;
  return { ...progress, stamina, staminaUpdatedAt };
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

export function spendStamina(
  progress: PlayerProgress,
  cost: number,
): PlayerProgress | null {
  const next = refreshStamina(progress);
  if (next.stamina < cost) return null;
  return { ...next, stamina: next.stamina - cost };
}

export function applyBattleVictory(
  progress: PlayerProgress,
  stageId: string,
  survivingInstanceIds: string[],
): PlayerProgress {
  const stage = STAGE_BY_ID[stageId];
  if (!stage) return progress;
  let next = refreshStamina(progress);
  next = {
    ...next,
    gold: next.gold + stage.rewards.gold,
    shards: next.shards + (stage.rewards.shards ?? 0),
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
  const prev: StageProgress = next.stages[stageId] ?? {
    stars: 0,
    cleared: false,
  };
  next.stages = {
    ...next.stages,
    [stageId]: {
      cleared: true,
      stars: Math.max(prev.stars, stageStars),
    },
  };

  const xpEach = Math.floor(
    stage.rewards.xp / Math.max(1, survivingInstanceIds.length),
  );
  next.heroes = next.heroes.map((h) =>
    survivingInstanceIds.includes(h.instanceId) ? applyXp(h, xpEach) : h,
  );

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
  return next;
}

export function claimIdleChest(
  progress: PlayerProgress,
  now = Date.now(),
): { progress: PlayerProgress; gold: number; xp: number } {
  const accrual = computeIdleAccrual(progress.idle, progress, now);
  if (accrual.gold <= 0 && accrual.xp <= 0) {
    return { progress, gold: 0, xp: 0 };
  }
  let heroes = progress.heroes;
  const teamIds = progress.team
    .map((t) => t.instanceId)
    .filter((id): id is string => !!id);
  const recipients = teamIds.length
    ? teamIds
    : heroes.slice(0, 3).map((h) => h.instanceId);
  const xpEach = Math.floor(accrual.xp / Math.max(1, recipients.length));
  heroes = heroes.map((h) =>
    recipients.includes(h.instanceId) ? applyXp(h, xpEach) : h,
  );
  return {
    gold: accrual.gold,
    xp: accrual.xp,
    progress: {
      ...progress,
      gold: progress.gold + accrual.gold,
      heroes,
      idle: { lastClaimAt: now, lastAccrualAt: now },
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
