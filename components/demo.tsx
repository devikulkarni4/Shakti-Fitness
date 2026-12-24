"use client";

import { useState } from "react";
import { usePrefersStillPoses } from "../lib/still-poses";
import { useFrames } from "../lib/use-frames";
import { advance, READY_SECONDS, readClock, startClock } from "../lib/workout-clock";
import type { GuidedSet } from "../lib/workout-clock";
import { Figure } from "./figure";
import { Icon } from "./icons";
import type { PoseId } from "./poses";

export type Shown = { pose: PoseId; easier?: boolean; startsWith?: GuidedSet["startsWith"] };

const SECONDS_EACH = 12;

/** Two steady reps of each pose, over and over, with a pause button. */
export function Demo({ shown, muscles }: { shown: Shown[]; muscles?: boolean }) {
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = usePrefersStillPoses();
  useFrames(!paused && !still, (seconds) => setElapsed((total) => total + seconds));

  const { pose, easier, startsWith = "effort" } = shown[Math.floor(elapsed / SECONDS_EACH) % shown.length];
  // The move here only satisfies the clock. The timing is the same for all.
  const sets: GuidedSet[] = [{ move: "chairStand", round: 1, reps: 2, startsWith }];
  const clock = advance(startClock(), sets, READY_SECONDS + (elapsed % SECONDS_EACH));

  return (
    <div className="demo">
      <Figure muscles={muscles} move={pose} easier={easier} position={still ? 1 : readClock(clock, sets).position} />
      {!still && (
        <button type="button" className="round-button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)}>
          <Icon name={paused ? "play" : "pause"} />
        </button>
      )}
    </div>
  );
}
