"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";
import { HERO_BY_ID } from "@/content/heroes";
import { FACTION_BY_ID } from "@/content/factions";
import { SKILL_BY_ID } from "@/content/skills";
import {
  GEAR_TIER_LABEL,
  starsFromGearScore,
  tierFromGearScore,
} from "@/game/gear";
import { xpToNextLevel } from "@/game/stats";

export default function RosterPage() {
  const { progress } = useGame();
  const [selectedId, setSelectedId] = useState<string | null>(
    progress.heroes[0]?.instanceId ?? null,
  );

  const selected = useMemo(
    () => progress.heroes.find((h) => h.instanceId === selectedId) ?? null,
    [progress.heroes, selectedId],
  );
  const def = selected ? HERO_BY_ID[selected.heroId] : null;
  const gearScore = selected?.gearScore ?? 0;
  const tier = tierFromGearScore(gearScore);

  return (
    <div>
      <p className="eyebrow">Roster</p>
      <h1 className="page-title">Your champions</h1>
      <p className="page-lead">
        {progress.heroes.length} heroes collected. Each champion is unique by
        class and abilities — stars track gear score, not innate rarity.
      </p>

      <div className="hero-grid" style={{ marginBottom: "1.25rem" }}>
        {progress.heroes.map((h) => (
          <HeroTile
            key={h.instanceId}
            owned={h}
            selected={h.instanceId === selectedId}
            onClick={() => setSelectedId(h.instanceId)}
          />
        ))}
      </div>

      {selected && def && (
        <div className="panel">
          <div className="hero-detail-layout">
            <div className="hero-detail-art">
              <Image
                src={def.portrait}
                alt={def.name}
                width={400}
                height={533}
              />
            </div>
            <div>
              <h2>{def.name}</h2>
              <p className="muted" style={{ marginTop: 0 }}>
                {def.className} · {def.title} ·{" "}
                {FACTION_BY_ID[def.factionId]?.name} · {def.essence} essence ·{" "}
                {def.role}
              </p>
              {def.quote && <p className="hero-quote">“{def.quote}”</p>}
              <p>
                Level {selected.level} · Rank {selected.rank} · XP {selected.xp}/
                {xpToNextLevel(selected.level)}
              </p>
              <p>
                Gear score <strong>{gearScore}</strong> ·{" "}
                <span className="hero-gear-badge">
                  {GEAR_TIER_LABEL[tier]}
                </span>{" "}
                · {"★".repeat(starsFromGearScore(gearScore))}
              </p>
              <div
                style={{
                  display: "grid",
                  gap: "0.55rem",
                  marginTop: "0.75rem",
                }}
              >
                {def.skills.map((sid) => {
                  const skill = SKILL_BY_ID[sid];
                  if (!skill) return null;
                  return (
                    <div key={sid}>
                      <strong>{skill.name}</strong>
                      <span className="muted">
                        {" "}
                        · CD {skill.cooldown || "—"} · {skill.description}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
