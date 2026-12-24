// One workout as she does it: the clock, plus the sets still ahead of her.
// Her own answers are what change the sets.

import { goToSet, setPace, setPaused, startClock } from "./workout-clock";
import type { Clock, GuidedSet } from "./workout-clock";

export type Session = { clock: Clock; sets: GuidedSet[] };
export type Feel = "right" | "joint" | "lowerBack" | "notSure";
export type Effort = "easy" | "justRight" | "tooHard";

const MIN_REPS = 4;
const MAX_REPS = 12;
const clampReps = (reps: number) => Math.min(MAX_REPS, Math.max(MIN_REPS, reps));

export const hurtSomewhere = (feel: Feel) => feel === "joint" || feel === "lowerBack";

export function newSession(sets: GuidedSet[]): Session {
  return { clock: setPaused(startClock(), true), sets };
}

/** Changes the same move in the next round, if there is one. */
function changeNextRound(sets: GuidedSet[], index: number, change: Partial<GuidedSet>) {
  return sets.map((set, i) => (i > index && set.move === sets[index].move ? { ...set, ...change } : set));
}

/** Her two answers after a set. Safe to call again if she changes her mind. */
export function answer(session: Session, feel: Feel, effort: Effort): Session {
  const { clock, sets } = session;
  const set = sets[clock.setIndex];
  const hurt = hurtSomewhere(feel);
  const step = effort === "tooHard" ? -2 : effort === "easy" && !hurt ? 2 : 0;
  return {
    clock: { ...clock, answered: true },
    sets: changeNextRound(sets, clock.setIndex, {
      reps: clampReps(set.reps + step),
      easier: set.easier || hurt,
    }),
  };
}

/** After "This hurts": the same move again, easier, shorter and slow, when she is ready. */
export function tryEasier({ clock, sets }: Session): Session {
  const index = clock.setIndex;
  const change = { easier: true, reps: clampReps(sets[index].reps - 2) };
  const easierSets = changeNextRound(sets, index, change).map((set, i) =>
    i === index ? { ...set, ...change } : set,
  );
  return {
    clock: setPaused(setPace(goToSet(clock, easierSets, index), "slow"), true),
    sets: easierSets,
  };
}

/** After "This hurts": leaves this move out of the rest of the workout. */
export function skipMove({ clock, sets }: Session): Session {
  const index = clock.setIndex;
  const kept = sets.filter((set, i) => i <= index || set.move !== sets[index].move);
  return { clock: setPaused(goToSet(clock, kept, index + 1), true), sets: kept };
}
