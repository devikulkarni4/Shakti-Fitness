import { describe, expect, test } from "vitest";
import { equipmentFrom } from "./equipment";
import { guideFor, MOVE_GUIDE } from "./move-guide";
import { WORKOUT } from "./workout";
import type { GuidedSet, MoveId } from "./workout-clock";

const allText = (equipment: Parameters<typeof guideFor>[1], easier: boolean) =>
  WORKOUT.map((set) => JSON.stringify({ ...guideFor({ ...set, easier }, equipment), easier: null }))
    .concat(Object.values(MOVE_GUIDE).map((guide) => guide.easier.how))
    .join(" ")
    .toLowerCase();

describe("equipment in the guide", () => {
  test.each([
    ["bottles", /dumbbell|backpack/],
    ["dumbbells", /bottle|backpack/],
    ["backpack", /bottle|dumbbell/],
    ["nothing", /bottle|dumbbell|backpack/],
  ] as const)("with %s she never hears about other equipment", (equipment, others) => {
    expect(allText(equipment, false)).not.toMatch(others);
    expect(allText(equipment, true)).not.toMatch(others);
  });

  test("the set-up names what she picked", () => {
    const set = (move: MoveId): GuidedSet => ({ move, round: 1, reps: 6, startsWith: "effort" });
    expect(guideFor(set("supportedRow"), "dumbbells").setup).toContain("dumbbell");
    expect(guideFor(set("standAndPress"), "backpack").setup).toContain("backpack");
  });

  test("a link with a missing or unknown choice uses the bottles", () => {
    expect([undefined, "band", "backpack"].map(equipmentFrom)).toEqual(["bottles", "bottles", "backpack"]);
  });
});
