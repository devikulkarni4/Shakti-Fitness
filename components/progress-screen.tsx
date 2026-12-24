"use client";

import Link from "next/link";
import { SAMPLE_WEEKS } from "../lib/habit";
import { followPlan, useJourney, workoutPath } from "../lib/journey";
import { blocksFor } from "../lib/plan";
import { AREAS, SAMPLE_AGE, SAMPLE_CHECK, lastTotal, sampleWeekFour, scoreOf } from "../lib/strength-score";
import type { Score } from "../lib/strength-score";
import { ShareButton } from "./share-button";
import { TabBar } from "./tab-bar";

/** Each part now, over what it was in the test before. */
function Parts({ now, before }: { now: Score; before: Score }) {
  return (
    <ul className="parts">
      {now.parts.map(({ area, did, good, score }) => {
        const was = before.parts.find((part) => part.area === area);
        return (
          <li key={area}>
            <h2>{AREAS[area].name}</h2>
            <p><b>{did}</b> <span className="minor">of {good}<span className="spoken"> {AREAS[area].short}</span></span></p>
            <i className="bar">
              <i className="gain" style={{ width: `${score}%` }} />
              <i style={{ width: `${Math.min(score, was?.score ?? 0)}%` }} />
            </i>
            <p className="minor">{was ? `Was ${was.did}` : "First time"}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Her own two latest tests. */
function OwnProgress({ now, before, workoutsDone }: { now: Score; before: Score; workoutsDone: number }) {
  const last = lastTotal(now, before);
  return (
    <>
      <section className="total">
        <h1>Your progress</h1>
        <p className="huge">{now.total}<b className="spoken"> out of 100</b></p>
        <p>{last === null ? "Each part is compared below. " : `It was ${last} last time. `}<span className="soft">From your own tests.</span></p>
      </section>
      <section className="details">
        <Parts now={now} before={before} />
        <h2>{workoutsDone} {workoutsDone === 1 ? "workout" : "workouts"} so far</h2>
        <Link className="primary" href="/home">Go to my next workout</Link>
        <ShareButton
          words={last !== null && now.total > last
            ? `I went from ${last} to ${now.total} on my strength test with Shakti.`
            : `I scored ${now.total} out of 100 on my strength test with Shakti.`}
        />
      </section>
    </>
  );
}

export function ProgressScreen() {
  const journey = useJourney();
  if (!journey) return <main className="score" />;

  const now = journey.check && journey.age && scoreOf(journey.check, journey.age);
  const before = journey.lastCheck && journey.age && scoreOf(journey.lastCheck, journey.age);
  if (now && before) {
    return (
      <>
        <main className="score"><OwnProgress now={now} before={before} workoutsDone={journey.workoutsDone} /></main>
        <TabBar />
      </>
    );
  }

  const age = journey.age ?? SAMPLE_AGE;
  const start = journey.check && scoreOf(journey.check, age) ? journey.check : SAMPLE_CHECK;
  const first = scoreOf(start, age)!;
  const latest = scoreOf(sampleWeekFour(start), age)!;
  const next = blocksFor(journey.gear)[1];
  const total = SAMPLE_WEEKS.reduce((a, b) => a + b);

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
        <Parts now={latest} before={first} />
        <div>
          <h2>{total} workouts in four weeks</h2>
          <ol className="weeks">
            {SAMPLE_WEEKS.map((count, i) => (
              <li key={i}><b>{count}</b> Week {i + 1}</li>
            ))}
          </ol>
          <p className="minor">Week 2 had one. Nothing was lost.</p>
        </div>
        <p className="next card">
          <span className="minor">Weeks {next.weeks.join(" to ")}, with Plus</span>
          <b>{next.name}</b>
        </p>
        <Link className="primary" href={workoutPath(journey)} onClick={followPlan}>Start next workout</Link>
        <ShareButton words={`I went from ${first.total} to ${latest.total} on my strength test in four weeks with Shakti. (Sample)`} />
      </section>
    </main>
    <TabBar />
    </>
  );
}
