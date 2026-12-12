import Link from "next/link";
import { Mascot } from "@/components/mascot";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wordmark">
        <Mascot size="xs" decorative />
        <span className="wordmark-name">Inhalt</span>
      </div>
      <nav aria-label="Footer" className="site-footer-links">
        <Link href="/contact">Contact</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </nav>
      <p className="muted small">A prototype. The demo uses scripted messages and isn&apos;t connected to WhatsApp or email.</p>
    </footer>
  );
}
