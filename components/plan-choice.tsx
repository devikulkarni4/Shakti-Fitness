import Link from "next/link";
import type { Journey } from "../lib/journey";
import { PLAN_WEEKS, plusRoutines, RETESTS, weekAfter } from "../lib/plan";
import { PLANS } from "../lib/plans";
import { AREAS } from "../lib/strength-score";
import type { Score } from "../lib/strength-score";
import { InstructorAddOn, PlusTag, StandardPlan, WORKOUTS_IN_PLAN } from "./plan-cards";
import { RoutineCards } from "./routine-cards";

/** The free plan first, then the one made from her score, which comes with Plus. */
export function PlanChoice({ journey, score }: { journey: Journey; score: Score }) {
  const week = weekAfter(journey.planDone);
  const area = score.focus && AREAS[score.focus].name.toLowerCase();
  const { price, every } = PLANS.twelveWeeks;
  const gets = [
    area ? `Extra work on your ${area}` : "Harder sets, to keep your level",
    "New exercises, not in the free plan",
    "Reps that adapt to your answers",
    `A new challenge every 4 weeks, and ${RETESTS} retests`,
  ];
  return (
    <>
      <h1>Your training plans</h1>
      <StandardPlan journey={journey} />
      <section className="card plan-option hers">
        <div className="heading"><h2>Recommended for you</h2><PlusTag /></div>
        <p className="plan-name"><b>{WORKOUTS_IN_PLAN}+ workouts, personalized for you</b></p>
        <p className="soft">
          {PLAN_WEEKS} weeks built from your score of {score.total}{journey.sample && ", a sample"}.
        </p>
        <ul className="ticked">
          {gets.map((what) => <li key={what}><i className="yes" aria-hidden="true" />{what}</li>)}
        </ul>
        <p className="minor">{week === 1 ? `Week 1 is free, no card. Plus is ${price} ${every}.` : `${price} ${every}`}</p>
        <Link className="primary" href="/plans">{week === 1 ? "See my plan" : `Open weeks ${week} to ${PLAN_WEEKS}`}</Link>
      </section>
      <h2>Also with Plus</h2>
      <RoutineCards ids={plusRoutines(score.focus)} plus={false} />
      <h2>Want more help?</h2>
      <InstructorAddOn />
    </>
  );
}
