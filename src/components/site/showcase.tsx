"use client";

import Link from "next/link";
import { useState } from "react";

/**
 * The screens of the running prototype, described rather than screenshotted: the old
 * FrameWorks captures are out of date, and a mocked-up screenshot would misrepresent
 * what the build does. Each tab links to the live screen.
 */
const VIEWS = [
  {
    id: "home",
    label: "Home",
    href: "/home",
    lead: "The morning briefing, then the studio.",
    points: [
      "The top five things that need you, each with the message it came from.",
      "What Inhalt recorded while you were away, and what it is waiting on.",
      "Every number the old studio tracker had is still a scroll away: shoots today, approvals, due dates, clashes.",
    ],
  },
  {
    id: "work",
    label: "Work",
    href: "/work",
    lead: "Every video, by the stage a client would name.",
    points: [
      "Brief received, script approved, shoot, edit, client review, delivered, live.",
      "Board or table, filtered by client, stage, owner, approval and due date.",
      "Move a video yourself, or let Inhalt move it when the client says yes in the group.",
    ],
  },
  {
    id: "money",
    label: "Money",
    href: "/money",
    lead: "The full accounting model, not a summary of it.",
    points: [
      "Contracted and recognised revenue, forecast and realised profit, margins and budget use.",
      "Expenses by category, compared across projects to show what caused an overrun.",
      "Expenses Inhalt recorded from a voice note or a bill photo, each with its source.",
    ],
  },
  {
    id: "drafts",
    label: "Drafts",
    href: "/drafts",
    lead: "Messages Inhalt wrote for a client. You send them.",
    points: [
      "An approval request, a status update, a budget warning, a nudge on a silent approval.",
      "Send, edit or discard. Nothing a client reads leaves without your tap.",
      "Call times to your own crew are the one thing Inhalt may send on its own, if you allow it.",
    ],
  },
  {
    id: "brain",
    label: "Studio brain",
    href: "/brain",
    lead: "What Inhalt believes, and where it read it.",
    points: [
      "Clients, people, rates, preferences and promises, each traced to a message.",
      "Correct or delete any fact; the correction is kept and shown on the record.",
      "A handover note for anyone picking up a project, written from the same facts.",
    ],
  },
  {
    id: "mobile",
    label: "Phone",
    href: "/m",
    lead: "Current state and the next action. No forms.",
    points: [
      "Needs you, happening, not happening. That is the whole day.",
      "Tell Inhalt by voice in Hindi or English, and see what it will record before it does.",
      "Money on the phone shows where things stand, never a forecast or a form.",
    ],
  },
] as const;

export function Showcase() {
  const [active, setActive] = useState<(typeof VIEWS)[number]["id"]>("home");
  const view = VIEWS.find((v) => v.id === active)!;

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Product screens" className="tabs tabs-box w-fit">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={v.id === active}
            className={`tab ${v.id === active ? "tab-active" : ""}`}
            onClick={() => setActive(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={view.label} className="card card-border bg-base-100">
        <div className="card-body gap-3">
          <h3 className="text-xl font-semibold">{view.lead}</h3>
          <ul className="flex flex-col gap-2">
            {view.points.map((p) => (
              <li key={p} className="text-sm text-base-content/70 pl-4 border-l-2 border-primary/40">
                {p}
              </li>
            ))}
          </ul>
          <Link href={view.href} className="btn btn-sm btn-primary w-fit mt-1">
            Open the {view.label.toLowerCase()} screen
          </Link>
        </div>
      </div>
    </div>
  );
}
