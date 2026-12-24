import type { Metadata } from "next";
import { StrengthCheck } from "../../components/strength-check";

export const metadata: Metadata = { title: "Strength test | Shakti" };

export default function CheckPage() {
  return <StrengthCheck />;
}
