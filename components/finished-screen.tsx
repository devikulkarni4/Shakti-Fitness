"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { MOVE_GUIDE } from "../lib/move-guide";
import { movesDone } from "../lib/workout-session";
import type { NextTime, Session } from "../lib/workout-session";
import type { MoveId } from "../lib/workout-clock";
import { WEEKLY_GOAL } from "../lib/plans";
import { Figure } from "./figure";
import { ShareButton } from "./share-button";

type Props = { session: Session; plus: boolean; planned: boolean; workoutsDone: number; hurt: boolean; sample?: boolean };

/** How her answers today change the next session. Easier versions after pain are free. */
function NextTimeCard({ session: { nextTime, sets }, plus }: { session: Session; plus: boolean }) {
  const changes = (Object.entries(nextTime) as [MoveId, NonNullable<NextTime[MoveId]>][]).filter(([, { change, easier }]) => change || easier);
  if (changes.length === 0) return null;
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

  return (
    <main className="score">
      <section className="total">
        <h1 ref={heading} tabIndex={-1}>{hurt || moves.length === 0 ? "Workout finished" : "You did it"}{" "}
          {sample && <span className="tag">Sample</span>}
        </h1>
        <div className="hero card">
          <div>
            {moves.length > 0 && (
              <p className="huge">
                <b className="spoken">{workoutsDone > WEEKLY_GOAL ? workoutsDone : `${workoutsDone} of ${WEEKLY_GOAL}`}</b>
                <b aria-hidden="true">{workoutsDone}</b>
                {workoutsDone <= WEEKLY_GOAL && <span aria-hidden="true">/{WEEKLY_GOAL}</span>}
              </p>
            )}
            <p>
              {moves.length > 0 && <><b>Workouts this week.</b>{" "}</>}
              {hurt || moves.length === 0
                ? "That's everything for today."
                : workoutsDone >= WEEKLY_GOAL ? "That's your goal for the week." : "One more reaches your weekly goal."}
            </p>
          </div>
          <Figure move="chairStand" position={1} alone />
        </div>
      </section>
      <section className="details">
        <NextTimeCard session={session} plus={plus} />
        {moves.length > 0 && (
          <div className="practiced card">
            <h2>What you practiced for</h2>
            <ul>
              {moves.map((move) => (
                <li key={move}>
                  <b>{MOVE_GUIDE[move].everyday}</b>
                  <span>{MOVE_GUIDE[move].name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {plus ? (
          <Link className="primary" href="/home">Done for today</Link>
        ) : (
          <>
            {!planned && <Link className="primary" href="/plan">Get my free plan</Link>}
            <Link className={planned ? "primary" : "secondary"} href="/plans">See Plus</Link>
            <Link className="quiet" href="/home">Done for today</Link>
          </>
        )}
        {moves.length > 0 && !hurt && <ShareButton words={`I did ${workoutsDone} strength ${workoutsDone === 1 ? "workout" : "workouts"} at home this week with Shakti.`} />}
      </section>
    </main>
  );
}
