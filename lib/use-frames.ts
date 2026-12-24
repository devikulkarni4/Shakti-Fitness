import { useEffect, useEffectEvent } from "react";

/** While running, reports the seconds passed since the last screen frame. */
export function useFrames(running: boolean, onPassed: (seconds: number) => void) {
  const report = useEffectEvent(onPassed);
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
