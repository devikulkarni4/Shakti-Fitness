import { readClock } from "./workout-clock";
import type { Clock, GuidedSet } from "./workout-clock";

export type Tone = "count" | "effort" | "return" | "finish";

/** The sound to play as the clock moves from one moment to the next, if any. */
export function toneBetween(before: Clock, after: Clock, sets: GuidedSet[]): Tone | null {
  if (after.phase !== before.phase) {
    if (after.phase === "effort" || after.phase === "return") return after.phase;
    if (after.phase === "done") return "finish";
    return null;
  }
  if (after.phase !== "ready") return null;
  const second = (clock: Clock) => Math.ceil(readClock(clock, sets).secondsLeft);
  return second(after) < second(before) ? "count" : null;
}

const PITCH: Record<Tone, number> = { count: 440, effort: 587, return: 392, finish: 523 };

let audio: AudioContext | null = null;

/** Browsers only allow sound after a tap, so call this from one. */
export function allowSound() {
  audio ??= new AudioContext();
  void audio.resume();
}

export function playTone(tone: Tone) {
  if (audio?.state !== "running") return;
  const now = audio.currentTime;
  const note = audio.createOscillator();
  const volume = audio.createGain();
  note.frequency.value = PITCH[tone];
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.16, now + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  note.connect(volume).connect(audio.destination);
  note.start(now);
  note.stop(now + 0.4);
}
