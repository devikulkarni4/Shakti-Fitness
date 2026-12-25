"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { updateJourney, useJourney } from "../lib/journey";
import { Progress, QUESTIONS } from "./progress-bar";
import { womenAged } from "../lib/good-level";
import { Icon } from "./icons";

// Needs a doctor's or physiotherapist's review before real use.
const STATEMENTS = [
  "I have a heart condition, or I get chest pain or very short of breath",
  "I have osteoporosis, or I've broken a bone as an adult",
  "I've fallen in the past year, or I get dizzy",
  "I've had recent surgery, or exercise makes a joint hurt",
];
const NONE = "None of these are true";

export function HealthCheck() {
  const journey = useJourney();
  const router = useRouter();
  const [yes, setYes] = useState<string[]>([]);
  const [understood, setUnderstood] = useState(false);
  const disclaimer = useRef<HTMLDivElement>(null);
  const some = yes.length > 0;
  useEffect(() => { if (some) disclaimer.current?.scrollIntoView({ block: "nearest" }); }, [some]);

  if (!journey) return <main className="step" />;

  const goOn = () => {
    updateJourney({ cleared: true });
    router.push("/setup");
  };

  const choose = (statement: string) => {
    // "None" is a full answer, so it moves her on.
    if (statement === NONE) {
      setYes([]);
      return goOn();
    }
    // A new answer needs a new "I understand".
    setUnderstood(false);
    setYes(yes.includes(statement) ? yes.filter((s) => s !== statement) : [...yes, statement]);
  };

  return (
    <main className="step roomy arrive">
      <div className="ends">
        <Link className="round-button" href="/about" aria-label="Back"><Icon name="back" /></Link>
        <Progress done={QUESTIONS - 1} />
      </div>
      {journey.age && <p className="reply">We&apos;ll compare you with {womenAged(journey.age)}.</p>}
      <h1>Is any of this true for you?</h1>
      <p className="soft">For your safety. We don&apos;t save this.</p>
      <div className="options many" role="group" aria-label="True for me">
        {[...STATEMENTS, NONE].map((statement) => (
          <button key={statement} type="button" aria-pressed={yes.includes(statement)} onClick={() => choose(statement)}>
            <span>{statement}</span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <div ref={disclaimer} aria-live="polite" className={some ? "disclaimer card" : undefined}>
        {some && (
          <>
            <p><b>This is not health advice.</b> Consult your doctor before proceeding.</p>
            <p className="minor">Chest pain, trouble breathing or feeling faint right now? Call your local emergency number.</p>
            <label><input type="checkbox" checked={understood} onChange={(event) => setUnderstood(event.target.checked)} />I understand</label>
          </>
        )}
      </div>
      <button
        type="button"
        className="primary"
        disabled={!understood}
        onClick={goOn}
      >
        Take the test
      </button>
    </main>
  );
}
