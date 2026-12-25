"use client";

import Link from "next/link";
import { updateJourney, useJourney, workoutPath } from "../lib/journey";
import { minutesOf, ROUTINES } from "../lib/routines";
import type { RoutineId } from "../lib/routines";
import type { MoveId } from "../lib/workout-clock";
import { Figure } from "./figure";
import { PlusTag } from "./plan-cards";

/** The move that shows best what each workout is about. */
const PICTURE: Record<RoutineId, MoveId> = { standard: "standAndPress", fullBody: "counterSquat", kitchen: "curl", stairs: "legLift", pushPull: "twoArmRow" };

/** One wide card for each workout. The free one is large, with a Start button. The others stay grey until she has Plus. */
export function RoutineCards({ ids, plus }: { ids: RoutineId[]; plus: boolean }) {
  const journey = useJourney();
  if (!journey) return null;
  return ids.map((id) => {
    const { name, what, free, sets } = ROUTINES[id];
    const about = (
      <>
        <span className="picture"><Figure move={PICTURE[id]} position={1} /></span>
        <span><b>{name}</b><span className="minor block">{what}, {minutesOf(sets)} min</span></span>
      </>
    );
    const start = { href: workoutPath(journey), onClick: () => updateJourney({ routine: id, short: false }) };
    if (free) {
      return (
        <section key={id} className="card routine large">
          {about}
          {!plus && <span className="pill">Free</span>}
          <Link className="primary" {...start}>Start</Link>
        </section>
      );
    }
    return plus ? (
      <Link key={id} className="card routine" {...start}>{about}<span className="open">Start</span></Link>
    ) : (
      <Link key={id} className="card routine locked" href="/plans">{about}<PlusTag /></Link>
    );
  });
}
