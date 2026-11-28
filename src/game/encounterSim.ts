/**
 * Headless encounter Monte Carlo — party readiness vs zone/dungeon/grind packs.
 * No UI. Tune targets live in internal/encounter-balance-research.md.
 */
import { DEFAULT_TEAM_ROWS, TEAM_SIZE } from "@/content/constants";
import { DUNGEONS } from "@/content/dungeons";
import { HEROES } from "@/content/heroes";
import {
  GRIND_SPOTS,
  REGIONS,
  STAGES,
  stagesByRegion,
  grindsByRegion,
} from "@/content/stages";
import { battleTick, createBattle } from "./battle";
import { emptyEquipment } from "./gear";
import type { OwnedHero, TeamSlot } from "./types";

export type ReadinessBand =
  | "onLevel"
  | "undergeared"
  | "overgeared"
  /** Starter-kit party (3 heroes, ~GS 46) — validates beginner forgiveness. */
  | "fresh";

export interface SimPartySpec {
  band: ReadinessBand;
  /** Average hero level. */
  level: number;
  /** Per-hero gear score (equipped power). */
  gearScorePerHero: number;
  stars?: number;
  /** Party size override (fresh starters use 3). */
  partySize?: number;
}

export interface FightResult {
  winner: "player" | "enemy" | "timeout";
  ticks: number;
  playerHpFrac: number;
  enemyHpFrac: number;
}

export interface TrialSummary {
  encounterId: string;
  kind: "stage" | "dungeon" | "grind";
  band: ReadinessBand;
  level: number;
  gearScorePerHero: number;
  trials: number;
  wins: number;
  winRate: number;
  medianTicks: number;
  meanTicks: number;
  meanPlayerHpFrac: number;
}

/** Balanced 5-hero roster: tank, support, 3 damage. */
const SIM_HERO_IDS = [
  "caelina-dawnshield", // tank
  "seraphine-vayne", // tank/paladin
  "nyxara-veilspell", // support
  "vespira-nyxalis", // damage
  "lyrael-thornwind", // damage
] as const;

export function gsForBand(level: number, band: ReadinessBand): number {
  // Player mid kit target ≈ L×32 (above outdoor enemy early→late curve).
  switch (band) {
    case "onLevel":
      return Math.round(level * 32);
    case "undergeared":
      // Soft under: ~55% of mid kit; level shortfall applied in runTrials.
      return Math.round(level * 32 * 0.55);
    case "overgeared":
      return Math.round(level * 48);
    case "fresh":
      // Starter kit power (oak + traveler + copper ≈ 46).
      return 46;
  }
}

export function buildSimParty(spec: SimPartySpec): {
  heroes: OwnedHero[];
  team: TeamSlot[];
  gearScoreOverrides: Record<string, number>;
} {
  const stars = spec.stars ?? 1;
  const size = Math.max(
    1,
    Math.min(TEAM_SIZE, spec.partySize ?? TEAM_SIZE),
  );
  const heroes: OwnedHero[] = SIM_HERO_IDS.slice(0, size).map((heroId, i) => ({
    instanceId: `sim-${heroId}-${i}`,
    heroId,
    level: Math.max(1, Math.min(80, spec.level)),
    stars,
    xp: 0,
    equipped: emptyEquipment(),
    treeRanks: {},
  }));
  // Prefer known hero ids; fall back if roster shrinks.
  while (heroes.length < size && heroes.length < HEROES.length) {
    const def = HEROES[heroes.length]!;
    heroes.push({
      instanceId: `sim-fill-${def.id}`,
      heroId: def.id,
      level: Math.max(1, Math.min(80, spec.level)),
      stars,
      xp: 0,
      equipped: emptyEquipment(),
      treeRanks: {},
    });
  }
  const team: TeamSlot[] = Array.from({ length: TEAM_SIZE }, (_, i) => ({
    instanceId: heroes[i]?.instanceId ?? null,
    row: DEFAULT_TEAM_ROWS[i] ?? "back",
  }));
  const gearScoreOverrides = Object.fromEntries(
    heroes.map((h) => [h.instanceId, spec.gearScorePerHero]),
  );
  return { heroes, team, gearScoreOverrides };
}

const MAX_TICKS = 400;

/** Run one auto-battle to completion (or timeout). */
export function simulateFight(
  encounterId: string,
  spec: SimPartySpec,
  seed: number,
): FightResult {
  const { heroes, team, gearScoreOverrides } = buildSimParty(spec);
  let state = createBattle({
    stageId: encounterId,
    team,
    heroes,
    seed,
    gearScoreOverrides,
  });
  // Force auto so ticks never pause for manual casts.
  state = { ...state, auto: true };

  while (!state.finished && state.tick < MAX_TICKS) {
    state = battleTick(state);
  }

  const players = state.units.filter((u) => u.side === "player");
  const enemies = state.units.filter((u) => u.side === "enemy");
  const playerHp = players.reduce((s, u) => s + u.hp, 0);
  const playerMax = players.reduce((s, u) => s + u.maxHp, 0);
  const enemyHp = enemies.reduce((s, u) => s + u.hp, 0);
  const enemyMax = enemies.reduce((s, u) => s + u.maxHp, 0);

  let winner: FightResult["winner"] = "timeout";
  if (state.winner === "player") winner = "player";
  else if (state.winner === "enemy") winner = "enemy";

  return {
    winner,
    ticks: state.tick,
    playerHpFrac: playerMax > 0 ? playerHp / playerMax : 0,
    enemyHpFrac: enemyMax > 0 ? enemyHp / enemyMax : 0,
  };
}

function median(nums: number[]): number {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

export function runTrials(
  encounterId: string,
  kind: TrialSummary["kind"],
  band: ReadinessBand,
  level: number,
  trials: number,
  seedBase: number,
): TrialSummary {
  const gearScorePerHero = gsForBand(
    band === "undergeared" ? Math.max(1, level - 3) : level,
    band,
  );
  const partyLevel =
    band === "undergeared"
      ? Math.max(1, level - 3)
      : band === "overgeared"
        ? Math.min(80, level + 3)
        : band === "fresh"
          ? // Fresh low-level party: near content level, starter kit only.
            Math.max(1, level <= 3 ? level : level - 1)
          : level;
  const spec: SimPartySpec = {
    band,
    level: partyLevel,
    gearScorePerHero,
    stars: band === "overgeared" ? 2 : 1,
    partySize: band === "fresh" ? 3 : TEAM_SIZE,
  };

  const results: FightResult[] = [];
  for (let i = 0; i < trials; i++) {
    results.push(simulateFight(encounterId, spec, seedBase + i * 9973));
  }
  const wins = results.filter((r) => r.winner === "player").length;
  const ticks = results.map((r) => r.ticks);
  return {
    encounterId,
    kind,
    band,
    level: partyLevel,
    gearScorePerHero,
    trials,
    wins,
    winRate: wins / trials,
    medianTicks: median(ticks),
    meanTicks: ticks.reduce((a, b) => a + b, 0) / trials,
    meanPlayerHpFrac:
      results.reduce((a, r) => a + r.playerHpFrac, 0) / trials,
  };
}

export interface EncounterSample {
  id: string;
  kind: TrialSummary["kind"];
  /** Content level used for readiness (stage enemy mid / dungeon rec / grind). */
  contentLevel: number;
  label: string;
}

/** Representative sample across zones, grinds, and all dungeons. */
export function pickEncounterSample(): EncounterSample[] {
  const out: EncounterSample[] = [];

  for (const region of REGIONS) {
    const stages = stagesByRegion(region.id);
    if (!stages.length) continue;
    // Early, mid, late, and a tough (hard) quest if present.
    const picks = [
      stages[0]!,
      stages[Math.floor(stages.length / 2)]!,
      stages[stages.length - 1]!,
      stages.find((s) => s.difficulty === "hard" && s !== stages[stages.length - 1]) ??
        stages[Math.floor(stages.length * 0.75)]!,
    ];
    const seen = new Set<string>();
    for (const stage of picks) {
      if (seen.has(stage.id)) continue;
      seen.add(stage.id);
      const midLv = Math.round(
        stage.enemies.reduce((s, e) => s + e.level, 0) /
          Math.max(1, stage.enemies.length),
      );
      out.push({
        id: stage.id,
        kind: "stage",
        contentLevel: midLv,
        label: `${region.name} · ${stage.name}`,
      });
    }

    const grinds = grindsByRegion(region.id);
    const grind = grinds[0];
    if (grind) {
      out.push({
        id: grind.id,
        kind: "grind",
        contentLevel: grind.level,
        label: `${region.name} · ${grind.name}`,
      });
    }
  }

  for (const d of DUNGEONS) {
    out.push({
      id: d.id,
      kind: "dungeon",
      contentLevel: d.recommendedLevel,
      label: `${d.name} (rec L${d.recommendedLevel})`,
    });
  }

  return out;
}

export function runBalanceBattery(opts?: {
  trialsPerCell?: number;
  bands?: ReadinessBand[];
  seedBase?: number;
}): TrialSummary[] {
  const trialsPerCell = opts?.trialsPerCell ?? 24;
  const bands = opts?.bands ?? [
    "onLevel",
    "undergeared",
    "overgeared",
    "fresh",
  ];
  const seedBase = opts?.seedBase ?? 42;
  const sample = pickEncounterSample();
  const summaries: TrialSummary[] = [];
  let cell = 0;
  for (const enc of sample) {
    for (const band of bands) {
      // Fresh band only validates true beginner outdoor (L≤6 meadows).
      if (band === "fresh" && (enc.kind === "dungeon" || enc.contentLevel > 6)) {
        continue;
      }
      summaries.push(
        runTrials(
          enc.id,
          enc.kind,
          band,
          enc.contentLevel,
          trialsPerCell,
          seedBase + cell * 100_000,
        ),
      );
      cell += 1;
    }
  }
  return summaries;
}

export function formatSummaryTable(summaries: TrialSummary[]): string {
  const header =
    "kind\tband\twin%\tmedTicks\tmeanHp%\tlevel\tgs/hero\tencounter";
  const rows = summaries.map((s) =>
    [
      s.kind,
      s.band,
      `${(s.winRate * 100).toFixed(0)}%`,
      s.medianTicks.toFixed(0),
      `${(s.meanPlayerHpFrac * 100).toFixed(0)}%`,
      s.level,
      s.gearScorePerHero,
      s.encounterId,
    ].join("\t"),
  );
  return [header, ...rows].join("\n");
}

export function aggregateByKindBand(summaries: TrialSummary[]): string {
  const keys = new Map<
    string,
    { wins: number; trials: number; ticks: number[]; label: string }
  >();
  for (const s of summaries) {
    const k = `${s.kind}|${s.band}`;
    const cur = keys.get(k) ?? {
      wins: 0,
      trials: 0,
      ticks: [],
      label: k,
    };
    cur.wins += s.wins;
    cur.trials += s.trials;
    cur.ticks.push(s.medianTicks);
    keys.set(k, cur);
  }
  const lines = ["kind|band\twin%\tavgMedTicks\tn"];
  for (const [k, v] of [...keys.entries()].sort()) {
    lines.push(
      `${k}\t${((v.wins / v.trials) * 100).toFixed(1)}%\t${median(v.ticks).toFixed(0)}\t${v.trials}`,
    );
  }
  return lines.join("\n");
}

/** Counts for sanity checks in tooling. */
export function contentCounts() {
  return {
    regions: REGIONS.length,
    stages: STAGES.length,
    grinds: GRIND_SPOTS.length,
    dungeons: DUNGEONS.length,
    sample: pickEncounterSample().length,
  };
}
