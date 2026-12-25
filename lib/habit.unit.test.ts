import { expect, test } from "vitest";
import { dayKey, weeksUpTo } from "./habit";

test("weeks run Monday to Sunday and end with this one, even on a Sunday", () => {
  const weeks = weeksUpTo(new Date(2027, 0, 3), 2).map((days) => days.map(dayKey));
  expect(weeks.map((days) => [days[0], days[6]])).toEqual([["2026-12-21", "2026-12-27"], ["2026-12-28", "2027-1-3"]]);
});
