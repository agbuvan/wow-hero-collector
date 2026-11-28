"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import {
  ENCHANT_POWER_PER_RANK,
  MAX_ENCHANT_LEVEL,
} from "@/content/constants";
import { ITEM_BY_ID } from "@/content/items";
import { MATERIAL_BY_ID } from "@/content/materials";
import {
  CRAFT_MENU_CATEGORIES,
  CRAFT_RECIPES,
  ENCHANT_COST_BY_RANK,
  isTrainerRecipe,
  recipesForCategory,
} from "@/content/recipes";
import { CRAFT_TRAINER_BY_ID } from "@/content/trainers";
import { SLOT_LABEL, ownedItemPower } from "@/game/gear";
import {
  canAffordRecipe,
  canEnchantItem,
  materialLabel,
  recipeDropHint,
  recipeUnlocked,
} from "@/game/craft";
import type { CraftMenuCategory } from "@/game/types";

type Tab = "craft" | "enchant";

export default function ForgePage() {
  const { progress, craft, enchant } = useGame();
  const [tab, setTab] = useState<Tab>("craft");
  const [category, setCategory] = useState<CraftMenuCategory>("cloth");
  const [message, setMessage] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const knownCount = progress.knownRecipes?.length ?? 0;

  const categoryRecipes = useMemo(
    () => recipesForCategory(category),
    [category],
  );
  const knownInCategory = useMemo(
    () => categoryRecipes.filter((r) => recipeUnlocked(progress, r)),
    [categoryRecipes, progress],
  );
  const sealedInCategory = useMemo(
    () =>
      categoryRecipes.filter(
        (r) => !recipeUnlocked(progress, r) && !isTrainerRecipe(r),
      ),
    [categoryRecipes, progress],
  );
  const trainerLockedInCategory = useMemo(
    () =>
      categoryRecipes.filter(
        (r) => !recipeUnlocked(progress, r) && isTrainerRecipe(r),
      ),
    [categoryRecipes, progress],
  );

  const categoryCounts = useMemo(() => {
    const known = new Set(progress.knownRecipes ?? []);
    return Object.fromEntries(
      CRAFT_MENU_CATEGORIES.map((c) => {
        const all = recipesForCategory(c.id);
        const have = all.filter((r) => known.has(r.id)).length;
        return [c.id, { have, total: all.length }];
      }),
    ) as Record<CraftMenuCategory, { have: number; total: number }>;
  }, [progress.knownRecipes]);

  const inventorySorted = useMemo(
    () =>
      [...progress.inventory].sort((a, b) => {
        const pa = ownedItemPower(a);
        const pb = ownedItemPower(b);
        return pb - pa;
      }),
    [progress.inventory],
  );

  const selected = inventorySorted.find((i) => i.instanceId === selectedItem);
  const enchantCheck = selected
    ? canEnchantItem(progress, selected.instanceId)
    : null;
  const nextCost =
    selected && enchantCheck?.ok
      ? ENCHANT_COST_BY_RANK[enchantCheck.nextRank]
      : selected
        ? ENCHANT_COST_BY_RANK[(selected.enchantLevel ?? 0) + 1]
        : null;

  function onCraft(recipeId: string) {
    const result = craft(recipeId);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    const recipe = CRAFT_RECIPES.find((r) => r.id === recipeId);
    setMessage(`Crafted ${recipe?.name ?? "item"}`);
  }

  function onEnchant() {
    if (!selected) return;
    const result = enchant(selected.instanceId);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    const def = ITEM_BY_ID[selected.itemId];
    setMessage(
      `Enchanted ${def?.name ?? "item"} to +${(selected.enchantLevel ?? 0) + 1}`,
    );
  }

  return (
    <div>
      <p className="eyebrow">Bastion forge</p>
      <h1 className="page-title">Craft & Enchant</h1>
      <p className="page-lead">
        Buy starter patterns from the matching craft-type trainer for gold.
        Higher and rarer patterns drop from quests, farms, and dungeons — those
        stay sealed until found. Craft menus are split by gear type. Enchanting
        adds +{Math.round(ENCHANT_POWER_PER_RANK * 100)}% power per rank (max +
        {MAX_ENCHANT_LEVEL}). Class restrictions still apply when equipping.
      </p>
      <p className="muted" style={{ marginTop: "-0.35rem" }}>
        Patterns known · {knownCount}/{CRAFT_RECIPES.length}
      </p>

      <div className="forge-tabs" role="tablist" aria-label="Forge mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "craft"}
          className={tab === "craft" ? "lof-btn compact" : "lof-btn ghost compact"}
          onClick={() => setTab("craft")}
        >
          Craft
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "enchant"}
          className={
            tab === "enchant" ? "lof-btn compact" : "lof-btn ghost compact"
          }
          onClick={() => setTab("enchant")}
        >
          Enchant
        </button>
        <Link href="/play/trainer" className="lof-btn ghost compact">
          Trainers
        </Link>
        <Link
          href={`/play/trainer/${category}`}
          className="lof-btn ghost compact"
        >
          {CRAFT_TRAINER_BY_ID[category].label} trainer
        </Link>
        <Link href="/play/campaign" className="lof-btn ghost compact">
          Farm zones
        </Link>
        <Link href="/play/dungeons" className="lof-btn ghost compact">
          Farm dungeons
        </Link>
      </div>

      {message && (
        <p className="panel" style={{ marginTop: "0.75rem" }} role="status">
          {message}
        </p>
      )}

      {tab === "craft" && (
        <>
          <div
            className="forge-category-tabs"
            role="tablist"
            aria-label="Craft by gear type"
          >
            {CRAFT_MENU_CATEGORIES.map((c) => {
              const counts = categoryCounts[c.id];
              const empty = counts.total === 0;
              if (empty) return null;
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={
                    active ? "lof-btn compact" : "lof-btn ghost compact"
                  }
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                  <span className="forge-cat-count">
                    {counts.have}/{counts.total}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="stage-list" style={{ marginTop: "1rem" }}>
            {knownInCategory.length === 0 &&
              sealedInCategory.length === 0 &&
              trainerLockedInCategory.length === 0 && (
              <p className="muted">No patterns in this menu.</p>
            )}

            {knownInCategory.map((recipe) => {
              const afford = canAffordRecipe(progress, recipe.id);
              const result = ITEM_BY_ID[recipe.itemId];
              return (
                <div key={recipe.id} className="panel stage-row forge-row">
                  <div>
                    <strong>{recipe.name}</strong>
                    <p className="muted" style={{ margin: "0.25rem 0" }}>
                      {recipe.blurb}
                      {result
                        ? ` · ${SLOT_LABEL[result.slot]} · ${result.power} power`
                        : ""}
                    </p>
                    <div className="zone-mats">
                      <span className="mat-chip">
                        <span className="mat-chip-name">Gold</span>
                        <span className="mat-chip-count">{recipe.goldCost}</span>
                      </span>
                      {recipe.materials.map((m) => (
                        <span key={m.materialId} className="mat-chip">
                          <span className="mat-chip-name">
                            {materialLabel(m.materialId)}
                          </span>
                          <span className="mat-chip-count">
                            {progress.materials?.[m.materialId] ?? 0}/{m.amount}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="lof-btn primary compact"
                    disabled={!afford.ok}
                    onClick={() => onCraft(recipe.id)}
                  >
                    Craft
                  </button>
                </div>
              );
            })}

            {trainerLockedInCategory.length > 0 && (
              <div className="panel zone-locked">
                <h2 style={{ marginTop: 0 }}>
                  Trainer basics · {trainerLockedInCategory.length}
                </h2>
                <p className="muted" style={{ marginTop: 0 }}>
                  Starter patterns are sold by{" "}
                  {CRAFT_TRAINER_BY_ID[category].name} for gold — not grind
                  drops.
                </p>
                <ul className="forge-locked-list">
                  {trainerLockedInCategory.map((recipe) => (
                    <li key={recipe.id}>
                      <strong>{recipe.name}</strong>
                      <span className="muted">
                        {" "}
                        — {recipe.trainerCost}g at{" "}
                        <Link href={`/play/trainer/${category}`}>
                          {CRAFT_TRAINER_BY_ID[category].name}
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {sealedInCategory.length > 0 && (
              <div className="panel zone-locked">
                <h2 style={{ marginTop: 0 }}>
                  Sealed patterns · {sealedInCategory.length}
                </h2>
                <p className="muted" style={{ marginTop: 0 }}>
                  Names stay hidden until the pattern drops while grinding.
                </p>
                <ul className="forge-locked-list">
                  {sealedInCategory.map((recipe) => (
                    <li key={recipe.id}>
                      <strong>???</strong>
                      <span className="muted">
                        {" "}
                        — {recipeDropHint(recipe)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {knownInCategory.length === 0 &&
              (sealedInCategory.length > 0 ||
                trainerLockedInCategory.length > 0) && (
              <p className="muted">
                No {CRAFT_MENU_CATEGORIES.find((c) => c.id === category)?.label}{" "}
                patterns learned yet — visit{" "}
                {CRAFT_TRAINER_BY_ID[category].name} or keep grinding.
              </p>
            )}
          </div>
        </>
      )}

      {tab === "enchant" && (
        <div className="forge-enchant" style={{ marginTop: "1rem" }}>
          <div className="panel">
            <h2 style={{ marginTop: 0 }}>Choose an item</h2>
            <p className="muted">
              Enchant ranks persist on the item instance. Equipped gear keeps
              its enchant when worn.
            </p>
            <div className="forge-item-list">
              {inventorySorted.length === 0 ? (
                <p className="muted">No items in inventory.</p>
              ) : (
                inventorySorted.map((item) => {
                  const def = ITEM_BY_ID[item.itemId];
                  if (!def) return null;
                  const rank = item.enchantLevel ?? 0;
                  const active = selectedItem === item.instanceId;
                  return (
                    <button
                      key={item.instanceId}
                      type="button"
                      className={
                        active ? "forge-item active" : "forge-item"
                      }
                      onClick={() => setSelectedItem(item.instanceId)}
                    >
                      <span className="forge-item-name">
                        {def.name}
                        {rank > 0 ? ` +${rank}` : ""}
                      </span>
                      <span className="muted">
                        {SLOT_LABEL[def.slot]} · {ownedItemPower(item)} power
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="panel">
            <h2 style={{ marginTop: 0 }}>Enchant</h2>
            {!selected ? (
              <p className="muted">Select an item to see costs.</p>
            ) : (
              <>
                <p>
                  <strong>
                    {ITEM_BY_ID[selected.itemId]?.name}
                    {(selected.enchantLevel ?? 0) > 0
                      ? ` +${selected.enchantLevel}`
                      : ""}
                  </strong>{" "}
                  · {ownedItemPower(selected)} →{" "}
                  {enchantCheck?.ok
                    ? Math.round(
                        (ITEM_BY_ID[selected.itemId]?.power ?? 0) *
                          (1 +
                            enchantCheck.nextRank * ENCHANT_POWER_PER_RANK),
                      )
                    : ownedItemPower(selected)}{" "}
                  power
                </p>
                {(selected.enchantLevel ?? 0) >= MAX_ENCHANT_LEVEL ? (
                  <p className="muted">Max enchant reached.</p>
                ) : nextCost ? (
                  <div className="zone-mats">
                    <span className="mat-chip">
                      <span className="mat-chip-name">Gold</span>
                      <span className="mat-chip-count">{nextCost.goldCost}</span>
                    </span>
                    {nextCost.materials.map((m) => (
                      <span key={m.materialId} className="mat-chip">
                        <span className="mat-chip-name">
                          {MATERIAL_BY_ID[m.materialId]?.name ?? m.materialId}
                        </span>
                        <span className="mat-chip-count">
                          {progress.materials?.[m.materialId] ?? 0}/{m.amount}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : null}
                <button
                  type="button"
                  className="lof-btn primary"
                  style={{ marginTop: "0.75rem" }}
                  disabled={!enchantCheck?.ok}
                  onClick={onEnchant}
                >
                  Enchant +{(selected.enchantLevel ?? 0) + 1}
                </button>
                {enchantCheck && !enchantCheck.ok && (
                  <p className="muted" style={{ marginTop: "0.5rem" }}>
                    {enchantCheck.error}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
