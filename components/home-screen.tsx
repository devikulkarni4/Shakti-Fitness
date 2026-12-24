"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { standing, testPath, updateJourney, useJourney, workoutPath } from "../lib/journey";
import { PLANS } from "../lib/plans";
import { minutesOf, ROUTINE_IDS, ROUTINES } from "../lib/routines";
import { nextWorkout } from "../lib/plan";
import { AREAS } from "../lib/strength-score";
import { Figure } from "./figure";
import { Habit } from "./habit";
import { Icon } from "./icons";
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
      <div className="ends">
        <p><b>Plus, {PLANS[plan].name.toLowerCase()}</b> <span className="minor">Demo, nothing is charged</span></p>
        <button ref={cancel} type="button" className="quiet" onClick={() => setAsking(true)}>Cancel Plus</button>
      </div>
    );
  }
  return (
    <div className="cancel" role="group" aria-label="Cancel Plus">
      <p><b>Cancel Plus?</b> You keep your score and the free plan.</p>
      <div className="actions">
        <button type="button" className="secondary filled" onClick={onCancel}>Yes, cancel</button>
        <button type="button" className="secondary filled" autoFocus onClick={() => setAsking(false)}>Keep Plus</button>
      </div>
    </div>
  );
}

export function HomeScreen() {
  const journey = useJourney();
  const heading = useRef<HTMLHeadingElement>(null);
  if (!journey) return <main className="score" />;

  const { sample, plan, workoutsDone, tuned } = journey;
  const { score, recheckUsed } = standing(journey);
  const plus = plan !== "free";
  const cancelPlus = () => {
    heading.current?.focus();
    updateJourney({ plan: "free" });
  };

  return (
    <>
    <main className="score">
      <section className="total">
        <h1 ref={heading} tabIndex={-1}>Your week</h1>
        <Habit thisWeek={workoutsDone} />
      </section>

      <section className="details">
        <div className="workout-card card">
          <Figure move={score ? AREAS[score.focus].move : "chairStand"} position={score ? 1 : 0.6} />
          <h2>{ROUTINES[plus ? journey.routine : "standard"].name}</h2>
          <p className="minor">{minutesOf(nextWorkout(journey))} min{tuned && ", your own reps and breaks"}</p>
          <Link className="primary" href={workoutPath(journey)}>Start workout</Link>
        </div>

        <Link className="row" href={score && !plus ? "/score" : testPath(journey)}>
          <span>
            {score ? "Strength score" : "Strength test"}
            {score && !plus && recheckUsed && <span className="minor block">Next free test in 4 weeks</span>}
          </span>
          <span className="minor">
            {score ? <><strong>{score.total}</strong>{sample && " sample"}{plus && ", test again"}</> : "Find your starting point"}
          </span>
        </Link>
        {plan !== "free" && <PlanRow plan={plan} onCancel={cancelPlus} />}
        <div className="more-for-you">
          <h2>More for you</h2>
          {ROUTINE_IDS.filter((id) => !ROUTINES[id].free).map((id) => (
            <Link key={id} href={`/explore?show=${id}`}>
              <Figure move={ROUTINES[id].sets[0].move} position={ROUTINES[id].sets[0].move === "chairStand" ? 0.6 : 1} />
              <span><b>{ROUTINES[id].name}</b><span className="minor">{minutesOf(ROUTINES[id].sets)} min</span></span>
              {!plus && <span className="tag"><Icon name="lock" />Plus</span>}
            </Link>
          ))}
        </div>
        <div className="ends">
          {plan === "free" && <Link className="quiet minor" href="/plans">Free plan. See Plus</Link>}
          <Link className="quiet minor" href="/gift">Give Shakti</Link>
        </div>
      </section>
    </main>
    <TabBar />
    </>
  );
}
