"use client";

import Link from "next/link";
import { useState } from "react";
import { Mascot } from "./mascot";
import { AgentNote } from "./ui";
import { useLookups, useStore } from "@/lib/store";
import type { Decision, Draft, FeedItem } from "@/lib/agent-types";

/** One thing Inhalt cannot settle on its own. The recommended answer is first. */
export function DecisionCard({ decision, compact }: { decision: Decision; compact?: boolean }) {
  const { answer } = useStore();
  const { source, project } = useLookups();
  const client = decision.projectId ? project(decision.projectId)?.client.name : undefined;
  return (
    <div className={`card card-border bg-base-100 ${compact ? "card-sm" : ""} border-primary/60 border-l-4`}>
      <div className="card-body gap-2">
        <div className="flex items-start gap-3">
          <Mascot size={26} state="needs-you" />
          <div className="min-w-0 grow">
            <p className="font-semibold leading-snug">{decision.title}</p>
            <p className="text-sm text-base-content/70 mt-0.5">{decision.detail}</p>
            {client && <span className="badge badge-ghost badge-sm mt-2">{client}</span>}
          </div>
        </div>
        <p className="text-sm text-base-content/60">{decision.reasoning}</p>
        <AgentNote why={decision.reasoning} source={source(decision.sourceId)} confidence="check" label="Why I ask" />
        <div className="flex flex-wrap gap-2 mt-1">
          {decision.options.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`btn btn-sm ${option.recommended ? "btn-primary" : ""}`}
              onClick={() => answer(decision.id, option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AnsweredCard({ decision }: { decision: Decision }) {
  return (
    <div className="card card-border card-sm bg-base-100">
      <div className="card-body gap-1">
        <p className="text-sm">{decision.title}</p>
        <p className="text-xs text-base-content/60">You chose: {decision.answerLabel}</p>
      </div>
    </div>
  );
}

/** A message Inhalt wrote for a client. It only ever leaves on the owner's tap. */
export function DraftCard({ draft }: { draft: Draft }) {
  const { sendDraft, discardDraft, editDraft } = useStore();
  const { project, source } = useLookups();
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(draft.body);
  const client = project(draft.projectId)?.client.name;
  return (
    <div className={`card card-border bg-base-100 ${draft.state === "waiting" ? "border-primary/60 border-l-4" : ""}`}>
      <div className="card-body gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold leading-snug">{draft.title}</p>
            <p className="text-xs text-base-content/60 mt-0.5">To {draft.to}</p>
          </div>
          <span className={`badge badge-sm ${draft.state === "sent" ? "badge-success badge-soft" : draft.state === "discarded" ? "badge-ghost" : "badge-primary badge-soft"}`}>
            {draft.state === "waiting" ? "waiting on you" : draft.state}
          </span>
        </div>
        {editing ? (
          <textarea
            className="textarea w-full min-h-32"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            aria-label="Draft message"
          />
        ) : (
          <p className="text-sm whitespace-pre-line rounded-box bg-base-200/60 p-3">{draft.body}</p>
        )}
        <AgentNote why={draft.why} source={source(draft.sourceIds[0])} label="Why I wrote this" />
        {client && <span className="badge badge-ghost badge-sm">{client}</span>}
        {draft.state === "waiting" && (
          <div className="flex flex-wrap gap-2 mt-1">
            <button type="button" className="btn btn-sm btn-primary" onClick={() => sendDraft(draft.id)}>
              Send
            </button>
            {editing ? (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  editDraft(draft.id, body);
                  setEditing(false);
                }}
              >
                Save edit
              </button>
            ) : (
              <button type="button" className="btn btn-sm" onClick={() => setEditing(true)}>
                Edit
              </button>
            )}
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => discardDraft(draft.id)}>
              Discard
            </button>
          </div>
        )}
        {draft.state === "sent" && <p className="text-xs text-base-content/50">Sending is simulated. Nothing left the prototype.</p>}
      </div>
    </div>
  );
}

export function FeedList({ items, empty }: { items: FeedItem[]; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-base-content/50">{empty}</p>;
  return (
    <ul className="list bg-base-100 rounded-box border border-base-300">
      {items.map((item) => (
        <li key={item.id} className="list-row items-center">
          <span className={`status ${item.group === "stuck" ? "status-warning" : "status-neutral"}`} aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm">{item.text}</p>
            {item.detail && <p className="text-xs text-base-content/60">{item.detail}</p>}
          </div>
          {item.action && (
            <Link href={item.action.href} className="btn btn-xs">
              {item.action.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function StageBadge({ stage }: { stage?: string }) {
  if (!stage) return null;
  const tone = stage === "Live" || stage === "Delivered" ? "badge-success" : stage === "Client review" ? "badge-warning" : "badge-ghost";
  return <span className={`badge badge-sm badge-soft ${tone}`}>{stage}</span>;
}
