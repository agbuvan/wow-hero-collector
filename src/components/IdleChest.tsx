"use client";

import { useEffect, useState } from "react";
import { computeIdleAccrual } from "@/game/idle";
import { useGame } from "./GameProvider";

export function IdleChest() {
  const { progress, claimIdle } = useGame();
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const accrual = computeIdleAccrual(progress.idle, progress, now);
  const canClaim = accrual.gold > 0 || accrual.xp > 0;

  function onClaim() {
    const result = claimIdle();
    if (result.gold || result.xp) {
      setToast(`Claimed ${result.gold} gold and ${result.xp} XP`);
      setTimeout(() => setToast(null), 2800);
    }
  }

  return (
    <section className="idle-chest" aria-label="Idle offline chest">
      <div className="idle-chest-visual" aria-hidden>
        <div
          className="idle-chest-fill"
          style={{ transform: `scaleY(${accrual.fillRatio})` }}
        />
        <span className="idle-chest-icon">◆</span>
      </div>
      <div className="idle-chest-body">
        <h2>Idle Chest</h2>
        <p>
          Soft rewards accrue while you are away. Cap ~8 hours. Rate scales with
          campaign progress — come back to a celebration.
        </p>
        <div className="idle-chest-stats">
          <span>{accrual.gold} gold</span>
          <span>{accrual.xp} XP</span>
          <span>{Math.round(accrual.fillRatio * 100)}% full</span>
          {accrual.capped && <span className="warn">Capped</span>}
        </div>
        <button
          type="button"
          className={canClaim ? "lof-btn primary" : "lof-btn"}
          disabled={!canClaim}
          onClick={onClaim}
        >
          Claim rewards
        </button>
        {toast && <p className="idle-toast">{toast}</p>}
      </div>
    </section>
  );
}
