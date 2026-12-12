"use client";

import { useState } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { Confidence, EmptyState, PageHeader, Pill, Sources, Tabs } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { BrainFact } from "@/lib/types";

type Topic = "all" | BrainFact["topic"];

const TOPICS: { id: Topic; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "client", label: "Clients" },
  { id: "people", label: "People" },
  { id: "commitments", label: "Commitments" },
  { id: "money", label: "Money" },
  { id: "workflow", label: "How you work" },
  { id: "preferences", label: "Preferences" },
];

function Fact({ f }: { f: BrainFact }) {
  const { updateFact, removeFact } = useStore();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [value, setValue] = useState(f.value);
  return (
    <li className="fact card pad">
      <div className="fact-top">
        <div>
          <div className="muted small">
            {f.about ? `${f.about}, ` : ""}
            {f.label}
          </div>
          {editing ? (
            <form
              className="fact-edit"
              onSubmit={(e) => {
                e.preventDefault();
                if (value.trim()) updateFact(f.id, value.trim());
                setEditing(false);
              }}
            >
              <input className="input" value={value} onChange={(e) => setValue(e.target.value)} aria-label={`Correct ${f.label}`} autoFocus />
              <button className="btn btn-primary btn-sm" type="submit">
                Save
              </button>
              <button
                className="btn btn-ghost btn-sm"
                type="button"
                onClick={() => {
                  setValue(f.value);
                  setEditing(false);
                }}
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="fact-value">{f.value}</div>
          )}
        </div>
        {f.editedByOwner ? <Pill tone="indigo">Set by you</Pill> : <Confidence level={f.confidence} />}
      </div>
      <div className="fact-foot">
        <span className="muted small">Learned {formatDateTime(f.learnedAt)}</span>
        <Sources ids={f.sourceIds} />
        <span className="fact-actions">
          {confirming ? (
            <>
              <span className="small">Forget this?</span>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => removeFact(f.id)}>
                Forget
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>
                Keep
              </button>
            </>
          ) : (
            <>
              <button type="button" className="icon-btn" aria-label={`Correct ${f.label}`} onClick={() => setEditing(true)}>
                <Pencil size={15} />
              </button>
              <button type="button" className="icon-btn" aria-label={`Forget ${f.label}`} onClick={() => setConfirming(true)}>
                <Trash2 size={15} />
              </button>
            </>
          )}
        </span>
      </div>
    </li>
  );
}

export default function BrainPage() {
  const { db } = useStore();
  const [topic, setTopic] = useState<Topic>("all");
  const [q, setQ] = useState("");
  const facts = db.brain.filter(
    (f) => (topic === "all" || f.topic === topic) && `${f.about ?? ""} ${f.label} ${f.value}`.toLowerCase().includes(q.toLowerCase()),
  );
  const check = db.brain.filter((f) => f.confidence === "check" && !f.editedByOwner).length;
  return (
    <div className="page narrow">
      <PageHeader
        title="Inhalt Brain"
        sub="What Inhalt remembers about your clients, people and way of working, and where it learned each thing. If something is wrong, correct it and Inhalt uses your version."
      />
      {check > 0 && (
        <p className="callout">
          {check} {check === 1 ? "thing is" : "things are"} marked <strong>Check this</strong>: Inhalt picked it up once and isn&apos;t sure it&apos;s a rule.
        </p>
      )}
      <div className="filters">
        <Tabs<Topic> label="Topics" value={topic} onChange={setTopic} tabs={TOPICS} />
        <label className="search">
          <Search size={15} aria-hidden="true" />
          <input className="input" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search Inhalt Brain" />
        </label>
      </div>
      {facts.length ? (
        <ul className="facts">{facts.map((f) => <Fact key={f.id} f={f} />)}</ul>
      ) : (
        <EmptyState title="Nothing matches">Try another topic or search.</EmptyState>
      )}
    </div>
  );
}
