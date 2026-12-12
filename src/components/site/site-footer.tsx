import Link from "next/link";
import { Mascot } from "@/components/mascot";

export function SiteFooter() {
  return (
    <footer className="footer sm:footer-horizontal bg-base-200 text-base-content p-8 lg:px-12 border-t border-base-300">
      <aside className="max-w-sm">
        <div className="flex items-center gap-2">
          <Mascot size={28} />
          <span className="font-semibold">Inhalt</span>
        </div>
        <p className="text-sm text-base-content/60">
          The studio agent that keeps the record from the messages you already send.
        </p>
        <p className="text-xs text-base-content/50">
          A prototype. Every message, bill and bank line in it is simulated. Hero photo by{" "}
          <a className="link" href="https://unsplash.com/@jakobowens1" target="_blank" rel="noreferrer">
            Jakob Owens
          </a>{" "}
          on Unsplash.
        </p>
      </aside>
      <nav>
        <h6 className="footer-title">Product</h6>
        <Link href="/#how" className="link link-hover">How it works</Link>
        <Link href="/#does" className="link link-hover">What it does</Link>
        <Link href="/#screens" className="link link-hover">Screens</Link>
        <Link href="/#pricing" className="link link-hover">Pricing</Link>
      </nav>
      <nav>
        <h6 className="footer-title">Try it</h6>
        <Link href="/signin?start=1" className="link link-hover">Demo studio</Link>
        <Link href="/home" className="link link-hover">Web app</Link>
        <Link href="/m" className="link link-hover">Phone view</Link>
      </nav>
      <nav>
        <h6 className="footer-title">More</h6>
        <Link href="/contact" className="link link-hover">Contact</Link>
        <Link href="/privacy" className="link link-hover">Privacy</Link>
        <Link href="/terms" className="link link-hover">Terms</Link>
      </nav>
    </footer>
  );
}
