// Her last few weeks. Nothing is kept between visits, so the weeks before this
// one are made up, and labeled so on screen.

import { minutesOf } from "./routines";
import { WORKOUT } from "./workout";

export const SAMPLE_WEEKS = [2, 1, 2, 2];

/** "1 hr 38 min" for this many standard workouts. */
export function timeFor(workouts: number) {
  const minutes = workouts * minutesOf(WORKOUT);
  const hours = Math.floor(minutes / 60);
  return [hours > 0 && `${hours} hr`, minutes % 60 > 0 && `${minutes % 60} min`].filter(Boolean).join(" ") || "0 min";
}
