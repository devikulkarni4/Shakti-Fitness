import { equipmentFor } from "../lib/equipment";
import type { Equipment } from "../lib/equipment";
import { MOVE_GUIDE } from "../lib/move-guide";
import type { GuidedSet } from "../lib/workout-clock";
import { Figure } from "./figure";

/** The moves in one round of a workout, with a picture of each. */
export function MoveList({ sets, gear }: { sets: GuidedSet[]; gear: Equipment[] }) {
  return (
    <ul className="move-list">
      {sets.filter(({ round }) => round === 1).map(({ move, reps, switchesSides, easier }) => (
        <li key={move}>
          <Figure move={move} easier={easier} equipment={equipmentFor(move, gear)} position={move === "chairStand" ? 0.6 : 1} />
          <span>{MOVE_GUIDE[move].name}<span className="minor block">{MOVE_GUIDE[move].hardest}</span></span>
          <b>{switchesSides ? `${reps / 2} each ${MOVE_GUIDE[move].side}` : `${reps} reps`}</b>
        </li>
      ))}
    </ul>
  );
}
