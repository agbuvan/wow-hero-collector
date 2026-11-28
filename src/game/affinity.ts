import type { Essence } from "./types";

/** Flame > Nature > Frost > Arcane > Flame; Neutral is flat */
const BEATS: Record<Essence, Essence | null> = {
  flame: "nature",
  nature: "frost",
  frost: "arcane",
  arcane: "flame",
  neutral: null,
};

export function affinityMultiplier(
  attacker: Essence,
  defender: Essence,
): { mult: number; tag: "strong" | "weak" | "neutral" } {
  if (attacker === "neutral" || defender === "neutral") {
    return { mult: 1, tag: "neutral" };
  }
  if (BEATS[attacker] === defender) return { mult: 1.3, tag: "strong" };
  if (BEATS[defender] === attacker) return { mult: 0.75, tag: "weak" };
  return { mult: 1, tag: "neutral" };
}
