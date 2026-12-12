import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
// Slate type: codes, dates, counters and eyebrow labels, the way a clapperboard or timecode reads.
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "Inhalt · Your studio's record, kept by itself",
  description: "An agent that keeps a small video studio's record from the messages it already sends: briefs, video stages, expenses and the month-end statement.",
};

/** Fonts and the page frame only. The app shell lives in (app)/layout.tsx; public pages in (site). */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
