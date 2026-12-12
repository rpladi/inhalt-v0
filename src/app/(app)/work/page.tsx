"use client";

import { useState } from "react";
import { AlertTriangle, Sparkles } from "lucide-react";
import { clientsOf, stageOf } from "@/lib/agent";
import { relativeDue, formatShortDate, daysBetween, TODAY } from "@/lib/format";
import { useLookups, useStore } from "@/lib/store";
import { WORK_STAGES, type Deliverable, type WorkStage } from "@/lib/types";
import { EmptyState, PageHeader, SourceChip } from "@/components/ui";

function VideoCard({ d }: { d: Deliverable }) {
  const { db, setStage } = useStore();
  const { project, member } = useLookups();
  const [open, setOpen] = useState(false);
  const w = db.work[d.id];
  const p = project(d.projectId)!;
  const stage = stageOf(db, d);
  const done = stage === "Delivered" || stage === "Live";
  const diff = daysBetween(TODAY, d.dueDate);
  return (
    <article className={`video ${w?.blocker ? "blocked" : ""}`}>
      <button type="button" className="video-main" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="video-client">{p.client.name}</span>
        <span className="video-name">{d.name.replace(/^Promo video \d: /, "")}</span>
        <span className="video-meta">
          {w?.format && <span>{w.format}</span>}
          <span className={!done && diff < 0 ? "due overdue" : !done && diff <= 3 ? "due soon" : ""}>
            {done ? `Due ${formatShortDate(d.dueDate)}` : relativeDue(d.dueDate)}
          </span>
        </span>
        {w?.blocker && (
          <span className="video-blocker">
            <AlertTriangle size={13} aria-hidden="true" /> {w.blocker}
          </span>
        )}
      </button>
      {open && (
        <div className="video-detail">
          <div className="muted small">
            {member(d.ownerId)?.name ?? "No owner yet"}, due {formatShortDate(d.dueDate)}, {d.revisions} {d.revisions === 1 ? "revision" : "revisions"} so far
          </div>
          {w?.note && (
            <p className="video-note">
              <Sparkles size={13} aria-hidden="true" /> {w.note}
            </p>
          )}
          {w?.sourceId && <SourceChip id={w.sourceId} />}
          <label className="field-inline">
            <span>Stage</span>
            <select className="input input-sm" value={stage} onChange={(e) => setStage(d.id, e.target.value as WorkStage)}>
              {WORK_STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
      )}
    </article>
  );
}

export default function WorkPage() {
  const { db } = useStore();
  const [client, setClient] = useState("all");
  const [blockedOnly, setBlockedOnly] = useState(false);
  const clients = clientsOf(db);
  const videos = db.deliverables.filter((d) => {
    const p = db.projects.find((x) => x.id === d.projectId)!;
    if (client !== "all" && p.client.name !== client) return false;
    if (blockedOnly && !db.work[d.id]?.blocker) return false;
    return true;
  });
  const blocked = db.deliverables.filter((d) => db.work[d.id]?.blocker).length;

  return (
    <div className="page">
      <PageHeader title="Work" sub="Every video, where it stands and what's in the way. Inhalt moves them as messages come in; tap one to see why or to correct it." />
      <div className="filters">
        <div className="chips" role="group" aria-label="Client">
          <button type="button" className="chip" aria-pressed={client === "all"} onClick={() => setClient("all")}>
            All clients
          </button>
          {clients.map((c) => (
            <button key={c.slug} type="button" className="chip" aria-pressed={client === c.name} onClick={() => setClient(c.name)}>
              {c.name}
            </button>
          ))}
        </div>
        <label className="toggle-inline">
          <input type="checkbox" checked={blockedOnly} onChange={(e) => setBlockedOnly(e.target.checked)} />
          Only blocked ({blocked})
        </label>
      </div>
      {videos.length === 0 ? (
        <EmptyState title="No videos match">Try another client, or turn off the blocked filter.</EmptyState>
      ) : (
        <div className="board">
          {WORK_STAGES.map((s) => {
            const col = videos.filter((d) => stageOf(db, d) === s).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
            return (
              <section key={s} className="column" aria-label={s}>
                <h2 className="column-head">
                  {s} <span className="column-count">{col.length}</span>
                </h2>
                <div className="column-body">
                  {col.map((d) => (
                    <VideoCard key={d.id} d={d} />
                  ))}
                  {col.length === 0 && <p className="column-empty">Nothing here</p>}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
