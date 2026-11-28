"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CharacterNav } from "@/components/character/CharacterNav";
import { useCharacter } from "@/components/character/useCharacter";
import { FACTION_BY_ID } from "@/content/factions";
import { MAX_HERO_LEVEL } from "@/content/constants";
import { GEAR_TIER_LABEL } from "@/game/gear";

export default function CharacterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ instanceId: string }>();
  const instanceId = params.instanceId;
  const { hero, def, stats, tier } = useCharacter(instanceId);

  if (!hero || !def || !stats) {
    return (
      <div className="char-missing">
        <p className="eyebrow">Character</p>
        <h1 className="page-title">Champion not found</h1>
        <Link href="/play/roster" className="lof-btn">
          Back to roster
        </Link>
      </div>
    );
  }

  return (
    <div className="char-screen char-enter">
      <header className="char-chrome char-chrome-pages">
        <div className="char-topbar">
          <Link href="/play/roster" className="char-back">
            ← Roster
          </Link>
          <div className="char-top-meta">
            <p className="eyebrow">Character</p>
            <h1 className="char-name">{def.name}</h1>
            <p className="char-subtitle">
              {def.className} · {def.title} ·{" "}
              {FACTION_BY_ID[def.factionId]?.name} · Lv {hero.level}/
              {MAX_HERO_LEVEL}
            </p>
          </div>
          <div className="char-gs-pill">
            <span className="hero-gear-badge">{GEAR_TIER_LABEL[tier]}</span>
            <strong>GS {stats.gearScore}</strong>
            <span className="char-stars" aria-label={`${hero.stars} stars`}>
              {"★".repeat(hero.stars)}
            </span>
          </div>
        </div>
        <CharacterNav instanceId={instanceId} />
      </header>
      <div className="char-page-body">{children}</div>
    </div>
  );
}
