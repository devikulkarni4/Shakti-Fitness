"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { advance, readClock, setPace, setPaused, startClock } from "../lib/workout-clock";
import type { Pace } from "../lib/workout-clock";
import { WORKOUT } from "../lib/workout";
import { ChairStandFigure, MUSCLE } from "./figure";

const SETS = WORKOUT.slice(0, 1);
const PACES: Pace[] = ["slow", "steady", "brisk"];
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

export function ChairStandSet() {
  const [clock, setClock] = useState(() => startClock());
  const stillPoses = usePrefersStillPoses();
  const { position, breath, repsLeft, secondsLeft } = readClock(clock, SETS);
  const done = clock.phase === "done";
  const running = !done && !clock.paused;

  // The only timer in the workout. It tells the clock how much time has passed.
  useEffect(() => {
    if (!running) return;
    let last: number | null = null;
    let id = requestAnimationFrame(function frame(now) {
      const passed = last === null ? 0 : (now - last) / 1000;
      last = now;
      setClock((c) => advance(c, SETS, passed));
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [running]);

  // Leaving the app pauses her set, so she never comes back to missed reps.
  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.hidden) setClock((c) => setPaused(c, true));
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, []);

  const stillPosition = clock.phase === "effort" || clock.phase === "hold" ? 1 : 0;

  return (
    <main className="workout">
      <section className="stage" aria-label="Demonstration">
        <ChairStandFigure position={stillPoses ? stillPosition : position} />
        <ul className="muscles">
          <li>
            <i style={{ background: MUSCLE.hardest }} />
            <span><b>Working hardest</b> Front thighs, buttocks</span>
          </li>
          <li>
            <i style={{ background: MUSCLE.helping }} />
            <span><b>Helping</b> Back thighs, core</span>
          </li>
        </ul>
      </section>

      <section className="coach">
        <header>
          <h1>Chair stand</h1>
          <Link href="/">Close</Link>
        </header>

        <div className="cue" aria-live="polite">
          <strong>{CUE[clock.phase]}</strong>
          <span>{clock.paused ? "Paused" : breath ? `Breathe ${breath}` : done ? "Take a moment" : "Sit tall, feet flat"}</span>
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

        <button
          type="button"
          className="primary"
          onClick={() => setClock((c) => (done ? startClock(c.pace) : setPaused(c, !c.paused)))}
        >
          {done ? "Do it again" : clock.paused ? "Resume" : "Pause"}
        </button>
      </section>
    </main>
  );
}
