"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GOOD, womenAged } from "../lib/good-level";
import type { Age } from "../lib/good-level";
import { standing, updateJourney, useJourney, workoutPath } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { allowSound, playTone } from "../lib/sound";
import type { Tone } from "../lib/sound";
import { AREAS, counted, SAMPLE_AGE, SAMPLE_CHECK } from "../lib/strength-score";
import type { Area, Check } from "../lib/strength-score";
import { focusOf } from "../lib/plan";
import { useFrames } from "../lib/use-frames";
import { useScreenAwake } from "../lib/use-screen-awake";
import { Demo } from "./demo";
import type { Shown } from "./demo";
import { Icon } from "./icons";
import { LockedScreen } from "./locked-screen";
import { SafetyStop } from "./safety-stop";
import { SoundButton } from "./sound-button";

type Part = {
  area: Area;
  title: string;
  shown: Shown;
  how: string[];
  /** Legs counts down, balance counts up, and push-ups have no timer. */
  seconds?: { from: "top" | "zero"; length: number };
  doing: { cue: string; hint: string; stop?: string };
  question: string;
};

const PARTS: Part[] = [
  {
    area: "legs",
    title: "Chair stands",
    shown: { pose: "chairStand" },
    how: ["Chair against a wall, feet flat.", "Stand up fully, then sit. Your own pace.", "Count your stands for 30 seconds."],
    seconds: { from: "top", length: 30 },
    doing: { cue: "Stand and sit", hint: "Count each stand out loud" },
    question: "How many times did you stand up?",
  },
  {
    area: "push",
    title: "Wall push-ups",
    shown: { pose: "counterPushUp", easier: true, startsWith: "return" },
    how: ["Hands on a wall, feet a step back.", "Lower your chest, then push away.", "No timer. Stop when it gets hard."],
    doing: { cue: "Push away", hint: "Count each one out loud", stop: "I'm done" },
    question: "How many did you do?",
  },
  {
    area: "balance",
    title: "Stand on one leg",
    shown: { pose: "oneLegStand" },
    how: ["Stand at the counter, phone on top.", "Lift one foot, hands just above the counter.", "Foot down or hand down? Tap to stop."],
    seconds: { from: "zero", length: 30 },
    doing: { cue: "Lift one foot", hint: "Look at one spot ahead", stop: "Foot down" },
    question: "How many seconds did you stand?",
  },
];

const READY = 4;
const MOST: Record<Area, number> = { legs: 60, push: 60, balance: 30 };

type Stage = "intro" | "doing" | "answer" | "result" | "hurts";

/** Her number beside the good level for her age group. */
function Compared({ area, did, age }: { area: Area; did: number; age: Age }) {
  const good = GOOD[age][area];
  if (did >= good) return <p><b>That&apos;s a good level</b> for {womenAged(age)}.</p>;
  return <p>A good level for {womenAged(age)} is <b>{counted(area, good)}</b>. You can build toward it.</p>;
}

export function StrengthCheck() {
  const journey = useJourney();
  return journey ? <OpenCheck locked={standing(journey).recheckUsed} journey={journey} /> : <main className="step" />;
}

/** She types her own number, from the timer or from a count she already has. */
function NumberForm({ area, onAnswer }: { area: Area; onAnswer: (count: number) => void }) {
  return (
    <form
      className="number"
      onSubmit={(event) => {
        event.preventDefault();
        onAnswer(Number(new FormData(event.currentTarget).get("count")));
      }}
    >
      <label>
        <input name="count" type="number" inputMode="numeric" min={0} max={MOST[area]} step={1} required autoComplete="off" placeholder="0" />
        <span>{AREAS[area].unit[1]}</span>
      </label>
      <button type="submit" className="primary">Continue</button>
    </form>
  );
}

function OpenCheck({ locked, journey }: { locked: boolean; journey: Journey }) {
  const { sound, age, plan, tuned } = journey;
  // Decided as she arrives, so finishing a check never locks the screen she is on.
  const [lockedOnArrival] = useState(locked);
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>("intro");
  const [elapsed, setElapsed] = useState(0);
  // Kept beside the state so a slow phone never loses a moment between frames.
  const time = useRef(0);
  const [check, setCheck] = useState<Check>({ legs: null, push: null, balance: null });

  const part = PARTS[index];
  const { seconds, doing } = part;
  const timing = stage === "doing" && Boolean(seconds);
  const gettingReady = timing && elapsed < READY;
  const spent = Math.min(seconds?.length ?? 0, Math.max(0, elapsed - READY));

  const play = (tone: Tone) => sound && playTone(tone);

  useScreenAwake(stage === "doing");
  useFrames(timing, (passed) => {
    const before = time.current;
    const next = before + passed;
    time.current = next;
    setElapsed(next);
    if (next < READY && Math.floor(next) > Math.floor(before)) play("count");
    if (before < READY && next >= READY) play("effort");
    if (seconds && next >= READY + seconds.length) {
      play("finish");
      stopTimer(seconds.length);
    }
  });

  // Leaving the app spoils a timed part, so it goes back to its start.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setStage((now) => (now === "doing" ? "intro" : now));
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const heading = useRef<HTMLHeadingElement>(null);
  const place = `${index} ${stage}`;
  const lastPlace = useRef(place);
  useEffect(() => {
    if (lastPlace.current !== place) heading.current?.focus();
    lastPlace.current = place;
  }, [place]);

  function begin() {
    allowSound();
    time.current = 0;
    setElapsed(0);
    setStage("doing");
  }

  /** Balance is timed for her. The other two she counts herself. */
  function stopTimer(length: number) {
    if (part.area === "balance") setCheck({ ...check, balance: Math.floor(length) });
    setStage(part.area === "balance" ? "result" : "answer");
  }

  function goOn(latest: Check) {
    setCheck(latest);
    if (index < PARTS.length - 1) {
      setIndex(index + 1);
      setStage("intro");
      return;
    }
    const focus = focusOf(latest, age);
    updateJourney({ check: latest, sample: false, ...(plan !== "free" && tuned && { tuned: { ...tuned, focus } }) });
    if (Object.values(latest).every((did) => did === null)) router.push(workoutPath(journey));
    else router.push(age ? "/score" : "/about");
  }

  function answer(count: number) {
    const latest = { ...check, [part.area]: count };
    setCheck(latest);
    if (part.area === "push") goOn(latest);
    else setStage("result");
  }

  const skip = () => goOn({ ...check, [part.area]: null });

  if (lockedOnArrival) {
    return (
      <LockedScreen title="Next free check in 4 weeks">
        Strength takes a few weeks to show. With Plus you can check any time.
      </LockedScreen>
    );
  }

  if (stage === "hurts") {
    return (
      <SafetyStop>
        <p>
          <b>Just uncomfortable, and it has eased?</b> You can leave this part out and carry on.
        </p>
        <Link className="primary" href="/home">Stop for today</Link>
        <button type="button" className="secondary" onClick={skip}>Skip this part</button>
      </SafetyStop>
    );
  }

  if (stage === "doing") {
    let shownSeconds = 0;
    if (gettingReady) shownSeconds = Math.ceil(READY - elapsed);
    else if (seconds?.from === "top") shownSeconds = Math.ceil(seconds.length - spent);
    else shownSeconds = Math.floor(spent);
    return (
      <main className="step doing">
        <div className="ends">
          <button type="button" className="round-button" aria-label="Stop and go back" onClick={() => setStage("intro")}>
            <Icon name="close" />
          </button>
          <SoundButton sound={sound} />
        </div>
        <div className="middle">
          <h1 ref={heading} tabIndex={-1} aria-live="polite">{gettingReady ? "Get ready" : doing.cue}</h1>
          <p>{doing.hint}</p>
          {seconds && <p className="huge">{shownSeconds}<span>seconds</span></p>}
        </div>
        {doing.stop && !gettingReady && (
          <button
            type="button"
            className="primary"
            onClick={() => (seconds ? stopTimer(spent) : setStage("answer"))}
          >
            {doing.stop}
          </button>
        )}
        <button type="button" className="secondary" onClick={() => setStage("hurts")}>This hurts</button>
      </main>
    );
  }

  if (stage === "answer") {
    return (
      <main className="step">
        <h1 ref={heading} tabIndex={-1}>{part.question}</h1>
        <p>Your best count is fine.</p>
        <NumberForm area={part.area} onAnswer={answer} />
        <button type="button" className="secondary" onClick={() => setStage("intro")}>Go back</button>
      </main>
    );
  }

  if (stage === "result") {
    const did = check[part.area] ?? 0;
    const legs = part.area === "legs";
    return (
      <main className="step doing">
        <div className="middle">
          <h1 ref={heading} tabIndex={-1}>{legs ? "Your legs" : "Your balance"}</h1>
          <p className="huge">{did}<span>{AREAS[part.area].unit[did === 1 ? 0 : 1]}</span></p>
          {age && <Compared area={part.area} did={did} age={age} />}
        </div>
        <button type="button" className="primary" onClick={() => goOn(check)}>
          {legs ? "Next: wall push-ups" : "See my score"}
        </button>
        <button type="button" className="secondary" onClick={() => setStage("intro")}>Try again</button>
      </main>
    );
  }

  return (
    <main className="step">
      <div className="ends">
      {index === 0 ? (
        <Link className="round-button" href="/health" aria-label="Back"><Icon name="back" /></Link>
      ) : (
        <button type="button" className="round-button" aria-label="Back" onClick={() => { setIndex(index - 1); setStage("intro"); }}>
          <Icon name="back" />
        </button>
      )}
      <SoundButton sound={sound} />
      </div>
      <div>
        <p className="soft">Part {index + 1} of {PARTS.length}. You count. No camera.</p>
        <h1 ref={heading} tabIndex={-1}>{part.title}</h1>
      </div>
      <Demo key={part.area} shown={[part.shown]} />
      <ol className="how">
        {part.how.map((line) => <li key={line}>{line}</li>)}
      </ol>
      <button type="button" className="primary" onClick={begin}>Start</button>
      <button type="button" className="secondary" onClick={() => setStage("answer")}>Type my number</button>
      <button type="button" className="quiet" onClick={skip}>Skip this part</button>
      {index === 0 && (
        <button
          type="button"
          className="quiet reviewer"
          onClick={() => {
            updateJourney({ check: SAMPLE_CHECK, age: SAMPLE_AGE, sample: true });
            router.push("/score");
          }}
        >
          Reviewing? Use a sample result
        </button>
      )}
    </main>
  );
}
