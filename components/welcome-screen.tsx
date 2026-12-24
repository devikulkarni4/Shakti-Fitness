"use client";

import Link from "next/link";
import { updateJourney } from "../lib/journey";
import { Demo } from "./demo";
import type { Shown } from "./demo";

const SHOWN: Shown[] = [
  { pose: "chairStand" },
  { pose: "standAndPress" },
  { pose: "counterPushUp", startsWith: "return" },
  { pose: "heelRaise" },
];

export function WelcomeScreen() {
  return (
    <main className="welcome">
      <header className="ends">
        <p className="brand">Shakti</p>
        <Link className="quiet" href="/signin">Sign in</Link>
      </header>
      <Demo shown={SHOWN} />
      <div className="promise">
        <h1>Know your strength. Then build it.</h1>
        <p className="soft">A five-minute test for women in midlife and beyond.</p>
        <Link className="primary" href="/about" onClick={() => updateJourney({ start: "test" })}>Test my strength</Link>
        <Link className="secondary" href="/health" onClick={() => updateJourney({ start: "workout" })}>
          Start a free workout
        </Link>
        <p className="minor">Free to start. Plus is $24.99 every 12 weeks.</p>
      </div>
    </main>
  );
}
