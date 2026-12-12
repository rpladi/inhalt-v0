"use client";

import Link from "next/link";
import { use } from "react";
import { AgentNote, Crumb, PageHead, SectionTitle, Stat } from "@/components/ui";
import { DraftCard, StageBadge } from "@/components/agent-ui";
import { MascotSays } from "@/components/mascot";
import { projectFinancials } from "@/lib/calc";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import { useLookups, useStore } from "@/lib/store";

const ASK_TONE: Record<string, string> = {
  done: "badge-success",
  pending: "badge-warning",
  "out of scope": "badge-ghost",
};

export default function ClientPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { db } = useStore();
  const { source } = useLookups();
  const anchor = db.projects.find((p) => p.id === slug);

  if (!anchor) {
    return (
      <>
        <Crumb href="/clients">Clients</Crumb>
        <PageHead title="Client not found" lead="It may have been reset with the demo." />
      </>
    );
  }

  const name = anchor.client.name;
  const projects = db.projects.filter((p) => p.client.name === name);
  const ids = projects.map((p) => p.id);
  const deliverables = db.deliverables.filter((d) => ids.includes(d.projectId));
  const asks = db.agent.asks.filter((a) => ids.includes(a.projectId));
  const drafts = db.agent.drafts.filter((d) => ids.includes(d.projectId));
  const messages = db.agent.messages.filter((m) => m.projectId && ids.includes(m.projectId));
  const facts = db.agent.facts.filter((f) => f.subject === name || (f.projectId && ids.includes(f.projectId)));
  const money = projects.reduce(
    (acc, p) => {
      const f = projectFinancials(p, db.expenses);
      return { contract: acc.contract + f.contract, actual: acc.actual + f.actual, estimated: acc.estimated + f.estimated };
    },
    { contract: 0, actual: 0, estimated: 0 },
  );
  const used = money.estimated === 0 ? 0 : money.actual / money.estimated;
  const delivered = deliverables.filter((d) => d.status === "Delivered").length;

  return (
    <>
      <Crumb href="/clients">Clients</Crumb>
      <PageHead title={name} lead={`${anchor.client.contactName} · ${anchor.client.email}`}>
        <Link href={`/projects/${anchor.id}`} className="btn btn-sm">
          Open the project
        </Link>
      </PageHead>

      <div className="grid gap-3 sm:grid-cols-4 mb-6">
        <Stat label="Fee" value={formatMoney(money.contract)} hint={`${projects.length} project${projects.length === 1 ? "" : "s"}`} />
        <Stat label="Spent" value={formatMoney(money.actual)} hint={`${formatPercent(used)} of budget`} tone={used >= 0.9 ? "warning" : undefined} />
        <Stat label="Left" value={formatMoney(money.estimated - money.actual)} tone={money.actual > money.estimated ? "error" : undefined} />
        <Stat label="Videos" value={`${delivered} of ${deliverables.length}`} hint="delivered" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2 mb-6">
        <div>
          <SectionTitle>What they were promised</SectionTitle>
          <ul className="list bg-base-100 rounded-box border border-base-300">
            {asks.filter((a) => a.kind === "promise").map((ask) => (
              <li key={ask.id} className="list-row items-center">
                <span className={`badge badge-sm badge-soft ${ASK_TONE[ask.state]}`}>{ask.state}</span>
                <div className="min-w-0">
                  <p className="text-sm">{ask.text}</p>
                  <AgentNote why="Read from the brief when the project was created." source={source(ask.sourceId)} />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionTitle>What they asked for later</SectionTitle>
          <ul className="list bg-base-100 rounded-box border border-base-300">
            {asks.filter((a) => a.kind === "ask").map((ask) => (
              <li key={ask.id} className="list-row items-center">
                <span className={`badge badge-sm badge-soft ${ASK_TONE[ask.state]}`}>{ask.state}</span>
                <div className="min-w-0">
                  <p className="text-sm">{ask.text}</p>
                  <AgentNote why="Asked for in the client group after the brief." source={source(ask.sourceId)} />
                </div>
              </li>
            ))}
            {asks.filter((a) => a.kind === "ask").length === 0 && (
              <li className="list-row text-sm text-base-content/50">Nothing extra has been asked for yet.</li>
            )}
          </ul>
        </div>
      </div>

      <SectionTitle>Videos</SectionTitle>
      <div className="overflow-x-auto card card-border bg-base-100 mb-6">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Video</th>
              <th>Stage</th>
              <th>Delivery status</th>
              <th>Client approval</th>
              <th>Revisions</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {deliverables.map((d) => (
              <tr key={d.id}>
                <td className="font-medium">{d.name}</td>
                <td><StageBadge stage={db.agent.stages[d.id]} /></td>
                <td>{d.status}</td>
                <td>{d.approval}</td>
                <td>
                  {d.revisions}
                  {db.agent.revisionLimits[d.id] ? ` of ${db.agent.revisionLimits[d.id]} used` : ""}
                </td>
                <td>{formatDate(d.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 mb-6">
        <div>
          <SectionTitle>Month-end statement</SectionTitle>
          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <MascotSays title="December statement" state="working">
                Prepared from the messages and bills you confirmed.
              </MascotSays>
              <table className="table table-sm">
                <tbody>
                  <tr><td>Fee</td><td className="text-right">{formatMoney(money.contract)}</td></tr>
                  <tr><td>Recorded as spent</td><td className="text-right">{formatMoney(money.actual)}</td></tr>
                  <tr><td>Videos delivered</td><td className="text-right">{delivered} of {deliverables.length}</td></tr>
                  <tr><td>Promises kept</td><td className="text-right">{asks.filter((a) => a.state === "done").length} of {asks.length}</td></tr>
                </tbody>
              </table>
              <p className="text-xs text-base-content/50">
                Sharing is simulated. Money actions always wait for your tap.
              </p>
            </div>
          </div>
        </div>
        <div>
          <SectionTitle>Message history</SectionTitle>
          <ul className="list bg-base-100 rounded-box border border-base-300 max-h-80 overflow-y-auto">
            {messages.map((m) => (
              <li key={m.id} className="list-row">
                <div className="min-w-0">
                  <p className="text-xs text-base-content/50">{m.from}</p>
                  <p className="text-sm">{m.text}</p>
                </div>
              </li>
            ))}
            {messages.length === 0 && <li className="list-row text-sm text-base-content/50">No messages read yet.</li>}
          </ul>
        </div>
      </div>

      {drafts.length > 0 && (
        <>
          <SectionTitle>Drafts for this client</SectionTitle>
          <div className="flex flex-col gap-3 mb-6">
            {drafts.map((draft) => (
              <DraftCard key={draft.id} draft={draft} />
            ))}
          </div>
        </>
      )}

      <SectionTitle>What Inhalt knows</SectionTitle>
      <ul className="list bg-base-100 rounded-box border border-base-300">
        {facts.map((fact) => (
          <li key={fact.id} className="list-row items-center">
            <span className="badge badge-ghost badge-sm">{fact.subjectKind}</span>
            <p className="text-sm">{fact.text}</p>
            <Link href="/brain" className="btn btn-xs">
              Correct
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
