"use client";

import { useGame } from "@/components/GameProvider";
import { ITEM_BY_ID } from "@/content/items";
import { SLOT_LABEL, itemByInstance, ownedItemPower } from "@/game/gear";
import type { EquipSlot } from "@/game/types";

export function SlotCell({
  slot,
  equippedId,
  active,
  upgradeAvailable,
  onSelect,
}: {
  slot: EquipSlot;
  equippedId: string | null;
  active: boolean;
  upgradeAvailable?: boolean;
  onSelect: (slot: EquipSlot) => void;
}) {
  const { progress } = useGame();
  const worn = itemByInstance(progress.inventory, equippedId);
  const wornDef = worn ? ITEM_BY_ID[worn.itemId] : null;
  const power = worn ? ownedItemPower(worn) : 0;
  const enchant = worn?.enchantLevel ?? 0;
  const label = SLOT_LABEL[slot];

  return (
    <button
      type="button"
      className={[
        "char-slot",
        wornDef ? "filled" : "empty",
        active ? "active" : "",
        upgradeAvailable ? "has-upgrade" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={() => onSelect(slot)}
      aria-label={`${label}${wornDef ? `: ${wornDef.name}` : " empty"}${
        upgradeAvailable ? " — better gear ready" : ""
      }`}
      title={
        wornDef
          ? `${label}: ${wornDef.name}${enchant > 0 ? ` +${enchant}` : ""} (+${power} GS)${
              upgradeAvailable ? " · Better gear in inventory" : ""
            }`
          : `${label}: empty${
              upgradeAvailable ? " · Gear ready to equip" : ""
            }`
      }
    >
      <span className="char-slot-label">{label}</span>
      {wornDef ? (
        <>
          <span className="char-slot-name">
            {wornDef.name}
            {enchant > 0 ? ` +${enchant}` : ""}
          </span>
          <span className="char-slot-power">+{power}</span>
        </>
      ) : (
        <span className="char-slot-placeholder">—</span>
      )}
      {upgradeAvailable && (
        <span className="char-slot-upgrade" aria-hidden>
          ↑
        </span>
      )}
    </button>
  );
}
