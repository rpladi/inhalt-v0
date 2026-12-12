import Link from "next/link";
import { Mascot } from "@/components/mascot";

export function SiteNav() {
  return (
    <header className="site-nav">
      <Link href="/" className="wordmark" aria-label="Inhalt home">
        <Mascot size="sm" decorative />
        <span className="wordmark-name">Inhalt</span>
      </Link>
      <nav aria-label="Site" className="site-links">
        <Link href="/#how">How it works</Link>
        <Link href="/#trust">What it never does alone</Link>
      </nav>
      <Link href="/signin" className="btn btn-dark btn-sm">
        Open the demo
      </Link>
    </header>
  );
}
