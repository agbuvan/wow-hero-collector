"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { SUMMON_COST } from "@/content/constants";
import { loadProgress, resetProgress, saveProgress } from "@/game/persistence";
import {
  applyBattleVictory,
  claimIdleChest,
  refreshStamina,
  spendStamina,
  teamIsValid,
} from "@/game/progress";
import { summonHero } from "@/game/summon";
import type { OwnedHero, PlayerProgress, TeamSlot } from "@/game/types";

type GameContextValue = {
  ready: boolean;
  progress: PlayerProgress;
  setProgress: (updater: (p: PlayerProgress) => PlayerProgress) => void;
  summon: () =>
    | { hero: OwnedHero; gearTier: string }
    | { error: string };
  setTeamSlot: (index: number, instanceId: string | null) => void;
  swapTeamSlots: (a: number, b: number) => void;
  spendStaminaForStage: (cost: number) => boolean;
  recordVictory: (stageId: string, survivingIds: string[]) => void;
  claimIdle: () => { gold: number; xp: number };
  reset: () => void;
  canBattle: boolean;
};

const GameContext = createContext<GameContextValue | null>(null);

function subscribeNop() {
  return () => {};
}

export function GameProvider({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(
    subscribeNop,
    () => true,
    () => false,
  );
  const [progress, setProgressState] = useState<PlayerProgress | null>(null);

  useEffect(() => {
    const loaded = loadProgress();
    setProgressState(loaded);
  }, []);

  useEffect(() => {
    if (!progress) return;
    saveProgress(progress);
  }, [progress]);

  // Periodic stamina refresh
  useEffect(() => {
    if (!progress) return;
    const id = window.setInterval(() => {
      setProgressState((p) => (p ? refreshStamina(p) : p));
    }, 30_000);
    return () => window.clearInterval(id);
  }, [progress?.staminaUpdatedAt]);

  const setProgress = useCallback(
    (updater: (p: PlayerProgress) => PlayerProgress) => {
      setProgressState((p) => (p ? updater(p) : p));
    },
    [],
  );

  const summon = useCallback(() => {
    if (!progress) return { error: "Loading…" };
    if (progress.shards < SUMMON_COST) return { error: "Not enough shards" };
    const result = summonHero(progress.summonPity, [
      progress.createdAt,
      progress.heroes.length,
      progress.summonPity,
      Date.now(),
    ]);
    setProgressState((p) => {
      if (!p) return p;
      return {
        ...p,
        shards: p.shards - SUMMON_COST,
        heroes: [...p.heroes, result.hero],
        summonPity: result.nextPity,
      };
    });
    return { hero: result.hero, gearTier: result.gearTier };
  }, [progress]);

  const setTeamSlot = useCallback((index: number, instanceId: string | null) => {
    setProgressState((p) => {
      if (!p) return p;
      const team: TeamSlot[] = p.team.map((slot, i) => {
        if (i !== index) {
          // Remove duplicate assignments
          if (instanceId && slot.instanceId === instanceId) {
            return { ...slot, instanceId: null };
          }
          return slot;
        }
        return { ...slot, instanceId };
      });
      return { ...p, team };
    });
  }, []);

  const swapTeamSlots = useCallback((a: number, b: number) => {
    setProgressState((p) => {
      if (!p) return p;
      const team = [...p.team];
      const tmp = team[a]!;
      team[a] = team[b]!;
      team[b] = tmp;
      // Preserve row by index meaning — rows stay with slot index
      return {
        ...p,
        team: team.map((slot, i) => ({
          ...slot,
          row: p.team[i]!.row,
        })),
      };
    });
  }, []);

  const spendStaminaForStage = useCallback((cost: number) => {
    let ok = false;
    setProgressState((p) => {
      if (!p) return p;
      const spent = spendStamina(p, cost);
      if (!spent) return refreshStamina(p);
      ok = true;
      return spent;
    });
    return ok;
  }, []);

  const recordVictory = useCallback(
    (stageId: string, survivingIds: string[]) => {
      setProgressState((p) =>
        p ? applyBattleVictory(p, stageId, survivingIds) : p,
      );
    },
    [],
  );

  const claimIdle = useCallback(() => {
    let result = { gold: 0, xp: 0 };
    setProgressState((p) => {
      if (!p) return p;
      const claimed = claimIdleChest(p);
      result = { gold: claimed.gold, xp: claimed.xp };
      return claimed.progress;
    });
    return result;
  }, []);

  const reset = useCallback(() => {
    setProgressState(resetProgress());
  }, []);

  const value = useMemo<GameContextValue | null>(() => {
    if (!hydrated || !progress) return null;
    return {
      ready: true,
      progress,
      setProgress,
      summon,
      setTeamSlot,
      swapTeamSlots,
      spendStaminaForStage,
      recordVictory,
      claimIdle,
      reset,
      canBattle: teamIsValid(progress),
    };
  }, [
    hydrated,
    progress,
    setProgress,
    summon,
    setTeamSlot,
    swapTeamSlots,
    spendStaminaForStage,
    recordVictory,
    claimIdle,
    reset,
  ]);

  if (!value) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-[var(--lof-muted)]">
        Loading save…
      </div>
    );
  }

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
