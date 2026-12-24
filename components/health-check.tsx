"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { updateJourney, useJourney } from "../lib/journey";
import { Icon } from "./icons";

// Needs a doctor's or physiotherapist's review before real use.
const STATEMENTS = [
  "I have a heart condition, or I get chest pain or very short of breath",
  "I have osteoporosis, or I've broken a bone as an adult",
  "I've fallen in the past year, or I get dizzy",
  "I've had recent surgery, or exercise makes a joint hurt",
];

function SeeDoctor({ onBack }: { onBack: () => void }) {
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
      <button type="button" className="secondary" onClick={onBack}>Change my answers</button>
    </main>
  );
}

export function HealthCheck() {
  const start = useJourney()?.start;
  const router = useRouter();
  const [yes, setYes] = useState<string[]>([]);
  const [stopped, setStopped] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const wasStopped = useRef(false);
  useEffect(() => {
    if (wasStopped.current && !stopped) heading.current?.focus();
    wasStopped.current = stopped;
  }, [stopped]);

  if (stopped) return <SeeDoctor onBack={() => setStopped(false)} />;

  return (
    <main className="step roomy">
      <Link className="round-button" href={start === "workout" ? "/" : "/about"} aria-label="Back"><Icon name="back" /></Link>
      <h1 ref={heading} tabIndex={-1}>First, let&apos;s keep you safe</h1>
      <p className="soft">Tap anything that is true for you. Your answers aren&apos;t saved.</p>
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
          updateJourney({ cleared: true });
          router.push(start === "workout" ? "/equipment" : "/check");
        }}
      >
        {yes.length > 0 ? "Continue" : "None of these are true"}
      </button>
    </main>
  );
}
