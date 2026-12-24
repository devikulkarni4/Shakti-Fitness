"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { standing, updateJourney, useJourney } from "../lib/journey";
import { paymentDates, PLANS, TRIAL_DAYS } from "../lib/plans";
import type { PaidPlan } from "../lib/plans";
import { Icon } from "./icons";
import { PlusPlan } from "./plus-plan";

const COMPARED: [what: string, free: string | boolean, plus: string | boolean][] = [
  ["Standard workout, no limit", true, true],
  ["Form and safety tips", true, true],
  ["Kitchen, stairs and back workouts", "Preview", true],
  ["A plan made for you", "Once", "Every session"],
  ["Strength test", "Monthly", "Any time"],
  ["Reps that build week by week", false, true],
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

  const focus = standing(journey).score?.focus ?? null;
  const { name, price, every } = PLANS[plan];
  const { dueToday, firstPayment, reminder } = paymentDates(plan, today);

  if (stage === "paid") {
    return (
      <main className="stopped">
        <h1 ref={heading} tabIndex={-1}>Welcome to Plus</h1>
        <p><b>This was a demo.</b> Nothing was charged and no card was taken.</p>
        <PlusPlan focus={focus} />
        <p>It changes with your answers after every session.</p>
        <Link className="primary" href="/plan">Set up my plan</Link>
        <Link className="secondary" href="/explore">See my new workouts</Link>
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
        <p>Cancel any time from Home. You keep your score and the free plan.</p>
        <button
          type="button"
          className="primary"
          onClick={() => {
            // Signed in from here, and starting from her latest test.
            updateJourney({ plan, signedIn: true, tuned: journey.tuned ?? { reps: 0, rest: 30, focus } });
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
      <h1 ref={heading} tabIndex={-1}>12 weeks with Plus</h1>
      <PlusPlan focus={focus} />
      <div className="prices" role="group" aria-label="Choose a plan">
        {(["twelveWeeks", "monthly"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={plan === id} onClick={() => setPlan(id)}>
            <span>{PLANS[id].name}</span>
            <b>{PLANS[id].price}</b>
            <span className="minor">{PLANS[id].trial ? `${TRIAL_DAYS} days free first` : "Pay today"}</span>
          </button>
        ))}
      </div>
      <Terms plan={plan} today={today} />
      <button type="button" className="primary" onClick={() => setStage("pay")}>
        {PLANS[plan].trial ? `Start ${TRIAL_DAYS} days free` : `Pay ${price} a month`}
      </button>
      <Link className="secondary filled" href="/home" onClick={() => updateJourney({ plan: "free" })}>
        Stay on the free plan
      </Link>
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
    </main>
  );
}
