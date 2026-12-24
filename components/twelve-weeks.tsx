import type { Journey } from "../lib/journey";
import { MOVE_GUIDE } from "../lib/move-guide";
import { blocksFor, focusOf, isRetestWeek, LATER_BLOCKS, nextWorkout, plannedWorkout, weekAfter } from "../lib/plan";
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

/** Her plan from the week she is in. She can read every week, and only week 1 is open without Plus. */
export function TwelveWeeks({ journey }: { journey: Journey }) {
  const plus = journey.plan !== "free";
  const now = weekAfter(journey.planDone);
  const doneThisWeek = journey.planDone % WEEKLY_GOAL;
  const focus = focusOf(journey.check, journey.age);
  // With no focus, her tested moves already start at the most reps, so show one that grows.
  const move = focus ? AREAS[focus].move : journey.check ? "supportedRow" : "chairStand";
  const inWeek = (week: number) => WORKOUTS.map((workout) => plannedWorkout(journey, week, workout));
  const focusReps = (week: number) =>
    counted(inWeek(week)[0].sets.find((set) => set.move === move)!);
  // This week as she would do it, with her answers so far. They change the reps once Plus is open.
  const thisWeek = WORKOUTS.map((workout) => ({
    workout,
    ...nextWorkout({
      ...journey, plan: now === 1 ? journey.plan : "twelveWeeks", routine: null, short: false, planDone: (now - 1) * WEEKLY_GOAL + workout - 1,
    }),
  }));

  return (
    <section className="twelve" aria-label="Your 12 weeks">
      {now > 1 && <p className="minor">{now === 2 ? "Week 1 is done." : `Weeks 1 to ${now - 1} are done.`}</p>}
      <div className="card week-now">
        <div className="heading">
          <h2>Week {now}</h2>
          <span className="open">{plus ? "Open" : now === 1 ? "Open, free" : <><Icon name="lock" /> Next, with Plus</>}</span>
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
              <span><b>{first === to ? `Week ${to}` : `Weeks ${first} to ${to}`}: {name}</b><span className="minor">{what}</span></span>
              <span className="minor">{plus ? "Open" : <><Icon name="lock" /><span className="spoken">Locked</span></>}</span>
            </summary>
            <ul className="reps-list">
              {Array.from({ length: to - first + 1 }, (_, n) => first + n).map((week) => (
                <li key={week}>
                  <span>Week {week}<small>{inWeek(week).map(({ routine }) => ROUTINES[routine].name).join(", ")}</small></span>
                  <b>{focusReps(week)}</b>
                  {isRetestWeek(week) && <span className="retest">Strength retest</span>}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
      <details className="more card">
        <summary>
          <span><b>Weeks 13 to 24: Your next plan</b><span className="minor">Rebuilt from your week 12 retest</span></span>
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
