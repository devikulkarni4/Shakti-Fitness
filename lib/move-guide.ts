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
  /** What she changes halfway, when the move is one side at a time. */
  side?: "arm" | "leg";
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
    side: "arm",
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
  counterSquat: {
    name: "Counter squat",
    setup: "Hands on the counter, feet hip-width apart",
    cues: { effort: "Stand up", hold: "Pause low", return: "Sit back slowly" },
    hardest: "Quads, glutes",
    helping: "Hamstrings, core",
    breathing: ["In as you sit back.", "Out as you stand.", NEVER_HOLD],
    form: ["Sit back as if a chair were there.", "Heels stay down.", "Knees point the same way as your toes."],
    everyday: "Reaching a low cupboard",
    easier: { how: "Go down only halfway.", setup: "Hands on the counter, go halfway down" },
  },
  legLift: {
    name: "Back leg lift",
    setup: "Hands on the counter, stand on one leg",
    cues: { effort: "Leg back", hold: "Squeeze", return: "Lower slowly" },
    hardest: "Glutes",
    helping: "Hamstrings, core",
    breathing: ["Out as you lift.", "In as you lower.", NEVER_HOLD],
    form: ["Stand tall, don't arch your back.", "Keep the moving leg straight.", "A small lift is enough."],
    everyday: "Climbing stairs and walking uphill",
    side: "leg",
    easier: { how: "Slide your toes back along the floor.", setup: "Hands on the counter, small movement" },
  },
  kneeLift: {
    name: "Knee lift",
    setup: "Hands on the counter, stand on one leg",
    cues: { effort: "Lift your knee", hold: "Balance", return: "Lower slowly" },
    hardest: "Core",
    helping: "Glutes, calves",
    breathing: ["Out as you lift.", "In as you lower.", NEVER_HOLD],
    form: ["Stand tall on the other leg.", "Lift without leaning back.", "Hands stay near the counter."],
    everyday: "Stepping over a curb or into a bath",
    side: "leg",
    easier: { how: "Lift your foot just off the floor.", setup: "Both hands on the counter, small lift" },
  },
  hipHinge: {
    name: "Hip hinge",
    setup: "Stand tall, soft knees",
    cues: { effort: "Stand tall", hold: "Pause", return: "Hips back, lean forward" },
    hardest: "Hamstrings, glutes",
    helping: "Back, core",
    breathing: ["In as you lean.", "Out as you stand.", NEVER_HOLD],
    form: ["Push your hips back first.", "Back long, not rounded.", "Hands stay close to your legs."],
    everyday: "Picking up a laundry basket",
    easier: { how: "Use empty hands, and lean only halfway.", setup: "Stand tall, empty hands" },
  },
  curl: {
    name: "Arm curl",
    setup: "Stand tall, arms by your sides",
    cues: { effort: "Bend your elbows", hold: "Squeeze", return: "Lower slowly" },
    hardest: "Biceps",
    helping: "Shoulders, core",
    breathing: ["Out as you lift.", "In as you lower.", NEVER_HOLD],
    form: ["Elbows stay by your ribs.", "Don't swing or lean back.", "Lower all the way."],
    everyday: "Carrying a grandchild or a full bag",
    easier: { how: "Use empty hands, and stop halfway.", setup: "Stand tall, empty hands" },
  },
  standingPress: {
    name: "Standing press",
    setup: "Stand tall, hands at your shoulders",
    cues: { effort: "Press up", hold: "Reach tall", return: "Lower slowly" },
    hardest: "Shoulders, triceps",
    helping: "Core",
    breathing: ["Out as you press.", "In as you lower.", NEVER_HOLD],
    form: ["Ribs down, don't arch your back.", "Soft knees.", "Shoulders away from your ears."],
    everyday: "Putting plates on a high shelf",
    easier: { how: "Use empty hands, and press only halfway.", setup: "Stand tall, empty hands" },
  },
  twoArmRow: {
    name: "Two-arm row",
    setup: "Lean from your hips, arms hanging",
    cues: { effort: "Pull to your ribs", hold: "Squeeze", return: "Lower slowly" },
    hardest: "Upper back",
    helping: "Biceps, core",
    breathing: ["Out as you pull.", "In as you lower.", NEVER_HOLD],
    form: ["Soft knees, back long.", "Elbows close to your sides.", "Stand up to rest if your back tires."],
    everyday: "Pulling open a heavy door",
    easier: { how: "Use empty hands, and pull only halfway.", setup: "Lean from your hips, empty hands" },
  },
  kickback: {
    name: "Arm press back",
    setup: "Lean from your hips, elbows by your ribs",
    cues: { effort: "Straighten your arms", hold: "Squeeze", return: "Bend slowly" },
    hardest: "Triceps",
    helping: "Back, core",
    breathing: ["Out as you straighten.", "In as you bend.", NEVER_HOLD],
    form: ["Only your forearms move.", "Back long, soft knees.", "Stand up to rest if your back tires."],
    everyday: "Pushing yourself up from an armchair",
    easier: { how: "Use empty hands, and stop halfway.", setup: "Lean from your hips, empty hands" },
  },
  narrowPushUp: {
    name: "Narrow push-up",
    setup: "Hands close together on the counter edge, feet back",
    cues: { effort: "Push away", hold: "Pause", return: "Lower your chest" },
    hardest: "Triceps",
    helping: "Chest, core",
    breathing: ["In as you lower.", "Out as you push away.", NEVER_HOLD],
    form: ["Hands under your shoulders.", "Elbows brush your ribs.", "One straight line, head to heels."],
    everyday: "Pushing a full cart",
    easier: { how: "Do it against a wall instead of the counter.", setup: "Hands on a wall, feet a step back" },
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

/** The set-up for the moves that use weight. */
const HOLDING: Record<Equipment, Partial<Record<MoveId, string>>> = {
  bottles: {
    supportedRow: "Lean on the chair, hold the bottle",
    standAndPress: "Sit tall, bottles at your shoulders",
    hipHinge: "Stand tall, bottles at your thighs",
    curl: "Stand tall, bottles by your sides",
    standingPress: "Stand tall, bottles at your shoulders",
    twoArmRow: "Lean from your hips, bottles hanging",
    kickback: "Lean from your hips, bottles by your ribs",
  },
  dumbbells: {
    supportedRow: "Lean on the chair, hold the dumbbell",
    standAndPress: "Sit tall, dumbbells at your shoulders",
    hipHinge: "Stand tall, dumbbells at your thighs",
    curl: "Stand tall, dumbbells by your sides",
    standingPress: "Stand tall, dumbbells at your shoulders",
    twoArmRow: "Lean from your hips, dumbbells hanging",
    kickback: "Lean from your hips, dumbbells by your ribs",
  },
  backpack: {
    supportedRow: "Lean on the chair, hold the backpack",
    standAndPress: "Sit tall, backpack held at your chest",
    hipHinge: "Stand tall, backpack at your thighs",
    curl: "Stand tall, backpack held in front",
    standingPress: "Stand tall, backpack held at your chest",
    twoArmRow: "Lean from your hips, backpack hanging",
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
