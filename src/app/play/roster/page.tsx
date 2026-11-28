"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CharacterLoadGate } from "@/components/CharacterLoadGate";
import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";
import { HERO_BY_ID } from "@/content/heroes";

/** Failsafe if navigation stalls — do not delay the push itself. */
const GATE_FAILSAFE_MS = 2500;

export default function RosterPage() {
  const { progress } = useGame();
  const router = useRouter();
  const [gate, setGate] = useState<{
    instanceId: string;
    name: string;
    portrait?: string;
    accent?: string;
  } | null>(null);

  // Prefetch character destinations so open feels instant.
  useEffect(() => {
    for (const h of progress.heroes) {
      router.prefetch(`/play/roster/${h.instanceId}/stats`);
    }
  }, [progress.heroes, router]);

  useEffect(() => {
    if (!gate) return;
    const id = window.setTimeout(() => setGate(null), GATE_FAILSAFE_MS);
    return () => window.clearTimeout(id);
  }, [gate]);

  function openChampion(instanceId: string, heroId: string) {
    if (gate) return;
    const def = HERO_BY_ID[heroId];
    setGate({
      instanceId,
      name: def?.name ?? "Champion",
      portrait: def?.portrait,
      accent: def?.accent,
    });
    // Next frame so the gate can paint; no artificial wait before navigate.
    requestAnimationFrame(() => {
      router.push(`/play/roster/${instanceId}/stats`);
    });
  }

  return (
    <div className={gate ? "roster-page is-gating" : "roster-page"}>
      <p className="eyebrow">Roster</p>
      <h1 className="page-title">Your champions</h1>
      <p className="page-lead">
        Open a champion to equip relics, check stats, and ascend with
        duplicates. Gear score is the power of equipped pieces.
      </p>

      <div className="hero-grid">
        {progress.heroes.map((h) => (
          <HeroTile
            key={h.instanceId}
            owned={h}
            onClick={() => openChampion(h.instanceId, h.heroId)}
          />
        ))}
      </div>

      {gate && (
        <CharacterLoadGate
          name={gate.name}
          portrait={gate.portrait}
          accent={gate.accent}
        />
      )}
    </div>
  );
}
