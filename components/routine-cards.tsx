"use client";

import Link from "next/link";
import { updateJourney, useJourney, workoutPath } from "../lib/journey";
import { PLAN_WEEKS } from "../lib/plan";
import { minutesOf, ROUTINES } from "../lib/routines";
import type { RoutineId } from "../lib/routines";
import type { MoveId } from "../lib/workout-clock";
import { Figure } from "./figure";
import { PlusTag, WORKOUTS_IN_PLAN } from "./plan-cards";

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

/** Everything in Plus as one card. Its workouts fade out partway through the third, and a tap anywhere opens the offer. */
export function PlusCard({ ids }: { ids: RoutineId[] }) {
  return (
    <Link className="card plus-card" href="/plans">
      <span className="tags"><span className="pill">Plus</span></span>
      <b className="plan-name">Personalized {PLAN_WEEKS}-week plan</b>
      <span className="minor block">{WORKOUTS_IN_PLAN} workouts built from your score</span>
      <span className="fading">
        {ids.slice(0, 3).map((id) => (
          <span key={id} className="routine">
            <span className="picture"><Figure move={PICTURE[id]} position={1} /></span>
            <span><b>{ROUTINES[id].name}</b><span className="minor block">{ROUTINES[id].what}, {minutesOf(ROUTINES[id].sets)} min</span></span>
          </span>
        ))}
      </span>
      <span className="see">See everything in Plus</span>
    </Link>
  );
}
