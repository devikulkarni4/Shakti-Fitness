// Every workout she can do. The standard one is free and the same for everyone.
// The rest come with Plus. Drafts that need a physiotherapist's review.

import { REST_SECONDS, stepSeconds } from "./workout-clock";
import type { GuidedSet } from "./workout-clock";
import { WORKOUT } from "./workout";

export type RoutineId = "standard" | "kitchen" | "stairs" | "pushPull";
type Routine = { name: string; what: string; free?: boolean; sets: GuidedSet[] };

const twoRounds = (moves: Omit<GuidedSet, "round">[]): GuidedSet[] =>
  ([1, 2] as const).flatMap((round) => moves.map((move) => ({ ...move, round })));

export const ROUTINES: Record<RoutineId, Routine> = {
  standard: { name: "Standard strength", what: "The whole body, five moves", free: true, sets: WORKOUT },
  kitchen: {
    name: "Kitchen strength",
    what: "Lift and carry with bottles or a backpack",
    sets: twoRounds([
      { move: "supportedRow", reps: 12, startsWith: "effort", switchesArms: true },
      { move: "standAndPress", reps: 8, startsWith: "effort" },
      { move: "counterPushUp", reps: 8, startsWith: "return" },
    ]),
  },
  stairs: {
    name: "Stairs and low chairs",
    what: "Legs and balance for getting around",
    sets: twoRounds([
      { move: "chairStand", reps: 10, startsWith: "effort" },
      { move: "heelRaise", reps: 12, startsWith: "effort" },
      { move: "standAndPress", reps: 6, startsWith: "effort" },
    ]),
  },
  pushPull: {
    name: "Strong back and arms",
    what: "Heavy doors, bags and sitting tall",
    sets: twoRounds([
      { move: "counterPushUp", reps: 10, startsWith: "return" },
      { move: "supportedRow", reps: 10, startsWith: "effort", switchesArms: true },
    ]),
  },
};
export const ROUTINE_IDS = Object.keys(ROUTINES) as RoutineId[];

/** How long a workout takes at a steady pace, to the nearest minute. */
export function minutesOf(sets: GuidedSet[]) {
  const seconds = sets.reduce((sum, { reps, switchesArms, rest = REST_SECONDS }, i) => {
    const ready = stepSeconds("ready", "steady") * (switchesArms ? 2 : 1);
    const rep = stepSeconds("effort", "steady") + stepSeconds("hold", "steady") + stepSeconds("return", "steady");
    return sum + ready + reps * rep + (i < sets.length - 1 ? rest : 0);
  }, 0);
  return Math.round(seconds / 60);
}
