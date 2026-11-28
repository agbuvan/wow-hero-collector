import { HERO_BY_ID } from "@/content/heroes";
import { SKILL_BY_ID } from "@/content/skills";
import { SKILL_TREE_BY_HERO } from "@/content/skillTrees";
import type {
  OwnedHero,
  PlayerProgress,
  SkillDef,
  SkillStatBonus,
  SkillTreeDef,
  SkillTreeNodeDef,
} from "./types";

/**
 * Main pool ≈ 1 point per level (80 at L80). Stars add a little extra (+1 each
 * after the first, up to +5 at 6★) so ascension sweetens but does not replace leveling.
 */
export function totalSkillPoints(hero: OwnedHero): number {
  return hero.level + Math.max(0, hero.stars - 1);
}

export function nodeRank(hero: OwnedHero, nodeId: string): number {
  return hero.treeRanks?.[nodeId] ?? 0;
}

export function spentSkillPoints(hero: OwnedHero): number {
  const tree = SKILL_TREE_BY_HERO[hero.heroId];
  if (!tree) return 0;
  let spent = 0;
  for (const node of tree.nodes) {
    const rank = nodeRank(hero, node.id);
    if (rank > 0) spent += rank * node.cost;
  }
  return spent;
}

export function availableSkillPoints(hero: OwnedHero): number {
  return Math.max(0, totalSkillPoints(hero) - spentSkillPoints(hero));
}

export function getHeroTree(heroId: string): SkillTreeDef | null {
  return SKILL_TREE_BY_HERO[heroId] ?? null;
}

export function isNodeUnlocked(hero: OwnedHero, nodeId: string): boolean {
  return nodeRank(hero, nodeId) > 0;
}

export function canUnlockNode(
  hero: OwnedHero,
  nodeId: string,
): { ok: true } | { ok: false; reason: string } {
  const tree = getHeroTree(hero.heroId);
  if (!tree) return { ok: false, reason: "No skill tree" };
  const node = tree.nodes.find((n) => n.id === nodeId);
  if (!node) return { ok: false, reason: "Unknown node" };
  const rank = nodeRank(hero, nodeId);
  if (rank >= node.maxRank) {
    return { ok: false, reason: "Max rank" };
  }
  for (const req of node.requires) {
    if (nodeRank(hero, req) < 1) {
      return { ok: false, reason: "Requires prior nodes" };
    }
  }
  const spent = spentSkillPoints(hero);
  if ((node.pointsRequired ?? 0) > spent) {
    return { ok: false, reason: `Need ${node.pointsRequired} pts in tree` };
  }
  if (availableSkillPoints(hero) < node.cost) {
    return { ok: false, reason: "Not enough skill points" };
  }
  return { ok: true };
}

export function unlockSkillNode(
  progress: PlayerProgress,
  heroInstanceId: string,
  nodeId: string,
): PlayerProgress | { error: string } {
  const hero = progress.heroes.find((h) => h.instanceId === heroInstanceId);
  if (!hero) return { error: "Hero not found" };
  const check = canUnlockNode(hero, nodeId);
  if (!check.ok) return { error: check.reason };
  const nextRank = nodeRank(hero, nodeId) + 1;

  return {
    ...progress,
    heroes: progress.heroes.map((h) =>
      h.instanceId === heroInstanceId
        ? {
            ...h,
            treeRanks: { ...(h.treeRanks ?? {}), [nodeId]: nextRank },
          }
        : h,
    ),
  };
}

/** Sum flat stat bonuses from ranked nodes (bonus × rank). */
export function resolveTreeStatBonus(hero: OwnedHero): SkillStatBonus {
  const tree = getHeroTree(hero.heroId);
  const bonus: SkillStatBonus = {};
  if (!tree) return bonus;
  for (const node of tree.nodes) {
    const rank = nodeRank(hero, node.id);
    if (rank < 1 || node.kind !== "stat" || !node.statBonus) continue;
    const s = node.statBonus;
    if (s.hp) bonus.hp = (bonus.hp ?? 0) + s.hp * rank;
    if (s.atk) bonus.atk = (bonus.atk ?? 0) + s.atk * rank;
    if (s.def) bonus.def = (bonus.def ?? 0) + s.def * rank;
    if (s.spd) bonus.spd = (bonus.spd ?? 0) + s.spd * rank;
    if (s.crit) bonus.crit = (bonus.crit ?? 0) + s.crit * rank;
  }
  return bonus;
}

/** Base kit + ability nodes with rank ≥ 1. */
export function resolveBattleSkills(hero: OwnedHero): string[] {
  const def = HERO_BY_ID[hero.heroId];
  if (!def) return [];
  const tree = getHeroTree(hero.heroId);
  const extra =
    tree?.nodes
      .filter(
        (n) =>
          n.kind === "ability" &&
          n.skillId &&
          nodeRank(hero, n.id) >= 1 &&
          !!SKILL_BY_ID[n.skillId],
      )
      .map((n) => n.skillId!) ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of [...def.skills, ...extra]) {
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/** Apply enhance (× rank) + mutate (if ranked) onto a skill definition. */
export function resolveSkillDef(
  hero: OwnedHero | null | undefined,
  skillId: string,
): SkillDef | null {
  const base = SKILL_BY_ID[skillId];
  if (!base) return null;
  if (!hero) return { ...base };
  const tree = getHeroTree(hero.heroId);
  if (!tree) return { ...base };
  let next: SkillDef = { ...base };
  for (const node of tree.nodes) {
    const rank = nodeRank(hero, node.id);
    if (rank < 1) continue;
    if (node.kind === "enhance" && node.enhance?.targetSkillId === skillId) {
      const e = node.enhance;
      next = {
        ...next,
        multiplier: next.multiplier + (e.multiplierDelta ?? 0) * rank,
        power: next.power + (e.powerDelta ?? 0) * rank,
        cooldown: Math.max(0, next.cooldown + (e.cooldownDelta ?? 0) * rank),
      };
    }
    if (node.kind === "mutate" && node.mutate?.targetSkillId === skillId) {
      const m = node.mutate;
      next = {
        ...next,
        name: m.namePrefix ? `${m.namePrefix} ${base.name}` : next.name,
        description: m.description ?? next.description,
        effect: m.effect ?? next.effect,
        target: m.target ?? next.target,
        cooldown: m.cooldown ?? next.cooldown,
      };
    }
  }
  return next;
}

export function resolveAllSkillDefs(
  hero: OwnedHero,
): Record<string, SkillDef> {
  const ids = resolveBattleSkills(hero);
  const out: Record<string, SkillDef> = {};
  for (const id of ids) {
    const def = resolveSkillDef(hero, id);
    if (def) out[id] = def;
  }
  return out;
}

export function nodeKindLabel(kind: SkillTreeNodeDef["kind"]): string {
  switch (kind) {
    case "ability":
      return "Ability";
    case "stat":
      return "Stats";
    case "enhance":
      return "Enhance";
    case "mutate":
      return "Mutate";
  }
}

/** Cooldown copy in seconds — e.g. "CD 4s", "CD —", "CD -1s". */
export function formatCooldown(
  seconds: number | null | undefined,
  opts?: { signed?: boolean },
): string {
  if (seconds == null || Number.isNaN(seconds)) return "CD —";
  if (!opts?.signed && seconds <= 0) return "CD —";
  if (opts?.signed && seconds === 0) return "CD —";
  const sign = opts?.signed && seconds > 0 ? "+" : "";
  return `CD ${sign}${seconds}s`;
}

export function describeNodeEffect(
  node: SkillTreeNodeDef,
  rank = 1,
): string {
  const r = Math.max(1, rank);
  if (node.kind === "ability" && node.skillId) {
    const s = SKILL_BY_ID[node.skillId];
    return s
      ? `Unlock ${s.name} · ${formatCooldown(s.cooldown)} · ${s.description}`
      : "Unlock ability";
  }
  if (node.kind === "stat" && node.statBonus) {
    const parts: string[] = [];
    const s = node.statBonus;
    if (s.hp) parts.push(`+${s.hp * r} HP`);
    if (s.atk) parts.push(`+${s.atk * r} ATK`);
    if (s.def) parts.push(`+${s.def * r} DEF`);
    if (s.spd) parts.push(`+${s.spd * r} SPD`);
    if (s.crit) parts.push(`+${s.crit * r}% Crit`);
    return parts.join(" · ") || "Stat bonus";
  }
  if (node.kind === "enhance" && node.enhance) {
    const e = node.enhance;
    const target = SKILL_BY_ID[e.targetSkillId]?.name ?? e.targetSkillId;
    const parts: string[] = [`Enhance ${target}`];
    if (e.multiplierDelta)
      parts.push(`mult +${(e.multiplierDelta * r).toFixed(2)}`);
    if (e.powerDelta) parts.push(`pwr +${(e.powerDelta * r).toFixed(2)}`);
    if (e.cooldownDelta)
      parts.push(formatCooldown(e.cooldownDelta * r, { signed: true }));
    return parts.join(" · ");
  }
  if (node.kind === "mutate" && node.mutate) {
    const m = node.mutate;
    const target = SKILL_BY_ID[m.targetSkillId]?.name ?? m.targetSkillId;
    return m.description
      ? `Mutate ${target}: ${m.description}`
      : `Mutate ${target}`;
  }
  return node.blurb;
}

/** Edges for SVG: parent → child from requires[]. */
export function treeEdges(
  tree: SkillTreeDef,
): { from: SkillTreeNodeDef; to: SkillTreeNodeDef }[] {
  const byId = Object.fromEntries(tree.nodes.map((n) => [n.id, n]));
  const edges: { from: SkillTreeNodeDef; to: SkillTreeNodeDef }[] = [];
  for (const node of tree.nodes) {
    for (const req of node.requires) {
      const parent = byId[req];
      if (parent) edges.push({ from: parent, to: node });
    }
  }
  return edges;
}

export function treeRowCount(tree: SkillTreeDef): number {
  return Math.max(0, ...tree.nodes.map((n) => n.row)) + 1;
}
