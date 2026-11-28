"use client";

import { HERO_BY_ID } from "@/content/heroes";
import { FACTION_BY_ID } from "@/content/factions";
import type { OwnedHero, Rarity } from "@/game/types";

const RARITY_CLASS: Record<Rarity, string> = {
  common: "rarity-common",
  rare: "rarity-rare",
  epic: "rarity-epic",
};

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
      <div className="hero-glyph" aria-hidden>
        {def.glyph}
      </div>
      <div className="hero-meta">
        <div className="hero-name">{def.name}</div>
        {!compact && (
          <>
            <div className="hero-title">{def.title}</div>
            <div className="hero-sub">
              Lv {owned.level} · {def.role} · {faction?.name}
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
      <div className="hero-glyph">{def.glyph}</div>
      <div className="hero-meta">
        <div className="hero-name">{label ?? def.name}</div>
        {level != null && <div className="hero-sub">Lv {level}</div>}
      </div>
    </div>
  );
}
