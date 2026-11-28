"use client";

import Image from "next/image";
import { HERO_BY_ID } from "@/content/heroes";
import { FACTION_BY_ID } from "@/content/factions";
import {
  GEAR_TIER_LABEL,
  gearTierClass,
  starsFromGearScore,
  tierFromGearScore,
} from "@/game/gear";
import type { OwnedHero } from "@/game/types";

function Portrait({
  src,
  glyph,
  alt,
}: {
  src?: string;
  glyph: string;
  alt: string;
}) {
  if (!src) {
    return (
      <div className="hero-portrait-fallback" aria-hidden>
        {glyph}
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 640px) 45vw, 180px"
      style={{ objectFit: "cover", objectPosition: "center top" }}
    />
  );
}

export function HeroTile({
  owned,
  selected,
  onClick,
  compact,
}: {
  owned: OwnedHero;
  selected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}) {
  const def = HERO_BY_ID[owned.heroId];
  if (!def) return null;
  const faction = FACTION_BY_ID[def.factionId];
  const Tag = onClick ? "button" : "div";
  const gearScore = owned.gearScore ?? 0;
  const tier = tierFromGearScore(gearScore);
  const stars = starsFromGearScore(gearScore);

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={[
        "hero-tile",
        gearTierClass(tier),
        selected ? "selected" : "",
        compact ? "compact" : "",
        onClick ? "interactive" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ "--hero-accent": def.accent } as React.CSSProperties}
    >
      <div className="hero-portrait">
        <Portrait src={def.portrait} glyph={def.glyph} alt="" />
        <div className="hero-rarity-bar" aria-hidden />
      </div>
      <div className="hero-meta">
        <div className="hero-name">{def.name}</div>
        {!compact && (
          <>
            <div className="hero-title">
              {def.className} · {def.title}
            </div>
            <div className="hero-sub">
              Lv {owned.level} · {def.role} · {faction?.name}
            </div>
            <div className="hero-gear">
              <span className="hero-gear-badge">{GEAR_TIER_LABEL[tier]}</span>
              <span className="hero-gear-score">GS {gearScore}</span>
            </div>
            <div
              className="hero-stars"
              aria-label={`${stars} star gear tier`}
            >
              {"★".repeat(stars)}
            </div>
          </>
        )}
        {compact && (
          <div className="hero-sub">
            Lv {owned.level} · GS {gearScore}
          </div>
        )}
      </div>
    </Tag>
  );
}

export function HeroPortrait({
  heroId,
  level,
  label,
  gearScore = 0,
}: {
  heroId: string;
  level?: number;
  label?: string;
  gearScore?: number;
}) {
  const def = HERO_BY_ID[heroId];
  if (!def) return null;
  const tier = tierFromGearScore(gearScore);
  return (
    <div
      className={`hero-tile compact ${gearTierClass(tier)}`}
      style={{ "--hero-accent": def.accent } as React.CSSProperties}
    >
      <div className="hero-portrait">
        <Portrait src={def.portrait} glyph={def.glyph} alt="" />
        <div className="hero-rarity-bar" aria-hidden />
      </div>
      <div className="hero-meta">
        <div className="hero-name">{label ?? def.name}</div>
        {level != null && (
          <div className="hero-sub">
            Lv {level} · GS {gearScore}
          </div>
        )}
      </div>
    </div>
  );
}
