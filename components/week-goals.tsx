import Link from "next/link";
import type { Journey } from "../lib/journey";
import { plannedWorkout, weekAfter } from "../lib/plan";
import { minutesOf, ROUTINES } from "../lib/routines";
import { goalAfter, goalOf } from "../lib/strength-score";
import type { Score } from "../lib/strength-score";
import { Figure } from "./figure";
import { Icon } from "./icons";
import { PICTURE } from "./routine-cards";

const WEEKS_SHOWN = 3;

/** One week: what to aim for, and the workouts that lead there. */
function WeekPlan({ journey, score, week }: { journey: Journey; score: Score; week: number }) {
  const goal = goalAfter(score, week - weekAfter(journey.testedAfter));
  return (
    <>
      <b className="goal">{score.focus && goal !== null ? goalOf(score.focus, goal) : "Two workouts, to keep your level"}</b>
      <p className="minor">Recommended workouts</p>
      <ul>
        {[1, 2].map((workout) => {
          const { routine, sets, pace } = plannedWorkout(journey, week, workout);
          return (
            <li key={workout}>
              <Figure move={PICTURE[routine]} position={PICTURE[routine] === "chairStand" ? 0.6 : 1} />
              <span><b>{ROUTINES[routine].name}</b><span className="minor">{ROUTINES[routine].what}</span></span>
              <span className="minor">{minutesOf(sets, pace)} min</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Her goal for this week and the next two. The later ones are blurred until she has Plus. Her score never is. */
export function WeekGoals({ journey, score }: { journey: Journey; score: Score }) {
  const now = weekAfter(journey.planDone);
  return Array.from({ length: WEEKS_SHOWN }, (_, i) => now + i).map((week) => {
    const plan = <WeekPlan journey={journey} score={score} week={week} />;
    if (week === now || journey.plan !== "free") {
      return <section key={week} className="card week-goal"><h2>Week {week} goal</h2>{plan}</section>;
    }
    return (
      <Link key={week} href={journey.signedIn ? "/plans" : "/plan"} className="card week-goal" aria-label={`Week ${week} goal, locked. See the plan`}>
        <h2>Week {week} goal</h2>
        <div className="blurred" aria-hidden="true">{plan}</div>
        <span className="lock"><Icon name="lock" /></span>
      </Link>
    );
  });
}
