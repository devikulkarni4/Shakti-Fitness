"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { restartJourney, standing, updateJourney, useJourney } from "../lib/journey";
import { useIsShowing } from "../lib/on-screen";
import { SAMPLE_AGE, SAMPLE_CHECK } from "../lib/strength-score";
import { LOOP, STAGES, stepAt, STEPS } from "../lib/user-journey";
import type { StepPath } from "../lib/user-journey";

/** Reviewers skip the demo sign-in, and see a sample result where one is needed. */
const MEMBERS: StepPath[] = ["/plan", "/plans", "/workout", "/home", "/explore", "/progress", "/profile"];
const RESULTS: StepPath[] = ["/score", "/plans", "/plan", "/workout", "/finish"];

/** Tools for 8x's reviewers. Not part of the product. On a laptop the links become a map of her journey. */
export function ReviewerBar() {
  const journey = useJourney();
  const path = usePathname();
  const loggingIn = useIsShowing("/signin");
  const finishing = useIsShowing("/finish");
  const timing = useIsShowing("timer");
  const fast = journey?.speed === 4;

  const here = loggingIn ? "/signin" : finishing ? "/finish" : stepAt(path);
  const [seen, setSeen] = useState<StepPath[]>([]);
  if (here && !seen.includes(here)) setSeen([...seen, here]);

  const jump = (step: StepPath) => {
    if (!journey) return;
    // Finish is the end of the free week, so the offer after it starts at week 2.
    if (step === "/finish" && journey.planDone === 0) updateJourney({ planDone: 2, weekOne: true });
    if (MEMBERS.includes(step)) updateJourney({ signedIn: true });
    if (RESULTS.includes(step) && !standing(journey).score) {
      updateJourney({ check: SAMPLE_CHECK, lastCheck: null, age: SAMPLE_AGE, cleared: true, sample: true, gear: ["bottles"] });
    }
  };

  const link = (step: StepPath) => (
    <Link
      key={step}
      href={step}
      className={seen.includes(step) ? "seen" : undefined}
      aria-current={here === step ? "step" : undefined}
      onClick={() => jump(step)}
    >
      {STEPS[step].name}
    </Link>
  );

  return (
    <nav className="reviewers" aria-label="For reviewers">
      <h2>For reviewers</h2>
      <p>Tap through as a new user, with sound on, or jump to any step. Short on time? Result skips the test with a sample.</p>
      <div className="tools">
        <button
          type="button"
          className={timing && !fast ? "speed nudge" : "speed"}
          aria-pressed={fast}
          onClick={() => updateJourney({ speed: fast ? 1 : 4 })}
        >
          4× speed {fast ? "on" : "off"}
        </button>
        <Link href="/" onClick={() => { restartJourney(); setSeen([]); }}>Start over</Link>
        {timing && !fast && <span className="hint">Timer running. Tap to speed it up.</span>}
      </div>
      <ol className="map">
        {STAGES.map(({ name, asks, steps, ways, anyOrder }) => (
          <li key={name} className={here && [...steps, ...(ways ?? []).map((way) => way.step)].includes(here) ? "now" : undefined}>
            <div className="stage-name"><b>{name}</b><span>&ldquo;{asks}&rdquo;</span></div>
            <div className={anyOrder ? "screens" : "screens in-order"}>
              {ways && (
                <div className="ways">
                  {ways.map((way) => <div key={way.name}><span className="pill">{way.name}</span>{link(way.step)}</div>)}
                </div>
              )}
              {steps.map(link)}
            </div>
          </li>
        ))}
      </ol>
      <p className="loop">{LOOP}</p>
      {here && (
        <dl className="here">
          <div><dt>What she does</dt><dd>{STEPS[here].does}</dd></div>
          <div><dt>Why it&apos;s here</dt><dd>{STEPS[here].why}</dd></div>
        </dl>
      )}
      <p className="small">
        Log-in, payment and gifts are demos. The health questions, exercises and good levels are drafts that need a
        physiotherapist&apos;s review before real use.
      </p>
    </nav>
  );
}
