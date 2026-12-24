// What she has told us so far. It stays in this browser tab and is gone when
// she closes it. Nothing is sent anywhere.

import { useMemo, useSyncExternalStore } from "react";
import type { Track } from "./coach";
import type { Equipment } from "./equipment";
import type { Age } from "./good-level";
import type { Tuned } from "./plan";
import { freeLimits } from "./plans";
import type { Plan } from "./plans";
import type { RoutineId } from "./routines";
import { scoreOf } from "./strength-score";
import type { Check } from "./strength-score";
import type { NextTime } from "./workout-session";

export type Activity = "rarely" | "sometimes" | "often";

export type Journey = {
  /** What she tapped first: the test, or straight to a workout. */
  start: "test" | "workout";
  activity: Activity | null;
  age: Age | null;
  /** She said none of the health statements are true. The statements are not kept. */
  cleared: boolean;
  signedIn: boolean;
  /** Her one free plan, or her latest one with Plus. */
  tuned: Tuned | null;
  nextTime: NextTime;
  routine: RoutineId;
  track: Track;
  /** Everything she has to lift. */
  gear: Equipment[];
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
const START: Journey = {
  start: "test", activity: null, age: null, cleared: false, signedIn: false, tuned: null, nextTime: {},
  routine: "standard", track: "music",
  gear: ["bottles"], check: null, sample: false, plan: "free", workoutsDone: 0, speed: 1, sound: true,
};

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
export function standing({ age, check, plan, workoutsDone }: Journey) {
  const score = check && age && scoreOf(check, age);
  return { score, ...freeLimits({ plan, workoutsDone, hasScore: Boolean(score) }) };
}

/** The safety questions always come before her first move. */
export const workoutPath = ({ cleared }: Journey) => (cleared ? "/equipment" : "/health");
export const testPath = ({ age, cleared }: Journey) => (!age ? "/about" : cleared ? "/check" : "/health");

/** Null until the page has loaded in her browser. */
export function useJourney(): Journey | null {
  const text = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => text && { ...START, ...JSON.parse(text) }, [text]);
}
