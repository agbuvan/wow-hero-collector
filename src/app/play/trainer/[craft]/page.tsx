"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { useGame } from "@/components/GameProvider";
import { ITEM_BY_ID } from "@/content/items";
import { isTrainerRecipe, trainerRecipes } from "@/content/recipes";
import {
  CRAFT_TRAINERS,
  CRAFT_TRAINER_BY_ID,
  isCraftTrainerId,
} from "@/content/trainers";
import {
  canLearnTrainerRecipe,
  recipeUnlocked,
} from "@/game/craft";
import { SLOT_LABEL } from "@/game/gear";
import type { CraftMenuCategory } from "@/game/types";

export default function CraftTrainerPage() {
  const params = useParams<{ craft: string }>();
  const craftParam = params.craft;
  const valid = isCraftTrainerId(craftParam);
  const craft: CraftMenuCategory = valid ? craftParam : "cloth";
  const { progress, learnRecipe } = useGame();
  const [message, setMessage] = useState<string | null>(null);

  const trainer = CRAFT_TRAINER_BY_ID[craft];
  const recipes = useMemo(() => trainerRecipes(craft), [craft]);
  const knownCount = useMemo(
    () => recipes.filter((r) => recipeUnlocked(progress, r)).length,
    [recipes, progress],
  );

  if (!valid) {
    notFound();
  }

  function onLearn(recipeId: string) {
    const result = learnRecipe(recipeId);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    const recipe = recipes.find((r) => r.id === recipeId);
    setMessage(`Learned ${recipe?.name ?? "pattern"}`);
  }

  return (
    <div>
      <p className="eyebrow">Bastion artisan</p>
      <h1 className="page-title">{trainer.title}</h1>
      <p className="page-lead">
        {trainer.name} — sells {trainer.label.toLowerCase()} starter patterns
        for gold. Other craft types have their own trainers. Grind patterns stay
        sealed until they drop.
      </p>
      <p className="muted" style={{ marginTop: "-0.35rem" }}>
        Basics known · {knownCount}/{recipes.length} · purse {progress.gold}g
      </p>

      <div className="forge-tabs" style={{ marginTop: "0.75rem" }}>
        <Link href="/play/trainer" className="lof-btn ghost compact">
          All trainers
        </Link>
        <Link href="/play/forge" className="lof-btn ghost compact">
          Open forge
        </Link>
        {CRAFT_TRAINERS.filter((t) => t.id !== craft).map((t) => (
          <Link
            key={t.id}
            href={`/play/trainer/${t.id}`}
            className="lof-btn ghost compact"
          >
            {t.label}
          </Link>
        ))}
      </div>

      {message && (
        <p className="panel" style={{ marginTop: "0.75rem" }} role="status">
          {message}
        </p>
      )}

      <div className="panel trainer-npc" style={{ marginTop: "1rem" }}>
        <div className="trainer-npc-header">
          <span className="trainer-npc-glyph" aria-hidden>
            {trainer.glyph}
          </span>
          <div>
            <strong>{trainer.name}</strong>
            <p className="muted" style={{ margin: "0.2rem 0 0" }}>
              {trainer.title} · {trainer.blurb}
            </p>
          </div>
        </div>
      </div>

      <div className="stage-list" style={{ marginTop: "1rem" }}>
        {recipes.length === 0 ? (
          <p className="muted">No starter patterns for this craft yet.</p>
        ) : (
          recipes.map((recipe) => {
            const known = recipeUnlocked(progress, recipe);
            const check = canLearnTrainerRecipe(progress, recipe.id);
            const result = ITEM_BY_ID[recipe.itemId];
            const cost = recipe.trainerCost ?? 0;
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
                      <span className="mat-chip-name">Learn</span>
                      <span className="mat-chip-count">{cost}g</span>
                    </span>
                    {isTrainerRecipe(recipe) && (
                      <span className="mat-chip">
                        <span className="mat-chip-name">Craft later</span>
                        <span className="mat-chip-count">{recipe.goldCost}g</span>
                      </span>
                    )}
                  </div>
                </div>
                {known ? (
                  <span className="trainer-known">Known</span>
                ) : (
                  <button
                    type="button"
                    className="lof-btn primary compact"
                    disabled={!check.ok}
                    onClick={() => onLearn(recipe.id)}
                  >
                    Learn · {cost}g
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
