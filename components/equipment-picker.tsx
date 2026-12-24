"use client";

import Link from "next/link";
import { useState } from "react";
import { EQUIPMENT } from "../lib/equipment";
import type { Equipment } from "../lib/equipment";
import { Figure } from "./figure";

export function EquipmentPicker() {
  const [chosen, setChosen] = useState<Equipment>("bottles");
  return (
    <main className="step">
      <Link className="quiet" href="/health">Back</Link>
      <h1>What will you lift?</h1>
      <div className="preview"><Figure move="supportedRow" position={0.55} equipment={chosen} /></div>
      <div className="options" role="group" aria-label="What will you lift?">
        {EQUIPMENT.map(({ id, name, note }) => (
          <button key={id} type="button" aria-pressed={chosen === id} onClick={() => setChosen(id)}>
            <i className="round" aria-hidden="true" />
            <span><b>{name}</b> {note}</span>
          </button>
        ))}
      </div>
      <p>You&apos;ll also need a sturdy chair against a wall, and a counter.</p>
      <Link className="primary" href={`/workout?equipment=${chosen}`}>See my workout</Link>
    </main>
  );
}
