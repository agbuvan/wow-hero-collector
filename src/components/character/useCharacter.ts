"use client";

import { useMemo } from "react";
import { useGame } from "@/components/GameProvider";
import { HERO_BY_ID } from "@/content/heroes";
import {
  availableSkillPoints,
  getHeroTree,
  resolveBattleSkills,
  spentSkillPoints,
  totalSkillPoints,
} from "@/game/skillTree";
import { heroDisplayStats } from "@/game/stats";
import { listDuplicates } from "@/game/progress";
import { tierFromGearScore } from "@/game/gear";

export function useCharacter(instanceId: string) {
  const game = useGame();
  const { progress } = game;

  const hero = useMemo(
    () => progress.heroes.find((h) => h.instanceId === instanceId) ?? null,
    [progress.heroes, instanceId],
  );
  const def = hero ? HERO_BY_ID[hero.heroId] : null;
  const stats = hero ? heroDisplayStats(hero, progress.inventory) : null;
  const tier = stats ? tierFromGearScore(stats.gearScore) : "uncommon";
  const dupes = hero ? listDuplicates(progress, hero.instanceId) : [];
  const tree = hero ? getHeroTree(hero.heroId) : null;
  const battleSkills = hero ? resolveBattleSkills(hero) : [];
  const pointsLeft = hero ? availableSkillPoints(hero) : 0;
  const pointsTotal = hero ? totalSkillPoints(hero) : 0;
  const pointsSpent = hero ? spentSkillPoints(hero) : 0;

  return {
    ...game,
    hero,
    def,
    stats,
    tier,
    dupes,
    tree,
    battleSkills,
    pointsLeft,
    pointsTotal,
    pointsSpent,
  };
}
