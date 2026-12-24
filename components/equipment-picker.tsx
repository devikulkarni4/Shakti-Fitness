"use client";

import Link from "next/link";
import { EQUIPMENT } from "../lib/equipment";
import { updateJourney, useJourney } from "../lib/journey";
import { Figure } from "./figure";
import { Icon } from "./icons";

export function EquipmentPicker() {
  const chosen = useJourney()?.equipment ?? "bottles";
  return (
    <main className="step">
      <Link className="round-button" href="/health" aria-label="Back"><Icon name="back" /></Link>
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
      <p>You&apos;ll also need a sturdy chair against a wall, and a counter.</p>
      <Link className="primary" href="/check">Continue</Link>
    </main>
  );
}
