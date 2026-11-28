"use client";

import Image from "next/image";
import Link from "next/link";
import { IdleChest } from "@/components/IdleChest";
import { useGame } from "@/components/GameProvider";
import { GAME_TITLE } from "@/content/constants";

export default function BastionPage() {
  const { progress, reset, canBattle } = useGame();

  return (
    <div>
      <div className="hub-banner" aria-hidden={false}>
        <Image
          src="/brand/heroes-of-honor-glamour-banner.jpg"
          alt=""
          fill
          sizes="(max-width: 1120px) 100vw, 1120px"
          priority
        />
        <div className="hub-banner-scrim" aria-hidden />
        <div className="hub-banner-content">
          <p className="eyebrow">Bastion</p>
          <h1 className="page-title" style={{ marginBottom: 0 }}>
            {GAME_TITLE}
          </h1>
          <p className="page-lead" style={{ marginBottom: 0 }}>
            Your stronghold. Claim idle rewards, summon heroes, set a five-hero
            formation, and push the ten-stage campaign.
          </p>
        </div>
      </div>

      <div className="hub-grid">
        <div className="panel">
          <IdleChest />
        </div>
        <div className="panel">
          <h2>Venture forth</h2>
          <div className="hub-links">
            <Link href="/play/summon" className="hub-link">
              <strong>Summon Gate</strong>
              <span>Theatrical pulls — free, no paywall</span>
            </Link>
            <Link href="/play/team" className="hub-link">
              <strong>Team Builder</strong>
              <span>
                {canBattle
                  ? `${progress.team.filter((t) => t.instanceId).length}/5 slots filled`
                  : "Assign heroes to fight"}
              </span>
            </Link>
            <Link href="/play/campaign" className="hub-link">
              <strong>Campaign</strong>
              <span>10 stages · Ashen Marches to Mistshore</span>
            </Link>
            <Link href="/play/roster" className="hub-link">
              <strong>Roster</strong>
              <span>{progress.heroes.length} champions collected</span>
            </Link>
          </div>
          <p className="muted" style={{ marginTop: "1rem", fontSize: "0.85rem" }}>
            Free to play · saves locally in this browser
          </p>
          <button
            type="button"
            className="lof-btn ghost compact"
            style={{ marginTop: "0.5rem" }}
            onClick={() => {
              if (
                window.confirm(
                  "Reset all progress for this browser? This cannot be undone.",
                )
              ) {
                reset();
              }
            }}
          >
            Reset save
          </button>
        </div>
      </div>
    </div>
  );
}
