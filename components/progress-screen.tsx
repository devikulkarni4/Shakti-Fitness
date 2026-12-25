"use client";

import Link from "next/link";
import { useState } from "react";
import { sampleDays } from "../lib/habit";
import { testPath, useJourney } from "../lib/journey";
import { AREAS, levelOf, SAMPLE_AGE, SAMPLE_CHECK, lastTotal, sampleWeekFour, scoreOf } from "../lib/strength-score";
import type { Score } from "../lib/strength-score";
import { Calendar } from "./habit";
import { LevelTag, ScoreGauge } from "./score-gauge";
import { ScoreChart } from "./score-chart";
import { ShareButton } from "./share-button";
import { TabBar } from "./tab-bar";

/** Each part now, over what it was in the test before, if there was one. */
function Parts({ now, before }: { now: Score; before: Score | null }) {
  return (
    <ul className="parts">
      {now.parts.map(({ area, did, good, score }) => {
        const was = before?.parts.find((part) => part.area === area);
        return (
          <li key={area} className={levelOf(score)}>
            <h2>{AREAS[area].name}</h2>
            <p><b>{did}</b> <span className="minor">of {good}<span className="spoken"> {AREAS[area].short}</span></span></p>
            <i className="bar">
              <i className="gain" style={{ width: `${score}%` }} />
              <i style={{ width: `${before ? Math.min(score, was?.score ?? 0) : score}%` }} />
            </i>
            <LevelTag score={score} />
            {before && <p className="minor">{was ? `Was ${was.did}` : "First time"}</p>}
          </li>
        );
      })}
    </ul>
  );
}

const CALENDAR_WEEKS = 4;

export function ProgressScreen() {
  const journey = useJourney();
  const [example, setExample] = useState(false);
  const [today] = useState(() => new Date());
  if (!journey) return <main className="score" />;

  const age = journey.age ?? SAMPLE_AGE;
  const own = journey.check && journey.age && scoreOf(journey.check, journey.age);
  // Before her first test there is nothing of hers to show, so she sees the example.
  const sample = example || !own;
  const start = own && journey.check ? journey.check : SAMPLE_CHECK;
  const now = sample ? scoreOf(sampleWeekFour(start), age)! : own;
  const before = sample ? scoreOf(start, age) : journey.lastCheck && scoreOf(journey.lastCheck, age);
  const last = lastTotal(now, before);
  const made = sample || journey.sample;

  const tests: [string, number | null][] = sample
    ? [["Start", before!.total], ["Week 4", now.total], ["Week 8", null], ["Week 12", null]]
    : last === null
      ? [["Now", now.total], ["Week 4", null], ["Week 8", null], ["Week 12", null]]
      : [["Last test", last], ["Now", now.total], ["Next test", null]];

  return (
    <>
      <main className="score">
        <section className="total">
          <div className="heading">
            <h1>{sample ? "Example: week 4" : "Your progress"}</h1>
            {made && <span className="tag">Sample</span>}
          </div>
          <ScoreGauge score={now.total} at={now.total} />
          <p className="soft">
            {sample ? "Made up, not a promise." : last === null ? "Your starting point." : `It was ${last} last time.`}
          </p>
        </section>

        <section className="details">
          <div className="card panel">
            <h2>Strength score</h2>
            <ScoreChart tests={tests} />
          </div>
          <div className="card panel">
            <h2>By area</h2>
            <Parts now={now} before={before} />
          </div>
          <div className="card panel">
            <div className="heading">
              <h2>Workout days</h2>
              <span className="minor">Last {CALENDAR_WEEKS} weeks</span>
            </div>
            <Calendar days={sample ? sampleDays(today) : journey.doneOn} weeks={CALENDAR_WEEKS} />
          </div>
          {own ? (
            <button type="button" className="secondary" aria-pressed={example} onClick={() => setExample(!example)}>
              {example ? "Back to my progress" : "See an example of week 4"}
            </button>
          ) : (
            <Link className="primary" href={testPath(journey)}>Get my strength score</Link>
          )}
          {!made && (
            <ShareButton
              words={last !== null && now.total > last
                ? `I went from ${last} to ${now.total} on my strength test with Shakti.`
                : `I scored ${now.total} out of 100 on my strength test with Shakti.`}
            />
          )}
        </section>
      </main>
      <TabBar />
    </>
  );
}
