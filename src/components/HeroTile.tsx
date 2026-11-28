"use client";

import Image from "next/image";
import { MAX_HERO_LEVEL } from "@/content/constants";
import { HERO_BY_ID } from "@/content/heroes";
import { FACTION_BY_ID } from "@/content/factions";
import {
  GEAR_TIER_LABEL,
  computeGearScore,
  gearTierClass,
  slotsWithBetterGear,
  tierFromGearScore,
} from "@/game/gear";
import { availableSkillPoints } from "@/game/skillTree";
import type { OwnedHero } from "@/game/types";
import { useGame } from "./GameProvider";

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
  const { progress } = useGame();
  const def = HERO_BY_ID[owned.heroId];
  if (!def) return null;
  const faction = FACTION_BY_ID[def.factionId];
  const Tag = onClick ? "button" : "div";
  const gearScore = computeGearScore(owned, progress.inventory);
  const tier = tierFromGearScore(gearScore);
  const stars = owned.stars ?? 1;
  const skillPoints = availableSkillPoints(owned);
  const upgradeSlots = slotsWithBetterGear(
    progress,
    owned,
    def.className,
  ).length;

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
        {(skillPoints > 0 || upgradeSlots > 0) && (
          <div className="hero-cue-stack" aria-label="Pending upgrades">
            {skillPoints > 0 && (
              <span
                className="hero-cue skill"
                title={`${skillPoints} unspent skill point${
                  skillPoints === 1 ? "" : "s"
                }`}
              >
                {skillPoints} SP
              </span>
            )}
            {upgradeSlots > 0 && (
              <span
                className="hero-cue gear"
                title={`${upgradeSlots} slot${
                  upgradeSlots === 1 ? "" : "s"
                } with better gear`}
              >
                Gear ↑
              </span>
            )}
          </div>
        )}
      </div>
      <div className="hero-meta">
        <div className="hero-name">{def.name}</div>
        {!compact && (
          <>
            <div className="hero-title">
              {def.className} · {def.title}
            </div>
            <div className="hero-sub">
              Lv {owned.level}/{MAX_HERO_LEVEL} · {def.role} ·{" "}
              {faction?.name}
            </div>
            <div className="hero-gear">
              <span className="hero-gear-badge">{GEAR_TIER_LABEL[tier]}</span>
              <span className="hero-gear-score">GS {gearScore}</span>
            </div>
            <div className="hero-stars" aria-label={`${stars} star ascension`}>
              {"★".repeat(stars)}
            </div>
          </>
        )}
        {compact && (
          <div className="hero-sub">
            Lv {owned.level}/{MAX_HERO_LEVEL} · {"★".repeat(stars)} · GS{" "}
            {gearScore}
          </div>
        )}
      </div>
    </Tag>
  );
}
