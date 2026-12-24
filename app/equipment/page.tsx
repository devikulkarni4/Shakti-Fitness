import type { Metadata } from "next";
import { EquipmentPicker } from "../../components/equipment-picker";

export const metadata: Metadata = { title: "Equipment | Shakti" };

export default function EquipmentPage() {
  return <EquipmentPicker />;
}
