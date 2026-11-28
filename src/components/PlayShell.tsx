"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GameProvider, useGame } from "./GameProvider";
import { GAME_TAGLINE, STAMINA_MAX } from "@/content/constants";

const NAV = [
  { href: "/play", label: "Bastion", exact: true },
  { href: "/play/summon", label: "Summon" },
  { href: "/play/roster", label: "Roster" },
  { href: "/play/team", label: "Team" },
  { href: "/play/campaign", label: "Campaign" },
];

function CurrencyBar() {
  const { progress } = useGame();
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="lof-chip">
        <span className="lof-chip-label">Gold</span>
        {progress.gold}
      </span>
      <span className="lof-chip">
        <span className="lof-chip-label">Shards</span>
        {progress.shards}
      </span>
      <span className="lof-chip">
        <span className="lof-chip-label">Stamina</span>
        {progress.stamina}/{STAMINA_MAX}
      </span>
    </div>
  );
}

function PlayNav() {
  const pathname = usePathname();
  return (
    <nav className="lof-nav" aria-label="Play navigation">
      {NAV.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "lof-nav-link active" : "lof-nav-link"}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function PlayChrome({ children }: { children: React.ReactNode }) {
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
        <PlayNav />
      </header>
      <main className="lof-play-main">{children}</main>
    </div>
  );
}

export function PlayShell({ children }: { children: React.ReactNode }) {
  return (
    <GameProvider>
      <PlayChrome>{children}</PlayChrome>
    </GameProvider>
  );
}
