"use client";

import { DecisionCard } from "@/components/agent-ui";
import { Mascot, MascotSays } from "@/components/mascot";
import { PageHead, SectionTitle } from "@/components/ui";
import { openDecisions } from "@/lib/agent";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

const AGENTS = [
  {
    name: "Owner agent",
    person: "You",
    job: "Keeps your top 5 and your rules",
    alone: "Ranks the day, writes the morning update, drafts messages",
    asks: "Anything to a client or about money",
  },
  {
    name: "Producer agent",
    person: "Riya Sharma",
    job: "Keeps shoots and crew moving",
    alone: "Call times, chasing the crew, booking confirmations",
    asks: "Moving a shoot day",
  },
  {
    name: "Editor agent",
    person: "Neha Iyer and Arjun Rao",
    job: "Keeps cuts on time",
    alone: "Status answers, file handovers",
    asks: "Promising a date to a client",
  },
  {
    name: "Assistant agent",
    person: "Meera Pillai",
    job: "Keeps the small things recorded",
    alone: "Logging bills and footage",
    asks: "Anything a client will see",
  },
];

const HANDOFFS = [
  { at: "2026-12-11T03:44:00.000Z", text: "Producer agent asked the Editor agent for video 4's status", detail: "No human message needed" },
  { at: "2026-12-11T03:44:30.000Z", text: "Editor agent answered: first cut Thursday", detail: "From Neha's last message and the edit log" },
  { at: "2026-12-11T03:45:00.000Z", text: "Producer agent updated the Urban Plant record", detail: "Stage moved to Edit" },
];

export default function AgentsPage() {
  const { db } = useStore();
  const reassignment = openDecisions(db).find((d) => d.title.startsWith("Move video 5"));
  const done = db.agent.reassigned;

  return (
    <>
      <PageHead title="Agents" lead="One agent per person, and the handoffs between them.">
        <span className="badge badge-ghost">vision preview</span>
      </PageHead>

      <div className="alert alert-soft mb-5 items-start">
        <MascotSays size={24} title="This page is where Inhalt is going, not what it does today.">
          It comes from mentor feedback rather than the PRD, so it is visible and clickable but not part of the working scope.
        </MascotSays>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {AGENTS.map((agent) => (
          <div key={agent.name} className="card card-border card-sm bg-base-100">
            <div className="card-body gap-1">
              <div className="flex items-center gap-2">
                <Mascot size={22} />
                <p className="font-semibold text-sm">{agent.name}</p>
              </div>
              <p className="text-xs text-base-content/60">{agent.person}</p>
              <p className="text-sm">{agent.job}</p>
              <p className="text-[11px] uppercase tracking-wide text-base-content/50 mt-1">Alone</p>
              <p className="text-xs">{agent.alone}</p>
              <p className="text-[11px] uppercase tracking-wide text-base-content/50 mt-1">Asks first</p>
              <p className="text-xs">{agent.asks}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <SectionTitle>Agent to agent, today</SectionTitle>
          <ul className="timeline timeline-vertical timeline-compact timeline-snap-icon bg-base-100 rounded-box border border-base-300 p-4">
            {HANDOFFS.map((item, i) => (
              <li key={item.at}>
                {i > 0 && <hr />}
                <div className="timeline-middle">
                  <Mascot size={16} />
                </div>
                <div className="timeline-end timeline-box text-sm">
                  {item.text}
                  <span className="block text-xs text-base-content/60">
                    {formatDateTime(item.at)} · {item.detail}
                  </span>
                </div>
                {i < HANDOFFS.length - 1 && <hr />}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <SectionTitle>A workflow that improved itself</SectionTitle>
          {reassignment ? (
            <DecisionCard decision={reassignment} />
          ) : done ? (
            <div className="card card-border bg-base-100">
              <div className="card-body gap-2">
                <MascotSays state="done" title={`Video 5's edit moved to ${done.to}`}>
                  Picked from who was free, who had cut for this client before, and the Thursday deadline. A handover note went with it.
                </MascotSays>
              </div>
            </div>
          ) : (
            <div className="card card-border bg-base-100">
              <div className="card-body gap-2 text-sm text-base-content/70">
                Play the editor-sick message in Demo controls to watch this run.
              </div>
            </div>
          )}

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>The second time</SectionTitle>
              <p className="text-sm text-base-content/70">
                You let me do this on my own on 4 December, so last Tuesday I reassigned an edit and told you afterwards. The human step is gone.
              </p>
              <div className="flex items-center gap-2">
                <span className="badge badge-soft badge-secondary">rule on</span>
                <span className="text-xs text-base-content/60">Change it in Settings, under what Inhalt may do on its own.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
