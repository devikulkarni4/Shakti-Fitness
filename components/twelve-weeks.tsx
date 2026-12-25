import type { Journey } from "../lib/journey";
import { MOVE_GUIDE } from "../lib/move-guide";
import { blocksFor, focusOf, isRetestWeek, LATER_BLOCKS, nextWorkout, planIsOpen, plannedWorkout, repsGoUp, weekAfter } from "../lib/plan";
import { WEEKLY_GOAL } from "../lib/plans";
import { minutesOf, ROUTINES } from "../lib/routines";
import { AREAS } from "../lib/strength-score";
import type { GuidedSet, MoveId } from "../lib/workout-clock";
import { Icon } from "./icons";

const WORKOUTS = [1, 2];

const counted = ({ move, reps }: GuidedSet) => {
  const name = MOVE_GUIDE[move].name.toLowerCase().replace("supported ", "");
  return `${reps} ${name}${name.endsWith("s") ? "es" : "s"}`;
};

/** How her version of the free workout differs from it. Null when it doesn't. */
function whatIsHers(sets: GuidedSet[], focus: MoveId): string | null {
  const free = ROUTINES.standard.sets;
  const usual = (set: GuidedSet) => free.find(({ move }) => move === set.move)!.reps;
  const more = sets.filter((set) => set.reps > usual(set));
  const shown = more.find((set) => set.move === focus) ?? more[0];
  if (shown) return `Made for you: ${counted(shown)}, not ${usual(shown)}`;
  return sets.some((set) => set.reps < usual(set)) ? "Made for you: fewer reps" : null;
}

/** Her plan from the week she is in. She can read every week, whether or not it is open. */
export function TwelveWeeks({ journey }: { journey: Journey }) {
  const plus = journey.plan !== "free";
  const now = weekAfter(journey.planDone);
  const doneThisWeek = journey.planDone % WEEKLY_GOAL;
  const focus = focusOf(journey.check, journey.age);
  // With no focus, her tested moves already start at the most reps, so show one that grows.
  const move = focus ? AREAS[focus].move : journey.check ? "supportedRow" : "chairStand";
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

  return (
    <section className="twelve" aria-label="Your 12 weeks">
      {now > 1 && <p className="minor">{now === 2 ? "Week 1 is done." : `Weeks 1 to ${now - 1} are done.`}</p>}
      <div className="card week-now">
        <div className="heading">
          <h2>Week {now}</h2>
          <span className="open">{plus ? "Open" : open ? "Open, free" : <><Icon name="lock" /> With Plus</>}</span>
        </div>
        <ul className="reps-list">
          {thisWeek.map(({ workout, routine, sets, pace }) => (
            <li key={workout}>
              <span>{ROUTINES[routine].name}<small>{(routine === "standard" && whatIsHers(sets, move)) || ROUTINES[routine].what}</small></span>
              <b>{workout <= doneThisWeek ? "Done" : `${minutesOf(sets, pace)} min`}</b>
            </li>
          ))}
        </ul>
      </div>
      {blocksFor(journey.gear).filter(({ weeks }) => weeks[1] > now).map(({ weeks: [from, to], name, what }, i) => {
        const first = Math.max(now + 1, from);
        return (
          <details key={from} className="more card" open={i === 0}>
            <summary>
              <span><span className="minor">{first === to ? `Week ${to}` : `Weeks ${first} to ${to}`}</span><b>{name}</b><span className="minor">{what}</span></span>
              <span className="minor">{plus ? "Open" : <><Icon name="lock" /><span className="spoken">Locked</span></>}</span>
            </summary>
            <ul className="reps-list">
              {Array.from({ length: to - first + 1 }, (_, n) => first + n).map((week) => (
                <li key={week}>
                  <span>Week {week}<small>{inWeek(week).map(({ routine }) => ROUTINES[routine].name.replace(" strength", "")).join(", ")}</small></span>
                  <b>{repsIn(week)} reps</b>
                  {repsGoUp(week) && <span className="retest">More reps from here</span>}
                  {isRetestWeek(week) && <span className="retest">Strength retest</span>}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
      <details className="more card">
        <summary>
          <span><span className="minor">Weeks 13 to 24</span><b>Your next plan</b><span className="minor">Rebuilt from your week 12 retest</span></span>
          <span className="minor">{plus ? "Later" : <><Icon name="lock" /><span className="spoken">Locked</span></>}</span>
        </summary>
        <ul className="reps-list">
          {LATER_BLOCKS.map(({ weeks: [from, to], name, what }) => (
            <li key={from}><span>Weeks {from} to {to}: {name}<small>{what}</small></span></li>
          ))}
        </ul>
      </details>
    </section>
  );
}
