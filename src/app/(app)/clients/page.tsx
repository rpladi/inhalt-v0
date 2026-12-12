"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { clientHealth } from "@/components/client-bits";
import { Avatar, PageHeader, Pill } from "@/components/ui";
import { clientsOf } from "@/lib/agent";
import { projectFinancials } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function ClientsPage() {
  const { db } = useStore();
  const clients = clientsOf(db).sort(
    (a, b) => Number(a.projects.every((p) => p.status === "Delivered")) - Number(b.projects.every((p) => p.status === "Delivered")),
  );
  return (
    <div className="page">
      <PageHeader title="Clients" sub="Each brand you work for, what you've promised them and how the month is going." />
      <div className="client-list">
        {clients.map((c) => {
          const health = clientHealth(db, c);
          const ids = c.projects.map((p) => p.id);
          const vids = db.deliverables.filter((d) => ids.includes(d.projectId));
          const delivered = vids.filter((d) => d.status === "Delivered").length;
          const fee = c.projects.reduce((s, p) => s + p.contractValue, 0);
          const spent = c.projects.reduce((s, p) => s + projectFinancials(p, db.expenses).actual, 0);
          return (
            <Link key={c.slug} href={`/clients/${c.slug}`} className="client-row card">
              <Avatar name={c.name} size={40} />
              <div className="client-main">
                <div className="client-name">{c.name}</div>
                <div className="muted small">
                  {c.contactName}. {c.projects.length} {c.projects.length === 1 ? "engagement" : "engagements"}
                </div>
              </div>
              <div className="client-stat">
                <div className="client-stat-value">
                  {delivered}/{vids.length}
                </div>
                <div className="muted small">delivered</div>
              </div>
              <div className="client-stat hide-sm">
                <div className="client-stat-value">{formatMoney(fee)}</div>
                <div className="muted small">{formatMoney(spent)} spent</div>
              </div>
              <Pill tone={health.tone}>{health.text}</Pill>
              <ChevronRight size={18} className="muted" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
