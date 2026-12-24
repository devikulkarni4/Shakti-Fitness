import type { Metadata } from "next";
import { HealthCheck } from "../../components/health-check";

export const metadata: Metadata = { title: "Health check | Shakti" };

export default function HealthPage() {
  return <HealthCheck />;
}
