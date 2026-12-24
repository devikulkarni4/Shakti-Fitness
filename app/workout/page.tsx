import type { Metadata } from "next";
import { WorkoutScreen } from "../../components/workout-screen";

export const metadata: Metadata = { title: "Workout | Shakti" };

export default function WorkoutPage() {
  return <WorkoutScreen />;
}
