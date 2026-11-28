"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ITEM_BY_ID } from "@/content/items";
import {
  SLOT_LABEL,
  equippedSlotPower,
  freeItemsForSlot,
  itemByInstance,
  ownedItemPower,
} from "@/game/gear";
import type { EquipSlot, OwnedHero, PlayerProgress } from "@/game/types";

export function GearSlotPicker({
  slot,
  hero,
  className,
  progress,
  closing,
  onClose,
  onEquip,
  onUnequip,
}: {
  slot: EquipSlot;
  hero: OwnedHero;
  className: string;
  progress: PlayerProgress;
  closing?: boolean;
  onClose: () => void;
  onEquip: (itemInstanceId: string, itemName: string) => void;
  onUnequip: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const worn = itemByInstance(progress.inventory, hero.equipped[slot]);
  const wornDef = worn ? ITEM_BY_ID[worn.itemId] : null;
  const currentPower = equippedSlotPower(hero, progress.inventory, slot);
  const legal = freeItemsForSlot(progress, slot, className);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      className={`gear-picker-modal${closing ? " is-closing" : " is-open"}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gear-picker-title"
    >
      <button
        type="button"
        className="gear-picker-backdrop"
        aria-label="Close gear picker"
        onClick={onClose}
      />
      <div className="gear-picker-panel">
        <div className="gear-picker-top">
          <div>
            <p className="eyebrow">Gear picker</p>
            <h2 id="gear-picker-title" className="gear-picker-title">
              {SLOT_LABEL[slot]}
            </h2>
            <p className="muted gear-picker-lead">
              {className}-legal relics only. Select one to equip.
            </p>
          </div>
          <button type="button" className="lof-btn ghost" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="gear-picker-current">
          <span className="eyebrow">Currently equipped</span>
          {wornDef && worn ? (
            <p>
              <strong>
                {wornDef.name}
                {(worn.enchantLevel ?? 0) > 0
                  ? ` +${worn.enchantLevel}`
                  : ""}
              </strong>
              <span className="muted"> · +{ownedItemPower(worn)} GS</span>
            </p>
          ) : (
            <p className="muted">Empty slot</p>
          )}
          {worn && (
            <button
              type="button"
              className="lof-btn compact"
              onClick={onUnequip}
            >
              Unequip
            </button>
          )}
        </div>

        <div className="gear-picker-list-wrap">
          <p className="eyebrow">Available inventory</p>
          {legal.length === 0 ? (
            <div className="gear-picker-empty-block">
              <p className="muted gear-picker-empty">
                No free {SLOT_LABEL[slot].toLowerCase()} pieces this class can
                wear right now.
              </p>
              <p className="muted gear-picker-empty">
                Close and tap another slot on the character, or win stages /
                summon for more relics.
              </p>
              <button
                type="button"
                className="lof-btn"
                onClick={onClose}
              >
                Back to character
              </button>
            </div>
          ) : (
            <ul className="gear-picker-list">
              {legal.map((it) => {
                const d = ITEM_BY_ID[it.itemId];
                if (!d) return null;
                const rank = it.enchantLevel ?? 0;
                const power = ownedItemPower(it);
                const isUpgrade = power > currentPower;
                return (
                  <li key={it.instanceId}>
                    <button
                      type="button"
                      className={[
                        "gear-picker-item",
                        isUpgrade ? "is-upgrade" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => onEquip(it.instanceId, d.name)}
                    >
                      <span className="gear-picker-item-name">
                        {d.name}
                        {rank > 0 ? ` +${rank}` : ""}
                        {isUpgrade ? (
                          <span className="gear-picker-upgrade-tag">
                            {" "}
                            Easy equip
                          </span>
                        ) : null}
                      </span>
                      <span className="gear-picker-item-meta">
                        +{power} GS
                        {d.armorWeight ? ` · ${d.armorWeight}` : ""}
                        {d.weaponKind ? ` · ${d.weaponKind}` : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
