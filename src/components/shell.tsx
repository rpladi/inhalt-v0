"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Activity, Brain, Briefcase, Clapperboard, Home, IndianRupee, MoreHorizontal, RotateCcw, Send, Settings, X } from "lucide-react";
import { nextScenarioItem } from "@/lib/agent";
import { useStore } from "@/lib/store";
import { Mascot } from "./mascot";
import { AskInhalt } from "./ask";
import { ChannelIcon, CHANNEL } from "./ui";

const NAV = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/clients", label: "Clients", icon: Briefcase },
  { href: "/work", label: "Work", icon: Clapperboard },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/brain", label: "Inhalt Brain", icon: Brain },
  { href: "/money", label: "Money", icon: IndianRupee },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE = [NAV[0], NAV[2], NAV[1], NAV[5], { href: "/more", label: "More", icon: MoreHorizontal }];

function active(path: string, href: string) {
  if (href === "/more") return ["/more", "/activity", "/brain", "/settings"].some((h) => path.startsWith(h));
  return path === href || path.startsWith(`${href}/`);
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <Mascot size="sm" decorative />
      <span>
        <span className="wordmark-name">Inhalt</span>
        <span className="wordmark-studio">FrameWorks Studio</span>
      </span>
    </span>
  );
}

export function Sidebar() {
  const path = usePathname();
  const { db } = useStore();
  const open = db.decisions.filter((d) => d.status === "open").length;
  return (
    <aside className="sidebar">
      <Link href="/home" className="sidebar-brand" aria-label="Inhalt home">
        <Wordmark />
      </Link>
      <nav aria-label="Main" className="sidebar-nav">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="nav-link" aria-current={active(path, href) ? "page" : undefined}>
            <span className="nav-icon">
              <Icon size={16} strokeWidth={2} aria-hidden="true" />
            </span>
            {label}
            {href === "/home" && open > 0 && <span className="nav-badge" aria-label={`${open} need you`}>{open}</span>}
          </Link>
        ))}
      </nav>
      <div className="sidebar-foot">
        <div className="muted small">Aarav Mehta, owner</div>
      </div>
    </aside>
  );
}

export function MobileBar() {
  const path = usePathname();
  return (
    <nav className="mobile-bar" aria-label="Main">
      {MOBILE.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className="mobile-link" aria-current={active(path, href) ? "page" : undefined}>
          <Icon size={20} strokeWidth={2} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function MobileTop() {
  return (
    <header className="mobile-top">
      <Link href="/home" aria-label="Inhalt home">
        <Wordmark />
      </Link>
    </header>
  );
}

/** Inhalt's persistent presence: the compact mascot, its status, Ask Inhalt and the demo inbox. */
export function AgentDock() {
  const { db, mascot, status, ui, sendNext, resetDemo } = useStore();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"ask" | "demo">("demo");
  const next = nextScenarioItem(db);
  const left = db.inbox.filter((i) => i.status === "upcoming").length;

  return (
    <div className={`dock ${open ? "open" : ""}`}>
      {open && (
        <section className="dock-panel" aria-label="Inhalt">
          <div className="dock-panel-head">
            <div className="tabs small" role="tablist" aria-label="Inhalt panel">
              <button type="button" role="tab" className="tab" aria-selected={tab === "demo"} onClick={() => setTab("demo")}>
                Demo inbox
              </button>
              <button type="button" role="tab" className="tab" aria-selected={tab === "ask"} onClick={() => setTab("ask")}>
                Ask Inhalt
              </button>
            </div>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => setOpen(false)}>
              <X size={16} />
            </button>
          </div>
          {tab === "ask" ? (
            <AskInhalt />
          ) : (
            <div className="demo">
              <p className="demo-note">
                This prototype isn&apos;t connected to WhatsApp or email. These scripted messages stand in for them, so you can watch what Inhalt does with each one.
              </p>
              {ui.busy ? (
                <div className="demo-next row">
                  <Mascot state={mascot} size="sm" decorative />
                  <span className="strong">{ui.busy.label}…</span>
                </div>
              ) : next ? (
                <div className="demo-next">
                  <div className="demo-next-head">
                    <ChannelIcon channel={next.channel} />
                    <span>
                      Next: {CHANNEL[next.channel].label} from {next.from.split(" (")[0]}
                    </span>
                  </div>
                  <p className="demo-next-text">{next.text}</p>
                  <button type="button" className="btn btn-primary btn-block" onClick={() => void sendNext()}>
                    <Send size={15} aria-hidden="true" /> Send this message
                  </button>
                  <div className="muted small">{left} scripted {left === 1 ? "message" : "messages"} left</div>
                </div>
              ) : (
                <p className="muted">That&apos;s the whole story. Prepare Urban Plant&apos;s statement from Money, or reset to play it again.</p>
              )}
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetDemo}>
                <RotateCcw size={14} aria-hidden="true" /> Reset demo
              </button>
            </div>
          )}
        </section>
      )}
      <button type="button" className="dock-pill" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Mascot state={mascot} size="sm" decorative />
        <span className="dock-status" aria-live="polite">
          {status}
        </span>
      </button>
    </div>
  );
}
