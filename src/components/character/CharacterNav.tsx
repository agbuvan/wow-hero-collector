"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useCharacter } from "@/components/character/useCharacter";
import { slotsWithBetterGear } from "@/game/gear";

const LINKS = [
  { href: "stats", label: "Stats" },
  { href: "equip", label: "Equip" },
  { href: "ascend", label: "Ascend" },
  { href: "tree", label: "Skill Tree" },
] as const;

export function CharacterNav({ instanceId }: { instanceId: string }) {
  const pathname = usePathname();
  const params = useParams<{ instanceId: string }>();
  const id = instanceId || params.instanceId;
  const { hero, def, progress, pointsLeft } = useCharacter(id);
  const base = `/play/roster/${id}`;
  const upgradeCount =
    hero && def
      ? slotsWithBetterGear(progress, hero, def.className).length
      : 0;

  return (
    <nav className="char-nav" aria-label="Character sections">
      {LINKS.map((link) => {
        const href = `${base}/${link.href}`;
        const active =
          pathname === href || pathname.startsWith(`${href}/`);
        const showSkillCue = link.href === "tree" && pointsLeft > 0;
        const showEquipCue = link.href === "equip" && upgradeCount > 0;
        return (
          <Link
            key={link.href}
            href={href}
            className={[
              "char-nav-link",
              active ? "active" : "",
              showSkillCue || showEquipCue ? "has-cue" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span>{link.label}</span>
            {showSkillCue && (
              <span
                className="char-nav-cue"
                title={`${pointsLeft} unspent skill point${
                  pointsLeft === 1 ? "" : "s"
                }`}
              >
                {pointsLeft}
              </span>
            )}
            {showEquipCue && (
              <span
                className="char-nav-cue equip"
                title={`${upgradeCount} slot${
                  upgradeCount === 1 ? "" : "s"
                } with better gear`}
              >
                ↑
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
