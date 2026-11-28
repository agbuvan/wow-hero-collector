"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useGame } from "@/components/GameProvider";
import { HERO_BY_ID } from "@/content/heroes";
import { FACTION_BY_ID } from "@/content/factions";
import { ITEM_BY_ID } from "@/content/items";
import {
  GEAR_TIER_LABEL,
  MAX_HERO_STARS,
  PANE_LEFT,
  PANE_RIGHT,
  PANE_WEAPONS,
  SLOT_LABEL,
  blockedItemsForSlot,
  freeItemsForSlot,
  itemByInstance,
  tierFromGearScore,
} from "@/game/gear";
import { classEquipError } from "@/game/classGear";
import { listDuplicates } from "@/game/progress";
import { SkillTreeGraph } from "@/components/SkillTreeGraph";
import {
  availableSkillPoints,
  getHeroTree,
  resolveBattleSkills,
  resolveSkillDef,
  spentSkillPoints,
  totalSkillPoints,
} from "@/game/skillTree";
import { MAX_HERO_LEVEL } from "@/content/constants";
import { heroDisplayStats, xpToNextLevel } from "@/game/stats";
import type { EquipSlot } from "@/game/types";

function SlotCell({
  slot,
  equippedId,
  active,
  onSelect,
}: {
  slot: EquipSlot;
  equippedId: string | null;
  active: boolean;
  onSelect: (slot: EquipSlot) => void;
}) {
  const { progress } = useGame();
  const worn = itemByInstance(progress.inventory, equippedId);
  const wornDef = worn ? ITEM_BY_ID[worn.itemId] : null;
  const label = SLOT_LABEL[slot];

  return (
    <button
      type="button"
      className={[
        "char-slot",
        wornDef ? "filled" : "empty",
        active ? "active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={() => onSelect(slot)}
      aria-label={`${label}${wornDef ? `: ${wornDef.name}` : " empty"}`}
      title={
        wornDef
          ? `${label}: ${wornDef.name} (+${wornDef.power} GS)`
          : `${label}: empty`
      }
    >
      <span className="char-slot-label">{label}</span>
      {wornDef ? (
        <>
          <span className="char-slot-name">{wornDef.name}</span>
          <span className="char-slot-power">+{wornDef.power}</span>
        </>
      ) : (
        <span className="char-slot-placeholder">—</span>
      )}
    </button>
  );
}

export default function CharacterPage() {
  const params = useParams<{ instanceId: string }>();
  const instanceId = params.instanceId;
  const router = useRouter();
  const { progress, equip, ascend, unlockNode } = useGame();
  const [activeSlot, setActiveSlot] = useState<EquipSlot | null>("mainHand");
  const [msg, setMsg] = useState<string | null>(null);
  const [treeOpen, setTreeOpen] = useState(false);
  const [treeClosing, setTreeClosing] = useState(false);

  function openTree() {
    setTreeClosing(false);
    setTreeOpen(true);
  }

  function closeTree() {
    if (treeClosing) return;
    setTreeClosing(true);
    window.setTimeout(() => {
      setTreeOpen(false);
      setTreeClosing(false);
    }, 280);
  }

  const hero = useMemo(
    () => progress.heroes.find((h) => h.instanceId === instanceId) ?? null,
    [progress.heroes, instanceId],
  );
  const def = hero ? HERO_BY_ID[hero.heroId] : null;
  const stats = hero ? heroDisplayStats(hero, progress.inventory) : null;
  const tier = stats ? tierFromGearScore(stats.gearScore) : "uncommon";
  const dupes = hero ? listDuplicates(progress, hero.instanceId) : [];
  const tree = hero ? getHeroTree(hero.heroId) : null;
  const battleSkills = hero ? resolveBattleSkills(hero) : [];
  const pointsLeft = hero ? availableSkillPoints(hero) : 0;
  const pointsTotal = hero ? totalSkillPoints(hero) : 0;
  const pointsSpent = hero ? spentSkillPoints(hero) : 0;
  const freeForActive =
    hero && def && activeSlot
      ? freeItemsForSlot(progress, activeSlot, def.className)
      : [];
  const blockedForActive =
    hero && def && activeSlot
      ? blockedItemsForSlot(progress, activeSlot, def.className)
      : [];
  const wornActive =
    hero && activeSlot
      ? itemByInstance(progress.inventory, hero.equipped[activeSlot])
      : null;
  const wornActiveDef = wornActive ? ITEM_BY_ID[wornActive.itemId] : null;

  function flash(text: string) {
    setMsg(text);
    window.setTimeout(() => setMsg(null), 2400);
  }

  useEffect(() => {
    if (!treeOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeTree();
    }
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // closeTree is stable enough for Escape; treeClosing guards double-fire
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [treeOpen, treeClosing]);

  if (!hero || !def || !stats) {
    return (
      <div className="char-missing">
        <p className="eyebrow">Character</p>
        <h1 className="page-title">Champion not found</h1>
        <Link href="/play/roster" className="lof-btn">
          Back to roster
        </Link>
      </div>
    );
  }

  return (
    <div className="char-screen">
      <div className="char-topbar">
        <Link href="/play/roster" className="char-back">
          ← Roster
        </Link>
        <div className="char-top-meta">
          <p className="eyebrow">Character</p>
          <h1 className="char-name">{def.name}</h1>
          <p className="char-subtitle">
            {def.className} · {def.title} ·{" "}
            {FACTION_BY_ID[def.factionId]?.name} · Lv {hero.level}/
            {MAX_HERO_LEVEL}
          </p>
        </div>
        <div className="char-gs-pill">
          <span className="hero-gear-badge">{GEAR_TIER_LABEL[tier]}</span>
          <strong>GS {stats.gearScore}</strong>
          <span className="char-stars" aria-label={`${hero.stars} stars`}>
            {"★".repeat(hero.stars)}
          </span>
        </div>
      </div>

      <div className="char-pane">
        <div className="char-slot-col">
          {PANE_LEFT.map((slot) => (
            <SlotCell
              key={slot}
              slot={slot}
              equippedId={hero.equipped[slot]}
              active={activeSlot === slot}
              onSelect={setActiveSlot}
            />
          ))}
        </div>

        <div className="char-portrait-wrap">
          <div
            className="char-portrait"
            style={{ "--hero-accent": def.accent } as React.CSSProperties}
          >
            <Image
              src={def.portrait}
              alt={def.name}
              fill
              sizes="(max-width: 720px) 70vw, 280px"
              style={{ objectFit: "cover", objectPosition: "center top" }}
              priority
            />
          </div>
          {def.quote && <p className="hero-quote char-quote">“{def.quote}”</p>}
          <div className="char-weapon-row">
            {PANE_WEAPONS.map((slot) => (
              <SlotCell
                key={slot}
                slot={slot}
                equippedId={hero.equipped[slot]}
                active={activeSlot === slot}
                onSelect={setActiveSlot}
              />
            ))}
          </div>
        </div>

        <div className="char-slot-col">
          {PANE_RIGHT.map((slot) => (
            <SlotCell
              key={slot}
              slot={slot}
              equippedId={hero.equipped[slot]}
              active={activeSlot === slot}
              onSelect={setActiveSlot}
            />
          ))}
        </div>
      </div>

      <div className="char-panels">
        <section className="char-panel">
          <h2 className="equip-heading">Stats</h2>
          <dl className="char-stat-grid">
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
          </dl>
          <p className="muted char-stat-note">
            Derived from base stats, equipped gear score, and star ascension.
          </p>
        </section>

        <section className="char-panel">
          <h2 className="equip-heading">
            Equip {activeSlot ? `· ${SLOT_LABEL[activeSlot]}` : ""}
          </h2>
          {!activeSlot ? (
            <p className="muted">Select a slot on the character pane.</p>
          ) : (
            <>
              <p className="char-equip-current">
                {wornActiveDef
                  ? `Wearing ${wornActiveDef.name} (+${wornActiveDef.power} GS)`
                  : "Empty slot — placeholders await relics."}
              </p>
              <div className="char-equip-actions">
                <p className="muted char-class-rule" style={{ margin: 0 }}>
                  {def.className} gear rules apply — armor weight & weapon type.
                </p>
                {wornActive && (
                  <button
                    type="button"
                    className="lof-btn compact"
                    onClick={() => {
                      const res = equip(hero.instanceId, activeSlot, null);
                      if (res.error) flash(res.error);
                      else flash("Unequipped");
                    }}
                  >
                    Unequip
                  </button>
                )}
                {freeForActive.length === 0 && blockedForActive.length === 0 ? (
                  <p className="muted" style={{ margin: 0 }}>
                    No free inventory for this slot. Win stages or summon for
                    more relics.
                  </p>
                ) : (
                  <ul className="char-inv-list">
                    {freeForActive.map((it) => {
                      const d = ITEM_BY_ID[it.itemId];
                      if (!d) return null;
                      return (
                        <li key={it.instanceId}>
                          <button
                            type="button"
                            className="char-inv-item"
                            onClick={() => {
                              const res = equip(
                                hero.instanceId,
                                activeSlot,
                                it.instanceId,
                              );
                              if (res.error) flash(res.error);
                              else flash(`Equipped ${d.name}`);
                            }}
                          >
                            <span>{d.name}</span>
                            <span className="muted">+{d.power} GS</span>
                          </button>
                        </li>
                      );
                    })}
                    {blockedForActive.map((it) => {
                      const d = ITEM_BY_ID[it.itemId];
                      if (!d) return null;
                      const reason =
                        classEquipError(def.className, d) ??
                        `${def.className} can't wear this`;
                      return (
                        <li key={it.instanceId}>
                          <div
                            className="char-inv-item blocked"
                            title={reason}
                            aria-disabled="true"
                          >
                            <span>
                              {d.name}
                              <em className="char-class-block">{reason}</em>
                            </span>
                            <span className="muted">+{d.power} GS</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </section>

        <section className="char-panel">
          <h2 className="equip-heading">Ascend with duplicates</h2>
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
                  className="lof-btn compact"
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
        </section>

        <section className="char-panel">
          <h2 className="equip-heading">Battle kit</h2>
          <div className="char-skills">
            {battleSkills.map((sid) => {
              const skill = resolveSkillDef(hero, sid);
              if (!skill) return null;
              const isBase = def.skills.includes(
                sid as (typeof def.skills)[number],
              );
              return (
                <div key={sid}>
                  <strong>{skill.name}</strong>
                  <span className="muted">
                    {" "}
                    · {isBase ? "Base" : "Tree"} · CD{" "}
                    {skill.cooldown || "—"} · {skill.description}
                  </span>
                </div>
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
      </div>

      {tree && (
        <section className="char-skill-tree panel">
          <div className="skill-tree-head">
            <div>
              <p className="eyebrow">Skill tree</p>
              <h2 className="skill-tree-title">{tree.title}</h2>
              <p className="muted skill-tree-lead">
                One deep forever tree — {tree.nodes.length} nodes across{" "}
                {Math.max(...tree.nodes.map((n) => n.row)) + 1} rows. About{" "}
                {MAX_HERO_LEVEL} skill points by level {MAX_HERO_LEVEL}; stars
                add a little extra. Opens in a dedicated window so the grid has
                room to breathe.
              </p>
            </div>
            <div className="skill-points-pill">
              <span className="eyebrow">Points</span>
              <strong>{pointsLeft} free</strong>
              <span className="muted">
                {pointsSpent} spent · {pointsTotal} total
              </span>
            </div>
          </div>
          <button type="button" className="lof-btn" onClick={openTree}>
            Open skill tree
          </button>
        </section>
      )}

      {msg && <p className="idle-toast">{msg}</p>}
      <button
        type="button"
        className="char-reset-link muted"
        onClick={() => router.push("/play/roster")}
      >
        Return to roster
      </button>

      {tree && treeOpen && (
        <div
          className={`skill-tree-modal${treeClosing ? " is-closing" : " is-open"}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-tree-modal-title"
        >
          <button
            type="button"
            className="skill-tree-modal-backdrop"
            aria-label="Close skill tree"
            onClick={closeTree}
          />
          <div className="skill-tree-modal-panel">
            <div className="skill-tree-modal-top">
              <div>
                <p className="eyebrow">Forever talent tree</p>
                <h2 id="skill-tree-modal-title" className="skill-tree-title">
                  {tree.title}
                </h2>
                <p className="muted skill-tree-lead">
                  Classic icon nodes — select one to see its effect. ~80 points
                  by L80. Close returns to the character screen.
                </p>
              </div>
              <div className="skill-tree-modal-actions">
                <div className="skill-points-pill">
                  <span className="eyebrow">Points</span>
                  <strong>{pointsLeft} free</strong>
                  <span className="muted">
                    {pointsSpent} spent · {pointsTotal} total
                  </span>
                </div>
                <button
                  type="button"
                  className="lof-btn ghost"
                  onClick={closeTree}
                >
                  Close
                </button>
              </div>
            </div>
            <SkillTreeGraph
              tree={tree}
              hero={hero}
              onUnlock={(nodeId) => {
                const res = unlockNode(hero.instanceId, nodeId);
                if (res.error) flash(res.error);
                else {
                  const node = tree.nodes.find((n) => n.id === nodeId);
                  flash(`Unlocked ${node?.name ?? "node"}`);
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
