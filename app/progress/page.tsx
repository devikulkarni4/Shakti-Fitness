import type { Metadata } from "next";
import { MembersOnly } from "../../components/members-only";
import { ProgressScreen } from "../../components/progress-screen";

export const metadata: Metadata = { title: "Progress | Shakti" };

export default function ProgressPage() {
  return <MembersOnly><ProgressScreen /></MembersOnly>;
}
