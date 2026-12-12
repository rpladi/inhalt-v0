import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/mascot";

export const metadata: Metadata = { title: "Open the demo · Inhalt" };

/**
 * Demo entry. The prototype has no accounts, so there is no email or password to collect:
 * a form that pretends to check credentials would mislead. One button opens the demo studio.
 */
export default function SignInPage() {
  return (
    <main className="signin">
      <div className="signin-card card">
        <Mascot state="idle" size="lg" decorative />
        <h1>Open the demo studio</h1>
        <p className="muted">
          This prototype has no accounts. You&apos;ll be Aarav Mehta, who runs FrameWorks Studio in Mumbai: 9 crew, 6 clients, and Urban
          Plant&apos;s December videos in progress.
        </p>
        <Link href="/home" className="btn btn-primary btn-lg btn-block">
          Open FrameWorks Studio
        </Link>
        <p className="muted small">Changes are saved in this browser only. You can reset the demo from Settings.</p>
        <Link href="/" className="small">
          Back to the website
        </Link>
      </div>
    </main>
  );
}
