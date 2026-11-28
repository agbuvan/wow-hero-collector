"use client";

import { useState } from "react";
import Image from "next/image";
import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";
import { SUMMON_COST } from "@/content/constants";
import { FEATURED_HERO_ID, HERO_BY_ID } from "@/content/heroes";
import { EPIC_GEAR_PITY, GEAR_TIER_LABEL } from "@/game/gear";
import type { GearTier, OwnedHero } from "@/game/types";

export default function SummonPage() {
  const { progress, summon } = useGame();
  const [last, setLast] = useState<{
    hero: OwnedHero;
    gearTier: GearTier;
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
      gearTier: result.gearTier as GearTier,
    });
  }

  const def = last ? HERO_BY_ID[last.hero.heroId] : null;
  const featured = HERO_BY_ID[FEATURED_HERO_ID];
  const pityPct = Math.min(100, (progress.summonPity / EPIC_GEAR_PITY) * 100);

  return (
    <div>
      <p className="eyebrow">Summon Gate</p>
      <h1 className="page-title">Call a legend</h1>
      <p className="page-lead">
        Spend {SUMMON_COST} shard{SUMMON_COST === 1 ? "" : "s"} to summon a
        champion. Heroes are unique by identity and abilities — Epic and
        Legendary come from starting gear score. Free — no paywall.
      </p>

      <div className="summon-layout">
        <div className="summon-stage">
          <Image
            className="stage-bg"
            src="/concepts/heroes-of-honor-summon-backdrop.jpg"
            alt=""
            fill
            sizes="(max-width: 1120px) 100vw, 820px"
            priority
          />
          <div className="summon-stage-scrim" aria-hidden />
          <div className="summon-stage-content">
            <p className="eyebrow">Shards ready · {progress.shards}</p>
            <button
              type="button"
              className="lof-btn summon-cta"
              onClick={onSummon}
              disabled={progress.shards < SUMMON_COST}
            >
              Summon
              <small>
                {SUMMON_COST} shard · gear score varies
              </small>
            </button>
            <p className="summon-guarantee">★ Soft pity toward Epic gear ★</p>
            {error && <p className="error">{error}</p>}
            {last && def && (
              <div className="summon-reveal">
                <p className="eyebrow">
                  {GEAR_TIER_LABEL[last.gearTier]} gear · GS{" "}
                  {last.hero.gearScore}
                </p>
                <HeroTile owned={last.hero} />
              </div>
            )}
          </div>
        </div>

        <aside className="summon-side">
          {featured && (
            <div className="featured-panel">
              <p className="eyebrow">Featured</p>
              <div className="featured-art">
                <Image
                  src="/portraits/seraphine-featured.jpg"
                  alt={featured.name}
                  width={280}
                  height={280}
                />
              </div>
              <h2 className="featured-name">{featured.name}</h2>
              <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>
                {featured.title} · {featured.className} · {featured.role}
              </p>
              {featured.quote && (
                <p className="hero-quote" style={{ margin: 0 }}>
                  “{featured.quote}”
                </p>
              )}
            </div>
          )}

          <div className="pity-panel">
            <p className="eyebrow">Epic gear path</p>
            <strong>
              {progress.summonPity} / {EPIC_GEAR_PITY}
            </strong>
            <div className="pity-bar" aria-hidden>
              <div className="pity-fill" style={{ width: `${pityPct}%` }} />
            </div>
            <p className="muted" style={{ margin: 0, fontSize: "0.8rem" }}>
              Soft pity toward Epic-tier starting gear after {EPIC_GEAR_PITY}{" "}
              summons without one — not a rarer hero.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
