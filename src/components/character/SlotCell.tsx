"use client";

import { useGame } from "@/components/GameProvider";
import { ITEM_BY_ID } from "@/content/items";
import { SLOT_LABEL, itemByInstance } from "@/game/gear";
import type { EquipSlot } from "@/game/types";

export function SlotCell({
  slot,
  equippedId,
  active,
  onSelect,
}: {
  slot: EquipSlot;
  equippedId: string | null;
  active: boolean;
  onSelect: (slot: EquipSlot) => void;
}) {
  const { progress } = useGame();
  const worn = itemByInstance(progress.inventory, equippedId);
  const wornDef = worn ? ITEM_BY_ID[worn.itemId] : null;
  const label = SLOT_LABEL[slot];

  return (
    <button
      type="button"
      className={[
        "char-slot",
        wornDef ? "filled" : "empty",
        active ? "active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={() => onSelect(slot)}
      aria-label={`${label}${wornDef ? `: ${wornDef.name}` : " empty"}`}
      title={
        wornDef
          ? `${label}: ${wornDef.name} (+${wornDef.power} GS)`
          : `${label}: empty`
      }
    >
      <span className="char-slot-label">{label}</span>
      {wornDef ? (
        <>
          <span className="char-slot-name">{wornDef.name}</span>
          <span className="char-slot-power">+{wornDef.power}</span>
        </>
      ) : (
        <span className="char-slot-placeholder">—</span>
      )}
    </button>
  );
}
