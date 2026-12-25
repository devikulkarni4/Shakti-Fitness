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

/** What Shakti is and why it exists, before it asks her anything. */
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
        <p className="soft">It&apos;s easy to lose strength without noticing. See where you stand for your age.</p>
        <figure className="card research">
          <blockquote>
            Muscle strength peaks around age 30 to 35. After that, power and performance decline <b>&ldquo;slowly and linearly at first, and then faster after age 65 for women.&rdquo;</b>
          </blockquote>
          <figcaption className="minor"><a href="https://www.nia.nih.gov/news/how-can-strength-training-build-healthier-bodies-we-age" target="_blank" rel="noreferrer">National Institute on Aging</a></figcaption>
        </figure>
        <Link className="primary" href="/about">Take the test</Link>
        <p className="minor">Your result is free. Plus is $24.99 every 12 weeks.</p>
      </div>
    </main>
  );
}
