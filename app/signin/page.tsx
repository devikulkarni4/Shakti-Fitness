import type { Metadata } from "next";
import { SignInScreen } from "../../components/sign-in-screen";

export const metadata: Metadata = { title: "Log in | Shakti" };

export default function Page() {
  return <SignInScreen />;
}
