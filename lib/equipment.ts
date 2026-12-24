// What she can use for weight.

import type { MoveId } from "./workout-clock";

export type Equipment = "bottles" | "dumbbells" | "backpack" | "nothing";

export const EQUIPMENT: { id: Equipment; name: string; note: string }[] = [
  { id: "bottles", name: "Two water bottles", note: "A full 16 oz bottle is about 1 lb" },
  { id: "dumbbells", name: "Dumbbells", note: "Start with your lightest pair" },
  { id: "backpack", name: "Backpack", note: "Start with a book or two inside" },
  { id: "nothing", name: "Nothing yet", note: "Your own body is a good start" },
];

/** What suits each lift best, first to last. A row can take more than a press overhead. */
const SUITS: Partial<Record<MoveId, Equipment[]>> = {
  supportedRow: ["dumbbells", "backpack", "bottles"],
  standAndPress: ["dumbbells", "bottles", "backpack"],
};

/** What she holds for this move, out of everything she has. */
export const equipmentFor = (move: MoveId, has: Equipment[]): Equipment =>
  SUITS[move]?.find((id) => has.includes(id)) ?? "nothing";

/** Adds or removes one thing. "Nothing yet" stands alone, and is what an empty list means. */
export function toggle(has: Equipment[], id: Equipment): Equipment[] {
  if (id === "nothing") return ["nothing"];
  const kept = has.filter((one) => one !== id && one !== "nothing");
  const next = has.includes(id) ? kept : [...kept, id];
  return next.length > 0 ? next : ["nothing"];
}
