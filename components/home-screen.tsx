"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { followPlan, followPlanShort, standing, testPath, updateJourney, useJourney, workoutPath } from "../lib/journey";
import { PLANS } from "../lib/plans";
import { minutesOf, ROUTINE_IDS, ROUTINES } from "../lib/routines";
import { nextWorkout, planIsOpen, PLAN_WEEKS, retestDue } from "../lib/plan";
import { AREAS } from "../lib/strength-score";
import { Figure } from "./figure";
import { Habit } from "./habit";
import { Icon } from "./icons";
import { TabBar } from "./tab-bar";

type PlanRowProps = { plan: keyof typeof PLANS; until: string | null; canceled: boolean; onChange: (canceled: boolean) => void };

function PlanRow({ plan, until, canceled, onChange }: PlanRowProps) {
  const [asking, setAsking] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);
  useEffect(() => {
    if (wasAsking.current && !asking) cancel.current?.focus();
    wasAsking.current = asking;
  }, [asking]);
  if (!asking) {
    return (
      <div className="ends">
        <p aria-live="polite">
          <b>{canceled ? `Plus is open until ${until}` : `Plus, ${PLANS[plan].name.toLowerCase()}`}</b>{" "}
          <span className="minor">{canceled ? "Canceled. Nothing more to pay" : "Demo, nothing is charged"}</span>
        </p>
        <button ref={cancel} type="button" className="quiet" onClick={() => (canceled ? onChange(false) : setAsking(true))}>
          {canceled ? "Keep Plus" : "Cancel Plus"}
        </button>
      </div>
    );
  }
  return (
    <div className="cancel" role="group" aria-label="Cancel Plus">
      <p><b>Cancel Plus?</b> It stays open until {until}. After that you keep your score and the free plan.</p>
      <div className="actions">
        <button type="button" className="secondary filled" onClick={() => {
          onChange(true);
          setAsking(false);
        }}>Yes, cancel</button>
        <button type="button" className="secondary filled" autoFocus onClick={() => setAsking(false)}>Keep Plus</button>
      </div>
    </div>
  );
}

export function HomeScreen() {
  const journey = useJourney();
  if (!journey) return <main className="score" />;

  const { sample, plan, workoutsDone, nextDay } = journey;
  const { score, recheckUsed } = standing(journey);
  const plus = plan !== "free";
  const due = score && retestDue(journey);
  const next = nextWorkout({ ...journey, routine: null, short: false });
  const short = nextWorkout({ ...journey, routine: null, short: true });

  return (
    <>
    <main className="score">
      <section className="total">
        <h1>Your week</h1>
        <Habit thisWeek={workoutsDone} />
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
          <h2>{ROUTINES[next.routine].name}</h2>
          <p className="minor">{next.week && `Week ${next.week}${next.week <= PLAN_WEEKS ? ` of ${PLAN_WEEKS}` : ""}, `}{minutesOf(next.sets, next.pace)} min</p>
          {nextDay && <p>Planned for <b>{nextDay}</b></p>}
          <Link className="primary" href={workoutPath(journey)} onClick={followPlan}>Start workout</Link>
          <Link className="secondary" href={workoutPath(journey)} onClick={followPlanShort}>Just one round, {minutesOf(short.sets, short.pace)} min</Link>
        </div>

        {!planIsOpen(journey) && (
          <Link className="row" href="/plans">
            <span>Weeks 2 to {PLAN_WEEKS} are planned</span>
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
        {plan !== "free" && <PlanRow plan={plan} until={journey.plusUntil} canceled={journey.canceled} onChange={(canceled) => updateJourney({ canceled })} />}
        <div className="more-for-you">
          <h2>More for you</h2>
          {ROUTINE_IDS.filter((id) => !ROUTINES[id].free).map((id) => (
            <Link key={id} href={`/explore?show=${id}`}>
              <Figure move={ROUTINES[id].sets[0].move} position={ROUTINES[id].sets[0].move === "chairStand" ? 0.6 : 1} />
              <span><b>{ROUTINES[id].name}</b><span className="minor">{minutesOf(ROUTINES[id].sets)} min</span></span>
              {!plus && <span className="tag"><Icon name="lock" />Plus</span>}
            </Link>
          ))}
        </div>
        <div className="ends">
          {plan === "free" && <Link className="quiet minor" href="/plans">Free plan. See Plus</Link>}
          <Link className="quiet minor" href="/gift">Give Shakti</Link>
        </div>
      </section>
    </main>
    <TabBar />
    </>
  );
}
