"use client";

import { useState } from "react";
import { ActivityRow, EmptyState, PageHeader, Tabs } from "@/components/ui";
import { useStore } from "@/lib/store";

type Filter = "all" | "awaiting" | "auto" | "noticed" | "corrected";

export default function ActivityPage() {
  const { db } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const rows = db.agentLog.filter((a) =>
    filter === "all" ? true : filter === "awaiting" ? a.status === "awaiting" : filter === "auto" ? a.status === "auto" : a.kind === filter,
  );
  const count = (f: Filter) => db.agentLog.filter((a) => (f === "awaiting" ? a.status === "awaiting" : f === "auto" ? a.status === "auto" : a.kind === f)).length;
  return (
    <div className="page narrow">
      <PageHeader title="Activity" sub="Everything Inhalt did, why it did it and what it read. Tap a source to see the original message." />
      <Tabs<Filter>
        label="Filter activity"
        value={filter}
        onChange={setFilter}
        tabs={[
          { id: "all", label: "All" },
          { id: "awaiting", label: "Waiting for you", count: count("awaiting") },
          { id: "auto", label: "Done automatically" },
          { id: "noticed", label: "Noticed" },
          { id: "corrected", label: "Your corrections" },
        ]}
      />
      {rows.length ? (
        <ul className="activity-list card">{rows.map((a) => <ActivityRow key={a.id} a={a} />)}</ul>
      ) : (
        <EmptyState title={filter === "awaiting" ? "Nothing waiting for you" : "Nothing here yet"}>
          {filter === "corrected" ? "When you fix something Inhalt recorded, it shows here and Inhalt keeps your version." : undefined}
        </EmptyState>
      )}
    </div>
  );
}
