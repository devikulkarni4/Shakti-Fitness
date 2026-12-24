import { describe, expect, test } from "vitest";
import { freeLimits, paymentDates } from "./plans";

describe("payment dates", () => {
  test("12 weeks: nothing today, a reminder two days before the first payment", () => {
    expect(paymentDates("twelveWeeks", new Date(2026, 11, 26, 23, 50))).toEqual({
      dueToday: "$0.00",
      reminder: "December 31",
      firstPayment: "January 2",
    });
  });

  test("monthly has no trial, so she pays today", () => {
    expect(paymentDates("monthly", new Date(2026, 11, 26))).toEqual({
      dueToday: "$9.99",
      reminder: null,
      firstPayment: null,
    });
  });
});

describe("free limits", () => {
  test.each([
    ["free", 0, true, false, false],
    ["free", 1, true, false, true],
    ["free", 1, false, false, false],
    ["free", 2, true, true, true],
    ["monthly", 5, true, false, false],
    ["twelveWeeks", 5, true, false, false],
  ] as const)("%s, %i workouts done, has a score: %s", (plan, workoutsDone, hasScore, workoutsUsed, recheckUsed) => {
    expect(freeLimits({ plan, workoutsDone, hasScore })).toEqual({ workoutsUsed, recheckUsed });
  });
});
