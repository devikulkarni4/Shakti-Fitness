"use client";

import { useEffect, useState } from "react";
import { usePrefersStillPoses } from "../lib/still-poses";
import { advance, READY_SECONDS, readClock, startClock } from "../lib/workout-clock";
import type { GuidedSet } from "../lib/workout-clock";
import { WORKOUT } from "../lib/workout";
import { Figure } from "./figure";

const SHOWN = (["standAndPress", "counterPushUp", "chairStand", "heelRaise"] as const).map(
  (move): GuidedSet => ({ ...WORKOUT.find((set) => set.move === move)!, reps: 2 }),
);
const SECONDS_EACH = 12;

/** Two steady reps of each move, over and over, so the promise can be seen. */
export function Hero() {
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = usePrefersStillPoses();
  const moving = !paused && !still;

  useEffect(() => {
    if (!moving) return;
    let last: number | null = null;
    let id = requestAnimationFrame(function frame(now) {
      const passed = last === null ? 0 : (now - last) / 1000;
      last = now;
      setElapsed((seconds) => seconds + passed);
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [moving]);

  const set = SHOWN[Math.floor(elapsed / SECONDS_EACH) % SHOWN.length];
  const clock = advance(startClock(), [set], READY_SECONDS + (elapsed % SECONDS_EACH));
  const { position } = readClock(clock, [set]);

  return (
    <div className="hero">
      <Figure move={set.move} position={still ? 1 : position} />
      {!still && (
        <button type="button" className="quiet" onClick={() => setPaused(!paused)}>
          {paused ? "Play" : "Pause"}
        </button>
      )}
    </div>
  );
}
