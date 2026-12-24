import type { Metadata } from "next";
import { ExploreScreen } from "../../components/explore-screen";

export const metadata: Metadata = { title: "Workouts and moves | Shakti" };

export default function Page() {
  return <ExploreScreen />;
}
