import Link from "next/link";
import { useEffect, useRef } from "react";
import { MOVE_GUIDE } from "../lib/move-guide";
import { movesDone } from "../lib/workout-session";
import type { Session } from "../lib/workout-session";

export function FinishedScreen({ session, plus }: { session: Session; plus: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const moves = movesDone(session);

  return (
    <main className="score">
      <section className="total">
        <h1 ref={heading} tabIndex={-1}>Workout finished</h1>
        {moves.length > 0 && (
          <p className="huge">
            {moves.length}
            <span>guided {moves.length === 1 ? "move" : "moves"}</span>
          </p>
        )}
        <p>That&apos;s everything for today.</p>
      </section>
      <section className="details">
        {moves.length > 0 && (
          <>
            <h2>What you practiced for</h2>
            <ul className="practiced">
              {moves.map((move) => (
                <li key={move}>
                  <b>{MOVE_GUIDE[move].everyday}</b>
                  <span>{MOVE_GUIDE[move].name}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {!plus && <Link className="primary" href="/plans">See what&apos;s next</Link>}
        <Link className={plus ? "primary" : "quiet"} href="/home">Done for today</Link>
      </section>
    </main>
  );
}
