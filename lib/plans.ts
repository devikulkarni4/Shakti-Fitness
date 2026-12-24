// What Shakti Plus costs, and exactly when she would pay. The payment itself
// is a demo.

export type PaidPlan = "twelveWeeks" | "monthly";
export type Plan = "free" | PaidPlan;

/** Strength work on two days a week is the common public health advice. */
export const WEEKLY_GOAL = 2;

export const TRIAL_DAYS = 7;
/** The standard workout is free with no limit. Her first check stays open until her first workout. */
export function freeLimits({ plan, workoutsDone, hasScore }: { plan: Plan; workoutsDone: number; hasScore: boolean }) {
  return { recheckUsed: plan === "free" && hasScore && workoutsDone > 0 };
}

const REMINDER_DAYS_BEFORE = 2;

export const PLANS: Record<PaidPlan, { name: string; price: string; every: string; trial: boolean }> = {
  twelveWeeks: { name: "12 weeks", price: "$24.99", every: "every 12 weeks", trial: true },
  monthly: { name: "Monthly", price: "$14.99", every: "every month", trial: false },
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

/** What she pays today, and what happens next, in dates she can check. */
export function paymentDates(plan: PaidPlan, today: Date) {
  const { price, trial } = PLANS[plan];
  if (!trial) return { dueToday: price, firstPayment: null, reminder: null, openUntil: showDate(monthAfter(today)) };
  const firstPayment = showDate(daysAfter(today, TRIAL_DAYS));
  return {
    dueToday: "$0.00",
    firstPayment,
    reminder: showDate(daysAfter(today, TRIAL_DAYS - REMINDER_DAYS_BEFORE)),
    /** If she cancels, Plus stays open until this day. */
    openUntil: firstPayment,
  };
}
