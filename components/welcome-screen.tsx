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
      <Demo shown={SHOWN} />
      <div className="promise">
        <p className="brand">Shakti</p>
        <h1>Know your strength. Then build it.</h1>
        <p>
          For women in midlife and beyond. A five-minute test, then guided workouts at home. No
          camera.
        </p>
        <Link className="primary" href="/about" onClick={() => updateJourney({ start: "test" })}>Test my strength</Link>
        <Link className="secondary" href="/health" onClick={() => updateJourney({ start: "workout" })}>
          Start a free workout
        </Link>
        <p className="links">
          <Link className="quiet" href="/explore">See every move</Link>
          <Link className="quiet" href="/signin">Sign in</Link>
        </p>
        <p className="price">Free to start. Plus is $24.99 every 12 weeks.</p>
      </div>
    </main>
  );
}
