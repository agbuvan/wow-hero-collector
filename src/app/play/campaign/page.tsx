"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useGame } from "@/components/GameProvider";
import { ENEMIES_BY_HOME, ENEMY_BY_ID } from "@/content/enemies";
import { MATERIAL_BY_ID } from "@/content/materials";
import {
  CAMPAIGN_STAGE_COUNT,
  REGIONS,
  STAGES,
  chainsForRegion,
  grindsByRegion,
  stagesByRegion,
} from "@/content/stages";
import {
  isQuestAccepted,
  isQuestAvailable,
  isQuestComplete,
  killGoldForStage,
  visibleQuestsForRegion,
} from "@/game/progress";
import type { GrindSpotDef, StageDef } from "@/game/types";

export default function CampaignPage() {
  const { progress, canBattle, acceptQuestLog } = useGame();
  const cleared = Object.values(progress.stages).filter((s) => s.cleared).length;
  const partyLevel =
    progress.heroes.length > 0
      ? Math.round(
          progress.heroes.reduce((s, h) => s + h.level, 0) /
            progress.heroes.length,
        )
      : 1;

  const defaultOpenId = useMemo(() => {
    const next = STAGES.find(
      (s) =>
        !progress.stages[s.id]?.cleared &&
        (isQuestAvailable(progress, s.id) || isQuestAccepted(progress, s.id)),
    );
    if (next) return next.regionId;
    const recommended = REGIONS.find(
      (r) =>
        partyLevel >= r.levelMin - 2 && partyLevel <= r.levelMax + 4,
    );
    return recommended?.id ?? REGIONS[0]?.id ?? null;
  }, [progress, partyLevel]);

  const [openZones, setOpenZones] = useState<Record<string, boolean> | null>(
    null,
  );
  const [sheetQuest, setSheetQuest] = useState<StageDef | null>(null);
  const [acceptError, setAcceptError] = useState<string | null>(null);

  const resolvedOpen =
    openZones ?? (defaultOpenId ? { [defaultOpenId]: true } : {});

  const toggleZone = (id: string) => {
    setOpenZones((prev) => {
      const base = prev ?? (defaultOpenId ? { [defaultOpenId]: true } : {});
      return { ...base, [id]: !base[id] };
    });
  };

  const openSheet = (stage: StageDef) => {
    setAcceptError(null);
    setSheetQuest(stage);
  };

  const closeSheet = () => {
    setSheetQuest(null);
    setAcceptError(null);
  };

  const handleAccept = () => {
    if (!sheetQuest) return;
    const result = acceptQuestLog(sheetQuest.id);
    if (result.error) {
      setAcceptError(result.error);
      return;
    }
    closeSheet();
  };

  return (
    <div>
      <p className="eyebrow">Forever leveling zones</p>
      <h1 className="page-title">Campaign Trails</h1>
      <p className="page-lead">
        Several short quest chains per zone — accept, clear, done. Clearing a
        zone levels a full party from its low band to near its high end. Hunt
        outdoor packs separately for sparse XP, gold, and mats. Early trails
        stay forgiving; foes scale as you grow. Soft gates only — no hard level
        locks. Party avg Lv {partyLevel} · {cleared}/{CAMPAIGN_STAGE_COUNT}{" "}
        quests cleared.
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
        const chains = chainsForRegion(region.id);
        const visible = visibleQuestsForRegion(progress, region.id, stages);
        const available = visible.filter((s) => isQuestAvailable(progress, s.id));
        const accepted = visible.filter(
          (s) =>
            isQuestAccepted(progress, s.id) && !isQuestComplete(progress, s.id),
        );
        const doneList = visible.filter((s) => isQuestComplete(progress, s.id));
        const zoneCleared = stages.filter(
          (s) => progress.stages[s.id]?.cleared,
        ).length;
        const grinds = grindsByRegion(region.id);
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
                  {inBand ? " · recommended" : ""} · {stages.length} quests ·{" "}
                  {chains.length} chains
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

                <div className="grind-block">
                  <p className="eyebrow" style={{ marginBottom: "0.35rem" }}>
                    Open-world grind
                  </p>
                  <p className="muted" style={{ marginTop: 0, fontSize: "0.85rem" }}>
                    Fight random outdoor packs for XP, bounty gold, and mats —
                    separate from the quest log.
                  </p>
                  <div className="stage-list">
                    {grinds.map((spot) => (
                      <GrindRow
                        key={spot.id}
                        spot={spot}
                        canBattle={canBattle}
                        partyLevel={partyLevel}
                        levelMin={region.levelMin}
                        levelMax={region.levelMax}
                      />
                    ))}
                  </div>
                </div>

                <div className="quest-log-block">
                  <p className="eyebrow" style={{ marginBottom: "0.35rem" }}>
                    Quest log
                  </p>
                  <p className="muted" style={{ marginTop: 0, fontSize: "0.85rem" }}>
                    {available.length} available · {accepted.length} accepted ·{" "}
                    {doneList.length} complete
                    {stages.length - visible.length > 0
                      ? ` · ${stages.length - visible.length} locked in chains`
                      : ""}
                  </p>

                  {accepted.length > 0 && (
                    <div className="stage-list" style={{ marginBottom: "0.75rem" }}>
                      {accepted.map((stage) => (
                        <QuestRow
                          key={stage.id}
                          stage={stage}
                          status="accepted"
                          canBattle={canBattle}
                          partyLevel={partyLevel}
                          levelMin={region.levelMin}
                          levelMax={region.levelMax}
                          onOpen={() => openSheet(stage)}
                        />
                      ))}
                    </div>
                  )}

                  {available.length > 0 && (
                    <div className="stage-list" style={{ marginBottom: "0.75rem" }}>
                      {available.map((stage) => (
                        <QuestRow
                          key={stage.id}
                          stage={stage}
                          status="available"
                          canBattle={canBattle}
                          partyLevel={partyLevel}
                          levelMin={region.levelMin}
                          levelMax={region.levelMax}
                          onOpen={() => openSheet(stage)}
                        />
                      ))}
                    </div>
                  )}

                  {available.length === 0 && accepted.length === 0 && (
                    <p className="muted" style={{ fontSize: "0.9rem" }}>
                      {zoneCleared >= stages.length
                        ? "All zone quests complete — grind the wilds above for XP and mats."
                        : "No quests ready — clear an accepted trail to unlock the next link, or pick up another chain head."}
                    </p>
                  )}

                  {doneList.length > 0 && (
                    <details className="quest-complete-details">
                      <summary>
                        Completed ({doneList.length})
                      </summary>
                      <div className="stage-list" style={{ marginTop: "0.5rem" }}>
                        {doneList.map((stage) => (
                          <QuestRow
                            key={stage.id}
                            stage={stage}
                            status="complete"
                            canBattle={canBattle}
                            partyLevel={partyLevel}
                            levelMin={region.levelMin}
                            levelMax={region.levelMax}
                            onOpen={() => openSheet(stage)}
                          />
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </>
            )}
          </section>
        );
      })}

      <p className="muted" style={{ fontSize: "0.85rem" }}>
        Quests are one-time only. Grind nodes stay open forever — undergeared
        parties will struggle.
      </p>

      {sheetQuest && (
        <QuestSheet
          stage={sheetQuest}
          status={
            isQuestComplete(progress, sheetQuest.id)
              ? "complete"
              : isQuestAccepted(progress, sheetQuest.id)
                ? "accepted"
                : "available"
          }
          canBattle={canBattle}
          error={acceptError}
          onClose={closeSheet}
          onAccept={handleAccept}
        />
      )}
    </div>
  );
}

function GrindRow({
  spot,
  canBattle,
  partyLevel,
  levelMin,
  levelMax,
}: {
  spot: GrindSpotDef;
  canBattle: boolean;
  partyLevel: number;
  levelMin: number;
  levelMax: number;
}) {
  const outOfBand =
    partyLevel < levelMin - 2 || partyLevel > levelMax + 4;
  const primaryMat = MATERIAL_BY_ID[spot.farmMaterials[0]?.materialId ?? ""];
  const wildlife = (ENEMIES_BY_HOME[spot.regionId] ?? [])
    .filter((e) => !e.boss)
    .slice(0, 3);
  return (
    <div className="stage-row grind-row">
      <div>
        <strong>
          <span className="farm-tag">{spot.farmTag}</span> {spot.name}
        </strong>
        <div className="muted" style={{ fontSize: "0.85rem" }}>
          ~Enemy Lv {spot.level} · +{spot.farmXp} XP · repeatable
          {primaryMat ? ` · ${primaryMat.name}` : ""}
          {outOfBand ? (
            <> · Level band {levelMin}–{levelMax} recommended</>
          ) : null}
        </div>
        {wildlife.length > 0 ? (
          <div
            className="encounter-foe-row"
            aria-label="Wildlife"
            style={{ marginTop: "0.4rem" }}
          >
            {wildlife.map((def) => (
              <div key={def.id} className="encounter-foe">
                <div className="encounter-foe-art">
                  {def.portrait ? (
                    <Image src={def.portrait} alt="" width={56} height={72} />
                  ) : (
                    <span aria-hidden>{def.glyph}</span>
                  )}
                </div>
                <span className="encounter-foe-name">{def.name}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {canBattle ? (
        <Link href={`/play/battle/${spot.id}`} className="lof-btn compact">
          Hunt
        </Link>
      ) : (
        <button type="button" className="lof-btn compact" disabled>
          Need team
        </button>
      )}
    </div>
  );
}

function QuestRow({
  stage,
  status,
  canBattle,
  partyLevel,
  levelMin,
  levelMax,
  onOpen,
}: {
  stage: StageDef;
  status: "available" | "accepted" | "complete";
  canBattle: boolean;
  partyLevel: number;
  levelMin: number;
  levelMax: number;
  onOpen: () => void;
}) {
  const enemyLv = Math.max(...stage.enemies.map((e) => e.level));
  const bounty = killGoldForStage(stage.id);
  const outOfBand =
    partyLevel < levelMin - 2 || partyLevel > levelMax + 4;

  return (
    <div
      className={[
        "stage-row",
        status === "complete" ? "quest-complete" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div>
        <strong>
          <span className="farm-tag">{stage.farmTag}</span> {stage.name}
          {stage.difficulty === "hard" ? (
            <span className="farm-tag hard-tag">Hard</span>
          ) : null}
          {status === "accepted" ? (
            <span className="farm-tag quest-status-tag">Accepted</span>
          ) : null}
          {status === "complete" ? (
            <span className="farm-tag quest-status-tag complete">Complete</span>
          ) : null}
        </strong>
        <div className="muted" style={{ fontSize: "0.85rem" }}>
          Enemy Lv {enemyLv}
          {status !== "complete" ? (
            <>
              {" "}
              · Clear +{stage.rewards.gold}g / +{stage.rewards.xp} XP
              {stage.rewards.shards ? ` / +${stage.rewards.shards} shards` : ""}
              · bounty ~{bounty}g
            </>
          ) : (
            <> · Cleared — not repeatable</>
          )}
          {outOfBand && status !== "complete" ? (
            <> · Level band {levelMin}–{levelMax} recommended</>
          ) : null}
        </div>
      </div>
      <div className="quest-row-actions">
        <button type="button" className="lof-btn ghost compact" onClick={onOpen}>
          Details
        </button>
        {status === "available" ? (
          <button type="button" className="lof-btn compact" onClick={onOpen}>
            Open
          </button>
        ) : null}
        {status === "accepted" && canBattle ? (
          <Link
            href={`/play/battle/${stage.id}`}
            className="lof-btn compact primary"
          >
            Fight
          </Link>
        ) : null}
        {status === "accepted" && !canBattle ? (
          <button type="button" className="lof-btn compact" disabled>
            Need team
          </button>
        ) : null}
      </div>
    </div>
  );
}

function QuestSheet({
  stage,
  status,
  canBattle,
  error,
  onClose,
  onAccept,
}: {
  stage: StageDef;
  status: "available" | "accepted" | "complete";
  canBattle: boolean;
  error: string | null;
  onClose: () => void;
  onAccept: () => void;
}) {
  const enemyLv = Math.max(...stage.enemies.map((e) => e.level));
  const bounty = killGoldForStage(stage.id);
  const primaryMat = MATERIAL_BY_ID[stage.farmMaterials[0]?.materialId ?? ""];

  return (
    <div className="quest-sheet is-open" role="dialog" aria-modal="true">
      <button
        type="button"
        className="quest-sheet-backdrop"
        aria-label="Close quest details"
        onClick={onClose}
      />
      <div className="quest-sheet-panel">
        <div className="quest-sheet-top">
          <div>
            <p className="eyebrow">{stage.regionName}</p>
            <h2>{stage.name}</h2>
          </div>
          <button type="button" className="lof-btn ghost compact" onClick={onClose}>
            Close
          </button>
        </div>

        <p className="quest-flavor">{stage.flavor}</p>

        <div className="quest-sheet-section">
          <h3>Objectives</h3>
          <ul>
            {stage.objectives.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <div className="quest-sheet-section">
          <h3>Rewards</h3>
          <p>
            Clear purse · +{stage.rewards.gold}g · +{stage.rewards.xp} XP
            {stage.rewards.shards
              ? ` · +${stage.rewards.shards} shards`
              : ""}
          </p>
          <p className="muted" style={{ marginBottom: 0 }}>
            Enemy Lv {enemyLv} · kill bounty ~{bounty}g
            {primaryMat ? ` · chance at ${primaryMat.name}` : ""}
            {stage.difficulty === "hard" ? " · Hard pack" : ""}
          </p>
          <div className="encounter-foe-row" aria-label="Encounter foes">
            {stage.enemies.map((slot, i) => {
              const def = ENEMY_BY_ID[slot.enemyId];
              const label = def?.name ?? slot.enemyId;
              return (
                <div key={`${slot.enemyId}-${i}`} className="encounter-foe">
                  <div className="encounter-foe-art">
                    {def?.portrait ? (
                      <Image
                        src={def.portrait}
                        alt=""
                        width={56}
                        height={72}
                      />
                    ) : (
                      <span aria-hidden>{def?.glyph ?? "?"}</span>
                    )}
                  </div>
                  <span className="encounter-foe-name" title={label}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="muted" style={{ fontSize: "0.85rem" }}>
            One-time only — completing marks this quest done forever.
          </p>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="quest-sheet-actions">
          {status === "available" ? (
            <button type="button" className="lof-btn primary" onClick={onAccept}>
              Accept
            </button>
          ) : null}
          {status === "accepted" && canBattle ? (
            <Link
              href={`/play/battle/${stage.id}`}
              className="lof-btn primary"
              onClick={onClose}
            >
              Fight
            </Link>
          ) : null}
          {status === "accepted" && !canBattle ? (
            <button type="button" className="lof-btn" disabled>
              Need team
            </button>
          ) : null}
          {status === "complete" ? (
            <span className="muted">Quest complete</span>
          ) : null}
          <button type="button" className="lof-btn ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
