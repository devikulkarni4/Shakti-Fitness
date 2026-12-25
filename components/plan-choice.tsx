import Link from "next/link";
import { followPlan, workoutPath } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { PLAN_WEEKS, RETESTS, weekAfter } from "../lib/plan";
import { PLANS, WEEKLY_GOAL } from "../lib/plans";
import { minutesOf, ROUTINES } from "../lib/routines";
import { AREAS } from "../lib/strength-score";
import type { Score } from "../lib/strength-score";
import { Figure } from "./figure";
import { Icon } from "./icons";

const MOVES = ROUTINES.standard.sets.filter(({ round }) => round === 1).map(({ move }) => move);

/** The free plan first, then the one made from her score, which comes with Plus. */
export function PlanChoice({ journey, score }: { journey: Journey; score: Score }) {
  const week = weekAfter(journey.planDone);
  const area = score.focus && AREAS[score.focus].name.toLowerCase();
  const { price, every } = PLANS.twelveWeeks;
  const gets = [
    area ? `Extra work on your ${area}` : "Harder sets, to keep your level",
    "Reps that adapt to your answers",
    `A new challenge every 4 weeks, and ${RETESTS} retests`,
  ];
  return (
    <>
      <h1>Your training plans</h1>
      <section className="card plan-option">
        <div className="heading"><h2>Standard plan</h2><span className="open">Free</span></div>
        <p className="soft">The whole body, {WEEKLY_GOAL} days a week. The same for everyone.</p>
        <div className="five" aria-hidden="true">
          {MOVES.map((move) => <Figure key={move} move={move} position={move === "chairStand" ? 0.6 : 1} />)}
        </div>
        <p className="minor">{MOVES.length} moves, {minutesOf(ROUTINES.standard.sets)} min. Free for as long as you like.</p>
        <Link className="secondary filled" href={workoutPath(journey)} onClick={followPlan}>
          {journey.workoutsDone === 0 ? "Start the free plan" : "Start my next workout"}
        </Link>
      </section>
      <section className="card plan-option hers">
        <div className="heading"><h2>Recommended for you</h2><span className="open"><Icon name="lock" /> Plus</span></div>
        <p className="soft">
          {PLAN_WEEKS} weeks built from your score of {score.total}{journey.sample && ", a sample"}.
        </p>
        <ul className="ticked">
          {gets.map((what) => <li key={what}><i className="yes" aria-hidden="true" />{what}</li>)}
        </ul>
        <p className="minor">{price} {every}</p>
        <Link className="primary" href="/plans">{week === 1 ? "See my plan" : `Open weeks ${week} to ${PLAN_WEEKS}`}</Link>
      </section>
    </>
  );
}
