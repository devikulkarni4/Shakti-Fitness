import type { Metadata } from "next";
import { MembersOnly } from "../../components/members-only";
import { ProfileScreen } from "../../components/profile-screen";

export const metadata: Metadata = { title: "Profile | Shakti" };

export default function Page() {
  return <MembersOnly><ProfileScreen /></MembersOnly>;
}
