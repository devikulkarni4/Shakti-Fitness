import type { Metadata } from "next";
import { FinishedScreen } from "../../components/finished-screen";
import { lockedWorkouts, plannedWorkout } from "../../lib/plan";
import { SAMPLE_AGE, SAMPLE_CHECK } from "../../lib/strength-score";
import { newSession } from "../../lib/workout-session";

export const metadata: Metadata = { title: "Finish, sample | Shakti" };

const ABOUT = { activity: "sometimes", age: SAMPLE_AGE, gear: ["bottles"], check: SAMPLE_CHECK, tuned: null } as const;
/** Heel raises were too hard today. */
const NEXT_TIME = { heelRaise: { change: -2, easier: false } };

/** The end of her free week, for reviewers, without doing two workouts. */
export default function FinishPage() {
  const { sets, pace } = plannedWorkout(ABOUT, 1, 2);
  const locked = lockedWorkouts({ ...ABOUT, plan: "free", weekOne: true, nextTime: NEXT_TIME, planDone: 2, routine: null, short: false });
  return <FinishedScreen session={{ ...newSession(sets, pace), nextTime: NEXT_TIME }} plus={false} workoutsDone={2} hurt={false} locked={locked} sample />;
}
