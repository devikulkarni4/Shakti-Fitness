import type { Metadata } from "next";
import { FinishedScreen } from "../../components/finished-screen";
import { WORKOUT } from "../../lib/workout";
import { newSession } from "../../lib/workout-session";

export const metadata: Metadata = { title: "Finish, sample | Shakti" };

/** The finish screen for reviewers, without doing the workout. */
export default function FinishPage() {
  const session = {
    ...newSession(WORKOUT),
    nextTime: { chairStand: { change: 2, easier: false }, counterPushUp: { change: -2, easier: false } },
  };
  return <FinishedScreen session={session} plus={false} planned={false} workoutsDone={1} hurt={false} sample />;
}
