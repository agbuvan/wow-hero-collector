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
 * Free-play skill points from level + stars.
 * One full branch (~5–6 pts) is mid-campaign; exclusive paths force specialization.
 */
export function totalSkillPoints(hero: OwnedHero): number {
  const fromLevel = 1 + Math.floor((hero.level - 1) / 3);
  const fromStars = Math.max(0, hero.stars - 1);
  return fromLevel + fromStars;
}

export function spentSkillPoints(hero: OwnedHero): number {
  const tree = SKILL_TREE_BY_HERO[hero.heroId];
  if (!tree) return 0;
  const unlocked = new Set(hero.unlockedNodes ?? []);
  return tree.nodes
    .filter((n) => unlocked.has(n.id))
    .reduce((sum, n) => sum + n.cost, 0);
}

export function availableSkillPoints(hero: OwnedHero): number {
  return Math.max(0, totalSkillPoints(hero) - spentSkillPoints(hero));
}

export function getHeroTree(heroId: string): SkillTreeDef | null {
  return SKILL_TREE_BY_HERO[heroId] ?? null;
}

export function isNodeUnlocked(hero: OwnedHero, nodeId: string): boolean {
  return (hero.unlockedNodes ?? []).includes(nodeId);
}

export function canUnlockNode(
  hero: OwnedHero,
  nodeId: string,
): { ok: true } | { ok: false; reason: string } {
  const tree = getHeroTree(hero.heroId);
  if (!tree) return { ok: false, reason: "No skill tree" };
  const node = tree.nodes.find((n) => n.id === nodeId);
  if (!node) return { ok: false, reason: "Unknown node" };
  if (isNodeUnlocked(hero, nodeId)) {
    return { ok: false, reason: "Already unlocked" };
  }
  for (const req of node.requires) {
    if (!isNodeUnlocked(hero, req)) {
      return { ok: false, reason: "Requires prior nodes" };
    }
  }
  if (node.exclusiveGroup) {
    const conflict = tree.nodes.find(
      (n) =>
        n.exclusiveGroup === node.exclusiveGroup &&
        n.id !== node.id &&
        isNodeUnlocked(hero, n.id),
    );
    if (conflict) {
      return { ok: false, reason: `Chose ${conflict.name} path` };
    }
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

  return {
    ...progress,
    heroes: progress.heroes.map((h) =>
      h.instanceId === heroInstanceId
        ? {
            ...h,
            unlockedNodes: [...(h.unlockedNodes ?? []), nodeId],
          }
        : h,
    ),
  };
}

function unlockedNodes(hero: OwnedHero): SkillTreeNodeDef[] {
  const tree = getHeroTree(hero.heroId);
  if (!tree) return [];
  const unlocked = new Set(hero.unlockedNodes ?? []);
  return tree.nodes.filter((n) => unlocked.has(n.id));
}

/** Sum flat stat bonuses from unlocked stat nodes. */
export function resolveTreeStatBonus(hero: OwnedHero): SkillStatBonus {
  const bonus: SkillStatBonus = {};
  for (const node of unlockedNodes(hero)) {
    if (node.kind !== "stat" || !node.statBonus) continue;
    const s = node.statBonus;
    if (s.hp) bonus.hp = (bonus.hp ?? 0) + s.hp;
    if (s.atk) bonus.atk = (bonus.atk ?? 0) + s.atk;
    if (s.def) bonus.def = (bonus.def ?? 0) + s.def;
    if (s.spd) bonus.spd = (bonus.spd ?? 0) + s.spd;
    if (s.crit) bonus.crit = (bonus.crit ?? 0) + s.crit;
  }
  return bonus;
}

/** Base kit + unlocked ability nodes. */
export function resolveBattleSkills(hero: OwnedHero): string[] {
  const def = HERO_BY_ID[hero.heroId];
  if (!def) return [];
  const extra = unlockedNodes(hero)
    .filter((n) => n.kind === "ability" && n.skillId)
    .map((n) => n.skillId!)
    .filter((id) => !!SKILL_BY_ID[id]);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of [...def.skills, ...extra]) {
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/** Apply enhance + mutate nodes onto a skill definition. */
export function resolveSkillDef(
  hero: OwnedHero | null | undefined,
  skillId: string,
): SkillDef | null {
  const base = SKILL_BY_ID[skillId];
  if (!base) return null;
  if (!hero) return { ...base };
  let next: SkillDef = { ...base };
  for (const node of unlockedNodes(hero)) {
    if (node.kind === "enhance" && node.enhance?.targetSkillId === skillId) {
      const e = node.enhance;
      next = {
        ...next,
        multiplier: next.multiplier + (e.multiplierDelta ?? 0),
        power: next.power + (e.powerDelta ?? 0),
        cooldown: Math.max(0, next.cooldown + (e.cooldownDelta ?? 0)),
      };
    }
    if (node.kind === "mutate" && node.mutate?.targetSkillId === skillId) {
      const m = node.mutate;
      next = {
        ...next,
        name: m.namePrefix ? `${m.namePrefix} ${next.name}` : next.name,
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

export function describeNodeEffect(node: SkillTreeNodeDef): string {
  if (node.kind === "ability" && node.skillId) {
    const s = SKILL_BY_ID[node.skillId];
    return s
      ? `Unlock ${s.name} · CD ${s.cooldown || "—"} · ${s.description}`
      : "Unlock ability";
  }
  if (node.kind === "stat" && node.statBonus) {
    const parts: string[] = [];
    const s = node.statBonus;
    if (s.hp) parts.push(`+${s.hp} HP`);
    if (s.atk) parts.push(`+${s.atk} ATK`);
    if (s.def) parts.push(`+${s.def} DEF`);
    if (s.spd) parts.push(`+${s.spd} SPD`);
    if (s.crit) parts.push(`+${s.crit}% Crit`);
    return parts.join(" · ") || "Stat bonus";
  }
  if (node.kind === "enhance" && node.enhance) {
    const e = node.enhance;
    const target = SKILL_BY_ID[e.targetSkillId]?.name ?? e.targetSkillId;
    const parts: string[] = [`Enhance ${target}`];
    if (e.multiplierDelta)
      parts.push(`mult ${e.multiplierDelta > 0 ? "+" : ""}${e.multiplierDelta}`);
    if (e.powerDelta)
      parts.push(`pwr ${e.powerDelta > 0 ? "+" : ""}${e.powerDelta}`);
    if (e.cooldownDelta)
      parts.push(`CD ${e.cooldownDelta > 0 ? "+" : ""}${e.cooldownDelta}`);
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

/** Edges for SVG paths: parent → child from requires[]. */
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
