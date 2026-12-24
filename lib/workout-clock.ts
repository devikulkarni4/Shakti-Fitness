// The one clock for the workout. The figure, countdown, reps, breathing and
// sound all read from it. It never looks at the real time: the screen tells it
// how many seconds have passed.

export type Pace = "slow" | "steady" | "brisk";
export type Phase = "ready" | "effort" | "hold" | "return" | "rest" | "done";

export type GuidedSet = {
  move: string;
  reps: number;
  /** A counter push-up goes down before the effort. A chair stand starts with it. */
  startsWith: "effort" | "return";
};

export type Clock = {
  setIndex: number;
  repsDone: number;
  phase: Phase;
  /** How far through the phase, 0 to 1. A fraction, so a pace change keeps her place. */
  progress: number;
  pace: Pace;
  paused: boolean;
};

export const READY_SECONDS = 4;
export const REST_SECONDS = 30;

const REP_SECONDS = {
  slow: { effort: 3, hold: 1, return: 4 },
  steady: { effort: 2, hold: 1, return: 3 },
  brisk: { effort: 1.2, hold: 0.5, return: 1.8 },
};

function phaseSeconds(phase: Phase, pace: Pace): number {
  if (phase === "ready") return READY_SECONDS;
  if (phase === "rest") return REST_SECONDS;
  if (phase === "done") return 0;
  return REP_SECONDS[pace][phase];
}

export function startClock(pace: Pace = "steady"): Clock {
  return { setIndex: 0, repsDone: 0, phase: "ready", progress: 0, pace, paused: false };
}

export const setPaused = (clock: Clock, paused: boolean): Clock => ({ ...clock, paused });
export const setPace = (clock: Clock, pace: Pace): Clock => ({ ...clock, pace });

function nextPhase(clock: Clock, sets: GuidedSet[]): Clock {
  const set = sets[clock.setIndex];
  const last = set.startsWith === "effort" ? "return" : "effort";
  const next = { ...clock, progress: 0 };

  if (clock.phase === "ready") return { ...next, phase: set.startsWith };
  if (clock.phase === "rest") {
    return { ...next, phase: "ready", setIndex: clock.setIndex + 1, repsDone: 0 };
  }
  if (clock.phase === "hold") return { ...next, phase: last };
  if (clock.phase === set.startsWith) return { ...next, phase: "hold" };

  const repsDone = clock.repsDone + 1;
  if (repsDone < set.reps) return { ...next, repsDone, phase: set.startsWith };
  const isLastSet = clock.setIndex === sets.length - 1;
  return { ...next, repsDone, phase: isLastSet ? "done" : "rest" };
}

/** Moves the clock on by some seconds, however many phases that crosses. */
export function advance(clock: Clock, sets: GuidedSet[], seconds: number): Clock {
  if (clock.paused) return clock;
  let left = seconds;
  while (clock.phase !== "done") {
    const length = phaseSeconds(clock.phase, clock.pace);
    const toEnd = (1 - clock.progress) * length;
    if (left < toEnd) return { ...clock, progress: clock.progress + left / length };
    left -= toEnd;
    clock = nextPhase(clock, sets);
  }
  return clock;
}

/** Everything the screen shows at this moment. */
export function readClock(clock: Clock, sets: GuidedSet[]) {
  const { phase, progress } = clock;
  const set = sets[clock.setIndex];
  const moving = phase === "effort" || phase === "return";
  const first = phase === set.startsWith;

  let position = 0;
  if (phase === "hold") position = 1;
  else if (moving) position = first ? progress : 1 - progress;

  const breathPhase = phase === "hold" ? set.startsWith : phase;
  const breath = breathPhase === "effort" ? "out" : breathPhase === "return" ? "in" : null;

  return {
    /** 0 is the starting pose, 1 is the far end of the move. */
    position,
    breath,
    repsLeft: set.reps - clock.repsDone,
    /** Left in this phase, at the current pace. */
    secondsLeft: (1 - progress) * phaseSeconds(phase, clock.pace),
  };
}
