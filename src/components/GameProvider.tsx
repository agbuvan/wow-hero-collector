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
  ascendWithDuplicate,
  claimIdleChest,
  equipItem,
  refreshStamina,
  spendStamina,
  teamIsValid,
  unlockSkillNode,
} from "@/game/progress";
import { applySummonToProgress, summonHero } from "@/game/summon";
import type {
  EquipSlot,
  OwnedHero,
  PlayerProgress,
  TeamSlot,
} from "@/game/types";

type GameContextValue = {
  ready: boolean;
  progress: PlayerProgress;
  setProgress: (updater: (p: PlayerProgress) => PlayerProgress) => void;
  summon: () =>
    | { hero: OwnedHero; gearTier: string; gearScore: number }
    | { error: string };
  setTeamSlot: (index: number, instanceId: string | null) => void;
  swapTeamSlots: (a: number, b: number) => void;
  spendStaminaForStage: (cost: number) => boolean;
  recordVictory: (stageId: string, survivingIds: string[]) => void;
  claimIdle: () => { gold: number; xp: number };
  equip: (
    heroInstanceId: string,
    slot: EquipSlot,
    itemInstanceId: string | null,
  ) => { error?: string };
  ascend: (
    keepInstanceId: string,
    sacrificeInstanceId: string,
  ) => { error?: string };
  unlockNode: (heroInstanceId: string, nodeId: string) => { error?: string };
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
    setProgressState((p) =>
      p ? applySummonToProgress(p, result, SUMMON_COST) : p,
    );
    return {
      hero: result.hero,
      gearTier: result.gearTier,
      gearScore: result.gearScore,
    };
  }, [progress]);

  const setTeamSlot = useCallback((index: number, instanceId: string | null) => {
    setProgressState((p) => {
      if (!p) return p;
      const team: TeamSlot[] = p.team.map((slot, i) => {
        if (i !== index) {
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

  const equip = useCallback(
    (
      heroInstanceId: string,
      slot: EquipSlot,
      itemInstanceId: string | null,
    ) => {
      let error: string | undefined;
      setProgressState((p) => {
        if (!p) return p;
        const next = equipItem(p, heroInstanceId, slot, itemInstanceId);
        if ("error" in next) {
          error = next.error;
          return p;
        }
        return next;
      });
      return error ? { error } : {};
    },
    [],
  );

  const ascend = useCallback(
    (keepInstanceId: string, sacrificeInstanceId: string) => {
      let error: string | undefined;
      setProgressState((p) => {
        if (!p) return p;
        const next = ascendWithDuplicate(
          p,
          keepInstanceId,
          sacrificeInstanceId,
        );
        if ("error" in next) {
          error = next.error;
          return p;
        }
        return next;
      });
      return error ? { error } : {};
    },
    [],
  );

  const unlockNode = useCallback(
    (heroInstanceId: string, nodeId: string) => {
      let error: string | undefined;
      setProgressState((p) => {
        if (!p) return p;
        const next = unlockSkillNode(p, heroInstanceId, nodeId);
        if ("error" in next) {
          error = next.error;
          return p;
        }
        return next;
      });
      return error ? { error } : {};
    },
    [],
  );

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
      equip,
      ascend,
      unlockNode,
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
    equip,
    ascend,
    unlockNode,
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
