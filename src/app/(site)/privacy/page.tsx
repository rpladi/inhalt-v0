import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export const metadata: Metadata = { title: "Privacy · Inhalt" };

/** What the prototype actually does with data. No policy is invented beyond that. */
export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <SiteNav />
      <main className="grow max-w-2xl mx-auto px-6 py-20 flex flex-col gap-4">
        <span className="badge badge-soft badge-secondary w-fit">Prototype</span>
        <h1 className="text-3xl font-semibold">Privacy</h1>
        <p className="text-base-content/70">
          A privacy policy will be published here before anything launches. For this prototype, what matters is what it
          does today:
        </p>
        <ul className="flex flex-col gap-2">
          {[
            "No account, no sign-in, and no server. Nothing you do here is sent anywhere.",
            "The demo studio is stored in your browser's local storage and nowhere else.",
            "No WhatsApp group, inbox, bank account or bill is connected. Every message and amount is scripted.",
            "No model is called. The agent's replies are written into the demo, not generated.",
            "Clearing site data, or the reset button in Settings, removes everything.",
          ].map((line) => (
            <li key={line} className="text-sm text-base-content/70 pl-4 border-l-2 border-primary/40">
              {line}
            </li>
          ))}
        </ul>
        <p className="text-sm text-base-content/60">
          The product it describes would read a studio&rsquo;s own messages. How that would be handled, stored and
          deleted is an open question, not a claim this page makes.
        </p>
        <Link href="/" className="btn btn-sm w-fit">
          Back to home
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
