"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHead } from "@/components/ui";
import { projectFinancials, projectProgress } from "@/lib/calc";
import { formatMoney, formatPercent } from "@/lib/format";
import { openDecisions } from "@/lib/agent";
import { useStore } from "@/lib/store";

export default function ClientsPage() {
  const { db } = useStore();
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState<"all" | "needs" | "risk">("all");
  const decisions = openDecisions(db);

  const byClient = new Map<string, typeof db.projects>();
  db.projects.forEach((p) => {
    const list = byClient.get(p.client.name) ?? [];
    list.push(p);
    byClient.set(p.client.name, list);
  });

  const rows = [...byClient.entries()]
    .map(([name, projects]) => {
      const expenses = db.expenses.filter((e) => projects.some((p) => p.id === e.projectId));
      const money = projects.reduce(
        (acc, p) => {
          const f = projectFinancials(p, db.expenses);
          return { contract: acc.contract + f.contract, actual: acc.actual + f.actual, estimated: acc.estimated + f.estimated };
        },
        { contract: 0, actual: 0, estimated: 0 },
      );
      const deliverables = db.deliverables.filter((d) => projects.some((p) => p.id === d.projectId));
      const progress = projectProgress(projects[0].id, db.deliverables);
      const needs = decisions.filter((d) => projects.some((p) => p.id === d.projectId)).length;
      const used = money.estimated === 0 ? 0 : money.actual / money.estimated;
      const asks = db.agent.asks.filter((a) => projects.some((p) => p.id === a.projectId));
      return { name, projects, money, deliverables, progress, needs, used, expenses, asks };
    })
    .filter((row) => row.name.toLowerCase().includes(query.toLowerCase()))
    .filter((row) => (only === "needs" ? row.needs > 0 : only === "risk" ? row.used >= 0.9 : true))
    .sort((a, b) => b.needs - a.needs || b.used - a.used);

  return (
    <>
      <PageHead title="Clients" lead="Every client Inhalt built from a brief. Nothing here was typed in." >
        <Link href="/projects/new" className="btn btn-sm">
          New project
        </Link>
      </PageHead>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="search"
          className="input input-sm w-56"
          placeholder="Search clients"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search clients"
        />
        <div className="join">
          {(["all", "needs", "risk"] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm join-item ${only === key ? "btn-active" : ""}`}
              onClick={() => setOnly(key)}
            >
              {key === "all" ? "All" : key === "needs" ? "Needs you" : "At risk"}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto card card-border bg-base-100">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Client</th>
              <th>Projects</th>
              <th>Fee</th>
              <th>Spent</th>
              <th>Used</th>
              <th>Videos</th>
              <th>Promises and asks</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <td className="font-medium">
                  {row.needs > 0 && <span className="status status-warning mr-2" aria-label="Needs you" />}
                  {row.name}
                </td>
                <td className="text-base-content/70">{row.projects.length}</td>
                <td>{formatMoney(row.money.contract)}</td>
                <td>{formatMoney(row.money.actual)}</td>
                <td className={row.used >= 0.9 ? "text-warning font-medium" : ""}>{formatPercent(row.used)}</td>
                <td className="text-base-content/70">
                  {row.deliverables.filter((d) => d.status === "Delivered").length} of {row.deliverables.length} delivered
                </td>
                <td className="text-base-content/70">
                  {row.asks.filter((a) => a.state === "done").length} done · {row.asks.filter((a) => a.state === "pending").length} pending
                </td>
                <td>
                  <Link href={`/clients/${row.projects[0].id}`} className="btn btn-xs">
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
