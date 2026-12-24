import type { Metadata } from "next";
import { ExploreScreen } from "../../components/explore-screen";
import { ROUTINE_IDS } from "../../lib/routines";

export const metadata: Metadata = { title: "Workouts and moves | Shakti" };

/** Home links straight to one workout with ?show=kitchen. */
export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams;
  return <ExploreScreen show={ROUTINE_IDS.find((id) => id === show)} />;
}
