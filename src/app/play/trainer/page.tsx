"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import { ITEM_BY_ID } from "@/content/items";
import {
  isTrainerRecipe,
  trainerRecipes,
} from "@/content/recipes";
import {
  canLearnTrainerRecipe,
  recipeUnlocked,
} from "@/game/craft";
import { SLOT_LABEL } from "@/game/gear";

export default function TrainerPage() {
  const { progress, learnRecipe } = useGame();
  const [message, setMessage] = useState<string | null>(null);

  const recipes = useMemo(() => trainerRecipes(), []);
  const knownCount = useMemo(
    () => recipes.filter((r) => recipeUnlocked(progress, r)).length,
    [recipes, progress],
  );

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
      <h1 className="page-title">Craft Trainer</h1>
      <p className="page-lead">
        Maestra Quill — sells starter and basic forge patterns for gold. Higher
        and rarer patterns still drop while grinding zones and dungeons.
      </p>
      <p className="muted" style={{ marginTop: "-0.35rem" }}>
        Basics known · {knownCount}/{recipes.length} · purse {progress.gold}g
      </p>

      <div className="forge-tabs" style={{ marginTop: "0.75rem" }}>
        <Link href="/play/forge" className="lof-btn ghost compact">
          Open forge
        </Link>
        <Link href="/play/campaign" className="lof-btn ghost compact">
          Farm zones
        </Link>
      </div>

      {message && (
        <p className="panel" style={{ marginTop: "0.75rem" }} role="status">
          {message}
        </p>
      )}

      <div className="panel trainer-npc" style={{ marginTop: "1rem" }}>
        <div className="trainer-npc-header">
          <span className="trainer-npc-glyph" aria-hidden>
            ✦
          </span>
          <div>
            <strong>Maestra Quill</strong>
            <p className="muted" style={{ margin: "0.2rem 0 0" }}>
              Pattern vendor · cloth, leather, mail, and jewelry basics
            </p>
          </div>
        </div>
      </div>

      <div className="stage-list" style={{ marginTop: "1rem" }}>
        {recipes.map((recipe) => {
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
        })}
      </div>
    </div>
  );
}
