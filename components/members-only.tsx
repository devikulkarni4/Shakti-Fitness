"use client";

import type { ReactNode } from "react";
import { useJourney } from "../lib/journey";
import { SignInScreen } from "./sign-in-screen";

/** Asks her to sign in first, then shows the screen she was going to. */
export function MembersOnly({ children }: { children: ReactNode }) {
  const journey = useJourney();
  if (!journey) return <main className="step" />;
  return journey.signedIn ? children : <SignInScreen />;
}
