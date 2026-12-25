import type { GuidedSet } from "./workout-clock";

type Move = Omit<GuidedSet, "round">;

const MOVES: Move[] = [
  { move: "chairStand", reps: 8, startsWith: "effort" },
  { move: "counterPushUp", reps: 8, startsWith: "return" },
  { move: "supportedRow", reps: 10, startsWith: "effort", switchesSides: true },
  { move: "standAndPress", reps: 6, startsWith: "effort" },
  { move: "heelRaise", reps: 10, startsWith: "effort" },
];

/** The standard workout: two rounds of the five moves. */
export const WORKOUT: GuidedSet[] = ([1, 2] as const).flatMap((round) =>
  MOVES.map((move) => ({ ...move, round })),
);
