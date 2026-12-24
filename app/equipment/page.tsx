import type { Metadata } from "next";
import { MembersOnly } from "../../components/members-only";
import { EquipmentPicker } from "../../components/equipment-picker";

export const metadata: Metadata = { title: "Equipment | Shakti" };

export default function EquipmentPage() {
  return <MembersOnly><EquipmentPicker /></MembersOnly>;
}
