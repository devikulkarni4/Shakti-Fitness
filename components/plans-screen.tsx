"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { followPlan, standing, testPath, updateJourney, useJourney, workoutPath } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { nextWorkout, PLAN_WEEKS, RETESTS, weekAfter } from "../lib/plan";
import { paymentDates, PLANS, WEEKLY_GOAL } from "../lib/plans";
import type { PaidPlan } from "../lib/plans";
import { minutesOf, ROUTINE_IDS, ROUTINES } from "../lib/routines";
import { AREAS } from "../lib/strength-score";
import type { Score } from "../lib/strength-score";
import { Icon } from "./icons";
import { SignInScreen } from "./sign-in-screen";
import { WORKOUTS_IN_PLAN } from "./plan-cards";
import { TwelveWeeks } from "./twelve-weeks";

const COMPARED: [what: string, free: string | boolean, plus: string | boolean][] = [
  ["Personalized 12-week plan", "Week 1", true],
  ["Reps that adapt", false, true],
  ["Strength test", "Every 4 weeks", "Any time"],
  ["New exercises", "Week 1", true],
  ["Standard plan", true, true],
  ["Form and safety tips", true, true],
];

const PAYING_MS = 1400;

function Included({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return <span className={value ? "yes" : "no"}><span className="spoken">{value ? "Yes" : "No"}</span></span>;
}

/** Everything she pays for, in the order it matters to her. */
function WhatYouGet({ score }: { score: Score | null }) {
  const extras = ROUTINE_IDS.filter((id) => !ROUTINES[id].free);
  const gets: [string, string][] = [
    [`${WORKOUTS_IN_PLAN} guided workouts`, `${WEEKLY_GOAL} a week, planned from your score`],
    [score?.focus ? `Extra work on your ${AREAS[score.focus].name.toLowerCase()}` : "A plan to keep your level", score?.focus ? "The part furthest from good today" : "You reached good on every part"],
    ["Reps that adapt to you", "Your answers change the next workout"],
    [`${RETESTS} planned retests`, "Or test any time, to see what changed"],
    [`${extras.length} workouts to pick from`, "Exercises the free plan doesn't have"],
  ];
  return (
    <ul className="gets ticked card">
      {gets.map(([what, why]) => <li key={what}><i className="yes" aria-hidden="true" /><span><b>{what}</b>{why}</span></li>)}
    </ul>
  );
}

/** What happens to her money and when, before and after she pays. */
function WhatHappens({ plan, today }: { plan: PaidPlan; today: Date }) {
  const { price } = PLANS[plan];
  const { renews, reminder } = paymentDates(plan, today);
  return (
    <ol className="happens">
      <li><b>Today</b><span>You pay {price}</span></li>
      <li><b>{reminder}</b><span>We email a reminder</span></li>
      <li><b>{renews}</b><span>Renews, {price}</span></li>
    </ol>
  );
}

const dollars = (price: string) => Number(price.slice(1));

type Stage = "compare" | "weekOne" | "pay" | "paying" | "paid";

/** The free week, offered once more when she turns Plus down. */
function WeekOne({ journey, home, onBack }: { journey: Journey; home: string; onBack: () => void }) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const workouts = [0, 1].map((planDone) => nextWorkout({ ...journey, weekOne: true, routine: null, short: false, planDone }));
  return (
    <main className="step roomy">
      <button type="button" className="round-button" aria-label="Back" onClick={onBack}><Icon name="back" /></button>
      <h1 ref={heading} tabIndex={-1}>Try week 1 free</h1>
      <p className="soft">Two workouts with new exercises. No card, and nothing renews.</p>
      <div className="card week-now">
        <div className="heading"><h2>Week 1</h2><span className="open">Free</span></div>
        <ul className="reps-list">
          {workouts.map(({ routine, sets, pace }) => (
            <li key={routine}><span>{ROUTINES[routine].name}<small>{ROUTINES[routine].what}</small></span><b>{minutesOf(sets, pace)} min</b></li>
          ))}
        </ul>
      </div>
      <button type="button" className="primary" onClick={() => {
        updateJourney({ weekOne: true, routine: null, short: false });
        router.push(workoutPath(journey));
      }}>Start my free week</button>
      <Link className="secondary" href={home}>Not now</Link>
    </main>
  );
}

export function PlansScreen() {
  const journey = useJourney();
  const [plan, setPlan] = useState<PaidPlan>("twelveWeeks");
  const [stage, setStage] = useState<Stage>("compare");
  const [today] = useState(() => new Date());

  const heading = useRef<HTMLHeadingElement>(null);
  const lastStage = useRef(stage);
  useEffect(() => {
    if (lastStage.current !== stage) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest("main")?.scrollIntoView();
    }
    lastStage.current = stage;
  }, [stage]);

  // A short wait, like a real payment. Nothing is sent.
  useEffect(() => {
    if (stage !== "paying") return;
    const wait = setTimeout(() => {
      updateJourney({ plan, plusUntil: paymentDates(plan, today).renews, canceled: false });
      setStage("paid");
    }, PAYING_MS);
    return () => clearTimeout(wait);
  }, [stage, plan, today]);

  if (!journey) return <main className="step" />;

  const { score } = standing(journey);
  if (!score && stage === "compare") {
    return (
      <main className="stopped">
        <h1>Your plan starts with your score</h1>
        <p>It&apos;s free and takes about five minutes. Then you&apos;ll see all 12 weeks before you decide anything.</p>
        <Link className="primary" href={testPath(journey)}>Get my strength score</Link>
        <Link className="secondary" href="/gift">Give 12 weeks as a gift</Link>
        <Link className="secondary" href="/home">Back to Home</Link>
      </main>
    );
  }

  const week = weekAfter(journey.planDone);
  const { name, price, every } = PLANS[plan];
  const { renews, reminder } = paymentDates(plan, today);
  const twelveWeeksOfMonthly = (dollars(PLANS.monthly.price) * 12 * PLAN_WEEKS * 7) / 365;
  const saving = Math.round((1 - dollars(PLANS.twelveWeeks.price) / twelveWeeksOfMonthly) * 100);

  // Before she logs in, leaving the offer takes her back to her result, not to a log-in page.
  const home = journey.signedIn ? "/home" : "/score";

  if (stage === "weekOne") return <WeekOne journey={journey} home={home} onBack={() => setStage("compare")} />;

  if (stage === "paid") {
    const next = nextWorkout({ ...journey, routine: null, short: false });
    return (
      <main className="step roomy">
        <p className="big-tick" aria-hidden="true" />
        <h1 ref={heading} tabIndex={-1}>Your plan is open</h1>
        <p className="soft"><b>This was a demo.</b> Nothing was charged.</p>
        <div className="card week-now">
          <div className="heading"><h2>Up first</h2><span className="open">Week {next.week}</span></div>
          <ul className="reps-list">
            <li><span>{ROUTINES[next.routine].name}<small>{ROUTINES[next.routine].what}</small></span><b>{minutesOf(next.sets, next.pace)} min</b></li>
          </ul>
        </div>
        <dl className="order card">
          <div><dt>Receipt, Shakti Plus</dt><dd>{price}</dd></div>
          <div><dt>We&apos;ll remind you</dt><dd>{reminder}</dd></div>
          <div><dt>Renews</dt><dd>{renews}</dd></div>
        </dl>
        <p className="minor">Cancel any time from your Profile.</p>
        <Link className="primary" href={workoutPath(journey)} onClick={followPlan}>{journey.workoutsDone === 0 ? "Start my first workout" : "Start my next workout"}</Link>
        <Link className="secondary" href="/plan">See all 12 weeks</Link>
      </main>
    );
  }

  if (stage === "pay" || stage === "paying") {
    // Anyone can read the offer. Buying it needs a login, and she comes straight back here.
    if (!journey.signedIn) return <SignInScreen />;
    const paying = stage === "paying";
    return (
      <main className="step">
        <button type="button" className="round-button" aria-label="Back" disabled={paying} onClick={() => setStage("compare")}>
          <Icon name="back" />
        </button>
        <h1 ref={heading} tabIndex={-1}>What you get</h1>
        <WhatYouGet score={score} />
        <h2>When you pay, until you cancel</h2>
        <WhatHappens plan={plan} today={today} />
        <h2>Pay with</h2>
        <div className="card pay-card">
          <label className="field">Card number<input readOnly value="0000 0000 0000 0000" /></label>
          <div className="actions">
            <label className="field">Expiry<input readOnly value="12 / 30" /></label>
            <label className="field">Security code<input readOnly value="000" /></label>
          </div>
        </div>
        <p className="demo-note"><b>Demo payment.</b> The card is made up.</p>
        <div className="deal">
          <p className="due"><span>Shakti Plus, {name.toLowerCase()}</span><b>{price}</b></p>
          <button type="button" className="primary" disabled={paying} onClick={() => setStage("paying")}>
            <span aria-live="polite">{paying ? "Paying..." : `Pay ${price} (demo)`}</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="step plans">
      <Link className="round-button" href={journey.signedIn || journey.guest ? "/plan" : "/score"} aria-label="Back"><Icon name="back" /></Link>
      <div className="heading">
        <h1 ref={heading} tabIndex={-1}>{week === 1 ? "Your plan is ready" : `Week ${week} is ready`}</h1>
        {journey.sample && <span className="tag">Sample</span>}
      </div>
      {score && (
        <p className="soft">
          {score.focus
            ? `Built from your score of ${score.total}, with more for your ${AREAS[score.focus].name.toLowerCase()}.`
            : "You reached a good level. These 12 weeks keep it."}
        </p>
      )}
      <ul className="weeks">
        <li><b>{WORKOUTS_IN_PLAN}</b> workouts</li>
        <li><b>{RETESTS}</b> retests</li>
        <li><b>{WEEKLY_GOAL}</b> days a week</li>
      </ul>
      <TwelveWeeks journey={journey} />
      <h2>Choose how to pay</h2>
      <div className="prices" role="group" aria-label="Choose a plan">
        {(["twelveWeeks", "monthly"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={plan === id} onClick={() => setPlan(id)}>
            <span>{PLANS[id].name}</span>
            <b>{PLANS[id].price}</b>
            <span className="minor">{id === "twelveWeeks" ? `Save about ${saving}%` : "Month by month"}</span>
          </button>
        ))}
      </div>
      <p className="terms" aria-live="polite">
        Renews on {renews}. We&apos;ll remind you on {reminder}. Cancel any time from your Profile.
      </p>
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
        <p className="terms">{price} {every}. Cancel any time.</p>
        <button type="button" className="primary" onClick={() => setStage("pay")}>Get my plan</button>
        {week === 1 && !journey.weekOne ? (
          <button type="button" className="secondary" onClick={() => setStage("weekOne")}>No thanks</button>
        ) : (
          <Link className="secondary" href={home}>No thanks</Link>
        )}
      </div>
    </main>
  );
}
