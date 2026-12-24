import { useEffect, useRef, useState } from "react";
import { Choices } from "./choices";
import { demoPosition } from "./demo";
import { Figure } from "./figure";
import type { Equipment } from "../lib/equipment";
import { guideFor, MOVE_GUIDE } from "../lib/move-guide";
import { usePrefersStillPoses } from "../lib/still-poses";
import { REST_SECONDS } from "../lib/workout-clock";
import type { GuidedSet } from "../lib/workout-clock";
import { hurtSomewhere } from "../lib/workout-session";
import type { Effort, Feel } from "../lib/workout-session";

const FEELS: [Feel, string][] = [
  ["right", "The right place"],
  ["joint", "In a joint"],
  ["lowerBack", "Lower back"],
  ["notSure", "Not sure"],
];
const EFFORTS: [Effort, string][] = [
  ["easy", "Easy"],
  ["justRight", "Just right"],
  ["tooHard", "Too hard"],
];

function tipFor(feel: Feel, set: GuidedSet) {
  const guide = MOVE_GUIDE[set.move];
  if (feel === "notSure") return `Look for it here: ${guide.hardest.toLowerCase()}.`;
  if (!hurtSomewhere(feel)) return null;
  const warning = "If it's sharp or doesn't ease, tap This hurts.";
  return set.easier || set.round === 2 ? warning : `${warning} Next round will be easier.`;
}

type Props = {
  set: GuidedSet;
  next: GuidedSet;
  /** What she holds for the next move. */
  equipment: Equipment;
  secondsLeft: number;
  /** The kind word or fact for this break. */
  line: string | null;
  onAnswer: (feel: Feel, effort: Effort) => void;
  onNext: () => void;
  onHurts: () => void;
};

export function RestScreen({ set, next, equipment, secondsLeft, line, onAnswer, onNext, onHurts }: Props) {
  const [feel, setFeel] = useState<Feel | null>(null);
  const [effort, setEffort] = useState<Effort | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const still = usePrefersStillPoses();
  const seconds = Math.ceil(secondsLeft);
  const tip = feel && tipFor(feel, set);
  const hurting = feel !== null && hurtSomewhere(feel);
  const nextGuide = guideFor(next, equipment);

  return (
    <main className="rest">
      <div className="break">
        <div>
          <h1 ref={heading} tabIndex={-1} aria-live="polite">{seconds > 0 ? "Rest" : "Take your time"}</h1>
          <p>{seconds > 0 ? (line ?? "Breathe easy") : "Start when you're ready"}</p>
        </div>
        <p className="big">{seconds}<span className="spoken"> seconds</span></p>
      </div>

      <div className="next-up card">
        <Figure
          move={next.move}
          easier={next.easier}
          equipment={equipment}
          position={still ? 1 : demoPosition((set.rest ?? REST_SECONDS) - secondsLeft, next.startsWith)}
        />
        <p>
          <span className="minor">Next up{next.round !== set.round && ", round 2"}</span>
          <b>{nextGuide.name}</b>
          <span className="minor">{next.reps} guided reps. {nextGuide.setup}.</span>
        </p>
      </div>

      <Choices
        question="Where did you feel that?"
        options={FEELS}
        chosen={feel}
        onChoose={(value) => {
          setFeel(value);
          if (effort) onAnswer(value, effort);
        }}
      />
      <p className="tip" aria-live="polite">{tip}</p>
      <Choices
        question="How hard was it?"
        options={EFFORTS}
        chosen={effort}
        onChoose={(value) => {
          setEffort(value);
          if (feel) onAnswer(feel, value);
        }}
      />

      <div className={hurting ? "actions" : undefined}>
        <button
          type="button"
          className="primary"
          onClick={() => {
            // One answer is still worth keeping.
            if (feel || effort) onAnswer(feel ?? "notSure", effort ?? "justRight");
            onNext();
          }}
        >
          Start next move
        </button>
        {hurting && <button type="button" className="hurts" onClick={onHurts}>This hurts</button>}
      </div>
    </main>
  );
}
