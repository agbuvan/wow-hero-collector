import { HERO_BY_ID } from "@/content/heroes";
import { SKILL_BY_ID } from "@/content/skills";
import { SKILL_TREE_BY_HERO } from "@/content/skillTrees";
import type {
  OwnedHero,
  PlayerProgress,
  SkillTreeDef,
  SkillTreeNodeDef,
} from "./types";

/**
 * Free-play skill points from level + stars.
 * Full tree costs 6; reachable mid-campaign without paywalls.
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

/** Base kit + unlocked tree abilities for battle. */
export function resolveBattleSkills(hero: OwnedHero): string[] {
  const def = HERO_BY_ID[hero.heroId];
  if (!def) return [];
  const tree = getHeroTree(hero.heroId);
  const unlocked = new Set(hero.unlockedNodes ?? []);
  const extra =
    tree?.nodes
      .filter((n) => unlocked.has(n.id))
      .map((n) => n.skillId)
      .filter((id) => !!SKILL_BY_ID[id]) ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of [...def.skills, ...extra]) {
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

export function nodesByTier(tree: SkillTreeDef): SkillTreeNodeDef[][] {
  const maxTier = Math.max(...tree.nodes.map((n) => n.tier), 1);
  const tiers: SkillTreeNodeDef[][] = [];
  for (let t = 1; t <= maxTier; t++) {
    tiers.push(
      tree.nodes
        .filter((n) => n.tier === t)
        .sort((a, b) => a.column - b.column),
    );
  }
  return tiers;
}
