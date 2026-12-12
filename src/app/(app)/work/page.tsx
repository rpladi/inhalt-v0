"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHead, SectionTitle } from "@/components/ui";
import { StageBadge } from "@/components/agent-ui";
import { VIDEO_STAGES } from "@/lib/agent";
import { isDeliverableOverdue } from "@/lib/calc";
import { formatDate, relativeDue } from "@/lib/format";
import { useStore } from "@/lib/store";
import { APPROVALS, DELIVERABLE_STATUSES, type Approval, type DeliverableStatus } from "@/lib/types";

export default function WorkPage() {
  const store = useStore();
  const { db } = store;
  const [view, setView] = useState<"board" | "table">("board");
  const [query, setQuery] = useState("");
  const [projectId, setProjectId] = useState("all");
  const [status, setStatus] = useState<DeliverableStatus | "all">("all");
  const [approval, setApproval] = useState<Approval | "all">("all");
  const [owner, setOwner] = useState("all");

  const rows = db.deliverables
    .filter((d) => d.name.toLowerCase().includes(query.toLowerCase()))
    .filter((d) => projectId === "all" || d.projectId === projectId)
    .filter((d) => status === "all" || d.status === status)
    .filter((d) => approval === "all" || d.approval === approval)
    .filter((d) => owner === "all" || d.ownerId === (owner === "none" ? null : owner));

  const project = (id: string) => db.projects.find((p) => p.id === id);
  const member = (id: string | null) => db.members.find((m) => m.id === id);
  const blocker = (deliverableId: string) => {
    if (deliverableId === "d-up-4") return "Client silent 3 days";
    if (deliverableId === "d-up-5" && !db.agent.reassigned) return "Editor off sick";
    return null;
  };

  return (
    <>
      <PageHead title="Work" lead={`${db.deliverables.length} deliverables across ${db.projects.length} projects.`}>
        <div className="join">
          <button type="button" className={`btn btn-sm join-item ${view === "board" ? "btn-active" : ""}`} onClick={() => setView("board")}>
            Board
          </button>
          <button type="button" className={`btn btn-sm join-item ${view === "table" ? "btn-active" : ""}`} onClick={() => setView("table")}>
            Table
          </button>
        </div>
      </PageHead>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="search"
          className="input input-sm w-56"
          placeholder="Search deliverables"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search deliverables"
        />
        <select className="select select-sm w-44" value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Filter by project">
          <option value="all">All projects</option>
          {db.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.client.name}: {p.name}
            </option>
          ))}
        </select>
        <select
          className="select select-sm w-40"
          value={status}
          onChange={(e) => setStatus(e.target.value as DeliverableStatus | "all")}
          aria-label="Filter by status"
        >
          <option value="all">Any status</option>
          {DELIVERABLE_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          className="select select-sm w-44"
          value={approval}
          onChange={(e) => setApproval(e.target.value as Approval | "all")}
          aria-label="Filter by client approval"
        >
          <option value="all">Any approval</option>
          {APPROVALS.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select className="select select-sm w-40" value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Filter by owner">
          <option value="all">Anyone</option>
          <option value="none">Unassigned</option>
          {db.members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {view === "board" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {VIDEO_STAGES.map((stage) => {
            const items = rows.filter((d) => (db.agent.stages[d.id] ?? "Brief received") === stage);
            if (items.length === 0 && stage !== "Brief received") return null;
            return (
              <div key={stage}>
                <SectionTitle aside={<span className="text-xs text-base-content/50">{items.length}</span>}>{stage}</SectionTitle>
                <div className="flex flex-col gap-2">
                  {items.map((d) => {
                    const stuck = blocker(d.id);
                    return (
                      <div key={d.id} className={`card card-border card-sm bg-base-100 ${stuck ? "border-primary/60 border-l-4" : ""}`}>
                        <div className="card-body gap-1">
                          <p className="text-sm font-medium">{d.name}</p>
                          <p className="text-xs text-base-content/60">{project(d.projectId)?.client.name}</p>
                          {stuck && <p className="text-xs text-warning">{stuck}</p>}
                          <p className="text-xs text-base-content/50">
                            {member(d.ownerId)?.name ?? "Unassigned"} · {relativeDue(d.dueDate)}
                          </p>
                          {stuck === "Client silent 3 days" && (
                            <Link href="/drafts" className="btn btn-xs mt-1 w-fit">
                              Draft a nudge
                            </Link>
                          )}
                          {stuck === "Editor off sick" && (
                            <Link href="/agents" className="btn btn-xs mt-1 w-fit">
                              Reassign
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {items.length === 0 && <p className="text-xs text-base-content/40">Nothing here.</p>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto card card-border bg-base-100">
          <table className="table table-sm table-zebra">
            <thead>
              <tr>
                <th>Deliverable</th>
                <th>Project</th>
                <th>Stage</th>
                <th>Status</th>
                <th>Approval</th>
                <th>Revisions</th>
                <th>Owner</th>
                <th>Due</th>
                <th>Move it on</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const limit = db.agent.revisionLimits[d.id];
                return (
                  <tr key={d.id}>
                    <td className="font-medium">{d.name}</td>
                    <td>
                      <Link href={`/projects/${d.projectId}`} className="link link-hover">
                        {project(d.projectId)?.client.name}
                      </Link>
                    </td>
                    <td><StageBadge stage={db.agent.stages[d.id]} /></td>
                    <td>{d.status}</td>
                    <td>{d.approval}</td>
                    <td className={limit && d.revisions >= limit ? "text-warning font-medium" : ""}>
                      {limit ? `${d.revisions} of ${limit}` : d.revisions}
                    </td>
                    <td>{member(d.ownerId)?.name ?? "Unassigned"}</td>
                    <td className={isDeliverableOverdue(d) ? "text-error" : ""}>{formatDate(d.dueDate)}</td>
                    <td>
                      <div className="join">
                        <button type="button" className="btn btn-xs join-item" onClick={() => store.deliverableStep(d.id, "send")}>
                          Send
                        </button>
                        <button type="button" className="btn btn-xs join-item" onClick={() => store.deliverableStep(d.id, "changes")}>
                          Changes
                        </button>
                        <button type="button" className="btn btn-xs join-item" onClick={() => store.deliverableStep(d.id, "approve")}>
                          Approve
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
