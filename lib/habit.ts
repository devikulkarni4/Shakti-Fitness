// Which days she worked out. Nothing is kept once she closes the tab.

/** Workout days in a made-up month, counted back from today. Labeled a sample on screen. */
const SAMPLE_DAYS_AGO = [1, 4, 8, 11, 17, 22, 25];

export const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
const daysFrom = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const sampleDays = (today: Date) => SAMPLE_DAYS_AGO.map((ago) => dayKey(daysFrom(today, -ago)));

/** Whole weeks from Monday to Sunday, ending with this one. */
export function weeksUpTo(today: Date, count: number): Date[][] {
  const monday = daysFrom(today, -((today.getDay() + 6) % 7));
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => daysFrom(monday, (week - count + 1) * 7 + day)));
}
