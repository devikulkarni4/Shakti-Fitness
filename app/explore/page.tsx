import type { Metadata } from "next";
import { MembersOnly } from "../../components/members-only";
import { ExploreScreen } from "../../components/explore-screen";

export const metadata: Metadata = { title: "Workouts | Shakti" };

export default function Page() {
  return <MembersOnly><ExploreScreen /></MembersOnly>;
}
