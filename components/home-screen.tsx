"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { standing, testPath, updateJourney, useJourney, workoutPath } from "../lib/journey";
import { PLANS, WEEKLY_GOAL } from "../lib/plans";
import { minutesOf, ROUTINES } from "../lib/routines";
import { nextWorkout } from "../lib/plan";
import { AREAS } from "../lib/strength-score";
import { Figure } from "./figure";
import { TabBar } from "./tab-bar";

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

  const { sample, plan, workoutsDone, tuned } = journey;
  const { score, workoutsUsed, recheckUsed } = standing(journey);
  const plus = plan !== "free";
  const cancelPlus = () => {
    heading.current?.focus();
    updateJourney({ plan: "free" });
  };
  const goalMet = workoutsDone >= WEEKLY_GOAL;

  return (
    <>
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
            <b>{workoutsUsed ? "Opens Monday" : `${ROUTINES[plus ? journey.routine : "standard"].name}, ${minutesOf(nextWorkout(journey))} min`}</b>
            {workoutsUsed && "Free has two workouts a week. Plus has no limit."}
            {!workoutsUsed && (tuned ? "Your own reps and breaks." : "Two rounds, at your pace.")}
          </p>
        </div>
        {workoutsUsed ? (
          <Link className="primary" href="/plans">See Plus</Link>
        ) : (
          <Link className="primary" href={workoutPath(journey)}>Start workout</Link>
        )}

        <div className="rows card">
          <div className="row">
            {score ? (
              <p>
                <b>Strength score {score.total}{sample && " (sample)"}</b>{" "}
                {plus ? "Test again any time" : recheckUsed ? "Next free test in 4 weeks" : "Your starting line"}
              </p>
            ) : (
              <p><b>Strength test</b> Find your starting point</p>
            )}
            <Link className="quiet" href={score && !plus ? "/score" : testPath(journey)}>
              {score && !plus ? "See result" : score ? "Test again" : "Start test"}
            </Link>
          </div>
          {plan === "free" ? (
            <div className="row">
              <p><b>Free plan</b> Two workouts a week</p>
              {!workoutsUsed && <Link className="quiet" href="/plans">See Plus</Link>}
            </div>
          ) : (
            <PlanRow plan={plan} onCancel={cancelPlus} />
          )}
          <div className="row">
            <p><b>Give Shakti</b> 12 weeks for someone you love</p>
            <Link className="quiet" href="/gift">Give</Link>
          </div>
        </div>
      </section>
    </main>
    <TabBar />
    </>
  );
}
