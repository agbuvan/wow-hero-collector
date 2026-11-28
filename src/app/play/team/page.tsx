"use client";

import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";
import { HERO_BY_ID } from "@/content/heroes";

export default function TeamPage() {
  const { progress, setTeamSlot } = useGame();
  const assigned = new Set(
    progress.team.map((t) => t.instanceId).filter(Boolean),
  );

  return (
    <div>
      <p className="eyebrow">Formation</p>
      <h1 className="page-title">Field five legends</h1>
      <p className="page-lead">
        Front row soaks pressure; back row deals from safety. Tap a roster hero
        to fill the first empty slot, or tap a filled slot to clear it.
      </p>

      <div className="team-slots">
        {progress.team.map((slot, index) => {
          const owned = progress.heroes.find(
            (h) => h.instanceId === slot.instanceId,
          );
          return (
            <div
              key={index}
              className={`team-slot ${slot.row} ${owned ? "" : "empty"}`}
            >
              <div className="team-slot-label">
                Slot {index + 1} · {slot.row}
              </div>
              {owned ? (
                <HeroTile
                  owned={owned}
                  compact
                  onClick={() => setTeamSlot(index, null)}
                />
              ) : (
                <span>Empty</span>
              )}
            </div>
          );
        })}
      </div>

      <h2 className="page-title" style={{ fontSize: "1.25rem" }}>
        Available
      </h2>
      <div className="hero-grid">
        {progress.heroes.map((h) => {
          const taken = assigned.has(h.instanceId);
          return (
            <HeroTile
              key={h.instanceId}
              owned={h}
              compact
              selected={taken}
              onClick={() => {
                if (taken) {
                  const idx = progress.team.findIndex(
                    (t) => t.instanceId === h.instanceId,
                  );
                  if (idx >= 0) setTeamSlot(idx, null);
                  return;
                }
                const empty = progress.team.findIndex((t) => !t.instanceId);
                if (empty >= 0) setTeamSlot(empty, h.instanceId);
              }}
            />
          );
        })}
      </div>

      <p className="muted" style={{ marginTop: "1rem", fontSize: "0.85rem" }}>
        Tip: tanks and supports often belong up front —{" "}
        {progress.team
          .map((t) => {
            const h = progress.heroes.find((x) => x.instanceId === t.instanceId);
            return h ? HERO_BY_ID[h.heroId]?.role : null;
          })
          .filter(Boolean)
          .join(", ") || "no roles set yet"}
        .
      </p>
    </div>
  );
}
