// What she can read and what the coach says during each move. Needs a
// physiotherapist's review before real use.

import type { Equipment } from "./equipment";
import type { GuidedSet, MoveId } from "./workout-clock";

type Cues = { effort: string; hold: string; return: string };

type MoveGuide = {
  name: string;
  /** What to get into place before the first rep. */
  setup: string;
  cues: Cues;
  hardest: string;
  helping: string;
  breathing: string[];
  form: string[];
  /** The part of her day this move is practice for. */
  everyday: string;
  easier: { how: string; setup: string; cues?: Cues };
};

const NEVER_HOLD = "Never hold your breath.";

export const MOVE_GUIDE: Record<MoveId, MoveGuide> = {
  chairStand: {
    name: "Chair stand",
    setup: "Sturdy chair, against a wall",
    cues: { effort: "Stand up", hold: "Squeeze", return: "Sit down slowly" },
    hardest: "Quads, glutes",
    helping: "Hamstrings, core",
    breathing: ["Out as you stand up.", "In as you sit down.", NEVER_HOLD],
    form: ["Feet flat, hip-width apart.", "Lean forward from your hips.", "Knees point the same way as your toes."],
    everyday: "Stairs, low sofas and getting out of a car",
    easier: {
      how: "Put a firm cushion on the seat, or push lightly with your hands.",
      setup: "Add a firm cushion, chair against a wall",
    },
  },
  counterPushUp: {
    name: "Counter push-up",
    setup: "Hands on the counter edge, feet back",
    cues: { effort: "Push away", hold: "Pause", return: "Lower your chest" },
    hardest: "Chest, triceps",
    helping: "Shoulders, core",
    breathing: ["In as you lower.", "Out as you push away.", NEVER_HOLD],
    form: ["Hands just wider than your shoulders.", "One straight line, head to heels.", "Elbows angled back, not out wide."],
    everyday: "Heavy doors and getting up off the floor",
    easier: { how: "Do it against a wall instead of the counter.", setup: "Hands on a wall, feet a step back" },
  },
  supportedRow: {
    name: "Supported row",
    setup: "One hand on the chair",
    cues: { effort: "Pull to your hip", hold: "Squeeze", return: "Lower slowly" },
    hardest: "Upper back",
    helping: "Biceps, core",
    breathing: ["Out as you pull.", "In as you lower.", NEVER_HOLD],
    form: ["Chair steady, against a wall.", "Lean from your hips, back long.", "Shoulder away from your ear."],
    everyday: "Carrying groceries and sitting taller",
    easier: {
      how: "Do it with an empty hand, and pull only halfway.",
      setup: "One hand on the chair, other hand empty",
    },
  },
  standAndPress: {
    name: "Stand and press",
    setup: "Sit tall",
    cues: { effort: "Stand, then press", hold: "Reach tall", return: "Lower, then sit" },
    hardest: "Quads, glutes, shoulders",
    helping: "Triceps, core",
    breathing: ["Out as you stand and press.", "In as you lower and sit.", NEVER_HOLD],
    form: ["Stand all the way up before you press.", "Ribs down, don't arch your back.", "Hands back to your shoulders, then sit."],
    everyday: "Lifting a bag onto a shelf",
    easier: {
      how: "Leave out the press. Just stand up and sit down.",
      setup: "Sit tall, no press this time",
      cues: { effort: "Stand up", hold: "Stand tall", return: "Sit down slowly" },
    },
  },
  heelRaise: {
    name: "Heel raise",
    setup: "Stand tall, fingertips on the counter",
    cues: { effort: "Rise onto your toes", hold: "Balance", return: "Lower slowly" },
    hardest: "Calves",
    helping: "Core",
    breathing: ["Out as you rise.", "In as you lower.", NEVER_HOLD],
    form: ["Feet hip-width apart.", "Weight over your big toes.", "Go straight up, not forward."],
    everyday: "Pushing off as you walk",
    easier: { how: "Rise halfway, with both hands on the counter.", setup: "Both hands on the counter, rise halfway" },
  },
};

const PLAIN: Record<string, string> = {
  quads: "front of thighs",
  glutes: "buttocks",
  hamstrings: "back of thighs",
  triceps: "back of arms",
  biceps: "front of arms",
};

/** "Quads (front of thighs)", for when she opens the details to look a name up. */
export const inPlainWords = (muscles: string) =>
  muscles.split(", ").map((name) => (PLAIN[name.toLowerCase()] ? `${name} (${PLAIN[name.toLowerCase()]})` : name)).join(", ");

/** The set-up for the two moves that use weight. */
const HOLDING: Record<Equipment, Partial<Record<MoveId, string>>> = {
  bottles: {
    supportedRow: "Lean on the chair, hold the bottle",
    standAndPress: "Sit tall, bottles at your shoulders",
  },
  dumbbells: {
    supportedRow: "Lean on the chair, hold the dumbbell",
    standAndPress: "Sit tall, dumbbells at your shoulders",
  },
  backpack: {
    supportedRow: "Lean on the chair, hold the backpack",
    standAndPress: "Sit tall, backpack held at your chest",
  },
  nothing: {
    supportedRow: "Lean on the chair, other arm hanging",
    standAndPress: "Sit tall, hands at your shoulders",
  },
};

/** The name, set-up and cues for the version of the move she is doing. */
export function guideFor({ move, easier }: GuidedSet, equipment: Equipment) {
  const guide = MOVE_GUIDE[move];
  if (!easier) return { ...guide, setup: HOLDING[equipment][move] ?? guide.setup };
  return {
    ...guide,
    name: `Easier ${guide.name.toLowerCase()}`,
    setup: guide.easier.setup,
    cues: guide.easier.cues ?? guide.cues,
  };
}
