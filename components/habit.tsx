import { dayKey, weeksUpTo } from "../lib/habit";
import { WEEKLY_GOAL } from "../lib/plans";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

/** Weeks as rows of days. A filled day is one she worked out. */
export function Calendar({ days, weeks }: { days: string[]; weeks: number }) {
  const today = new Date();
  const now = dayKey(today);
  const shown = weeksUpTo(today, weeks);
  const all = shown.flat();
  return (
    <div className="calendar">
      <p className="spoken">Workout days {weeks === 1 ? "this week" : `in ${weeks} weeks`}: {all.filter((day) => days.includes(dayKey(day))).length}</p>
      <ol aria-hidden="true">
        {LETTERS.map((letter, i) => <li key={i} className="minor">{letter}</li>)}
        {all.map((day) => {
          const key = dayKey(day);
          return <li key={key}><i className={`${days.includes(key) ? "done" : ""} ${key === now ? "today" : ""} ${day > today ? "ahead" : ""}`}>{day.getDate()}</i></li>;
        })}
      </ol>
    </div>
  );
}

/** This week at a glance. */
export function Habit({ thisWeek, days }: { thisWeek: number; days: string[] }) {
  return (
    <>
      <p><b className="count">{thisWeek}</b>{thisWeek <= WEEKLY_GOAL ? ` of ${WEEKLY_GOAL}` : ""} workouts</p>
      <Calendar days={days} weeks={1} />
    </>
  );
}
