import { expect, test } from "vitest";
import { chordBetween, lineBetween } from "./coach";
import type { Track } from "./coach";
import { WORKOUT } from "./workout";
import { advance, startClock } from "./workout-clock";

function hear(track: Track) {
  const lines: string[] = [];
  let chords = 0;
  let clock = startClock();
  while (clock.phase !== "done") {
    const next = { ...advance(clock, WORKOUT, 1 / 30), answered: true };
    const line = lineBetween(clock, next, WORKOUT, track, "bottles");
    if (line) lines.push(line);
    if (chordBetween(clock, next)) chords++;
    clock = next;
  }
  return { lines, chords };
}

const isBreak = (line: string) => /^(And rest|Take a breather)\./.test(line);

test("the coach says each move once, where to feel it, and when two are left", () => {
  const { lines } = hear("none");
  expect(lines.slice(0, 4)).toEqual([
    "Let's start with the chair stand. Sturdy chair, against a wall.",
    "You should feel this in your front thighs and buttocks.",
    "Two more.",
    "And rest.",
  ]);
  expect(lines.filter(isBreak)).toHaveLength(9);
  expect(lines.filter((line) => line === "Now switch arms.")).toHaveLength(2);
  expect(lines.at(-1)).toBe("And that's your workout.");
});

test.each(["affirmations", "facts"] as const)("%s adds a different line to every break", (track) => {
  const breaks = hear(track).lines.filter(isBreak);
  expect(new Set(breaks).size).toBe(9);
});

test("a chord plays for every movement, and through the breaks", () => {
  const reps = WORKOUT.reduce((sum, set) => sum + set.reps, 0);
  expect(hear("music").chords).toBe(reps * 2 + 9 * 6);
});
