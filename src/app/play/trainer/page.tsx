"use client";

import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import {
  CRAFT_TRAINERS,
  trainerRecipeCounts,
} from "@/content/trainers";

export default function TrainerHubPage() {
  const { progress } = useGame();
  const known = progress.knownRecipes ?? [];

  return (
    <div>
      <p className="eyebrow">Bastion artisans</p>
      <h1 className="page-title">Craft Trainers</h1>
      <p className="page-lead">
        One trainer per craft type — each sells that type&apos;s basic forge
        patterns for gold. Higher and rarer patterns still drop while grinding
        zones and dungeons. Enchanting stays at the forge.
      </p>
      <p className="muted" style={{ marginTop: "-0.35rem" }}>
        Purse {progress.gold}g
      </p>

      <div className="forge-tabs" style={{ marginTop: "0.75rem" }}>
        <Link href="/play/forge" className="lof-btn ghost compact">
          Open forge
        </Link>
        <Link href="/play/campaign" className="lof-btn ghost compact">
          Farm zones
        </Link>
      </div>

      <div className="trainer-directory" style={{ marginTop: "1rem" }}>
        {CRAFT_TRAINERS.map((trainer) => {
          const counts = trainerRecipeCounts(trainer.id, known);
          return (
            <Link
              key={trainer.id}
              href={`/play/trainer/${trainer.id}`}
              className="panel trainer-card"
            >
              <span className="trainer-npc-glyph" aria-hidden>
                {trainer.glyph}
              </span>
              <div className="trainer-card-body">
                <strong>{trainer.name}</strong>
                <p className="muted" style={{ margin: "0.2rem 0 0" }}>
                  {trainer.title} · {trainer.blurb}
                </p>
                <p className="muted" style={{ margin: "0.35rem 0 0" }}>
                  Basics known · {counts.known}/{counts.total}
                </p>
              </div>
              <span className="trainer-card-go" aria-hidden>
                →
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
