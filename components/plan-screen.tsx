"use client";

import Link from "next/link";
import { followPlan, standing, testPath, updateJourney, useJourney, workoutPath } from "../lib/journey";
import { planIsOpen, startingAt } from "../lib/plan";
import type { Tuned } from "../lib/plan";
import { AREAS } from "../lib/strength-score";
import { Choices } from "./choices";
import { PlanChoice } from "./plan-choice";
import { TabBar } from "./tab-bar";
import { TwelveWeeks } from "./twelve-weeks";

const REPS = [[-2, "Fewer"], [0, "Standard"], [2, "More"]] as const;
const RESTS = [[30, "30 sec"], [45, "45 sec"], [60, "60 sec"]] as const;

export function PlanScreen() {
  const journey = useJourney();
  if (!journey) return <main className="step" />;
  const { score } = standing(journey);

  if (!score) {
    return (
      <>
        <main className="stopped">
          <h1>Your plan starts with your score</h1>
          <p>Five minutes shows us where you need it most. Then we plan 12 weeks around it.</p>
          <Link className="primary" href={testPath(journey)}>Get my strength score</Link>
        </main>
        <TabBar />
      </>
    );
  }

  if (!planIsOpen(journey)) {
    return (
      <>
        <main className="step"><PlanChoice journey={journey} score={score} /></main>
        <TabBar />
      </>
    );
  }

  const plus = journey.plan !== "free";
  const tuned: Tuned = journey.tuned ?? startingAt(journey.activity, 1);
  const tune = (change: Partial<Tuned>) => updateJourney({ tuned: { ...tuned, ...change } });

  return (
    <>
      <main className="step">
        <h1>Your 12 weeks</h1>
        <p className="soft">
          {score.focus ? `Extra reps for your focus: ${AREAS[score.focus].name.toLowerCase()}.` : "Made to keep the good level you reached."}
          {plus && " Your answers after each session keep changing it."}
        </p>
        <TwelveWeeks journey={journey} />
        {plus && (
          <details className="more card">
            <summary><b>Change reps and breaks</b><span className="minor">Your choice</span></summary>
            <Choices question="Reps" options={REPS} chosen={tuned.reps} onChoose={(reps) => tune({ reps })} />
            <Choices question="Breaks" options={RESTS} chosen={tuned.rest} onChoose={(rest) => tune({ rest })} />
          </details>
        )}
        <Link className="primary" href={workoutPath(journey)} onClick={followPlan}>Start my next workout</Link>
        <Link className="secondary" href="/equipment">Change what I have</Link>
      </main>
      <TabBar />
    </>
  );
}
