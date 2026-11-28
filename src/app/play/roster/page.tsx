"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CharacterLoadGate } from "@/components/CharacterLoadGate";
import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";
import { HERO_BY_ID } from "@/content/heroes";

const GATE_MIN_MS = 520;
const GATE_FAILSAFE_MS = 8000;

export default function RosterPage() {
  const { progress } = useGame();
  const router = useRouter();
  const pathname = usePathname();
  const [gate, setGate] = useState<{
    instanceId: string;
    name: string;
    portrait?: string;
    accent?: string;
  } | null>(null);

  // Keep the gate (and its looping animation) up until we leave roster.
  useEffect(() => {
    if (!gate) return;
    if (pathname.startsWith(`/play/roster/${gate.instanceId}`)) {
      setGate(null);
    }
  }, [pathname, gate]);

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
    window.setTimeout(() => {
      router.push(`/play/roster/${instanceId}/stats`);
    }, GATE_MIN_MS);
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
