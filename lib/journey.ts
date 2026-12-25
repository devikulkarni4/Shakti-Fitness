// What she has told us so far. It stays in this browser tab and is gone when
// she closes it. Nothing is sent anywhere.

import { useMemo, useSyncExternalStore } from "react";
import type { Track } from "./coach";
import type { Equipment } from "./equipment";
import type { Age } from "./good-level";
import type { Activity, Tuned } from "./plan";
import { freeLimits } from "./plans";
import type { Plan } from "./plans";
import type { RoutineId } from "./routines";
import { scoreOf } from "./strength-score";
import type { Check } from "./strength-score";
import type { NextTime } from "./workout-session";

export type Journey = {
  activity: Activity | null;
  age: Age | null;
  /** She said none of the health statements are true, or that she understands to ask her doctor first. The statements are not kept. */
  cleared: boolean;
  signedIn: boolean;
  /** She said no to logging in. She can look at the plans, and starting a workout asks again. */
  guest: boolean;
  /** She started week 1 of her plan free. */
  weekOne: boolean;
  /** Her own reps and breaks, with Plus. Null follows the plan. */
  tuned: Tuned | null;
  nextTime: NextTime;
  /** A workout she picked in Explore. Null follows her plan. */
  routine: RoutineId | null;
  /** One round instead of two, for a busy day or after time away. Free for everyone. */
  short: boolean;
  track: Track;
  /** Everything she has to lift. Empty until she answers. */
  gear: Equipment[];
  check: Check | null;
  /** Her test before this one, never a sample. */
  lastCheck: Check | null;
  /** True when a reviewer loaded the sample result. */
  sample: boolean;
  plan: Plan;
  /** The day Plus renews, or ends if she canceled. Nothing really renews in this demo. */
  plusUntil: string | null;
  canceled: boolean;
  /** Guided workouts finished since she opened this tab. */
  workoutsDone: number;
  /** The days she finished them, as dayKey writes them. */
  doneOn: string[];
  /** The ones that were part of her plan. Free workouts after week 1 never use up weeks she has not opened. */
  planDone: number;
  /** The weekday she picked for her next workout. */
  nextDay: string | null;
  /** How much of her plan she had done when she last took the test. */
  testedAfter: number;
  sound: boolean;
  /** Reviewers can run the workout, the test and the demos four times faster. */
  speed: 1 | 4;
};

const KEY = "shakti";
const START: Journey = {
  activity: null, age: null, cleared: false, signedIn: false, guest: false, weekOne: false, tuned: null, nextTime: {},
  routine: null, short: false, track: "music",
  gear: [], check: null, lastCheck: null, sample: false, plan: "free", plusUntil: null, canceled: false, workoutsDone: 0, doneOn: [], planDone: 0, nextDay: null, testedAfter: 0, speed: 1, sound: true,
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

/** Forgets everything but the speed, which is the reviewer's choice and not hers. */
export const restartJourney = () => updateJourney({ ...START, speed: JSON.parse(read()).speed ?? START.speed });

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Her score and what is left of the free plan. */
export function standing({ age, check, plan, workoutsDone }: Journey) {
  const score = check && age && scoreOf(check, age);
  return { score, ...freeLimits({ plan, workoutsDone, hasScore: Boolean(score) }) };
}

/** The questions, and the safety ones above all, come before her first move. */
export const testPath = ({ age, cleared, gear }: Journey) => (!age ? "/about" : cleared ? (gear.length > 0 ? "/check" : "/setup") : "/health");
export const workoutPath = (journey: Journey) => (journey.age && journey.cleared ? "/workout" : testPath(journey));
/** Where the questions lead once she has answered them all. */
export const afterQuestions = ({ check }: Journey) => (check ? "/score" : "/check");
export const followPlan = () => updateJourney({ routine: null, short: false });
export const followPlanShort = () => updateJourney({ routine: null, short: true });

/** Null until the page has loaded in her browser. */
export function useJourney(): Journey | null {
  const text = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => text && { ...START, ...JSON.parse(text) }, [text]);
}
