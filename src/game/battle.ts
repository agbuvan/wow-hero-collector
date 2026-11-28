import { ENEMY_BY_ID, outdoorEnemyGsMult } from "@/content/enemies";
import { HERO_BY_ID } from "@/content/heroes";
import { SKILL_BY_ID } from "@/content/skills";
import { DUNGEON_BY_ID, isDungeonId } from "@/content/dungeons";
import {
  GRIND_BY_ID,
  STAGE_BY_ID,
  isGrindId,
  rollGrindEnemies,
} from "@/content/stages";
import { DEFAULT_TEAM_ROWS } from "@/content/constants";
import { affinityMultiplier } from "./affinity";
import { createRng, hashSeed, type Rng } from "./rng";
import { computeGearScore } from "./gear";
import {
  resolveAllSkillDefs,
  resolveBattleSkills,
  resolveSkillDef,
  resolveTreeStatBonus,
} from "./skillTree";
import { scaleCombatStats, scaledStats } from "./stats";
import type {
  BattleEvent,
  BattleSide,
  BattleState,
  BattleUnit,
  EncounterKind,
  OwnedHero,
  OwnedItem,
  Row,
  SkillDef,
  StageEnemy,
  TeamSlot,
} from "./types";

export function resolveEncounter(
  encounterId: string,
  seed = Date.now(),
): {
  kind: EncounterKind;
  name: string;
  regionName: string;
  enemies: StageEnemy[];
} | null {
  if (isDungeonId(encounterId)) {
    const d = DUNGEON_BY_ID[encounterId]!;
    return {
      kind: "dungeon",
      name: d.name,
      regionName: d.wing,
      enemies: d.enemies,
    };
  }
  if (isGrindId(encounterId)) {
    const g = GRIND_BY_ID[encounterId]!;
    return {
      kind: "grind",
      name: g.name,
      regionName: g.regionName,
      enemies: rollGrindEnemies(g, seed),
    };
  }
  const stage = STAGE_BY_ID[encounterId];
  if (!stage) return null;
  return {
    kind: "stage",
    name: stage.name,
    regionName: stage.regionName,
    enemies: stage.enemies,
  };
}

const TURN_THRESHOLD = 1000;

function cloneState(state: BattleState): BattleState {
  return {
    ...state,
    units: state.units.map((u) => ({
      ...u,
      skillCds: { ...u.skillCds },
      skillDefs: { ...u.skillDefs },
    })),
    log: [...state.log],
  };
}

function attachSkills(
  skillIds: string[],
  preset?: Record<string, SkillDef>,
): { skillIds: string[]; skillDefs: Record<string, SkillDef>; skillCds: Record<string, number> } {
  const skillDefs: Record<string, SkillDef> = { ...(preset ?? {}) };
  for (const sid of skillIds) {
    if (!skillDefs[sid]) {
      const base = SKILL_BY_ID[sid];
      if (base) skillDefs[sid] = { ...base };
    }
  }
  const skillCds: Record<string, number> = {};
  for (const sid of skillIds) skillCds[sid] = 0;
  return { skillIds, skillDefs, skillCds };
}

function makeHeroUnit(opts: {
  uid: string;
  side: BattleSide;
  heroId: string;
  level: number;
  row: Row;
  instanceId?: string;
  gearScore?: number;
  stars?: number;
  skillIds?: string[];
  skillDefs?: Record<string, SkillDef>;
  treeBonus?: ReturnType<typeof resolveTreeStatBonus>;
}): BattleUnit {
  const def = HERO_BY_ID[opts.heroId];
  if (!def) throw new Error(`Unknown hero ${opts.heroId}`);
  const gearScore = opts.gearScore ?? Math.round(opts.level * 15);
  const stars = opts.stars ?? 1;
  const stats = scaledStats(
    opts.heroId,
    opts.level,
    gearScore,
    stars,
    opts.treeBonus ?? {},
  );
  const skillIds = opts.skillIds?.length ? opts.skillIds : [...def.skills];
  const kit = attachSkills(skillIds, opts.skillDefs);
  return {
    uid: opts.uid,
    side: opts.side,
    heroId: opts.heroId,
    instanceId: opts.instanceId,
    name: def.name,
    essence: def.essence,
    role: def.role,
    row: opts.row,
    level: opts.level,
    hp: stats.hp,
    maxHp: stats.hp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    turnMeter: 0,
    ...kit,
    alive: true,
    accent: def.accent,
    glyph: def.glyph,
    portrait: def.portrait,
  };
}

function makeEnemyUnit(opts: {
  uid: string;
  enemyId: string;
  level: number;
  row: Row;
  gearScore?: number;
  stars?: number;
}): BattleUnit {
  const def = ENEMY_BY_ID[opts.enemyId];
  if (!def) throw new Error(`Unknown enemy ${opts.enemyId}`);
  const gearScore =
    opts.gearScore ??
    Math.round(opts.level * outdoorEnemyGsMult(opts.level, false));
  const stars = opts.stars ?? 1;
  const stats = scaleCombatStats(def, opts.level, gearScore, stars);
  const kit = attachSkills([...def.skills]);
  return {
    uid: opts.uid,
    side: "enemy",
    heroId: "",
    enemyId: opts.enemyId,
    name: def.name,
    essence: def.essence,
    role: def.role,
    row: opts.row,
    level: opts.level,
    hp: stats.hp,
    maxHp: stats.hp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    turnMeter: 0,
    ...kit,
    alive: true,
    accent: def.accent,
    glyph: def.glyph,
    portrait: def.portrait,
  };
}

export function createBattle(opts: {
  stageId: string;
  team: TeamSlot[];
  heroes: OwnedHero[];
  inventory?: OwnedItem[];
  seed?: number;
  /**
   * Optional per-hero gear score overrides (keyed by instanceId).
   * Used by headless encounter sims so readiness bands can be scripted
   * without synthesizing a full inventory.
   */
  gearScoreOverrides?: Record<string, number>;
}): BattleState {
  const seed =
    opts.seed ??
    hashSeed(opts.stageId, opts.heroes.map((h) => h.instanceId).join(","), Date.now());
  const encounter = resolveEncounter(opts.stageId, seed);
  if (!encounter) throw new Error(`Unknown encounter ${opts.stageId}`);
  const inventory = opts.inventory ?? [];

  const heroByInstance = Object.fromEntries(
    opts.heroes.map((h) => [h.instanceId, h]),
  );

  const playerUnits: BattleUnit[] = [];
  opts.team.forEach((slot, i) => {
    if (!slot.instanceId) return;
    const owned = heroByInstance[slot.instanceId];
    if (!owned) return;
    const override = opts.gearScoreOverrides?.[owned.instanceId];
    playerUnits.push(
      makeHeroUnit({
        uid: `p-${i}-${owned.instanceId}`,
        side: "player",
        heroId: owned.heroId,
        level: owned.level,
        row: slot.row,
        instanceId: owned.instanceId,
        gearScore:
          override !== undefined
            ? override
            : computeGearScore(owned, inventory),
        stars: owned.stars,
        skillIds: resolveBattleSkills(owned),
        skillDefs: resolveAllSkillDefs(owned),
        treeBonus: resolveTreeStatBonus(owned),
      }),
    );
  });

  if (playerUnits.length === 0) {
    throw new Error("No heroes in team");
  }

  // Fallback GS if content omitted it — outdoor ~L×20, dungeon hotter.
  const enemyGsMult = encounter.kind === "dungeon" ? 26 : 20;
  const enemyUnits = encounter.enemies.map((e, i) =>
    makeEnemyUnit({
      uid: `e-${i}-${e.enemyId}`,
      enemyId: e.enemyId,
      level: e.level,
      row: (DEFAULT_TEAM_ROWS[i] ?? "back") as Row,
      gearScore: e.gearScore ?? Math.round(e.level * enemyGsMult),
      stars: e.stars ?? 1,
    }),
  );

  return {
    seed,
    units: [...playerUnits, ...enemyUnits],
    auto: true,
    speed: 1,
    tick: 0,
    finished: false,
    winner: null,
    log: [
      {
        type: "log",
        text:
          encounter.kind === "dungeon"
            ? `Dungeon delve — ${encounter.name}`
            : encounter.kind === "grind"
              ? `Open wilds — ${encounter.name}`
              : `Battle begins — ${encounter.name}`,
      },
    ],
    stageId: opts.stageId,
    encounterKind: encounter.kind,
  };
}

function living(units: BattleUnit[], side?: BattleSide) {
  return units.filter((u) => u.alive && (side ? u.side === side : true));
}

function checkEnd(state: BattleState): BattleState {
  const players = living(state.units, "player");
  const enemies = living(state.units, "enemy");
  if (enemies.length === 0) {
    return {
      ...state,
      finished: true,
      winner: "player",
      log: [...state.log, { type: "victory" }],
    };
  }
  if (players.length === 0) {
    return {
      ...state,
      finished: true,
      winner: "enemy",
      log: [...state.log, { type: "defeat" }],
    };
  }
  return state;
}

function unitSkill(actor: BattleUnit, skillId: string): SkillDef | null {
  return actor.skillDefs[skillId] ?? resolveSkillDef(null, skillId);
}

function pickTarget(
  actor: BattleUnit,
  skillId: string,
  units: BattleUnit[],
  rng: Rng,
): BattleUnit[] {
  const skill = unitSkill(actor, skillId);
  if (!skill) return [];
  const foes = living(units, actor.side === "player" ? "enemy" : "player");
  const allies = living(units, actor.side);

  switch (skill.target) {
    case "enemy": {
      // Prefer front row if any alive
      const front = foes.filter((f) => f.row === "front");
      const pool = front.length ? front : foes;
      return pool.length ? [rng.pick(pool)] : [];
    }
    case "allEnemies":
      return foes;
    case "allyLowest": {
      if (!allies.length) return [];
      return [
        allies.reduce((a, b) => (a.hp / a.maxHp <= b.hp / b.maxHp ? a : b)),
      ];
    }
    case "self":
      return [actor];
    case "allAllies":
      return allies;
    default:
      return [];
  }
}

function readySkill(unit: BattleUnit): string | null {
  // Prefer non-basic (index 1+) if off CD
  for (let i = unit.skillIds.length - 1; i >= 0; i--) {
    const id = unit.skillIds[i]!;
    if ((unit.skillCds[id] ?? 0) <= 0) {
      const skill = unitSkill(unit, id);
      if (skill && skill.cooldown > 0) return id;
    }
  }
  // Basic
  const basic = unit.skillIds[0];
  if (basic && (unit.skillCds[basic] ?? 0) <= 0) return basic;
  return unit.skillIds[0] ?? null;
}

function applySkill(
  state: BattleState,
  actorUid: string,
  skillId: string,
  rng: Rng,
  forcedTargets?: string[],
): BattleState {
  let next = cloneState(state);
  const actor = next.units.find((u) => u.uid === actorUid);
  if (!actor || !actor.alive || next.finished) return state;
  const skill = unitSkill(actor, skillId);
  if (!skill) return state;
  if ((actor.skillCds[skillId] ?? 0) > 0) return state;

  const events: BattleEvent[] = [
    { type: "turn", uid: actor.uid, name: actor.name },
  ];

  let targets = pickTarget(actor, skillId, next.units, rng);
  if (forcedTargets?.length) {
    targets = next.units.filter(
      (u) => forcedTargets.includes(u.uid) && u.alive,
    );
  }
  if (!targets.length) return state;

  for (const target of targets) {
    if (skill.effect === "heal") {
      const amount = Math.round(
        actor.atk * skill.multiplier * skill.power * 0.9,
      );
      const healed = Math.min(target.maxHp - target.hp, amount);
      target.hp += healed;
      events.push({
        type: "heal",
        sourceUid: actor.uid,
        targetUid: target.uid,
        amount: healed,
        skillId,
      });
      continue;
    }

    if (skill.effect === "shield" && target.uid === actor.uid && skill.target === "self") {
      const amount = Math.round(actor.maxHp * 0.12);
      target.hp = Math.min(target.maxHp, target.hp + amount);
      events.push({
        type: "heal",
        sourceUid: actor.uid,
        targetUid: target.uid,
        amount,
        skillId,
      });
      // also continue to damage if target is enemy — for self-only shield skills stop
      if (skill.target === "self") continue;
    }

    const { mult, tag } = affinityMultiplier(actor.essence, target.essence);
    // Multiplicative mitigation: when ATK≈DEF, basic hits deal ~ATK.
    // Old `atk/(def*0.35)` produced ~5 dmg vs 1k HP and fights never ended.
    const raw =
      (actor.atk * skill.multiplier * skill.power * 2 * actor.atk) /
      Math.max(1, actor.atk + target.def);
    const variance = 0.9 + rng.next() * 0.2;
    let amount = Math.max(1, Math.round(raw * mult * variance));

    if (skill.effect === "shield" && target.side === actor.side) {
      // already handled
    }

    target.hp -= amount;
    events.push({
      type: "damage",
      sourceUid: actor.uid,
      targetUid: target.uid,
      amount,
      skillId,
      affinity: tag,
    });

    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      events.push({ type: "death", uid: target.uid, name: target.name });
    }
  }

  // Apply CD
  actor.skillCds[skillId] = skill.cooldown;
  // Tick down other CDs slightly for the actor's unused skills? No — tick on turns globally below
  actor.turnMeter = 0;

  // Global CD tick for this actor's other skills
  for (const sid of actor.skillIds) {
    if (sid === skillId) continue;
    if (actor.skillCds[sid]! > 0) actor.skillCds[sid]! -= 1;
  }

  next.log = [...next.log, ...events].slice(-80);
  next = checkEnd(next);
  return next;
}

/** Advance until someone acts, then auto-cast if auto is on. Returns new state. */
export function battleTick(state: BattleState): BattleState {
  if (state.finished) return state;
  let next = cloneState(state);
  const rng = createRng(hashSeed(next.seed, next.tick, "tick"));

  // Fill turn meters
  let guard = 0;
  while (guard++ < 500) {
    for (const u of next.units) {
      if (!u.alive) continue;
      u.turnMeter += u.spd;
    }
    const ready = living(next.units)
      .filter((u) => u.turnMeter >= TURN_THRESHOLD)
      .sort((a, b) => b.turnMeter - a.turnMeter || b.spd - a.spd);
    if (ready.length) {
      const actor = ready[0]!;
      next.tick += 1;

      if (actor.side === "enemy" || next.auto) {
        const skillId = readySkill(actor);
        if (!skillId) {
          actor.turnMeter = 0;
          return next;
        }
        return applySkill(next, actor.uid, skillId, rng);
      }

      // Manual mode: wait for player cast — only pause on player turns
      // Keep turn meter at threshold so UI knows who is ready
      actor.turnMeter = TURN_THRESHOLD;
      const waitEvent: BattleEvent = {
        type: "log",
        text: `${actor.name} is ready — tap a skill`,
      };
      return {
        ...next,
        log: [...next.log, waitEvent].slice(-80),
      };
    }
  }
  return next;
}

export function castPlayerSkill(
  state: BattleState,
  actorUid: string,
  skillId: string,
  targetUid?: string,
): BattleState {
  if (state.finished) return state;
  const actor = state.units.find((u) => u.uid === actorUid);
  if (!actor || actor.side !== "player" || !actor.alive) return state;
  if (actor.turnMeter < TURN_THRESHOLD) return state;
  const rng = createRng(hashSeed(state.seed, state.tick, skillId, actorUid));
  return applySkill(
    state,
    actorUid,
    skillId,
    rng,
    targetUid ? [targetUid] : undefined,
  );
}

export function setBattleAuto(state: BattleState, auto: boolean): BattleState {
  return { ...state, auto };
}

export function setBattleSpeed(
  state: BattleState,
  speed: 1 | 2 | 3,
): BattleState {
  return { ...state, speed };
}

export function getReadyPlayer(state: BattleState): BattleUnit | null {
  if (state.finished || state.auto) return null;
  return (
    living(state.units, "player").find((u) => u.turnMeter >= TURN_THRESHOLD) ??
    null
  );
}

export function unitByUid(state: BattleState, uid: string) {
  return state.units.find((u) => u.uid === uid);
}
