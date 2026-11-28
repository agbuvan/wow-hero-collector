"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { CharacterNav } from "@/components/character/CharacterNav";
import { useCharacter } from "@/components/character/useCharacter";
import { FACTION_BY_ID } from "@/content/factions";
import { MAX_HERO_LEVEL } from "@/content/constants";
import { GEAR_TIER_LABEL } from "@/game/gear";

export default function CharacterLayout({
  children,
}: {
  children: ReactNode;
}) {
  const params = useParams<{ instanceId: string }>();
  const instanceId = params.instanceId;
  const router = useRouter();
  const { hero, def, stats, tier } = useCharacter(instanceId);

  function backToRoster(event: MouseEvent<HTMLAnchorElement>) {
    // Replace so leaving the character does not leave it sticky in history.
    event.preventDefault();
    router.replace("/play/roster");
  }

  if (!hero || !def || !stats) {
    return (
      <div className="char-missing">
        <p className="eyebrow">Character</p>
        <h1 className="page-title">Champion not found</h1>
        <Link href="/play/roster" className="lof-btn" onClick={backToRoster}>
          Back to roster
        </Link>
      </div>
    );
  }

  return (
    <div className="char-screen char-enter">
      <header className="char-chrome char-chrome-pages">
        <div className="char-topbar char-topbar-compact">
          <Link
            href="/play/roster"
            className="char-back"
            onClick={backToRoster}
          >
            ← Roster
          </Link>
          <div className="char-top-meta">
            <h1 className="char-name">{def.name}</h1>
            <p className="char-subtitle">
              {def.className} · Lv {hero.level}/{MAX_HERO_LEVEL} ·{" "}
              {FACTION_BY_ID[def.factionId]?.name}
            </p>
          </div>
          <div
            className="char-gs-pill char-gs-pill-compact"
            title={`${GEAR_TIER_LABEL[tier]} · ${hero.stars}★`}
          >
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
