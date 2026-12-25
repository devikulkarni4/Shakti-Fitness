import Link from "next/link";
import { followPlan, workoutPath } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { nextWorkout, PLAN_WEEKS } from "../lib/plan";
import { WEEKLY_GOAL } from "../lib/plans";
import { minutesOf } from "../lib/routines";
import { Icon } from "./icons";
import { MoveList } from "./move-list";

export const WORKOUTS_IN_PLAN = PLAN_WEEKS * WEEKLY_GOAL;

export const PlusTag = () => <span className="open"><Icon name="lock" /> Plus</span>;

/** The free plan. It opens to show everything in it. Starting it asks her to log in. */
export function StandardPlan({ journey }: { journey: Journey }) {
  const { sets, pace } = nextWorkout({ ...journey, plan: "free", weekOne: false, routine: null, short: false });
  return (
    <section className="card plan-option">
      <details className="more">
        <summary>
          <span>
            <b className="plan-name">Standard plan</b>
            <span className="tags"><span className="pill">Free</span><span className="pill">Customized for you</span></span>
          </span>
          <span className="minor">What&apos;s in it</span>
        </summary>
        <p className="minor">Five moves for the whole body, twice through. Reps from your test, at your pace, with what you have at home.</p>
        <MoveList sets={sets} gear={journey.gear} />
        <p className="retest">Every 4 weeks: take the test again, free</p>
      </details>
      <p className="minor">{WEEKLY_GOAL} days a week, {minutesOf(sets, pace)} min. Free for as long as you like.</p>
      <Link className="secondary filled" href={workoutPath(journey)} onClick={followPlan}>
        {journey.workoutsDone === 0 ? "Start" : "Start my next workout"}
      </Link>
    </section>
  );
}

/** The plan made from her score, as a small locked card. */
export function PersonalPlanCard() {
  return (
    <Link className="card routine locked" href="/plans">
      <span className="picture"><Icon name="plan" /></span>
      <span><b>Personalized {PLAN_WEEKS}-week plan</b><span className="minor block">{WORKOUTS_IN_PLAN} workouts built from your score</span></span>
      <PlusTag />
    </Link>
  );
}

/** An idea for later, so it has no price and nothing to tap. */
export function InstructorAddOn() {
  return (
    <div className="card routine locked">
      <span className="picture"><Icon name="profile" /></span>
      <span><b>Train with an instructor</b><span className="minor block">One-on-one, paid separately from Plus. Coming later.</span></span>
      <span className="open">Add-on</span>
    </div>
  );
}
