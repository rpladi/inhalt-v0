"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openDecisions } from "@/lib/agent";
import { useStore } from "@/lib/store";

const TABS = [
  { href: "/m", label: "Today" },
  { href: "/m/chat", label: "Chat" },
  { href: "/m/clients", label: "Clients" },
  { href: "/m/you", label: "You" },
];

export function MobileShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { db } = useStore();
  const needsYou = openDecisions(db).length;

  return (
    <div className="min-h-screen bg-base-200 flex justify-center">
      <div className="w-full max-w-[430px] bg-base-100 min-h-screen flex flex-col relative shadow-sm">
        <div className="flex-1 overflow-y-auto pb-24">{children}</div>
        <nav className="dock dock-sm bg-base-100 border-t border-base-300 max-w-[430px] mx-auto">
          {TABS.map((tab) => {
            const active = tab.href === "/m" ? path === "/m" : path.startsWith(tab.href);
            return (
              <Link key={tab.href} href={tab.href} className={active ? "dock-active" : ""}>
                {tab.label === "Today" && needsYou > 0 ? (
                  <span className="indicator">
                    <span className="indicator-item badge badge-xs badge-primary">{needsYou}</span>
                    <span className="dock-label">{tab.label}</span>
                  </span>
                ) : (
                  <span className="dock-label">{tab.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <Link href="/home" className="btn btn-xs btn-ghost absolute top-2 right-2 opacity-60">
          Web app
        </Link>
      </div>
    </div>
  );
}
