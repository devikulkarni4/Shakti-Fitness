import { expect, test } from "vitest";
import { bestVoice, toneBetween } from "./sound";
import type { Tone } from "./sound";
import { advance, setPaused, startClock } from "./workout-clock";
import type { GuidedSet } from "./workout-clock";

const oneRep: GuidedSet[] = [{ move: "chairStand", round: 1, reps: 1, startsWith: "effort" }];

test("a one-rep set counts her in, marks up and down, then finishes", () => {
  const heard: Array<[Tone, number]> = [];
  const frame = 1 / 60;
  let clock = startClock();
  for (let i = 1; clock.phase !== "done"; i++) {
    const next = advance(clock, oneRep, frame);
    const tone = toneBetween(clock, next, oneRep);
    if (tone) heard.push([tone, Math.round(i * frame)]);
    clock = next;
  }
  expect(heard).toEqual([
    ["count", 1],
    ["count", 2],
    ["count", 3],
    ["effort", 4],
    ["return", 7],
    ["finish", 10],
  ]);
});

test("pausing and carrying on make no sound", () => {
  const moving = advance(startClock(), oneRep, 5);
  const paused = setPaused(moving, true);
  expect(toneBetween(moving, paused, oneRep)).toBeNull();
  expect(toneBetween(paused, moving, oneRep)).toBeNull();
});

const voice = (name: string, localService = true, lang = "en-US") => ({ name, voiceURI: name, lang, localService });

test.each([
  ["a premium voice beats a basic one", [voice("Samantha"), voice("Zoe (Premium)")], "Zoe (Premium)"],
  ["a warm voice beats a novelty one", [voice("Bells"), voice("Samantha")], "Samantha"],
  ["a voice that sends the words away is never used", [voice("Aria Online (Natural)", false), voice("Samantha")], "Samantha"],
  ["nothing it knows leaves the choice to the phone", [voice("Zarvox"), voice("Karen", true, "en-AU")], undefined],
])("%s", (_, voices, expected) => {
  expect(bestVoice(voices)?.name).toBe(expected);
});
