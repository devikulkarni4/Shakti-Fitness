import { describe, expect, test } from "vitest";
import { freeLimits, paymentDates } from "./plans";

describe("payment dates", () => {
  test("12 weeks: nothing today, a reminder two days before the first payment", () => {
    expect(paymentDates("twelveWeeks", new Date(2026, 11, 26, 23, 50))).toEqual({
      dueToday: "$0.00",
      reminder: "December 31",
      firstPayment: "January 2",
      openUntil: "January 2",
    });
  });

  test("monthly has no trial, so she pays today", () => {
    expect(paymentDates("monthly", new Date(2026, 11, 26))).toEqual({
      dueToday: "$14.99",
      reminder: null,
      firstPayment: null,
      openUntil: "January 26",
    });
  });

  test("a month from January 31 is the last day of February", () => {
    expect(paymentDates("monthly", new Date(2027, 0, 31)).openUntil).toBe("February 28");
  });
});

describe("free limits", () => {
  test.each([
    ["free", 0, true, false],
    ["free", 1, true, true],
    ["free", 1, false, false],
    ["free", 5, true, true],
    ["monthly", 5, true, false],
    ["twelveWeeks", 5, true, false],
  ] as const)("%s, %i workouts done, has a score: %s", (plan, workoutsDone, hasScore, recheckUsed) => {
    expect(freeLimits({ plan, workoutsDone, hasScore })).toEqual({ recheckUsed });
  });
});
