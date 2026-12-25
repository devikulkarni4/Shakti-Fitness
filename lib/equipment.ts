// What she can use for weight.

import type { MoveId } from "./workout-clock";

export type Equipment = "bottles" | "dumbbells" | "backpack" | "nothing";

/** What she can pick. "Nothing" stands alone. */
export const EQUIPMENT: { id: Equipment; name: string; note: string }[] = [
  { id: "bottles", name: "Two water bottles", note: "A full 16 oz bottle is about 1 lb" },
  { id: "dumbbells", name: "Dumbbells", note: "Start with your lightest pair" },
  { id: "backpack", name: "Backpack", note: "Start with a book or two inside" },
  { id: "nothing", name: "I have none of these", note: "Your own body is enough to start" },
];

/** What suits each lift best, first to last. A row can take more than a press overhead. */
const SUITS: Partial<Record<MoveId, Equipment[]>> = {
  supportedRow: ["dumbbells", "backpack", "bottles"],
  standAndPress: ["dumbbells", "bottles", "backpack"],
  hipHinge: ["dumbbells", "backpack", "bottles"],
  curl: ["dumbbells", "bottles", "backpack"],
  standingPress: ["dumbbells", "bottles", "backpack"],
  twoArmRow: ["dumbbells", "backpack", "bottles"],
  kickback: ["dumbbells", "bottles"],
};

/** What she holds for this move, out of everything she has. */
export const equipmentFor = (move: MoveId, has: Equipment[]): Equipment =>
  SUITS[move]?.find((id) => has.includes(id)) ?? "nothing";

/** Adds or removes one thing. "Nothing" and the rest replace each other. */
export function toggle(has: Equipment[], id: Equipment): Equipment[] {
  const kept = has.filter((one) => one !== id && one !== "nothing");
  if (has.includes(id)) return kept;
  return id === "nothing" ? ["nothing"] : [...kept, id];
}
