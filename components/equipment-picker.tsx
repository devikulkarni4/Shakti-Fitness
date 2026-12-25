"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EQUIPMENT, toggle } from "../lib/equipment";
import type { Equipment } from "../lib/equipment";
import { afterQuestions, updateJourney, useJourney } from "../lib/journey";
import { Icon } from "./icons";
import { Progress, QUESTIONS } from "./progress-bar";

/** Everything she can lift with. She can pick several. Having none of them is a full answer, so it moves her on. */
export function GearList({ gear, onNone }: { gear: Equipment[]; onNone: () => void }) {
  return (
    <div className="options many" role="group" aria-label="What do you have? Choose everything you have.">
      {EQUIPMENT.map(({ id, name, note }) => (
        <button key={id} type="button" aria-pressed={gear.includes(id)} onClick={() => {
          if (id !== "nothing") return updateJourney({ gear: toggle(gear, id) });
          updateJourney({ gear: ["nothing"] });
          onNone();
        }}>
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
      <GearList gear={journey.gear} onNone={() => router.back()} />
      <p className="minor">You also need a sturdy chair and a counter.</p>
      <button type="button" className="primary" disabled={journey.gear.length === 0} onClick={() => router.back()}>Done</button>
    </main>
  );
}

/** The last question before the test: what the test needs, and what she has for her workouts. */
export function SetupScreen() {
  const journey = useJourney();
  const router = useRouter();
  if (!journey) return <main className="step" />;
  const goOn = () => router.push(afterQuestions(journey));
  return (
    <main className="step roomy arrive">
      <div className="ends">
        <Link className="round-button" href="/health" aria-label="Back"><Icon name="back" /></Link>
        <Progress done={QUESTIONS} />
      </div>
      <p className="reply">You&apos;ll need some setup for this quick test: a sturdy chair, a wall and a counter.</p>
      <h1>What do you have?</h1>
      <p className="soft">These are for your workouts after it.</p>
      <GearList gear={journey.gear} onNone={goOn} />
      <button type="button" className="primary" disabled={journey.gear.length === 0} onClick={goOn}>Next</button>
    </main>
  );
}
