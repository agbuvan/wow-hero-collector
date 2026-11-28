"use client";

import { useParams } from "next/navigation";
import { useCharacter } from "@/components/character/useCharacter";
import { resolveSkillDef } from "@/game/skillTree";

export default function CharacterKitPage() {
  const params = useParams<{ instanceId: string }>();
  const { hero, def, stats, battleSkills } = useCharacter(params.instanceId);
  if (!hero || !def || !stats) return null;

  return (
    <section className="char-page panel">
      <p className="eyebrow">Combat</p>
      <h2 className="page-title">Battle kit</h2>
      <p className="page-lead">
        Skills available in battle — base kit plus abilities unlocked on the
        forever talent tree.
      </p>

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
                  {isBase ? "Base" : "Tree"} · CD {skill.cooldown || "—"}
                </span>
              </header>
              <p>{skill.description}</p>
            </article>
          );
        })}
      </div>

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
