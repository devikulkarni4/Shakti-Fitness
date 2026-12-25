"use client";

import Link from "next/link";
import { followPlan, followPlanShort, standing, testPath, useJourney, workoutPath } from "../lib/journey";
import { minutesOf, ROUTINES } from "../lib/routines";
import { nextWorkout, planIsOpen, PLAN_WEEKS, retestDue, weekAfter } from "../lib/plan";
import { Figure } from "./figure";
import { Habit } from "./habit";
import { Icon } from "./icons";
import { MoveList } from "./move-list";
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
        {score && !planIsOpen(journey) && (
          <Link className="card planned" href="/plans">
            <b>{weekNow > 1 ? `Weeks ${weekNow} to ${PLAN_WEEKS} are planned` : `Your ${PLAN_WEEKS} weeks are planned`}</b>
            <span>Personalized from your score of {score.total}{sample && ", a sample"}.</span>
            <span className="twelve-bars" aria-hidden="true">
              {Array.from({ length: PLAN_WEEKS }, (_, i) => <i key={i} className={i + 1 < weekNow ? "past" : undefined} />)}
            </span>
            <span className="go"><Icon name="lock" /> Open with Plus</span>
          </Link>
        )}
        <div className="workout-card card">
          <Figure move={next.sets[0].move} position={next.sets[0].move === "chairStand" ? 0.6 : 1} />
          <div>
            <p className="minor">{nextDay ? `Planned for ${nextDay}` : "Up next"}</p>
            <h2>{ROUTINES[next.routine].name}</h2>
            <p className="minor">{next.week && `Week ${next.week}${next.week <= PLAN_WEEKS ? ` of ${PLAN_WEEKS}` : ""}, `}{minutesOf(next.sets, next.pace)} min</p>
          </div>
          <div className="actions">
            <Link className="primary" href={workoutPath(journey)} onClick={followPlan}>Start</Link>
            <Link className="secondary filled" href={workoutPath(journey)} onClick={followPlanShort}>Short, {minutesOf(short.sets, short.pace)} min</Link>
          </div>
          <MoveList sets={next.sets} gear={journey.gear} />
        </div>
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
      </section>
    </main>
    <TabBar />
    </>
  );
}
