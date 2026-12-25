"use client";

import Link from "next/link";
import { useState } from "react";
import { SOURCES, womenAged } from "../lib/good-level";
import { plusRoutines } from "../lib/plan";
import { standing, testPath, useJourney } from "../lib/journey";
import { usePrefersStillPoses } from "../lib/still-poses";
import { AREAS, lastTotal, levelOf, scoreOf } from "../lib/strength-score";
import type { Area } from "../lib/strength-score";
import { useFrames } from "../lib/use-frames";
import { DownloadResult } from "./download-result";
import { LevelTag, ScoreGauge } from "./score-gauge";
import { TabBar } from "./tab-bar";
import { Goals } from "./goals";
import { InstructorAddOn, PersonalPlanCard, StandardPlan } from "./plan-cards";
import { RoutineCards } from "./routine-cards";

const REVEAL_SECONDS = 1.4;

export function ScoreScreen() {
  const journey = useJourney();
  const still = usePrefersStillPoses();
  const [elapsed, setElapsed] = useState(0);
  const revealing = !still && elapsed < REVEAL_SECONDS;
  useFrames(revealing && journey !== null, (seconds) => setElapsed((total) => total + seconds));

  if (!journey) return <main className="step" />;
  const { score, recheckUsed } = standing(journey);
  if (!score) {
    return (
      <main className="stopped">
        <h1>No result yet</h1>
        <p>It&apos;s free and takes about five minutes. You can skip any part.</p>
        <Link className="primary" href={testPath(journey)}>Get my strength score</Link>
      </main>
    );
  }

  const left = 1 - Math.min(1, elapsed / REVEAL_SECONDS);
  const shown = revealing ? 1 - left ** 3 : 1;
  const women = womenAged(journey.age!);
  const last = journey.lastCheck && scoreOf(journey.lastCheck, journey.age!);
  const before = lastTotal(score, last);

  const was = (area: Area) => {
    const part = last?.parts.find((p) => p.area === area);
    return part ? `Was ${part.did}` : "First time";
  };

  const toPlan = <Link className="primary" href="/plan">{journey.plan === "free" ? "See my training plans" : "See my 12-week plan"}</Link>;

  return (
    <>
    <main className="score">
      <section className="total">
        <div className="heading">
          <h1>Your strength</h1>
          {journey.sample && <span className="tag">Sample</span>}
        </div>
        <ScoreGauge score={score.total} at={score.total * shown} />
        {before !== null && <p><b>Last time: {before}</b></p>}
        <p>100 is a good level for {women}.{score.total === 100 && " You're there. Now keep it."}</p>
      </section>

      <section className="details">
        <ul className="parts">
          {score.parts.map(({ area, did, good, score: part }) => (
            <li key={area} className={levelOf(part)}>
              <h2>{AREAS[area].name}</h2>
              <p><b>{did}</b> <span className="minor">of {good}<span className="spoken"> {AREAS[area].short}</span></span></p>
              <i className="bar"><i style={{ width: `${part * shown}%` }} /></i>
              <LevelTag score={part} />
              {last && <p className="minor">{was(area)}</p>}
            </li>
          ))}
        </ul>
        <DownloadResult score={score} age={journey.age!} sample={journey.sample} />
        <Goals journey={journey} score={score} />
        {journey.plan === "free" && (
          <>
            <h2>To get there, we recommend</h2>
            <StandardPlan journey={journey} />
            <PersonalPlanCard />
            <RoutineCards ids={plusRoutines(score.focus)} plus={false} />
            <InstructorAddOn />
          </>
        )}
        {journey.signedIn && toPlan}
        {!recheckUsed && <Link className="quiet minor" href="/check">Do the test again</Link>}
        <details className="sources">
          <summary>Where &ldquo;good&rdquo; comes from</summary>
          <ul>
            {SOURCES.map(({ part, what, link }) => (
              <li key={part}><b>{part}:</b> {what} {link && <a href={link} target="_blank" rel="noreferrer">See the {part.toLowerCase()} study</a>}</li>
            ))}
          </ul>
          <p>A guide, not a medical test.</p>
        </details>
      </section>
      {/* Always in reach. Once she has signed in, the tabs take this place. */}
      {!journey.signedIn && <div className="deal">{toPlan}</div>}
    </main>
    {journey.signedIn && <TabBar />}
    </>
  );
}
