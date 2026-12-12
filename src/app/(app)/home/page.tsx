"use client";

import Link from "next/link";
import { DecisionCard, FeedList } from "@/components/agent-ui";
import { Mascot, MascotSays } from "@/components/mascot";
import { Empty, PageHead, SectionTitle } from "@/components/ui";
import { morningUpdate, openDecisions, waitingDrafts } from "@/lib/agent";
import { portfolioFinancials, projectsNeedingAttention } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function HomePage() {
  const { db } = useStore();
  const decisions = openDecisions(db);
  const drafts = waitingDrafts(db);
  const morning = morningUpdate(db);
  const attention = projectsNeedingAttention(db);
  const money = portfolioFinancials(db.projects, db.expenses);
  const happening = db.agent.feed.filter((f) => f.group === "happening");
  const stuck = db.agent.feed.filter((f) => f.group === "stuck");

  const onTrack = db.projects.filter((p) => p.status !== "Delivered").length - attention.length;
  const n = Math.max(onTrack, 0);
  const summary = [
    `${n} project${n === 1 ? "" : "s"} on track`,
    decisions.length === 0
      ? "nothing waiting on you"
      : `${decisions.length} thing${decisions.length === 1 ? "" : "s"} waiting on you`,
    `${formatMoney(money.actual)} recorded as spent.`,
  ].join(", ");

  // Top 5: open decisions first, then the projects the record says are at risk.
  const extras = attention
    .filter((row) => !decisions.some((d) => d.projectId === row.project.id))
    .slice(0, Math.max(0, 5 - decisions.length));

  return (
    <>
      <PageHead title="Today, 11 December" lead={summary}>
        <Link href="/m/voice" className="btn btn-sm">
          Tell Inhalt
        </Link>
        <Link href="/m" className="btn btn-sm btn-ghost">
          Phone view
        </Link>
      </PageHead>

      {morning && (
        <div className="card card-border bg-base-100 mb-5">
          <div className="card-body py-4">
            <MascotSays title={`Morning update · ${db.agent.morningUpdateAt}`}>{morning.text}</MascotSays>
          </div>
        </div>
      )}

      <SectionTitle
        aside={
          drafts.length > 0 ? (
            <Link href="/drafts" className="btn btn-xs">
              {drafts.length} draft{drafts.length === 1 ? "" : "s"} waiting
            </Link>
          ) : null
        }
      >
        Top 5 for today
      </SectionTitle>
      <div className="flex flex-col gap-3 mb-6">
        {decisions.slice(0, 5).map((decision) => (
          <DecisionCard key={decision.id} decision={decision} />
        ))}
        {extras.map(({ project, reasons }) => (
          <div key={project.id} className="card card-border card-sm bg-base-100">
            <div className="card-body flex-row items-center gap-3">
              <span className={`status ${reasons[0].severity === "high" ? "status-error" : "status-warning"}`} aria-hidden="true" />
              <div className="grow min-w-0">
                <p className="font-semibold text-sm">{project.client.name}: {reasons[0].label}</p>
                <p className="text-xs text-base-content/60">
                  {project.name} · {reasons.slice(1).map((r) => r.label).join(" · ") || "From the record Inhalt keeps"}
                </p>
              </div>
              <Link href={`/projects/${project.id}`} className="btn btn-xs">
                Open
              </Link>
            </div>
          </div>
        ))}
        {decisions.length === 0 && extras.length === 0 && (
          <Empty title="Nothing needs you right now.">
            Play a scripted message from Demo controls to see Inhalt read the studio&apos;s messages.
          </Empty>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2 mb-6">
        <div>
          <SectionTitle>Happening</SectionTitle>
          <FeedList items={happening.slice(0, 6)} empty="Nothing has moved since you last looked." />
        </div>
        <div>
          <SectionTitle>Not happening</SectionTitle>
          <FeedList items={stuck.slice(0, 6)} empty="Nothing is stuck." />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 mb-6">
        <Link href="/brain" className="card card-border bg-base-100 hover:border-primary/60">
          <div className="card-body gap-2">
            <SectionTitle>Studio brain</SectionTitle>
            <p className="text-sm text-base-content/70">
              {db.agent.facts.length} facts about clients, people, promises, vendors and gear, each with the message it came from.
            </p>
            <div className="flex flex-wrap gap-1">
              {db.agent.facts.slice(0, 5).map((fact) => (
                <span key={fact.id} className="badge badge-ghost badge-sm">
                  {fact.subject}
                </span>
              ))}
            </div>
          </div>
        </Link>
        <Link href="/agents" className="card card-border bg-base-100 hover:border-primary/60">
          <div className="card-body gap-2">
            <SectionTitle aside={<span className="badge badge-sm badge-ghost">vision preview</span>}>
              Agents at work
            </SectionTitle>
            <ul className="text-sm text-base-content/70 flex flex-col gap-1">
              <li className="flex gap-2 items-center">
                <Mascot size={16} /> Producer agent asked the Editor agent for video 4&apos;s status
              </li>
              <li className="flex gap-2 items-center">
                <Mascot size={16} /> Editor agent answered: first cut Thursday
              </li>
              <li className="flex gap-2 items-center">
                <Mascot size={16} state="needs-you" /> {decisions.length} thing{decisions.length === 1 ? "" : "s"} came to you
              </li>
            </ul>
          </div>
        </Link>
      </div>

      <Link href="/activity" className="card card-border card-sm bg-base-100 hover:border-primary/60">
        <div className="card-body flex-row items-center justify-between">
          <p className="text-sm text-base-content/70">{db.agent.log.length} things recorded, with the message behind each one</p>
          <span className="btn btn-xs">Open activity</span>
        </div>
      </Link>
    </>
  );
}
