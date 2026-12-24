import Link from "next/link";
import { MOVE_GUIDE } from "../lib/move-guide";
import { tryEasier } from "../lib/workout-session";
import type { Session } from "../lib/workout-session";
import { SafetyStop } from "./safety-stop";

type Props = { session: Session; onEasier: () => void; onSkip: () => void };

export function StoppedScreen({ session, onEasier, onSkip }: Props) {
  const { setIndex } = session.clock;
  const set = session.sets[setIndex];
  const easierReps = tryEasier(session).sets[setIndex].reps;

  return (
    <SafetyStop>
      {set.easier ? (
        <p>
          <b>Just uncomfortable, and it has eased?</b> You can leave this move out and carry on.
        </p>
      ) : (
        <p>
          <b>Just uncomfortable, and it has eased?</b> There is an easier version with {easierReps}{" "}
          guided reps. {MOVE_GUIDE[set.move].easier.how}
        </p>
      )}
      <Link className="primary" href="/home">Stop for today</Link>
      {!set.easier && (
        <button type="button" className="secondary" onClick={onEasier}>Try the easier version</button>
      )}
      <button type="button" className="secondary" onClick={onSkip}>Skip this move</button>
    </SafetyStop>
  );
}
