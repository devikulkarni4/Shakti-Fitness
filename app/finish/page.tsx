import type { Metadata } from "next";
import { FinishedScreen } from "../../components/finished-screen";
import { WORKOUT } from "../../lib/workout";
import { newSession } from "../../lib/workout-session";

export const metadata: Metadata = { title: "Finish, sample | Shakti" };

/** The finish screen for reviewers, without doing the workout. */
export default function FinishPage() {
  return <FinishedScreen session={newSession(WORKOUT)} plus={false} workoutsDone={1} hurt={false} sample />;
}
