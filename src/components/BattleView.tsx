"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { isDungeonId } from "@/content/dungeons";
import { ENEMY_BY_ID } from "@/content/enemies";
import { HERO_BY_ID } from "@/content/heroes";
import { SKILL_BY_ID } from "@/content/skills";
import { isGrindId } from "@/content/stages";
import {
  battleTick,
  castPlayerSkill,
  createBattle,
  getReadyPlayer,
  resolveEncounter,
  setBattleAuto,
  setBattleSpeed,
} from "@/game/battle";
import { canEnterDungeon, canEnterQuest } from "@/game/progress";
import type {
  BattleEvent,
  BattleState,
  BattleUnit,
  VictoryRewardSummary,
} from "@/game/types";
import { useGame } from "./GameProvider";

type FloatFx = {
  id: string;
  amount: number;
  kind: "damage" | "heal";
  affinity?: "strong" | "weak" | "neutral";
};

type ProjectileFx = {
  id: string;
  kind: "damage" | "heal";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  durationMs: number;
};

type UnitFxFlags = {
  casting: boolean;
  hit: boolean;
  healHit: boolean;
};

const EMPTY_FLAGS: UnitFxFlags = {
  casting: false,
  hit: false,
  healHit: false,
};

let fxSeq = 0;
function nextFxId(prefix: string) {
  fxSeq += 1;
  return `${prefix}-${fxSeq}`;
}

function centerOf(
  el: HTMLElement,
  relativeTo: HTMLElement,
): { x: number; y: number } {
  const a = el.getBoundingClientRect();
  const b = relativeTo.getBoundingClientRect();
  return {
    x: a.left + a.width / 2 - b.left,
    y: a.top + a.height / 2 - b.top,
  };
}

export function BattleView({ stageId }: { stageId: string }) {
  const { progress, recordVictory, canBattle } = useGame();
  const encounter = resolveEncounter(stageId);
  const dungeon = isDungeonId(stageId);
  const grind = isGrindId(stageId);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rewarded, setRewarded] = useState(false);
  const [rewards, setRewards] = useState<VictoryRewardSummary | null>(null);
  const [levelUpToast, setLevelUpToast] = useState<string | null>(null);
  const [projectiles, setProjectiles] = useState<ProjectileFx[]>([]);
  const [floatsByUid, setFloatsByUid] = useState<Record<string, FloatFx[]>>(
    {},
  );
  const [unitFx, setUnitFx] = useState<Record<string, UnitFxFlags>>({});
  const started = useRef(false);
  const logLen = useRef(0);
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const unitEls = useRef(new Map<string, HTMLElement>());
  const timers = useRef<number[]>([]);

  const setUnitRef = useCallback((uid: string, el: HTMLElement | null) => {
    if (el) unitEls.current.set(uid, el);
    else unitEls.current.delete(uid);
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const pulseUnit = useCallback(
    (uid: string, flag: keyof UnitFxFlags, ms: number) => {
      setUnitFx((prev) => ({
        ...prev,
        [uid]: { ...(prev[uid] ?? EMPTY_FLAGS), [flag]: true },
      }));
      schedule(() => {
        setUnitFx((prev) => ({
          ...prev,
          [uid]: { ...(prev[uid] ?? EMPTY_FLAGS), [flag]: false },
        }));
      }, ms);
    },
    [schedule],
  );

  const pushFloat = useCallback(
    (uid: string, float: FloatFx, lifeMs: number) => {
      setFloatsByUid((prev) => ({
        ...prev,
        [uid]: [...(prev[uid] ?? []), float],
      }));
      schedule(() => {
        setFloatsByUid((prev) => ({
          ...prev,
          [uid]: (prev[uid] ?? []).filter((f) => f.id !== float.id),
        }));
      }, lifeMs);
    },
    [schedule],
  );

  const playCombatFx = useEffectEvent((events: BattleEvent[], speed: number) => {
    const field = fieldRef.current;
    if (!field || events.length === 0) return;

    const castMs = Math.max(300, 600 / speed);
    const travelMs = Math.max(260, 560 / speed);
    const hitMs = Math.max(320, 640 / speed);
    const floatMs = Math.max(900, 1400 / speed);

    const casters = new Set<string>();
    const impacts: Array<{
      sourceUid: string;
      targetUid: string;
      kind: "damage" | "heal";
      amount: number;
      affinity?: "strong" | "weak" | "neutral";
      delay: number;
    }> = [];

    let stagger = 0;
    for (const ev of events) {
      if (ev.type === "turn") {
        casters.add(ev.uid);
        continue;
      }
      if (ev.type === "damage" || ev.type === "heal") {
        casters.add(ev.sourceUid);
        impacts.push({
          sourceUid: ev.sourceUid,
          targetUid: ev.targetUid,
          kind: ev.type,
          amount: ev.amount,
          affinity: ev.type === "damage" ? ev.affinity : undefined,
          delay: stagger,
        });
        stagger += 40 / speed;
      }
    }

    for (const uid of casters) {
      schedule(() => pulseUnit(uid, "casting", castMs), 0);
    }

    for (const hit of impacts) {
      const fromEl = unitEls.current.get(hit.sourceUid);
      const toEl = unitEls.current.get(hit.targetUid);
      const startDelay = hit.delay;

      schedule(() => {
        if (fromEl && toEl && fieldRef.current) {
          const from = centerOf(fromEl, fieldRef.current);
          const to = centerOf(toEl, fieldRef.current);
          const id = nextFxId("proj");
          const proj: ProjectileFx = {
            id,
            kind: hit.kind,
            x1: from.x,
            y1: from.y,
            x2: to.x,
            y2: to.y,
            durationMs: travelMs,
          };
          setProjectiles((prev) => [...prev, proj]);
          schedule(() => {
            setProjectiles((prev) => prev.filter((p) => p.id !== id));
          }, travelMs + 40);
        }

        schedule(() => {
          pulseUnit(
            hit.targetUid,
            hit.kind === "heal" ? "healHit" : "hit",
            hitMs,
          );
          pushFloat(
            hit.targetUid,
            {
              id: nextFxId("float"),
              amount: hit.amount,
              kind: hit.kind,
              affinity: hit.affinity,
            },
            floatMs,
          );
        }, travelMs * 0.85);
      }, startDelay);
    }
  });

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!encounter) {
      setError("Unknown encounter");
      return;
    }
    if (!canBattle) {
      setError("Assign at least one hero in Team Builder");
      return;
    }
    if (dungeon) {
      const gate = canEnterDungeon(progress, stageId);
      if (!gate.ok) {
        setError(gate.error);
        return;
      }
    } else if (!grind) {
      const gate = canEnterQuest(progress, stageId);
      if (!gate.ok) {
        setError(gate.error);
        return;
      }
    }
    try {
      const b = createBattle({
        stageId,
        team: progress.team,
        heroes: progress.heroes,
        inventory: progress.inventory,
      });
      setBattle(b);
      logLen.current = b.log.length;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start battle");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start once per mount
  }, [stageId]);

  // Combat VFX from new log events
  useEffect(() => {
    if (!battle) return;
    const prev = logLen.current;
    const next = battle.log.length;
    if (next <= prev) {
      logLen.current = next;
      return;
    }
    const fresh = battle.log.slice(prev);
    logLen.current = next;
    playCombatFx(fresh, battle.speed);
  }, [battle]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Auto tick loop
  useEffect(() => {
    if (!battle || battle.finished) return;
    const ready = getReadyPlayer(battle);
    if (ready && !battle.auto) return; // wait for tap

    const delay = 450 / battle.speed;
    const id = window.setTimeout(() => {
      setBattle((b) => (b ? battleTick(b) : b));
    }, delay);
    return () => window.clearTimeout(id);
  }, [battle]);

  // Apply rewards once on victory
  useEffect(() => {
    if (!battle?.finished || battle.winner !== "player" || rewarded) return;
    const survivors = battle.units
      .filter((u) => u.side === "player" && u.alive && u.instanceId)
      .map((u) => u.instanceId!);
    const enemyLevels = battle.units
      .filter((u) => u.side === "enemy")
      .map((u) => u.level);
    const summary = recordVictory(stageId, survivors, { enemyLevels });
    setRewards(summary);
    setRewarded(true);
    if (summary?.levelUps && summary.levelUps.length > 0) {
      const text = summary.levelUps
        .map((lu) => `${lu.name} → Lv ${lu.toLevel}`)
        .join(" · ");
      setLevelUpToast(text);
      window.setTimeout(() => setLevelUpToast(null), 4200);
    }
  }, [battle, rewarded, recordVictory, stageId]);

  const backHref = dungeon ? "/play/dungeons" : "/play/campaign";
  const backLabel = dungeon ? "Dungeons" : "Zones";

  if (error) {
    return (
      <div className="battle-panel">
        <p className="error">{error}</p>
        <Link href={backHref} className="lof-btn ghost">
          Back to {backLabel}
        </Link>
      </div>
    );
  }

  if (!battle || !encounter) {
    return <p className="muted">Preparing battle…</p>;
  }

  const ready = getReadyPlayer(battle);
  const players = battle.units.filter((u) => u.side === "player");
  const enemies = battle.units.filter((u) => u.side === "enemy");
  const recent = battle.log.slice(-8).reverse();

  return (
    <div className="battle-panel">
      <div className="battle-top">
        <div>
          <p className="eyebrow">{encounter.regionName}</p>
          <h1>{encounter.name}</h1>
        </div>
        <div className="battle-controls">
          <button
            type="button"
            className={battle.auto ? "lof-btn" : "lof-btn ghost"}
            onClick={() =>
              setBattle((b) => (b ? setBattleAuto(b, !b.auto) : b))
            }
          >
            Auto {battle.auto ? "On" : "Off"}
          </button>
          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={
                battle.speed === s ? "lof-btn compact" : "lof-btn ghost compact"
              }
              onClick={() => setBattle((b) => (b ? setBattleSpeed(b, s) : b))}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="battle-field" ref={fieldRef}>
        <div className="battle-side enemy">
          <h2>Foes</h2>
          <div className="battle-row">
            {enemies.map((u) => (
              <UnitCard
                key={u.uid}
                unit={u}
                highlight={false}
                fx={unitFx[u.uid] ?? EMPTY_FLAGS}
                floats={floatsByUid[u.uid] ?? []}
                cardRef={(el) => setUnitRef(u.uid, el)}
              />
            ))}
          </div>
        </div>
        <div className="battle-side player">
          <h2>Your Party</h2>
          <div className="battle-row">
            {players.map((u) => (
              <UnitCard
                key={u.uid}
                unit={u}
                highlight={ready?.uid === u.uid}
                fx={unitFx[u.uid] ?? EMPTY_FLAGS}
                floats={floatsByUid[u.uid] ?? []}
                cardRef={(el) => setUnitRef(u.uid, el)}
              />
            ))}
          </div>
        </div>
        <div className="battle-fx-layer" aria-hidden>
          {projectiles.map((p) => (
            <span
              key={p.id}
              className={`battle-projectile battle-projectile-${p.kind}`}
              style={
                {
                  left: p.x1,
                  top: p.y1,
                  "--dx": `${p.x2 - p.x1}px`,
                  "--dy": `${p.y2 - p.y1}px`,
                  "--travel": `${p.durationMs}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {ready && !battle.auto && (
        <div className="skill-bar">
          <p>
            Tap a skill for <strong>{ready.name}</strong>
          </p>
          <div className="skill-buttons">
            {ready.skillIds.map((sid) => {
              const skill = ready.skillDefs[sid] ?? SKILL_BY_ID[sid];
              const cd = ready.skillCds[sid] ?? 0;
              return (
                <button
                  key={sid}
                  type="button"
                  className="lof-btn skill"
                  disabled={cd > 0}
                  title={skill?.description}
                  onClick={() =>
                    setBattle((b) =>
                      b ? castPlayerSkill(b, ready.uid, sid) : b,
                    )
                  }
                >
                  <span>{skill?.name ?? sid}</span>
                  <small>
                    {cd > 0
                      ? `CD ${cd}s`
                      : skill?.cooldown
                        ? "Ready"
                        : "Basic"}
                  </small>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="battle-log" aria-live="polite">
        {recent.map((ev, i) => (
          <div key={i} className="log-line">
            {formatEvent(ev)}
          </div>
        ))}
      </div>

      {levelUpToast && (
        <div className="battle-levelup-toast" role="status" aria-live="assertive">
          <span className="eyebrow">Level up</span>
          <strong>{levelUpToast}</strong>
        </div>
      )}

      {battle.finished && (
        <div className="battle-result">
          <h2>{battle.winner === "player" ? "Victory" : "Defeat"}</h2>
          {battle.winner === "player" &&
            rewards?.levelUps &&
            rewards.levelUps.length > 0 && (
              <div
                className="battle-levelup-banner"
                role="status"
                aria-live="polite"
              >
                <p className="eyebrow">Level up</p>
                <ul className="battle-levelup-list">
                  {rewards.levelUps.map((lu) => (
                    <li key={lu.instanceId}>
                      <strong>{lu.name}</strong> reached level {lu.toLevel}
                      {lu.toLevel - lu.fromLevel > 1
                        ? ` (+${lu.toLevel - lu.fromLevel})`
                        : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          {battle.winner === "player" && rewards && (
            <div className="battle-reward-breakdown">
              {dungeon ? (
                <>
                  {rewards.questClear ? (
                    <p>
                      First clear · +{rewards.questGold}g · +{rewards.questXp}{" "}
                      XP
                      {rewards.questShards
                        ? ` · +${rewards.questShards} shards`
                        : ""}
                    </p>
                  ) : (
                    <p className="muted">Repeat farm — chase rare BiS drops</p>
                  )}
                  <p>
                    Farm · +{rewards.farmXp} XP · bounty +{rewards.killGold}g
                  </p>
                  {rewards.lootNames && rewards.lootNames.length > 0 ? (
                    <p>Loot · {rewards.lootNames.join(" · ")}</p>
                  ) : (
                    <p className="muted">No gear this run — try again</p>
                  )}
                </>
              ) : grind ? (
                <>
                  <p className="muted">Open-world grind — no quest credit</p>
                  <p>
                    Hunt · +{rewards.farmXp} XP · bounty +{rewards.killGold}g
                    {rewards.lootCount > 0
                      ? ` · ${rewards.lootCount} gear drop${rewards.lootCount === 1 ? "" : "s"}`
                      : ""}
                  </p>
                </>
              ) : (
                <>
                  {rewards.questClear ? (
                    <p>
                      Quest complete · +{rewards.questGold}g · +
                      {rewards.questXp} XP
                      {rewards.questShards
                        ? ` · +${rewards.questShards} shards`
                        : ""}
                    </p>
                  ) : (
                    <p className="muted">Quest already complete</p>
                  )}
                  <p>
                    Bounty · +{rewards.killGold}g
                    {rewards.lootCount > 0
                      ? ` · ${rewards.lootCount} gear drop${rewards.lootCount === 1 ? "" : "s"}`
                      : ""}
                  </p>
                </>
              )}
              {rewards.materials.length > 0 && (
                <p>
                  Materials ·{" "}
                  {rewards.materials
                    .map((m) => `${m.name} ×${m.amount}`)
                    .join(" · ")}
                </p>
              )}
              {rewards.recipesFound && rewards.recipesFound.length > 0 && (
                <p>
                  Pattern found · {rewards.recipesFound.join(" · ")}
                </p>
              )}
              <p>
                Total · +{rewards.gold} gold
                {rewards.xp > 0 ? ` · +${rewards.xp} XP` : ""}
                {rewards.shards > 0 ? ` · +${rewards.shards} shards` : ""}
              </p>
            </div>
          )}
          <div className="battle-result-actions">
            {(dungeon || grind) && battle.winner === "player" && (
              <button
                type="button"
                className="lof-btn primary"
                onClick={() => {
                  window.location.assign(`/play/battle/${stageId}`);
                }}
              >
                {grind ? "Hunt again" : "Run again"}
              </button>
            )}
            <Link href={backHref} className="lof-btn">
              {backLabel}
            </Link>
            <Link href="/play" className="lof-btn ghost">
              Bastion
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function UnitCard({
  unit,
  highlight,
  fx,
  floats,
  cardRef,
}: {
  unit: BattleUnit;
  highlight: boolean;
  fx: UnitFxFlags;
  floats: FloatFx[];
  cardRef: Ref<HTMLDivElement>;
}) {
  const pct = Math.max(0, (unit.hp / unit.maxHp) * 100);
  const turnPct = Math.min(100, (unit.turnMeter / 1000) * 100);
  const portrait =
    unit.portrait ??
    (unit.heroId ? HERO_BY_ID[unit.heroId]?.portrait : undefined) ??
    (unit.enemyId ? ENEMY_BY_ID[unit.enemyId]?.portrait : undefined);
  return (
    <div
      ref={cardRef}
      className={[
        "unit-card",
        unit.alive ? "" : "dead",
        highlight ? "ready" : "",
        unit.enemyId ? "enemy-unit" : "",
        fx.casting ? "casting" : "",
        fx.hit ? "hit-flash" : "",
        fx.healHit ? "heal-flash" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ "--hero-accent": unit.accent } as CSSProperties}
    >
      <div className="unit-art">
        {portrait ? (
          <Image
            src={portrait}
            alt=""
            width={160}
            height={100}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 18%",
            }}
          />
        ) : (
          <div
            className="unit-glyph"
            style={{
              padding: "0.75rem",
              background: `linear-gradient(145deg, ${unit.accent}55, ${unit.accent}18)`,
            }}
            title={unit.enemyId ? `art:${unit.glyph}` : undefined}
          >
            {unit.glyph}
          </div>
        )}
        {fx.casting && <span className="unit-cast-burst" aria-hidden />}
        {fx.hit && <span className="unit-hit-burst" aria-hidden />}
        {fx.healHit && <span className="unit-heal-burst" aria-hidden />}
      </div>
      <div className="unit-float-layer" aria-hidden>
        {floats.map((f, i) => (
          <span
            key={f.id}
            className={[
              "battle-float",
              f.kind === "heal" ? "battle-float-heal" : "battle-float-damage",
              f.affinity === "strong" ? "is-strong" : "",
              f.affinity === "weak" ? "is-weak" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{ marginLeft: `${(i % 3) * 10 - 10}px` }}
          >
            {f.kind === "heal" ? `+${Math.abs(f.amount)}` : `−${Math.abs(f.amount)}`}
          </span>
        ))}
      </div>
      <div className="unit-body">
        <div className="unit-name">{unit.name}</div>
        <div className="stat-meter">
          <div className="stat-meter-label">
            <span>Health</span>
            <span className="stat-meter-value">
              {unit.hp}/{unit.maxHp}
            </span>
          </div>
          <div
            className="hp-bar"
            role="meter"
            aria-label="Health"
            aria-valuemin={0}
            aria-valuemax={unit.maxHp}
            aria-valuenow={unit.hp}
          >
            <div className="hp-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="stat-meter">
          <div className="stat-meter-label">
            <span>Turn</span>
            <span className="stat-meter-value">{Math.round(turnPct)}%</span>
          </div>
          <div
            className="tm-bar"
            role="meter"
            aria-label="Turn timer"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(turnPct)}
          >
            <div className="tm-fill" style={{ width: `${turnPct}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function formatEvent(ev: BattleState["log"][number]): string {
  switch (ev.type) {
    case "damage":
      return `Hit for ${ev.amount}${ev.affinity !== "neutral" ? ` (${ev.affinity})` : ""}`;
    case "heal":
      return `Healed ${ev.amount}`;
    case "death":
      return `${ev.name} fell`;
    case "turn":
      return `${ev.name}'s turn`;
    case "victory":
      return "Victory!";
    case "defeat":
      return "Defeat…";
    case "log":
      return ev.text;
    default:
      return "";
  }
}
