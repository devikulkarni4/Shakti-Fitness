import type { Metadata } from "next";
import { PlanScreen } from "../../components/plan-screen";

export const metadata: Metadata = { title: "Your plan | Shakti" };

export default function Page() {
  return <PlanScreen />;
}
