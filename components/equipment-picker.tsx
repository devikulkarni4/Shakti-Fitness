"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EQUIPMENT } from "../lib/equipment";
import { TRACKS } from "../lib/coach";
import { updateJourney, useJourney } from "../lib/journey";
import { Choices } from "./choices";
import { Figure } from "./figure";
import { Icon } from "./icons";

export function EquipmentPicker() {
  const journey = useJourney();
  const router = useRouter();
  if (!journey) return <main className="step" />;
  const chosen = journey.equipment;
  const track = TRACKS.find(({ id }) => id === journey.track)!;
  return (
    <main className="step">
      <button type="button" className="round-button" aria-label="Back" onClick={() => router.back()}><Icon name="back" /></button>
      <h1>What will you lift?</h1>
      <div className="preview"><Figure move="supportedRow" position={0.55} equipment={chosen} /></div>
      <div className="options" role="group" aria-label="What will you lift?">
        {EQUIPMENT.map(({ id, name, note }) => (
          <button key={id} type="button" aria-pressed={chosen === id} onClick={() => updateJourney({ equipment: id })}>
            <span><b>{name}</b> <span className="minor">{note}</span></span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <p className="minor">You&apos;ll also need a sturdy chair against a wall, and a counter.</p>
      <details className="more">
        <summary><b>Sound</b><span className="minor">{track.name}</span></summary>
        <Choices
          question="What will you hear?"
          options={TRACKS.map(({ id, name }) => [id, name] as const)}
          chosen={journey.track}
          onChoose={(id) => updateJourney({ track: id })}
        />
        <p className="minor" aria-live="polite">{track.note}</p>
      </details>
      <Link className="primary" href="/workout">Continue</Link>
    </main>
  );
}
