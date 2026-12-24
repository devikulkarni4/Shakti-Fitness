"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EQUIPMENT, toggle } from "../lib/equipment";
import { updateJourney, useJourney } from "../lib/journey";
import { Icon } from "./icons";

export function EquipmentPicker() {
  const journey = useJourney();
  const router = useRouter();
  if (!journey) return <main className="step" />;
  const { gear } = journey;
  return (
    <main className="step roomy">
      <button type="button" className="round-button" aria-label="Back" onClick={() => router.back()}><Icon name="back" /></button>
      <h1>What can you lift with?</h1>
      <p className="soft">Choose everything you have. We&apos;ll use what suits each move.</p>
      <div className="options many" role="group" aria-label="What can you lift with? Choose everything you have.">
        {EQUIPMENT.map(({ id, name, note }) => (
          <button key={id} type="button" aria-pressed={gear.includes(id)} onClick={() => updateJourney({ gear: toggle(gear, id) })}>
            <span><b>{name}</b> <span className="minor">{note}</span></span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <p className="minor">You&apos;ll also need a sturdy chair against a wall, and a counter.</p>
      <Link className="primary" href="/workout">Continue</Link>
    </main>
  );
}
