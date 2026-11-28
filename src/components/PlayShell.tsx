"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { GameProvider, useGame } from "./GameProvider";
import { GAME_TAGLINE } from "@/content/constants";

const NAV = [
  { href: "/play", label: "Bastion", short: "Bastion", exact: true, icon: "◆" },
  { href: "/play/summon", label: "Summon", short: "Summon", icon: "✦" },
  { href: "/play/roster", label: "Roster", short: "Roster", icon: "☰" },
  { href: "/play/team", label: "Team", short: "Team", icon: "⛨" },
  { href: "/play/campaign", label: "Zones", short: "Zones", icon: "⚑" },
  { href: "/play/dungeons", label: "Dungeons", short: "Dungeons", icon: "♜" },
  { href: "/play/forge", label: "Forge", short: "Forge", icon: "⚒" },
  { href: "/play/trainer", label: "Trainers", short: "Trainers", icon: "✦" },
] as const;

/** True when viewing a character deep-link under Roster. */
function isCharacterRoute(pathname: string): boolean {
  return /^\/play\/roster\/[^/]+/.test(pathname);
}

function CurrencyBar() {
  const { progress } = useGame();
  return (
    <div className="lof-chips" aria-label="Resources">
      <span className="lof-chip">
        <span className="lof-chip-label">Gold</span>
        <span className="lof-chip-value">{progress.gold}</span>
      </span>
      <span className="lof-chip">
        <span className="lof-chip-label">Shards</span>
        <span className="lof-chip-value">{progress.shards}</span>
      </span>
    </div>
  );
}

function isActive(
  pathname: string,
  item: (typeof NAV)[number],
): boolean {
  if ("exact" in item && item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

function PlayNav({
  variant,
}: {
  variant: "top" | "bottom";
}) {
  const pathname = usePathname();
  const router = useRouter();

  function onNavClick(
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) {
    // Leaving a character screen via main nav: replace so Back / later Roster
    // visits do not restore that character. Roster always lands on the list.
    if (!isCharacterRoute(pathname)) return;
    event.preventDefault();
    router.replace(href);
  }

  return (
    <nav
      className={variant === "top" ? "lof-nav lof-nav-top" : "lof-nav lof-nav-bottom"}
      aria-label={variant === "top" ? "Play navigation" : "Primary play destinations"}
    >
      {NAV.map((item) => {
        const active = isActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "lof-nav-link active" : "lof-nav-link"}
            onClick={(event) => onNavClick(event, item.href)}
          >
            <span className="lof-nav-icon" aria-hidden>
              {item.icon}
            </span>
            <span className="lof-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function PlayChrome({ children }: { children: ReactNode }) {
  return (
    <div className="lof-play">
      <header className="lof-play-header">
        <div className="lof-play-header-inner">
          <Link href="/" className="lof-play-brand">
            Heroes of Honor
            <small>{GAME_TAGLINE}</small>
          </Link>
          <CurrencyBar />
        </div>
        <PlayNav variant="top" />
      </header>
      <main className="lof-play-main">{children}</main>
      <PlayNav variant="bottom" />
    </div>
  );
}

export function PlayShell({ children }: { children: ReactNode }) {
  return (
    <GameProvider>
      <PlayChrome>{children}</PlayChrome>
    </GameProvider>
  );
}
