import {
  IDLE_BASE_GOLD_PER_MIN,
  IDLE_BASE_XP_PER_MIN,
  IDLE_CAP_MS,
  IDLE_TICK_MS,
} from "@/content/constants";
import type { IdleChestState, PlayerProgress } from "./types";
import { STAGE_BY_ID } from "@/content/stages";

export function highestStageCleared(progress: PlayerProgress): number {
  let best = 0;
  for (const [id, st] of Object.entries(progress.stages)) {
    if (!st.cleared) continue;
    const stage = STAGE_BY_ID[id];
    if (!stage) continue;
    best = Math.max(best, stage.index);
  }
  return best;
}

export function idleRates(progress: PlayerProgress) {
  const cleared = highestStageCleared(progress);
  const bonus = 1 + cleared * 0.04;
  return {
    goldPerMin: IDLE_BASE_GOLD_PER_MIN * bonus,
    xpPerMin: IDLE_BASE_XP_PER_MIN * bonus,
  };
}

export function computeIdleAccrual(
  idle: IdleChestState,
  progress: PlayerProgress,
  now = Date.now(),
) {
  const elapsed = Math.min(IDLE_CAP_MS, Math.max(0, now - idle.lastAccrualAt));
  const minutes = Math.floor(elapsed / IDLE_TICK_MS);
  const rates = idleRates(progress);
  return {
    minutes,
    gold: Math.floor(minutes * rates.goldPerMin),
    xp: Math.floor(minutes * rates.xpPerMin),
    capped: now - idle.lastAccrualAt >= IDLE_CAP_MS,
    fillRatio: Math.min(1, (now - idle.lastAccrualAt) / IDLE_CAP_MS),
  };
}
