"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { updateJourney, useJourney } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { paymentDates, PLANS, TRIAL_DAYS } from "../lib/plans";
import type { PaidPlan } from "../lib/plans";
import { AREAS, scoreOf } from "../lib/strength-score";

const COMPARED: [what: string, free: string | boolean, plus: string | boolean][] = [
  ["First strength check", true, true],
  ["Guided workouts", "2 a week", "No limit"],
  ["Form and safety tips", true, true],
  ["Plan that grows with you", false, true],
  ["Repeat your check after", "4 weeks", "Any time"],
  ["All combined moves", false, true],
];

function Included({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return <span className={value ? "yes" : "no"}><span className="spoken">{value ? "Yes" : "No"}</span></span>;
}

function planPromise({ check, sample }: Journey) {
  const score = check && scoreOf(check);
  if (!score) return "Plus builds your plan from your strength check.";
  const focus = AREAS[score.focus].name.toLowerCase();
  return `Your ${sample ? "sample " : ""}focus is ${focus}. Plus builds your plan around it.`;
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

  const { name, price, every } = PLANS[plan];
  const { dueToday, firstPayment, reminder } = paymentDates(plan, today);

  if (stage === "paid") {
    return (
      <main className="stopped">
        <h1 ref={heading} tabIndex={-1}>Welcome to Plus</h1>
        <p><b>This was a demo.</b> Nothing was charged and no card was taken.</p>
        <p>In the real app, your plan would be ready now, built around your last strength check.</p>
        <Link className="primary" href="/home">Go to Home</Link>
      </main>
    );
  }

  if (stage === "pay") {
    return (
      <main className="step">
        <button type="button" className="quiet" onClick={() => setStage("compare")}>Back</button>
        <p className="demo-note"><b>Demo payment.</b> No card needed. Nothing will be charged.</p>
        <h1 ref={heading} tabIndex={-1}>Check your order</h1>
        <dl className="order">
          <div><dt>Shakti Plus</dt><dd>{name}</dd></div>
          <div className="today"><dt>Due today</dt><dd>{dueToday}</dd></div>
          {firstPayment && <div><dt>Reminder</dt><dd>{reminder}</dd></div>}
          {firstPayment && <div><dt>First payment, {firstPayment}</dt><dd>{price}</dd></div>}
          <div><dt>Renews</dt><dd>{price} {every}</dd></div>
        </dl>
        <p>Cancel any time from Home. You keep your score and the free plan.</p>
        <button
          type="button"
          className="primary"
          onClick={() => {
            updateJourney({ plan });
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
      <h1 ref={heading} tabIndex={-1}>Keep getting stronger with Plus</h1>
      <p>{planPromise(journey)}</p>
      <table>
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
      </table>
      <div className="prices" role="group" aria-label="Choose a plan">
        {(["twelveWeeks", "monthly"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={plan === id} onClick={() => setPlan(id)}>
            <span>{PLANS[id].name}</span>
            <b>{PLANS[id].price}</b>
            <span>{PLANS[id].trial ? `${TRIAL_DAYS} days free first` : "Pay today"}</span>
          </button>
        ))}
      </div>
      <Terms plan={plan} today={today} />
      <button type="button" className="primary" onClick={() => setStage("pay")}>
        {PLANS[plan].trial ? `Start ${TRIAL_DAYS} days free` : `Pay ${price} a month`}
      </button>
      <Link className="secondary" href="/home" onClick={() => updateJourney({ plan: "free" })}>
        Stay on the free plan
      </Link>
    </main>
  );
}
