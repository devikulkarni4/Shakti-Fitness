"use client";

import Link from "next/link";
import { useJourney } from "../lib/journey";
import { PLUS_PLAN } from "../lib/plus-plan";
import { AREAS, SAMPLE_CHECK, sampleWeekFour, scoreOf } from "../lib/strength-score";

// Made up, and labeled so on screen.
const SAMPLE_WORKOUTS = [2, 1, 2, 2];

export function ProgressScreen() {
  const journey = useJourney();
  if (!journey) return <main className="score" />;

  const start = journey.check && scoreOf(journey.check) ? journey.check : SAMPLE_CHECK;
  const first = scoreOf(start)!;
  const latest = scoreOf(sampleWeekFour(start))!;
  const next = PLUS_PLAN[first.focus][1];
  const total = SAMPLE_WORKOUTS.reduce((a, b) => a + b);

  return (
    <main className="score">
      <section className="total">
        <h1>Week 4{" "}<span className="tag">Sample</span></h1>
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
          <span>Next for {AREAS[first.focus].name.toLowerCase()}, with Plus</span>
          <b>{next.reps} {next.what}</b>
        </p>
        <Link className="primary" href="/home">Back to Home</Link>
      </section>
    </main>
  );
}
