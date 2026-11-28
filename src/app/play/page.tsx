"use client";

import Image from "next/image";
import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import { GAME_TITLE } from "@/content/constants";
import { MATERIAL_BY_ID, MATERIALS } from "@/content/materials";
import {
  CAMPAIGN_STAGE_COUNT,
  REGIONS,
  STAGES,
  grindsByRegion,
} from "@/content/stages";
import {
  isQuestAccepted,
  isQuestAvailable,
  materialCount,
} from "@/game/progress";

export default function BastionPage() {
  const { progress, reset, canBattle } = useGame();
  const cleared = Object.values(progress.stages).filter((s) => s.cleared).length;
  const nextQuest =
    STAGES.find(
      (s) =>
        isQuestAccepted(progress, s.id) || isQuestAvailable(progress, s.id),
    ) ?? null;
  const nextRegion = nextQuest
    ? REGIONS.find((r) => r.id === nextQuest.regionId)
    : null;
  const nextGrind = nextRegion
    ? grindsByRegion(nextRegion.id)[0] ?? null
    : null;
  const matsOwned = materialCount(progress);
  const topMats = MATERIALS.filter(
    (m) => (progress.materials?.[m.id] ?? 0) > 0,
  )
    .sort(
      (a, b) =>
        (progress.materials?.[b.id] ?? 0) - (progress.materials?.[a.id] ?? 0),
    )
    .slice(0, 8);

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
            level forever across classic-style zones — gold, XP, and crafting
            materials earned in the field.
          </p>
        </div>
      </div>

      <div className="hub-grid">
        <div className="panel">
          <h2>Zone board</h2>
          <p>
            Classic forever zones with several short quest chains each — open a
            quest sheet, Accept, then clear. Full zone clears level a party
            across the band; hunt outdoor packs separately for sparse XP, gold,
            and mats. No stamina — enemy packs gate the trail. Expect a long
            grind to 80.
          </p>
          <div className="hub-stat-row">
            <span>
              {cleared}/{CAMPAIGN_STAGE_COUNT} quests cleared
            </span>
            <span>{progress.gold} gold</span>
            <span>{matsOwned} mats</span>
          </div>
          {nextQuest && nextRegion ? (
            <p className="muted" style={{ marginTop: 0 }}>
              Next quest:{" "}
              <strong>
                {nextRegion.name} · {nextQuest.name}
              </strong>{" "}
              (Lv {nextRegion.levelMin}–{nextRegion.levelMax}) · clear +
              {nextQuest.rewards.gold}g / +{nextQuest.rewards.xp} XP
              {nextGrind
                ? ` · grind +${nextGrind.farmXp} XP in the wilds`
                : ""}
            </p>
          ) : (
            <p className="muted" style={{ marginTop: 0 }}>
              All quests cleared — hunt zone wilds forever for mats and XP.
            </p>
          )}
          <Link href="/play/campaign" className="lof-btn primary">
            Open zones
          </Link>
        </div>
        <div className="panel">
          <h2>Crafting satchel</h2>
          <p>
            Buy starter patterns from each craft-type trainer for gold. Farm
            zones and dungeons for mats and rarer patterns. The Forge splits
            craft menus by gear type; grind patterns stay sealed until they
            drop.
          </p>
          {topMats.length === 0 ? (
            <p className="muted">No materials yet — clear a zone area.</p>
          ) : (
            <div className="zone-mats" style={{ marginBottom: "0.85rem" }}>
              {topMats.map((mat) => (
                <span
                  key={mat.id}
                  className="mat-chip"
                  title={MATERIAL_BY_ID[mat.id]?.blurb}
                >
                  <span className="mat-chip-name">{mat.name}</span>
                  <span className="mat-chip-count">
                    ×{progress.materials?.[mat.id] ?? 0}
                  </span>
                </span>
              ))}
            </div>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <Link href="/play/forge" className="lof-btn primary compact">
              Open forge
            </Link>
            <Link href="/play/trainer" className="lof-btn ghost compact">
              Craft trainers
            </Link>
            <Link href="/play/campaign" className="lof-btn ghost compact">
              Farm zones
            </Link>
          </div>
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
              <strong>Zone Campaigns</strong>
              <span>
                {REGIONS.length} zones · {cleared}/{CAMPAIGN_STAGE_COUNT} cleared
              </span>
            </Link>
            <Link href="/play/dungeons" className="hub-link">
              <strong>Relic Dungeons</strong>
              <span>Farm rare BiS gear — foes punish the undergeared</span>
            </Link>
            <Link href="/play/forge" className="hub-link">
              <strong>Forge</strong>
              <span>Craft gear · enchant for more power</span>
            </Link>
            <Link href="/play/trainer" className="hub-link">
              <strong>Craft Trainers</strong>
              <span>One trainer per craft type — basics for gold</span>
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
