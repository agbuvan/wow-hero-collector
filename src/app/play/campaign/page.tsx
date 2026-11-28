"use client";

import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import { STAGES, REGIONS } from "@/content/stages";
import { isStageUnlocked } from "@/game/progress";
import { CAMPAIGN_STAGE_COUNT } from "@/content/constants";

export default function CampaignPage() {
  const { progress, canBattle } = useGame();
  const cleared = Object.values(progress.stages).filter((s) => s.cleared).length;

  return (
    <div>
      <p className="eyebrow">Campaign</p>
      <h1 className="page-title">Ashen Marches → Mistshore</h1>
      <p className="page-lead">
        Ten stages of original fantasy conquest. {cleared}/{CAMPAIGN_STAGE_COUNT}{" "}
        cleared. Full auto with tap-to-skill when you want the spotlight.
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
                return (
                  <div
                    key={stage.id}
                    className={`stage-row ${unlocked ? "" : "locked"}`}
                  >
                    <div>
                      <strong>
                        {stage.index}. {stage.name}
                      </strong>
                      <div className="muted" style={{ fontSize: "0.85rem" }}>
                        Stamina {stage.staminaCost} · +{stage.rewards.gold} gold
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
                        Fight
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
