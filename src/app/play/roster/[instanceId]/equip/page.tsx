"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { SlotCell } from "@/components/character/SlotCell";
import { useCharacter } from "@/components/character/useCharacter";
import { GearSlotPicker } from "@/components/GearSlotPicker";
import {
  PANE_LEFT,
  PANE_RIGHT,
  PANE_WEAPONS,
  SLOT_LABEL,
  freeItemsForSlot,
  itemByInstance,
} from "@/game/gear";
import { ITEM_BY_ID } from "@/content/items";
import type { EquipSlot } from "@/game/types";

export default function CharacterEquipPage() {
  const params = useParams<{ instanceId: string }>();
  const { hero, def, progress, equip } = useCharacter(params.instanceId);
  const [activeSlot, setActiveSlot] = useState<EquipSlot | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerClosing, setPickerClosing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (!hero || !def) return null;

  const freeForActive =
    activeSlot != null
      ? freeItemsForSlot(progress, activeSlot, def.className)
      : [];
  const wornActive =
    activeSlot != null
      ? itemByInstance(progress.inventory, hero.equipped[activeSlot])
      : null;
  const wornActiveDef = wornActive ? ITEM_BY_ID[wornActive.itemId] : null;

  function flash(text: string) {
    setMsg(text);
    window.setTimeout(() => setMsg(null), 2400);
  }

  function openSlotPicker(slot: EquipSlot) {
    setActiveSlot(slot);
    setPickerClosing(false);
    setPickerOpen(true);
  }

  function closeSlotPicker() {
    if (pickerClosing) return;
    setPickerClosing(true);
    window.setTimeout(() => {
      setPickerOpen(false);
      setPickerClosing(false);
    }, 240);
  }

  return (
    <section className="char-page">
      <p className="eyebrow">Loadout</p>
      <h2 className="page-title">Equip</h2>
      <p className="page-lead">
        Tap a paper-doll slot to open the gear picker. Only {def.className}
        -legal relics are listed.
      </p>

      {activeSlot && (
        <p className="char-equip-current">
          Last slot: {SLOT_LABEL[activeSlot]} —{" "}
          {wornActiveDef
            ? `${wornActiveDef.name} (+${wornActiveDef.power} GS)`
            : "empty"}
          {" · "}
          {freeForActive.length} available
        </p>
      )}

      <div className="char-pane">
        <div className="char-slot-col">
          {PANE_LEFT.map((slot) => (
            <SlotCell
              key={slot}
              slot={slot}
              equippedId={hero.equipped[slot]}
              active={activeSlot === slot}
              onSelect={openSlotPicker}
            />
          ))}
        </div>

        <div className="char-portrait-wrap">
          <div
            className="char-portrait"
            style={{ "--hero-accent": def.accent } as CSSProperties}
          >
            <Image
              src={def.portrait}
              alt={def.name}
              fill
              sizes="(max-width: 720px) 70vw, 280px"
              style={{ objectFit: "cover", objectPosition: "center top" }}
              priority
            />
          </div>
          {def.quote && (
            <p className="hero-quote char-quote">“{def.quote}”</p>
          )}
          <div className="char-weapon-row">
            {PANE_WEAPONS.map((slot) => (
              <SlotCell
                key={slot}
                slot={slot}
                equippedId={hero.equipped[slot]}
                active={activeSlot === slot}
                onSelect={openSlotPicker}
              />
            ))}
          </div>
        </div>

        <div className="char-slot-col">
          {PANE_RIGHT.map((slot) => (
            <SlotCell
              key={slot}
              slot={slot}
              equippedId={hero.equipped[slot]}
              active={activeSlot === slot}
              onSelect={openSlotPicker}
            />
          ))}
        </div>
      </div>

      {msg && <p className="idle-toast">{msg}</p>}

      {pickerOpen && activeSlot && (
        <GearSlotPicker
          slot={activeSlot}
          hero={hero}
          className={def.className}
          progress={progress}
          closing={pickerClosing}
          onClose={closeSlotPicker}
          onEquip={(itemInstanceId, itemName) => {
            const res = equip(hero.instanceId, activeSlot, itemInstanceId);
            if (res.error) flash(res.error);
            else {
              flash(`Equipped ${itemName}`);
              closeSlotPicker();
            }
          }}
          onUnequip={() => {
            const res = equip(hero.instanceId, activeSlot, null);
            if (res.error) flash(res.error);
            else {
              flash("Unequipped");
              closeSlotPicker();
            }
          }}
        />
      )}
    </section>
  );
}
