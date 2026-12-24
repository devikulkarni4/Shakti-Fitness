import type { Metadata } from "next";
import { PlansScreen } from "../../components/plans-screen";

export const metadata: Metadata = { title: "Free and Plus | Shakti" };

export default function PlansPage() {
  return <PlansScreen />;
}
