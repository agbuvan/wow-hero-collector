import {
  DEFAULT_TEAM_ROWS,
  SAVE_VERSION,
  STAMINA_MAX,
  STAMINA_REGEN_MS,
  STARTER_HERO_IDS,
  TEAM_SIZE,
  VICTORY_GEAR_GAIN,
} from "@/content/constants";
import { STAGE_BY_ID, STAGES } from "@/content/stages";
import { STARTER_GEAR_SCORE } from "./gear";
import type {
  OwnedHero,
  PlayerProgress,
  StageProgress,
  TeamSlot,
} from "./types";
import { applyXp } from "./stats";
import { computeIdleAccrual } from "./idle";

function makeStarterHero(heroId: string, i: number): OwnedHero {
  return {
    instanceId: `starter-${heroId}-${i}`,
    heroId,
    level: 1,
    rank: 1,
    xp: 0,
    gearScore: STARTER_GEAR_SCORE,
  };
}

export function createNewProgress(now = Date.now()): PlayerProgress {
  const heroes = STARTER_HERO_IDS.map((id, i) => makeStarterHero(id, i));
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

  const stars = Math.min(
    3,
    Math.max(1, survivingInstanceIds.length >= 4 ? 3 : survivingInstanceIds.length >= 2 ? 2 : 1),
  );
  const prev: StageProgress = next.stages[stageId] ?? {
    stars: 0,
    cleared: false,
  };
  next.stages = {
    ...next.stages,
    [stageId]: {
      cleared: true,
      stars: Math.max(prev.stars, stars),
    },
  };

  const xpEach = Math.floor(stage.rewards.xp / Math.max(1, survivingInstanceIds.length));
  next.heroes = next.heroes.map((h) => {
    if (!survivingInstanceIds.includes(h.instanceId)) return h;
    const leveled = applyXp(h, xpEach);
    return {
      ...leveled,
      gearScore: leveled.gearScore + VICTORY_GEAR_GAIN,
    };
  });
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
