// What Shakti Plus costs, and exactly when she would pay. The payment itself
// is a demo.

export type PaidPlan = "twelveWeeks" | "monthly";
export type Plan = "free" | PaidPlan;

/** Strength work on two days a week is the common public health advice. */
export const WEEKLY_GOAL = 2;

/** The standard workout is free with no limit. Her first check stays open until her first workout. */
export function freeLimits({ plan, workoutsDone, hasScore }: { plan: Plan; workoutsDone: number; hasScore: boolean }) {
  return { recheckUsed: plan === "free" && hasScore && workoutsDone > 0 };
}

const REMINDER_DAYS_BEFORE = 2;

export const PLANS: Record<PaidPlan, { name: string; price: string; every: string }> = {
  twelveWeeks: { name: "12 weeks", price: "$24.99", every: "every 12 weeks" },
  monthly: { name: "Monthly", price: "$14.99", every: "every month" },
};

const showDate = (date: Date) => date.toLocaleDateString("en-US", { month: "long", day: "numeric" });

function daysAfter(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** The same day next month, or that month's last day. */
function monthAfter(date: Date) {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 2, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + 1, Math.min(date.getDate(), lastDay));
}

/** When the plan renews, and when we remind her, in dates she can check. She pays the price today. */
export function paymentDates(plan: PaidPlan, today: Date) {
  const renews = plan === "monthly" ? monthAfter(today) : daysAfter(today, 12 * 7);
  return { renews: showDate(renews), reminder: showDate(daysAfter(renews, -REMINDER_DAYS_BEFORE)) };
}
