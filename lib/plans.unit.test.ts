import { describe, expect, test } from "vitest";
import { freeLimits, paymentDates } from "./plans";

describe("payment dates", () => {
  test("12 weeks renews 84 days later, with a reminder two days before", () => {
    expect(paymentDates("twelveWeeks", new Date(2026, 11, 26, 23, 50))).toEqual({ renews: "March 20", reminder: "March 18" });
  });

  test("monthly renews on the same day next month", () => {
    expect(paymentDates("monthly", new Date(2026, 11, 26))).toEqual({ renews: "January 26", reminder: "January 24" });
  });

  test("a month from January 31 is the last day of February", () => {
    expect(paymentDates("monthly", new Date(2027, 0, 31)).renews).toBe("February 28");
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
