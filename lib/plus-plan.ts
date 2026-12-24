// A sample of what a Plus plan looks like for each focus area. Small steps,
// never past 12 reps. Needs a physiotherapist's review before real use.

import type { Area } from "./strength-score";

type Step = { reps: number; what: string };

export const PLUS_WEEKS = ["Weeks 1-4", "Weeks 5-8", "Weeks 9-12"];

export const PLUS_PLAN: Record<Area, [Step, Step, Step]> = {
  legs: [
    { reps: 10, what: "chair stands" },
    { reps: 12, what: "chair stands" },
    { reps: 8, what: "chair stands, holding a weight" },
  ],
  push: [
    { reps: 10, what: "counter push-ups" },
    { reps: 12, what: "counter push-ups" },
    { reps: 10, what: "counter push-ups, slower" },
  ],
  balance: [
    { reps: 12, what: "heel raises" },
    { reps: 10, what: "heel raises, slower" },
    { reps: 8, what: "heel raises, holding a weight" },
  ],
};
