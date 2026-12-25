import { WEEKLY_GOAL } from "./plans";
import { RETEST_EVERY } from "./plan";

export type StepPath =
  | "/" | "/about" | "/health" | "/setup" | "/check" | "/score" | "/plan" | "/plans" | "/signin"
  | "/workout" | "/finish" | "/home" | "/explore" | "/progress" | "/profile" | "/gift";

/** What she does on each screen, and why the product has it. */
export const STEPS: Record<StepPath, { name: string; does: string; why: string }> = {
  "/": { name: "Welcome", does: "Reads what Shakti is and what she gets.", why: "Trust first. The button offers a free score, not a price." },
  "/about": { name: "About", does: "Says how active she is, and her age.", why: "Sets her pace, and the good level she aims for." },
  "/health": { name: "Health", does: "Answers the safety questions.", why: "Safety is free, and comes before any move." },
  "/setup": { name: "Setup", does: "Picks what she has at home.", why: "The plan fits her things, so there is nothing to buy." },
  "/check": { name: "Test", does: "Does three short parts, or types the numbers she knows.", why: "A real starting point makes the plan hers." },
  "/score": { name: "Result", does: "Sees her score, her goals and two ways to go on.", why: "The key moment. She gets value before she sees a price." },
  "/plan": { name: "Plans", does: "Looks at the free plan, and what Plus adds.", why: "The free way on is always in sight." },
  "/plans": { name: "Offer", does: "Sees her 12 weeks, the price and when it renews.", why: "How Shakti earns. She can say no and still train." },
  "/signin": { name: "Log in", does: "Logs in with an emailed code (demo).", why: "Asked once she has something worth saving." },
  "/workout": { name: "Workout", does: "Follows guided reps at her own pace.", why: "The heart of the product. She can stop at any moment." },
  "/finish": { name: "Finish", does: "Sees what she did, and what comes next.", why: "Ends on a win, with a reason to come back." },
  "/home": { name: "Home", does: "Sees her week, and starts the next workout.", why: "One tap to start makes coming back easy." },
  "/explore": { name: "Explore", does: "Picks a different workout.", why: "Variety, for days the plan doesn't suit." },
  "/progress": { name: "Progress", does: "Sees her score and workout days over time.", why: "Seeing change is what should keep her." },
  "/profile": { name: "Profile", does: "Changes her details, or cancels Plus.", why: "Easy to leave, so it feels safe to join." },
  "/gift": { name: "Gift", does: "Gives someone 12 weeks (demo).", why: "She can bring in people she knows." },
};

type Stage = {
  name: string;
  /** What she is asking herself here. */
  asks: string;
  steps: StepPath[];
  /** Screens she can visit in any order, so no arrows join them. */
  anyOrder?: boolean;
  /** Where the free and paid ways split, before `steps` joins them again. */
  ways?: { name: string; step: StepPath }[];
};

export const STAGES: Stage[] = [
  { name: "Discover", asks: "Is this for me?", steps: ["/"] },
  { name: "Get ready", asks: "Is it safe for me?", steps: ["/about", "/health", "/setup"] },
  { name: "Measure", asks: "How strong am I?", steps: ["/check", "/score"] },
  { name: "Choose", asks: "What do I do next?", ways: [{ name: "Free", step: "/plan" }, { name: "Plus", step: "/plans" }], steps: ["/signin"] },
  { name: "Train", asks: "Can I do this?", steps: ["/workout", "/finish"] },
  { name: "Come back", asks: "Is it working?", steps: ["/home", "/explore", "/progress", "/profile", "/gift"], anyOrder: true },
];

export const LOOP = `Then back to Train ${WEEKLY_GOAL} days a week, and to Measure every ${RETEST_EVERY} weeks.`;

/** The step for an address. Changing her equipment is part of Setup. */
export function stepAt(path: string): StepPath | null {
  if (path === "/equipment") return "/setup";
  return path in STEPS ? (path as StepPath) : null;
}
