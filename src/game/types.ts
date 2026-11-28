export type Essence = "flame" | "frost" | "nature" | "arcane" | "neutral";
export type FactionId =
  | "ember-pact"
  | "tideborn"
  | "thornveil"
  | "iron-reliquary"
  | "astral-concord";
/** Display tier derived from equipped gear score — not an innate hero trait. */
export type GearTier = "uncommon" | "rare" | "epic" | "legendary";
export type Role = "tank" | "damage" | "support";
export type Row = "front" | "back";
export type Difficulty = "normal" | "hard";

/** Playable class labels (must match HeroDef.className). */
export type HeroClass =
  | "Knight"
  | "Paladin"
  | "Ranger"
  | "Sorceress"
  | "Duelist"
  | "Warlord"
  | "Mystic"
  | "Warden";

export type ArmorWeight = "cloth" | "leather" | "mail" | "plate";
export type WeaponKind =
  | "sword"
  | "mace"
  | "brand"
  | "glaive"
  | "axe"
  | "bow"
  | "staff"
  | "scepter"
  | "rapier"
  | "dagger"
  | "spear"
  | "shield"
  | "buckler"
  | "focus"
  | "orb"
  | "jewelry";

/** Character-pane equipment slots (WoW-style). */
export type EquipSlot =
  | "head"
  | "neck"
  | "shoulders"
  | "back"
  | "chest"
  | "wrists"
  | "hands"
  | "waist"
  | "legs"
  | "feet"
  | "finger1"
  | "finger2"
  | "trinket1"
  | "trinket2"
  | "mainHand"
  | "offHand";

export interface SkillDef {
  id: string;
  name: string;
  description: string;
  cooldown: number;
  power: number;
  /** Multiplier vs basic attack; higher = stronger skill */
  multiplier: number;
  target: "enemy" | "allEnemies" | "allyLowest" | "self" | "allAllies";
  effect?: "heal" | "shield" | "burn" | "slow" | "empower";
}

export type SkillTreeNodeKind = "ability" | "stat" | "enhance" | "mutate";

export interface SkillStatBonus {
  hp?: number;
  atk?: number;
  def?: number;
  spd?: number;
  crit?: number;
}

export interface SkillEnhanceMod {
  targetSkillId: string;
  multiplierDelta?: number;
  powerDelta?: number;
  cooldownDelta?: number;
}

export interface SkillMutateMod {
  targetSkillId: string;
  effect?: SkillDef["effect"];
  target?: SkillDef["target"];
  cooldown?: number;
  namePrefix?: string;
  description?: string;
}

export interface SkillTreeNodeDef {
  id: string;
  name: string;
  blurb: string;
  kind: SkillTreeNodeKind;
  /** Points spent per rank. */
  cost: number;
  /** Max ranks (1 = single unlock; 3 = classic 1/3–3/3). */
  maxRank: number;
  /** Parent node ids — each must have ≥1 rank. */
  requires: string[];
  /** Minimum total points already spent in this tree to unlock. */
  pointsRequired?: number;
  /** Classic grid column (0–3). */
  col: number;
  /** Classic grid row (0 = top). */
  row: number;
  /** Unlock a new battle ability (granted at rank ≥ 1). */
  skillId?: string;
  /** Flat combat stat bonuses (multiplied by rank). */
  statBonus?: SkillStatBonus;
  /** Buff numbers on an existing ability (scaled by rank). */
  enhance?: SkillEnhanceMod;
  /** Change how an ability behaves (applies at rank ≥ 1). */
  mutate?: SkillMutateMod;
}

export interface SkillTreeDef {
  heroId: string;
  title: string;
  /** Flavor columns for the forever tree. */
  columns: [string, string, string, string];
  nodes: SkillTreeNodeDef[];
}

export interface HeroDef {
  id: string;
  name: string;
  title: string;
  /** Display class label (Paladin, Ranger, …) */
  className: string;
  factionId: FactionId;
  essence: Essence;
  role: Role;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  skills: [string, string];
  /** CSS accent for portrait tile */
  accent: string;
  glyph: string;
  /** Public path to glam portrait art */
  portrait: string;
  /** Short collectible flavor line */
  quote?: string;
}

export interface ItemDef {
  id: string;
  name: string;
  slot: EquipSlot;
  /** Power contributed to gear score when equipped */
  power: number;
  /** Armor category when relevant (head/chest/etc.). */
  armorWeight?: ArmorWeight;
  /** Weapon / off-hand kind when relevant. */
  weaponKind?: WeaponKind;
  /** Classes allowed to equip this piece. */
  allowedClasses: HeroClass[];
}

export interface OwnedItem {
  instanceId: string;
  itemId: string;
  /** Enchant ranks applied at the forge (0–MAX_ENCHANT_LEVEL). */
  enchantLevel?: number;
}

export type MaterialKind = "cloth" | "ore" | "leather" | "herb" | "essence";

/** Stackable crafting material farmed in forever leveling zones. */
export interface MaterialDef {
  id: string;
  name: string;
  kind: MaterialKind;
  tier: number;
  blurb: string;
}

export interface MaterialDropDef {
  materialId: string;
  /** 0–1 chance to roll this drop on victory. */
  chance: number;
  min: number;
  max: number;
}

export interface MaterialGain {
  materialId: string;
  name: string;
  amount: number;
}

export interface FactionDef {
  id: FactionId;
  name: string;
  motto: string;
  color: string;
}

/** Non-hero combatant — unique per zone/dungeon, never a roster clone. */
export interface EnemyDef {
  id: string;
  name: string;
  /** Zone or dungeon this foe belongs to. */
  homeId: string;
  kind: EnemyKind;
  essence: Essence;
  role: Role;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  skills: [string, string];
  accent: string;
  /** Short art key shown when no portrait. */
  glyph: string;
  /** Optional portrait path under /public. */
  portrait?: string;
  /** True for dungeon end-of-pack bosses. */
  boss?: boolean;
}

export type EnemyKind =
  | "beast"
  | "humanoid"
  | "elemental"
  | "undead"
  | "construct"
  | "aberration"
  | "dragonkin";

export interface StageEnemy {
  enemyId: string;
  level: number;
  /** Tuned GS so on-band/undergeared parties feel pressure. */
  gearScore?: number;
  stars?: number;
}

export interface RegionDef {
  id: string;
  name: string;
  blurb: string;
  /** Recommended party level band (classic forever zone). */
  levelMin: number;
  levelMax: number;
  /** Signature crafting mats for this zone. */
  materialIds: string[];
}

export interface StageDef {
  id: string;
  regionId: string;
  regionName: string;
  name: string;
  index: number;
  difficulty: Difficulty;
  enemies: StageEnemy[];
  /** One-time quest clear purse. */
  rewards: { gold: number; xp: number; shards?: number };
  /** Quest story / giver flavor (shown in the accept sheet). */
  flavor: string;
  /** Short objective lines for the accept sheet. */
  objectives: string[];
  /** Prerequisite quest ids that must be cleared first (short chain link). */
  requires: string[];
  /** Short trail label (Mine, Grove, Ruins…). */
  farmTag: string;
  /** One-time crafting material table on quest clear. */
  farmMaterials: MaterialDropDef[];
}

/**
 * Open-world grind node — separate from quests. Repeatable sparse XP/gold/mats.
 * Enemy packs are rolled at fight start (random outdoor hostiles).
 */
export interface GrindSpotDef {
  id: string;
  regionId: string;
  regionName: string;
  name: string;
  blurb: string;
  farmTag: string;
  /** Mid-band level used when rolling random packs. */
  level: number;
  /** Sparse forever-farm XP per victory. */
  farmXp: number;
  farmMaterials: MaterialDropDef[];
}

export type HeroEquipment = Record<EquipSlot, string | null>;

export interface OwnedHero {
  instanceId: string;
  heroId: string;
  level: number;
  /** Ascension stars from consuming duplicate heroes (1–6). */
  stars: number;
  xp: number;
  /** Equipped owned-item instance ids per slot. */
  equipped: HeroEquipment;
  /** Skill-tree ranks: nodeId → current rank (0 omitted). */
  treeRanks: Record<string, number>;
}

export interface TeamSlot {
  instanceId: string | null;
  row: Row;
}

export interface StageProgress {
  stars: number;
  cleared: boolean;
}

export interface DungeonProgress {
  clears: number;
  bestStars: number;
}

export interface PlayerProgress {
  version: number;
  gold: number;
  shards: number;
  heroes: OwnedHero[];
  inventory: OwnedItem[];
  /** Stacked crafting materials: materialId → count. */
  materials: Record<string, number>;
  /**
   * Crafting patterns learned from craft-type trainers or grind drops (recipe ids).
   * Unknown recipes stay sealed at the forge until unlocked.
   */
  knownRecipes: string[];
  team: TeamSlot[];
  stages: Record<string, StageProgress>;
  /** Quest ids accepted into the log (not yet cleared). */
  acceptedQuests: string[];
  /** Relic dungeon clear counters. */
  dungeons: Record<string, DungeonProgress>;
  summonPity: number;
  createdAt: number;
}

/** Hero who gained one or more levels from a victory XP share. */
export interface LevelUpNotice {
  instanceId: string;
  name: string;
  fromLevel: number;
  toLevel: number;
}

/** Breakdown of soft currency / XP from a campaign victory. */
export interface VictoryRewardSummary {
  questClear: boolean;
  questGold: number;
  questXp: number;
  questShards: number;
  killGold: number;
  farmXp: number;
  gold: number;
  xp: number;
  shards: number;
  lootCount: number;
  materials: MaterialGain[];
  /** Item names dropped (dungeon loot labels). */
  lootNames?: string[];
  /** Crafting patterns newly learned this victory. */
  recipesFound?: string[];
  /** Heroes who leveled from this victory's XP. */
  levelUps?: LevelUpNotice[];
  /** True when this was a dungeon clear. */
  dungeon?: boolean;
  dungeonName?: string;
  /** True when this was an open-world grind fight (not a quest). */
  grind?: boolean;
  grindName?: string;
}

export interface DungeonLootEntry {
  itemId: string;
  /** Independent roll chance on victory (0–1). */
  chance: number;
  /** "common" filler, "rare" strong, "bis" signature chase. */
  band: "common" | "rare" | "bis";
}

export interface DungeonDef {
  id: string;
  name: string;
  blurb: string;
  /** Flavor wing / wing label. */
  wing: string;
  /** Recommended average party level. */
  recommendedLevel: number;
  /** Recommended total party gear score (sum of equipped GS). */
  recommendedGearScore: number;
  /** Soft advisory — earlier dungeon clear recommended (never a hard lock). */
  requiresDungeonId?: string;
  enemies: StageEnemy[];
  /** Scarce first-clear purse. */
  firstClear: { gold: number; xp: number; shards?: number };
  /** Tiny forever-farm XP per clear. */
  farmXp: number;
  loot: DungeonLootEntry[];
  /** Optional dungeon-only mat table. */
  materials: MaterialDropDef[];
}

export interface CraftIngredient {
  materialId: string;
  amount: number;
}

/** Forge craft menus — armor weights, weapons, jewelry. */
export type CraftMenuCategory =
  | "cloth"
  | "leather"
  | "mail"
  | "plate"
  | "weapons"
  | "jewelry";

/** Where a recipe pattern can drop while grinding. */
export interface RecipeDropSource {
  /** Forever zone — any stage in this region can drop the pattern. */
  regionId?: string;
  /** Relic dungeon clears can drop the pattern. */
  dungeonId?: string;
}

export interface CraftRecipeDef {
  id: string;
  name: string;
  blurb: string;
  itemId: string;
  /** Gold spent when crafting the item (after the pattern is known). */
  goldCost: number;
  materials: CraftIngredient[];
  /**
   * Gold to learn this pattern from the matching craft-type trainer.
   * Starter/basic recipes use this and keep `drops` empty.
   */
  trainerCost?: number;
  /**
   * Quest / dungeon / farm sources that can teach this pattern.
   * Higher/rarer recipes only — leave empty when `trainerCost` is set.
   */
  drops: RecipeDropSource[];
}

export interface EnchantCostDef {
  /** Enchant rank being applied (1…MAX). */
  rank: number;
  goldCost: number;
  materials: CraftIngredient[];
}

export type BattleSide = "player" | "enemy";

export interface BattleUnit {
  uid: string;
  side: BattleSide;
  /** Player roster hero id; empty string for enemy units. */
  heroId: string;
  /** Enemy content id when side is enemy. */
  enemyId?: string;
  instanceId?: string;
  name: string;
  essence: Essence;
  role: Role;
  row: Row;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  turnMeter: number;
  skillCds: Record<string, number>;
  skillIds: string[];
  /** Resolved skill defs (base + tree enhance/mutate) for this unit. */
  skillDefs: Record<string, SkillDef>;
  alive: boolean;
  accent: string;
  glyph: string;
  /** Resolved portrait path (hero or enemy art key). */
  portrait?: string;
}

export type BattleEvent =
  | { type: "turn"; uid: string; name: string }
  | {
      type: "damage";
      sourceUid: string;
      targetUid: string;
      amount: number;
      skillId: string;
      affinity: "strong" | "weak" | "neutral";
    }
  | {
      type: "heal";
      sourceUid: string;
      targetUid: string;
      amount: number;
      skillId: string;
    }
  | { type: "death"; uid: string; name: string }
  | { type: "victory" }
  | { type: "defeat" }
  | { type: "log"; text: string };

export type EncounterKind = "stage" | "dungeon" | "grind";

export interface BattleState {
  seed: number;
  units: BattleUnit[];
  auto: boolean;
  speed: 1 | 2 | 3;
  tick: number;
  finished: boolean;
  winner: BattleSide | null;
  log: BattleEvent[];
  /** Campaign stage id or dungeon id. */
  stageId: string;
  encounterKind: EncounterKind;
}
