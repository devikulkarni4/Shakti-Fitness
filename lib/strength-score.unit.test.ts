import { describe, expect, test } from "vitest";
import { SAMPLE_CHECK, sampleWeekFour, scoreOf, workoutFor } from "./strength-score";
import { WORKOUT } from "./workout";

describe("score", () => {
  test("the total is the average, and the lowest part is her focus", () => {
    expect(scoreOf(SAMPLE_CHECK)).toMatchObject({ total: 52, focus: "push", strongest: "balance" });
    expect(scoreOf(SAMPLE_CHECK)?.parts.map((part) => part.score)).toEqual([55, 40, 60]);
  });

  test("no part goes above 100", () => {
    expect(scoreOf({ legs: 26, push: 20, balance: 30 })).toMatchObject({ total: 100, strongest: null });
  });

  test("a skipped part does not pull her score down or become her focus", () => {
    expect(scoreOf({ legs: 10, push: null, balance: 30 })).toMatchObject({ total: 75, focus: "legs" });
  });

  test("zero counts as an answer, not a skip", () => {
    expect(scoreOf({ legs: 0, push: 10, balance: null })).toMatchObject({ total: 25, focus: "legs" });
  });

  test("skipping everything gives no score", () => {
    expect(scoreOf({ legs: null, push: null, balance: null })).toBeNull();
  });
});

describe("her workout", () => {
  test.each([
    [{ legs: 2, push: 20, balance: 30 }, "chairStand"],
    [{ legs: 20, push: 2, balance: 30 }, "counterPushUp"],
    [{ legs: 20, push: 20, balance: 2 }, "heelRaise"],
  ] as const)("%o adds two reps to %s in both rounds, and nothing else", (check, move) => {
    const added = workoutFor(check).map((set, i) => [set.move, set.reps - WORKOUT[i].reps]);
    expect(added).toEqual(WORKOUT.map((set) => [set.move, set.move === move ? 2 : 0]));
  });

  test("without a score she gets the standard workout", () => {
    expect(workoutFor(null)).toEqual(WORKOUT);
    expect(workoutFor({ legs: null, push: null, balance: null })).toEqual(WORKOUT);
  });
});

test("the sample week 4 starts from her own check, and leaves out what she skipped", () => {
  expect(sampleWeekFour({ legs: 5, push: null, balance: 28 })).toEqual({ legs: 8, push: null, balance: 30 });
});
