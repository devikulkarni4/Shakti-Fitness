"use client";

import Link from "next/link";
import { useJourney } from "../lib/journey";
import { PLUS_PLAN } from "../lib/plus-plan";
import { AREAS, SAMPLE_AGE, SAMPLE_CHECK, sampleWeekFour, scoreOf } from "../lib/strength-score";
import { Figure } from "./figure";
import { ShareButton } from "./share-button";
import { TabBar } from "./tab-bar";

// Made up, and labeled so on screen.
const SAMPLE_WORKOUTS = [2, 1, 2, 2];

export function ProgressScreen() {
  const journey = useJourney();
  if (!journey) return <main className="score" />;

  const age = journey.age ?? SAMPLE_AGE;
  const start = journey.check && scoreOf(journey.check, age) ? journey.check : SAMPLE_CHECK;
  const first = scoreOf(start, age)!;
  const latest = scoreOf(sampleWeekFour(start), age)!;
  const next = PLUS_PLAN[first.focus][1];
  const total = SAMPLE_WORKOUTS.reduce((a, b) => a + b);

  return (
    <>
    <main className="score">
      <section className="total">
        <h1>Week 4{" "}<span className="tag">Sample</span></h1>
        <div className="hero card">
          <div>
            <p className="huge">
              {latest.total}<span>/100</span>
            </p>
            <p><b>It was {first.total} in week 1.</b> An example, not a promise.</p>
          </div>
          <Figure move="chairStand" position={1} alone />
        </div>
      </section>

      <section className="details">
        <ul className="parts">
          {latest.parts.map(({ area, did, good, score }, i) => (
            <li key={area} className="card">
              <h2>{AREAS[area].name}</h2>
              <b>{did}</b>
              <i>
                <i className="gain" style={{ width: `${score}%` }} />
                <i style={{ width: `${first.parts[i].score}%` }} />
              </i>
              <span>{AREAS[area].short}<br />Was {first.parts[i].did}<br />Good is {good}</span>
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
        <p className="next card">
          <span>Next for {AREAS[first.focus].name.toLowerCase()}, with Plus</span>
          <b>{next.reps} {next.what}</b>
        </p>
        <ShareButton words={`I went from ${first.total} to ${latest.total} on my strength test in four weeks with Shakti. (Sample)`} />
        <Link className="primary" href="/home">Back to Home</Link>
      </section>
    </main>
    <TabBar />
    </>
  );
}
