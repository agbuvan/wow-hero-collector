"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { SlotCell } from "@/components/character/SlotCell";
import { useCharacter } from "@/components/character/useCharacter";
import { GearSlotPicker } from "@/components/GearSlotPicker";
import {
  EQUIP_SLOTS,
  PANE_LEFT,
  PANE_RIGHT,
  PANE_WEAPONS,
  SLOT_LABEL,
  hasBetterGearForSlot,
  slotsWithBetterGear,
} from "@/game/gear";
import type { EquipSlot } from "@/game/types";

export default function CharacterEquipPage() {
  const params = useParams<{ instanceId: string }>();
  const { hero, def, progress, equip } = useCharacter(params.instanceId);
  const [activeSlot, setActiveSlot] = useState<EquipSlot | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerClosing, setPickerClosing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (!hero || !def) return null;

  const filledCount = EQUIP_SLOTS.filter((s) => hero.equipped[s]).length;
  const upgradeSlots = slotsWithBetterGear(progress, hero, def.className);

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
    <section className="char-page char-equip-page">
      <div className="char-equip-head">
        <div>
          <h2 className="char-section-title">Equip</h2>
          <p className="char-section-lead">
            {filledCount}/{EQUIP_SLOTS.length} slots filled · tap any slot to
            change gear
          </p>
        </div>
        {upgradeSlots.length > 0 && (
          <p className="char-equip-hints">
            Easy equip:{" "}
            {upgradeSlots
              .slice(0, 4)
              .map((s) => SLOT_LABEL[s])
              .join(", ")}
            {upgradeSlots.length > 4
              ? ` +${upgradeSlots.length - 4}`
              : ""}
          </p>
        )}
      </div>

      <div className="char-pane char-pane-equip">
        <div className="char-slot-col">
          {PANE_LEFT.map((slot) => (
            <SlotCell
              key={slot}
              slot={slot}
              equippedId={hero.equipped[slot]}
              active={activeSlot === slot && pickerOpen}
              upgradeAvailable={hasBetterGearForSlot(
                progress,
                hero,
                slot,
                def.className,
              )}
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
          <div className="char-weapon-row">
            {PANE_WEAPONS.map((slot) => (
              <SlotCell
                key={slot}
                slot={slot}
                equippedId={hero.equipped[slot]}
                active={activeSlot === slot && pickerOpen}
                upgradeAvailable={hasBetterGearForSlot(
                  progress,
                  hero,
                  slot,
                  def.className,
                )}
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
              active={activeSlot === slot && pickerOpen}
              upgradeAvailable={hasBetterGearForSlot(
                progress,
                hero,
                slot,
                def.className,
              )}
              onSelect={openSlotPicker}
            />
          ))}
        </div>
      </div>

      <p className="muted char-equip-foot">
        {def.className} gear rules apply. Empty pickers mean no free legal
        piece for that slot — try another slot or win more relics.
      </p>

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
