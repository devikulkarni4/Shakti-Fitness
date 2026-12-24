type Props<T> = {
  question: string;
  options: readonly (readonly [T, string])[];
  chosen: T | null;
  onChoose: (value: T) => void;
};

/** One question with a few short answers. */
export function Choices<T extends string | number>({ question, options, chosen, onChoose }: Props<T>) {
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
