import type { ArmorWeight, HeroClass, WeaponKind } from "@/game/types";

export const HERO_CLASSES: HeroClass[] = [
  "Knight",
  "Paladin",
  "Ranger",
  "Sorceress",
  "Duelist",
  "Warlord",
  "Mystic",
  "Warden",
];

/** Class allow-lists for armor weight and weapon kinds. */
export const CLASS_GEAR_RULES: Record<
  HeroClass,
  { armor: ArmorWeight[]; weapons: WeaponKind[]; offHand: WeaponKind[] }
> = {
  Knight: {
    armor: ["plate", "mail"],
    weapons: ["sword", "mace", "brand"],
    offHand: ["shield"],
  },
  Paladin: {
    armor: ["plate", "mail"],
    weapons: ["sword", "mace", "brand"],
    offHand: ["shield", "focus"],
  },
  Ranger: {
    armor: ["leather", "mail"],
    weapons: ["bow", "dagger"],
    offHand: ["buckler"],
  },
  Sorceress: {
    armor: ["cloth"],
    weapons: ["staff", "scepter"],
    offHand: ["focus", "orb"],
  },
  Duelist: {
    armor: ["leather"],
    weapons: ["rapier", "dagger", "sword"],
    offHand: ["buckler", "dagger"],
  },
  Warlord: {
    armor: ["plate", "mail"],
    weapons: ["glaive", "axe", "sword"],
    offHand: ["shield"],
  },
  Mystic: {
    armor: ["cloth"],
    weapons: ["staff", "scepter"],
    offHand: ["focus", "orb"],
  },
  Warden: {
    armor: ["leather", "mail"],
    weapons: ["spear", "bow"],
    offHand: ["buckler", "focus"],
  },
};

/** Jewelry / cloaks / trinkets — every class. */
export const UNIVERSAL_CLASSES: HeroClass[] = [...HERO_CLASSES];

export function classesForArmor(weight: ArmorWeight): HeroClass[] {
  return HERO_CLASSES.filter((c) => CLASS_GEAR_RULES[c].armor.includes(weight));
}

export function classesForWeapon(kind: WeaponKind): HeroClass[] {
  return HERO_CLASSES.filter(
    (c) =>
      CLASS_GEAR_RULES[c].weapons.includes(kind) ||
      CLASS_GEAR_RULES[c].offHand.includes(kind),
  );
}

export function isHeroClass(value: string): value is HeroClass {
  return (HERO_CLASSES as string[]).includes(value);
}
