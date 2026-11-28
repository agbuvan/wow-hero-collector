"use client";

import type { CSSProperties } from "react";

/**
 * Short branded transition when opening a champion from Roster.
 * Not an infinite spinner — portrait pulse + name, then navigation continues.
 */
export function CharacterLoadGate({
  name,
  portrait,
  accent,
  className,
}: {
  name: string;
  portrait?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <div
      className={["char-load-gate", className].filter(Boolean).join(" ")}
      role="status"
      aria-live="polite"
      aria-label={`Opening ${name}`}
      style={{ "--hero-accent": accent ?? "#d4a84b" } as CSSProperties}
    >
      <div className="char-load-veil" aria-hidden />
      <div className="char-load-card">
        <div className="char-load-ring" aria-hidden />
        <div className="char-load-portrait">
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portrait} alt="" />
          ) : (
            <span className="char-load-glyph">◆</span>
          )}
        </div>
        <p className="eyebrow">Opening champion</p>
        <h2 className="char-load-name">{name}</h2>
        <div className="char-load-bar" aria-hidden>
          <span />
        </div>
      </div>
    </div>
  );
}
