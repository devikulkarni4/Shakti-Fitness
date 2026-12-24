// The woman and what she trains with, drawn from the side. Her poses are in
// poses.ts. `position` moves her: 0 is the start of a move, 1 is the far end.

import type { Equipment } from "../lib/equipment";
import {
  ankleAt, BALL, COUNTER_TOP, CUSHION, FLOOR, FOREARM, radians, SCENES, SHIN, shift, shoulderAt, THIGH, UPPER_ARM,
} from "./poses";
import type { Muscle, Point, PoseId } from "./poses";

const COLOR = {
  skin: "#b9785a",
  skinFar: "#9c6249",
  hair: "#cdc5d0",
  hairShade: "#b4a9b9",
  top: "#eda9bb",
  topFar: "#d88fa4",
  leggings: "#5b2a4c",
  leggingsFar: "#45203a",
  shoe: "#fffdfd",
  shoeFar: "#e9dde3",
  sole: "#8d6480",
  soleFar: "#74506a",
  wood: "#cf9b6d",
  woodFar: "#b17f54",
  weight: "#8c6f93",
  pack: "#5fa3a8",
  packDark: "#427f86",
  counter: "#e6cbd6",
  counterTop: "#a8789a",
};

export const MUSCLE = { hardest: "#ff4f79", helping: "#ffb765", edge: "#35102b" };

const NAMES: Partial<Record<Muscle, string>> = {
  quads: "Front thighs",
  glutes: "Buttocks",
  calves: "Calves",
  chest: "Chest",
  back: "Upper back",
  triceps: "Back of arms",
  shoulders: "Shoulders",
};

/** The picture when she stands alone. */
const ALONE = [150, 6, 84, 330];

/** Where a knee or elbow sits between two joints. `side` picks which way it bends. */
function bend(from: Point, to: Point, a: number, b: number, side: 1 | -1): Point {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const reach = Math.min(Math.hypot(dx, dy), a + b - 0.01);
  const angle =
    Math.atan2(dy, dx) + side * Math.acos((a * a + reach * reach - b * b) / (2 * a * reach));
  return [from[0] + a * Math.cos(angle), from[1] + a * Math.sin(angle)];
}

const n = (value: number) => value.toFixed(1);

/** A limb that tapers from one joint to the next. */
function limb(a: Point, b: Point, ra: number, rb: number): string {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const spread = Math.acos((ra - rb) / length);
  const on = (c: Point, r: number, t: number) =>
    `${n(c[0] + r * Math.cos(t))} ${n(c[1] + r * Math.sin(t))}`;
  const [up, down] = [angle - spread, angle + spread];
  return `M${on(a, ra, down)}A${ra} ${ra} 0 1 1 ${on(a, ra, up)}L${on(b, rb, up)}A${rb} ${rb} 0 0 1 ${on(b, rb, down)}Z`;
}

/**
 * A point given along the line from a to b, and in front of it. The body faces
 * right, so "front" flips when the line runs upward.
 */
function beside(a: Point, b: Point, [along, front]: Point, upward = false): Point {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const flip = upward ? -1 : 1;
  return [a[0] + ux * along + uy * front * flip, a[1] + uy * along - ux * front * flip];
}

/** A closed curve through points given beside the line from a to b. */
function shape(a: Point, b: Point, points: Point[], upward = false): string {
  const p = points.map((point) => beside(a, b, point, upward));
  const get = (i: number) => p[(i + p.length) % p.length];
  const curves = p.map((_, i) => {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const c1 = shift(p1, (p2[0] - p0[0]) / 6, (p2[1] - p0[1]) / 6);
    const c2 = shift(p2, (p1[0] - p3[0]) / 6, (p1[1] - p3[1]) / 6);
    return `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  });
  return `M${n(p[0][0])} ${n(p[0][1])}${curves.join("")}Z`;
}

function Shoe({ x, heel, color, sole }: { x: number; heel: number; color: string; sole: string }) {
  return (
    <g transform={`rotate(${n(heel)} ${x + BALL} ${FLOOR})`}>
      <path
        d={`M${x - 11} ${FLOOR - 5}V${FLOOR - 17}Q${x - 2} ${FLOOR - 13} ${x + 9} ${FLOOR - 19}Q${x + 17} ${FLOOR - 11} ${x + 28} ${FLOOR - 10}Q${x + 35} ${FLOOR - 9} ${x + 34} ${FLOOR - 4}Z`}
        fill={color}
      />
      <rect x={x - 12} y={FLOOR - 5} width={47} height={5} rx={2.5} fill={sole} />
    </g>
  );
}

type LegProps = { hip: Point; knee: Point; ankle: Point; footX: number; heel: number; lift?: number; far?: boolean };

function Leg({ hip, knee, ankle, footX, heel, lift = 0, far }: LegProps) {
  const color = far ? COLOR.leggingsFar : COLOR.leggings;
  return (
    <>
      <path d={limb(knee, ankle, 7, 6.5)} fill={far ? COLOR.skinFar : COLOR.skin} />
      <g transform={`translate(${n(-lift * 0.6)} ${n(-lift)})`}>
        <Shoe
          x={footX}
          heel={heel}
          color={far ? COLOR.shoeFar : COLOR.shoe}
          sole={far ? COLOR.soleFar : COLOR.sole}
        />
      </g>
      <path
        d={shape(knee, ankle, [
          [-7, 11], [8, 12.6], [22, 11], [40, 9], [61, 7.5], [61, -7], [44, -10], [24, -15], [6, -12],
        ])}
        fill={color}
      />
      <path d={limb(hip, knee, 19, 13)} fill={color} />
    </>
  );
}

function Arm({ shoulder, elbow, hand, far }: { shoulder: Point; elbow: Point; hand: Point; far?: boolean }) {
  const skin = far ? COLOR.skinFar : COLOR.skin;
  const sleeve: Point = [
    shoulder[0] + (elbow[0] - shoulder[0]) * 0.5,
    shoulder[1] + (elbow[1] - shoulder[1]) * 0.5,
  ];
  return (
    <>
      <path d={limb(shoulder, elbow, 9.5, 7.5)} fill={skin} />
      <path d={limb(elbow, hand, 7.5, 5)} fill={skin} />
      <path
        d={shape(elbow, hand, [[42, 5], [50, 6.5], [60, 3], [60, -2], [51, -5.5], [42, -5]])}
        fill={skin}
      />
      <path d={limb(shoulder, sleeve, 12, 10.5)} fill={far ? COLOR.topFar : COLOR.top} />
    </>
  );
}

function Head({ at, turn }: { at: Point; turn: number }) {
  return (
    <g transform={`translate(${n(at[0])} ${n(at[1])}) rotate(${n(turn)})`}>
      <path
        d="M-14 -8C-13 -20 12 -24 16 -9C16.500 -6 16 -4 17 -2C18.500 1 21 3.500 20.500 5C20 6.300 17.500 6 17.300 7.500C17.200 8.700 18.300 9 18 10.300C17.700 11.500 16.500 11.500 16.700 12.800C17.200 16 15.500 19.500 11.500 20C6 20.500 -1 18 -5 13C-11 10 -15 2 -14 -8Z"
        fill={COLOR.skin}
      />
      <path d="M-17 -15C-30 -17 -36 -6 -34 6C-33 13 -36 17 -39 19C-30 20 -24 13 -24 5C-24 -1 -22 -5 -17 -6Z" fill={COLOR.hairShade} />
      <path
        d="M16 -11C15 -23 0 -29 -12 -23C-22 -17 -24 -5 -21 4C-19 10 -14 14 -9 13C-7 10 -8 6 -8 2C-8 -3 -5 -5 -1 -6C6 -8 12 -7 16 -11Z"
        fill={COLOR.hair}
      />
      <path
        d="M13 -15C2 -19 -12 -14 -20 -4M10 -19C-2 -23 -14 -18 -21 -9"
        fill="none"
        stroke={COLOR.hairShade}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <ellipse cx={-4} cy={2} rx={3.6} ry={5} fill={COLOR.skinFar} />
      <circle cx={-4} cy={9} r={1.6} fill="#fff" />
      <path d="M8.500 -5.500Q11.500 -7.500 14.500 -6" fill="none" stroke={COLOR.hairShade} strokeWidth={1.8} strokeLinecap="round" />
      <ellipse cx={12} cy={-0.5} rx={1.4} ry={1.9} fill="#35102b" />
      <path d="M16 10.800Q13 13 10.500 11" fill="none" stroke="#7d3f35" strokeWidth={1.4} strokeLinecap="round" />
    </g>
  );
}

function Chair({ x = 0, cushion = false }: { x?: number; cushion?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g fill={COLOR.woodFar}>
        <rect x={108} y={266} width={7} height={FLOOR - 270} />
        <rect x={164} y={266} width={7} height={FLOOR - 270} />
      </g>
      <g fill={COLOR.wood}>
        <path d={`M92 168Q91 161 97 161Q102 161 103 167L108 264H99Z`} />
        <rect x={98} y={261} width={80} height={9} rx={4} />
        {cushion && <rect x={104} y={261 - CUSHION} width={72} height={CUSHION + 1} rx={6} fill="#a8789a" />}
        <path d={`M100 268H108L105 ${FLOOR}H97Z`} />
        <path d={`M168 268H176L179 ${FLOOR}H171Z`} />
      </g>
    </g>
  );
}


function Counter({ x }: { x: number }) {
  return (
    <>
      <rect x={x + 8} y={COUNTER_TOP} width={400} height={FLOOR - COUNTER_TOP} fill={COLOR.counter} />
      <rect x={x + 30} y={COUNTER_TOP + 26} width={60} height={FLOOR - COUNTER_TOP - 44} rx={5} fill="#d8b5c4" />
      <rect x={x} y={COUNTER_TOP} width={408} height={10} rx={3} fill={COLOR.counterTop} />
    </>
  );
}

const Wall = ({ x }: { x: number }) => (
  <rect x={x} y={-400} width={600} height={FLOOR + 400} fill={COLOR.counter} />
);

function Bottle({ at }: { at: Point }) {
  return (
    <g transform={`translate(${n(at[0])} ${n(at[1])})`}>
      <rect x={-18} y={-7} width={32} height={14} rx={5} fill="#d5eef4" stroke="#7fb4c4" strokeWidth={1.5} />
      <rect x={14} y={-4} width={7} height={8} rx={2} fill="#4f8ea3" />
    </g>
  );
}

function Dumbbell({ at }: { at: Point }) {
  return (
    <g transform={`translate(${n(at[0])} ${n(at[1])})`} fill={COLOR.weight}>
      <rect x={-14} y={-2.5} width={28} height={5} rx={2.5} fill={COLOR.sole} />
      {[-21, 11].map((x) => <rect key={x} x={x} y={-9} width={10} height={18} rx={3.5} />)}
    </g>
  );
}

/** Held by its top loop in one hand, or between both hands. */
function Backpack({ at, held }: { at: Point; held: "hanging" | "between" }) {
  const [x, y] = held === "hanging" ? at : shift(at, 6, -24);
  return (
    <g transform={`translate(${n(x)} ${n(y)})`}>
      <path d="M-8 8Q-8 -3 0 -3Q8 -3 8 8" fill="none" stroke={COLOR.packDark} strokeWidth={3.5} />
      <rect x={-18} y={5} width={36} height={43} rx={11} fill={COLOR.pack} />
      <rect x={-12} y={25} width={24} height={17} rx={5} fill={COLOR.packDark} />
    </g>
  );
}

/** What each move happens at, drawn behind her or in front of her. */
function Props({ move, easier }: { move: PoseId; easier: boolean }) {
  if (move === "counterPushUp") return easier ? <Wall x={266} /> : <Counter x={254} />;
  if (move === "heelRaise" || move === "oneLegStand") return <Counter x={186} />;
  if (move === "supportedRow") return <Chair x={152} />;
  return <Chair cushion={easier && move === "chairStand"} />;
}

type FigureProps = {
  move: PoseId;
  position: number;
  equipment?: Equipment;
  easier?: boolean;
  mirrored?: boolean;
  /** Points a name at each muscle that works hardest. */
  named?: boolean;
  /** Just her, without the chair or the floor. */
  alone?: boolean;
};

export function Figure({ move, position, equipment = "bottles", easier = false, mirrored = false, named, alone }: FigureProps) {
  const scene = SCENES[move];
  const t = position * position * (3 - 2 * position);
  const { hip, lean, hand, farHand, heel = 0, lift = 0 } = scene.pose(t, easier);
  const footX = move === "counterPushUp" && easier ? 116 : scene.ankleX;

  const [sin, cos] = [Math.sin(radians(lean)), Math.cos(radians(lean))];
  const shoulder = shoulderAt(hip, lean);
  const ankle = ankleAt(footX, heel);
  const knee = bend(hip, ankle, THIGH, SHIN, -1);
  const elbow = bend(shoulder, hand, UPPER_ARM, FOREARM, 1);

  const farHip = shift(hip, 5, -2);
  const farAnkle = shift(ankle, 10 - lift * 0.6, -3 - lift);
  const farKnee = bend(farHip, farAnkle, THIGH, SHIN, -1);
  const farShoulder = shift(shoulder, 5, 1);
  const farHandAt = farHand ?? shift(hand, 7, -3);
  const farElbow = bend(farShoulder, farHandAt, UPPER_ARM, FOREARM, 1);

  const neck = shift(shoulder, sin * 6, -cos * 6);
  const headLean = radians(lean * 0.7);
  const head = shift(neck, 5 + Math.sin(headLean) * 30, -Math.cos(headLean) * 27);
  const chest = shift(hip, sin * 100, -cos * 100);

  const lit = (muscle: Muscle) =>
    scene.hardest.includes(muscle) ? MUSCLE.hardest : scene.helping.includes(muscle) ? MUSCLE.helping : null;
  const paint = (muscle: Muscle, path: string) => {
    const color = lit(muscle);
    return color && <path d={path} fill={color} stroke={MUSCLE.edge} strokeWidth={1.3} />;
  };

  const lifting = move === "standAndPress" || (move === "supportedRow" && !easier);
  const Weight = { bottles: Bottle, dumbbells: Dumbbell, backpack: null, nothing: null }[equipment];
  const [left, y, width, height] = alone ? ALONE : scene.view;
  const across = (x: number) => (mirrored ? 2 * left + width - x : x);

  // The middle of each muscle that can be named.
  const middles: Partial<Record<Muscle, Point>> = {
    quads: beside(hip, knee, [42, 10]),
    glutes: beside(hip, chest, [2, -13], true),
    calves: beside(knee, ankle, [26, -8]),
    chest: beside(hip, chest, [66, 12], true),
    back: beside(hip, chest, [60, -8], true),
    triceps: beside(shoulder, elbow, [28, -5]),
    shoulders: shoulder,
  };
  const names = named ? (Object.keys(scene.names) as Muscle[]).map((muscle) => ({
    muscle,
    from: scene.names[muscle]!,
    to: middles[muscle]!,
  })) : [];

  const drawing = (
    <svg className="figure" viewBox={`${left} ${y} ${width} ${height}`} aria-hidden="true">
      <g transform={mirrored ? `translate(${2 * left + width} 0) scale(-1 1)` : undefined}>
        {!farHand && <Arm shoulder={farShoulder} elbow={farElbow} hand={farHandAt} far />}
        {Weight && move === "standAndPress" && <Weight at={farHandAt} />}
        <Leg hip={farHip} knee={farKnee} ankle={farAnkle} footX={footX + 10} heel={heel} lift={lift} far />
        {!alone && <Props move={move} easier={easier} />}
        {farHand && <Arm shoulder={farShoulder} elbow={farElbow} hand={farHandAt} far />}

        <path
          d={shape(hip, chest, [
            [-14, 6], [6, 18], [28, 17], [28, -14], [10, -21], [-9, -20], [-18, -8],
          ], true)}
          fill={COLOR.leggings}
        />
        <Leg hip={hip} knee={knee} ankle={ankle} footX={footX} heel={heel} />
        {paint("quads", shape(hip, knee, [[12, 6], [30, 15], [50, 13.5], [66, 9], [50, 4], [28, 2]]))}
        {paint("hams", shape(hip, knee, [[24, -8], [42, -6], [62, -6.5], [58, -11], [40, -13.5], [24, -14]]))}
        {paint("calves", shape(knee, ankle, [[8, -2], [26, -2], [46, -3], [44, -9], [26, -13.5], [9, -11]]))}
        {paint("glutes", shape(hip, chest, [[-13, -9], [2, -6], [14, -11], [8, -19], [-7, -18.5]], true))}

        <path d={limb(neck, head, 9, 7.5)} fill={COLOR.skin} />
        <path
          d={shape(hip, chest, [
            [16, 19], [34, 17], [54, 22], [68, 21], [82, 11], [92, 3], [92, -7], [82, -15], [62, -18],
            [40, -14], [16, -18],
          ], true)}
          fill={COLOR.top}
        />
        {paint("core", shape(hip, chest, [[20, 15], [34, 13.5], [48, 14], [47, 5], [34, 4], [20, 6]], true))}
        {paint("chest", shape(hip, chest, [[54, 19], [66, 19], [78, 11], [76, 1], [64, 3], [54, 8]], true))}
        {paint("back", shape(hip, chest, [[38, -3], [56, 0], [76, -2], [80, -11], [62, -15.5], [42, -11.5]], true))}
        <Head at={head} turn={lean * 0.35} />
        {lifting && Weight && <Weight at={hand} />}
        {lifting && equipment === "backpack" && (
          <Backpack at={hand} held={move === "supportedRow" ? "hanging" : "between"} />
        )}
        <Arm shoulder={shoulder} elbow={elbow} hand={hand} />
        {paint("triceps", shape(shoulder, elbow, [[14, -1], [28, 0], [44, -1], [43, -6.5], [28, -9], [14, -8.5]]))}
        {paint("biceps", shape(shoulder, elbow, [[14, 1], [28, 0], [44, 1], [43, 6.5], [28, 9], [14, 8.5]]))}
        {lit("shoulders") && <circle cx={shoulder[0]} cy={shoulder[1]} r={9} fill={lit("shoulders")!} stroke={MUSCLE.edge} strokeWidth={1.3} />}
      </g>
      {!alone && <rect x={-2000} y={FLOOR} width={4400} height={12} fill="#f0d5de" />}
      {names.map(({ muscle, from, to }) => (
        <line key={muscle} x1={across(from[0])} y1={from[1]} x2={across(to[0])} y2={to[1]} />
      ))}
    </svg>
  );
  if (!named) return drawing;

  // The names are page text, so they keep their size however big she is drawn.
  const unit = `min(100cqw / ${width}, 100cqh / ${height})`;
  return (
    <div className="pointed" aria-hidden="true">
      {drawing}
      {names.map(({ muscle, from }) => (
        <span
          key={muscle}
          style={{
            left: `clamp(4.25rem, 50% + ${across(from[0]) - left - width / 2} * ${unit}, 100% - 4.25rem)`,
            top: `calc(50% + ${from[1] - y - height / 2} * ${unit})`,
          }}
        >
          {NAMES[muscle]}
        </span>
      ))}
    </div>
  );
}
