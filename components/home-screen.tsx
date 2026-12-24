"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { standing, updateJourney, useJourney } from "../lib/journey";
import { PLANS, WEEKLY_GOAL } from "../lib/plans";
import { AREAS } from "../lib/strength-score";
import { Figure } from "./figure";

function PlanRow({ plan, onCancel }: { plan: keyof typeof PLANS; onCancel: () => void }) {
  const [asking, setAsking] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);
  useEffect(() => {
    if (wasAsking.current && !asking) cancel.current?.focus();
    wasAsking.current = asking;
  }, [asking]);
  if (!asking) {
    return (
      <div className="row">
        <p><b>Plus, {PLANS[plan].name.toLowerCase()}</b> Demo, nothing is charged</p>
        <button ref={cancel} type="button" className="quiet" onClick={() => setAsking(true)}>Cancel Plus</button>
      </div>
    );
  }
  return (
    <div className="cancel" role="group" aria-label="Cancel Plus">
      <p><b>Cancel Plus?</b> You keep your score and the free plan.</p>
      <div className="actions">
        <button type="button" className="secondary" onClick={onCancel}>Yes, cancel</button>
        <button type="button" className="secondary" autoFocus onClick={() => setAsking(false)}>Keep Plus</button>
      </div>
    </div>
  );
}

export function HomeScreen() {
  const journey = useJourney();
  const heading = useRef<HTMLHeadingElement>(null);
  if (!journey) return <main className="score" />;

  const { sample, plan, workoutsDone } = journey;
  const { score, workoutsUsed, recheckUsed } = standing(journey);
  const plus = plan !== "free";
  const cancelPlus = () => {
    heading.current?.focus();
    updateJourney({ plan: "free" });
  };
  const goalMet = workoutsDone >= WEEKLY_GOAL;

  return (
    <main className="score">
      <section className="total">
        <h1 ref={heading} tabIndex={-1}>Your week</h1>
        <div className="hero card">
          <div>
            <p className="huge">
              <b className="spoken">{workoutsDone} of {WEEKLY_GOAL}</b>
              <b aria-hidden="true">{workoutsDone}</b>
              <span aria-hidden="true">/{WEEKLY_GOAL}</span>
            </p>
            <p><b>Workouts this week.</b> {goalMet ? "That's your goal for the week." : "Miss a day? Nothing resets."}</p>
          </div>
          <Figure move="chairStand" position={1} alone />
        </div>
      </section>

      <section className="details">
        <div className="focus-card card">
          <Figure move={score ? AREAS[score.focus].move : "chairStand"} position={score ? 1 : 0.6} />
          <p>
            <span>Next workout</span>
            <b>{workoutsUsed ? "Opens Monday" : "About 14 minutes"}</b>
            {workoutsUsed && "Free has two workouts a week. Plus has no limit."}
            {!workoutsUsed && plus && "Week 1 of 12. "}
            {!workoutsUsed && (score ? `Extra reps for ${AREAS[score.focus].name.toLowerCase()}.` : "Two rounds, at your pace.")}
          </p>
        </div>
        {workoutsUsed ? (
          <Link className="primary" href="/plans">See Plus</Link>
        ) : (
          <Link className="primary" href="/workout">Start workout</Link>
        )}

        <div className="rows card">
          <div className="row">
            {score ? (
              <p>
                <b>Strength score {score.total}{sample && " (sample)"}</b>{" "}
                {plus ? "Check again any time" : recheckUsed ? "Next free check in 4 weeks" : "Your starting line"}
              </p>
            ) : (
              <p><b>Strength check</b> Find your starting point</p>
            )}
            <Link className="quiet" href={score && !plus ? "/score" : "/check"}>
              {score && !plus ? "See score" : score ? "Check again" : "Start check"}
            </Link>
          </div>
          <div className="row">
            <p><b>Week 4</b> What progress looks like, sample</p>
            <Link className="quiet" href="/progress">Look ahead</Link>
          </div>
          {plan === "free" ? (
            <div className="row">
              <p><b>Free plan</b> Two workouts a week</p>
              {!workoutsUsed && <Link className="quiet" href="/plans">See Plus</Link>}
            </div>
          ) : (
            <PlanRow plan={plan} onCancel={cancelPlus} />
          )}
        </div>
      </section>
    </main>
  );
}
