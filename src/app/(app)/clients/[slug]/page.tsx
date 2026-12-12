"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { clientHealth, Statement } from "@/components/client-bits";
import { ActivityRow, ChannelIcon, DecisionCard, EmptyState, PageHeader, Pill, SourceChip, SourceQuote, Tabs, CHANNEL } from "@/components/ui";
import { clientsOf, stageOf } from "@/lib/agent";
import { projectFinancials } from "@/lib/calc";
import { formatDate, formatMoney, formatShortDate, relativeDue } from "@/lib/format";
import { useStore } from "@/lib/store";

type Tab = "overview" | "work" | "money" | "messages" | "statement";

export default function ClientPage() {
  const { slug } = useParams<{ slug: string }>();
  const { db } = useStore();
  const initial = useSearchParams().get("tab");
  const [tab, setTab] = useState<Tab>(initial === "statement" ? "statement" : "overview");
  const client = clientsOf(db).find((c) => c.slug === slug);

  if (!client) {
    return (
      <div className="page">
        <EmptyState state="error" title="No client by that name">
          <Link href="/clients">Back to clients</Link>
        </EmptyState>
      </div>
    );
  }

  const ids = client.projects.map((p) => p.id);
  const current = [...client.projects].sort((a, b) => b.startDate.localeCompare(a.startDate));
  const december = current.find((p) => p.startDate <= "2026-12-31" && p.status !== "Planning") ?? current[0];
  const vids = db.deliverables.filter((d) => ids.includes(d.projectId));
  const expenses = db.expenses.filter((x) => ids.includes(x.projectId)).sort((a, b) => b.date.localeCompare(a.date));
  const facts = db.brain.filter((f) => f.about === client.name);
  const messages = db.inbox
    .filter((i) => i.status === "arrived" && (i.from.includes(client.contactName) || i.thread.includes(client.name.split(" ")[0])))
    .sort((a, b) => b.at.localeCompare(a.at));
  const decisions = db.decisions.filter((d) => d.status === "open" && d.projectId && ids.includes(d.projectId));
  const log = db.agentLog.filter((a) => a.projectId && ids.includes(a.projectId)).slice(0, 6);
  const health = clientHealth(db, client);
  const outstanding = vids.filter((d) => d.status !== "Delivered");

  return (
    <div className="page">
      <Link href="/clients" className="back">
        <ArrowLeft size={14} aria-hidden="true" /> Clients
      </Link>
      <PageHeader title={client.name} sub={`${client.contactName} approves. ${client.projects.length} ${client.projects.length === 1 ? "engagement" : "engagements"}.`} actions={<Pill tone={health.tone}>{health.text}</Pill>} />
      <Tabs<Tab>
        label="Client sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "overview", label: "Overview", count: decisions.length },
          { id: "work", label: "Work", count: outstanding.length },
          { id: "money", label: "Money" },
          { id: "messages", label: "Messages" },
          { id: "statement", label: "Statement" },
        ]}
      />

      {tab === "overview" && (
        <div className="two-col">
          <div className="stack">
            {decisions.map((d) => (
              <DecisionCard key={d.id} decision={d} />
            ))}
            <section className="card pad">
              <h2>Engagements</h2>
              <ul className="engagements">
                {current.map((p) => {
                  const own = vids.filter((d) => d.projectId === p.id);
                  const f = projectFinancials(p, db.expenses);
                  return (
                    <li key={p.id}>
                      <div>
                        <div className="strong">{p.name}</div>
                        <div className="muted small">
                          {formatShortDate(p.startDate)} to {formatDate(p.deadline)}. {own.filter((d) => d.status === "Delivered").length} of {own.length} delivered
                        </div>
                      </div>
                      <div className="num">
                        {formatMoney(p.contractValue)}
                        <div className="muted small">{formatMoney(f.actual)} spent</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section className="card pad">
              <h2>Recent activity</h2>
              <ul className="activity-list">{log.map((a) => <ActivityRow key={a.id} a={a} showProject={false} />)}</ul>
            </section>
          </div>
          <section className="card pad">
            <h2>Commitments and preferences</h2>
            {facts.length ? (
              <ul className="facts-mini">
                {facts.map((f) => (
                  <li key={f.id}>
                    <div className="muted small">{f.label}</div>
                    <div>{f.value}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Nothing learned yet.</p>
            )}
            <Link href="/brain" className="link-sm">
              Correct these in Inhalt Brain
            </Link>
          </section>
        </div>
      )}

      {tab === "work" && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Video</th>
                <th>Stage</th>
                <th className="hide-sm">Format</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {vids.map((d) => {
                const w = db.work[d.id];
                return (
                  <tr key={d.id}>
                    <td>
                      <div className="strong">{d.name}</div>
                      {w?.blocker && <div className="small text-red">{w.blocker}</div>}
                      {w?.sourceId && <SourceChip id={w.sourceId} />}
                    </td>
                    <td>
                      <Pill tone={d.status === "Delivered" ? "green" : w?.blocker ? "amber" : "grey"}>{stageOf(db, d)}</Pill>
                    </td>
                    <td className="hide-sm muted">{w?.format ?? ""}</td>
                    <td className="nowrap">
                      {formatShortDate(d.dueDate)}
                      {d.status !== "Delivered" && <div className="muted small">{relativeDue(d.dueDate)}</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "money" && (
        <div className="stack">
          <div className="stat-row">
            {client.projects.map((p) => {
              const f = projectFinancials(p, db.expenses);
              return (
                <div key={p.id} className="card pad stat">
                  <div className="muted small">{p.name}</div>
                  <div className="stat-value">{formatMoney(f.profit)}</div>
                  <div className="muted small">
                    left of {formatMoney(f.contract)} after {formatMoney(f.actual)} spent
                  </div>
                </div>
              );
            })}
          </div>
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Expense</th>
                  <th className="hide-sm">Where it came from</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((x) => (
                  <tr key={x.id}>
                    <td>
                      <div className="strong">{x.description}</div>
                      <div className="muted small">
                        {formatShortDate(x.date)}, {x.category}, {x.paidTo}
                      </div>
                    </td>
                    <td className="hide-sm">{db.expenseSources[x.id] ? <SourceChip id={db.expenseSources[x.id].sourceId} /> : <span className="muted small">Entered before Inhalt</span>}</td>
                    <td className="num">{formatMoney(x.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="stack">
          <p className="muted small">Messages Inhalt read for this client. In this prototype they are scripted, not pulled from WhatsApp or Gmail.</p>
          {messages.length === 0 && <EmptyState title="No messages yet" />}
          {messages.map((m) => (
            <div key={m.id} className="message card pad">
              <div className="message-head">
                <ChannelIcon channel={m.channel} /> <span className="strong">{m.from}</span>
                <span className="muted small">{CHANNEL[m.channel].label}</span>
              </div>
              <SourceQuote item={m} />
            </div>
          ))}
        </div>
      )}

      {tab === "statement" && <Statement project={december} />}
    </div>
  );
}
