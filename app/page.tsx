import type { Viewport } from "next";
import { WelcomeScreen } from "../components/welcome-screen";

/** Carries the pink at the top of the page into the phone's status bar. */
export const viewport: Viewport = { themeColor: "#f6d3dc" };

export default function Welcome() {
  return <WelcomeScreen />;
}
