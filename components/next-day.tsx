"use client";

import { updateJourney, useJourney } from "../lib/journey";

/** The soonest leaves a day off in between. */
const DAYS_AHEAD = [2, 3, 4];

function weekday(daysAhead: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead).toLocaleDateString("en-US", { weekday: "long" });
}

/** She picks the day of her next workout with one tap. Home shows it. */
export function NextDay() {
  const journey = useJourney();
  if (!journey) return null;
  const { nextDay } = journey;
  return (
    <div className="next-day card" role="group" aria-labelledby="next-day">
      <h2 id="next-day">When&apos;s your next workout?</h2>
      <div className="choices three">
        {DAYS_AHEAD.map(weekday).map((day) => (
          <button key={day} type="button" aria-pressed={nextDay === day} onClick={() => updateJourney({ nextDay: day })}>{day}</button>
        ))}
      </div>
      <p className="minor" aria-live="polite">{nextDay ? `${nextDay} it is. You'll see it on Home.` : "Pick a day that suits you."}</p>
    </div>
  );
}
