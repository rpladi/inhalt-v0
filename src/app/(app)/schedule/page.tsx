"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHead, SectionTitle } from "@/components/ui";
import { MascotSays } from "@/components/mascot";
import { covers, findConflicts, upcomingConflicts } from "@/lib/calc";
import { addDays, formatDate, formatShortDate, parseDay, TODAY } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Booking } from "@/lib/types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(Date.UTC(year, month, 1));
  const start = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: start }, () => null);
  for (let d = 1; d <= days; d += 1) {
    cells.push(`${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  }
  return cells;
}

export default function SchedulePage() {
  const { db, overrule } = useStore();
  const [cursor, setCursor] = useState({ year: 2026, month: 11 });
  const [projectId, setProjectId] = useState("all");
  const [resource, setResource] = useState("all");

  const bookings = db.bookings
    .filter((b) => projectId === "all" || b.projectId === projectId)
    .filter((b) => resource === "all" || b.memberIds.includes(resource) || b.equipmentIds.includes(resource));

  const conflicts = findConflicts(db.bookings).filter((c) => !db.agent.overruled.includes(`${c.resourceId}-${c.from}`));
  const soon = upcomingConflicts(db.bookings, 14);
  const cells = monthGrid(cursor.year, cursor.month);
  const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(cursor.year, cursor.month, 1)),
  );
  const week = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i));
  const name = (c: { resourceType: string; resourceId: string }) =>
    c.resourceType === "member" ? db.members.find((m) => m.id === c.resourceId)?.name : db.equipment.find((q) => q.id === c.resourceId)?.name;

  return (
    <>
      <PageHead title="Schedule" lead="Shoots, edits and reviews. Inhalt raises a clash before you open this screen.">
        <Link href="/projects" className="btn btn-sm">
          Add a booking
        </Link>
      </PageHead>

      {soon.length > 0 && (
        <div className="alert alert-warning alert-soft mb-4 items-start">
          <MascotSays state="needs-you" size={24} title="Clashes in the next two weeks">
            {soon.map((c) => `${name(c)} on ${formatShortDate(c.from)}`).join(" · ")}
          </MascotSays>
        </div>
      )}

      <SectionTitle>This week</SectionTitle>
      <div className="grid gap-2 sm:grid-cols-7 mb-6">
        {week.map((day) => {
          const list = bookings.filter((b) => covers(b, day));
          return (
            <div key={day} className="card card-border card-sm bg-base-100">
              <div className="card-body gap-1 p-3">
                <p className="text-xs text-base-content/50">{formatShortDate(day)}</p>
                {list.map((b) => (
                  <div key={b.id} className="text-xs">
                    <p className="font-medium">{b.title}</p>
                    <p className="text-base-content/60">{b.kind}</p>
                  </div>
                ))}
                {list.length === 0 && <p className="text-xs text-base-content/30">Free</p>}
                {list.some((b) => b.kind === "Shoot") && (
                  <span className="badge badge-xs badge-success badge-soft">call time sent</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="join">
          <button
            type="button"
            className="btn btn-sm join-item"
            onClick={() => setCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 }))}
          >
            Previous month
          </button>
          <span className="btn btn-sm join-item btn-active pointer-events-none">{monthName}</span>
          <button
            type="button"
            className="btn btn-sm join-item"
            onClick={() => setCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 }))}
          >
            Next month
          </button>
        </div>
        <select className="select select-sm w-48" value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Filter by project">
          <option value="all">All projects</option>
          {db.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.client.name}
            </option>
          ))}
        </select>
        <select className="select select-sm w-52" value={resource} onChange={(e) => setResource(e.target.value)} aria-label="Filter by person or equipment">
          <option value="all">Anyone, any gear</option>
          {db.members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
          {db.equipment.map((q) => (
            <option key={q.id} value={q.id}>
              {q.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card card-border bg-base-100 mb-6 overflow-x-auto">
        <div className="card-body p-3">
          <div className="grid grid-cols-7 gap-1 min-w-[640px]">
            {WEEKDAYS.map((d) => (
              <p key={d} className="text-[11px] uppercase tracking-wide text-base-content/50 px-1">
                {d}
              </p>
            ))}
            {cells.map((day, i) => (
              <div
                key={day ?? `blank-${i}`}
                className={`min-h-20 rounded-field border p-1 text-xs ${
                  day === TODAY ? "border-primary bg-primary/5" : "border-base-200"
                }`}
              >
                {day && <p className="text-base-content/50">{parseDay(day).getUTCDate()}</p>}
                {day &&
                  bookings
                    .filter((b) => covers(b, day))
                    .map((b: Booking) => (
                      <p key={b.id} className="truncate badge badge-xs badge-ghost w-full justify-start mt-0.5">
                        {b.title}
                      </p>
                    ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <SectionTitle>Clashes</SectionTitle>
      <ul className="list bg-base-100 rounded-box border border-base-300 mb-6">
        {conflicts.map((c) => (
          <li key={`${c.resourceId}-${c.from}-${c.first.id}`} className="list-row items-center">
            <span className="status status-error" />
            <div className="min-w-0 grow">
              <p className="text-sm font-medium">
                {name(c)} is in two places on {formatDate(c.from)}
              </p>
              <p className="text-xs text-base-content/60">
                {c.first.title} · {c.second.title}
              </p>
            </div>
            <button type="button" className="btn btn-xs" onClick={() => overrule(`${c.resourceId}-${c.from}`)}>
              I sorted it
            </button>
          </li>
        ))}
        {conflicts.length === 0 && <li className="list-row text-sm text-base-content/50">No clashes in the schedule.</li>}
      </ul>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="stat bg-base-100 rounded-box border border-base-300">
          <p className="stat-title">Shoot days</p>
          <p className="stat-value text-2xl">{db.bookings.filter((b) => b.kind === "Shoot").length}</p>
        </div>
        <div className="stat bg-base-100 rounded-box border border-base-300">
          <p className="stat-title">Crew booked</p>
          <p className="stat-value text-2xl">{new Set(db.bookings.flatMap((b) => b.memberIds)).size}</p>
        </div>
        <div className="stat bg-base-100 rounded-box border border-base-300">
          <p className="stat-title">Kit booked</p>
          <p className="stat-value text-2xl">{new Set(db.bookings.flatMap((b) => b.equipmentIds)).size}</p>
        </div>
      </div>
    </>
  );
}
