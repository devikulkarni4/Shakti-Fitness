import { SAMPLE_WEEKS, timeFor } from "../lib/habit";
import { WEEKLY_GOAL } from "../lib/plans";

const MOST_SHOWN = 4;

/** Her last five weeks, one dot for each workout. */
export function Habit({ thisWeek }: { thisWeek: number }) {
  const weeks = [...SAMPLE_WEEKS, thisWeek];
  const total = weeks.reduce((a, b) => a + b);
  return (
    <div className="habit">
      <div>
        <p><b>{thisWeek}</b>{thisWeek <= WEEKLY_GOAL ? ` of ${WEEKLY_GOAL}` : ""} workouts</p>
        <p className="minor">{timeFor(total)} in five weeks.<br />Past weeks are a sample.</p>
      </div>
      <ol aria-label="Workouts each week">
        {weeks.map((count, i) => (
          <li key={i}>
            <span className="spoken">{i === weeks.length - 1 ? "This week" : `${weeks.length - 1 - i} weeks ago, sample`}: {count}</span>
            {Array.from({ length: Math.min(MOST_SHOWN, Math.max(WEEKLY_GOAL, count)) }, (_, dot) => (
              <i key={dot} className={dot < count ? "done" : undefined} />
            ))}
          </li>
        ))}
      </ol>
    </div>
  );
}
