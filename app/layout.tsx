import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shakti",
  description: "Get stronger at home with a chair, a counter and two water bottles.",
};

export const viewport: Viewport = { themeColor: "#fffafb" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="watermark">
          © 2026 Devi Kulkarni. Made for 8x&apos;s hiring review only.
        </footer>
      </body>
    </html>
  );
}
