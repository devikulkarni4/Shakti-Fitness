// What the coach says and plays along with the reps. Everything follows the
// workout clock: these only look at one moment and the next.

import { guideFor, MOVE_GUIDE } from "./move-guide";
import type { Equipment } from "./equipment";
import { REST_SECONDS, stepSeconds } from "./workout-clock";
import type { Clock, GuidedSet, MoveId } from "./workout-clock";

export type Track = "music" | "affirmations" | "facts" | "none";

export const TRACKS: { id: Track; name: string; note: string }[] = [
  { id: "music", name: "Music", note: "Soft chords that rise and fall with your reps." },
  { id: "affirmations", name: "Affirmations", note: "A kind word in every break." },
  { id: "facts", name: "Science", note: "What each move does, in every break." },
  { id: "none", name: "Coach", note: "Just your cues and reps." },
];

const AFFIRMATIONS = [
  "You showed up. That counts.",
  "Steady is strong.",
  "Your pace is the right pace.",
  "You are building strength for the life you want.",
  "Strong looks like you.",
  "One rep at a time is how it is done.",
  "This time belongs to you.",
  "You can trust your own effort.",
  "Look how far into this you are.",
];

const FACTS: Record<MoveId, [string, string]> = {
  chairStand: [
    "Your quads, the front of your thighs, do most of the work when you stand up from a chair.",
    "Researchers use chair stands to test leg strength. You just practiced the test.",
  ],
  counterPushUp: [
    "A higher surface makes a push-up lighter. That is why a counter is a good place to start.",
    "The same muscles push a heavy door open.",
  ],
  supportedRow: [
    "Rowing works the muscles between your shoulder blades, which help you sit tall.",
    "Leaning on the chair lets your back do the pulling without holding you up.",
  ],
  standAndPress: [
    "Lifting overhead works your shoulders and your middle together.",
    "This is the same pattern as putting a bag on a shelf.",
  ],
  heelRaise: [
    "Your calves push you forward with every step.",
    "Strength advice for adults is two days a week. This session is one of them.",
  ],
  counterSquat: [
    "Going down slowly makes your legs work harder than dropping down.",
    "This is a chair stand without the chair, so your legs do the braking.",
  ],
  legLift: [
    "Your glutes move your leg behind you with every step you take.",
    "The leg you stand on is working too. It keeps you steady.",
  ],
  kneeLift: [
    "Lifting a knee is what gets your foot over a curb.",
    "Standing on one leg is balance practice, with the counter close by.",
  ],
  hipHinge: [
    "Bending from your hips lets your legs share the work of lifting.",
    "The back of your thighs slows you down on the way forward.",
  ],
  curl: [
    "Your biceps bend your elbows, which is most of what carrying asks of them.",
    "Lowering slowly is half of the work.",
  ],
  standingPress: [
    "Pressing while you stand asks your middle to keep you steady.",
    "Your triceps finish the last part of the press.",
  ],
  twoArmRow: [
    "Pulling works the muscles that pressing leaves out.",
    "Holding the lean is work for your back and your middle.",
  ],
  kickback: [
    "Your triceps straighten your elbows. They help you push up from a chair.",
    "A light weight is plenty here, because your arm is a long lever.",
  ],
  narrowPushUp: [
    "Bringing your hands closer moves more of the work to the back of your arms.",
    "Taking your feet further back makes it harder. Closer makes it easier.",
  ],
};

/** The kind word or fact for this break. Also shown on screen. */
export function breakLine(track: Track, set: GuidedSet, setIndex: number): string | null {
  if (track === "affirmations") return AFFIRMATIONS[setIndex % AFFIRMATIONS.length];
  if (track === "facts") return FACTS[set.move][set.round - 1];
  return null;
}

/** What to say out loud as the clock moves on, if anything. */
export function lineBetween(before: Clock, after: Clock, sets: GuidedSet[], track: Track, equipment: Equipment): string | null {
  const set = sets[after.setIndex];
  const feelIt = MOVE_GUIDE[set.move].hardest.toLowerCase().replace(/, ([^,]*)$/, " and $1");
  const again = set.round === 2;
  if (after.phase === "ready" && after.repsDone === 0) {
    const justStarted = after.progress > 0 && (before.phase !== "ready" || before.progress === 0);
    if (!justStarted) return null;
    const { name, setup } = guideFor(set, equipment);
    const opener = after.setIndex === 0 ? "Let's start with" : again ? "Once more," : "Next,";
    return `${opener} the ${name.toLowerCase()}. ${setup}.`;
  }
  if (after.phase === "rest" && before.phase !== "rest") {
    return [again ? "Take a breather." : "And rest.", breakLine(track, set, after.setIndex)].filter(Boolean).join(" ");
  }
  if (after.phase === "done" && before.phase !== "done") return "And that's your workout.";
  if (after.repsDone === before.repsDone) return null;
  if (after.phase === "ready") return `Now switch ${MOVE_GUIDE[set.move].side}s.`;
  if (after.repsDone === Math.floor(set.reps / 2)) return again ? `Nice and slow. Think about your ${feelIt}.` : `You should feel this in your ${feelIt}.`;
  if (after.repsDone === set.reps - 2) return again ? "Last two. Keep breathing." : "Two more.";
  return null;
}

const CHORD_SECONDS = 5;

/** How long the next chord should last, or null to let the last one ring. */
export function chordBetween(before: Clock, after: Clock): number | null {
  if (after.phase === "done") return null;
  if (after.phase === "effort" || after.phase === "return") {
    return after.phase === before.phase && after.repsDone === before.repsDone ? null : stepSeconds(after.phase, after.pace) + 1;
  }
  if (after.phase !== "rest" || after.progress === 1) return null;
  const chord = (clock: Clock) => (clock.phase === "rest" ? Math.floor((clock.progress * REST_SECONDS) / CHORD_SECONDS) : -1);
  return chord(after) === chord(before) ? null : CHORD_SECONDS + 1;
}
