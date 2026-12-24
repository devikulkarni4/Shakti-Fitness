"use client";

import Link from "next/link";
import { useJourney, workoutPath } from "../lib/journey";
import { PLUS_PLAN } from "../lib/plus-plan";
import { AREAS, SAMPLE_AGE, SAMPLE_CHECK, sampleWeekFour, scoreOf } from "../lib/strength-score";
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
        <div className="heading">
          <h1>Week 4</h1>
          <span className="tag">Sample</span>
        </div>
        <p className="huge">{latest.total}<b className="spoken"> out of 100</b></p>
        <p>It was {first.total} in week 1. <span className="soft">An example, not a promise.</span></p>
      </section>

      <section className="details">
        <ul className="parts">
          {latest.parts.map(({ area, did, good, score }, i) => (
            <li key={area}>
              <h2>{AREAS[area].name}</h2>
              <p><b>{did}</b> <span className="minor">of {good}<span className="spoken"> {AREAS[area].short}</span></span></p>
              <i className="bar">
                <i className="gain" style={{ width: `${score}%` }} />
                <i style={{ width: `${first.parts[i].score}%` }} />
              </i>
              <p className="minor">Was {first.parts[i].did}</p>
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
          <p className="minor">Week 2 had one. Nothing was lost.</p>
        </div>
        <p className="next card">
          <span className="minor">Next for {AREAS[first.focus].name.toLowerCase()}, with Plus</span>
          <b>{next.reps} {next.what}</b>
        </p>
        <Link className="primary" href={workoutPath(journey)}>Start next workout</Link>
        <ShareButton words={`I went from ${first.total} to ${latest.total} on my strength test in four weeks with Shakti. (Sample)`} />
      </section>
    </main>
    <TabBar />
    </>
  );
}
