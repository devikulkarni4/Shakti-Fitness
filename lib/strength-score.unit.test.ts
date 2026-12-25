import { describe, expect, test } from "vitest";
import { goalAfter, lastTotal, levelOf, SAMPLE_AGE, SAMPLE_CHECK, sampleWeekFour, scoreOf } from "./strength-score";

describe("score", () => {
  test("the total is the average, and the part furthest from good is her focus", () => {
    const score = scoreOf(SAMPLE_CHECK, SAMPLE_AGE);
    expect(score).toMatchObject({ total: 74, focus: "legs", weekOneGoal: 12 });
    expect(score?.parts.map((part) => part.score)).toEqual([63, 80, 80]);
  });

  test("the same result is measured against her own age group", () => {
    const legs = { legs: 14, push: null, balance: null };
    expect(scoreOf(legs, "70plus")?.total).toBe(100);
    expect(scoreOf(legs, "50s")?.total).toBe(78);
  });

  test("no part goes above 100, and a good level needs no week 1 goal", () => {
    expect(scoreOf({ legs: 26, push: 20, balance: 30 }, "60s")).toMatchObject({ total: 100, weekOneGoal: null });
  });

  test("the week 1 goal is a small step, never past the good level", () => {
    expect(scoreOf({ legs: 3, push: null, balance: null }, "60s")?.weekOneGoal).toBe(5);
    expect(scoreOf({ legs: 15, push: null, balance: null }, "60s")?.weekOneGoal).toBe(16);
    expect(scoreOf({ legs: null, push: null, balance: 10 }, "60s")?.weekOneGoal).toBe(15);
  });

  test("a perfect score names no focus", () => {
    expect(scoreOf({ legs: 29, push: 29, balance: 30 }, "60s")).toMatchObject({ total: 100, focus: null, weekOneGoal: null });
  });

  test("a skipped part does not pull her score down or become her focus", () => {
    expect(scoreOf({ legs: 8, push: null, balance: 30 }, "60s")).toMatchObject({ total: 75, focus: "legs" });
  });

  test("zero counts as an answer, not a skip", () => {
    expect(scoreOf({ legs: 0, push: 10, balance: null }, "60s")).toMatchObject({ total: 50, focus: "legs" });
  });

  test("skipping everything gives no score", () => {
    expect(scoreOf({ legs: null, push: null, balance: null }, "60s")).toBeNull();
  });
});

test("later goals grow a little each week and stop at the good level", () => {
  const goals = (check: Parameters<typeof scoreOf>[0]) => [0, 1, 2].map((weeks) => goalAfter(scoreOf(check, "60s")!, weeks));
  expect(goals({ legs: 8, push: null, balance: null })).toEqual([10, 11, 12]);
  expect(goals({ legs: 13, push: null, balance: null })).toEqual([15, 16, 16]);
  expect(goals({ legs: null, push: null, balance: 10 })).toEqual([15, 17, 19]);
  expect(goals({ legs: 29, push: null, balance: null })).toEqual([null, null, null]);
});

test("under half of good is low, and only the good level itself is good", () => {
  expect([0, 49, 50, 99, 100].map(levelOf)).toEqual(["low", "low", "building", "building", "good"]);
});

test("the sample week 4 starts from her own test, and leaves out what she skipped", () => {
  expect(sampleWeekFour({ legs: 5, push: null, balance: 28 })).toEqual({ legs: 8, push: null, balance: 30 });
});

test("her last total shows only when both tests had the same parts", () => {
  const now = scoreOf({ legs: 13, push: 8, balance: 24 }, "60s")!;
  expect(lastTotal(now, scoreOf({ legs: 10, push: 8, balance: 24 }, "60s"))).toBe(74);
  expect(lastTotal(now, scoreOf({ legs: 10, push: null, balance: 24 }, "60s"))).toBeNull();
  expect(lastTotal(now, null)).toBeNull();
});
