// Every workout she can do. The standard one is free, and its moves are in none of
// the others, which come with Plus. Drafts that need a physiotherapist's review.

import { REST_SECONDS, stepSeconds } from "./workout-clock";
import type { GuidedSet, Pace } from "./workout-clock";
import { WORKOUT } from "./workout";

export type RoutineId = "standard" | "fullBody" | "kitchen" | "stairs" | "pushPull";
type Routine = { name: string; what: string; free?: boolean; sets: GuidedSet[] };

const twoRounds = (moves: Omit<GuidedSet, "round">[]): GuidedSet[] =>
  ([1, 2] as const).flatMap((round) => moves.map((move) => ({ ...move, round })));

export const ROUTINES: Record<RoutineId, Routine> = {
  standard: { name: "Standard strength", what: "The whole body, five moves", free: true, sets: WORKOUT },
  fullBody: {
    name: "Full-body strength",
    what: "Five new moves",
    sets: twoRounds([
      { move: "counterSquat", reps: 8, startsWith: "return" },
      { move: "narrowPushUp", reps: 6, startsWith: "return" },
      { move: "twoArmRow", reps: 10, startsWith: "effort" },
      { move: "hipHinge", reps: 8, startsWith: "return" },
      { move: "kneeLift", reps: 10, startsWith: "effort", switchesSides: true },
    ]),
  },
  kitchen: {
    name: "Kitchen strength",
    what: "Lifting and carrying",
    sets: twoRounds([
      { move: "hipHinge", reps: 10, startsWith: "return" },
      { move: "curl", reps: 10, startsWith: "effort" },
      { move: "standingPress", reps: 8, startsWith: "effort" },
    ]),
  },
  stairs: {
    name: "Stairs and low chairs",
    what: "Legs and balance",
    sets: twoRounds([
      { move: "counterSquat", reps: 10, startsWith: "return" },
      { move: "legLift", reps: 10, startsWith: "effort", switchesSides: true },
      { move: "kneeLift", reps: 10, startsWith: "effort", switchesSides: true },
    ]),
  },
  pushPull: {
    name: "Strong back and arms",
    what: "Doors, bags, sitting tall",
    sets: twoRounds([
      { move: "narrowPushUp", reps: 8, startsWith: "return" },
      { move: "twoArmRow", reps: 10, startsWith: "effort" },
      { move: "kickback", reps: 10, startsWith: "effort" },
    ]),
  },
};
export const ROUTINE_IDS = Object.keys(ROUTINES) as RoutineId[];

/** How long a workout takes, to the nearest minute. */
export function minutesOf(sets: GuidedSet[], pace: Pace = "steady") {
  const seconds = sets.reduce((sum, { reps, switchesSides, rest = REST_SECONDS }, i) => {
    const ready = stepSeconds("ready", pace) * (switchesSides ? 2 : 1);
    const rep = stepSeconds("effort", pace) + stepSeconds("hold", pace) + stepSeconds("return", pace);
    return sum + ready + reps * rep + (i < sets.length - 1 ? rest : 0);
  }, 0);
  return Math.round(seconds / 60);
}
