// Where her body is at each moment of each move. 0 is the start of the move,
// 1 is the far end. The drawing itself is in figure.tsx.

import type { MoveId } from "../lib/workout-clock";

/** Every move, and the balance part of the strength check. */
export type PoseId = MoveId | "oneLegStand";

export type Point = [x: number, y: number];
export type Muscle =
  | "quads" | "glutes" | "hams" | "core" | "chest" | "triceps" | "shoulders" | "back" | "biceps" | "calves";

export type Pose = {
  hip: Point;
  /** Degrees forward from upright. */
  lean: number;
  hand: Point;
  /** Left out when both arms do the same thing. */
  farHand?: Point;
  /** Degrees the heels are lifted. */
  heel?: number;
  /** How far the far foot is off the floor. */
  lift?: number;
  /** How far the far foot is behind the near one. It follows the lift if left out. */
  back?: number;
};

export type Scene = {
  pose: (t: number, easier: boolean) => Pose;
  /** Where her ankles stand when her feet are flat. */
  ankleX: number;
  /** Left edge, top edge, width and height of the picture. */
  view: [number, number, number, number];
  hardest: Muscle[];
  helping: Muscle[];
};

export const FLOOR = 330;
export const THIGH = 74;
export const SHIN = 72;
export const TORSO = 84;
export const UPPER_ARM = 50;
export const FOREARM = 46;
export const CUSHION = 12;
export const COUNTER_TOP = 168;
const ANKLE_HEIGHT = 16;
/** The ball of the foot, in front of the ankle, where a lifted heel turns. */
export const BALL = 26;

export const radians = (degrees: number) => (degrees * Math.PI) / 180;
export const shift = ([x, y]: Point, dx: number, dy: number): Point => [x + dx, y + dy];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A smooth path through evenly spaced key values, still at both ends. */
function through(keys: number[], t: number): number {
  const last = keys.length - 1;
  const i = Math.min(Math.floor(t * last), last - 1);
  const f = t * last - i;
  const slope = (k: number) => (k === 0 || k === last ? 0 : (keys[k + 1] - keys[k - 1]) / 2);
  const f2 = f * f;
  const f3 = f2 * f;
  return (
    (2 * f3 - 3 * f2 + 1) * keys[i] +
    (f3 - 2 * f2 + f) * slope(i) +
    (3 * f2 - 2 * f3) * keys[i + 1] +
    (f3 - f2) * slope(i + 1)
  );
}

export function ankleAt(x: number, heel = 0): Point {
  const [sin, cos] = [Math.sin(radians(heel)), Math.cos(radians(heel))];
  return [x + BALL - BALL * cos + ANKLE_HEIGHT * sin, FLOOR - BALL * sin - ANKLE_HEIGHT * cos];
}

export function shoulderAt(hip: Point, lean: number): Point {
  return shift(hip, Math.sin(radians(lean)) * TORSO, -Math.cos(radians(lean)) * TORSO);
}

/** Getting up from the chair, from sitting to standing tall. */
function standUp(t: number, cushion: boolean) {
  const lift = cushion ? CUSHION : 0;
  return {
    hip: [through([136, 147, 177, 197], t), through([243 - lift, 240 - lift, 206, 169], t)] as Point,
    lean: through([4, 39, 27, 1], t),
  };
}

/** A straight line from feet to shoulders, leaning on the hands. */
function plank(ankleX: number, lean: number, heel: number) {
  const legs = THIGH + SHIN - 0.5;
  const hip = shift(ankleAt(ankleX, heel), Math.sin(radians(lean)) * legs, -Math.cos(radians(lean)) * legs);
  return { hip, lean, heel };
}

/** Standing tall, arms ready to move. */
const TALL = { hip: [141, 169] as Point, lean: 1 };
/** Leaning from the hips with soft knees, back long. */
const BENT = { hip: [100, 177] as Point, lean: 58 };

const counterPushUp: Scene = {
  ankleX: 74,
  view: [40, 8, 300, 334],
  hardest: ["chest", "triceps"],
  helping: ["shoulders", "core"],
  pose(t, easier) {
    if (easier) return { ...plank(116, mix(13, 25, t), 6), hand: [262, 112] };
    return { ...plank(74, mix(29, 43, t), 16), hand: [264, COUNTER_TOP - 5] };
  },
};

export const SCENES: Record<PoseId, Scene> = {
  oneLegStand: {
    ankleX: 140,
    view: [58, 8, 250, 334],
    hardest: ["glutes"],
    helping: ["core", "calves"],
    pose: (t) => ({ hip: [141, 169], lean: 1, hand: [195, COUNTER_TOP - 5 - 16 * t], lift: 46 * t }),
  },
  chairStand: {
    ankleX: 196,
    view: [68, 0, 224, 342],
    hardest: ["quads", "glutes"],
    helping: ["hams", "core"],
    pose(t, easier) {
      const body = standUp(t, easier);
      const reach: Point = [through([50, 62, 58, 10], t), through([66, 52, 56, 92], t)];
      return { ...body, hand: shift(shoulderAt(body.hip, body.lean), ...reach) };
    },
  },
  counterPushUp,
  narrowPushUp: { ...counterPushUp, hardest: ["triceps"], helping: ["chest", "core"] },
  counterSquat: {
    ankleX: 140,
    view: [50, 8, 258, 334],
    hardest: ["quads", "glutes"],
    helping: ["hams", "core"],
    pose(full, easier) {
      const t = easier ? full * 0.5 : full;
      return { hip: [mix(141, 109, t), mix(169, 206, t)], lean: mix(1, 31, t), hand: [195, COUNTER_TOP - 5] };
    },
  },
  legLift: {
    ankleX: 140,
    view: [40, 8, 268, 334],
    hardest: ["glutes"],
    helping: ["hams", "core"],
    pose(full, easier) {
      const t = easier ? full * 0.5 : full;
      return { ...TALL, lean: mix(1, 7, t), hand: [195, COUNTER_TOP - 5], lift: 17 * t, back: 62 * t };
    },
  },
  kneeLift: {
    ankleX: 140,
    view: [58, 8, 250, 334],
    hardest: ["core"],
    helping: ["glutes", "calves"],
    pose: (t, easier) => ({ ...TALL, hand: [195, COUNTER_TOP - 5], lift: (easier ? 24 : 52) * t, back: (easier ? 12 : 24) * t }),
  },
  hipHinge: {
    ankleX: 140,
    view: [56, 8, 224, 334],
    hardest: ["hams", "glutes"],
    helping: ["back", "core"],
    pose(full, easier) {
      const t = easier ? full * 0.55 : full;
      const body = { hip: [mix(141, 116, t), mix(169, 177, t)] as Point, lean: mix(1, 60, t) };
      return { ...body, hand: shift(shoulderAt(body.hip, body.lean), mix(8, 2, t), 91) };
    },
  },
  curl: {
    ankleX: 140,
    view: [56, 8, 200, 334],
    hardest: ["biceps"],
    helping: ["shoulders", "core"],
    pose(full, easier) {
      const t = easier ? full * 0.6 : full;
      const elbow = shift(shoulderAt(TALL.hip, TALL.lean), -2, UPPER_ARM - 0.5);
      const turn = radians(mix(80, -62, t));
      return { ...TALL, hand: shift(elbow, FOREARM * Math.cos(turn), FOREARM * Math.sin(turn)) };
    },
  },
  standingPress: {
    ankleX: 140,
    view: [46, -40, 220, 382],
    hardest: ["shoulders", "triceps"],
    helping: ["core"],
    pose(full, easier) {
      const t = easier ? full * 0.5 : full;
      const shoulder = shoulderAt(TALL.hip, TALL.lean);
      return { ...TALL, hand: shift(shoulder, mix(22, 8, t) + 72 * t * (1 - t), mix(4, -93, t)) };
    },
  },
  twoArmRow: {
    ankleX: 122,
    view: [36, 8, 240, 334],
    hardest: ["back"],
    helping: ["biceps", "core"],
    pose(full, easier) {
      const t = easier ? full * 0.55 : full;
      const [x, y] = shoulderAt(BENT.hip, BENT.lean);
      return { ...BENT, hand: [mix(x + 2, x - 38, t), mix(y + 92, y + 42, t)] };
    },
  },
  kickback: {
    ankleX: 122,
    view: [36, 8, 240, 334],
    hardest: ["triceps"],
    helping: ["back", "core"],
    pose(full, easier) {
      const t = easier ? full * 0.6 : full;
      const elbow = shift(shoulderAt(BENT.hip, BENT.lean), -42, 26);
      const turn = radians(mix(78, 144, t));
      return { ...BENT, hand: shift(elbow, FOREARM * Math.cos(turn), FOREARM * Math.sin(turn)) };
    },
  },
  supportedRow: {
    ankleX: 122,
    view: [50, 8, 290, 334],
    hardest: ["back"],
    helping: ["biceps", "core"],
    pose(full, easier) {
      const t = easier ? full * 0.55 : full;
      const hip: Point = [98, 179];
      const [x, y] = shoulderAt(hip, 64);
      return {
        hip,
        lean: 64,
        hand: [mix(x + 2, x - 42, t), mix(y + 92, y + 40, t)],
        farHand: [250, 158],
      };
    },
  },
  standAndPress: {
    ankleX: 196,
    view: [62, -40, 244, 382],
    hardest: ["quads", "glutes", "shoulders"],
    helping: ["triceps", "core"],
    pose(t, easier) {
      const body = standUp(Math.min(1, t / 0.6), false);
      const press = easier ? 0 : through([0, 1], Math.max(0, (t - 0.5) / 0.5));
      const shoulder = shoulderAt(body.hip, body.lean);
      return { ...body, hand: shift(shoulder, mix(22, 8, press) + 72 * press * (1 - press), mix(4, -93, press)) };
    },
  },
  heelRaise: {
    ankleX: 140,
    view: [58, -12, 250, 354],
    hardest: ["calves"],
    helping: ["core"],
    pose(t, easier) {
      const heel = (easier ? 17 : 34) * t;
      const ankle = ankleAt(140, heel);
      return { hip: shift(ankle, 2, -145), lean: 1, hand: [195, COUNTER_TOP - 5], heel };
    },
  },
};
