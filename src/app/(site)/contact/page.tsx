import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export const metadata: Metadata = { title: "Contact · Inhalt" };

/** Placeholder: there is no inbox behind this prototype, so no form pretends to send. */
export default function ContactPage() {
  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <SiteNav />
      <main className="grow max-w-2xl mx-auto px-6 py-20 flex flex-col gap-4">
        <span className="badge badge-soft badge-secondary w-fit">Prototype</span>
        <h1 className="text-3xl font-semibold">Contact</h1>
        <p className="text-base-content/70">
          There is no inbox behind this page yet, so there is no form here that would pretend to send. Inhalt is a
          prototype built for a product discovery exercise.
        </p>
        <Link href="/" className="btn btn-sm w-fit">
          Back to home
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
