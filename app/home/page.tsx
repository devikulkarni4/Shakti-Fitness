import type { Metadata } from "next";
import { MembersOnly } from "../../components/members-only";
import { HomeScreen } from "../../components/home-screen";

export const metadata: Metadata = { title: "Home | Shakti" };

export default function HomePage() {
  return <MembersOnly><HomeScreen /></MembersOnly>;
}
