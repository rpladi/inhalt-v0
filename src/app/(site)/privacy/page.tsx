import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export const metadata: Metadata = { title: "Privacy · Inhalt" };

/** Placeholder: no content exists yet, and none is invented. */
export default function PrivacyPage() {
  return (
    <div className="site">
      <SiteNav />
      <main className="site-section site-placeholder">
        <div className="muted small">Coming soon</div>
        <h1>Privacy</h1>
        <p className="muted">The privacy policy will be published here before launch. This prototype stores its demo data only in your browser.</p>
        <Link href="/" className="btn btn-outline">Back to home</Link>
      </main>
      <SiteFooter />
    </div>
  );
}
