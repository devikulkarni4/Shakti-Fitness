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
  // Some browsers only load their voices once asked.
  if ("speechSynthesis" in window) speechSynthesis.getVoices();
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

/** Four soft chords, in turn. */
const CHORDS = [[196, 246.94, 293.66], [174.61, 220, 261.63], [130.81, 196, 329.63], [146.83, 220, 293.66]];
let music: GainNode | null = null;

/** One chord that swells and fades over the given time. */
export function playChord(turn: number, seconds: number) {
  if (audio?.state !== "running") return;
  const now = audio.currentTime;
  if (!music) {
    music = audio.createGain();
    music.connect(audio.destination);
  }
  music.gain.cancelScheduledValues(now);
  music.gain.setValueAtTime(1, now);
  for (const pitch of CHORDS[turn % CHORDS.length]) {
    const note = audio.createOscillator();
    const volume = audio.createGain();
    note.type = "triangle";
    note.frequency.value = pitch;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.035, now + seconds * 0.4);
    volume.gain.linearRampToValueAtTime(0, now + seconds);
    note.connect(volume).connect(music);
    note.start(now);
    note.stop(now + seconds);
  }
}

type Voice = Pick<SpeechSynthesisVoice, "name" | "voiceURI" | "lang" | "localService">;

/** Warm, clear voices, best first. Natural versions of any voice beat all of these. */
const WARM = ["ava", "zoe", "allison", "samantha", "susan", "jenny", "aria", "zira"];

/** The most natural American voice on this device. Never one that sends the words away. */
export function bestVoice<V extends Voice>(voices: V[]): V | null {
  const points = ({ name, voiceURI }: V) => {
    const all = `${name} ${voiceURI}`.toLowerCase();
    const quality = /natural|neural|premium/.test(all) ? 200 : all.includes("enhanced") ? 100 : 0;
    const warm = WARM.findIndex((known) => all.includes(known));
    return quality + (warm < 0 ? 0 : WARM.length - warm);
  };
  const [best] = voices
    .filter(({ lang, localService }) => localService && /^en[-_]US/i.test(lang))
    .sort((a, b) => points(b) - points(a));
  return best && points(best) > 0 ? best : null;
}

/** Says one line in the phone's own voice, with a breath between sentences. */
export function say(line: string) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const voice = bestVoice(speechSynthesis.getVoices());
  for (const sentence of line.match(/[^.?!]+[.?!]/g) ?? [line]) {
    const words = new SpeechSynthesisUtterance(sentence.trim());
    words.lang = "en-US";
    words.voice = voice;
    words.rate = 0.95;
    speechSynthesis.speak(words);
  }
}

/** Stops the voice and the music at once, as when she pauses. */
export function hush() {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  if (audio && music) music.gain.setTargetAtTime(0, audio.currentTime, 0.05);
}
