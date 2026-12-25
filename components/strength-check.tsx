"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { standing, updateJourney, useJourney, workoutPath } from "../lib/journey";
import type { Journey } from "../lib/journey";
import { allowSound, playTone } from "../lib/sound";
import type { Tone } from "../lib/sound";
import { AREAS, counted } from "../lib/strength-score";
import type { Area, Check } from "../lib/strength-score";
import { useShow } from "../lib/on-screen";
import { useFrames } from "../lib/use-frames";
import { useScreenAwake } from "../lib/use-screen-awake";
import { Demo } from "./demo";
import type { Shown } from "./demo";
import { Figure } from "./figure";
import { Icon } from "./icons";
import { LockedScreen } from "./locked-screen";
import { SafetyStop } from "./safety-stop";
import { SoundButton } from "./sound-button";

type Part = {
  area: Area;
  title: string;
  shown: Shown;
  /** What she needs beside her. */
  need: string;
  how: string[];
  /** Legs counts down, balance counts up, and push-ups have no timer. */
  seconds?: { from: "top" | "zero"; length: number };
  doing: { cue: string; hint: string; stop?: string };
  question: string;
  /** The same question, for someone who already knows. */
  known: string;
};

const PARTS: Part[] = [
  {
    area: "legs",
    title: "Chair stands",
    shown: { pose: "chairStand" },
    need: "A sturdy chair, against a wall",
    how: ["Chair against a wall, feet flat.", "Stand up fully, then sit. Your own pace.", "Count your stands for 30 seconds."],
    seconds: { from: "top", length: 30 },
    doing: { cue: "Stand and sit", hint: "Count each stand out loud" },
    question: "How many times did you stand up?",
    known: "How many chair stands can you do in 30 seconds?",
  },
  {
    area: "push",
    title: "Wall push-ups",
    shown: { pose: "counterPushUp", easier: true, startsWith: "return" },
    need: "A clear stretch of wall",
    how: ["Hands on a wall, feet a step back.", "Lower your chest, then push away.", "No timer. Stop when it gets hard."],
    doing: { cue: "Push away", hint: "Count each one out loud", stop: "I'm done" },
    question: "How many did you do?",
    known: "How many wall push-ups can you do in a row?",
  },
  {
    area: "balance",
    title: "Stand on one leg",
    shown: { pose: "oneLegStand" },
    need: "A counter to hold, and your phone",
    how: ["Stand at the counter, phone on top.", "Lift a foot, hands above the counter.", "Foot down or hand down? Tap to stop."],
    seconds: { from: "zero", length: 30 },
    doing: { cue: "Lift one foot", hint: "Look at one spot ahead", stop: "Foot down" },
    question: "How many seconds did you stand?",
    known: "How many seconds can you stand on one leg?",
  },
];

const READY = 4;
const MOST: Record<Area, number> = { legs: 60, push: 60, balance: 30 };

type Stage = "numbers" | "parts" | "intro" | "doing" | "answer" | "hurts";

/** All three numbers on one page, for someone who knows them. */
function Numbers({ onDone, onGuided }: { onDone: (check: Check) => void; onGuided: () => void }) {
  const [typed, setTyped] = useState<Record<Area, string>>({ legs: "", push: "", balance: "" });
  const ready = PARTS.every(({ area }) => typed[area] !== "");
  const read = (area: Area) => Math.min(MOST[area], Number(typed[area]));
  return (
    <main className="step roomy">
      <Link className="round-button" href="/setup" aria-label="Back"><Icon name="back" /></Link>
      <h1>Do you know your numbers?</h1>
      <form
        className="numbers"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) onDone({ legs: read("legs"), push: read("push"), balance: read("balance") });
        }}
      >
        <div className="card rows">
          {PARTS.map(({ area, known, shown }) => (
            <label key={area}>
              <Figure move={shown.pose} easier={shown.easier} position={shown.pose === "chairStand" ? 0.6 : 1} />
              <span>{known}{area === "balance" && <small className="minor">We count up to {MOST.balance}</small>}</span>
              <input
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                value={typed[area]}
                onChange={(event) => setTyped({ ...typed, [area]: event.target.value.replace(/\D/g, "") })}
              />
            </label>
          ))}
        </div>
        <button type="submit" className="primary" disabled={!ready}>Get my result</button>
        {/* The solid button is always the one she can use now. */}
        <button type="button" className={ready ? "secondary" : "primary"} onClick={onGuided}>Don&apos;t know? Take the guided test</button>
      </form>
    </main>
  );
}

type Done = Partial<Check>;
type PartsProps = { done: Done; onBack: () => void; onPart: (index: number) => void; onResult: () => void };

/** The three parts, with what each needs. She comes back here after each one. */
function Parts({ done, onBack, onPart, onResult }: PartsProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const next = PARTS.findIndex(({ area }) => done[area] === undefined);
  const title = next === 0 ? "Three short parts" : next === -1 ? "All three done" : `Part ${next} done`;
  return (
    <main className="step roomy">
      <button type="button" className="round-button" aria-label="Back" onClick={onBack}><Icon name="back" /></button>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p className="soft">{next === 0 ? "About five minutes. Stop whenever you like." : next === -1 ? "Your result is ready." : "Take a breath. Start when you're ready."}</p>
      <ol className="test-parts">
        {PARTS.map(({ area, title: name, shown, need }, i) => {
          const did = done[area];
          return (
            <li key={area} className={i === next ? "card now-part" : "card"}>
              <Figure move={shown.pose} easier={shown.easier} position={shown.pose === "chairStand" ? 0.6 : 1} />
              <div>
                <span className="minor">Part {i + 1}</span>
                <b>{name}</b>
                <span className="minor">{did === undefined ? need : did === null ? "Skipped" : counted(area, did)}</span>
              </div>
              {did !== undefined && <button type="button" className="quiet" aria-label={`Redo part ${i + 1}`} onClick={() => onPart(i)}>Redo</button>}
            </li>
          );
        })}
      </ol>
      <button type="button" className="primary" onClick={() => (next === -1 ? onResult() : onPart(next))}>
        {next === -1 ? "Get my result" : `Continue to part ${next + 1}`}
      </button>
    </main>
  );
}

export function StrengthCheck() {
  const journey = useJourney();
  return journey ? <OpenCheck locked={standing(journey).recheckUsed} journey={journey} /> : <main className="step" />;
}

const PAD = 30;

/** One tap on her number moves her on. She types it only when it is a big one. */
function NumberPad({ area, onAnswer }: { area: Area; onAnswer: (count: number) => void }) {
  const [typing, setTyping] = useState(false);
  if (typing) return <NumberForm area={area} onAnswer={onAnswer} />;
  const isMost = MOST[area] === PAD;
  return (
    <div className="pad" role="group" aria-label={`How many ${AREAS[area].unit[1]}`}>
      {Array.from({ length: PAD }, (_, count) => (
        <button key={count} type="button" onClick={() => onAnswer(count)}>{count}</button>
      ))}
      <button type="button" className="wide" onClick={() => (isMost ? onAnswer(PAD) : setTyping(true))}>
        {isMost ? PAD : `${PAD} or more`}
      </button>
    </div>
  );
}

/** She types her own number. */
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
  const { sound, age, signedIn } = journey;
  // Decided as she arrives, so finishing a check never locks the screen she is on.
  const [lockedOnArrival] = useState(locked);
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>("numbers");
  const [elapsed, setElapsed] = useState(0);
  // Kept beside the state so a slow phone never loses a moment between frames.
  const time = useRef(0);
  const [done, setDone] = useState<Done>({});

  const part = PARTS[index];
  const { seconds, doing } = part;
  const timing = stage === "doing" && Boolean(seconds);
  const gettingReady = timing && elapsed < READY;
  const spent = Math.min(seconds?.length ?? 0, Math.max(0, elapsed - READY));

  const play = (tone: Tone) => sound && playTone(tone);

  useScreenAwake(stage === "doing");
  useShow("timer", timing);
  useFrames(timing, (passed) => {
    const last = time.current;
    const next = last + passed;
    time.current = next;
    setElapsed(next);
    if (next < READY && Math.floor(next) > Math.floor(last)) play("count");
    if (last < READY && next >= READY) play("effort");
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

  /** Keeps this part's number, or null if she skipped it, and shows what is left. */
  function keep(did: number | null) {
    setDone({ ...done, [part.area]: did });
    setStage("parts");
  }

  /** Balance is timed for her. The other two she counts herself. */
  function stopTimer(length: number) {
    if (part.area === "balance") keep(Math.floor(length));
    else setStage("answer");
  }

  function finish(latest: Check) {
    updateJourney({ check: latest, lastCheck: journey.sample ? null : journey.check, sample: false, testedAfter: journey.planDone });
    if (Object.values(latest).every((did) => did === null)) router.push(workoutPath(journey));
    else router.push(age ? "/score" : "/about");
  }

  if (lockedOnArrival) {
    return (
      <LockedScreen title="Next free check in 4 weeks">
        Strength takes a few weeks to show. With Plus you can check any time.
      </LockedScreen>
    );
  }

  if (stage === "numbers") return <Numbers onDone={finish} onGuided={() => setStage("parts")} />;

  if (stage === "parts") {
    return (
      <Parts
        done={done}
        onBack={() => setStage("numbers")}
        onPart={(i) => {
          setIndex(i);
          setStage("intro");
        }}
        onResult={() => finish({ legs: null, push: null, balance: null, ...done })}
      />
    );
  }

  if (stage === "hurts") {
    return (
      <SafetyStop>
        <p>
          <b>Just uncomfortable, and it has eased?</b> You can leave this part out and carry on.
        </p>
        <Link className="primary" href={signedIn ? "/home" : "/"}>Stop for today</Link>
        <button type="button" className="secondary" onClick={() => keep(null)}>Skip this part</button>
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
      <main className="step roomy">
        <h1 ref={heading} tabIndex={-1}>{part.question}</h1>
        <p>Tap your number. Your best count is fine.</p>
        <NumberPad key={part.area} area={part.area} onAnswer={keep} />
        <button type="button" className="secondary" onClick={() => setStage("intro")}>Go back</button>
      </main>
    );
  }

  return (
    <main className="step roomy">
      <div className="ends">
        <button type="button" className="round-button" aria-label="Back" onClick={() => setStage("parts")}><Icon name="back" /></button>
      <div className="steps" aria-hidden="true">
        {PARTS.map(({ area }, i) => <i key={area} className={i <= index ? "past" : undefined} />)}
      </div>
      <SoundButton sound={sound} />
      </div>
      <div>
        <p className="spoken">Part {index + 1} of {PARTS.length}</p>
        <h1 ref={heading} tabIndex={-1}>{part.title}</h1>
      </div>
      <Demo key={part.area} shown={[part.shown]} />
      <ol className="how">
        {part.how.map((line) => <li key={line}>{line}</li>)}
      </ol>
      <button type="button" className="primary" onClick={begin}>Start</button>
      <button type="button" className="secondary" onClick={() => keep(null)}>Skip this part</button>
    </main>
  );
}
