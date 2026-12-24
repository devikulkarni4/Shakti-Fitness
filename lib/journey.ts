// What she has told us so far. It stays in this browser tab and is gone when
// she closes it. Nothing is sent anywhere.

import { useMemo, useSyncExternalStore } from "react";
import type { Equipment } from "./equipment";
import { freeLimits } from "./plans";
import type { Plan } from "./plans";
import { scoreOf } from "./strength-score";
import type { Check } from "./strength-score";

export type Journey = {
  equipment: Equipment;
  check: Check | null;
  /** True when a reviewer loaded the sample result. */
  sample: boolean;
  plan: Plan;
  /** Guided workouts finished since she opened this tab. */
  workoutsDone: number;
  sound: boolean;
  /** Reviewers can run the workout four times faster. */
  speed: 1 | 4;
};

const KEY = "shakti";
const START: Journey = { equipment: "bottles", check: null, sample: false, plan: "free", workoutsDone: 0, speed: 1, sound: true };

let saved: string | null = null;
const listeners = new Set<() => void>();

function read(): string {
  if (saved !== null) return saved;
  try {
    saved = sessionStorage.getItem(KEY);
  } catch {
    // Storage is blocked. She keeps her answers until she reloads.
  }
  return (saved ??= JSON.stringify(START));
}

export function updateJourney(change: Partial<Journey>) {
  saved = JSON.stringify({ ...JSON.parse(read()), ...change });
  try {
    sessionStorage.setItem(KEY, saved);
  } catch {
    // As above.
  }
  listeners.forEach((listener) => listener());
}

export const restartJourney = () => updateJourney(START);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Her score and what is left of the free plan. */
export function standing({ check, plan, workoutsDone }: Journey) {
  const score = check && scoreOf(check);
  return { score, ...freeLimits({ plan, workoutsDone, hasScore: score !== null }) };
}

/** Null until the page has loaded in her browser. */
export function useJourney(): Journey | null {
  const text = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => text && { ...START, ...JSON.parse(text) }, [text]);
}
