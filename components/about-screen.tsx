"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AGES } from "../lib/good-level";
import { testPath, updateJourney, useJourney } from "../lib/journey";
import type { Activity } from "../lib/journey";
import { Icon } from "./icons";

const ACTIVITIES: { id: Activity; name: string }[] = [
  { id: "rarely", name: "Rarely" },
  { id: "sometimes", name: "Some days" },
  { id: "often", name: "Most days" },
];

type RowsProps<T> = { label: string; options: readonly { id: T; name: string }[]; chosen: T | null; onChoose: (id: T) => void };

function Rows<T extends string>({ label, options, chosen, onChoose }: RowsProps<T>) {
  return (
    <div className="options" role="group" aria-label={label}>
      {options.map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={chosen === id} onClick={() => onChoose(id)}>
          <span><b>{name}</b></span>
          <i aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

/** Two questions, one at a time. */
export function AboutScreen() {
  const journey = useJourney();
  const router = useRouter();
  const [second, setSecond] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const wasSecond = useRef(second);
  useEffect(() => {
    if (wasSecond.current !== second) heading.current?.focus();
    wasSecond.current = second;
  }, [second]);
  if (!journey) return <main className="step" />;
  const { activity, age, check } = journey;

  if (!second) {
    return (
      <main className="step roomy">
        <Link className="round-button" href="/" aria-label="Back"><Icon name="back" /></Link>
        <h1 ref={heading} tabIndex={-1}>How often are you active?</h1>
        <p className="soft">This sets how fast your first workout goes.</p>
        <Rows label="How often are you active?" options={ACTIVITIES} chosen={activity} onChoose={(id) => updateJourney({ activity: id })} />
        <button type="button" className="primary" disabled={!activity} onClick={() => setSecond(true)}>Continue</button>
      </main>
    );
  }

  return (
    <main className="step roomy">
      <button type="button" className="round-button" aria-label="Back" onClick={() => setSecond(false)}><Icon name="back" /></button>
      <h1 ref={heading} tabIndex={-1}>How old are you?</h1>
      <p className="soft">This sets the good level we show next to your result.</p>
      <Rows label="How old are you?" options={AGES} chosen={age} onChoose={(id) => updateJourney({ age: id })} />
      <button type="button" className="primary" disabled={!age} onClick={() => router.push(check ? "/score" : testPath(journey))}>
        Continue
      </button>
    </main>
  );
}
