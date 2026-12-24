"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { MOVE_GUIDE } from "../lib/move-guide";
import { movesDone } from "../lib/workout-session";
import type { NextTime, Session } from "../lib/workout-session";
import type { MoveId } from "../lib/workout-clock";
import { WEEKLY_GOAL } from "../lib/plans";
import { ShareButton } from "./share-button";

type Props = { session: Session; plus: boolean; planned: boolean; workoutsDone: number; hurt: boolean; sample?: boolean };

type Change = [MoveId, NonNullable<NextTime[MoveId]>];
const changesIn = ({ nextTime }: Session) =>
  (Object.entries(nextTime) as Change[]).filter(([, { change, easier }]) => change || easier);

/** How her answers today change the next session. Easier versions after pain are free. */
function NextTimeCard({ changes, sets, plus }: { changes: Change[]; sets: Session["sets"]; plus: boolean }) {
  return (
    <div className="practiced card">
      <h2>{plus ? "Your next session" : "Your next session, with Plus"}</h2>
      <ul className="reps-list">
        {changes.map(([move, { change, easier }]) => {
          const reps = sets.find((set) => set.move === move)!.reps;
          return (
            <li key={move}>
              <span>{MOVE_GUIDE[move].name}<small>{easier ? "Easier, free for everyone" : change > 0 ? "You had more to give" : "It was too hard"}</small></span>
              <b>{easier ? "Easier" : `${reps} to ${reps + change}`}</b>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function FinishedScreen({ session, plus, planned, workoutsDone, hurt, sample }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const moves = movesDone(session);
  const changes = changesIn(session);

  return (
    <main className="score">
      <section className="total">
        <div className="heading">
          <h1 ref={heading} tabIndex={-1}>{hurt || moves.length === 0 ? "Workout finished" : "You did it"}</h1>
          {sample && <span className="tag">Sample</span>}
        </div>
        {moves.length > 0 && <p className="huge">{workoutsDone}<b className="spoken"> {workoutsDone === 1 ? "workout" : "workouts"} this week.</b></p>}
        <p>
          {moves.length > 0 && <span aria-hidden="true">{workoutsDone === 1 ? "Workout" : "Workouts"} this week. </span>}
          <span className="soft">
            {hurt || moves.length === 0
              ? "That's everything for today."
              : workoutsDone >= WEEKLY_GOAL ? "That's your goal for the week." : "One more reaches your weekly goal."}
          </span>
        </p>
      </section>
      <section className="details">
        {changes.length > 0 && <NextTimeCard changes={changes} sets={session.sets} plus={plus} />}
        {moves.length > 0 && (
          <details className="more card" open={changes.length === 0}>
            <summary><b>What you practiced for</b><span className="minor">{moves.length} {moves.length === 1 ? "move" : "moves"}</span></summary>
            <ul className="reps-list">
              {moves.map((move) => (
                <li key={move}><span>{MOVE_GUIDE[move].everyday}<small>{MOVE_GUIDE[move].name}</small></span></li>
              ))}
            </ul>
          </details>
        )}
        {plus ? (
          <Link className="primary" href="/home">Done for today</Link>
        ) : (
          <>
            <Link className="primary" href={planned ? "/plans" : "/plan"}>{planned ? "See Plus" : "Get my free plan"}</Link>
            <Link className="secondary" href="/home">Done for today</Link>
          </>
        )}
        <div className="links">
          {!plus && !planned && <Link className="quiet minor" href="/plans">See Plus</Link>}
          {moves.length > 0 && !hurt && <ShareButton words={`I did ${workoutsDone} strength ${workoutsDone === 1 ? "workout" : "workouts"} at home this week with Shakti.`} />}
        </div>
      </section>
    </main>
  );
}
