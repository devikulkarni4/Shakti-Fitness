import { expect, test } from "vitest";
import { timeFor } from "./habit";

test("time trained reads as hours and minutes", () => {
  expect(timeFor(0)).toBe("0 min");
  expect(timeFor(1)).toBe("14 min");
  expect(timeFor(8)).toBe("1 hr 52 min");
});
