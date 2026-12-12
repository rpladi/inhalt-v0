"use client";

import Link from "next/link";
import { Activity, Brain, ChevronRight, Settings } from "lucide-react";
import { PageHeader } from "@/components/ui";

const LINKS = [
  { href: "/activity", label: "Activity", sub: "What Inhalt did and why", icon: Activity },
  { href: "/brain", label: "Inhalt Brain", sub: "What it remembers, and corrections", icon: Brain },
  { href: "/settings", label: "Settings", sub: "Sources, autonomy, notifications", icon: Settings },
];

export default function MorePage() {
  return (
    <div className="page narrow">
      <PageHeader title="More" />
      <div className="stack">
        {LINKS.map(({ href, label, sub, icon: Icon }) => (
          <Link key={href} href={href} className="card pad more-link">
            <Icon size={20} aria-hidden="true" />
            <span>
              <span className="strong">{label}</span>
              <span className="muted small">{sub}</span>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}
