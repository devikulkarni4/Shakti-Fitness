// What Shakti Plus costs, and exactly when she would pay. The payment itself
// is a demo.

export type PaidPlan = "twelveWeeks" | "monthly";
export type Plan = "free" | PaidPlan;

/** Strength work on two days a week is the common public health advice. */
export const WEEKLY_GOAL = 2;
export const FREE_WORKOUTS_A_WEEK = 2;

export const TRIAL_DAYS = 7;
/** What a free user has used up. Her first check stays open until her first workout. */
export function freeLimits({ plan, workoutsDone, hasScore }: { plan: Plan; workoutsDone: number; hasScore: boolean }) {
  const free = plan === "free";
  return {
    workoutsUsed: free && workoutsDone >= FREE_WORKOUTS_A_WEEK,
    recheckUsed: free && hasScore && workoutsDone > 0,
  };
}

const REMINDER_DAYS_BEFORE = 2;

export const PLANS: Record<PaidPlan, { name: string; price: string; every: string; trial: boolean }> = {
  twelveWeeks: { name: "12 weeks", price: "$24.99", every: "every 12 weeks", trial: true },
  monthly: { name: "Monthly", price: "$9.99", every: "every month", trial: false },
};

const showDate = (date: Date) => date.toLocaleDateString("en-US", { month: "long", day: "numeric" });

function daysAfter(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** What she pays today, and what happens next, in dates she can check. */
export function paymentDates(plan: PaidPlan, today: Date) {
  const { price, trial } = PLANS[plan];
  if (!trial) return { dueToday: price, firstPayment: null, reminder: null };
  return {
    dueToday: "$0.00",
    firstPayment: showDate(daysAfter(today, TRIAL_DAYS)),
    reminder: showDate(daysAfter(today, TRIAL_DAYS - REMINDER_DAYS_BEFORE)),
  };
}
