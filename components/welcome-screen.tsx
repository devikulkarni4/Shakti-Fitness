"use client";

import Link from "next/link";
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
        <p className="soft">A five-minute test for women in midlife and beyond, then 12 weeks planned around your result.</p>
        <Link className="primary" href="/about">Test my strength</Link>
        <p className="minor">Your test and week 1 are free. Plus is $24.99 every 12 weeks.</p>
      </div>
    </main>
  );
}
