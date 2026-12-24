// What she uses for weight. It travels in the workout link, so nothing about
// her needs storing.

export type Equipment = "bottles" | "dumbbells" | "backpack" | "nothing";

export const EQUIPMENT: { id: Equipment; name: string; note: string }[] = [
  { id: "bottles", name: "Two water bottles", note: "A full 16 oz bottle is about 1 lb" },
  { id: "dumbbells", name: "Dumbbells", note: "Start with your lightest pair" },
  { id: "backpack", name: "Backpack", note: "Start with a book or two inside" },
  { id: "nothing", name: "Nothing yet", note: "Your own body is a good start" },
];

/** Reads the choice from the workout link. Bottles are the standard set-up. */
export function equipmentFrom(value: unknown): Equipment {
  return EQUIPMENT.find(({ id }) => id === value)?.id ?? "bottles";
}
