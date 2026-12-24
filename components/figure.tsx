// The woman and her chair, drawn from the side. One number moves her:
// 0 is sitting, 1 is standing.

type Point = [x: number, y: number];

const THIGH = 74;
const SHIN = 72;
const UPPER_ARM = 50;
const FOREARM = 46;
const ANKLE: Point = [196, 314];
const FLOOR = 330;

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
};

export const MUSCLE = { hardest: "#ff4f79", helping: "#ffb765" };

// Key moments of standing up: sitting, leaning in, lifting, standing.
const KEYS = {
  hipX: [136, 147, 177, 197],
  hipY: [243, 240, 206, 169],
  lean: [4, 39, 27, 1],
  handX: [50, 62, 58, 10],
  handY: [66, 52, 56, 92],
};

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
const shift = ([x, y]: Point, dx: number, dy: number): Point => [x + dx, y + dy];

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
 * A closed curve through points given along the line from a to b, and in front
 * of it. The body faces right, so "front" flips when the line runs upward.
 */
function shape(a: Point, b: Point, points: Point[], upward = false): string {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const flip = upward ? -1 : 1;
  const p = points.map(([along, front]): Point => [
    a[0] + ux * along + uy * front * flip,
    a[1] + uy * along - ux * front * flip,
  ]);
  const get = (i: number) => p[(i + p.length) % p.length];
  const curves = p.map((_, i) => {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const c1 = shift(p1, (p2[0] - p0[0]) / 6, (p2[1] - p0[1]) / 6);
    const c2 = shift(p2, (p1[0] - p3[0]) / 6, (p1[1] - p3[1]) / 6);
    return `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  });
  return `M${n(p[0][0])} ${n(p[0][1])}${curves.join("")}Z`;
}

function Shoe({ at, color, sole }: { at: Point; color: string; sole: string }) {
  const x = at[0];
  const floor = at[1] + 16;
  return (
    <>
      <path
        d={`M${x - 11} ${floor - 5}V${floor - 17}Q${x - 2} ${floor - 13} ${x + 9} ${floor - 19}Q${x + 17} ${floor - 11} ${x + 28} ${floor - 10}Q${x + 35} ${floor - 9} ${x + 34} ${floor - 4}Z`}
        fill={color}
      />
      <rect x={x - 12} y={floor - 5} width={47} height={5} rx={2.5} fill={sole} />
    </>
  );
}

function Leg({ hip, knee, ankle, far }: { hip: Point; knee: Point; ankle: Point; far?: boolean }) {
  const color = far ? COLOR.leggingsFar : COLOR.leggings;
  return (
    <>
      <path d={limb(knee, ankle, 7, 6.5)} fill={far ? COLOR.skinFar : COLOR.skin} />
      <Shoe
        at={ankle}
        color={far ? COLOR.shoeFar : COLOR.shoe}
        sole={far ? COLOR.soleFar : COLOR.sole}
      />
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

const CUSHION = 12;

function Chair({ cushion }: { cushion: boolean }) {
  return (
    <>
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
    </>
  );
}

export function ChairStandFigure({ position, cushion = false }: { position: number; cushion?: boolean }) {
  const t = position * position * (3 - 2 * position);
  const lift = cushion ? CUSHION : 0;
  const hipY = [KEYS.hipY[0] - lift, KEYS.hipY[1] - lift, KEYS.hipY[2], KEYS.hipY[3]];
  const lean = through(KEYS.lean, t);
  const [sin, cos] = [Math.sin((lean * Math.PI) / 180), Math.cos((lean * Math.PI) / 180)];
  const from = (base: Point, up: number, front: number): Point => [
    base[0] + sin * up + cos * front,
    base[1] - cos * up + sin * front,
  ];

  const hip: Point = [through(KEYS.hipX, t), through(hipY, t)];
  const shoulder = from(hip, 84, 0);
  const hand = shift(shoulder, through(KEYS.handX, t), through(KEYS.handY, t));
  const knee = bend(hip, ANKLE, THIGH, SHIN, -1);
  const elbow = bend(shoulder, hand, UPPER_ARM, FOREARM, 1);

  const farHip = shift(hip, 5, -2);
  const farAnkle = shift(ANKLE, 10, -3);
  const farKnee = bend(farHip, farAnkle, THIGH, SHIN, -1);
  const farShoulder = shift(shoulder, 5, 1);
  const farHand = shift(hand, 7, -3);
  const farElbow = bend(farShoulder, farHand, UPPER_ARM, FOREARM, 1);

  const neck = from(shoulder, 6, 0);
  const head = shift(neck, 5 + Math.sin((lean * 0.7 * Math.PI) / 180) * 30, -27);
  const chest = from(hip, 100, 0);

  return (
    <svg
      className="figure"
      viewBox="58 8 224 334"
      role="img"
      aria-label="A woman doing a chair stand. Her front thighs and buttocks are lit as working hardest. Her back thighs and core are lit as helping."
    >
      <rect x={-1000} y={FLOOR} width={2400} height={12} fill="#f0d5de" />
      <Arm shoulder={farShoulder} elbow={farElbow} hand={farHand} far />
      <Leg hip={farHip} knee={farKnee} ankle={farAnkle} far />
      <Chair cushion={cushion} />

      <path
        d={shape(hip, chest, [
          [-14, 6], [6, 18], [28, 17], [28, -14], [10, -21], [-9, -20], [-18, -8],
        ], true)}
        fill={COLOR.leggings}
      />
      <Leg hip={hip} knee={knee} ankle={ANKLE} />
      <path
        d={shape(hip, knee, [[12, 6], [30, 15], [50, 13.5], [66, 9], [50, 4], [28, 2]])}
        fill={MUSCLE.hardest}
      />
      <path
        d={shape(hip, knee, [[24, -8], [42, -6], [62, -6.5], [58, -11], [40, -13.5], [24, -14]])}
        fill={MUSCLE.helping}
      />
      <path
        d={shape(hip, chest, [[-13, -9], [2, -6], [14, -11], [8, -19], [-7, -18.5]], true)}
        fill={MUSCLE.hardest}
      />

      <path d={limb(neck, head, 9, 7.5)} fill={COLOR.skin} />
      <path
        d={shape(hip, chest, [
          [16, 19], [34, 17], [54, 22], [68, 21], [82, 11], [92, 3], [92, -7], [82, -15], [62, -18],
          [40, -14], [16, -18],
        ], true)}
        fill={COLOR.top}
      />
      <path
        d={shape(hip, chest, [[20, 15], [34, 13.5], [48, 14], [47, 5], [34, 4], [20, 6]], true)}
        fill={MUSCLE.helping}
      />
      <Head at={head} turn={lean * 0.35} />
      <Arm shoulder={shoulder} elbow={elbow} hand={hand} />
    </svg>
  );
}
