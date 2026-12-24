"use client";

import Link from "next/link";
import { useState } from "react";
import { SOURCES, womenAged } from "../lib/good-level";
import { standing, testPath, useJourney, workoutPath } from "../lib/journey";
import { usePrefersStillPoses } from "../lib/still-poses";
import { AREAS, counted } from "../lib/strength-score";
import { useFrames } from "../lib/use-frames";
import { Figure } from "./figure";

const REVEAL_SECONDS = 1.4;

export function ScoreScreen() {
  const journey = useJourney();
  const still = usePrefersStillPoses();
  const [elapsed, setElapsed] = useState(0);
  const revealing = !still && elapsed < REVEAL_SECONDS;
  useFrames(revealing && journey !== null, (seconds) => setElapsed((total) => total + seconds));

  if (!journey) return <main className="step" />;
  const { score, workoutsUsed, recheckUsed } = standing(journey);
  if (!score) {
    return (
      <main className="stopped">
        <h1>No result yet</h1>
        <p>The strength test takes about five minutes. You can skip any part.</p>
        <Link className="primary" href={testPath(journey)}>Test my strength</Link>
      </main>
    );
  }

  const left = 1 - Math.min(1, elapsed / REVEAL_SECONDS);
  const shown = revealing ? 1 - left ** 3 : 1;
  const focus = AREAS[score.focus];
  const women = womenAged(journey.age!);

  return (
    <main className="score">
      <section className="total">
        <h1>Your strength{" "}{journey.sample && <span className="tag">Sample</span>}</h1>
        <div className="hero card">
          <div>
            <p className="huge">
              <b className="spoken">{score.total} out of 100</b>
              <b aria-hidden="true">{Math.round(score.total * shown)}</b>
              <span aria-hidden="true">/100</span>
            </p>
            <p>
              <b>100 is a good level for {women}.</b>{" "}
              {score.total === 100 ? "You're there." : "You can build toward it."}
            </p>
          </div>
          <Figure move="chairStand" position={1} alone />
        </div>
      </section>

      <section className="details">
        <ul className="parts">
          {score.parts.map(({ area, did, good, score: part }) => (
            <li key={area} className={area === score.focus ? "card focus" : "card"}>
              <h2>{AREAS[area].name}</h2>
              <b>{did}</b>
              <i><i style={{ width: `${part * shown}%` }} /></i>
              <span>{AREAS[area].short}<br />Good is {good}</span>
            </li>
          ))}
        </ul>
        <div className="focus-card card">
          <Figure move={focus.move} position={1} />
          <p>
            <span>Week 1 goal</span>
            <b>{score.weekOneGoal ? counted(score.focus, score.weekOneGoal) : "Two workouts"}</b>
            {score.weekOneGoal ? `One small step for your ${focus.name.toLowerCase()}.` : "Keep what you have, and build on it."}
          </p>
        </div>
        {workoutsUsed ? (
          <Link className="primary" href="/plans">See Plus</Link>
        ) : journey.tuned ? (
          <Link className="primary" href={workoutPath(journey)}>Start my workout</Link>
        ) : (
          <>
            <Link className="primary" href={journey.signedIn ? "/plan" : "/signin"}>Get my free plan</Link>
            <Link className="secondary" href={workoutPath(journey)}>Start the standard workout</Link>
          </>
        )}
        {recheckUsed ? (
          <p className="limit">
            {workoutsUsed && "Your next free workout opens Monday. "}Next free test in 4 weeks.
          </p>
        ) : (
          <Link className="quiet" href="/check">Do the test again</Link>
        )}
        <details className="sources">
          <summary>Where &ldquo;good&rdquo; comes from</summary>
          <ul>
            {SOURCES.map(({ part, what, link }) => (
              <li key={part}><b>{part}:</b> {what} {link && <a href={link} target="_blank" rel="noreferrer">See the {part.toLowerCase()} study</a>}</li>
            ))}
          </ul>
          <p>A draft guide, not a medical test. Needs a physiotherapist&apos;s review.</p>
        </details>
      </section>
    </main>
  );
}
