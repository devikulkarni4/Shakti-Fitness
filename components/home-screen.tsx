"use client";

import Link from "next/link";
import { followPlan, followPlanShort, standing, testPath, useJourney, workoutPath } from "../lib/journey";
import { minutesOf, ROUTINE_IDS, ROUTINES } from "../lib/routines";
import { nextWorkout, planIsOpen, PLAN_WEEKS, retestDue, weekAfter } from "../lib/plan";
import { AREAS } from "../lib/strength-score";
import { Figure } from "./figure";
import { Habit } from "./habit";
import { RoutineCards } from "./routine-cards";
import { TabBar } from "./tab-bar";

export function HomeScreen() {
  const journey = useJourney();
  if (!journey) return <main className="score" />;

  const { sample, plan, workoutsDone, nextDay } = journey;
  const { score, recheckUsed } = standing(journey);
  const plus = plan !== "free";
  const weekNow = weekAfter(journey.planDone);
  const due = score && retestDue(journey);
  const next = nextWorkout({ ...journey, routine: null, short: false });
  const short = nextWorkout({ ...journey, routine: null, short: true });

  return (
    <>
    <main className="score">
      <section className="total">
        <h1>Your week</h1>
        <Habit thisWeek={workoutsDone} days={journey.doneOn} />
      </section>

      <section className="details">
        {due && (
          <Link className="row card retest-due" href={testPath(journey)}>
            <span><b>{due === "thisWeek" ? "Your retest is this week" : "Your retest is ready"}</b><span className="minor">Your last score was {score.total}{sample && ", a sample"}</span></span>
            <span className="open">Test again</span>
          </Link>
        )}
        <div className="workout-card card">
          <Figure move={score?.focus ? AREAS[score.focus].move : "chairStand"} position={score ? 1 : 0.6} />
          <div>
            <p className="minor">{nextDay ? `Planned for ${nextDay}` : "Up next"}</p>
            <h2>{ROUTINES[next.routine].name}</h2>
            <p className="minor">{next.week && `Week ${next.week}${next.week <= PLAN_WEEKS ? ` of ${PLAN_WEEKS}` : ""}, `}{minutesOf(next.sets, next.pace)} min</p>
          </div>
          <div className="actions">
            <Link className="primary" href={workoutPath(journey)} onClick={followPlan}>Start</Link>
            <Link className="secondary filled" href={workoutPath(journey)} onClick={followPlanShort}>Short, {minutesOf(short.sets, short.pace)} min</Link>
          </div>
        </div>

        {score && !planIsOpen(journey) && (
          <Link className="row" href="/plans">
            <span>{weekNow > 1 ? `Weeks ${weekNow} to ${PLAN_WEEKS} are planned` : `Your ${PLAN_WEEKS} weeks are planned`}</span>
            <span className="minor">Open with Plus</span>
          </Link>
        )}
        {!due && (
          <Link className="row" href={score && !plus ? "/score" : testPath(journey)}>
            <span>
              {score ? "Strength score" : "Strength test"}
              {score && !plus && recheckUsed && <span className="minor block">Next free test in 4 weeks</span>}
            </span>
            <span className="minor">
              {score ? <><strong>{score.total}</strong>{sample && " sample"}{plus && ", test again"}</> : "Find your starting point"}
            </span>
          </Link>
        )}
        <h2>Workouts</h2>
        <RoutineCards ids={ROUTINE_IDS} plus={plus} />
      </section>
    </main>
    <TabBar />
    </>
  );
}
