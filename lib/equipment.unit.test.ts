import { expect, test } from "vitest";
import { equipmentFor, toggle } from "./equipment";

test("each lift uses what suits it, out of everything she has", () => {
  expect(equipmentFor("supportedRow", ["bottles", "backpack"])).toBe("backpack");
  expect(equipmentFor("standAndPress", ["bottles", "backpack"])).toBe("bottles");
  expect(equipmentFor("supportedRow", ["backpack", "dumbbells"])).toBe("dumbbells");
  expect(equipmentFor("supportedRow", ["nothing"])).toBe("nothing");
});

test("she can pick several, and nothing replaces the rest", () => {
  expect(toggle(["bottles"], "backpack")).toEqual(["bottles", "backpack"]);
  expect(toggle(["bottles", "backpack"], "bottles")).toEqual(["backpack"]);
  expect(toggle(["nothing"], "dumbbells")).toEqual(["dumbbells"]);
  expect(toggle(["bottles", "backpack"], "nothing")).toEqual(["nothing"]);
  expect(toggle(["bottles"], "bottles")).toEqual([]);
  expect(toggle(["nothing"], "nothing")).toEqual([]);
});
