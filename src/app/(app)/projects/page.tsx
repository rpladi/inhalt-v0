"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHead } from "@/components/ui";
import { StageBadge } from "@/components/agent-ui";
import { attentionFor, projectFinancials, projectProgress } from "@/lib/calc";
import { formatDate, formatMoney, formatPercent, relativeDue } from "@/lib/format";
import { useStore } from "@/lib/store";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/types";

type Deadline = "all" | "overdue" | "30";

export default function ProjectsPage() {
  const { db } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ProjectStatus | "all">("all");
  const [deadline, setDeadline] = useState<Deadline>("all");
  const [needsYou, setNeedsYou] = useState(false);

  const rows = db.projects
    .map((project) => ({
      project,
      money: projectFinancials(project, db.expenses),
      progress: projectProgress(project.id, db.deliverables),
      reasons: attentionFor(project, db),
    }))
    .filter(({ project }) => {
      const haystack = `${project.name} ${project.client.name} ${project.code}`.toLowerCase();
      return haystack.includes(query.toLowerCase());
    })
    .filter(({ project }) => status === "all" || project.status === status)
    .filter(({ project }) => {
      if (deadline === "all") return true;
      if (deadline === "overdue") return project.deadline < "2026-12-11" && project.status !== "Delivered";
      return project.deadline <= "2027-01-10";
    })
    .filter((row) => !needsYou || row.reasons.length > 0 || db.agent.decisions.some((d) => d.state === "open" && d.projectId === row.project.id));

  return (
    <>
      <PageHead
        title="Projects"
        lead="The full project list. Inhalt creates these from briefs, and you can still make one by hand."
      >
        <Link href="/projects/new" className="btn btn-sm btn-primary">
          New project
        </Link>
      </PageHead>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="search"
          className="input input-sm w-64"
          placeholder="Search project, client or code"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search projects"
        />
        <select
          className="select select-sm w-44"
          value={status}
          onChange={(e) => setStatus(e.target.value as ProjectStatus | "all")}
          aria-label="Filter by status"
        >
          <option value="all">Any status</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className="select select-sm w-44"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value as Deadline)}
          aria-label="Filter by deadline"
        >
          <option value="all">Any deadline</option>
          <option value="overdue">Past deadline</option>
          <option value="30">Next 30 days</option>
        </select>
        <label className="label text-sm">
          <input type="checkbox" className="checkbox checkbox-sm" checked={needsYou} onChange={(e) => setNeedsYou(e.target.checked)} />
          Needs you
        </label>
      </div>

      <div className="overflow-x-auto card card-border bg-base-100">
        <table className="table table-sm table-zebra">
          <thead>
            <tr>
              <th>Code</th>
              <th>Project</th>
              <th>Client</th>
              <th>Status</th>
              <th>Stage of the next video</th>
              <th>Deadline</th>
              <th>Progress</th>
              <th>Fee</th>
              <th>Budget used</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ project, money, progress, reasons }) => {
              const next = db.deliverables.find((d) => d.projectId === project.id && d.status !== "Delivered");
              return (
                <tr key={project.id}>
                  <td className="font-mono text-xs">{project.code}</td>
                  <td className="font-medium">
                    {reasons.length > 0 && <span className="status status-warning mr-2" aria-label="Needs attention" />}
                    {project.name}
                  </td>
                  <td>{project.client.name}</td>
                  <td>
                    <span className="badge badge-sm badge-ghost">{project.status}</span>
                  </td>
                  <td>
                    <StageBadge stage={next ? db.agent.stages[next.id] : undefined} />
                  </td>
                  <td className={project.deadline < "2026-12-11" && project.status !== "Delivered" ? "text-error" : ""}>
                    {formatDate(project.deadline)}
                    <span className="block text-xs text-base-content/50">{relativeDue(project.deadline)}</span>
                  </td>
                  <td>
                    <progress className="progress progress-primary w-20" value={progress.ratio} max={1} />
                  </td>
                  <td>{formatMoney(money.contract)}</td>
                  <td className={money.budgetUsed >= 0.9 ? "text-warning font-medium" : ""}>{formatPercent(money.budgetUsed)}</td>
                  <td>
                    <Link href={`/projects/${project.id}`} className="btn btn-xs">
                      Open
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
