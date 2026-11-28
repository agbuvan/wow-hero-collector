"use client";

import Image from "next/image";
import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import { CAMPAIGN_STAGE_COUNT, GAME_TITLE } from "@/content/constants";
import { STAGES } from "@/content/stages";

export default function BastionPage() {
  const { progress, reset, canBattle } = useGame();
  const cleared = Object.values(progress.stages).filter((s) => s.cleared).length;
  const nextQuest = STAGES.find((s) => !progress.stages[s.id]?.cleared) ?? null;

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
            Your stronghold. Summon champions, set a five-hero formation, and
            clear campaign quests for gold, loot, and XP — earned in the field,
            not while idle.
          </p>
        </div>
      </div>

      <div className="hub-grid">
        <div className="panel">
          <h2>Quest board</h2>
          <p>
            Each campaign stage is a quest. First clear pays the purse (gold,
            XP, shards). Every victory also pays bounty gold for foes slain,
            plus a chance at relic loot.
          </p>
          <div className="hub-stat-row">
            <span>
              {cleared}/{CAMPAIGN_STAGE_COUNT} quests cleared
            </span>
            <span>{progress.gold} gold</span>
            <span>{progress.shards} shards</span>
          </div>
          {nextQuest ? (
            <p className="muted" style={{ marginTop: 0 }}>
              Next quest:{" "}
              <strong>
                {nextQuest.index}. {nextQuest.name}
              </strong>{" "}
              · clear purse +{nextQuest.rewards.gold}g / +{nextQuest.rewards.xp}{" "}
              XP
            </p>
          ) : (
            <p className="muted" style={{ marginTop: 0 }}>
              Campaign complete — replay stages for bounty gold and loot.
            </p>
          )}
          <Link href="/play/campaign" className="lof-btn primary">
            Open campaign
          </Link>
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
              <strong>Campaign Quests</strong>
              <span>
                {cleared}/{CAMPAIGN_STAGE_COUNT} cleared · one-time purses
              </span>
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
