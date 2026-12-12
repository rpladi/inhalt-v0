import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mascot } from "@/components/mascot";

export const metadata: Metadata = { title: "Sign in · Inhalt" };

/**
 * Demo sign-in. The prototype has no accounts, so there is no email or password to collect:
 * a form that pretends to check credentials would mislead. One button opens the demo studio.
 */
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ start?: string }> }) {
  const starting = (await searchParams).start !== undefined;

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-base-100">
      <aside className="relative hidden lg:block">
        <Image src="/hero.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-neutral/60" aria-hidden="true" />
        <div className="absolute bottom-10 left-10 right-10 text-neutral-content">
          <p className="text-sm opacity-80">Inhalt</p>
          <p className="text-2xl font-semibold mt-1">
            Your studio&rsquo;s record, kept from the messages you already send.
          </p>
        </div>
      </aside>

      <main className="flex flex-col justify-center gap-6 p-8 lg:p-16">
        <Link href="/" className="flex items-center gap-2 w-fit" aria-label="Inhalt home">
          <Mascot size={32} />
          <span className="font-semibold text-lg">Inhalt</span>
        </Link>

        <div className="flex flex-col gap-3 max-w-md">
          <h1 className="text-3xl font-semibold">
            {starting ? "Start with the demo studio" : "Sign in to your studio"}
          </h1>
          <p className="text-base-content/70">
            This prototype has no accounts. Open Chaukhat Studio, a demo studio with six clients, nine people and a scripted
            day, and try every screen on the web and on the phone.
          </p>
          <div className="flex flex-wrap gap-3 mt-2">
            <Link href="/home" className="btn btn-primary">
              Open the demo studio
            </Link>
            <Link href="/m" className="btn btn-ghost">
              Open the phone view
            </Link>
          </div>
          <div className="alert alert-soft mt-4">
            <span className="text-sm">
              Everything in the demo lives in your browser only. Clearing site data resets it, and Settings has a reset
              button.
            </span>
          </div>
          <Link href="/" className="link link-hover text-sm mt-2">
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
