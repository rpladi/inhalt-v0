"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Mascot } from "./mascot";
import { useStore } from "@/lib/store";
import { PITCH_PATH, SCENARIO, openDecisions, waitingDrafts } from "@/lib/agent";

const NAV = [
  { href: "/home", label: "Home" },
  { href: "/clients", label: "Clients" },
  { href: "/projects", label: "Projects" },
  { href: "/work", label: "Work" },
  { href: "/schedule", label: "Schedule" },
  { href: "/resources", label: "Resources and gear" },
  { href: "/money", label: "Money" },
  { href: "/drafts", label: "Drafts" },
  { href: "/brain", label: "Studio brain" },
  { href: "/agents", label: "Agents" },
  { href: "/activity", label: "Activity" },
  { href: "/trust", label: "Privacy and trust" },
  { href: "/settings", label: "Settings" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { db } = useStore();
  const needsYou = openDecisions(db).length;
  const drafts = waitingDrafts(db).length;

  return (
    <div className="drawer lg:drawer-open">
      <input id="inhalt-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col min-h-screen bg-base-200/50">
        <div className="navbar bg-base-100 border-b border-base-300 lg:hidden">
          <div className="flex-none">
            <label htmlFor="inhalt-drawer" className="btn btn-square btn-ghost" aria-label="Open the menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              </svg>
            </label>
          </div>
          <div className="flex-1 font-bold">Inhalt</div>
          <PhoneLink />
        </div>
        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full">{children}</main>
      </div>
      <div className="drawer-side z-40">
        <label htmlFor="inhalt-drawer" aria-label="Close the menu" className="drawer-overlay" />
        <aside className="bg-base-100 border-r border-base-300 w-60 min-h-full flex flex-col">
          <Link href="/home" className="flex items-center gap-2 px-4 py-4">
            <Mascot size={26} />
            <span className="font-bold text-lg">Inhalt</span>
          </Link>
          <ul className="menu w-full grow gap-0.5 px-2">
            {NAV.map((item) => {
              const active = path === item.href || path.startsWith(`${item.href}/`);
              const badge =
                item.href === "/home" && needsYou > 0 ? needsYou : item.href === "/drafts" && drafts > 0 ? drafts : null;
              return (
                <li key={item.href}>
                  <Link href={item.href} className={active ? "menu-active" : ""} aria-current={active ? "page" : undefined}>
                    <span className="grow">{item.label}</span>
                    {badge !== null && <span className="badge badge-sm badge-primary">{badge}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="p-3 border-t border-base-300 flex flex-col gap-2">
            <PhoneLink wide />
            <DemoControls />
          </div>
        </aside>
      </div>
    </div>
  );
}

function PhoneLink({ wide }: { wide?: boolean }) {
  return (
    <Link href="/m" className={`btn btn-sm btn-ghost ${wide ? "btn-block justify-start" : ""}`}>
      Phone view
    </Link>
  );
}

/** Plays the scripted month. Every message is labelled as simulated. */
export function DemoControls() {
  const { db, playBeat, playNext, resetAgent } = useStore();
  const [open, setOpen] = useState(false);
  const played = db.agent.played;
  return (
    <div className="collapse collapse-arrow bg-base-200 rounded-box">
      <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} aria-label="Demo controls" />
      <div className="collapse-title text-sm font-semibold py-2 min-h-0">Demo controls</div>
      <div className="collapse-content text-xs">
        <p className="text-base-content/60 mb-2">
          Scripted messages. Nothing is connected to WhatsApp, Gmail or a bank.
        </p>
        <div className="flex gap-1 mb-2">
          <button type="button" className="btn btn-xs btn-primary grow" onClick={playNext}>
            Play next
          </button>
          <button type="button" className="btn btn-xs" onClick={resetAgent}>
            Reset
          </button>
        </div>
        <button
          type="button"
          className="btn btn-xs btn-block mb-2"
          onClick={() => PITCH_PATH.forEach((n) => playBeat(n))}
        >
          Play the 6-beat pitch path
        </button>
        <ol className="flex flex-col gap-1">
          {SCENARIO.map((beat) => (
            <li key={beat.n}>
              <button
                type="button"
                className={`btn btn-ghost btn-xs justify-start w-full h-auto py-1 text-left normal-case ${
                  beat.n <= played ? "opacity-50" : ""
                }`}
                onClick={() => playBeat(beat.n)}
              >
                <span className="font-mono">{beat.n}</span>
                <span className="grow whitespace-normal">{beat.title}</span>
                {beat.pitch && <span className="badge badge-xs badge-primary badge-soft">pitch</span>}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
