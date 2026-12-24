// Turns what she has told us into her next workout. Signed in, she gets one
// plan made for her. With Plus it changes after every session. Every change is
// small and stays between the same limits.

import type { Age } from "./good-level";
import type { Plan } from "./plans";
import { ROUTINES } from "./routines";
import type { RoutineId } from "./routines";
import { AREAS, scoreOf } from "./strength-score";
import type { Area, Check } from "./strength-score";
import { clampReps } from "./workout-session";
import type { NextTime } from "./workout-session";
import type { GuidedSet, MoveId } from "./workout-clock";

export type Tuned = { reps: -2 | 0 | 2; rest: 30 | 45 | 60; focus: Area | null };
export const FOCUS_REPS = 2;

type Known = { plan: Plan; routine: RoutineId; tuned: Tuned | null; nextTime: NextTime };

export const focusOf = (check: Check | null, age: Age | null) => (check && age ? (scoreOf(check, age)?.focus ?? null) : null);

/** Her reps for the standard workout before any session feedback. */
export function tunedSets(sets: GuidedSet[], { reps, rest, focus }: Tuned): GuidedSet[] {
  return sets.map((set) => {
    const extra = focus && set.move === AREAS[focus].move ? FOCUS_REPS : 0;
    return { ...set, reps: clampReps(set.reps + reps + extra), rest };
  });
}

export function nextWorkout({ plan, routine, tuned, nextTime }: Known): GuidedSet[] {
  const plus = plan !== "free";
  const { sets } = ROUTINES[plus ? routine : "standard"];
  return (tuned ? tunedSets(sets, tuned) : sets).map((set) => {
    const said = nextTime[set.move];
    if (!said) return set;
    // An easier version after pain is safety, so it is never part of the price.
    const easier = said.easier || undefined;
    return plus ? { ...set, reps: clampReps(set.reps + said.change), easier } : { ...set, easier };
  });
}

/** "Easy" today becomes two more next time, on top of what she already carries. */
export function remember(before: NextTime, today: NextTime): NextTime {
  const after = { ...before };
  for (const [move, said] of Object.entries(today) as [MoveId, NonNullable<NextTime[MoveId]>][]) {
    const change = (before[move]?.change ?? 0) + said.change;
    after[move] = { change: Math.max(-4, Math.min(4, change)), easier: said.easier };
  }
  return after;
}
