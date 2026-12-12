"use client";

import Link from "next/link";
import { use } from "react";
import { StageBadge } from "@/components/agent-ui";
import { projectFinancials } from "@/lib/calc";
import { formatDate, formatMoney } from "@/lib/format";
import { useStore } from "@/lib/store";

const ASK_TONE: Record<string, string> = {
  done: "badge-success",
  pending: "badge-warning",
  "out of scope": "badge-ghost",
};

export default function MobileClientPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { db } = useStore();
  const anchor = db.projects.find((p) => p.id === slug);

  if (!anchor) {
    return (
      <div className="p-4">
        <Link href="/m/clients" className="text-xs text-base-content/50">
          ← Clients
        </Link>
        <p className="mt-3 text-sm">That client is gone. The demo may have been reset.</p>
      </div>
    );
  }

  const name = anchor.client.name;
  const projects = db.projects.filter((p) => p.client.name === name);
  const ids = projects.map((p) => p.id);
  const deliverables = db.deliverables.filter((d) => ids.includes(d.projectId));
  const asks = db.agent.asks.filter((a) => ids.includes(a.projectId));
  const money = projects.reduce(
    (acc, p) => {
      const f = projectFinancials(p, db.expenses);
      return { estimated: acc.estimated + f.estimated, actual: acc.actual + f.actual };
    },
    { estimated: 0, actual: 0 },
  );
  const left = money.estimated - money.actual;
  const live = deliverables.filter((d) => db.agent.stages[d.id] === "Live").length;

  return (
    <div className="p-4 flex flex-col gap-4">
      <div>
        <Link href="/m/clients" className="text-xs text-base-content/50">
          ← Clients
        </Link>
        <h1 className="text-lg font-semibold mt-1">{name}</h1>
        <p className="text-xs text-base-content/60">{anchor.client.contactName} is your contact</p>
      </div>

      <div className="card card-border card-sm bg-base-100">
        <div className="card-body gap-1">
          <p className="text-[11px] uppercase tracking-wide text-base-content/50">Where the money stands</p>
          <p className="text-2xl font-semibold">{formatMoney(money.actual)}</p>
          <p className="text-xs text-base-content/60">
            spent of {formatMoney(money.estimated)} ·{" "}
            {left >= 0 ? `${formatMoney(left)} left` : `${formatMoney(-left)} over`}
          </p>
          <p className="text-xs text-base-content/60">
            {live} of {deliverables.length} videos live
          </p>
        </div>
      </div>

      {asks.filter((a) => a.state === "pending").length > 0 && (
        <section>
          <p className="text-sm font-semibold mb-2">Waiting on them</p>
          <div className="flex flex-col gap-2">
            {asks
              .filter((a) => a.state === "pending")
              .map((ask) => (
                <div key={ask.id} className="card card-border card-sm bg-base-100">
                  <div className="card-body gap-1">
                    <p className="text-sm">{ask.text}</p>
                    <span className={`badge badge-xs badge-soft ${ASK_TONE[ask.state]} self-start`}>{ask.state}</span>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      <section>
        <p className="text-sm font-semibold mb-2">Videos</p>
        <div className="flex flex-col gap-2">
          {deliverables.map((d) => (
            <div key={d.id} className="card card-border card-sm bg-base-100">
              <div className="card-body gap-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{d.name}</p>
                  <StageBadge stage={db.agent.stages[d.id]} />
                </div>
                <p className="text-xs text-base-content/50">
                  Due {formatDate(d.dueDate)} · {d.status}
                  {d.revisions > 0 ? ` · ${d.revisions} revision${d.revisions === 1 ? "" : "s"}` : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-base-content/50">
        To change anything here, open the web app. Mobile shows the current state only.
      </p>
    </div>
  );
}
