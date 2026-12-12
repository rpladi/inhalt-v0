import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export const metadata: Metadata = { title: "Terms · Inhalt" };

/** Placeholder: no terms exist yet, and none are invented. */
export default function TermsPage() {
  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <SiteNav />
      <main className="grow max-w-2xl mx-auto px-6 py-20 flex flex-col gap-4">
        <span className="badge badge-soft badge-secondary w-fit">Prototype</span>
        <h1 className="text-3xl font-semibold">Terms</h1>
        <p className="text-base-content/70">
          Terms of service will be published here before launch. Inhalt is a prototype: there is nothing to buy, no
          account to hold and no service being provided.
        </p>
        <Link href="/" className="btn btn-sm w-fit">
          Back to home
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
