"use client";

import { useState } from "react";
import { PageHead, SectionTitle } from "@/components/ui";
import { MascotSays } from "@/components/mascot";
import { SOURCE_LABEL } from "@/lib/agent-types";
import { formatDate, formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

const KINDS = ["client", "person", "video", "promise", "vendor", "preference", "gear"] as const;

export default function BrainPage() {
  const { db, correctFact, deleteFact } = useStore();
  const [view, setView] = useState<"graph" | "list">("graph");
  const [kind, setKind] = useState<string>("all");
  const [selected, setSelected] = useState<string | null>(db.agent.facts[0]?.id ?? null);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");

  const facts = db.agent.facts.filter((f) => kind === "all" || f.subjectKind === kind);
  const fact = db.agent.facts.find((f) => f.id === selected) ?? facts[0];
  const source = db.agent.messages.find((m) => m.id === fact?.sourceId);

  // The graph is drawn from the facts themselves: subjects become nodes, facts become edges.
  const nodes = (() => {
    const subjects = [...new Set(facts.map((f) => f.subject))];
    const radius = 130;
    return subjects.map((subject, i) => {
      const angle = (i / subjects.length) * Math.PI * 2;
      return {
        subject,
        x: 180 + radius * Math.cos(angle),
        y: 160 + radius * Math.sin(angle) * 0.8,
        count: facts.filter((f) => f.subject === subject).length,
        kind: facts.find((f) => f.subject === subject)?.subjectKind ?? "client",
      };
    });
  })();

  const handovers = db.agent.reassigned;

  return (
    <>
      <PageHead title="Studio brain" lead={`${db.agent.facts.length} facts, each with the message it came from.`}>
        <div className="join">
          <button type="button" className={`btn btn-sm join-item ${view === "graph" ? "btn-active" : ""}`} onClick={() => setView("graph")}>
            Graph
          </button>
          <button type="button" className={`btn btn-sm join-item ${view === "list" ? "btn-active" : ""}`} onClick={() => setView("list")}>
            List
          </button>
        </div>
      </PageHead>

      <div className="flex flex-wrap gap-1 mb-4">
        <button type="button" className={`badge ${kind === "all" ? "badge-primary" : "badge-ghost"}`} onClick={() => setKind("all")}>
          Everything
        </button>
        {KINDS.map((k) => (
          <button key={k} type="button" className={`badge ${kind === k ? "badge-primary" : "badge-ghost"}`} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 card card-border bg-base-100">
          <div className="card-body">
            {view === "graph" ? (
              <svg viewBox="0 0 360 320" className="w-full h-[340px]" role="img" aria-label="What Inhalt knows, as a graph">
                <circle cx="180" cy="160" r="26" className="fill-primary" />
                <text x="180" y="164" textAnchor="middle" className="fill-primary-content text-[9px]">
                  Studio
                </text>
                {nodes.map((node) => (
                  <g key={node.subject}>
                    <line x1="180" y1="160" x2={node.x} y2={node.y} className="stroke-base-300" strokeWidth="1" />
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={10 + node.count}
                      className={`cursor-pointer ${
                        fact?.subject === node.subject ? "fill-secondary" : "fill-base-300"
                      }`}
                      onClick={() => setSelected(facts.find((f) => f.subject === node.subject)?.id ?? null)}
                    />
                    <text x={node.x} y={node.y + 26 + node.count} textAnchor="middle" className="fill-base-content text-[8px]">
                      {node.subject}
                    </text>
                  </g>
                ))}
              </svg>
            ) : (
              <ul className="list">
                {facts.map((f) => (
                  <li key={f.id} className="list-row items-center">
                    <span className="badge badge-sm badge-ghost">{f.subjectKind}</span>
                    <div className="min-w-0 grow">
                      <p className="text-sm">{f.text}</p>
                      <p className="text-xs text-base-content/60">
                        {f.subject} · learned {formatDate(f.learnedAt.slice(0, 10))}
                        {f.corrected ? " · you corrected this" : ""}
                      </p>
                    </div>
                    <button type="button" className="btn btn-xs" onClick={() => setSelected(f.id)}>
                      Open
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {fact && (
            <div className="card card-border bg-base-100">
              <div className="card-body gap-2">
                <SectionTitle>{fact.subject}</SectionTitle>
                {editing ? (
                  <textarea className="textarea w-full" value={text} onChange={(e) => setText(e.target.value)} aria-label="Correct this fact" />
                ) : (
                  <p className="text-sm">{fact.text}</p>
                )}
                <p className="text-xs text-base-content/60">
                  Learned {formatDate(fact.learnedAt.slice(0, 10))} · {fact.confidence === "sure" ? "Sure" : "Worth a check"}
                </p>
                {source && (
                  <div className="rounded-box bg-base-200/60 p-3 text-xs">
                    <p className="uppercase tracking-wide text-base-content/50">
                      {SOURCE_LABEL[source.kind]} · {source.from} · {formatDateTime(source.at)}
                    </p>
                    <p className="mt-1">{source.text}</p>
                  </div>
                )}
                {fact.previousText && (
                  <p className="text-xs text-base-content/50">I used to have: &ldquo;{fact.previousText}&rdquo;</p>
                )}
                <div className="flex gap-2">
                  {editing ? (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        correctFact(fact.id, text);
                        setEditing(false);
                      }}
                    >
                      Save correction
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        setText(fact.text);
                        setEditing(true);
                      }}
                    >
                      Correct
                    </button>
                  )}
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => deleteFact(fact.id)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>Handover notes</SectionTitle>
              <MascotSays size={22} state="working">
                When work moves to someone else, I write what they need from here.
              </MascotSays>
              {handovers ? (
                <div className="rounded-box border border-base-300 p-3 text-sm">
                  <p className="font-medium">Promo video 5 · {handovers.from} to {handovers.to}</p>
                  <ul className="text-xs text-base-content/70 mt-1 list-disc pl-4">
                    <li>Promised: five videos, delivery by the 20th</li>
                    <li>Client asks: Hinglish voice-over, two revisions</li>
                    <li>Last message: Ananya approved video 2 this morning</li>
                    <li>Next step: first cut by Thursday</li>
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-base-content/60">No handover yet. Play the editor-sick message to see one.</p>
              )}
            </div>
          </div>

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>Corrections you made</SectionTitle>
              <ul className="text-sm flex flex-col gap-2">
                {db.agent.facts.filter((f) => f.corrected).map((f) => (
                  <li key={f.id}>
                    <span className="line-through text-base-content/50">{f.previousText}</span>
                    <span className="block">{f.text}</span>
                  </li>
                ))}
                {db.agent.facts.filter((f) => f.corrected).length === 0 && (
                  <li className="text-base-content/50">Nothing corrected yet. Change any fact and I will use your version.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
