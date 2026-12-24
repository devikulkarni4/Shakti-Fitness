import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import type { ReactNode } from "react";
import { ReviewerBar } from "../components/reviewer-bar";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Shakti",
  description: "Get stronger at home with a chair, a counter and two water bottles.",
  openGraph: { title: "Shakti", description: "Guided strength training for women in midlife and beyond." },
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#fffafb" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={figtree.className}>
      <body>
        <div className="app">
          {children}
          <footer className="watermark">
            © 2026 Devi Kulkarni. Made for 8x&apos;s hiring review only.
          </footer>
        </div>
        <ReviewerBar />
      </body>
    </html>
  );
}
