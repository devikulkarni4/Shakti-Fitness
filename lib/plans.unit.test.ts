import { describe, expect, test } from "vitest";
import { paymentDates } from "./plans";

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
