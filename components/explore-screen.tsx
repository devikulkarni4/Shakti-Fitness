"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { updateJourney, useJourney, workoutPath } from "../lib/journey";
import { MOVE_GUIDE } from "../lib/move-guide";
import { minutesOf, ROUTINE_IDS, ROUTINES } from "../lib/routines";
import type { RoutineId } from "../lib/routines";
import type { GuidedSet, MoveId } from "../lib/workout-clock";
import { Demo } from "./demo";
import { Figure } from "./figure";
import { TabBar } from "./tab-bar";

const MOVES = Object.keys(MOVE_GUIDE) as MoveId[];
type Chosen = { routine: RoutineId } | { move: MoveId };

const firstRound = (id: RoutineId) => ROUTINES[id].sets.filter((set) => set.round === 1);
const startOf = (move: MoveId): GuidedSet["startsWith"] => (move === "counterPushUp" ? "return" : "effort");

/** Every move, and every step of every workout, can be seen before she pays or signs in. */
export function ExploreScreen({ show }: { show?: RoutineId }) {
  const journey = useJourney();
  const [chosen, setChosen] = useState<Chosen>({ routine: show ?? "standard" });
  const heading = useRef<HTMLHeadingElement>(null);
  if (!journey) return <main className="score" />;

  const plus = journey.plan !== "free";
  const choose = (next: Chosen) => {
    setChosen(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("main")?.scrollIntoView();
  };
  const routine = "routine" in chosen ? ROUTINES[chosen.routine] : null;
  const moves = "routine" in chosen ? firstRound(chosen.routine).map((set) => set.move) : [chosen.move];
  const locked = routine !== null && !routine.free && !plus;
  const guide = MOVE_GUIDE[moves[0]];

  return (
    <>
      <main className="score">
        <section className="total watch">
          <Demo muscles={!routine} key={JSON.stringify(chosen)} shown={moves.map((move) => ({ pose: move, startsWith: startOf(move) }))} />
          <h1 ref={heading} tabIndex={-1}>{routine ? routine.name : guide.name}</h1>
          {"routine" in chosen ? (
            <>
              <p className="soft">{moves.length} moves, about {minutesOf(ROUTINES[chosen.routine].sets)} minutes</p>
              {locked ? (
                <Link className="primary" href="/plans">Unlock with Plus</Link>
              ) : (
                <Link className="primary" href={workoutPath(journey)} onClick={() => updateJourney({ routine: chosen.routine, short: false })}>
                  Start this workout
                </Link>
              )}
            </>
          ) : (
            <p><b>Feel it in:</b> {guide.hardest.toLowerCase()}.<br /><b>Helps with:</b> {guide.everyday[0].toLowerCase()}{guide.everyday.slice(1)}.</p>
          )}
        </section>

        <section className="details">
          {"routine" in chosen && (
            <details className="more card" open={locked}>
              <summary><b>All steps</b><span className="minor">{locked ? "Locked" : "See moves"}</span></summary>
              <ol className="reps-list">
                {firstRound(chosen.routine).map(({ move, reps, switchesArms }) => (
                  <li key={move}>
                    <span>{MOVE_GUIDE[move].name}<small>{MOVE_GUIDE[move].hardest}</small></span>
                    <b>{switchesArms ? `${reps / 2} reps each arm` : `${reps} reps`}</b>
                  </li>
                ))}
              </ol>
              <p className="minor">Then once more from the top.</p>
            </details>
          )}
          <div>
            <h2>Workouts</h2>
            <div className="options">
              {ROUTINE_IDS.map((id) => (
                <button key={id} type="button" aria-pressed={"routine" in chosen && chosen.routine === id} onClick={() => choose({ routine: id })}>
                  <span><b>{ROUTINES[id].name}</b> <span className="minor">{ROUTINES[id].what}</span></span>
                  <i aria-hidden="true" />
                  <span className="tag">{ROUTINES[id].free ? "Free" : "Plus"}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <h2>Moves</h2>
            <div className="moves">
              {MOVES.map((move) => (
                <button key={move} type="button" className="card" aria-pressed={"move" in chosen && chosen.move === move} onClick={() => choose({ move })}>
                  <Figure move={move} position={move === "chairStand" ? 0.6 : 1} />
                  <span>{MOVE_GUIDE[move].name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
      <TabBar />
    </>
  );
}
