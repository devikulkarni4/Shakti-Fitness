import { useEffect } from "react";

/** Keeps the phone from going dark mid-set. Browsers allow it on secure links only. */
export function useScreenAwake(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    const lock = navigator.wakeLock.request("screen").catch(() => null);
    return () => void lock.then((held) => held?.release());
  }, [on]);
}
