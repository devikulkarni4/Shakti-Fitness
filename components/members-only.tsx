"use client";

import type { ReactNode } from "react";
import { useJourney } from "../lib/journey";
import { SignInScreen } from "./sign-in-screen";

/** Asks her to log in first, then shows the screen she was going to. Some screens also let her look without. */
export function MembersOnly({ children, guests = false }: { children: ReactNode; guests?: boolean }) {
  const journey = useJourney();
  if (!journey) return <main className="step" />;
  return journey.signedIn || (guests && journey.guest) ? children : <SignInScreen />;
}
