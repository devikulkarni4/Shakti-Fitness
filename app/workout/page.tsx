import type { Metadata } from "next";
import { MembersOnly } from "../../components/members-only";
import { WorkoutScreen } from "../../components/workout-screen";

export const metadata: Metadata = { title: "Workout | Shakti" };

export default function WorkoutPage() {
  return <MembersOnly><WorkoutScreen /></MembersOnly>;
}
