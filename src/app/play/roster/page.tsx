"use client";

import { useRouter } from "next/navigation";
import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";

export default function RosterPage() {
  const { progress } = useGame();
  const router = useRouter();

  return (
    <div>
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
            onClick={() => router.push(`/play/roster/${h.instanceId}`)}
          />
        ))}
      </div>
    </div>
  );
}
