import type { Metadata } from "next";
import { GiftScreen } from "../../components/gift-screen";

export const metadata: Metadata = { title: "Give Shakti | Shakti" };

export default function Page() {
  return <GiftScreen />;
}
