"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { guideFor } from "../lib/move-guide";
import { allowSound, playTone, toneBetween } from "../lib/sound";
import { advance, goToSet, readClock, setPace, setPaused } from "../lib/workout-clock";
import type { Clock, GuidedSet, Pace } from "../lib/workout-clock";
import { WORKOUT } from "../lib/workout";
import { answer, newSession, skipMove, tryEasier } from "../lib/workout-session";
import type { Session } from "../lib/workout-session";
import { Figure, MUSCLE } from "./figure";
import { RestScreen } from "./rest-screen";
import { StoppedScreen } from "./stopped-screen";

const PACES: Pace[] = ["slow", "steady", "brisk"];
const TABS = ["Muscles", "Breathing", "Form", "Benefits"] as const;
type Tab = (typeof TABS)[number];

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

function Guide({ tab, set }: { tab: Tab; set: GuidedSet }) {
  const guide = guideFor(set);
  if (tab === "Muscles") {
    return (
      <ul className="muscles">
        <li>
          <i style={{ background: MUSCLE.hardest }} />
          <span><b>Working hardest</b> {guide.hardest}</span>
        </li>
        <li>
          <i style={{ background: MUSCLE.helping }} />
          <span><b>Helping</b> {guide.helping}</span>
        </li>
      </ul>
    );
  }
  const lines = { Breathing: guide.breathing, Form: guide.form, Benefits: guide.benefits }[tab];
  return <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
}

function Finished() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <main className="stopped">
      <h1 ref={heading} tabIndex={-1}>Workout finished</h1>
      <p>That&apos;s everything for today.</p>
      <Link className="primary" href="/">Done</Link>
    </main>
  );
}

/** "Round 1 of 2, move 2 of 5", counting only the moves still in her workout. */
function placeInWorkout(sets: GuidedSet[], index: number) {
  const { round } = sets[index];
  const inRound = sets.filter((set) => set.round === round);
  return `Round ${round} of 2, move ${inRound.indexOf(sets[index]) + 1} of ${inRound.length}`;
}

export function WorkoutScreen() {
  const [session, setSession] = useState(() => newSession(WORKOUT));
  const [hurts, setHurts] = useState(false);
  const [sound, setSound] = useState(true);
  const [tab, setTab] = useState<Tab>("Muscles");
  const stillPoses = usePrefersStillPoses();

  const { clock, sets } = session;
  const set = sets[clock.setIndex];
  const guide = guideFor(set);
  const { position, breath, repsLeft, secondsLeft } = readClock(clock, sets);
  const done = clock.phase === "done";
  const running = !done && !clock.paused && !hurts;
  const otherArm = Boolean(set.switchesArms) && clock.repsDone >= set.reps / 2;
  const notStarted = clock.paused && clock.phase === "ready" && clock.progress === 0 && !otherArm;

  const changeClock = (change: (clock: Clock, sets: GuidedSet[]) => Clock) =>
    setSession((s: Session) => ({ ...s, clock: change(s.clock, s.sets) }));

  useScreenAwake(running);

  // The only timer in the workout. It tells the clock how much time has passed.
  useEffect(() => {
    if (!running) return;
    let last: number | null = null;
    let id = requestAnimationFrame(function frame(now) {
      const passed = last === null ? 0 : (now - last) / 1000;
      last = now;
      setSession((s) => ({ ...s, clock: advance(s.clock, s.sets, passed) }));
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [running]);

  // Sound follows the clock. It keeps no time of its own.
  const heard = useRef<Clock>(clock);
  useEffect(() => {
    const tone = running || done ? toneBetween(heard.current, clock, sets) : null;
    heard.current = clock;
    if (tone && sound) playTone(tone);
  }, [clock, sets, sound, running, done]);

  // Leaving the app pauses her set, so she never comes back to missed reps.
  // A break carries on by itself when she returns.
  useEffect(() => {
    const onVisibility = () =>
      setSession((s) => {
        if (!document.hidden && s.clock.phase !== "rest") return s;
        return { ...s, clock: setPaused(s.clock, document.hidden) };
      });
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // After a break or a stop, keyboard and screen reader users land on the new move.
  const heading = useRef<HTMLHeadingElement>(null);
  const moving = !hurts && !done && clock.phase !== "rest";
  const wasMoving = useRef(moving);
  useEffect(() => {
    if (moving && !wasMoving.current) heading.current?.focus();
    wasMoving.current = moving;
  }, [moving]);

  const stopForPain = () => {
    changeClock((c) => setPaused(c, true));
    setHurts(true);
  };

  if (hurts) {
    const carryOn = (change: (session: Session) => Session) => () => {
      setSession(change);
      setHurts(false);
    };
    return <StoppedScreen session={session} onEasier={carryOn(tryEasier)} onSkip={carryOn(skipMove)} />;
  }

  if (clock.phase === "done") return <Finished />;

  if (clock.phase === "rest") {
    return (
      <RestScreen
        set={set}
        next={sets[clock.setIndex + 1]}
        secondsLeft={secondsLeft}
        onAnswer={(feel, effort) => setSession((s) => answer(s, feel, effort))}
        onNext={() => {
          allowSound();
          changeClock((c, all) => goToSet(c, all, c.setIndex + 1));
        }}
        onHurts={stopForPain}
      />
    );
  }

  const stillPosition = clock.phase === set.startsWith || clock.phase === "hold" ? 1 : 0;

  let cue = "Get ready";
  if (notStarted) cue = "Ready when you are";
  else if (clock.phase !== "ready") cue = guide.cues[clock.phase];
  else if (otherArm) cue = "Switch arms";

  let hint = guide.setup;
  if (clock.paused && !notStarted) hint = "Paused";
  else if (breath) hint = `Breathe ${breath}`;
  else if (otherArm) hint = set.easier ? "Now the other arm" : "Bottle in your other hand";

  return (
    <main className="workout">
      <section className="stage" aria-label="Demonstration">
        <header>
          <div className="place">
            <h1 ref={heading} tabIndex={-1}>{guide.name}</h1>
            <p>{placeInWorkout(sets, clock.setIndex)}</p>
          </div>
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

        <Figure
          move={set.move}
          position={stillPoses ? stillPosition : position}
          easier={set.easier}
          mirrored={otherArm}
        />

        <div className="tabs" role="group" aria-label="About this move">
          {TABS.map((name) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="guide"><Guide tab={tab} set={set} /></div>
      </section>

      <section className="coach">
        <div className="cue" aria-live="polite">
          <strong>{cue}</strong>
          <span>{hint}</span>
        </div>

        <dl className="numbers">
          <div>
            <dd>{Math.max(1, Math.ceil(secondsLeft))}</dd>
            <dt>seconds</dt>
          </div>
          <div>
            <dd>{repsLeft}</dd>
            <dt>guided reps left</dt>
          </div>
        </dl>

        <div className="paces" role="group" aria-label="Pace">
          {PACES.map((pace) => (
            <button key={pace} type="button" aria-pressed={clock.pace === pace} onClick={() => changeClock((c) => setPace(c, pace))}>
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
              changeClock((c) => setPaused(c, !c.paused));
            }}
          >
            {notStarted ? "Start" : clock.paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={stopForPain}
          >
            This hurts
          </button>
        </div>
        <p className="review">Exercises need a physiotherapist&apos;s review before real use.</p>
      </section>
    </main>
  );
}
