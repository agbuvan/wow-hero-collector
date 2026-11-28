"use client";

import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import { DUNGEONS } from "@/content/dungeons";
import { ENEMY_BY_ID } from "@/content/enemies";
import { ITEM_BY_ID } from "@/content/items";
import {
  DUNGEON_BIS_DROP_CHANCE,
  DUNGEON_COMMON_DROP_CHANCE,
  DUNGEON_RARE_DROP_CHANCE,
} from "@/content/constants";
import { canEnterDungeon, dungeonReadiness } from "@/game/progress";
import { partyAverageLevel, partyGearScore } from "@/game/gear";

export default function DungeonsPage() {
  const { progress, canBattle } = useGame();
  const partyLevel = partyAverageLevel(progress);
  const partyGs = partyGearScore(progress);

  return (
    <div>
      <p className="eyebrow">Relic instances</p>
      <h1 className="page-title">Dungeons</h1>
      <p className="page-lead">
        Harder than outdoor quests. Enter anytime — no stamina, no level or GS
        lock. Soft recommendations warn you; undergeared parties will struggle.
        Rare BiS pieces drop low so repeats are worth it. Party Lv {partyLevel}{" "}
        · GS {partyGs}.
      </p>

      <p className="muted panel" style={{ marginBottom: "1rem" }}>
        Drop rates per clear (independent rolls): common ~{Math.round(DUNGEON_COMMON_DROP_CHANCE * 100)}% ·
        rare ~{Math.round(DUNGEON_RARE_DROP_CHANCE * 100)}% · signature BiS ~
        {Math.round(DUNGEON_BIS_DROP_CHANCE * 100)}%.
      </p>

      {!canBattle && (
        <p className="error panel">
          Assign at least one hero in{" "}
          <Link href="/play/team">Team Builder</Link> before delving.
        </p>
      )}

      <div className="stage-list">
        {DUNGEONS.map((dungeon) => {
          const readiness = dungeonReadiness(progress, dungeon.id);
          const canFight = canBattle && canEnterDungeon(progress, dungeon.id).ok;
          const bis = dungeon.loot.find((l) => l.band === "bis");
          const bisName = bis ? ITEM_BY_ID[bis.itemId]?.name : null;
          const stars = "★".repeat(
            progress.dungeons?.[dungeon.id]?.bestStars ?? 0,
          );

          return (
            <section key={dungeon.id} className="panel zone-panel">
              <div className="zone-header">
                <div>
                  <p className="eyebrow" style={{ marginBottom: "0.2rem" }}>
                    {dungeon.wing} · Lv {dungeon.recommendedLevel}+ · GS{" "}
                    {dungeon.recommendedGearScore}+
                    {readiness.ready ? " · ready" : " · risky"}
                  </p>
                  <h2 style={{ marginBottom: "0.25rem" }}>{dungeon.name}</h2>
                  <p className="muted" style={{ margin: 0 }}>
                    {dungeon.blurb}
                  </p>
                </div>
                <div className="zone-cleared muted">
                  {readiness.clears} clear{readiness.clears === 1 ? "" : "s"}
                  {stars ? (
                    <div className="stars" aria-label={`${stars.length} stars`}>
                      {stars}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="dungeon-meta">
                <span className="mat-chip">
                  <span className="mat-chip-name">First clear</span>
                  <span className="mat-chip-count">
                    +{dungeon.firstClear.gold}g / +{dungeon.firstClear.xp} XP
                  </span>
                </span>
                <span className="mat-chip">
                  <span className="mat-chip-name">Farm</span>
                  <span className="mat-chip-count">+{dungeon.farmXp} XP</span>
                </span>
                {bisName && (
                  <span className="mat-chip">
                    <span className="mat-chip-name">BiS chase</span>
                    <span className="mat-chip-count">{bisName}</span>
                  </span>
                )}
              </div>

              {readiness.reasons.length > 0 && (
                <p className="muted" style={{ fontSize: "0.85rem" }}>
                  {readiness.reasons.join(" · ")}
                </p>
              )}

              <div className="stage-row" style={{ marginTop: "0.5rem" }}>
                <div>
                  <strong>
                    {readiness.clears > 0 ? "Farm again" : "Enter dungeon"}
                  </strong>
                  <p className="muted" style={{ margin: "0.2rem 0 0" }}>
                    {dungeon.enemies.length} foes ·{" "}
                    {dungeon.enemies
                      .map((e) => ENEMY_BY_ID[e.enemyId]?.name ?? e.enemyId)
                      .join(", ")}
                  </p>
                </div>
                {canFight ? (
                  <Link
                    href={`/play/battle/${dungeon.id}`}
                    className="lof-btn primary compact"
                  >
                    Delve
                  </Link>
                ) : (
                  <button type="button" className="lof-btn compact" disabled>
                    Need team
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
