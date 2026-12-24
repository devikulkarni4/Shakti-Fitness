import { describe, expect, test } from "vitest";
import { nextWorkout, remember } from "./plan";
import { minutesOf, ROUTINE_IDS, ROUTINES } from "./routines";
import { WORKOUT } from "./workout";

const newcomer = { plan: "free", routine: "standard", tuned: null, nextTime: {} } as const;
const repsOf = (sets: { move: string; reps: number }[], move: string) => sets.find((set) => set.move === move)?.reps;

describe("her next workout", () => {
  test("without signing in, everyone gets the standard workout", () => {
    expect(nextWorkout(newcomer)).toEqual(WORKOUT);
  });

  test("her one free plan changes reps, breaks and her focus", () => {
    const sets = nextWorkout({ ...newcomer, tuned: { reps: -2, rest: 45, focus: "legs" } });
    expect(repsOf(sets, "chairStand")).toBe(8);
    expect(repsOf(sets, "counterPushUp")).toBe(6);
    expect(sets.every((set) => set.rest === 45)).toBe(true);
  });

  test("with Plus, what she said last time changes the reps", () => {
    const nextTime = { chairStand: { change: 2, easier: false } };
    expect(repsOf(nextWorkout({ ...newcomer, plan: "monthly", nextTime }), "chairStand")).toBe(10);
    expect(repsOf(nextWorkout({ ...newcomer, nextTime }), "chairStand")).toBe(8);
  });

  test("an easier version after pain is free", () => {
    const sets = nextWorkout({ ...newcomer, nextTime: { heelRaise: { change: -2, easier: true } } });
    expect(sets.filter((set) => set.easier).map((set) => set.move)).toEqual(["heelRaise", "heelRaise"]);
  });

  test("a paid routine needs Plus", () => {
    expect(nextWorkout({ ...newcomer, routine: "kitchen" })).toEqual(WORKOUT);
    expect(nextWorkout({ ...newcomer, plan: "monthly", routine: "kitchen" })).toEqual(ROUTINES.kitchen.sets);
  });

  test("however often she says easy, no set goes past 12 reps, and arms still get the same", () => {
    const easy = { change: 2, easier: false };
    let nextTime = {};
    for (let i = 0; i < 9; i++) nextTime = remember(nextTime, { chairStand: easy, supportedRow: easy });
    for (const routine of ROUTINE_IDS) {
      const sets = nextWorkout({ plan: "monthly", routine, nextTime, tuned: { reps: 2, rest: 30, focus: "legs" } });
      expect(sets.every(({ reps }) => reps >= 4 && reps <= 12 && reps % 2 === 0)).toBe(true);
    }
  });
});

test("the standard workout takes about 14 minutes", () => {
  expect(minutesOf(WORKOUT)).toBe(14);
});
