import { describe, expect, test } from "vitest";
import { lockedWorkouts, nextWorkout, plannedWorkout, remember, retestDue } from "./plan";
import { minutesOf, ROUTINE_IDS, ROUTINES } from "./routines";
import type { GuidedSet } from "./workout-clock";
import { WORKOUT } from "./workout";

const about = {
  activity: "sometimes", age: "60s", gear: ["bottles"], check: { legs: 8, push: 10, balance: 30 }, tuned: null,
} as const;
const her = { ...about, gear: [...about.gear], plan: "free", weekOne: true, nextTime: {}, planDone: 0, routine: null, short: false } as const;
const repsOf = (sets: GuidedSet[], move: string) => sets.find((set) => set.move === move)?.reps;
const total = (sets: GuidedSet[]) => sets.reduce((sum, { reps }) => sum + reps, 0);

describe("her twelve weeks", () => {
  test("her weakest part gets extra reps, and its own second workout", () => {
    expect(repsOf(plannedWorkout(her, 1, 1).sets, "chairStand")).toBe(10);
    expect(plannedWorkout(her, 1, 2).routine).toBe("stairs");
    expect(plannedWorkout({ ...her, check: { legs: 16, push: 4, balance: 30 } }, 1, 2).routine).toBe("pushPull");
  });

  test("a perfect score starts the tested moves at 12, and gently if she is rarely active", () => {
    const strong = { ...her, check: { legs: 29, push: null, balance: 30 } };
    const { sets } = plannedWorkout(strong, 1, 1);
    expect(repsOf(sets, "chairStand")).toBe(12);
    expect(repsOf(sets, "heelRaise")).toBe(12);
    expect(repsOf(sets, "counterPushUp")).toBe(8);
    expect(repsOf(plannedWorkout({ ...strong, activity: "rarely" }, 1, 1).sets, "chairStand")).toBe(10);
  });

  test("someone rarely active starts with fewer reps, longer breaks and a slow pace", () => {
    const { sets, pace } = plannedWorkout({ ...her, activity: "rarely" }, 1, 1);
    expect(repsOf(sets, "counterPushUp")).toBe(6);
    expect(sets.every(({ rest }) => rest === 60)).toBe(true);
    expect(pace).toBe("slow");
  });

  test.each(["bottles", "nothing"] as const)("with %s, each part ends with more reps than it starts, inside the limits", (gear) => {
    for (const activity of ["rarely", "often"] as const) {
      const known = { ...her, activity, gear: [gear] };
      for (const week of [1, 5, 9]) {
        expect(total(plannedWorkout(known, week + 3, 1).sets)).toBeGreaterThan(total(plannedWorkout(known, week, 1).sets));
      }
      for (let week = 1; week <= 12; week++) {
        for (const workout of [1, 2]) {
          const { sets } = plannedWorkout(known, week, workout);
          expect(sets.every(({ reps }) => reps >= 4 && reps <= 12 && reps % 2 === 0)).toBe(true);
        }
      }
    }
  });
});

test.each([
  ["monthly", 5, 0, null],
  ["monthly", 6, 0, "thisWeek"],
  ["monthly", 8, 0, "ready"],
  ["monthly", 6, 6, null],
  ["monthly", 8, 7, null],
  ["monthly", 14, 7, "thisWeek"],
  ["free", 6, 0, null],
] as const)("%s, %i workouts, last tested after %i: retest %s", (plan, planDone, testedAfter, due) => {
  expect(retestDue({ plan, planDone, testedAfter })).toBe(due);
});

describe("after week 12", () => {
  test("the second workout takes turns between all three", () => {
    expect([13, 14, 15].map((week) => plannedWorkout(her, week, 2).routine)).toEqual(["stairs", "pushPull", "kitchen"]);
  });

  test("a new weakest part gets the extra reps, and weeks 25 to 36 follow the same parts", () => {
    const retested = { ...her, check: { legs: 16, push: 4, balance: 30 } };
    expect(repsOf(plannedWorkout(her, 13, 1).sets, "counterPushUp")).toBe(8);
    expect(repsOf(plannedWorkout(retested, 13, 1).sets, "counterPushUp")).toBe(10);
    expect(plannedWorkout(retested, 25, 1).sets).toEqual(plannedWorkout(retested, 13, 1).sets);
    expect(plannedWorkout(her, 21, 1).pace).toBe("slow");
  });
});

describe("her next workout", () => {
  test("free covers both workouts of week 1, then the standard workout", () => {
    expect(nextWorkout(her)).toMatchObject({ week: 1, routine: "standard" });
    expect(nextWorkout({ ...her, planDone: 1 })).toMatchObject({ week: 1, routine: "stairs" });
    expect(nextWorkout({ ...her, planDone: 2 })).toMatchObject({ week: null, routine: "standard", sets: WORKOUT });
  });

  test("until she takes the free week, she gets the standard workout and week 1 waits", () => {
    const undecided = { ...her, weekOne: false };
    expect(nextWorkout(undecided)).toMatchObject({ week: null, sets: WORKOUT });
    expect(lockedWorkouts(undecided)).toMatchObject([{ week: 1, routine: "standard" }, { week: 1, routine: "stairs" }]);
  });

  test("after week 1, Plus would open both workouts of week 2", () => {
    expect(lockedWorkouts({ ...her, planDone: 1 })).toBeUndefined();
    expect(lockedWorkouts({ ...her, planDone: 2 })).toMatchObject([{ week: 2, routine: "standard" }, { week: 2, routine: "kitchen" }]);
  });

  test("Plus goes on to week 2, and on past week 12", () => {
    expect(nextWorkout({ ...her, plan: "monthly", planDone: 2 }).week).toBe(2);
    expect(nextWorkout({ ...her, plan: "monthly", planDone: 24 }).week).toBe(13);
    expect(nextWorkout({ ...her, plan: "monthly", planDone: 99 }).week).toBe(50);
  });

  test("with Plus, what she said last time changes the reps", () => {
    const nextTime = { chairStand: { change: 2, easier: false } };
    expect(repsOf(nextWorkout({ ...her, plan: "monthly", nextTime }).sets, "chairStand")).toBe(12);
    expect(repsOf(nextWorkout({ ...her, nextTime }).sets, "chairStand")).toBe(10);
  });

  test("an easier version after pain is free", () => {
    const { sets } = nextWorkout({ ...her, nextTime: { heelRaise: { change: -2, easier: true } } });
    expect(sets.filter((set) => set.easier).map((set) => set.move)).toEqual(["heelRaise", "heelRaise"]);
  });

  test("the short workout is one round, about 7 minutes, and free", () => {
    const { sets } = nextWorkout({ ...her, short: true });
    expect(sets.map(({ round }) => round)).toEqual([1, 1, 1, 1, 1]);
    expect(minutesOf(sets)).toBe(7);
  });

  test("choosing a paid workout needs Plus", () => {
    expect(nextWorkout({ ...her, routine: "kitchen" }).sets).toEqual(WORKOUT);
    expect(nextWorkout({ ...her, plan: "monthly", routine: "kitchen" }).sets).toEqual(ROUTINES.kitchen.sets);
  });

  test("however often she says easy, no set goes past 12 reps, and arms still get the same", () => {
    const easy = { change: 2, easier: false };
    let nextTime = {};
    for (let i = 0; i < 9; i++) nextTime = remember(nextTime, { chairStand: easy, supportedRow: easy });
    for (const routine of ROUTINE_IDS) {
      const { sets } = nextWorkout({ ...her, plan: "monthly", routine, nextTime });
      expect(sets.every(({ reps }) => reps >= 4 && reps <= 12 && reps % 2 === 0)).toBe(true);
    }
  });
});

test("the standard workout takes about 14 minutes", () => {
  expect(minutesOf(WORKOUT)).toBe(14);
});
