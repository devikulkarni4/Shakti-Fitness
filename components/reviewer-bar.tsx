"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { restartJourney, standing, updateJourney, useJourney } from "../lib/journey";
import { SAMPLE_CHECK } from "../lib/strength-score";

const SCREENS = [
  ["/", "Welcome"],
  ["/health", "Health"],
  ["/equipment", "Equipment"],
  ["/check", "Check"],
  ["/score", "Score"],
  ["/workout", "Workout"],
  ["/finish", "Finish"],
  ["/plans", "Price"],
  ["/home", "Home"],
  ["/progress", "Progress"],
] as const;

/** Tools for 8x's reviewers. Not part of the product. */
export function ReviewerBar() {
  const journey = useJourney();
  const path = usePathname();
  const fast = journey?.speed === 4;

  return (
    <nav className="reviewers" aria-label="For reviewers">
      <b>For reviewers</b>
      {SCREENS.map(([href, name]) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          onClick={() => {
            if (href === "/score" && journey && !standing(journey).score) {
              updateJourney({ check: SAMPLE_CHECK, sample: true });
            }
          }}
        >
          {name}
        </Link>
      ))}
      <button type="button" aria-pressed={fast} onClick={() => updateJourney({ speed: fast ? 1 : 4 })}>
        4× workout speed {fast ? "on" : "off"}
      </button>
      <Link href="/" onClick={restartJourney}>Start over</Link>
    </nav>
  );
}
