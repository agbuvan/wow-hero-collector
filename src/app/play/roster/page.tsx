"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { HeroTile } from "@/components/HeroTile";
import { useGame } from "@/components/GameProvider";
import { HERO_BY_ID } from "@/content/heroes";
import { FACTION_BY_ID } from "@/content/factions";
import { ITEM_BY_ID } from "@/content/items";
import { SKILL_BY_ID } from "@/content/skills";
import {
  EQUIP_SLOTS,
  GEAR_TIER_LABEL,
  MAX_HERO_STARS,
  computeGearScore,
  freeItemsForSlot,
  itemByInstance,
  tierFromGearScore,
} from "@/game/gear";
import { listDuplicates } from "@/game/progress";
import { xpToNextLevel } from "@/game/stats";
import type { EquipSlot } from "@/game/types";

const SLOT_LABEL: Record<EquipSlot, string> = {
  weapon: "Weapon",
  armor: "Armor",
  accessory: "Accessory",
};

export default function RosterPage() {
  const { progress, equip, ascend } = useGame();
  const [selectedId, setSelectedId] = useState<string | null>(
    progress.heroes[0]?.instanceId ?? null,
  );
  const [msg, setMsg] = useState<string | null>(null);

  const selected = useMemo(
    () => progress.heroes.find((h) => h.instanceId === selectedId) ?? null,
    [progress.heroes, selectedId],
  );
  const def = selected ? HERO_BY_ID[selected.heroId] : null;
  const gearScore = selected
    ? computeGearScore(selected, progress.inventory)
    : 0;
  const tier = tierFromGearScore(gearScore);
  const dupes = selected
    ? listDuplicates(progress, selected.instanceId)
    : [];

  function flash(text: string) {
    setMsg(text);
    window.setTimeout(() => setMsg(null), 2400);
  }

  return (
    <div>
      <p className="eyebrow">Roster</p>
      <h1 className="page-title">Your champions</h1>
      <p className="page-lead">
        Unique by class and abilities. Gear score is the power of equipped
        relics; stars rise by consuming duplicate champions.
      </p>

      <div className="hero-grid" style={{ marginBottom: "1.25rem" }}>
        {progress.heroes.map((h) => (
          <HeroTile
            key={h.instanceId}
            owned={h}
            selected={h.instanceId === selectedId}
            onClick={() => setSelectedId(h.instanceId)}
          />
        ))}
      </div>

      {selected && def && (
        <div className="panel">
          <div className="hero-detail-layout">
            <div className="hero-detail-art">
              <Image
                src={def.portrait}
                alt={def.name}
                width={400}
                height={533}
              />
            </div>
            <div>
              <h2>{def.name}</h2>
              <p className="muted" style={{ marginTop: 0 }}>
                {def.className} · {def.title} ·{" "}
                {FACTION_BY_ID[def.factionId]?.name} · {def.essence} essence ·{" "}
                {def.role}
              </p>
              {def.quote && <p className="hero-quote">“{def.quote}”</p>}
              <p>
                Level {selected.level} · Stars{" "}
                {"★".repeat(selected.stars)} ({selected.stars}/{MAX_HERO_STARS})
                · XP {selected.xp}/{xpToNextLevel(selected.level)}
              </p>
              <p>
                Gear score <strong>{gearScore}</strong> ·{" "}
                <span className="hero-gear-badge">
                  {GEAR_TIER_LABEL[tier]}
                </span>
              </p>

              <h3 className="equip-heading">Equipped</h3>
              <div className="equip-slots">
                {EQUIP_SLOTS.map((slot) => {
                  const worn = itemByInstance(
                    progress.inventory,
                    selected.equipped[slot],
                  );
                  const wornDef = worn ? ITEM_BY_ID[worn.itemId] : null;
                  const free = freeItemsForSlot(progress, slot);
                  return (
                    <div key={slot} className="equip-row">
                      <div className="equip-slot-meta">
                        <strong>{SLOT_LABEL[slot]}</strong>
                        <span className="muted">
                          {wornDef
                            ? `${wornDef.name} · +${wornDef.power} GS`
                            : "Empty"}
                        </span>
                      </div>
                      <select
                        className="equip-select"
                        value={selected.equipped[slot] ?? ""}
                        onChange={(e) => {
                          const val = e.target.value || null;
                          const res = equip(selected.instanceId, slot, val);
                          if (res.error) flash(res.error);
                        }}
                      >
                        <option value="">— Unequip —</option>
                        {worn && wornDef && (
                          <option value={worn.instanceId}>
                            {wornDef.name} (equipped)
                          </option>
                        )}
                        {free.map((it) => {
                          const d = ITEM_BY_ID[it.itemId];
                          if (!d) return null;
                          return (
                            <option key={it.instanceId} value={it.instanceId}>
                              {d.name} · +{d.power}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  );
                })}
              </div>

              <h3 className="equip-heading">Ascend with duplicates</h3>
              {selected.stars >= MAX_HERO_STARS ? (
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
                      className="lof-btn compact"
                      onClick={() => {
                        const res = ascend(selected.instanceId, d.instanceId);
                        if (res.error) flash(res.error);
                        else flash(`Ascended to ${selected.stars + 1}★`);
                      }}
                    >
                      Consume spare Lv {d.level} · {"★".repeat(d.stars)}
                    </button>
                  ))}
                </div>
              )}

              <div
                style={{
                  display: "grid",
                  gap: "0.55rem",
                  marginTop: "1rem",
                }}
              >
                <h3 className="equip-heading">Abilities</h3>
                {def.skills.map((sid) => {
                  const skill = SKILL_BY_ID[sid];
                  if (!skill) return null;
                  return (
                    <div key={sid}>
                      <strong>{skill.name}</strong>
                      <span className="muted">
                        {" "}
                        · CD {skill.cooldown || "—"} · {skill.description}
                      </span>
                    </div>
                  );
                })}
              </div>
              {msg && <p className="idle-toast">{msg}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
