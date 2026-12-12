"use client";

import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";
import { Mascot } from "@/components/mascot";
import { ActivityRow, DecisionCard, EmptyState, Pill } from "@/components/ui";
import { clientsOf, nextScenarioItem } from "@/lib/agent";
import { projectsNeedingAttention, portfolioFinancials } from "@/lib/calc";
import { formatDate, formatMoney, TODAY } from "@/lib/format";
import { useStore } from "@/lib/store";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function HomePage() {
  const { db, mascot, status, ui, sendNext } = useStore();
  const open = db.decisions.filter((d) => d.status === "open");
  const unsure = open.filter((d) => d.kind === "deadline" || d.kind === "attribution" || d.kind === "confirm");
  const permission = open.filter((d) => d.kind === "change-request" || d.kind === "share-statement");
  const did = db.agentLog.filter((a) => a.status !== "awaiting" && a.kind !== "noticed" && a.kind !== "asked").slice(0, 4);
  const noticedLog = db.agentLog.filter((a) => a.kind === "noticed").slice(0, 3);
  const risks = projectsNeedingAttention(db)
    .filter((r) => r.project.status !== "Delivered")
    .map((r) => ({ ...r, reasons: r.reasons.filter((x) => x.category !== "Production") }))
    .filter((r) => r.reasons.length > 0)
    .slice(0, 3);
  const active = db.projects.filter((p) => p.status !== "Delivered");
  const inFlight = db.deliverables.filter((d) => d.status !== "Delivered" && active.some((p) => p.id === d.projectId)).length;
  const money = portfolioFinancials(active, db.expenses);
  const next = nextScenarioItem(db);

  const headline = ui.busy
    ? `${ui.busy.label}…`
    : open.length
      ? `${open.length} ${open.length === 1 ? "thing needs" : "things need"} you. Everything else is up to date.`
      : "Nothing needs you right now. Your record is up to date.";

  return (
    <div className="page home">
      <section className="briefing card">
        <Mascot state={mascot} size="lg" label={status} />
        <div className="briefing-text">
          <p className="briefing-date">{formatDate(TODAY)}</p>
          <h1>
            {greeting()}, Aarav.
          </h1>
          <p className="briefing-line">{headline}</p>
          {next && !ui.busy && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => void sendNext()}>
              <Send size={14} aria-hidden="true" /> Play the next demo message
            </button>
          )}
        </div>
      </section>

      <div className="home-grid">
        <div className="home-main">
          <section aria-labelledby="needs-you">
            <div className="section-head">
              <h2 id="needs-you">Needs you</h2>
              <span className="muted small">Inhalt wasn&apos;t sure, so it asked</span>
            </div>
            {unsure.length ? (
              <div className="stack">{unsure.map((d) => <DecisionCard key={d.id} decision={d} />)}</div>
            ) : (
              <EmptyState title="Nothing to check">When Inhalt isn&apos;t sure about something it read, it will ask you here.</EmptyState>
            )}
          </section>

          <section aria-labelledby="permission">
            <div className="section-head">
              <h2 id="permission">Waiting for your OK</h2>
              <span className="muted small">Anything that touches a client or money</span>
            </div>
            {permission.length ? (
              <div className="stack">{permission.map((d) => <DecisionCard key={d.id} decision={d} />)}</div>
            ) : (
              <EmptyState title="Nothing waiting">Client replies, date changes and statements wait here until you approve them.</EmptyState>
            )}
          </section>

          <section aria-labelledby="did">
            <div className="section-head">
              <h2 id="did">What Inhalt did</h2>
              <Link href="/activity" className="link-sm">
                All activity <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <ul className="activity-list card">{did.map((a) => <ActivityRow key={a.id} a={a} />)}</ul>
          </section>
        </div>

        <aside className="home-side">
          <section aria-labelledby="noticed" className="card pad">
            <h2 id="noticed">What Inhalt noticed</h2>
            <ul className="noticed">
              {noticedLog.map((a) => (
                <li key={a.id}>
                  <span className="noticed-dot" aria-hidden="true" />
                  <div>
                    <div className="noticed-title">{a.title}</div>
                    <div className="muted small">{a.why}</div>
                  </div>
                </li>
              ))}
              {risks.map(({ project, reasons }) => (
                <li key={project.id}>
                  <span className="noticed-dot red" aria-hidden="true" />
                  <div>
                    <div className="noticed-title">
                      {project.client.name}: {reasons[0].label.charAt(0).toLowerCase() + reasons[0].label.slice(1)}
                    </div>
                    <div className="muted small">{project.name}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="knows" className="card pad">
            <h2 id="knows">What Inhalt knows</h2>
            <dl className="knows">
              <div>
                <dt>Clients this month</dt>
                <dd>
                  <Link href="/clients">{clientsOf({ ...db, projects: active }).length}</Link>
                </dd>
              </div>
              <div>
                <dt>Videos in progress</dt>
                <dd>
                  <Link href="/work">{inFlight}</Link>
                </dd>
              </div>
              <div>
                <dt>Spent on open jobs</dt>
                <dd>
                  <Link href="/money">{formatMoney(money.actual)}</Link>
                </dd>
              </div>
              <div>
                <dt>Facts it remembers</dt>
                <dd>
                  <Link href="/brain">{db.brain.length}</Link>
                </dd>
              </div>
            </dl>
            <p className="muted small">
              <Pill tone="indigo">Learned</Pill> from {db.inbox.filter((i) => i.status === "arrived").length} messages you already sent or received.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
