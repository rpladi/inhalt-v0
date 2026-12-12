"use client";

import Link from "next/link";
import { projectFinancials } from "@/lib/calc";
import { openDecisions } from "@/lib/agent";
import { formatMoney } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";

export default function MobileClientsPage() {
  const { db } = useStore();
  const decisions = openDecisions(db);

  const byClient = new Map<string, Project[]>();
  db.projects.forEach((p) => {
    const list = byClient.get(p.client.name) ?? [];
    list.push(p);
    byClient.set(p.client.name, list);
  });

  const rows = [...byClient.entries()]
    .map(([name, projects]) => {
      const money = projects.reduce(
        (acc, p) => {
          const f = projectFinancials(p, db.expenses);
          return { estimated: acc.estimated + f.estimated, actual: acc.actual + f.actual };
        },
        { estimated: 0, actual: 0 },
      );
      const used = money.estimated === 0 ? 0 : money.actual / money.estimated;
      const needs = decisions.filter((d) => projects.some((p) => p.id === d.projectId)).length;
      return { name, projects, money, used, needs };
    })
    .sort((a, b) => b.needs - a.needs || b.used - a.used);

  return (
    <div className="p-4 flex flex-col gap-3">
      <h1 className="text-lg font-semibold">Clients</h1>
      {rows.map((row) => (
        <Link
          key={row.name}
          href={`/m/clients/${row.projects[0].id}`}
          className="card card-border card-sm bg-base-100"
        >
          <div className="card-body gap-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{row.name}</p>
              {row.needs > 0 ? (
                <span className="badge badge-sm badge-primary">Needs you</span>
              ) : (
                <span className={`badge badge-sm ${row.used >= 0.9 ? "badge-warning" : "badge-ghost"}`}>
                  {Math.round(row.used * 100)}% used
                </span>
              )}
            </div>
            <progress
              className={`progress w-full ${row.used >= 0.9 ? "progress-warning" : "progress-primary"}`}
              value={Math.min(Math.round(row.used * 100), 100)}
              max={100}
            />
            <p className="text-xs text-base-content/60">
              {formatMoney(row.money.actual)} of {formatMoney(row.money.estimated)} · {row.projects.length} project
              {row.projects.length === 1 ? "" : "s"}
            </p>
          </div>
        </Link>
      ))}
      <p className="text-xs text-base-content/50 mt-2">
        Forecasts, margins and every form live in the web app. Mobile shows where things stand.
      </p>
    </div>
  );
}
