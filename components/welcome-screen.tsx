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
        <p className="soft">For women in midlife and beyond. See how strong you are for your age, and what to work on first.</p>
        <Link className="primary" href="/about">Get my strength score</Link>
        <p className="minor">Your result is free. Plus is $24.99 every 12 weeks.</p>
      </div>
    </main>
  );
}
