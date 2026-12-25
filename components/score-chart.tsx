const WIDTH = 300;
const HEIGHT = 170;
const TOP = 24;
const BASE = 140;
const SIDE = 30;

const yOf = (score: number) => BASE - (score / 100) * (BASE - TOP);

/** Her test totals over time. Every point carries its number. Tests still ahead are empty places on the baseline. */
export function ScoreChart({ tests }: { tests: [label: string, score: number | null][] }) {
  const step = (WIDTH - SIDE * 2) / (tests.length - 1);
  const points = tests.map(([label, score], i) => ({ label, score, x: SIDE + i * step }));
  const done = points.filter((point): point is typeof point & { score: number } => point.score !== null);
  return (
    <svg className="score-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={done.map(({ label, score }) => `${label}: ${score}`).join(", ") + ". 100 is a good level."}>
      <line className="good" x1={0} x2={WIDTH} y1={yOf(100)} y2={yOf(100)} />
      <text x={0} y={yOf(100) - 7}>Good level, 100</text>
      <line x1={0} x2={WIDTH} y1={BASE} y2={BASE} />
      <polyline points={done.map(({ x, score }) => `${x},${yOf(score)}`).join(" ")} />
      {points.map(({ label, score, x }) => (
        <g key={label} textAnchor="middle">
          {score === null ? <circle className="ahead" cx={x} cy={BASE} r={4} /> : (
            <>
              <circle cx={x} cy={yOf(score)} r={6} />
              <text className="value" x={x} y={yOf(score) + 24}>{score}</text>
            </>
          )}
          <text x={x} y={BASE + 22}>{label}</text>
        </g>
      ))}
    </svg>
  );
}
