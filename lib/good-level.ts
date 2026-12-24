// What a "good" level means on each part of the strength test, by age group.
// A mark to aim for, never a verdict. Needs a physiotherapist's review.

import type { Check } from "./strength-score";

export type Age = "under50" | "50s" | "60s" | "70plus";
type Marks = { [Area in keyof Check]: number };

export const AGES: { id: Age; name: string; women: string }[] = [
  { id: "under50", name: "Under 50", women: "women under 50" },
  { id: "50s", name: "50 to 59", women: "women in their 50s" },
  { id: "60s", name: "60 to 69", women: "women in their 60s" },
  { id: "70plus", name: "70 or over", women: "women of 70 and over" },
];

/**
 * Legs: average for women aged 51-60, 61-70 and 71 and over. Balance: average
 * for women by decade, but our test stops at 30 seconds. Pushing: our own goal.
 */
export const GOOD: Record<Age, Marks> = {
  under50: { legs: 18, push: 10, balance: 30 },
  "50s": { legs: 18, push: 10, balance: 30 },
  "60s": { legs: 16, push: 10, balance: 30 },
  "70plus": { legs: 14, push: 10, balance: 17 },
};

export const womenAged = (age: Age) => AGES.find(({ id }) => id === age)!.women;

export const SOURCES = [
  {
    part: "Legs",
    what: "The average for women in a 2021 study of 856 adults. It starts at 51, so under 50 uses the same mark.",
    link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7791746/",
  },
  {
    part: "Balance",
    what: "The average for women in a 2007 study. Our test stops at 30 seconds, and your hands stay near the counter.",
    link: "https://geriatrictoolkit.missouri.edu/balance/Normative_Values_for_the_Unipedal_Stance_Test_Springer-JGPT.pdf",
  },
  { part: "Pushing", what: "Our own first goal. We found no published average for wall push-ups.", link: null },
];
