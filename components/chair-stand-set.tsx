"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CHAIR_STAND } from "../lib/chair-stand-guide";
import { allowSound, playTone, toneBetween } from "../lib/sound";
import { advance, readClock, setPace, setPaused, startClock } from "../lib/workout-clock";
import type { Clock, GuidedSet, Pace } from "../lib/workout-clock";
import { WORKOUT } from "../lib/workout";
import { ChairStandFigure, MUSCLE } from "./figure";

const STANDARD: GuidedSet[] = WORKOUT.slice(0, 1);
const EASIER: GuidedSet[] = [{ ...STANDARD[0], reps: STANDARD[0].reps - 2 }];

const PACES: Pace[] = ["slow", "steady", "brisk"];
const TABS = ["Muscles", "Breathing", "Form", "Benefits"] as const;
type Tab = (typeof TABS)[number];

const CUE = {
  ready: "Get ready",
  effort: "Stand up",
  hold: "Squeeze",
  return: "Sit down slowly",
  rest: "Rest",
  done: "Set finished",
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function usePrefersStillPoses() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/** Keeps the phone from going dark mid-set. Browsers allow it on secure links only. */
function useScreenAwake(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    const lock = navigator.wakeLock.request("screen").catch(() => null);
    return () => void lock.then((held) => held?.release());
  }, [on]);
}

const waiting = (pace?: Pace) => setPaused(startClock(pace), true);

function Guide({ tab }: { tab: Tab }) {
  if (tab === "Muscles") {
    return (
      <ul className="muscles">
        <li>
          <i style={{ background: MUSCLE.hardest }} />
          <span><b>Working hardest</b> {CHAIR_STAND.hardest}</span>
        </li>
        <li>
          <i style={{ background: MUSCLE.helping }} />
          <span><b>Helping</b> {CHAIR_STAND.helping}</span>
        </li>
      </ul>
    );
  }
  const lines = { Breathing: CHAIR_STAND.breathing, Form: CHAIR_STAND.form, Benefits: CHAIR_STAND.benefits }[tab];
  return <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
}

function Stopped({ onEasier }: { onEasier: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <main className="stopped">
      <h1 ref={heading} tabIndex={-1}>We&apos;ve stopped</h1>
      <p>
        <b>Chest pain, trouble breathing or feeling faint?</b> Call your local emergency number now.
      </p>
      <p>
        <b>Sharp pain?</b> Stop for today, and check with a doctor or physiotherapist before you
        try again.
      </p>
      <p>
        <b>Just uncomfortable, and it has eased?</b> There is an easier version with{" "}
        {EASIER[0].reps} guided reps. {CHAIR_STAND.easier}
      </p>
      <Link className="primary" href="/">Stop for today</Link>
      <button type="button" className="secondary" onClick={onEasier}>Try the easier version</button>
    </main>
  );
}

export function ChairStandSet() {
  const [clock, setClock] = useState(() => waiting());
  const [easier, setEasier] = useState(false);
  const [hurts, setHurts] = useState(false);
  const [sound, setSound] = useState(true);
  const [tab, setTab] = useState<Tab>("Muscles");
  const stillPoses = usePrefersStillPoses();

  const sets = easier ? EASIER : STANDARD;
  const { position, breath, repsLeft, secondsLeft } = readClock(clock, sets);
  const done = clock.phase === "done";
  const running = !done && !clock.paused;
  const notStarted = clock.paused && clock.phase === "ready" && clock.progress === 0;

  useScreenAwake(running);

  // The only timer in the workout. It tells the clock how much time has passed.
  useEffect(() => {
    if (!running) return;
    let last: number | null = null;
    let id = requestAnimationFrame(function frame(now) {
      const passed = last === null ? 0 : (now - last) / 1000;
      last = now;
      setClock((c) => advance(c, sets, passed));
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [running, sets]);

  // Sound follows the clock. It keeps no time of its own.
  const heard = useRef<Clock>(clock);
  useEffect(() => {
    const tone = running || done ? toneBetween(heard.current, clock, sets) : null;
    heard.current = clock;
    if (tone && sound) playTone(tone);
  }, [clock, sets, sound, running, done]);

  // Leaving the app pauses her set, so she never comes back to missed reps.
  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.hidden) setClock((c) => setPaused(c, true));
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, []);

  if (hurts) {
    return (
      <Stopped
        onEasier={() => {
          setEasier(true);
          setClock(waiting("slow"));
          setHurts(false);
        }}
      />
    );
  }

  const stillPosition = clock.phase === "effort" || clock.phase === "hold" ? 1 : 0;

  let hint = "Sit tall, feet flat";
  if (notStarted) hint = easier ? "Add a firm cushion, chair against a wall" : "Sturdy chair, against a wall";
  else if (clock.paused) hint = "Paused";
  else if (done) hint = "Take a moment";
  else if (breath) hint = `Breathe ${breath}`;

  return (
    <main className="workout">
      <section className="stage" aria-label="Demonstration">
        <header>
          <h1>{easier ? "Easier chair stand" : "Chair stand"}</h1>
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => {
              allowSound();
              setSound(!sound);
            }}
          >
            Sound {sound ? "on" : "off"}
          </button>
          <Link href="/">Close</Link>
        </header>

        <ChairStandFigure position={stillPoses ? stillPosition : position} cushion={easier} />

        <div className="tabs" role="group" aria-label="About this move">
          {TABS.map((name) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="guide"><Guide tab={tab} /></div>
      </section>

      <section className="coach">
        <div className="cue" aria-live="polite">
          <strong>{notStarted ? "Ready when you are" : CUE[clock.phase]}</strong>
          <span>{hint}</span>
        </div>

        <dl className="numbers">
          <div>
            <dd>{done ? 0 : Math.max(1, Math.ceil(secondsLeft))}</dd>
            <dt>seconds</dt>
          </div>
          <div>
            <dd>{repsLeft}</dd>
            <dt>guided reps left</dt>
          </div>
        </dl>

        <div className="paces" role="group" aria-label="Pace">
          {PACES.map((pace) => (
            <button key={pace} type="button" aria-pressed={clock.pace === pace} onClick={() => setClock((c) => setPace(c, pace))}>
              {pace[0].toUpperCase() + pace.slice(1)}
            </button>
          ))}
        </div>

        <div className="actions">
          <button
            type="button"
            className="primary"
            onClick={() => {
              allowSound();
              setClock((c) => (done ? startClock(c.pace) : setPaused(c, !c.paused)));
            }}
          >
            {done ? "Do it again" : notStarted ? "Start" : clock.paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setClock((c) => setPaused(c, true));
              setHurts(true);
            }}
          >
            This hurts
          </button>
        </div>
        <p className="review">Exercises need a physiotherapist&apos;s review before real use.</p>
      </section>
    </main>
  );
}
