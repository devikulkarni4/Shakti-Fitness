import { useEffect, useSyncExternalStore } from "react";

/** What the reviewer panel can't tell from the address: a running timer, or a screen that shows in place of another. */
type OnScreen = "timer" | "/signin" | "/finish";

const showing = new Map<OnScreen, number>();
const listeners = new Set<() => void>();

function change(what: OnScreen, by: 1 | -1) {
  showing.set(what, (showing.get(what) ?? 0) + by);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Tells the reviewer panel this is on screen now. */
export function useShow(what: OnScreen, on = true) {
  useEffect(() => {
    if (!on) return;
    change(what, 1);
    return () => change(what, -1);
  }, [what, on]);
}

export const useIsShowing = (what: OnScreen) => useSyncExternalStore(subscribe, () => (showing.get(what) ?? 0) > 0, () => false);
