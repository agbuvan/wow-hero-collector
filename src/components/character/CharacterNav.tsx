"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "stats", label: "Stats" },
  { href: "equip", label: "Equip" },
  { href: "ascend", label: "Ascend" },
  { href: "kit", label: "Battle kit" },
  { href: "tree", label: "Skill tree" },
] as const;

export function CharacterNav({ instanceId }: { instanceId: string }) {
  const pathname = usePathname();
  const base = `/play/roster/${instanceId}`;

  return (
    <nav className="char-nav" aria-label="Character sections">
      {LINKS.map((link) => {
        const href = `${base}/${link.href}`;
        const active =
          pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={link.href}
            href={href}
            className={active ? "char-nav-link active" : "char-nav-link"}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
