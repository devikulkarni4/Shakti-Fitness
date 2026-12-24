"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AGES } from "../lib/good-level";
import { testPath, updateJourney, useJourney } from "../lib/journey";
import type { Activity } from "../lib/journey";
import { Choices } from "./choices";
import { Icon } from "./icons";

const ACTIVITIES: [Activity, string][] = [
  ["rarely", "Rarely"],
  ["sometimes", "Some days"],
  ["often", "Most days"],
];

export function AboutScreen() {
  const journey = useJourney();
  const router = useRouter();
  if (!journey) return <main className="step" />;
  const { activity, age, check } = journey;

  return (
    <main className="step">
      <Link className="round-button" href="/" aria-label="Back"><Icon name="back" /></Link>
      <h1>Two quick questions</h1>
      <Choices question="How often are you active?" options={ACTIVITIES} chosen={activity} onChoose={(value) => updateJourney({ activity: value })} />
      <p className="minor">This sets how fast your first workout goes.</p>
      <Choices
        question="How old are you?"
        options={AGES.map(({ id, name }) => [id, name] as const)}
        chosen={age}
        onChoose={(value) => updateJourney({ age: value })}
      />
      <p className="minor">This sets the good level we show next to your result.</p>
      <button
        type="button"
        className="primary"
        disabled={!activity || !age}
        onClick={() => router.push(check ? "/score" : testPath(journey))}
      >
        Continue
      </button>
    </main>
  );
}
