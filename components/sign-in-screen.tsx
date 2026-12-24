"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { standing, updateJourney, useJourney } from "../lib/journey";
import { Icon } from "./icons";

export function SignInScreen() {
  const router = useRouter();
  const path = usePathname();
  const journey = useJourney();
  const score = journey && standing(journey).score;
  return (
    <main className="step roomy">
      <Link className="round-button" href={score ? "/plans" : "/"} aria-label="Back"><Icon name="back" /></Link>
      <h1>{score ? "Save your plan and start week 1" : "Sign in to Shakti"}</h1>
      <ul className="gets card">
        <li><b>Week 1 of your plan, free</b> Two workouts built from your test</li>
        <li><b>The standard workout, free</b> As often as you like, for good</li>
        <li><b>Your score, kept</b> See how far you&apos;ve come at your next test</li>
      </ul>
      <p className="demo-note"><b>Demo sign-in.</b> No email or password. Nothing leaves this browser.</p>
      <button
        type="button"
        className="primary"
        onClick={() => {
          updateJourney({ signedIn: true });
          // Anywhere else, the screen she was going to appears in place of this one.
          if (path === "/signin") router.push("/home");
        }}
      >
        Continue as a sample member
      </button>
    </main>
  );
}
