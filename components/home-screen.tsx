"use client";

import Link from "next/link";
import { useState } from "react";
import { updateJourney, useJourney } from "../lib/journey";
import { FREE_WORKOUTS_A_WEEK, PLANS, WEEKLY_GOAL } from "../lib/plans";
import { AREAS, scoreOf } from "../lib/strength-score";
import { Figure } from "./figure";

function PlanRow({ plan }: { plan: keyof typeof PLANS }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <div className="row">
        <p><b>Plus, {PLANS[plan].name.toLowerCase()}</b> Demo, nothing is charged</p>
        <button type="button" className="quiet" onClick={() => setAsking(true)}>Cancel</button>
      </div>
    );
  }
  return (
    <div className="cancel" role="group" aria-label="Cancel Plus">
      <p><b>Cancel Plus?</b> You keep your score and the free plan.</p>
      <div className="actions">
        <button type="button" className="secondary" onClick={() => updateJourney({ plan: "free" })}>Yes, cancel</button>
        <button type="button" className="secondary" autoFocus onClick={() => setAsking(false)}>Keep Plus</button>
      </div>
    </div>
  );
}

export function HomeScreen() {
  const journey = useJourney();
  if (!journey) return <main className="score" />;

  const { check, sample, plan, workoutsDone } = journey;
  const score = check && scoreOf(check);
  const plus = plan !== "free";
  const freeWeekUsed = !plus && workoutsDone >= FREE_WORKOUTS_A_WEEK;
  const goalMet = workoutsDone >= WEEKLY_GOAL;

  return (
    <main className="score">
      <section className="total">
        <h1>Your week</h1>
        <p className="huge">
          {workoutsDone}
          <span>of {WEEKLY_GOAL} workouts</span>
        </p>
        <p>{goalMet ? "That's your goal for the week." : "Miss a day? Nothing resets."}</p>
      </section>

      <section className="details">
        <div className="focus-card">
          <Figure move={score ? AREAS[score.focus].move : "chairStand"} position={score ? 1 : 0.6} />
          <p>
            <span>Next workout</span>
            <b>{freeWeekUsed ? "Opens Monday" : "About 14 minutes"}</b>
            {freeWeekUsed && "Free has two workouts a week. Plus has no limit."}
            {!freeWeekUsed && (score ? `Extra reps for ${AREAS[score.focus].name.toLowerCase()}.` : "Two rounds, at your pace.")}
          </p>
        </div>
        {freeWeekUsed ? (
          <Link className="primary" href="/plans">See Plus</Link>
        ) : (
          <Link className="primary" href="/workout">Start workout</Link>
        )}

        <div className="rows">
          <div className="row">
            {score ? (
              <p>
                <b>Strength score {score.total}{sample && " (sample)"}</b>{" "}
                {plus ? "Check again any time" : "Next free check in 4 weeks"}
              </p>
            ) : (
              <p><b>Strength check</b> Find your starting point</p>
            )}
            <Link className="quiet" href={score && !plus ? "/score" : "/check"}>
              {score && !plus ? "See score" : score ? "Check again" : "Start"}
            </Link>
          </div>
          <div className="row">
            <p><b>Week 4</b> What progress looks like, sample</p>
            <Link className="quiet" href="/progress">Look ahead</Link>
          </div>
          {plan === "free" ? (
            <div className="row">
              <p><b>Free plan</b> Two workouts a week</p>
              <Link className="quiet" href="/plans">See Plus</Link>
            </div>
          ) : (
            <PlanRow plan={plan} />
          )}
        </div>
      </section>
    </main>
  );
}
