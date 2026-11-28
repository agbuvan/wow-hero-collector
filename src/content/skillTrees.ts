import type { SkillTreeDef, SkillTreeNodeDef } from "@/game/types";

type Draft = Omit<SkillTreeNodeDef, "id" | "requires"> & {
  key: string;
  requires: string[];
};

function buildForeverTree(opts: {
  heroId: string;
  prefix: string;
  title: string;
  columns: [string, string, string, string];
  baseA: string;
  baseB: string;
  abilities: [string, string, string, string];
  flavor: string;
}): SkillTreeDef {
  const { prefix, baseA, baseB, abilities, flavor } = opts;
  const d: Draft[] = [];
  const add = (n: Draft) => d.push(n);

  // Row 0 — foundation (0 pts)
  add({
    key: "r0-focus",
    name: `${flavor} Focus`,
    blurb: "The first step on the path.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: [],
    pointsRequired: 0,
    col: 1,
    row: 0,
    statBonus: { atk: 8, hp: 40 },
  });
  add({
    key: "r0-art",
    name: pretty(abilities[0]),
    blurb: "A new battle technique.",
    kind: "ability",
    cost: 1,
    maxRank: 1,
    requires: [],
    pointsRequired: 0,
    col: 2,
    row: 0,
    skillId: abilities[0],
  });

  // Row 1 — (4 pts)
  add({
    key: "r1-l",
    name: "Leftward Guard",
    blurb: "Side branch: toughness.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r0-focus"],
    pointsRequired: 4,
    col: 0,
    row: 1,
    statBonus: { def: 6, hp: 35 },
  });
  add({
    key: "r1-enh-a",
    name: "Honored Strike",
    blurb: `Sharpen ${pretty(baseA)}.`,
    kind: "enhance",
    cost: 1,
    maxRank: 2,
    requires: ["r0-focus"],
    pointsRequired: 4,
    col: 1,
    row: 1,
    enhance: { targetSkillId: baseA, multiplierDelta: 0.08 },
  });
  add({
    key: "r1-enh-b",
    name: "Seasoned Art",
    blurb: `Refine ${pretty(baseB)}.`,
    kind: "enhance",
    cost: 1,
    maxRank: 2,
    requires: ["r0-art"],
    pointsRequired: 4,
    col: 2,
    row: 1,
    enhance: { targetSkillId: baseB, multiplierDelta: 0.08 },
  });
  add({
    key: "r1-r",
    name: "Rightward Pace",
    blurb: "Side branch: swiftness.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r0-art"],
    pointsRequired: 4,
    col: 3,
    row: 1,
    statBonus: { spd: 3, crit: 1 },
  });

  // Row 2 — (10 pts)
  add({
    key: "r2-l",
    name: "Bulwark Spur",
    blurb: "Optional: more armor.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r1-l"],
    pointsRequired: 10,
    col: 0,
    row: 2,
    statBonus: { def: 10 },
  });
  add({
    key: "r2-core",
    name: "Tempered Core",
    blurb: "Deep reserves.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r1-enh-a"],
    pointsRequired: 10,
    col: 1,
    row: 2,
    statBonus: { hp: 50, def: 4 },
  });
  add({
    key: "r2-art",
    name: pretty(abilities[1]),
    blurb: "Mid-path technique.",
    kind: "ability",
    cost: 1,
    maxRank: 1,
    requires: ["r1-enh-b"],
    pointsRequired: 10,
    col: 2,
    row: 2,
    skillId: abilities[1],
  });
  add({
    key: "r2-r",
    name: "Keen Spur",
    blurb: "Optional: more crit.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r1-r"],
    pointsRequired: 10,
    col: 3,
    row: 2,
    statBonus: { crit: 2, atk: 6 },
  });

  // Row 3 — (16 pts)
  add({
    key: "r3-l",
    name: "Iron Vein",
    blurb: "Side: lasting vitality.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r2-l"],
    pointsRequired: 16,
    col: 0,
    row: 3,
    statBonus: { hp: 60 },
  });
  add({
    key: "r3-mut-a",
    name: `Rework: ${pretty(baseA)}`,
    blurb: `Mutate ${pretty(baseA)}.`,
    kind: "mutate",
    cost: 1,
    maxRank: 1,
    requires: ["r2-core"],
    pointsRequired: 16,
    col: 1,
    row: 3,
    mutate: {
      targetSkillId: baseA,
      namePrefix: "Ascendant",
      description: "A deeper, remade form of the base art.",
    },
  });
  add({
    key: "r3-enh",
    name: "Deep Refinement",
    blurb: `Push ${pretty(baseB)} further.`,
    kind: "enhance",
    cost: 1,
    maxRank: 3,
    requires: ["r2-art"],
    pointsRequired: 16,
    col: 2,
    row: 3,
    enhance: { targetSkillId: baseB, powerDelta: 0.06 },
  });
  add({
    key: "r3-r",
    name: "Quick Vein",
    blurb: "Side: haste of foot.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r2-r"],
    pointsRequired: 16,
    col: 3,
    row: 3,
    statBonus: { spd: 4 },
  });

  // Row 4 — (24 pts)
  add({
    key: "r4-l",
    name: "Wide Stance",
    blurb: "Bridge the side paths.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r3-l"],
    pointsRequired: 44,
    col: 0,
    row: 4,
    statBonus: { def: 8, spd: 3 },
  });
  add({
    key: "r4-art",
    name: pretty(abilities[2]),
    blurb: "Advanced technique.",
    kind: "ability",
    cost: 1,
    maxRank: 1,
    requires: ["r3-mut-a"],
    pointsRequired: 44,
    col: 1,
    row: 4,
    skillId: abilities[2],
  });
  add({
    key: "r4-mut-b",
    name: `Rework: ${pretty(baseB)}`,
    blurb: `Mutate ${pretty(baseB)}.`,
    kind: "mutate",
    cost: 1,
    maxRank: 1,
    requires: ["r3-enh"],
    pointsRequired: 44,
    col: 2,
    row: 4,
    mutate: {
      targetSkillId: baseB,
      effect: "empower",
      namePrefix: "Empowered",
      description: "Remade to empower and strike.",
    },
  });
  add({
    key: "r4-r",
    name: "Extra Edge",
    blurb: `More power on ${pretty(baseA)}.`,
    kind: "enhance",
    cost: 1,
    maxRank: 2,
    requires: ["r3-r"],
    pointsRequired: 44,
    col: 3,
    row: 4,
    enhance: { targetSkillId: baseA, powerDelta: 0.1 },
  });

  // Row 5 — (32 pts)
  add({
    key: "r5-l",
    name: "Bastion Leaf",
    blurb: "Optional fortress.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r4-l"],
    pointsRequired: 32,
    col: 0,
    row: 5,
    statBonus: { def: 12, hp: 30 },
  });
  add({
    key: "r5-core",
    name: "Hardened Path",
    blurb: "Long campaign grit.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r4-art"],
    pointsRequired: 32,
    col: 1,
    row: 5,
    statBonus: { hp: 45, atk: 7 },
  });
  add({
    key: "r5-enh",
    name: "Mastered Cadence",
    blurb: `Cooldown work on ${pretty(baseB)}.`,
    kind: "enhance",
    cost: 1,
    maxRank: 2,
    requires: ["r4-mut-b"],
    pointsRequired: 32,
    col: 2,
    row: 5,
    enhance: { targetSkillId: baseB, cooldownDelta: -1 },
  });
  add({
    key: "r5-r",
    name: "Predator Leaf",
    blurb: "Optional lethality.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r4-r"],
    pointsRequired: 32,
    col: 3,
    row: 5,
    statBonus: { crit: 2, atk: 12 },
  });

  // Row 6 — (40 pts)
  add({
    key: "r6-l",
    name: "Twin Pillars",
    blurb: "Pull side branches inward.",
    kind: "stat",
    cost: 1,
    maxRank: 2,
    requires: ["r5-l", "r5-r"],
    pointsRequired: 40,
    col: 0,
    row: 6,
    statBonus: { hp: 80, atk: 8 },
  });
  add({
    key: "r6-art",
    name: pretty(abilities[3]),
    blurb: "Signature mid-tree art.",
    kind: "ability",
    cost: 1,
    maxRank: 1,
    requires: ["r5-core"],
    pointsRequired: 40,
    col: 1,
    row: 6,
    skillId: abilities[3],
  });
  add({
    key: "r6-enh",
    name: "Second Wind Art",
    blurb: `Empower ${pretty(abilities[0])}.`,
    kind: "enhance",
    cost: 1,
    maxRank: 3,
    requires: ["r5-enh"],
    pointsRequired: 40,
    col: 2,
    row: 6,
    enhance: { targetSkillId: abilities[0], multiplierDelta: 0.1 },
  });
  add({
    key: "r6-r",
    name: "Fatal Poise",
    blurb: "Crit specialty.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r5-r"],
    pointsRequired: 40,
    col: 3,
    row: 6,
    statBonus: { crit: 3 },
  });

  // Row 7 — (50 pts)
  add({
    key: "r7-l",
    name: "Enduring Will",
    blurb: "Late-game stamina.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r6-l"],
    pointsRequired: 100,
    col: 0,
    row: 7,
    statBonus: { hp: 55, def: 5 },
  });
  add({
    key: "r7-enh-a",
    name: "Late Mastery A",
    blurb: `Peak ${pretty(baseA)}.`,
    kind: "enhance",
    cost: 1,
    maxRank: 3,
    requires: ["r6-art"],
    pointsRequired: 100,
    col: 1,
    row: 7,
    enhance: { targetSkillId: baseA, multiplierDelta: 0.12 },
  });
  add({
    key: "r7-enh-b",
    name: "Late Mastery B",
    blurb: `Peak ${pretty(baseB)}.`,
    kind: "enhance",
    cost: 1,
    maxRank: 3,
    requires: ["r6-enh"],
    pointsRequired: 100,
    col: 2,
    row: 7,
    enhance: { targetSkillId: baseB, multiplierDelta: 0.12 },
  });
  add({
    key: "r7-r",
    name: "Echo Technique",
    blurb: "Revisit an earlier art with power.",
    kind: "enhance",
    cost: 1,
    maxRank: 3,
    requires: ["r6-r"],
    pointsRequired: 100,
    col: 3,
    row: 7,
    enhance: { targetSkillId: abilities[1], multiplierDelta: 0.1 },
  });

  // Row 8 — (60 pts)
  add({
    key: "r8-l",
    name: "Hidden Reserve",
    blurb: "Optional deep HP.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r7-l"],
    pointsRequired: 60,
    col: 0,
    row: 8,
    statBonus: { hp: 70 },
  });
  add({
    key: "r8-mut",
    name: "Final Form",
    blurb: `Ultimate mutate on ${pretty(abilities[0])}.`,
    kind: "mutate",
    cost: 1,
    maxRank: 1,
    requires: ["r7-enh-a", "r7-enh-b"],
    pointsRequired: 60,
    col: 1,
    row: 8,
    mutate: {
      targetSkillId: abilities[0],
      target: "allEnemies",
      namePrefix: "Absolute",
      description: "Ultimate form — washes across every foe.",
    },
  });
  add({
    key: "r8-stat",
    name: "Paragon Frame",
    blurb: "All-around late power.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r7-enh-b"],
    pointsRequired: 60,
    col: 2,
    row: 8,
    statBonus: { atk: 14, def: 8, spd: 3 },
  });
  add({
    key: "r8-r",
    name: "Hidden Edge",
    blurb: "Optional deep ATK.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r7-r"],
    pointsRequired: 60,
    col: 3,
    row: 8,
    statBonus: { atk: 15 },
  });

  // Row 9 — (70 pts)
  add({
    key: "r9-l",
    name: "Eternal Vitality",
    blurb: "Almost forever.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r8-l", "r8-r"],
    pointsRequired: 70,
    col: 0,
    row: 9,
    statBonus: { hp: 100, def: 10, crit: 2 },
  });
  add({
    key: "r9-art",
    name: `${flavor} Crest`,
    blurb: "Near-capstone power spike.",
    kind: "enhance",
    cost: 1,
    maxRank: 2,
    requires: ["r8-mut"],
    pointsRequired: 70,
    col: 1,
    row: 9,
    enhance: {
      targetSkillId: abilities[2],
      multiplierDelta: 0.15,
      cooldownDelta: -1,
    },
  });
  add({
    key: "r9-enh",
    name: "Capstone Edge",
    blurb: "Final enhance before apex.",
    kind: "enhance",
    cost: 1,
    maxRank: 2,
    requires: ["r8-stat"],
    pointsRequired: 70,
    col: 2,
    row: 9,
    enhance: {
      targetSkillId: abilities[3],
      multiplierDelta: 0.15,
      cooldownDelta: -1,
    },
  });
  add({
    key: "r9-r",
    name: "Fatal Crown",
    blurb: "Late crit & speed.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r8-r"],
    pointsRequired: 70,
    col: 3,
    row: 9,
    statBonus: { crit: 4, spd: 5 },
  });

  // Row 10 — (75 pts) apex
  add({
    key: "r10-apex",
    name: `${flavor} Ascendant`,
    blurb: "The forever apex of this tree.",
    kind: "ability",
    cost: 1,
    maxRank: 1,
    requires: ["r9-art", "r9-enh"],
    pointsRequired: 75,
    col: 1,
    row: 10,
    skillId: abilities[3],
  });
  add({
    key: "r10-paragon",
    name: "Paragon Crown",
    blurb: "Optional forever stats.",
    kind: "stat",
    cost: 1,
    maxRank: 3,
    requires: ["r9-l", "r9-r"],
    pointsRequired: 75,
    col: 2,
    row: 10,
    statBonus: { hp: 40, atk: 10, def: 6, spd: 2, crit: 1 },
  });

  return {
    heroId: opts.heroId,
    title: opts.title,
    columns: opts.columns,
    nodes: d.map((n) => ({
      ...n,
      id: `${prefix}-${n.key}`,
      requires: n.requires.map((r) => `${prefix}-${r}`),
    })),
  };
}

function pretty(skillId: string): string {
  return skillId
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const SKILL_TREES: SkillTreeDef[] = [
  buildForeverTree({
    heroId: "seraphine-vayne",
    prefix: "sv",
    title: "Tideborn Grace",
    columns: ["Ward", "Tide", "Hymn", "Star"],
    baseA: "aegis-strike",
    baseB: "celestial-ward",
    abilities: [
      "tide-bulwark",
      "hymn-of-brine",
      "graceful-rebuke",
      "astral-aegis",
    ],
    flavor: "Tideborn",
  }),
  buildForeverTree({
    heroId: "lyrael-thornwind",
    prefix: "lt",
    title: "Veil Hunt",
    columns: ["Trap", "Thorn", "Veil", "Heart"],
    baseA: "thornshot",
    baseB: "wild-volley",
    abilities: ["briar-trap", "veil-step", "thornstorm", "heartseeker"],
    flavor: "Veil",
  }),
  buildForeverTree({
    heroId: "vespira-nyxalis",
    prefix: "vn",
    title: "Nightfall Codex",
    columns: ["Needle", "Void", "Eclipse", "Nova"],
    baseA: "void-spark",
    baseB: "nightfall-nova",
    abilities: [
      "star-needle",
      "eclipse-veil",
      "constellation-burst",
      "void-singularity",
    ],
    flavor: "Nightfall",
  }),
  buildForeverTree({
    heroId: "darius-valmont",
    prefix: "dv",
    title: "Gilded Duel",
    columns: ["Riposte", "Edge", "Feint", "Gold"],
    baseA: "gilded-lunge",
    baseB: "crimson-flourish",
    abilities: ["riposte", "blood-feint", "duelist-tempo", "gilded-execution"],
    flavor: "Gilded",
  }),
  buildForeverTree({
    heroId: "caelina-dawnshield",
    prefix: "cd",
    title: "Order Oath",
    columns: ["Wall", "Oath", "Cry", "Dawn"],
    baseA: "dawn-cleave",
    baseB: "bastion-oath",
    abilities: [
      "shield-wall",
      "rallying-cry",
      "judicator-blow",
      "dawn-crusade",
    ],
    flavor: "Order",
  }),
  buildForeverTree({
    heroId: "isola-ashcrown",
    prefix: "ia",
    title: "Ember Crown",
    columns: ["Lash", "Ash", "March", "Crown"],
    baseA: "ashen-slash",
    baseB: "ember-reign",
    abilities: [
      "cinder-lash",
      "pyre-march",
      "crown-of-embers",
      "queen-inferno",
    ],
    flavor: "Ember",
  }),
  buildForeverTree({
    heroId: "nyxara-veilspell",
    prefix: "nv",
    title: "Obsidian Cant",
    columns: ["Balm", "Veil", "Hex", "Cant"],
    baseA: "veil-bolt",
    baseB: "moonlit-mend",
    abilities: [
      "shadow-balm",
      "obsidian-hex",
      "chorus-of-veils",
      "cantor-finale",
    ],
    flavor: "Obsidian",
  }),
  buildForeverTree({
    heroId: "briar-hartsong",
    prefix: "bh",
    title: "Wildwood Path",
    columns: ["Root", "Hart", "Bless", "King"],
    baseA: "hart-pierce",
    baseB: "canopy-snare",
    abilities: ["root-lash", "grove-blessing", "wildwood-surge", "hart-king"],
    flavor: "Wildwood",
  }),
];

export const SKILL_TREE_BY_HERO = Object.fromEntries(
  SKILL_TREES.map((t) => [t.heroId, t]),
) as Record<string, SkillTreeDef>;
