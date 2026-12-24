// One workout as she does it: the clock, plus the sets still ahead of her.
// Her own answers are what change the sets.

import { goToSet, setPace, setPaused, startClock } from "./workout-clock";
import type { Clock, GuidedSet, MoveId, Pace } from "./workout-clock";

/** What her answers today mean for the same move next time. */
export type NextTime = Partial<Record<MoveId, { change: number; easier: boolean }>>;

export type Session = {
  clock: Clock;
  sets: GuidedSet[];
  /** Moves she left before finishing one set of them. */
  leftOut: MoveId[];
  nextTime: NextTime;
};
export type Feel = "right" | "joint" | "lowerBack" | "notSure";
export type Effort = "easy" | "justRight" | "tooHard";

const MIN_REPS = 4;
export const MAX_REPS = 12;
export const clampReps = (reps: number) => Math.min(MAX_REPS, Math.max(MIN_REPS, reps));

export const hurtSomewhere = (feel: Feel) => feel === "joint" || feel === "lowerBack";

export function newSession(sets: GuidedSet[], pace?: Pace): Session {
  return { clock: setPaused(startClock(pace), true), sets, leftOut: [], nextTime: {} };
}

/** The moves she finished at least one guided set of, in order. */
export function movesDone({ sets, leftOut }: Session): MoveId[] {
  return [...new Set(sets.map((set) => set.move))].filter((move) => !leftOut.includes(move));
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
  const wanted = clampReps(set.reps + step);
  // An easier version that felt right and easy means the usual one again next time.
  const readyAgain = set.easier && feel === "right" && effort === "easy";
  const usual = sets.find(({ move }) => move === set.move)!.reps;
  return {
    ...session,
    clock: { ...clock, answered: true },
    nextTime: { ...session.nextTime, [set.move]: readyAgain ? { change: 0, easier: false } : { change: wanted - usual, easier: Boolean(set.easier) || hurt } },
    sets: changeNextRound(sets, clock.setIndex, {
      reps: wanted,
      easier: set.easier || hurt,
    }),
  };
}

/** After "This hurts": the same move again, easier, shorter and slow, when she is ready. */
export function tryEasier(session: Session): Session {
  const { clock, sets } = session;
  const index = clock.setIndex;
  const change = { easier: true, reps: clampReps(sets[index].reps - 2) };
  const easierSets = changeNextRound(sets, index, change).map((set, i) =>
    i === index ? { ...set, ...change } : set,
  );
  return {
    ...session,
    clock: setPaused(setPace(goToSet(clock, easierSets, index), "slow"), true),
    sets: easierSets,
    nextTime: { ...session.nextTime, [sets[index].move]: { change: -2, easier: true } },
  };
}

/** After "This hurts": leaves this move out of the rest of the workout. */
export function skipMove({ clock, sets, leftOut, nextTime }: Session): Session {
  const index = clock.setIndex;
  const kept = sets.filter((set, i) => i <= index || set.move !== sets[index].move);
  const { move, round, reps } = sets[index];
  const finishedOne = round === 2 || clock.repsDone >= reps;
  return {
    clock: setPaused(goToSet(clock, kept, index + 1), true),
    sets: kept,
    leftOut: finishedOne ? leftOut : [...leftOut, move],
    nextTime: { ...nextTime, [move]: { change: -2, easier: true } },
  };
}
