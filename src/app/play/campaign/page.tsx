"use client";

import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import { STAGES, REGIONS } from "@/content/stages";
import { isStageUnlocked, killGoldForStage } from "@/game/progress";
import { CAMPAIGN_STAGE_COUNT } from "@/content/constants";

export default function CampaignPage() {
  const { progress, canBattle } = useGame();
  const cleared = Object.values(progress.stages).filter((s) => s.cleared).length;

  return (
    <div>
      <p className="eyebrow">Campaign quests</p>
      <h1 className="page-title">Ashen Marches → Mistshore</h1>
      <p className="page-lead">
        Ten quests of original fantasy conquest. {cleared}/{CAMPAIGN_STAGE_COUNT}{" "}
        cleared. First clear pays the quest purse (gold, XP, shards). Slay foes
        for bounty gold every run — loot drops on victory.
      </p>

      {!canBattle && (
        <p className="error panel">
          Assign at least one hero in{" "}
          <Link href="/play/team">Team Builder</Link> before fighting.
        </p>
      )}

      {REGIONS.map((region) => {
        const stages = STAGES.filter((s) => s.regionId === region.id);
        if (!stages.length) return null;
        return (
          <section key={region.id} className="panel">
            <h2>{region.name}</h2>
            <p className="muted" style={{ marginTop: 0 }}>
              {region.blurb}
            </p>
            <div className="stage-list">
              {stages.map((stage) => {
                const unlocked = isStageUnlocked(progress, stage.id);
                const st = progress.stages[stage.id];
                const stars = st?.stars ?? 0;
                const done = !!st?.cleared;
                const bounty = killGoldForStage(stage.id);
                return (
                  <div
                    key={stage.id}
                    className={`stage-row ${unlocked ? "" : "locked"}`}
                  >
                    <div>
                      <strong>
                        Quest {stage.index}. {stage.name}
                      </strong>
                      <div className="muted" style={{ fontSize: "0.85rem" }}>
                        Stamina {stage.staminaCost}
                        {done ? (
                          <>
                            {" "}
                            · Cleared · bounty ~{bounty}g
                          </>
                        ) : (
                          <>
                            {" "}
                            · Clear purse +{stage.rewards.gold}g / +
                            {stage.rewards.xp} XP
                            {stage.rewards.shards
                              ? ` / +${stage.rewards.shards} shards`
                              : ""}{" "}
                            · bounty ~{bounty}g
                          </>
                        )}
                        {stars > 0 && (
                          <span className="stars">
                            {" "}
                            · {"★".repeat(stars)}
                            {"☆".repeat(3 - stars)}
                          </span>
                        )}
                      </div>
                    </div>
                    {unlocked ? (
                      <Link
                        href={`/play/battle/${stage.id}`}
                        className="lof-btn compact"
                      >
                        {done ? "Replay" : "Accept"}
                      </Link>
                    ) : (
                      <span className="muted">Locked</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
