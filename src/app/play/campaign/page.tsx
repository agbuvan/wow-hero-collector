"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useGame } from "@/components/GameProvider";
import { MATERIAL_BY_ID } from "@/content/materials";
import {
  CAMPAIGN_STAGE_COUNT,
  REGIONS,
  STAGES,
  stagesByRegion,
} from "@/content/stages";
import { isStageUnlocked, killGoldForStage } from "@/game/progress";

export default function CampaignPage() {
  const { progress, canBattle } = useGame();
  const cleared = Object.values(progress.stages).filter((s) => s.cleared).length;
  const partyLevel =
    progress.heroes.length > 0
      ? Math.round(
          progress.heroes.reduce((s, h) => s + h.level, 0) /
            progress.heroes.length,
        )
      : 1;

  const defaultOpenId = useMemo(() => {
    const next = STAGES.find((s) => !progress.stages[s.id]?.cleared);
    if (next) return next.regionId;
    const recommended = REGIONS.find(
      (r) =>
        partyLevel >= r.levelMin - 2 && partyLevel <= r.levelMax + 4,
    );
    return recommended?.id ?? REGIONS[0]?.id ?? null;
  }, [progress.stages, partyLevel]);

  const [openZones, setOpenZones] = useState<Record<string, boolean> | null>(
    null,
  );
  const resolvedOpen = openZones ?? (defaultOpenId ? { [defaultOpenId]: true } : {});

  const toggleZone = (id: string) => {
    setOpenZones((prev) => {
      const base = prev ?? (defaultOpenId ? { [defaultOpenId]: true } : {});
      return { ...base, [id]: !base[id] };
    });
  };

  return (
    <div>
      <p className="eyebrow">Forever leveling zones</p>
      <h1 className="page-title">Campaign Trails</h1>
      <p className="page-lead">
        Classic forever zones with original names — dozens of one-time quests
        per zone, then farm forever for sparse XP, gold, gear, and crafting
        materials. Progress is gated by enemy strength, not stamina. Party avg
        Lv {partyLevel} · {cleared}/{CAMPAIGN_STAGE_COUNT} quests cleared.
      </p>

      {!canBattle && (
        <p className="error panel">
          Assign at least one hero in{" "}
          <Link href="/play/team">Team Builder</Link> before fighting.
        </p>
      )}

      {REGIONS.map((region) => {
        const stages = stagesByRegion(region.id);
        if (!stages.length) return null;
        const zoneCleared = stages.filter(
          (s) => progress.stages[s.id]?.cleared,
        ).length;
        const inBand =
          partyLevel >= region.levelMin - 2 &&
          partyLevel <= region.levelMax + 4;
        const open = !!resolvedOpen[region.id];
        return (
          <section key={region.id} className="panel zone-panel">
            <button
              type="button"
              className="zone-header zone-toggle"
              aria-expanded={open}
              onClick={() => toggleZone(region.id)}
            >
              <div>
                <p className="eyebrow" style={{ marginBottom: "0.2rem" }}>
                  Lv {region.levelMin}–{region.levelMax}
                  {inBand ? " · recommended" : ""} · {stages.length} quests
                </p>
                <h2 style={{ marginBottom: "0.25rem" }}>{region.name}</h2>
                <p className="muted" style={{ margin: 0 }}>
                  {region.blurb}
                </p>
              </div>
              <div className="zone-header-meta">
                <span className="zone-cleared muted">
                  {zoneCleared}/{stages.length} cleared
                </span>
                <span className="zone-chevron" aria-hidden>
                  {open ? "▾" : "▸"}
                </span>
              </div>
            </button>

            {open && (
              <>
                <div
                  className="zone-mats"
                  aria-label={`${region.name} materials`}
                >
                  {region.materialIds.map((id) => {
                    const mat = MATERIAL_BY_ID[id];
                    if (!mat) return null;
                    const owned = progress.materials?.[id] ?? 0;
                    return (
                      <span key={id} className="mat-chip" title={mat.blurb}>
                        <span className="mat-chip-name">{mat.name}</span>
                        <span className="mat-chip-count">×{owned}</span>
                      </span>
                    );
                  })}
                </div>

                <div className="stage-list">
                  {stages.map((stage) => {
                    const enterable = isStageUnlocked(progress, stage.id);
                    const st = progress.stages[stage.id];
                    const stars = st?.stars ?? 0;
                    const done = !!st?.cleared;
                    const bounty = killGoldForStage(stage.id);
                    const primaryMat =
                      MATERIAL_BY_ID[stage.farmMaterials[0]?.materialId ?? ""];
                    const enemyLv = Math.max(
                      ...stage.enemies.map((e) => e.level),
                    );
                    const outOfBand =
                      partyLevel < region.levelMin - 2 ||
                      partyLevel > region.levelMax + 4;
                    return (
                      <div key={stage.id} className="stage-row">
                        <div>
                          <strong>
                            <span className="farm-tag">{stage.farmTag}</span>{" "}
                            {stage.name}
                            {stage.difficulty === "hard" ? (
                              <span className="farm-tag hard-tag">Hard</span>
                            ) : null}
                          </strong>
                          <div
                            className="muted"
                            style={{ fontSize: "0.85rem" }}
                          >
                            Enemy Lv {enemyLv} · farm +{stage.farmXp} XP ·
                            bounty ~{bounty}g
                            {primaryMat ? ` · ${primaryMat.name}` : ""}
                            {done ? (
                              <> · Cleared</>
                            ) : (
                              <>
                                {" "}
                                · Clear purse +{stage.rewards.gold}g / +
                                {stage.rewards.xp} XP
                                {stage.rewards.shards
                                  ? ` / +${stage.rewards.shards} shards`
                                  : ""}
                              </>
                            )}
                            {outOfBand && !done ? (
                              <> · Level band {region.levelMin}–{region.levelMax} recommended</>
                            ) : null}
                            {stars > 0 && (
                              <span className="stars">
                                {" "}
                                · {"★".repeat(stars)}
                                {"☆".repeat(3 - stars)}
                              </span>
                            )}
                          </div>
                        </div>
                        {enterable && canBattle ? (
                          <Link
                            href={`/play/battle/${stage.id}`}
                            className="lof-btn compact"
                          >
                            {done ? "Farm" : "Accept"}
                          </Link>
                        ) : enterable ? (
                          <button type="button" className="lof-btn compact" disabled>
                            Need team
                          </button>
                        ) : (
                          <span className="muted">Unknown</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        );
      })}

      <p className="muted" style={{ fontSize: "0.85rem" }}>
        All {STAGES.length} trails are open anytime · materials stack in your
        Bastion satchel. Undergeared parties will struggle — enemy packs, not
        entry locks, gate progress.
      </p>
    </div>
  );
}
