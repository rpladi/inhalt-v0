import Link from "next/link";
import { Mascot } from "@/components/mascot";

/** Public navigation. How it works, What it does and Pricing are sections of the landing page. */
export function SiteNav() {
  return (
    <div className="navbar bg-base-100 border-b border-base-300 px-4 lg:px-8">
      <div className="flex-1">
        <Link href="/" className="flex items-center gap-2" aria-label="Inhalt home">
          <Mascot size={30} />
          <span className="font-semibold text-lg tracking-tight">Inhalt</span>
        </Link>
      </div>
      <nav aria-label="Site" className="hidden md:flex items-center gap-1 mr-2">
        <Link href="/#how" className="btn btn-ghost btn-sm">How it works</Link>
        <Link href="/#does" className="btn btn-ghost btn-sm">What it does</Link>
        <Link href="/#screens" className="btn btn-ghost btn-sm">Screens</Link>
        <Link href="/#pricing" className="btn btn-ghost btn-sm">Pricing</Link>
      </nav>
      <div className="flex items-center gap-2">
        <Link href="/signin" className="btn btn-ghost btn-sm">Sign in</Link>
        <Link href="/signin?start=1" className="btn btn-primary btn-sm">Open the demo studio</Link>
      </div>
    </div>
  );
}
