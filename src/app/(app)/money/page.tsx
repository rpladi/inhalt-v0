"use client";

import Link from "next/link";
import { useState } from "react";
import { DecisionCard, PageHeader, Pill, SourceChip, Tabs } from "@/components/ui";
import { clientSlug } from "@/lib/agent";
import { portfolioFinancials, projectFinancials } from "@/lib/calc";
import { formatMoney, formatPercent, formatShortDate } from "@/lib/format";
import { useStore } from "@/lib/store";

type Tab = "clients" | "expenses" | "statements";

export default function MoneyPage() {
  const { db, moveExpense } = useStore();
  const [tab, setTab] = useState<Tab>("clients");
  const open = db.projects.filter((p) => p.status !== "Delivered" && p.status !== "Planning");
  const all = portfolioFinancials(open, db.expenses);
  const pending = db.decisions.filter((d) => d.status === "open" && d.kind === "attribution");
  const expenses = [...db.expenses].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="page">
      <PageHeader title="Money" sub="What each client pays, what each job has cost, and what's left. Not accounting: just enough to know where you stand." />
      <div className="stat-row">
        <div className="card pad stat">
          <div className="muted small">Fees on jobs in progress</div>
          <div className="stat-value">{formatMoney(all.contract)}</div>
        </div>
        <div className="card pad stat">
          <div className="muted small">Spent so far</div>
          <div className="stat-value">{formatMoney(all.actual)}</div>
          <div className="muted small">{formatPercent(all.budgetUsed)} of what you planned</div>
        </div>
        <div className="card pad stat">
          <div className="muted small">Left before overheads</div>
          <div className="stat-value">{formatMoney(all.profit)}</div>
        </div>
      </div>

      {pending.length > 0 && (
        <section className="stack">
          <h2>Waiting to be sorted</h2>
          {pending.map((d) => (
            <DecisionCard key={d.id} decision={d} />
          ))}
        </section>
      )}

      <Tabs<Tab>
        label="Money sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "clients", label: "By job" },
          { id: "expenses", label: "Expenses" },
          { id: "statements", label: "Statements", count: db.statements.filter((s) => s.status === "draft").length },
        ]}
      />

      {tab === "clients" && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Job</th>
                <th className="num">Fee</th>
                <th className="num">Spent</th>
                <th className="num hide-sm">Left</th>
                <th className="num hide-sm">Margin</th>
              </tr>
            </thead>
            <tbody>
              {db.projects.map((p) => {
                const f = projectFinancials(p, db.expenses);
                return (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/clients/${clientSlug(p.client.name)}`} className="strong">
                        {p.client.name}
                      </Link>
                      <div className="muted small">
                        {p.name}
                        {f.overrun > 0 && <span className="text-red">, over plan by {formatMoney(f.overrun)}</span>}
                      </div>
                    </td>
                    <td className="num">{formatMoney(f.contract)}</td>
                    <td className="num">{formatMoney(f.actual)}</td>
                    <td className="num hide-sm">{formatMoney(f.profit)}</td>
                    <td className="num hide-sm">{formatPercent(f.margin)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "expenses" && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Expense</th>
                <th>Job</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((x) => {
                const src = db.expenseSources[x.id];
                return (
                  <tr key={x.id}>
                    <td>
                      <div className="strong">{x.description}</div>
                      <div className="muted small">
                        {formatShortDate(x.date)}, {x.category}, {x.paidTo}
                      </div>
                      {src && <SourceChip id={src.sourceId} />}
                    </td>
                    <td>
                      <select className="input input-sm" value={x.projectId} aria-label={`Job for ${x.description}`} onChange={(e) => moveExpense(x.id, e.target.value)}>
                        {db.projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.client.name}: {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="num">{formatMoney(x.amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "statements" && (
        <div className="stack">
          {open.map((p) => {
            const st = db.statements.find((s) => s.projectId === p.id);
            return (
              <div key={p.id} className="card pad row-between">
                <div>
                  <div className="strong">
                    {p.client.name}, December 2026
                  </div>
                  <div className="muted small">{p.name}</div>
                </div>
                <div className="row">
                  {st ? <Pill tone={st.status === "shared" ? "green" : "amber"}>{st.status === "shared" ? "Marked as shared" : "Draft"}</Pill> : <Pill>Not prepared</Pill>}
                  <Link href={`/clients/${clientSlug(p.client.name)}?tab=statement`} className="btn btn-outline btn-sm">
                    {st ? "Review" : "Prepare"}
                  </Link>
                </div>
              </div>
            );
          })}
          <p className="muted small">Statements open in the client&apos;s Statement tab.</p>
        </div>
      )}
    </div>
  );
}
