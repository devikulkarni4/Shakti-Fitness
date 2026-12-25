import type { Journey } from "../lib/journey";
import { goalsAhead, weekAfter } from "../lib/plan";
import { AREAS, counted, goalOf } from "../lib/strength-score";
import type { Score } from "../lib/strength-score";

/** What to aim for at each retest. All of it is open to everyone. */
export function Goals({ journey, score }: { journey: Journey; score: Score }) {
  const { focus, parts } = score;
  const now = parts.find(({ area }) => area === focus);
  return (
    <section className="card goals">
      <h2>Your goals</h2>
      {focus && now ? (
        <>
          <p className="soft">Start with your {AREAS[focus].name.toLowerCase()}. It has the most room to grow.</p>
          <ol>
            <li><span className="minor">Today</span><span>{counted(focus, now.did)}</span></li>
            {goalsAhead(score, weekAfter(journey.testedAfter)).map(({ week, goal, good }) => (
              <li key={week} className={good ? "there" : undefined}>
                <span className="minor">Week {week}</span>
                <span><b>{goalOf(focus, goal)}</b>{good && <span className="minor block">A good level for your age</span>}</span>
              </li>
            ))}
          </ol>
          <p className="minor">Goals to aim for, not promises.</p>
        </>
      ) : (
        <p className="soft">You reached a good level on every part. Two workouts a week help you keep it.</p>
      )}
    </section>
  );
}
