"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHead, SectionTitle, Stat } from "@/components/ui";
import { DecisionCard } from "@/components/agent-ui";
import { MascotSays } from "@/components/mascot";
import { openDecisions } from "@/lib/agent";
import { compareBreakdown, expenseBreakdown, portfolioFinancials, projectFinancials } from "@/lib/calc";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { BreakdownRow, ComparedRow } from "@/lib/calc";

const isCompared = (row: BreakdownRow | ComparedRow): row is ComparedRow => "otherShare" in row;

export default function MoneyPage() {
  const { db } = useStore();
  const [scope, setScope] = useState("all");
  const [basis, setBasis] = useState<"forecast" | "final">("forecast");

  const selected = scope === "all" ? db.projects : db.projects.filter((p) => p.id === scope);
  const others = db.projects.filter((p) => !selected.includes(p));
  const money = portfolioFinancials(selected, db.expenses);
  const selectedExpenses = db.expenses.filter((e) => selected.some((p) => p.id === e.projectId));
  const otherExpenses = db.expenses.filter((e) => others.some((p) => p.id === e.projectId));
  const breakdown = scope === "all" ? expenseBreakdown(selectedExpenses) : compareBreakdown(selectedExpenses, otherExpenses);
  const overBudget = db.projects
    .map((p) => ({ project: p, f: projectFinancials(p, db.expenses) }))
    .filter((row) => row.f.overrun > 0 || row.f.budgetUsed >= 0.9);
  const billDecisions = openDecisions(db).filter((d) => d.title.includes("bill"));
  const auto = db.agent.log.filter((l) => l.what.toLowerCase().includes("₹"));

  return (
    <>
      <PageHead title="Money" lead="The studio's full financial picture. Inhalt fills the expenses; the maths is the same as it always was.">
        <select className="select select-sm w-56" value={scope} onChange={(e) => setScope(e.target.value)} aria-label="Show figures for">
          <option value="all">All projects</option>
          {db.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.client.name}: {p.name}
            </option>
          ))}
        </select>
        <div className="join">
          <button type="button" className={`btn btn-sm join-item ${basis === "forecast" ? "btn-active" : ""}`} onClick={() => setBasis("forecast")}>
            Forecast
          </button>
          <button type="button" className={`btn btn-sm join-item ${basis === "final" ? "btn-active" : ""}`} onClick={() => setBasis("final")}>
            Final
          </button>
        </div>
      </PageHead>

      {overBudget.length > 0 && (
        <div className="alert alert-warning alert-soft mb-5 items-start flex-wrap">
          <MascotSays state="needs-you" size={24} title="Mid-month budget warning">
            {overBudget
              .map((row) => `${row.project.client.name} is at ${formatPercent(row.f.budgetUsed)} of budget`)
              .join(" · ")}
            . At the usual cost a video, Urban Plant ends about ₹52,000 over.
          </MascotSays>
          <Link href="/drafts" className="btn btn-sm">
            Draft a note to the client
          </Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-4 mb-3">
        <Stat label="Contracted revenue" value={formatMoney(money.contract)} />
        <Stat label="Recognised revenue" value={formatMoney(money.recognized)} hint="Delivered work only" />
        <Stat label="Current expenses" value={formatMoney(money.actual)} hint={`${formatPercent(money.budgetUsed)} of budget`} tone={money.budgetUsed >= 0.9 ? "warning" : undefined} />
        <Stat label="Remaining budget" value={formatMoney(money.remainingBudget)} tone={money.remainingBudget < 0 ? "error" : undefined} />
      </div>
      <div className="grid gap-3 sm:grid-cols-4 mb-6">
        {basis === "forecast" ? (
          <>
            <Stat label="Forecast expenses" value={formatMoney(money.forecastExpenses)} hint="Expected at completion" />
            <Stat label="Forecast project profit" value={formatMoney(money.forecastProfit)} hint={formatPercent(money.forecastMargin)} />
            <Stat label="Current profit before overheads" value={formatMoney(money.profit)} hint={formatPercent(money.margin)} />
            <Stat label="Overrun so far" value={formatMoney(money.overrun)} tone={money.overrun > 0 ? "error" : "success"} />
          </>
        ) : (
          <>
            <Stat label="Realised profit" value={formatMoney(money.realizedProfit)} hint={formatPercent(money.realizedMargin)} />
            <Stat label="Realised against forecast" value={formatMoney(money.realizedProfit - money.forecastProfit)} />
            <Stat label="Recognised revenue" value={formatMoney(money.recognized)} />
            <Stat label="Current expenses" value={formatMoney(money.actual)} />
          </>
        )}
      </div>

      {billDecisions.length > 0 && (
        <>
          <SectionTitle>Bills waiting for one tap</SectionTitle>
          <div className="flex flex-col gap-3 mb-6">
            {billDecisions.map((d) => (
              <DecisionCard key={d.id} decision={d} compact />
            ))}
          </div>
        </>
      )}

      <div className="grid gap-5 lg:grid-cols-2 mb-6">
        <div>
          <SectionTitle>By project</SectionTitle>
          <div className="overflow-x-auto card card-border bg-base-100">
            <table className="table table-sm table-zebra">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Fee</th>
                  <th>Spent</th>
                  <th>Left</th>
                  <th>Used</th>
                  <th>Forecast profit</th>
                </tr>
              </thead>
              <tbody>
                {db.projects.map((p) => {
                  const f = projectFinancials(p, db.expenses);
                  return (
                    <tr key={p.id}>
                      <td className="font-medium">
                        <Link href={`/projects/${p.id}`} className="link link-hover">
                          {p.name}
                        </Link>
                        <div className="text-xs font-normal text-base-content/60">{p.client.name}</div>
                      </td>
                      <td>{formatMoney(f.contract)}</td>
                      <td>{formatMoney(f.actual)}</td>
                      <td className={f.remainingBudget < 0 ? "text-error" : ""}>{formatMoney(f.remainingBudget)}</td>
                      <td className={f.budgetUsed >= 0.9 ? "text-warning font-medium" : ""}>{formatPercent(f.budgetUsed)}</td>
                      <td>{formatMoney(f.forecastProfit)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <SectionTitle>
            {scope === "all" ? "Where the money went" : "Where the money went, against the other projects"}
          </SectionTitle>
          <div className="overflow-x-auto card card-border bg-base-100">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Category</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Share</th>
                  {scope !== "all" && <th className="text-right">Others</th>}
                </tr>
              </thead>
              <tbody>
                {breakdown.map((row) => (
                  <tr key={row.category}>
                    <td>{row.category}</td>
                    <td className="text-right">{formatMoney(row.amount)}</td>
                    <td className="text-right">{formatPercent(row.share)}</td>
                    {scope !== "all" && isCompared(row) && (
                      <td className={`text-right ${row.gap > 0.08 ? "text-warning" : "text-base-content/60"}`}>
                        {formatPercent(row.otherShare)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <SectionTitle>Over budget or close to it</SectionTitle>
          <ul className="list bg-base-100 rounded-box border border-base-300">
            {overBudget.map(({ project, f }) => (
              <li key={project.id} className="list-row items-center">
                <span className={`status ${f.overrun > 0 ? "status-error" : "status-warning"}`} />
                <div className="min-w-0 grow">
                  <p className="text-sm font-medium">{project.client.name}</p>
                  <p className="text-xs text-base-content/60">
                    {formatPercent(f.budgetUsed)} of budget{f.overrun > 0 ? ` · ${formatMoney(f.overrun)} over` : ""}
                  </p>
                </div>
                <Link href={`/projects/${project.id}`} className="btn btn-xs">
                  Open
                </Link>
              </li>
            ))}
            {overBudget.length === 0 && <li className="list-row text-sm text-base-content/50">Every project is inside its budget.</li>}
          </ul>
        </div>
        <div>
          <SectionTitle>Recorded without you</SectionTitle>
          <ul className="list bg-base-100 rounded-box border border-base-300">
            {auto.slice(0, 6).map((entry) => (
              <li key={entry.id} className="list-row">
                <div className="min-w-0">
                  <p className="text-sm">{entry.what}</p>
                  <p className="text-xs text-base-content/60">{entry.why}</p>
                </div>
              </li>
            ))}
            {auto.length === 0 && <li className="list-row text-sm text-base-content/50">Play a scripted message to see this fill up.</li>}
          </ul>
          <p className="text-xs text-base-content/50 mt-2">
            This is a record of what the studio spent, not accounting. Last recorded on {formatDate("2026-12-11")}.
          </p>
        </div>
      </div>
    </>
  );
}
