import type { Metadata } from "next";
import { WorkoutScreen } from "../../components/workout-screen";
import { equipmentFrom } from "../../lib/equipment";

export const metadata: Metadata = { title: "Workout | Shakti" };

export default async function WorkoutPage({ searchParams }: PageProps<"/workout">) {
  const { equipment } = await searchParams;
  return <WorkoutScreen equipment={equipmentFrom(equipment)} />;
}
