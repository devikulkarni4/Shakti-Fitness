/** Activity, age, weights, what's at home, and safety. */
export const QUESTIONS = 5;

export function Progress({ done }: { done: number }) {
  return (
    <div className="progress" role="progressbar" aria-label="Questions" aria-valuemin={0} aria-valuemax={QUESTIONS} aria-valuenow={done}>
      <i style={{ width: `${(done / QUESTIONS) * 100}%` }} />
    </div>
  );
}
