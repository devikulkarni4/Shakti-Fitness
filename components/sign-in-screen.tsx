"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { standing, updateJourney, useJourney } from "../lib/journey";
import { useShow } from "../lib/on-screen";
import { AREAS } from "../lib/strength-score";
import { Icon } from "./icons";

export const SAMPLE_EMAIL = "sample.member@example.com";
const WELCOME_MS = 1600;

type Step = "email" | "code" | "in";

/** A demo of signing in with an emailed code. The fields are filled in and can't be typed in. */
export function SignInScreen() {
  useShow("/signin");
  const router = useRouter();
  const path = usePathname();
  const journey = useJourney();
  const [step, setStep] = useState<Step>("email");
  const score = journey && standing(journey).score;

  const heading = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current !== step) heading.current?.focus();
    lastStep.current = step;
  }, [step]);

  useEffect(() => {
    if (step !== "in") return;
    const wait = setTimeout(() => {
      updateJourney({ signedIn: true });
      // Anywhere else, the screen she was going to appears in place of this one.
      if (path === "/signin") router.push(score ? "/plan" : "/home");
    }, WELCOME_MS);
    return () => clearTimeout(wait);
  }, [step, path, router, score]);

  const back = () => {
    if (step === "code") setStep("email");
    else router.push(score ? "/score" : "/");
  };

  /** She can still look at her plans. */
  const skip = () => {
    updateJourney({ guest: true });
    if (path !== "/plan") router.push("/plan");
  };

  const title = { email: score ? "Log in to save your progress" : "Log in to Shakti", code: "Check your email", in: "You're in" }[step];
  return (
    <main className="step roomy">
      {step !== "in" && <button type="button" className="round-button" aria-label="Back" onClick={back}><Icon name="back" /></button>}
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p className="soft">
        {step === "email" && "We'll email you a code. No password."}
        {step === "code" && `Sent to ${SAMPLE_EMAIL}`}
        {step === "in" && (score ? "Your progress is saved." : "Taking you to Home.")}
      </p>
      {score && (
        <div className="kept card">
          <b className="number-kept">{score.total}</b>
          <p><b>Your strength score</b><span className="minor">{score.focus ? `Focus: ${AREAS[score.focus].name.toLowerCase()}` : "A good level"}</span></p>
        </div>
      )}
      {step === "email" && <label className="field">Email<input readOnly value={SAMPLE_EMAIL} /></label>}
      {step === "code" && <label className="field">6-digit code<input className="code" readOnly value="123456" /></label>}
      {step !== "in" && (
        <>
          <p className="demo-note"><b>Demo login.</b> Nothing is sent.</p>
          <button type="button" className="primary" onClick={() => setStep(step === "email" ? "code" : "in")}>
            {step === "email" ? "Email me a code" : "Log in"}
          </button>
          {score && <button type="button" className="quiet minor" onClick={skip}>No thanks</button>}
        </>
      )}
    </main>
  );
}
