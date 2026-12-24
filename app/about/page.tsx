import type { Metadata } from "next";
import { AboutScreen } from "../../components/about-screen";

export const metadata: Metadata = { title: "About you | Shakti" };

export default function Page() {
  return <AboutScreen />;
}
