import { describe, expect, test } from "vitest";
import { WORKOUT } from "./workout";
import { answer, movesDone, newSession, skipMove, tryEasier } from "./workout-session";
import type { Effort, Feel, Session } from "./workout-session";
import { goToSet } from "./workout-clock";

const during = (setIndex: number, sets = WORKOUT): Session => {
  const session = newSession(sets);
  return { ...session, clock: goToSet(session.clock, sets, setIndex) };
};

describe("her answers after a set", () => {
  test.each<[Effort, Feel, number, boolean]>([
    ["easy", "right", 10, false],
    ["justRight", "right", 8, false],
    ["tooHard", "right", 6, false],
    ["easy", "joint", 8, true],
    ["tooHard", "lowerBack", 6, true],
  ])("%s and felt it: %s gives %i reps next round, easier: %s", (effort, feel, reps, easier) => {
    const next = answer(during(0), feel, effort).sets;
    expect(next[5]).toMatchObject({ move: "chairStand", reps, easier });
    expect(next.filter((_, i) => i !== 5)).toEqual(WORKOUT.filter((_, i) => i !== 5));
  });

  test("changing her mind replaces the first answer", () => {
    const first = answer(during(0), "right", "easy");
    expect(answer(first, "right", "tooHard").sets[5].reps).toBe(6);
  });

  test("reps stay between 4 and 12", () => {
    const withReps = (reps: number) => WORKOUT.map((set) => ({ ...set, reps }));
    expect(answer(during(0, withReps(12)), "right", "easy").sets[5].reps).toBe(12);
    expect(answer(during(0, withReps(4)), "right", "tooHard").sets[5].reps).toBe(4);
  });

  test("next time starts from the reps she ended on", () => {
    const first = answer(during(0), "right", "easy");
    const second = { ...first, clock: goToSet(first.clock, first.sets, 5) };
    expect(answer(second, "right", "justRight").nextTime.chairStand).toEqual({ change: 2, easier: false });
    expect(answer(second, "joint", "tooHard").nextTime.chairStand).toEqual({ change: 0, easier: true });
  });

  test("an easier version that felt easy goes back to the usual one next time", () => {
    const eased = during(0, WORKOUT.map((set) => ({ ...set, easier: true })));
    expect(answer(eased, "right", "easy").nextTime.chairStand).toEqual({ change: 0, easier: false });
    expect(answer(eased, "right", "justRight").nextTime.chairStand).toEqual({ change: 0, easier: true });
  });

  test("answering lets the break end", () => {
    expect(answer(during(0), "right", "easy").clock.answered).toBe(true);
  });
});

describe("this hurts", () => {
  test("the easier version starts the same move again, shorter, slow and waiting for her", () => {
    const { clock, sets } = tryEasier(during(1));
    expect(clock).toMatchObject({ setIndex: 1, repsDone: 0, phase: "ready", pace: "slow", paused: true });
    expect([sets[1], sets[6]]).toEqual([
      { ...WORKOUT[1], reps: 6, easier: true },
      { ...WORKOUT[6], reps: 6, easier: true },
    ]);
  });

  test("skipping a move drops it from round two as well", () => {
    const { clock, sets } = skipMove(during(1));
    expect(sets.map((set) => set.move).filter((move) => move === "counterPushUp")).toHaveLength(1);
    expect(sets[clock.setIndex].move).toBe("supportedRow");
    expect(clock.paused).toBe(true);
  });

  test("skipping the last move finishes the workout", () => {
    expect(skipMove(during(9)).clock.phase).toBe("done");
  });
});

describe("what the finish screen says she did", () => {
  const all = ["chairStand", "counterPushUp", "supportedRow", "standAndPress", "heelRaise"];
  const withoutPushUps = all.filter((move) => move !== "counterPushUp");

  test("a full workout lists all five moves once", () => {
    expect(movesDone(during(9))).toEqual(all);
  });

  test("a move she skipped partway through round one is not listed", () => {
    expect(movesDone(skipMove(during(1)))).toEqual(withoutPushUps);
  });

  test("a move is listed if she finished one set, then skipped it", () => {
    const session = during(1);
    const afterSet = { ...session, clock: { ...session.clock, phase: "rest" as const, repsDone: 8 } };
    expect(movesDone(skipMove(afterSet))).toEqual(all);
    expect(movesDone(skipMove(during(6)))).toEqual(all);
  });
});
