// Where her body is at each moment of each move. 0 is the start of the move,
// 1 is the far end. The drawing itself is in figure.tsx.

import type { MoveId } from "../lib/workout-clock";

/** The five moves, and the balance part of the strength check. */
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
};

export type Scene = {
  pose: (t: number, easier: boolean) => Pose;
  /** Where her ankles stand when her feet are flat. */
  ankleX: number;
  /** Left edge, top edge, width and height of the picture. */
  view: [number, number, number, number];
  /** Where the name of each hardest muscle sits, clear of her body. */
  names: Partial<Record<Muscle, Point>>;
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

export const SCENES: Record<PoseId, Scene> = {
  oneLegStand: {
    ankleX: 140,
    view: [58, 8, 250, 334],
    names: {},
    hardest: ["glutes"],
    helping: ["core", "calves"],
    pose: (t) => ({ hip: [141, 169], lean: 1, hand: [195, COUNTER_TOP - 5 - 16 * t], lift: 46 * t }),
  },
  chairStand: {
    ankleX: 196,
    view: [68, 0, 224, 342],
    names: { glutes: [12, 105], quads: [352, 262] },
    hardest: ["quads", "glutes"],
    helping: ["hams", "core"],
    pose(t, easier) {
      const body = standUp(t, easier);
      const reach: Point = [through([50, 62, 58, 10], t), through([66, 52, 56, 92], t)];
      return { ...body, hand: shift(shoulderAt(body.hip, body.lean), ...reach) };
    },
  },
  counterPushUp: {
    ankleX: 74,
    view: [40, 8, 300, 334],
    names: { chest: [185, 282], triceps: [352, 225] },
    hardest: ["chest", "triceps"],
    helping: ["shoulders", "core"],
    pose(t, easier) {
      if (easier) return { ...plank(116, mix(13, 25, t), 6), hand: [262, 112] };
      return { ...plank(74, mix(29, 43, t), 16), hand: [264, COUNTER_TOP - 5] };
    },
  },
  supportedRow: {
    ankleX: 122,
    view: [50, 8, 290, 334],
    names: { back: [56, 70] },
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
    names: { shoulders: [330, 60], glutes: [12, 105], quads: [352, 262] },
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
    names: { calves: [28, 215] },
    hardest: ["calves"],
    helping: ["core"],
    pose(t, easier) {
      const heel = (easier ? 17 : 34) * t;
      const ankle = ankleAt(140, heel);
      return { hip: shift(ankle, 2, -145), lean: 1, hand: [195, COUNTER_TOP - 5], heel };
    },
  },
};
