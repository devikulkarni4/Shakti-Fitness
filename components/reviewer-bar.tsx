"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { restartJourney, standing, updateJourney, useJourney } from "../lib/journey";
import { SAMPLE_AGE, SAMPLE_CHECK } from "../lib/strength-score";

const SCREENS = [
  ["/", "Welcome"],
  ["/about", "About"],
  ["/health", "Health"],
  ["/check", "Test"],
  ["/score", "Result"],
  ["/signin", "Sign in"],
  ["/plan", "Plan"],
  ["/equipment", "Set up"],
  ["/workout", "Workout"],
  ["/finish", "Finish"],
  ["/plans", "Price"],
  ["/home", "Home"],
  ["/explore", "Explore"],
  ["/progress", "Progress"],
  ["/gift", "Gift"],
] as const;

/** Tools for 8x's reviewers. Not part of the product. */
export function ReviewerBar() {
  const journey = useJourney();
  const path = usePathname();
  const fast = journey?.speed === 4;

  return (
    <nav className="reviewers" aria-label="For reviewers">
      <h2>For reviewers</h2>
      <p>Tap through as a new user, with sound on. Short on time? Tap Result to skip the test with a sample.</p>
      {SCREENS.map(([href, name]) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          onClick={() => {
            if (href === "/score" && journey && !standing(journey).score) {
              updateJourney({ check: SAMPLE_CHECK, age: SAMPLE_AGE, sample: true });
            }
          }}
        >
          {name}
        </Link>
      ))}
      <button type="button" aria-pressed={fast} onClick={() => updateJourney({ speed: fast ? 1 : 4 })}>
        4× speed {fast ? "on" : "off"}
      </button>
      <Link href="/" onClick={restartJourney}>Start over</Link>
      <p className="small">
        Sign-in, payment and gifts are demos. The health questions, exercises and good levels are drafts that need a
        physiotherapist&apos;s review before real use.
      </p>
    </nav>
  );
}
