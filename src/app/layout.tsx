import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Inhalt",
  description: "A studio agent for small video production houses. It keeps your record from the messages you already send.",
};

/** Fonts and the page frame only. The app shell lives in (app)/layout.tsx; public pages in (site). */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
