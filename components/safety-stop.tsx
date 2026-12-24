import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/** What she sees after "This hurts". Safety first, and no cheering. */
export function SafetyStop({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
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
      {children}
    </main>
  );
}
