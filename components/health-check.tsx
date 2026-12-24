"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { afterQuestions, updateJourney, useJourney } from "../lib/journey";
import { Progress, QUESTIONS } from "./progress-bar";
import type { Equipment } from "../lib/equipment";
import { Icon } from "./icons";

// Needs a doctor's or physiotherapist's review before real use.
const STATEMENTS = [
  "I have a heart condition, or I get chest pain or very short of breath",
  "I have osteoporosis, or I've broken a bone as an adult",
  "I've fallen in the past year, or I get dizzy",
  "I've had recent surgery, or exercise makes a joint hurt",
];

function replyTo(gear: Equipment[]) {
  if (gear.includes("nothing")) return "That's no problem. Your own body is enough to start.";
  if (gear.includes("dumbbells")) return "Good, we'll use your dumbbells.";
  return "Perfect, that's all the weight you need to start.";
}

function SeeDoctor({ onBack, onAgreed }: { onBack: () => void; onAgreed: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <main className="stopped">
      <h1 ref={heading} tabIndex={-1}>Check with your doctor first</h1>
      <p>Strength training may still be right for you. Ask someone who knows your health.</p>
      <p>
        <b>What to ask:</b> &ldquo;Is it safe for me to practice standing up from a chair, push-ups
        on a counter, light lifting and heel raises at home?&rdquo;
      </p>
      <p>
        <b>Chest pain, trouble breathing or feeling faint right now?</b> Call your local emergency
        number.
      </p>
      <Link className="primary" href="/">Back to start</Link>
      <button type="button" className="secondary" onClick={onAgreed}>My doctor said yes to this</button>
      <button type="button" className="quiet minor" onClick={onBack}>Change my answers</button>
    </main>
  );
}

export function HealthCheck() {
  const journey = useJourney();
  const router = useRouter();
  const [yes, setYes] = useState<string[]>([]);
  const [stopped, setStopped] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const wasStopped = useRef(false);
  useEffect(() => {
    if (wasStopped.current && !stopped) heading.current?.focus();
    wasStopped.current = stopped;
  }, [stopped]);

  if (!journey) return <main className="step" />;
  const carryOn = () => {
    updateJourney({ cleared: true });
    router.push(afterQuestions(journey));
  };
  if (stopped) return <SeeDoctor onBack={() => setStopped(false)} onAgreed={carryOn} />;

  return (
    <main className="step roomy arrive">
      <div className="ends">
        <Link className="round-button" href="/about" aria-label="Back"><Icon name="back" /></Link>
        <Progress done={QUESTIONS} />
      </div>
      <p className="reply">{replyTo(journey.gear)} One last question, then your strength test.</p>
      <h1 ref={heading} tabIndex={-1}>Is any of this true for you?</h1>
      <p className="soft">It keeps you safe. Your answers aren&apos;t saved.</p>
      <div className="options many" role="group" aria-label="True for me">
        {STATEMENTS.map((statement) => (
          <button
            key={statement}
            type="button"
            aria-pressed={yes.includes(statement)}
            onClick={() =>
              setYes(yes.includes(statement) ? yes.filter((s) => s !== statement) : [...yes, statement])
            }
          >
            <span>{statement}</span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <button
        type="button"
        className="primary"
        onClick={() => {
          if (yes.length > 0) return setStopped(true);
          carryOn();
        }}
      >
        {yes.length > 0 ? "Continue" : "None of these are true"}
      </button>
    </main>
  );
}
