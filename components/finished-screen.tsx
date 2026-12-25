"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useShow } from "../lib/on-screen";
import { MOVE_GUIDE } from "../lib/move-guide";
import { movesDone } from "../lib/workout-session";
import type { NextWorkout } from "../lib/plan";
import { minutesOf, ROUTINES } from "../lib/routines";
import type { NextTime, Session } from "../lib/workout-session";
import type { GuidedSet, MoveId } from "../lib/workout-clock";
import { WEEKLY_GOAL } from "../lib/plans";
import { Icon } from "./icons";
import { NextDay } from "./next-day";
import { ShareButton } from "./share-button";

type Props = { session: Session; plus: boolean; workoutsDone: number; hurt: boolean; sample?: boolean;
  /** The next two workouts in her plan, when they need Plus. */
  locked?: [NextWorkout, NextWorkout];
};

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

/** What makes this set hers, next to the free workout. */
function whyHers({ move, reps, easier }: GuidedSet, standard: GuidedSet[], changed: MoveId[]) {
  if (easier) return "Easier version";
  if (changed.includes(move)) return "Changed by your answer today";
  const more = reps - standard.find((set) => set.move === move)!.reps;
  return more === 0 ? null : `${Math.abs(more)} ${more > 0 ? "more" : "fewer"} to suit you`;
}

/** After her free week, the exact workouts Plus would open next. */
function LockedWorkouts({ workouts: [next, then], changed }: { workouts: [NextWorkout, NextWorkout]; changed: MoveId[] }) {
  const { name, sets: standard } = ROUTINES[next.routine];
  return (
    <div className="practiced card">
      <div className="heading">
        <h2>Week {next.week} is planned for you</h2>
        <span className="open"><Icon name="lock" /> Plus</span>
      </div>
      <p className="minor">{name} with your reps, {minutesOf(next.sets, next.pace)} min</p>
      <ul className="reps-list">
        {next.sets.filter(({ round }) => round === 1).map((set) => (
          <li key={set.move}>
            <span>{MOVE_GUIDE[set.move].name}<small>{whyHers(set, standard, changed)}</small></span>
            <b>2 × {set.reps}</b>
          </li>
        ))}
        <li>
          <span>Then: {ROUTINES[then.routine].name}<small>{ROUTINES[then.routine].what}</small></span>
          <b>{minutesOf(then.sets, then.pace)} min</b>
        </li>
      </ul>
      <p className="minor">Without Plus, the standard workout stays free.</p>
    </div>
  );
}

export function FinishedScreen({ session, plus, workoutsDone, hurt, sample, locked }: Props) {
  useShow("/finish");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const moves = movesDone(session);
  const changes = changesIn(session);
  const next = moves.length > 0 && !hurt ? locked : undefined;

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
        {next && <LockedWorkouts workouts={next} changed={changes.map(([move]) => move)} />}
        {moves.length > 0 && !hurt && <NextDay />}
        {!next && changes.length > 0 && <NextTimeCard changes={changes} sets={session.sets} plus={plus} />}
        {moves.length > 0 && (
          <details className="more card" open={!next && changes.length === 0}>
            <summary><b>What you practiced for</b><span className="minor">{moves.length} {moves.length === 1 ? "move" : "moves"}</span></summary>
            <ul className="reps-list">
              {moves.map((move) => (
                <li key={move}><span>{MOVE_GUIDE[move].everyday}<small>{MOVE_GUIDE[move].name}</small></span></li>
              ))}
            </ul>
          </details>
        )}
        {plus || hurt ? (
          <Link className="primary" href="/home">Done for today</Link>
        ) : (
          <>
            <Link className="primary" href="/plans">{locked && locked[0].week! > 1 ? `Open weeks ${locked[0].week} to 12` : "See my 12 weeks"}</Link>
            <Link className="secondary" href="/home">Done for today</Link>
          </>
        )}
        <div className="links">
          {moves.length > 0 && !hurt && <ShareButton words={`I did ${workoutsDone} strength ${workoutsDone === 1 ? "workout" : "workouts"} at home this week with Shakti.`} />}
        </div>
      </section>
    </main>
  );
}
