import { useEffect, useRef, useState } from "react";
import type { Equipment } from "../lib/equipment";
import { guideFor, MOVE_GUIDE } from "../lib/move-guide";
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

type ChoicesProps<T> = { question: string; options: [T, string][]; chosen: T | null; onChoose: (value: T) => void };

function Choices<T extends string>({ question, options, chosen, onChoose }: ChoicesProps<T>) {
  return (
    <div className="question" role="group" aria-label={question}>
      <h2>{question}</h2>
      <div className={options.length === 3 ? "choices three" : "choices"}>
        {options.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={chosen === value} onClick={() => onChoose(value)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

type Props = {
  set: GuidedSet;
  next: GuidedSet;
  equipment: Equipment;
  secondsLeft: number;
  onAnswer: (feel: Feel, effort: Effort) => void;
  onNext: () => void;
  onHurts: () => void;
};

export function RestScreen({ set, next, equipment, secondsLeft, onAnswer, onNext, onHurts }: Props) {
  const [feel, setFeel] = useState<Feel | null>(null);
  const [effort, setEffort] = useState<Effort | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const seconds = Math.ceil(secondsLeft);
  const tip = feel && tipFor(feel, set);
  const nextGuide = guideFor(next, equipment);

  return (
    <main className="rest">
      <div className="break">
        <div>
          <h1 ref={heading} tabIndex={-1} aria-live="polite">{seconds > 0 ? "Rest" : "Take your time"}</h1>
          <p>{seconds > 0 ? "Breathe easy" : "Start when you're ready"}</p>
        </div>
        <p className="big">{seconds} <span>seconds</span></p>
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

      <p className="next card">
        <span>Next{next.round !== set.round && ", round 2"}</span>
        <b>{nextGuide.name}, {next.reps} guided reps</b>
        <span>{nextGuide.setup}</span>
      </p>

      <div className="actions">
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
        <button type="button" className="secondary" onClick={onHurts}>This hurts</button>
      </div>
    </main>
  );
}
