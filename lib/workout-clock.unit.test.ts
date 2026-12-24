import { describe, expect, test } from "vitest";
import { WORKOUT } from "./workout";
import { advance, readClock, setPace, setPaused, startClock } from "./workout-clock";
import type { Clock, GuidedSet, Pace } from "./workout-clock";

const stand: GuidedSet = { move: "Chair stand", reps: 2, startsWith: "effort" };
const push: GuidedSet = { move: "Counter push-up", reps: 2, startsWith: "return" };

const at = (seconds: number, sets = [stand], pace: Pace = "steady") =>
  advance(startClock(pace), sets, seconds);

/** Runs a whole workout one screen frame at a time and returns the seconds it took. */
function playThrough(sets: GuidedSet[], pace: Pace, frame = 1 / 60) {
  let clock = startClock(pace);
  let frames = 0;
  while (clock.phase !== "done") {
    clock = advance(clock, sets, frame);
    frames++;
  }
  return frames * frame;
}

describe("timing", () => {
  test("a steady chair stand goes ready, up, hold, down, then the next rep", () => {
    const phases = [0, 4.5, 6.5, 7.5, 10.5].map((s) => at(s).phase);
    expect(phases).toEqual(["ready", "effort", "hold", "return", "effort"]);
  });

  test.each([
    ["slow", 16.4],
    ["steady", 13.6],
    ["brisk", 10.1],
  ] as const)("the whole workout at a %s pace takes about %f minutes", (pace, minutes) => {
    expect(playThrough(WORKOUT, pace) / 60).toBeCloseTo(minutes, 1);
  });

  test("a slow phone and a fast phone reach the same moment", () => {
    const run = (step: number) => {
      let clock = startClock();
      for (let i = 0; i < 200 / step; i++) clock = advance(clock, WORKOUT, step);
      return clock;
    };
    const fast = run(1 / 128);
    const slow = run(1 / 4);
    expect({ ...fast, progress: 0 }).toEqual({ ...slow, progress: 0 });
    expect(fast.progress).toBeCloseTo(slow.progress, 6);
  });

  test("she rests between moves but not after the last one", () => {
    const sets = [stand, push];
    expect(at(16.5, sets)).toMatchObject({ phase: "rest", setIndex: 0 });
    expect(at(46.5, sets)).toMatchObject({ phase: "ready", setIndex: 1, repsDone: 0 });
    expect(at(62.5, sets).phase).toBe("done");
  });

  test("a finished workout stays finished", () => {
    const done = at(100);
    expect(advance(done, [stand], 60)).toEqual(done);
  });
});

describe("pausing", () => {
  test("time does not pass while paused, and she carries on from the same place", () => {
    const before = at(5);
    const waited = advance(setPaused(before, true), [stand], 600);
    expect(setPaused(waited, false)).toEqual(before);
  });
});

describe("changing pace", () => {
  const halfwayUp: Clock = at(5);

  test("the figure does not jump", () => {
    for (const pace of ["slow", "brisk"] as const) {
      expect(readClock(setPace(halfwayUp, pace), [stand]).position).toBe(0.5);
    }
  });

  test("the rest of the movement runs at the new pace", () => {
    const slowed = setPace(halfwayUp, "slow");
    expect(readClock(slowed, [stand]).secondsLeft).toBeCloseTo(1.5);
    expect(advance(slowed, [stand], 1.4).phase).toBe("effort");
    expect(advance(slowed, [stand], 1.6).phase).toBe("hold");
  });

  test("rest keeps its length at every pace", () => {
    const resting = at(20, [stand, push]);
    expect(readClock(setPace(resting, "brisk"), [stand, push]).secondsLeft).toBeCloseTo(26);
  });

  test("changing pace while paused does not start the clock", () => {
    const paused = setPace(setPaused(halfwayUp, true), "brisk");
    expect(advance(paused, [stand], 10)).toEqual(paused);
  });
});

describe("what the screen reads", () => {
  test("a chair stand breathes out going up and in coming down", () => {
    const [up, down] = [at(4.5), at(7.75)].map((c) => readClock(c, [stand]));
    expect(up).toMatchObject({ breath: "out", position: 0.25 });
    expect(down).toMatchObject({ breath: "in", position: 0.75 });
  });

  test("a counter push-up breathes in going down and out pushing away", () => {
    const [down, away] = [at(4.75, [push]), at(8.5, [push])].map((c) => readClock(c, [push]));
    expect(down).toMatchObject({ breath: "in", position: 0.25 });
    expect(away).toMatchObject({ breath: "out", position: 0.75 });
  });

  test("guided reps left drops only when a rep ends", () => {
    const left = [4.5, 9.9, 10.1, 15.9, 16.1].map((s) => readClock(at(s), [stand]).repsLeft);
    expect(left).toEqual([2, 2, 1, 1, 0]);
  });
});
