import type { FactionDef } from "@/game/types";

export const FACTIONS: FactionDef[] = [
  {
    id: "ember-pact",
    name: "Ember Pact",
    motto: "Ash remembers every vow.",
    color: "#c45c26",
  },
  {
    id: "tideborn",
    name: "Tideborn",
    motto: "Depths answer the call.",
    color: "#2a7f9e",
  },
  {
    id: "thornveil",
    name: "Thornveil",
    motto: "Roots bind the wild.",
    color: "#3f7a3a",
  },
  {
    id: "iron-reliquary",
    name: "Iron Reliquary",
    motto: "Steel holds the sacred.",
    color: "#8a7a4b",
  },
  {
    id: "astral-concord",
    name: "Astral Concord",
    motto: "Stars keep the tally.",
    color: "#6b5cad",
  },
];

export const FACTION_BY_ID = Object.fromEntries(
  FACTIONS.map((f) => [f.id, f]),
) as Record<FactionDef["id"], FactionDef>;
