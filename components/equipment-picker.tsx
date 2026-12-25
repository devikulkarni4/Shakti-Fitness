"use client";

import { useRouter } from "next/navigation";
import { EQUIPMENT, toggle } from "../lib/equipment";
import type { Equipment } from "../lib/equipment";
import { updateJourney, useJourney } from "../lib/journey";
import { Icon } from "./icons";

/** Everything she can lift with. She can pick several. */
export function GearList({ gear }: { gear: Equipment[] }) {
  return (
    <div className="options many" role="group" aria-label="What do you have? Choose everything you have.">
      {EQUIPMENT.map(({ id, name, note }) => (
        <button key={id} type="button" aria-pressed={gear.includes(id)} onClick={() => updateJourney({ gear: toggle(gear, id) })}>
          <span><b>{name}</b> <span className="minor">{note}</span></span>
          <i aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

export function EquipmentPicker() {
  const journey = useJourney();
  const router = useRouter();
  if (!journey) return <main className="step" />;
  return (
    <main className="step roomy">
      <button type="button" className="round-button" aria-label="Back" onClick={() => router.back()}><Icon name="back" /></button>
      <h1>What do you have?</h1>
      <p className="soft">Your workouts will use it.</p>
      <GearList gear={journey.gear} />
      <p className="minor">You also need a sturdy chair and a counter.</p>
      <button type="button" className="primary" disabled={journey.gear.length === 0} onClick={() => router.back()}>Done</button>
    </main>
  );
}
