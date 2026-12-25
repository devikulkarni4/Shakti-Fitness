// The strength test and its score. 100 means she reached the good level for her
// age group on every part. A draft that needs a physiotherapist's review.

import { GOOD } from "./good-level";
import type { Age } from "./good-level";
import type { MoveId } from "./workout-clock";

export type Area = "legs" | "push" | "balance";

/** What she did in each part. Null means she skipped it. */
export type Check = Record<Area, number | null>;

type AreaInfo = {
  name: string;
  /** What she counts, one and many. */
  unit: [string, string];
  /** The same, for a small card. */
  short: string;
  /** The moves that get extra reps when this is her focus. */
  moves: MoveId[];
};

export const AREAS: Record<Area, AreaInfo> = {
  legs: { name: "Legs", unit: ["chair stand", "chair stands"], short: "stands", moves: ["chairStand", "counterSquat"] },
  push: { name: "Pushing", unit: ["wall push-up", "wall push-ups"], short: "push-ups", moves: ["counterPushUp", "narrowPushUp", "standingPress"] },
  balance: { name: "Balance", unit: ["second", "seconds"], short: "seconds", moves: ["heelRaise", "kneeLift"] },
};
const ORDER: Area[] = ["legs", "push", "balance"];

export const counted = (area: Area, did: number) => `${did} ${AREAS[area].unit[did === 1 ? 0 : 1]}`;

/** Her goal as one plain instruction. */
export const goalOf = (area: Area, goal: number) =>
  ({
    legs: `${counted(area, goal)} in 30 seconds`,
    push: `${counted(area, goal)} in a row`,
    balance: `Stand on one leg for ${counted(area, goal)}`,
  })[area];

export const SAMPLE_CHECK: Check = { legs: 10, push: 8, balance: 24 };
export const SAMPLE_AGE: Age = "60s";

/** A made-up fourth week, starting from her own first test. Labeled a sample on screen. */
export function sampleWeekFour(check: Check): Check {
  const later = (did: number | null, gain: number) => did && did + gain;
  return {
    legs: later(check.legs, 3),
    push: later(check.push, 2),
    balance: check.balance === null ? null : Math.min(30, check.balance + 4),
  };
}

export type Part = { area: Area; did: number; good: number; score: number };
export type Score = {
  total: number;
  parts: Part[];
  /** The part furthest from good. Null once every part is there. */
  focus: Area | null;
  /** A small step for her first week: two more, and never past the good level. Null once she is there. */
  weekOneGoal: number | null;
};

/** Her goal some weeks after the first one. It grows by one, or by two seconds of balance, and stops at the good level. */
export function goalAfter({ focus, weekOneGoal, parts }: Score, weeks: number): number | null {
  if (!focus || weekOneGoal === null) return null;
  const { good } = parts.find(({ area }) => area === focus)!;
  return Math.min(good, weekOneGoal + weeks * (focus === "balance" ? 2 : 1));
}

export type Level = "low" | "building" | "good";
/** Halfway to good is our own line, not from a study. Each level has words, so color never stands alone. */
export const levelOf = (score: number): Level => (score >= 100 ? "good" : score >= 50 ? "building" : "low");
export const LEVEL_WORDS: Record<Level, string> = { low: "Low for now", building: "Getting there", good: "Good level" };

/** Her last total, only when both tests had the same parts. Otherwise the two can't be compared. */
export function lastTotal(now: Score, last: Score | null): number | null {
  const partsOf = ({ parts }: Score) => parts.map(({ area }) => area).join();
  return last && partsOf(last) === partsOf(now) ? last.total : null;
}

const BALANCE_STEP = 5;

/** Her score from the parts she did, or null if she skipped them all. */
export function scoreOf(check: Check, age: Age): Score | null {
  const parts = ORDER.flatMap((area) => {
    const did = check[area];
    if (did === null) return [];
    const good = GOOD[age][area];
    return [{ area, did, good, score: Math.min(100, Math.round((did / good) * 100)) }];
  });
  if (parts.length === 0) return null;
  const lowest = parts.reduce((a, b) => (b.score < a.score ? b : a));
  const there = lowest.did >= lowest.good;
  const step = lowest.area === "balance" ? BALANCE_STEP : 2;
  return {
    total: Math.round(parts.reduce((sum, { score }) => sum + score, 0) / parts.length),
    parts,
    focus: there ? null : lowest.area,
    weekOneGoal: there ? null : Math.min(lowest.good, lowest.did + step),
  };
}
