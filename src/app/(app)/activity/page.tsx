"use client";

import { useState } from "react";
import { PageHead } from "@/components/ui";
import { SOURCE_LABEL } from "@/lib/agent-types";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

const FILTERS = ["Everything", "On its own", "You approved", "Corrected", "By hand"] as const;
type Filter = (typeof FILTERS)[number];

const MATCH: Record<Filter, string[]> = {
  Everything: [],
  "On its own": ["auto"],
  "You approved": ["approved"],
  Corrected: ["corrected"],
  "By hand": ["manual"],
};

export default function ActivityPage() {
  const { db } = useStore();
  const [filter, setFilter] = useState<Filter>("Everything");
  const rows = db.agent.log.filter((entry) => MATCH[filter].length === 0 || MATCH[filter].includes(entry.how));

  return (
    <>
      <PageHead title="Activity" lead="Everything Inhalt did, why, from which message, and whether it waited for you." />

      <div className="join mb-4">
        {FILTERS.map((name) => (
          <button key={name} type="button" className={`btn btn-sm join-item ${filter === name ? "btn-active" : ""}`} onClick={() => setFilter(name)}>
            {name}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto card card-border bg-base-100">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>When</th>
              <th>What I did</th>
              <th>Why</th>
              <th>From which message</th>
              <th>How</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry) => {
              const source = db.agent.messages.find((m) => m.id === entry.sourceId);
              const project = db.projects.find((p) => p.id === entry.projectId);
              return (
                <tr key={entry.id}>
                  <td className="whitespace-nowrap text-xs text-base-content/60">{formatDateTime(entry.at)}</td>
                  <td>
                    {entry.what}
                    {project && <span className="block text-xs text-base-content/50">{project.client.name}</span>}
                  </td>
                  <td className="text-base-content/70">{entry.why}</td>
                  <td className="text-xs text-base-content/60">
                    {source ? `${SOURCE_LABEL[source.kind]}: ${source.text.slice(0, 60)}${source.text.length > 60 ? "…" : ""}` : "The record"}
                  </td>
                  <td>
                    <span className={`badge badge-sm ${entry.how === "auto" ? "badge-secondary badge-soft" : "badge-ghost"}`}>
                      {entry.how === "auto" ? "on its own" : entry.how === "manual" ? "by hand" : entry.how}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-base-content/50 mt-3">Nothing here is hidden from you, and every scripted source is simulated.</p>
    </>
  );
}
