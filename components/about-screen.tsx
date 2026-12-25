"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AGES } from "../lib/good-level";
import { afterQuestions, updateJourney, useJourney } from "../lib/journey";
import type { Journey } from "../lib/journey";
import type { Activity } from "../lib/plan";
import { GearList } from "./equipment-picker";
import { Icon } from "./icons";
import { Progress } from "./progress-bar";

type Step = "activity" | "age" | "gear";
type Answer = { name: string; chosen: boolean; save: Partial<Journey>; next: Step };
/** With no answers, the equipment list is shown. She can pick several there. */
type Question = { reply?: string; ask: string; why: string; answers?: Answer[] };

const STEPS: Step[] = ["activity", "age", "gear"];

const ACTIVITIES: { id: Activity; name: string; reply: string }[] = [
  { id: "rarely", name: "Rarely", reply: "That's a fine place to start. We'll go gently." },
  { id: "sometimes", name: "Some days", reply: "Good, that's something to build on." },
  { id: "often", name: "Most days", reply: "Lovely. Let's find out where you're strong." },
];

/** Each question answers what she just told us. */
function questionFor(step: Step, { activity, age }: Journey): Question {
  switch (step) {
    case "activity":
      return {
        reply: "Let's answer some questions first.",
        ask: "How active are you?",
        why: "It sets your pace, reps and breaks.",
        answers: ACTIVITIES.map(({ id, name }) => ({ name, chosen: activity === id, save: { activity: id }, next: "age" })),
      };
    case "age":
      return {
        reply: ACTIVITIES.find(({ id }) => id === activity)?.reply,
        ask: "How old are you?",
        why: "So your result means something for you.",
        answers: AGES.map(({ id, name }) => ({ name, chosen: age === id, save: { age: id }, next: "gear" })),
      };
    case "gear":
      return {
        reply: "Now, let's do a little test.",
        ask: "What do you have?",
        why: "The test shows us both how strong you are. What you have shapes the training we plan for you.",
      };
  }
}

/** One question at a time. A tap answers it and brings the next, until the one with several answers. */
export function AboutScreen() {
  const journey = useJourney();
  return journey ? <Questions journey={journey} /> : <main className="step" />;
}

function Questions({ journey }: { journey: Journey }) {
  const router = useRouter();
  // Coming back from the safety question, she lands on the one before it.
  const [step, setStep] = useState<Step>(journey.age ? "gear" : "activity");
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current !== step) heading.current?.focus();
    lastStep.current = step;
  }, [step]);

  const { reply, ask, why, answers } = questionFor(step, journey);
  const place = STEPS.indexOf(step);

  return (
    <main className="step roomy">
      <div className="ends">
        {place === 0 ? (
          <Link className="round-button" href="/why" aria-label="Back"><Icon name="back" /></Link>
        ) : (
          <button type="button" className="round-button" aria-label="Back" onClick={() => setStep(STEPS[place - 1])}><Icon name="back" /></button>
        )}
        <Progress done={place + 1} />
      </div>
      <div key={step} className="arrive">
        {reply && <p className="reply">{reply}</p>}
        <h1 ref={heading} tabIndex={-1}>{ask}</h1>
        <p className="soft">{why}</p>
        {answers ? (
          <div className="options" role="group" aria-label={ask}>
            {answers.map(({ name, chosen, save, next }) => (
              <button
                key={name}
                type="button"
                aria-pressed={chosen}
                onClick={() => {
                  updateJourney(save);
                  setStep(next);
                }}
              >
                <span><b>{name}</b></span>
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : (
          <GearList gear={journey.gear} />
        )}
      </div>
      {!answers && (
        <button type="button" className="primary" disabled={journey.gear.length === 0} onClick={() => router.push(journey.cleared ? afterQuestions(journey) : "/health")}>
          Next
        </button>
      )}
    </main>
  );
}
