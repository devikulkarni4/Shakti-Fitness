"use client";

import { useJourney } from "../lib/journey";
import { ROUTINE_IDS } from "../lib/routines";
import { RoutineCards } from "./routine-cards";
import { TabBar } from "./tab-bar";

/** Every workout. She can start the free one, and Plus opens the rest. */
export function ExploreScreen() {
  const journey = useJourney();
  if (!journey) return <main className="score" />;
  const plus = journey.plan !== "free";
  return (
    <>
      <main className="score">
        <h1>Workouts</h1>
        <section className="details">
          <RoutineCards ids={ROUTINE_IDS} plus={plus} />
        </section>
      </main>
      <TabBar />
    </>
  );
}
