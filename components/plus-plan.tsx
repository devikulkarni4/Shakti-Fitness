import { PLUS_PLAN, PLUS_WEEKS } from "../lib/plus-plan";
import { AREAS } from "../lib/strength-score";
import type { Area } from "../lib/strength-score";

/** The part of a Plus plan that follows her focus area. */
export function PlusPlan({ focus }: { focus: Area | null }) {
  return (
    <section className="plus-plan" aria-label="Sample Plus plan">
      <h2>
        {focus ? `Built for your focus: ${AREAS[focus].name.toLowerCase()}` : "Built from your strength check"}{" "}
        <span className="tag">Sample</span>
      </h2>
      <ol>
        {PLUS_PLAN[focus ?? "legs"].map(({ reps, what }, i) => (
          <li key={PLUS_WEEKS[i]}>
            <span>{PLUS_WEEKS[i]}</span>
            <b>{reps}</b> {what}
          </li>
        ))}
      </ol>
    </section>
  );
}
