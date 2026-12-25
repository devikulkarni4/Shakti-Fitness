// Turns what she has told us into twelve weeks of workouts, two a week. Week 1
// is free if she turns Plus down. With Plus it all opens, and goes on after week 12, and her answers after each session change
// the reps. Every change is small and stays between the same limits.
// A draft that needs a physiotherapist's review before real use.

import type { Equipment } from "./equipment";
import type { Age } from "./good-level";
import { WEEKLY_GOAL } from "./plans";
import type { Plan } from "./plans";
import { ROUTINES } from "./routines";
import type { RoutineId } from "./routines";
import { AREAS, scoreOf } from "./strength-score";
import type { Area, Check } from "./strength-score";
import { clampReps, MAX_REPS } from "./workout-session";
import type { NextTime } from "./workout-session";
import type { GuidedSet, MoveId, Pace } from "./workout-clock";

export type Activity = "rarely" | "sometimes" | "often";
/** Her own choice of reps and breaks, with Plus. */
export type Tuned = { reps: -2 | 0 | 2; rest: 30 | 45 | 60 };
/** What the plan is built from. */
export type About = {
  activity: Activity | null;
  age: Age | null;
  gear: readonly Equipment[];
  check: Check | null;
  tuned: Tuned | null;
};
type Known = About & { plan: Plan; weekOne: boolean; nextTime: NextTime; /** Workouts of her plan she has done. */ planDone: number; routine: RoutineId | null; short: boolean };

export const PLAN_WEEKS = 12;
const BLOCK_WEEKS = 4;
const FOCUS_REPS = 2;
const STEP_REPS = 2;

/** She tests again at the end of every four weeks. */
export const isRetestWeek = (week: number) => week % BLOCK_WEEKS === 0;
/** Halfway through each part, every move below the limit gets more reps. */
const inSecondHalf = (week: number) => (week - 1) % BLOCK_WEEKS >= BLOCK_WEEKS / 2;
export const repsGoUp = (week: number) => inSecondHalf(week) && !inSecondHalf(week - 1);
export const RETESTS = PLAN_WEEKS / BLOCK_WEEKS;

export const focusOf = (check: Check | null, age: Age | null) => (check && age ? (scoreOf(check, age)?.focus ?? null) : null);

type Block = { weeks: [number, number]; name: string; what: string; pace?: Pace; extra: number };

/** Three parts of four weeks. Each asks a little more than the one before. */
export function blocksFor(gear: readonly Equipment[]): Block[] {
  const last = gear.includes("nothing")
    ? { name: "Go for longer", what: "Slow reps, and more of them", pace: "slow" as const, extra: STEP_REPS }
    : { name: "Add some weight", what: "One step heavier than you started", extra: 0 };
  return [
    { weeks: [1, 4], name: "Find your rhythm", what: "Learn the moves, then add reps", extra: 0 },
    { weeks: [5, 8], name: "Slow it down", what: "The same moves, more control", pace: "slow", extra: 0 },
    { weeks: [9, 12], ...last },
  ];
}

/** At a perfect score, the moves she was tested on start at the most reps. */
function strongMoves(check: Check | null, age: Age | null): MoveId[] {
  const score = check && age && scoreOf(check, age);
  return score && !score.focus ? score.parts.map(({ area }) => AREAS[area].move) : [];
}

/** After week 12, each twelve weeks follow these three parts, built from her latest test. */
export const LATER_BLOCKS: Block[] = [
  { weeks: [13, 16], name: "A new mix", what: "Three different second workouts, in turn", extra: 0 },
  { weeks: [17, 20], name: "Slow the mix down", what: "The same workouts, more control", pace: "slow", extra: 0 },
  { weeks: [21, 24], name: "Finish strong", what: "Slow reps, and more of them", pace: "slow", extra: STEP_REPS },
];
const LATER_ROUTINES: RoutineId[] = ["stairs", "pushPull", "kitchen"];

function blockOf(week: number, gear: readonly Equipment[]) {
  const part = Math.ceil(week / BLOCK_WEEKS) - 1;
  return week <= PLAN_WEEKS ? blocksFor(gear)[part] : LATER_BLOCKS[part % LATER_BLOCKS.length];
}

const FOCUS_ROUTINE: Record<Area, RoutineId> = { legs: "stairs", push: "pushPull", balance: "stairs" };

/** The first workout of a week is the whole body. The second is for her focus, or legs and balance, then for the kitchen. */
const routineOf = (week: number, workout: number, focus: Area | null): RoutineId =>
  workout === 1 ? "standard"
    : week > PLAN_WEEKS ? LATER_ROUTINES[(week - 1) % LATER_ROUTINES.length]
    : week % 2 === 1 ? FOCUS_ROUTINE[focus ?? "legs"] : "kitchen";

/** Someone who is rarely active starts with fewer reps and longer breaks. */
export const startingAt = (activity: Activity | null, week: number): Tuned =>
  activity === "rarely" && week <= BLOCK_WEEKS ? { reps: -2, rest: 60 } : { reps: 0, rest: 30 };

export type Planned = { week: number; workout: number; routine: RoutineId; sets: GuidedSet[]; pace: Pace };

/** One workout of her plan. */
export function plannedWorkout(about: About, week: number, workout: number): Planned {
  const { activity, age, gear, check, tuned } = about;
  const focus = focusOf(check, age);
  const block = blockOf(week, gear);
  const { reps, rest } = tuned ?? startingAt(activity, week);
  const more = reps + block.extra + (inSecondHalf(week) ? STEP_REPS : 0);
  const strong = strongMoves(check, age);
  const routine = routineOf(week, workout, focus);
  const sets = ROUTINES[routine].sets.map((set) => ({
    ...set,
    reps: clampReps((strong.includes(set.move) ? MAX_REPS : set.reps) + more + (focus && set.move === AREAS[focus].move ? FOCUS_REPS : 0)),
    rest,
  }));
  return { week, workout, routine, sets, pace: block.pace ?? (activity === "rarely" && week <= BLOCK_WEEKS ? "slow" : "steady") };
}

/** Without Plus, only week 1 can be open, and only once she has taken it. */
export const planIsOpen = ({ plan, weekOne, planDone }: { plan: Plan; weekOne: boolean; planDone: number }) =>
  plan !== "free" || (weekOne && planDone < WEEKLY_GOAL);

/** The week she is in, from the workouts of her plan she has done. */
export const weekAfter = (planDone: number) => Math.floor(planDone / WEEKLY_GOAL) + 1;

/** With Plus, a retest is due from the start of its week until she does it. */
export function retestDue({ plan, planDone, testedAfter }: { plan: Plan; planDone: number; testedAfter: number }): "thisWeek" | "ready" | null {
  const week = weekAfter(planDone);
  const retestWeek = week - (week % BLOCK_WEEKS);
  if (plan === "free" || weekAfter(testedAfter) >= retestWeek) return null;
  return isRetestWeek(week) ? "thisWeek" : "ready";
}

export type NextWorkout = Pick<Planned, "routine" | "sets" | "pace"> & { week: number | null };

/** The workout she chose in Explore, or the next one in her plan. */
export function nextWorkout(known: Known): NextWorkout {
  const { plan, routine, activity, nextTime, planDone } = known;
  const plus = plan !== "free";
  const followsPlan = routine === null && planIsOpen(known);
  const base: NextWorkout = followsPlan
    ? plannedWorkout(known, weekAfter(planDone), (planDone % WEEKLY_GOAL) + 1)
    : {
        week: null,
        routine: plus && routine ? routine : "standard",
        sets: ROUTINES[plus && routine ? routine : "standard"].sets,
        pace: activity === "rarely" ? "slow" : "steady",
      };
  const planned = known.short ? base.sets.filter(({ round }) => round === 1) : base.sets;
  const sets = planned.map((set) => {
    const said = nextTime[set.move];
    if (!said) return set;
    // An easier version after pain is safety, so it is never part of the price.
    const easier = said.easier || undefined;
    return plus ? { ...set, reps: clampReps(set.reps + said.change), easier } : { ...set, easier };
  });
  return { ...base, sets };
}

/** The next two workouts Plus would open. */
export function lockedWorkouts(known: Known): [NextWorkout, NextWorkout] | undefined {
  if (planIsOpen(known)) return undefined;
  const withPlus = (planDone: number) => nextWorkout({ ...known, plan: "twelveWeeks", routine: null, short: false, planDone });
  return [withPlus(known.planDone), withPlus(known.planDone + 1)];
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
