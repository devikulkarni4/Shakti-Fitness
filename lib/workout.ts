import type { GuidedSet } from "./workout-clock";

const ROUND: GuidedSet[] = [
  { move: "Chair stand", reps: 8, startsWith: "effort" },
  { move: "Counter push-up", reps: 8, startsWith: "return" },
  { move: "Supported row", reps: 10, startsWith: "effort" },
  { move: "Stand and press", reps: 6, startsWith: "effort" },
  { move: "Heel raise", reps: 10, startsWith: "effort" },
];

/** The standard workout: two rounds of the five moves. */
export const WORKOUT: GuidedSet[] = [...ROUND, ...ROUND];
