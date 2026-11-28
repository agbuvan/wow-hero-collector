"use client";

import { useParams } from "next/navigation";
import { useCharacter } from "@/components/character/useCharacter";
import { MAX_HERO_LEVEL } from "@/content/constants";
import { xpToNextLevel } from "@/game/stats";

export default function CharacterStatsPage() {
  const params = useParams<{ instanceId: string }>();
  const { hero, stats } = useCharacter(params.instanceId);
  if (!hero || !stats) return null;

  return (
    <section className="char-page panel">
      <p className="eyebrow">Overview</p>
      <h2 className="page-title">Stats</h2>
      <p className="page-lead">
        Derived from base stats, equipped gear score, star ascension, and skill
        tree bonuses.
      </p>
      <dl className="char-stat-grid char-stat-grid-page">
        <div>
          <dt>HP</dt>
          <dd>{stats.hp}</dd>
        </div>
        <div>
          <dt>ATK</dt>
          <dd>{stats.atk}</dd>
        </div>
        <div>
          <dt>DEF</dt>
          <dd>{stats.def}</dd>
        </div>
        <div>
          <dt>SPD</dt>
          <dd>{stats.spd}</dd>
        </div>
        <div>
          <dt>Crit</dt>
          <dd>{stats.crit}%</dd>
        </div>
        <div>
          <dt>Haste</dt>
          <dd>{stats.haste}%</dd>
        </div>
        <div>
          <dt>Resist</dt>
          <dd>{stats.resist}</dd>
        </div>
        <div>
          <dt>XP</dt>
          <dd>
            {hero.level >= MAX_HERO_LEVEL
              ? "MAX"
              : `${hero.xp}/${xpToNextLevel(hero.level)}`}
          </dd>
        </div>
        <div>
          <dt>Gear score</dt>
          <dd>{stats.gearScore}</dd>
        </div>
        <div>
          <dt>Stars</dt>
          <dd>{"★".repeat(hero.stars)}</dd>
        </div>
      </dl>
      {stats.treeBonus &&
        Object.values(stats.treeBonus).some((v) => !!v) && (
          <p className="muted char-stat-note">
            Tree stats:{" "}
            {[
              stats.treeBonus.hp && `+${stats.treeBonus.hp} HP`,
              stats.treeBonus.atk && `+${stats.treeBonus.atk} ATK`,
              stats.treeBonus.def && `+${stats.treeBonus.def} DEF`,
              stats.treeBonus.spd && `+${stats.treeBonus.spd} SPD`,
              stats.treeBonus.crit && `+${stats.treeBonus.crit}% Crit`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
    </section>
  );
}
