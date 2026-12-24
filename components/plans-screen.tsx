"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { followPlan, standing, testPath, updateJourney, useJourney, workoutPath } from "../lib/journey";
import { planIsOpen, PLAN_WEEKS, RETESTS, weekAfter } from "../lib/plan";
import { paymentDates, PLANS, TRIAL_DAYS, WEEKLY_GOAL } from "../lib/plans";
import { AREAS } from "../lib/strength-score";
import type { PaidPlan } from "../lib/plans";
import { Icon } from "./icons";
import { TwelveWeeks } from "./twelve-weeks";

const COMPARED: [what: string, free: string | boolean, plus: string | boolean][] = [
  ["Your 12-week plan", "Week 1", "All 12"],
  ["Reps that change with your answers", false, true],
  ["Strength test", "Every 4 weeks", "Any time"],
  ["Extra workouts, any day", "Preview", true],
  ["Standard workout, no limit", true, true],
  ["Form and safety tips", true, true],
];

function Included({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return <span className={value ? "yes" : "no"}><span className="spoken">{value ? "Yes" : "No"}</span></span>;
}

function Terms({ plan, today }: { plan: PaidPlan; today: Date }) {
  const { price, every } = PLANS[plan];
  const { firstPayment, reminder } = paymentDates(plan, today);
  return (
    <p className="terms" aria-live="polite">
      {firstPayment
        ? `Free for ${TRIAL_DAYS} days, then ${price} on ${firstPayment} and ${every} until you cancel. We'll remind you on ${reminder}.`
        : `${price} today and ${every} until you cancel. No free days with this one.`}{" "}
      Cancel any time from Home.
    </p>
  );
}

const dollars = (price: string) => Number(price.slice(1));

type Stage = "compare" | "pay" | "paid";

export function PlansScreen() {
  const journey = useJourney();
  const [plan, setPlan] = useState<PaidPlan>("twelveWeeks");
  const [stage, setStage] = useState<Stage>("compare");
  const [today] = useState(() => new Date());

  const heading = useRef<HTMLHeadingElement>(null);
  const lastStage = useRef(stage);
  useEffect(() => {
    if (lastStage.current !== stage) heading.current?.focus();
    lastStage.current = stage;
  }, [stage]);

  if (!journey) return <main className="step" />;

  const { score } = standing(journey);
  if (!score && stage === "compare") {
    return (
      <main className="stopped">
        <h1>Your plan starts with your test</h1>
        <p>Five minutes, free. Then you&apos;ll see all 12 weeks before you decide anything.</p>
        <Link className="primary" href={testPath(journey)}>Test my strength</Link>
        <Link className="secondary" href="/gift">Give 12 weeks as a gift</Link>
      </main>
    );
  }

  const workouts = PLAN_WEEKS * WEEKLY_GOAL;
  const weekOneLeft = planIsOpen(journey);
  const toOpen = weekOneLeft ? `all ${PLAN_WEEKS} weeks` : `weeks 2 to ${PLAN_WEEKS}`;
  const { name, price, every } = PLANS[plan];
  const twelveWeeksOfMonthly = (dollars(PLANS.monthly.price) * 12 * PLAN_WEEKS * 7) / 365;
  const saving = Math.round((1 - dollars(PLANS.twelveWeeks.price) / twelveWeeksOfMonthly) * 100);
  const { dueToday, firstPayment, reminder, openUntil } = paymentDates(plan, today);

  if (stage === "paid") {
    return (
      <main className="stopped">
        <h1 ref={heading} tabIndex={-1}>Welcome to Plus</h1>
        <p><b>This was a demo.</b> Nothing was charged and no card was taken.</p>
        <p>All 12 weeks are open. Two workouts this week is a good start.</p>
        <Link className="primary" href={workoutPath(journey)} onClick={followPlan}>Start my next workout</Link>
        <Link className="secondary" href="/plan">See my 12 weeks</Link>
      </main>
    );
  }

  if (stage === "pay") {
    return (
      <main className="step">
        <button type="button" className="round-button" aria-label="Back" onClick={() => setStage("compare")}>
          <Icon name="back" />
        </button>
        <p className="demo-note"><b>Demo payment.</b> No card needed. Nothing will be charged.</p>
        <h1 ref={heading} tabIndex={-1}>Check your order</h1>
        <dl className="order card">
          <div><dt>Shakti Plus</dt><dd>{name}</dd></div>
          <div className="today"><dt>Due today</dt><dd>{dueToday}</dd></div>
          {firstPayment && <div><dt>Reminder</dt><dd>{reminder}</dd></div>}
          {firstPayment && <div><dt>First payment, {firstPayment}</dt><dd>{price}</dd></div>}
          <div><dt>Renews</dt><dd>{price} {every}</dd></div>
        </dl>
        <p>Cancel any time from Home. Plus stays open for the days you have left. You always keep your score and the free plan.</p>
        <button
          type="button"
          className="primary"
          onClick={() => {
            updateJourney({ plan, plusUntil: openUntil, canceled: false, signedIn: true });
            setStage("paid");
          }}
        >
          Finish the demo payment
        </button>
      </main>
    );
  }

  return (
    <main className="step plans">
      <div className="heading">
        <h1 ref={heading} tabIndex={-1}>{weekOneLeft ? "Your 12 weeks are planned" : `Week ${weekAfter(journey.planDone)} is ready for you`}</h1>
        {journey.sample && <span className="tag">Sample</span>}
      </div>
      {score && (
        <p className="soft">
          {score.focus
            ? `Built from your test, with extra for your focus: ${AREAS[score.focus].name.toLowerCase()}.`
            : "You reached a good level. These 12 weeks are for keeping it."}
        </p>
      )}
      <ul className="weeks">
        <li><b>{workouts}</b> guided workouts</li>
        <li><b>{RETESTS}</b> strength retests</li>
        <li><b>{WEEKLY_GOAL}</b> days a week</li>
      </ul>
      <TwelveWeeks journey={journey} />
      <h2>Open {toOpen}</h2>
      <div className="prices" role="group" aria-label="Choose a plan">
        {(["twelveWeeks", "monthly"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={plan === id} onClick={() => setPlan(id)}>
            <span>{PLANS[id].name}</span>
            <b>{PLANS[id].price}</b>
            <span className="minor">{PLANS[id].trial ? `${TRIAL_DAYS} days free first` : "Pay today"}</span>
          </button>
        ))}
      </div>
      {plan === "twelveWeeks" && (
        <p><b>Saves about {saving}% over paying monthly.</b> About ${(dollars(price) / workouts).toFixed(2)} a workout, at two a week.</p>
      )}
      <Terms plan={plan} today={today} />
      <div className="compared"><table>
        <thead>
          <tr><td /><th scope="col">Free</th><th scope="col">Plus</th></tr>
        </thead>
        <tbody>
          {COMPARED.map(([what, free, plus]) => (
            <tr key={what}>
              <th scope="row">{what}</th>
              <td><Included value={free} /></td>
              <td><Included value={plus} /></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <Link className="quiet minor" href="/gift">Give 12 weeks as a gift</Link>
      {/* Always in reach, with what she would pay beside it. */}
      <div className="deal">
        <p className="terms">
          {firstPayment ? `$0 today. ${price} on ${firstPayment}, then ${every} until you cancel.` : `${price} today, then ${every} until you cancel.`}
        </p>
        <button type="button" className="primary" onClick={() => setStage("pay")}>
          {PLANS[plan].trial ? `Open ${toOpen}, ${TRIAL_DAYS} days free` : `Pay ${price} a month`}
        </button>
        {weekOneLeft ? (
          <Link className="secondary" href={workoutPath(journey)} onClick={followPlan}>Just start week 1, free</Link>
        ) : (
          <Link className="secondary" href="/home">Stay on the free plan</Link>
        )}
      </div>
    </main>
  );
}
