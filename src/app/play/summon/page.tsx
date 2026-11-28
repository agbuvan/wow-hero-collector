"use client";

import { useState } from "react";
import Image from "next/image";
import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";
import { SUMMON_COST } from "@/content/constants";
import { HERO_BY_ID } from "@/content/heroes";
import type { OwnedHero, Rarity } from "@/game/types";

export default function SummonPage() {
  const { progress, summon } = useGame();
  const [last, setLast] = useState<{
    hero: OwnedHero;
    rarity: Rarity;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSummon() {
    setError(null);
    const result = summon();
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setLast({
      hero: result.hero,
      rarity: result.rarity as Rarity,
    });
  }

  const def = last ? HERO_BY_ID[last.hero.heroId] : null;

  return (
    <div>
      <p className="eyebrow">Summon Gate</p>
      <h1 className="page-title">Call a champion</h1>
      <p className="page-lead">
        Spend {SUMMON_COST} shard{SUMMON_COST === 1 ? "" : "s"} to summon. Soft
        pity toward epic every 40 pulls. Free — no paywall.
      </p>

      <div className="summon-stage">
        <Image
          src="/concepts/heroes-of-honor-summon-portal.jpg"
          alt=""
          fill
          sizes="(max-width: 1100px) 100vw, 1100px"
          priority
        />
        <div className="summon-stage-scrim" aria-hidden />
        <div className="summon-stage-content">
          <p className="eyebrow">Shards ready</p>
          <p style={{ margin: "0 0 1rem", fontSize: "1.4rem" }}>
            {progress.shards}
          </p>
          <button
            type="button"
            className="lof-btn primary"
            onClick={onSummon}
            disabled={progress.shards < SUMMON_COST}
          >
            Summon ({SUMMON_COST} shard)
          </button>
          {error && <p className="error">{error}</p>}
          {last && def && (
            <div className="summon-reveal">
              <p className="eyebrow">{last.rarity}</p>
              <HeroTile owned={last.hero} />
            </div>
          )}
        </div>
      </div>

      <p className="muted" style={{ fontSize: "0.85rem" }}>
        Pity counter: {progress.summonPity}/40 toward epic
      </p>
    </div>
  );
}
