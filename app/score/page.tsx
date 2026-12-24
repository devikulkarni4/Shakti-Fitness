import type { Metadata } from "next";
import { ScoreScreen } from "../../components/score-screen";

export const metadata: Metadata = { title: "Your score | Shakti" };

export default function ScorePage() {
  return <ScoreScreen />;
}
