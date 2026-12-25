import type { Metadata } from "next";
import { SetupScreen } from "../../components/equipment-picker";

export const metadata: Metadata = { title: "Setup | Shakti" };

export default function Page() {
  return <SetupScreen />;
}
