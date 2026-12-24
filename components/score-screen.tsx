"use client";

import Link from "next/link";
import { useState } from "react";
import { standing, useJourney } from "../lib/journey";
import { usePrefersStillPoses } from "../lib/still-poses";
import { AREAS, FOCUS_REPS } from "../lib/strength-score";
import type { Area } from "../lib/strength-score";
import { useFrames } from "../lib/use-frames";
import { MOVE_GUIDE } from "../lib/move-guide";
import { Figure } from "./figure";

const REVEAL_SECONDS = 1.4;

function whatSheDid(area: Area, did: number) {
  if (area === "balance") return did === 1 ? "1 second" : `${did} seconds`;
  const count = did >= AREAS[area].full ? `${AREAS[area].full} or more` : did;
  return `${count} ${area === "legs" ? "stand" : "push-up"}${did === 1 ? "" : "s"}`;
}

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
        <h1>No score yet</h1>
        <p>The strength check takes about five minutes. You can skip any part.</p>
        <Link className="primary" href="/check">Start the check</Link>
      </main>
    );
  }

  const left = 1 - Math.min(1, elapsed / REVEAL_SECONDS);
  const shown = revealing ? 1 - left ** 3 : 1;
  const focus = AREAS[score.focus];
  const focusMove = MOVE_GUIDE[focus.move].name.toLowerCase();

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
              <b>Your starting line, not a grade.</b>
              {score.strongest && ` ${AREAS[score.strongest].name} ${score.strongest === "legs" ? "are" : "is"} your strongest today.`}
            </p>
          </div>
          <Figure move="chairStand" position={1} alone />
        </div>
      </section>

      <section className="details">
        <ul className="parts">
          {score.parts.map((part) => (
            <li key={part.area} className={part.area === score.focus ? "card focus" : "card"}>
              <h2>{AREAS[part.area].name}</h2>
              <b>{part.score}</b>
              <i><i style={{ width: `${part.score * shown}%` }} /></i>
              <span>{whatSheDid(part.area, part.did)}</span>
            </li>
          ))}
        </ul>
        <div className="focus-card card">
          <Figure move={focus.move} position={1} />
          <p>
            <b>Your focus: {focus.name.toLowerCase()}</b>
            We added {FOCUS_REPS} reps to your {focusMove}s in each round.
          </p>
        </div>
        {workoutsUsed ? (
          <Link className="primary" href="/plans">See Plus</Link>
        ) : (
          <Link className="primary" href="/workout">Start my workout</Link>
        )}
        {recheckUsed ? (
          <p className="limit">
            {workoutsUsed && "Your next free workout opens Monday. "}Next free check in 4 weeks.
          </p>
        ) : (
          <Link className="quiet" href="/check">Do the check again</Link>
        )}
        <p className="review">Draft scoring. Needs a physiotherapist&apos;s review.</p>
      </section>
    </main>
  );
}
