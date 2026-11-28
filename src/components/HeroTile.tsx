"use client";

import Image from "next/image";
import { HERO_BY_ID } from "@/content/heroes";
import { FACTION_BY_ID } from "@/content/factions";
import type { OwnedHero, Rarity } from "@/game/types";

const RARITY_CLASS: Record<Rarity, string> = {
  common: "rarity-common",
  rare: "rarity-rare",
  epic: "rarity-epic",
};

const RARITY_STARS: Record<Rarity, number> = {
  common: 3,
  rare: 4,
  epic: 5,
};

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
  const stars = RARITY_STARS[def.rarity];

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={[
        "hero-tile",
        RARITY_CLASS[def.rarity],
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
            <div className="hero-stars" aria-label={`${stars} star rarity`}>
              {"★".repeat(stars)}
            </div>
          </>
        )}
        {compact && <div className="hero-sub">Lv {owned.level}</div>}
      </div>
    </Tag>
  );
}

export function HeroPortrait({
  heroId,
  level,
  label,
}: {
  heroId: string;
  level?: number;
  label?: string;
}) {
  const def = HERO_BY_ID[heroId];
  if (!def) return null;
  return (
    <div
      className={`hero-tile compact ${RARITY_CLASS[def.rarity]}`}
      style={{ "--hero-accent": def.accent } as React.CSSProperties}
    >
      <div className="hero-portrait">
        <Portrait src={def.portrait} glyph={def.glyph} alt="" />
        <div className="hero-rarity-bar" aria-hidden />
      </div>
      <div className="hero-meta">
        <div className="hero-name">{label ?? def.name}</div>
        {level != null && <div className="hero-sub">Lv {level}</div>}
      </div>
    </div>
  );
}
