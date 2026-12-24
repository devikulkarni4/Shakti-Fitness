"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { MOVE_GUIDE } from "../lib/move-guide";
import { movesDone } from "../lib/workout-session";
import type { Session } from "../lib/workout-session";
import { WEEKLY_GOAL } from "../lib/plans";
import { Figure } from "./figure";

type Props = { session: Session; plus: boolean; workoutsDone: number; hurt: boolean; sample?: boolean };

export function FinishedScreen({ session, plus, workoutsDone, hurt, sample }: Props) {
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
        {!plus && <Link className="primary" href="/plans">See what&apos;s next</Link>}
        <Link className={plus ? "primary" : "quiet"} href="/home">Done for today</Link>
      </section>
    </main>
  );
}
