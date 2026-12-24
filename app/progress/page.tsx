import type { Metadata } from "next";
import { ProgressScreen } from "../../components/progress-screen";

export const metadata: Metadata = { title: "Progress | Shakti" };

export default function ProgressPage() {
  return <ProgressScreen />;
}
