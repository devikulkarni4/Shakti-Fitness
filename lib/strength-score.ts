// The strength check and its score. A draft that needs a physiotherapist's
// review: it is her own starting point, never a comparison with anyone.

import type { GuidedSet, MoveId } from "./workout-clock";
import { WORKOUT } from "./workout";

export type Area = "legs" | "push" | "balance";

/** What she did in each part. Null means she skipped it. */
export type Check = Record<Area, number | null>;

type AreaInfo = {
  name: string;
  /** Reaching this scores 100. */
  full: number;
  /** The move that gets extra reps when this is her focus. */
  move: MoveId;
};

export const AREAS: Record<Area, AreaInfo> = {
  legs: { name: "Legs", full: 20, move: "chairStand" },
  push: { name: "Pushing", full: 20, move: "counterPushUp" },
  balance: { name: "Balance", full: 30, move: "heelRaise" },
};
const ORDER: Area[] = ["legs", "push", "balance"];

export const FOCUS_REPS = 2;
export const SAMPLE_CHECK: Check = { legs: 11, push: 8, balance: 18 };

/** A made-up fourth week, starting from her own first check. Labeled a sample on screen. */
export function sampleWeekFour(check: Check): Check {
  const gains: Record<Area, number> = { legs: 3, push: 4, balance: 6 };
  const later = (area: Area) => {
    const did = check[area];
    return did === null ? null : Math.max(did, Math.min(AREAS[area].full, did + gains[area]));
  };
  return { legs: later("legs"), push: later("push"), balance: later("balance") };
}

export type Score = {
  total: number;
  parts: { area: Area; did: number; score: number }[];
  focus: Area;
  /** Only when one part really stands out from the lowest. */
  strongest: Area | null;
};

/** Her score from the parts she did, or null if she skipped them all. */
export function scoreOf(check: Check): Score | null {
  const parts = ORDER.flatMap((area) => {
    const did = check[area];
    if (did === null) return [];
    return [{ area, did, score: Math.min(100, Math.round((did / AREAS[area].full) * 100)) }];
  });
  if (parts.length === 0) return null;
  const lowest = parts.reduce((a, b) => (b.score < a.score ? b : a));
  const highest = parts.reduce((a, b) => (b.score > a.score ? b : a));
  return {
    total: Math.round(parts.reduce((sum, { score }) => sum + score, 0) / parts.length),
    parts,
    focus: lowest.area,
    strongest: highest.score > lowest.score ? highest.area : null,
  };
}

/** The standard workout, with extra reps for her focus area. */
export function workoutFor(check: Check | null): GuidedSet[] {
  const focus = check && scoreOf(check)?.focus;
  if (!focus) return WORKOUT;
  return WORKOUT.map((set) =>
    set.move === AREAS[focus].move ? { ...set, reps: set.reps + FOCUS_REPS } : set,
  );
}
