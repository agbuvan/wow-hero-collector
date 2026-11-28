"use client";

import { SAVE_KEY, SAVE_VERSION } from "@/content/constants";
import { createNewProgress, refreshStamina } from "./progress";
import type { PlayerProgress } from "./types";

export function loadProgress(): PlayerProgress {
  if (typeof window === "undefined") return createNewProgress();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createNewProgress();
    const parsed = JSON.parse(raw) as PlayerProgress;
    if (!parsed || parsed.version !== SAVE_VERSION) {
      return createNewProgress();
    }
    return refreshStamina(parsed);
  } catch {
    return createNewProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function resetProgress(): PlayerProgress {
  const fresh = createNewProgress();
  saveProgress(fresh);
  return fresh;
}
