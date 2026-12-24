import Link from "next/link";
import { AREAS, SAMPLE_CHECK, scoreOf } from "../lib/strength-score";

// Made up, and labeled so on screen.
const SAMPLE_WEEK_4 = { legs: 14, push: 12, balance: 24 };
const SAMPLE_WORKOUTS = [2, 1, 2, 2];

export function ProgressScreen() {
  const first = scoreOf(SAMPLE_CHECK)!;
  const latest = scoreOf(SAMPLE_WEEK_4)!;
  const total = SAMPLE_WORKOUTS.reduce((a, b) => a + b);

  return (
    <main className="score">
      <section className="total">
        <h1>Week 4<span className="tag">Sample</span></h1>
        <p className="huge">
          {latest.total}
          <span>was {first.total} in week 1</span>
        </p>
        <p>An example, not a promise.</p>
      </section>

      <section className="details">
        <ul className="bars">
          {latest.parts.map(({ area, score }, i) => (
            <li key={area}>
              <b>{AREAS[area].name}</b>
              <span>was {first.parts[i].score}</span>
              <b>{score}</b>
              <i>
                <i className="gain" style={{ width: `${score}%` }} />
                <i style={{ width: `${first.parts[i].score}%` }} />
              </i>
            </li>
          ))}
        </ul>
        <div>
          <h2>{total} workouts in four weeks</h2>
          <ol className="weeks">
            {SAMPLE_WORKOUTS.map((count, i) => (
              <li key={i}><b>{count}</b> Week {i + 1}</li>
            ))}
          </ol>
          <p>Week 2 had one. Nothing was lost.</p>
        </div>
        <p className="next">
          <span>What changes next</span>
          <b>Push-ups go from 10 to 12 reps</b>
        </p>
        <Link className="primary" href="/home">Back to Home</Link>
      </section>
    </main>
  );
}
