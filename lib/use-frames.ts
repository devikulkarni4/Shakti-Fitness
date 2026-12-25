import { useEffect, useEffectEvent } from "react";
import { useJourney } from "./journey";

/** While running, reports the seconds passed since the last screen frame. Reviewers' fast speed is counted here, so everything timed follows it. */
export function useFrames(running: boolean, onPassed: (seconds: number) => void) {
  const speed = useJourney()?.speed ?? 1;
  const report = useEffectEvent((seconds: number) => onPassed(seconds * speed));
  useEffect(() => {
    if (!running) return;
    let last: number | null = null;
    let id = requestAnimationFrame(function frame(now) {
      const passed = last === null ? 0 : (now - last) / 1000;
      last = now;
      report(passed);
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [running]);
}
