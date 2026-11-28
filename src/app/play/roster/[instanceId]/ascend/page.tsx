"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useCharacter } from "@/components/character/useCharacter";
import { MAX_HERO_STARS } from "@/game/gear";

export default function CharacterAscendPage() {
  const params = useParams<{ instanceId: string }>();
  const { hero, def, dupes, ascend } = useCharacter(params.instanceId);
  const [msg, setMsg] = useState<string | null>(null);

  if (!hero || !def) return null;

  function flash(text: string) {
    setMsg(text);
    window.setTimeout(() => setMsg(null), 2400);
  }

  return (
    <section className="char-page panel">
      <p className="eyebrow">Growth</p>
      <h2 className="page-title">Ascend</h2>
      <p className="page-lead">
        Consume duplicate copies of {def.name} to raise star level. Current:{" "}
        {"★".repeat(hero.stars)} ({hero.stars}/{MAX_HERO_STARS}).
      </p>

      {hero.stars >= MAX_HERO_STARS ? (
        <p className="muted">Max stars reached.</p>
      ) : dupes.length === 0 ? (
        <p className="muted">
          No spare {def.name} copies. Summon duplicates to raise stars.
        </p>
      ) : (
        <div className="ascend-list">
          {dupes.map((d) => (
            <button
              key={d.instanceId}
              type="button"
              className="lof-btn"
              onClick={() => {
                const res = ascend(hero.instanceId, d.instanceId);
                if (res.error) flash(res.error);
                else flash(`Ascended to ${hero.stars + 1}★`);
              }}
            >
              Consume spare Lv {d.level} · {"★".repeat(d.stars)}
            </button>
          ))}
        </div>
      )}

      {msg && <p className="idle-toast">{msg}</p>}
    </section>
  );
}
