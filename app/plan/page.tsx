import type { Metadata } from "next";
import { MembersOnly } from "../../components/members-only";
import { PlanScreen } from "../../components/plan-screen";

export const metadata: Metadata = { title: "Your plan | Shakti" };

export default function Page() {
  return <MembersOnly guests><PlanScreen /></MembersOnly>;
}
