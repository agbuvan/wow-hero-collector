/**
 * Headless encounter balance battery.
 * Usage: npx tsx scripts/run-encounter-sim.ts [--trials=24]
 */
import {
  aggregateByKindBand,
  contentCounts,
  formatSummaryTable,
  runBalanceBattery,
  type TrialSummary,
} from "../src/game/encounterSim";

function parseTrials(argv: string[]): number {
  const arg = argv.find((a) => a.startsWith("--trials="));
  if (!arg) return 20;
  const n = Number(arg.split("=")[1]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 20;
}

function bandHealth(summaries: TrialSummary[]): string[] {
  const notes: string[] = [];
  const by = (kind: string, band: string) =>
    summaries.filter((s) => s.kind === kind && s.band === band);

  const rate = (rows: TrialSummary[]) => {
    if (!rows.length) return 0;
    const w = rows.reduce((a, s) => a + s.wins, 0);
    const t = rows.reduce((a, s) => a + s.trials, 0);
    return w / t;
  };

  const onStage = rate(by("stage", "onLevel"));
  const underStage = rate(by("stage", "undergeared"));
  const onDungeon = rate(by("dungeon", "onLevel"));
  const underDungeon = rate(by("dungeon", "undergeared"));
  const onGrind = rate(by("grind", "onLevel"));
  const underGrind = rate(by("grind", "undergeared"));

  // Targets from encounter-balance-research.md
  if (onStage < 0.85) {
    notes.push(
      `SOFT: outdoor on-level win ${(onStage * 100).toFixed(0)}% < 85% — enemies too hot or GS curve high`,
    );
  }
  if (onStage > 0.98 && underStage > 0.55) {
    notes.push(
      `SOFT: outdoor on-level win ${(onStage * 100).toFixed(0)}% with undergeared ${(underStage * 100).toFixed(0)}% — soft gate may be weak`,
    );
  }
  if (underStage > 0.5) {
    notes.push(
      `GATE: outdoor undergeared win ${(underStage * 100).toFixed(0)}% > 50% — soft gate too weak`,
    );
  }
  if (underStage < 0.1) {
    notes.push(
      `GATE: outdoor undergeared win ${(underStage * 100).toFixed(0)}% < 10% — may feel like a hard wall`,
    );
  }
  if (onDungeon < 0.7) {
    notes.push(
      `SOFT: dungeon on-level win ${(onDungeon * 100).toFixed(0)}% < 70% — instances too hot`,
    );
  }
  if (underDungeon > 0.3) {
    notes.push(
      `GATE: dungeon undergeared win ${(underDungeon * 100).toFixed(0)}% > 30% — dungeon soft gate weak`,
    );
  }
  if (onGrind < 0.8) {
    notes.push(
      `SOFT: grind on-level win ${(onGrind * 100).toFixed(0)}% < 80% — outdoor packs too hot`,
    );
  }
  if (underGrind > 0.6) {
    notes.push(
      `GATE: grind undergeared win ${(underGrind * 100).toFixed(0)}% > 60% — grind soft gate weak`,
    );
  }
  if (!notes.length) {
    notes.push("OK: aggregate bands within research targets");
  }
  return notes;
}

const trials = parseTrials(process.argv.slice(2));
console.log("content", contentCounts());
console.log(`Running battery: ${trials} trials/cell…`);
const t0 = Date.now();
const summaries = runBalanceBattery({ trialsPerCell: trials, seedBase: 20261128 });
console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s\n`);
console.log("=== Aggregate by kind|band ===");
console.log(aggregateByKindBand(summaries));
console.log("\n=== Health checks ===");
for (const n of bandHealth(summaries)) console.log("-", n);
console.log("\n=== Per-encounter ===");
console.log(formatSummaryTable(summaries));
