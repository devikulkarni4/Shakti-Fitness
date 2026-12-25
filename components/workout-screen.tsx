"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { updateJourney, useJourney } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { equipmentFor } from "../lib/equipment";
import { dayKey } from "../lib/habit";
import { guideFor, inPlainWords } from "../lib/move-guide";
import { breakLine, chordBetween, lineBetween, TRACKS } from "../lib/coach";
import type { Track } from "../lib/coach";
import { nextWorkout, remember, lockedWorkouts } from "../lib/plan";
import { allowSound, hush, playChord, playTone, say, toneBetween } from "../lib/sound";
import { usePrefersStillPoses } from "../lib/still-poses";
import { advance, goToSet, readClock, setPace, setPaused } from "../lib/workout-clock";
import type { Clock, GuidedSet, Pace } from "../lib/workout-clock";
import { useShow } from "../lib/on-screen";
import { useFrames } from "../lib/use-frames";
import { useScreenAwake } from "../lib/use-screen-awake";
import { answer, movesDone, newSession, skipMove, tryEasier } from "../lib/workout-session";
import type { Session } from "../lib/workout-session";
import { Demo } from "./demo";
import { Figure, MUSCLE } from "./figure";
import { FinishedScreen } from "./finished-screen";
import { Icon } from "./icons";
import { RestScreen } from "./rest-screen";
import { SoundButton } from "./sound-button";
import { StoppedScreen } from "./stopped-screen";

const PACES: Pace[] = ["slow", "steady", "brisk"];
const nameOf = (pace: Pace) => pace[0].toUpperCase() + pace.slice(1);
const TABS = ["Muscles", "Breathing", "Form", "Benefits", "Sound"] as const;
type Tab = (typeof TABS)[number];

function Guide({ tab, guide, track }: { tab: Tab; guide: ReturnType<typeof guideFor>; track: Track }) {
  if (tab === "Sound") {
    return (
      <div className="tabs" role="group" aria-label="What you hear">
        {TRACKS.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={track === id} onClick={() => updateJourney({ track: id })}>{name}</button>
        ))}
      </div>
    );
  }
  if (tab === "Muscles") {
    return (
      <ul>
        <li><i className="dot" style={{ background: MUSCLE.hardest }} /><b>Hardest:</b> {inPlainWords(guide.hardest).toLowerCase()}</li>
        <li><i className="dot" style={{ background: MUSCLE.helping }} /><b>Helping:</b> {inPlainWords(guide.helping).toLowerCase()}</li>
      </ul>
    );
  }
  const lines = { Breathing: guide.breathing, Form: guide.form, Benefits: [`Practice for: ${guide.everyday[0].toLowerCase()}${guide.everyday.slice(1)}.`] }[tab];
  return <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
}

/** "Round 1 of 2, move 2 of 5", counting only the moves still in her workout. */
function placeInWorkout(sets: GuidedSet[], index: number, short: boolean) {
  const { round } = sets[index];
  const inRound = sets.filter((set) => set.round === round);
  const move = `ove ${inRound.indexOf(sets[index]) + 1} of ${inRound.length}`;
  return short ? `M${move}` : `Round ${round} of 2, m${move}`;
}

export function WorkoutScreen() {
  const journey = useJourney();
  return journey ? <Workout journey={journey} /> : <main className="workout" />;
}

function Leaving({ onStay }: { onStay: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <main className="stopped">
      <h1 ref={heading} tabIndex={-1}>End this workout?</h1>
      <p>You&apos;re paused. If you end now, you&apos;ll start from the first move next time.</p>
      <button type="button" className="primary" onClick={onStay}>Keep going</button>
      <Link className="secondary" href="/home">End workout</Link>
    </main>
  );
}

function Workout({ journey }: { journey: Journey }) {
  const { gear, plan, workoutsDone, speed, sound, track } = journey;
  const [session, setSession] = useState(() => {
    const { sets, pace } = nextWorkout(journey);
    return newSession(sets, pace);
  });
  const [hurts, setHurts] = useState(false);
  const [hurtToday, setHurtToday] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [tab, setTab] = useState<Tab>("Muscles");
  const [choosingPace, setChoosingPace] = useState(false);
  const stillPoses = usePrefersStillPoses();

  const { clock, sets } = session;
  const set = sets[clock.setIndex];
  const equipment = equipmentFor(set.move, gear);
  const guide = guideFor(set, equipment);
  const { position, breath, repsLeft, secondsLeft } = readClock(clock, sets);
  const done = clock.phase === "done";
  const running = !done && !clock.paused && !hurts && !leaving;
  const otherArm = Boolean(set.switchesSides) && clock.repsDone >= set.reps / 2;
  const notStarted = clock.paused && clock.phase === "ready" && clock.progress === 0 && !otherArm;

  const changeClock = (change: (clock: Clock, sets: GuidedSet[]) => Clock) =>
    setSession((s: Session) => ({ ...s, clock: change(s.clock, s.sets) }));

  useScreenAwake(running);
  useShow("timer", running);

  // The only timer in the workout. It tells the clock how much time has passed.
  useFrames(running, (passed) => changeClock((c, all) => advance(c, all, passed)));

  // Sound follows the clock. It keeps no time of its own.
  const heard = useRef<Clock>(clock);
  useEffect(() => {
    const before = heard.current;
    heard.current = clock;
    if (!sound || !(running || done)) return;
    const tone = toneBetween(before, clock, sets);
    if (tone) playTone(tone);
    const chord = track === "music" && chordBetween(before, clock);
    if (chord) playChord(clock.setIndex + clock.repsDone, chord / speed);
    // Reviewers' fast speed leaves no time to talk.
    const line = speed === 1 && lineBetween(before, clock, sets, track, equipment);
    if (line) say(line);
  }, [clock, sets, sound, running, done, track, speed, equipment]);

  const quiet = !sound || !(running || done);
  useEffect(() => { if (quiet) hush(); }, [quiet]);
  useEffect(() => hush, []);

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

  // One finished workout counts once towards her week.
  const counted = useRef(false);
  useEffect(() => {
    if (!done || counted.current || movesDone(session).length === 0) return;
    counted.current = true;
    const inPlan = nextWorkout(journey).week !== null;
    updateJourney({ workoutsDone: workoutsDone + 1, doneOn: [...journey.doneOn, dayKey(new Date())], planDone: journey.planDone + (inPlan ? 1 : 0), nextDay: null, nextTime: remember(journey.nextTime, session.nextTime) });
  }, [done, session, workoutsDone, journey]);

  // After a break or a stop, keyboard and screen reader users land on the new move.
  const heading = useRef<HTMLHeadingElement>(null);
  const moving = !hurts && !leaving && !done && clock.phase !== "rest";
  const wasMoving = useRef(moving);
  useEffect(() => {
    if (moving && !wasMoving.current) heading.current?.focus();
    wasMoving.current = moving;
  }, [moving]);

  const stopForPain = () => {
    changeClock((c) => setPaused(c, true));
    setHurts(true);
    setHurtToday(true);
  };

  if (hurts) {
    const carryOn = (change: (session: Session) => Session) => () => {
      setSession(change);
      setHurts(false);
    };
    return <StoppedScreen session={session} onEasier={carryOn(tryEasier)} onSkip={carryOn(skipMove)} />;
  }

  if (clock.phase === "done") {
    return <FinishedScreen session={session} plus={plan !== "free"} workoutsDone={workoutsDone} hurt={hurtToday} locked={lockedWorkouts(journey)} />;
  }

  if (leaving) return <Leaving onStay={() => setLeaving(false)} />;

  if (clock.phase === "rest") {
    return (
      <RestScreen
        set={set}
        next={sets[clock.setIndex + 1]}
        equipment={equipmentFor(sets[clock.setIndex + 1].move, gear)}
        secondsLeft={secondsLeft}
        line={breakLine(track, set, clock.setIndex)}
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
  const shownPosition = stillPoses ? stillPosition : position;

  const canSayWhy = clock.paused && !notStarted;

  let cue = "Get ready";
  if (notStarted) cue = "Ready when you are";
  else if (clock.phase !== "ready") cue = guide.cues[clock.phase];
  else if (otherArm) cue = `Switch ${guide.side}s`;
  else if (!clock.paused) cue = `Starting in ${Math.max(1, Math.ceil(secondsLeft))}`;

  let hint = guide.setup;
  if (clock.paused && !notStarted) hint = "Paused";
  else if (breath) hint = `Breathe ${breath}`;
  else if (otherArm) hint = "Same move, other side";

  // The tones already mark each rep, so a screen reader speaks every cue only
  // when the sound is off. Otherwise it would never stop talking.
  const betweenReps = clock.paused || clock.phase === "ready";
  const spoken = betweenReps ? `${clock.phase === "ready" && !notStarted && !otherArm ? "Get ready" : cue}. ${hint}` : sound ? "" : cue;

  return (
    <main className="workout">
      <section className="stage" aria-label="Demonstration">
        <header>
          {notStarted && clock.setIndex === 0 ? (
            <Link className="round-button" href="/home" aria-label="Close"><Icon name="close" /></Link>
          ) : (
            <button
              type="button"
              className="round-button"
              aria-label="Close"
              onClick={() => {
                changeClock((c) => setPaused(c, true));
                setLeaving(true);
              }}
            >
              <Icon name="close" />
            </button>
          )}
          <div className="place">
            <h1 ref={heading} tabIndex={-1}>{guide.name}</h1>
            <p className="minor">{placeInWorkout(sets, clock.setIndex, journey.short)}</p>
          </div>
          <SoundButton sound={sound} />
        </header>

        {notStarted ? (
          // Her clock hasn't started, so the demo is the only thing moving.
          <Demo key={clock.setIndex} muscles equipment={equipment} shown={[{ pose: set.move, easier: set.easier, startsWith: set.startsWith }]} />
        ) : (
          <Figure
            move={set.move}
            position={shownPosition}
            equipment={equipment}
            easier={set.easier}
            mirrored={otherArm}
            muscles
          />
        )}

        <details className="more about">
          <summary className="minor">
            <span><i className="dot" style={{ background: MUSCLE.hardest }} />{guide.hardest}</span>
            <span>About this move</span>
          </summary>
          <div className="tabs" role="group" aria-label="About this move">
          {TABS.map((name) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </div>
          <div className="guide"><Guide tab={tab} guide={guide} track={track} /></div>
        </details>
      </section>

      <section className="coach">
        <p className="spoken" aria-live="polite">{spoken}</p>
        <div className="now">
          <p className="cue">
            <strong>{cue}</strong>
            <span>{hint}</span>
          </p>
          {/* The number changes once a rep. The ring follows her: it fills, waits at the hold, and empties. */}
          <div className="ring">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx={50} cy={50} r={47} />
              {shownPosition > 0 && <circle className="filled" cx={50} cy={50} r={47} pathLength={1} strokeDasharray={`${shownPosition} 1`} />}
            </svg>
            <p><b>{repsLeft}</b> guided reps left</p>
          </div>
        </div>
        <button type="button" className="pace minor" aria-expanded={choosingPace} onClick={() => setChoosingPace(!choosingPace)}>
          {nameOf(clock.pace)} pace
        </button>
        {choosingPace && (
          <div className="choices three" role="group" aria-label="Pace">
            {PACES.map((pace) => (
              <button key={pace} type="button" aria-pressed={clock.pace === pace} onClick={() => changeClock((c) => setPace(c, pace))}>
                {nameOf(pace)}
              </button>
            ))}
          </div>
        )}

        {/* Pause stops everything at once. Then she can say why. */}
        <div className={canSayWhy ? "actions" : undefined}>
          <button
            type="button"
            className="primary"
            onClick={() => {
              allowSound();
              changeClock((c) => setPaused(c, !c.paused));
            }}
          >
            <Icon name={clock.paused ? "play" : "pause"} />
            {notStarted ? "Start" : clock.paused ? "Resume" : "Pause"}
          </button>
          {canSayWhy && <button type="button" className="hurts" onClick={stopForPain}>This hurts</button>}
        </div>
      </section>
    </main>
  );
}
