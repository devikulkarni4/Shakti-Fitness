"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { testPath, updateJourney, workoutPath } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { blocksFor, LATER_BLOCKS, nextWorkout, planIsOpen, plannedWorkout, repsGoUp, RETEST_EVERY, weekAfter } from "../lib/plan";
import { WEEKLY_GOAL } from "../lib/plans";
import { minutesOf, ROUTINES } from "../lib/routines";
import { Icon } from "./icons";

const WORKOUTS = [1, 2];

/** A lock whose top swings open. */
function Lock({ opened }: { opened: boolean }) {
  return (
    <span className={opened ? "lock opened" : "lock"} aria-hidden="true">
      <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <path className="shackle" d="M7 11V8a5 5 0 0 1 10 0v3" />
        <path d="M6 11h12v9H6z" fill="currentColor" />
      </svg>
    </span>
  );
}

/** Week 1 before she has Plus. She opens it, and can start it free. */
function FirstWeek({ journey, children }: { journey: Journey; children: ReactNode }) {
  const [opened, setOpened] = useState(false);
  return (
    <div className="card week-now first-week">
      <div className="heading">
        <Lock opened={opened} />
        <div><h2>Week 1</h2><p className="minor">{opened ? "Free, no card" : "Two workouts, free"}</p></div>
        <button type="button" className={opened ? "quiet" : "pill-button"} aria-expanded={opened} aria-label={opened ? "Close week 1" : "Open week 1"} onClick={() => setOpened(!opened)}>
          {opened ? "Close" : "Open"}
        </button>
      </div>
      {opened && (
        <div className="inside">
          {children}
          <Link className="secondary filled" href={workoutPath(journey)} onClick={() => updateJourney({ weekOne: true, routine: null, short: false })}>Start week 1 free</Link>
        </div>
      )}
    </div>
  );
}

/** Weeks that come with Plus. No workouts or reps, and nothing to tap. */
const LockedWeeks = ({ weeks, name, what }: { weeks: string; name: string; what: string }) => (
  <div className="card locked-weeks">
    <span><span className="minor">{weeks}</span><b>{name}</b><span className="minor">{what}</span></span>
    <span><Icon name="lock" /><span className="spoken">Locked</span></span>
  </div>
);

/** The test at the end of each four weeks. With Plus, the next one can be taken at any time. */
function Retest({ week, href }: { week: number; href?: string }) {
  const words = <><Icon name="progress" /><span><span className="minor">Week {week}</span><b>Take the test again</b><span className="minor">See how far you&apos;ve come</span></span></>;
  return href ? <Link className="retest-spot" href={href}>{words}<span className="open">Take it now</span></Link> : <div className="retest-spot">{words}</div>;
}

/** Her plan from the week she is in. The details of later weeks come with Plus. */
export function TwelveWeeks({ journey }: { journey: Journey }) {
  const plus = journey.plan !== "free";
  const now = weekAfter(journey.planDone);
  const doneThisWeek = journey.planDone % WEEKLY_GOAL;
  const inWeek = (week: number) => WORKOUTS.map((workout) => plannedWorkout(journey, week, workout));
  const repsIn = (week: number) => inWeek(week).flatMap(({ sets }) => sets).reduce((sum, { reps }) => sum + reps, 0);
  const open = planIsOpen(journey);
  // This week as she would do it, with her answers so far. They change the reps once Plus is open.
  const thisWeek = WORKOUTS.map((workout) => ({
    workout,
    ...nextWorkout({
      ...journey, plan: open ? journey.plan : "twelveWeeks", routine: null, short: false, planDone: (now - 1) * WEEKLY_GOAL + workout - 1,
    }),
  }));

  const workouts = (
    <ul className="reps-list">
      {thisWeek.map(({ workout, routine, sets, pace }) => (
        <li key={workout}>
          <span>{ROUTINES[routine].name}<small>{ROUTINES[routine].what}</small></span>
          <b>{workout <= doneThisWeek ? "Done" : `${minutesOf(sets, pace)} min`}</b>
        </li>
      ))}
    </ul>
  );
  const nextRetest = Math.ceil(now / RETEST_EVERY) * RETEST_EVERY;

  return (
    <section className="twelve" aria-label="Your 12 weeks">
      {now > 1 && <p className="minor">{now === 2 ? "Week 1 is done." : `Weeks 1 to ${now - 1} are done.`}</p>}
      {open ? (
        <div className="card week-now">
          <div className="heading"><h2>Week {now}</h2><span className="open">{plus ? "Open" : "Open, free"}</span></div>
          {workouts}
        </div>
      ) : now === 1 ? (
        <FirstWeek journey={journey}>{workouts}</FirstWeek>
      ) : (
        <LockedWeeks weeks={`Week ${now}`} name="Up next" what="Two workouts, set by your answers" />
      )}
      {blocksFor(journey.gear).filter(({ weeks }) => weeks[1] >= now).map(({ weeks: [from, to], name, what }, i) => {
        const first = Math.max(now + 1, from);
        const weeks = first === to ? `Week ${to}` : `Weeks ${first} to ${to}`;
        return (
          <Fragment key={from}>
            {first <= to && (plus ? (
              <details className="more card" open={i === 0}>
                <summary>
                  <span><span className="minor">{weeks}</span><b>{name}</b><span className="minor">{what}</span></span>
                  <span className="minor">Open</span>
                </summary>
                <ul className="reps-list">
                  {Array.from({ length: to - first + 1 }, (_, n) => first + n).map((week) => (
                    <li key={week}>
                      <span>Week {week}<small>{inWeek(week).map(({ routine }) => ROUTINES[routine].name.replace(" strength", "")).join(", ")}</small></span>
                      <b>{repsIn(week)} reps</b>
                      {repsGoUp(week) && <span className="retest">More reps from here</span>}
                    </li>
                  ))}
                </ul>
              </details>
            ) : <LockedWeeks weeks={weeks} name={name} what={what} />)}
            <Retest week={to} href={plus && to === nextRetest ? testPath(journey) : undefined} />
          </Fragment>
        );
      })}
      {plus ? (
        <details className="more card">
          <summary>
            <span><span className="minor">Weeks 13 to 24</span><b>Your next plan</b><span className="minor">Rebuilt from your week 12 retest</span></span>
            <span className="minor">Later</span>
          </summary>
          <ul className="reps-list">
            {LATER_BLOCKS.map(({ weeks: [from, to], name, what }) => (
              <li key={from}><span>Weeks {from} to {to}: {name}<small>{what}</small></span></li>
            ))}
          </ul>
        </details>
      ) : <LockedWeeks weeks="Weeks 13 to 24" name="Your next plan" what="Rebuilt from your week 12 retest" />}
    </section>
  );
}
