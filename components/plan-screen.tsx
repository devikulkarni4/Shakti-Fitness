"use client";

import Link from "next/link";
import { useState } from "react";
import { updateJourney, useJourney, workoutPath } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { MOVE_GUIDE } from "../lib/move-guide";
import { focusOf, nextWorkout } from "../lib/plan";
import type { Tuned } from "../lib/plan";
import { minutesOf } from "../lib/routines";
import { AREAS } from "../lib/strength-score";
import { Choices } from "./choices";
import { TabBar } from "./tab-bar";

const REPS = [[-2, "Fewer"], [0, "Standard"], [2, "More"]] as const;
const RESTS = [[30, "30 sec"], [45, "45 sec"], [60, "60 sec"]] as const;

export function PlanScreen() {
  const journey = useJourney();
  if (!journey) return <main className="step" />;
  if (journey.signedIn || journey.plan !== "free") return <OpenPlan journey={journey} />;
  return (
    <>
      <main className="stopped">
        <h1>Get a plan made for you</h1>
        <p>Sign in and choose your reps and breaks. We add a little extra where you need it most. One plan is free.</p>
        <Link className="primary" href="/signin">Sign in</Link>
        <Link className="secondary" href={workoutPath(journey)}>Do the standard workout</Link>
      </main>
      <TabBar />
    </>
  );
}

function OpenPlan({ journey }: { journey: Journey }) {
  const { plan, tuned, check, age } = journey;
  const plus = plan !== "free";
  const focus = focusOf(check, age);
  const [draft, setDraft] = useState<Tuned>(tuned ?? { reps: 0, rest: 30, focus });
  // Free includes one plan. After that, changing it is part of Plus.
  const fixed = tuned !== null && !plus;
  const sets = nextWorkout({ ...journey, routine: "standard", tuned: draft });
  const firstRound = sets.filter((set) => set.round === 1);

  return (
    <>
      <main className="step">
        <h1>{fixed ? "Your plan" : "Make it yours"}</h1>
        <p className="soft">
          {draft.focus
            ? `Two extra reps for your focus: ${AREAS[draft.focus].name.toLowerCase()}. `
            : check ? "" : "Take the strength test first and we'll add extra where you need it. "}
          {plus ? "Your answers after each session keep changing it." : "One plan is free."}
        </p>
        {!fixed && (
          <>
            <Choices question="Reps" options={REPS} chosen={draft.reps} onChoose={(reps) => setDraft({ ...draft, reps })} />
            <Choices question="Breaks" options={RESTS} chosen={draft.rest} onChoose={(rest) => setDraft({ ...draft, rest })} />
          </>
        )}
        <details className="more card" open={fixed}>
          <summary>
            <span><b>About {minutesOf(sets)} minutes</b><span className="minor">{firstRound.length} moves, two rounds</span></span>
            <span className="minor">See moves</span>
          </summary>
          <ul className="reps-list">
            {firstRound.map(({ move, reps, easier }) => (
              <li key={move}><span>{MOVE_GUIDE[move].name}{easier && ", easier"}</span><b>{reps} reps</b></li>
            ))}
          </ul>
        </details>
        {fixed ? (
          <>
            <Link className="primary" href={workoutPath(journey)}>Start my workout</Link>
            <Link className="secondary" href="/plans">Change it with Plus</Link>
          </>
        ) : (
          <Link className="primary" href={workoutPath(journey)} onClick={() => updateJourney({ tuned: draft, routine: "standard" })}>
            Use this plan
          </Link>
        )}
      </main>
      <TabBar />
    </>
  );
}
