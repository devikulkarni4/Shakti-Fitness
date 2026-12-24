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
  return (
    <main className="step">
      <button type="button" className="round-button" aria-label="Back" onClick={() => router.back()}><Icon name="back" /></button>
      <h1>What will you lift?</h1>
      <div className="preview card"><Figure move="supportedRow" position={0.55} equipment={chosen} /></div>
      <div className="options" role="group" aria-label="What will you lift?">
        {EQUIPMENT.map(({ id, name, note }) => (
          <button key={id} type="button" aria-pressed={chosen === id} onClick={() => updateJourney({ equipment: id })}>
            <i aria-hidden="true" />
            <span><b>{name}</b> {note}</span>
          </button>
        ))}
      </div>
      <p className="soft">You&apos;ll also need a sturdy chair against a wall, and a counter.</p>
      <Choices
        question="What will you hear?"
        options={TRACKS.map(({ id, name }) => [id, name] as const)}
        chosen={journey.track}
        onChoose={(track) => updateJourney({ track })}
      />
      <p className="soft" aria-live="polite">{TRACKS.find(({ id }) => id === journey.track)!.note}</p>
      <Link className="primary" href="/workout">Continue</Link>
    </main>
  );
}
