import Link from "next/link";
import { minutesOf, ROUTINES } from "../lib/routines";
import type { RoutineId } from "../lib/routines";
import { Figure } from "./figure";
import { Icon } from "./icons";
import type { MoveId } from "../lib/workout-clock";

/** The move that shows best what each workout is about. */
export const PICTURE: Record<RoutineId, MoveId> = { standard: "standAndPress", kitchen: "supportedRow", stairs: "chairStand", pushPull: "counterPushUp" };

type Props = { ids: RoutineId[]; plus: boolean; chosen?: RoutineId };

/** One card for each workout. Each opens the workout in Explore. */
export function RoutineCards({ ids, plus, chosen }: Props) {
  return (
    <div className="routines">
      {ids.map((id) => (
        <Link key={id} className="card" href={`/explore?show=${id}`} aria-current={chosen === id ? "true" : undefined}>
          <Figure move={PICTURE[id]} position={PICTURE[id] === "chairStand" ? 0.6 : 1} />
          <b>{ROUTINES[id].name}</b>
          <span className="minor">
            {minutesOf(ROUTINES[id].sets)} min
            {ROUTINES[id].free ? <span>Free</span> : !plus && <span><Icon name="lock" />Plus</span>}
          </span>
        </Link>
      ))}
    </div>
  );
}
