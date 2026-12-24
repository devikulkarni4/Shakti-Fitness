"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Equipment } from "../lib/equipment";
import { AGES, womenAged } from "../lib/good-level";
import { afterQuestions, updateJourney, useJourney } from "../lib/journey";
import type { Journey } from "../lib/journey";
import type { Activity } from "../lib/plan";
import { Icon } from "./icons";
import { Progress } from "./progress-bar";

type Step = "activity" | "age" | "weights" | "home";
type Answer = { name: string; note?: string; chosen: boolean; save: Partial<Journey>; next: Step | "done" };
type Question = { reply?: string; ask: string; why: string; answers: Answer[] };

const STEPS: Step[] = ["activity", "age", "weights", "home"];

const ACTIVITIES: { id: Activity; name: string; reply: string }[] = [
  { id: "rarely", name: "Rarely", reply: "That's a fine place to start. We'll go gently." },
  { id: "sometimes", name: "Some days", reply: "Good, that's something to build on." },
  { id: "often", name: "Most days", reply: "Lovely. Let's find out where you're strong." },
];

const AT_HOME: { name: string; note: string; gear: Equipment[] }[] = [
  { name: "Two water bottles", note: "A full 16 oz bottle is about 1 lb", gear: ["bottles"] },
  { name: "A backpack", note: "Start with a book or two inside", gear: ["backpack"] },
  { name: "Both", note: "We'll use what suits each move", gear: ["bottles", "backpack"] },
  { name: "Neither right now", note: "Your own body is a good start", gear: ["nothing"] },
];

/** Each question answers what she just told us. */
function questionFor(step: Step, { activity, age, gear }: Journey): Question {
  switch (step) {
    case "activity":
      return {
        ask: "How often are you active?",
        why: "We'll set your pace, reps and breaks to match.",
        answers: ACTIVITIES.map(({ id, name }) => ({ name, chosen: activity === id, save: { activity: id }, next: "age" })),
      };
    case "age":
      return {
        reply: ACTIVITIES.find(({ id }) => id === activity)?.reply,
        ask: "How old are you?",
        why: "So your result means something for you.",
        answers: AGES.map(({ id, name }) => ({ name, chosen: age === id, save: { age: id }, next: "weights" })),
      };
    case "weights":
      return {
        reply: age ? `Thanks. You'll see a good level for ${womenAged(age)}.` : undefined,
        ask: "Do you have weights at home?",
        why: "Your plan will use what you own.",
        answers: [
          { name: "Yes, dumbbells", chosen: gear.includes("dumbbells"), save: { gear: ["dumbbells"] }, next: "done" },
          { name: "No, I don't", chosen: false, save: {}, next: "home" },
        ],
      };
    case "home":
      return {
        reply: "No weights is no problem. Things around the house work well.",
        ask: "Which of these do you have?",
        why: "Pick what's easy to reach. You can change it later.",
        answers: AT_HOME.map(({ gear, ...rest }) => ({ ...rest, chosen: false, save: { gear }, next: "done" })),
      };
  }
}

/** One question at a time. A tap answers it and brings the next. */
export function AboutScreen() {
  const journey = useJourney();
  return journey ? <Questions journey={journey} /> : <main className="step" />;
}

function Questions({ journey }: { journey: Journey }) {
  const router = useRouter();
  // Coming back from the safety question, she lands on the one before it.
  const [step, setStep] = useState<Step>(journey.age ? "weights" : "activity");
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
          <Link className="round-button" href="/" aria-label="Back"><Icon name="back" /></Link>
        ) : (
          <button type="button" className="round-button" aria-label="Back" onClick={() => setStep(STEPS[place - 1])}><Icon name="back" /></button>
        )}
        <Progress done={place + 1} />
      </div>
      <div key={step} className="arrive">
        {reply && <p className="reply">{reply}</p>}
        <h1 ref={heading} tabIndex={-1}>{ask}</h1>
        <p className="soft">{why}</p>
        <div className="options" role="group" aria-label={ask}>
          {answers.map(({ name, note, chosen, save, next }) => (
            <button
              key={name}
              type="button"
              aria-pressed={chosen}
              onClick={() => {
                updateJourney(save);
                if (next !== "done") setStep(next);
                else router.push(journey.cleared ? afterQuestions(journey) : "/health");
              }}
            >
              <span><b>{name}</b>{note && <span className="minor">{note}</span>}</span>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
