"use client";

import { useParams } from "next/navigation";
import { useCharacter } from "@/components/character/useCharacter";
import { MAX_HERO_LEVEL } from "@/content/constants";
import { formatCooldown, resolveSkillDef } from "@/game/skillTree";
import { xpToNextLevel } from "@/game/stats";

export default function CharacterStatsPage() {
  const params = useParams<{ instanceId: string }>();
  const { hero, def, stats, battleSkills } = useCharacter(params.instanceId);
  if (!hero || !def || !stats) return null;

  return (
    <section className="char-page char-stats-page">
      <h2 className="char-section-title">Stats</h2>
      <p className="char-section-lead">
        Power from base kit, gear score, stars, and the talent tree.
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
            Tree:{" "}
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

      <h3 className="char-subhead">Battle abilities</h3>
      <div className="char-skills char-skills-page">
        {battleSkills.map((sid) => {
          const skill = resolveSkillDef(hero, sid);
          if (!skill) return null;
          const isBase = def.skills.includes(
            sid as (typeof def.skills)[number],
          );
          return (
            <article key={sid} className="char-skill-card">
              <header>
                <strong>{skill.name}</strong>
                <span className="muted">
                  {isBase ? "Base" : "Tree"} · {formatCooldown(skill.cooldown)}
                </span>
              </header>
              <p>{skill.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
