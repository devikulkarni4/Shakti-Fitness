import Link from "next/link";
import { useEffect, useRef } from "react";
import { MOVE_GUIDE } from "../lib/move-guide";
import { tryEasier } from "../lib/workout-session";
import type { Session } from "../lib/workout-session";

type Props = { session: Session; onEasier: () => void; onSkip: () => void };

/** What she sees after "This hurts". Safety first, and no cheering. */
export function StoppedScreen({ session, onEasier, onSkip }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const { setIndex } = session.clock;
  const set = session.sets[setIndex];
  const easierReps = tryEasier(session).sets[setIndex].reps;

  return (
    <main className="stopped">
      <h1 ref={heading} tabIndex={-1}>We&apos;ve stopped</h1>
      <p>
        <b>Chest pain, trouble breathing or feeling faint?</b> Call your local emergency number now.
      </p>
      <p>
        <b>Sharp pain?</b> Stop for today, and check with a doctor or physiotherapist before you
        try again.
      </p>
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
      <Link className="primary" href="/">Stop for today</Link>
      {!set.easier && (
        <button type="button" className="secondary" onClick={onEasier}>Try the easier version</button>
      )}
      <button type="button" className="secondary" onClick={onSkip}>Skip this move</button>
    </main>
  );
}
