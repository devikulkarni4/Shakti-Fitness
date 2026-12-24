"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { updateJourney, useJourney } from "../lib/journey";
import { Figure } from "./figure";
import { Icon } from "./icons";

export function SignInScreen() {
  const router = useRouter();
  const tuned = useJourney()?.tuned;
  return (
    <main className="step">
      <Link className="round-button" href="/" aria-label="Back"><Icon name="back" /></Link>
      <h1>Save your result. Get your own plan.</h1>
      <div className="preview card"><Figure move="chairStand" position={1} /></div>
      <ul className="gets card">
        <li><b>One plan made for you, free</b> Your reps, your breaks, your focus</li>
        <li><b>Your result, kept</b> See how far you&apos;ve come at your next test</li>
      </ul>
      <p className="demo-note"><b>Demo sign-in.</b> No email or password. Nothing leaves this browser.</p>
      <button
        type="button"
        className="primary"
        onClick={() => {
          updateJourney({ signedIn: true });
          router.push(tuned ? "/home" : "/plan");
        }}
      >
        Continue as a sample member
      </button>
      <Link className="secondary" href="/home">Not now</Link>
    </main>
  );
}
