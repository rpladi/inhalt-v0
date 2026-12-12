"use client";

import { useState } from "react";
import { Camera, Check, ChevronDown, IndianRupee, Mail, MessageCircle, Mic, User, type LucideIcon } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { useLookups, useStore } from "@/lib/store";
import type { AgentActivity, Channel, Decision, InboxItem } from "@/lib/types";
import { Mascot, type MascotState } from "./mascot";

export type Tone = "grey" | "orange" | "indigo" | "green" | "red" | "amber";

export function Pill({ tone = "grey", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} className="tab" onClick={() => onChange(t.id)}>
          {t.label}
          {t.count !== undefined && t.count > 0 && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export const CHANNEL: Record<Channel, { icon: LucideIcon; label: string }> = {
  email: { icon: Mail, label: "Email" },
  whatsapp: { icon: MessageCircle, label: "WhatsApp" },
  voice: { icon: Mic, label: "Voice note" },
  photo: { icon: Camera, label: "Bill photo" },
  upi: { icon: IndianRupee, label: "Payment message" },
  owner: { icon: User, label: "You" },
};

export function ChannelIcon({ channel, size = 14 }: { channel: Channel; size?: number }) {
  const Icon = CHANNEL[channel].icon;
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}

/** Where a record came from. Opens to show the original message, so nothing is taken on trust. */
export function SourceChip({ id }: { id: string }) {
  const { item } = useLookups();
  const [open, setOpen] = useState(false);
  const src = item(id);
  if (!src) return null;
  return (
    <span className="source">
      <button type="button" className="source-chip" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <ChannelIcon channel={src.channel} size={12} />
        {CHANNEL[src.channel].label} from {src.from.split(" (")[0]}
        <ChevronDown size={12} aria-hidden="true" className="source-caret" />
      </button>
      {open && <SourceQuote item={src} />}
    </span>
  );
}

export function SourceQuote({ item }: { item: InboxItem }) {
  return (
    <span className="source-quote">
      <span className="source-meta">
        {item.thread} · {formatDateTime(item.at)}
        {item.meta ? ` · ${item.meta}` : ""}
      </span>
      <span className="source-text">{item.text}</span>
    </span>
  );
}

export function Sources({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <div className="sources">
      {ids.map((id) => (
        <SourceChip key={id} id={id} />
      ))}
    </div>
  );
}

export function Confidence({ level }: { level: "sure" | "check" | "you" }) {
  if (level === "sure") return <Pill tone="green">Sure</Pill>;
  if (level === "check") return <Pill tone="amber">Check this</Pill>;
  return <Pill tone="orange">Needs you</Pill>;
}

export function Simulated({ children = "Simulated" }: { children?: React.ReactNode }) {
  return <span className="simulated">{children}</span>;
}

export function EmptyState({ state = "idle", title, children }: { state?: MascotState; title: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <Mascot state={state} size="md" decorative />
      <div>
        <div className="empty-title">{title}</div>
        {children && <p className="muted">{children}</p>}
      </div>
    </div>
  );
}

/** One question from Inhalt, answered with one tap. */
export function DecisionCard({ decision }: { decision: Decision }) {
  const { resolveDecision } = useStore();
  const { project } = useLookups();
  const p = project(decision.projectId);
  const permission = decision.kind === "change-request" || decision.kind === "share-statement";
  if (decision.status === "resolved") {
    return (
      <article className="decision resolved">
        <Check size={16} aria-hidden="true" />
        <div>
          <div className="decision-title">{decision.title}</div>
          <div className="muted small">You chose: {decision.resolution?.label}</div>
        </div>
      </article>
    );
  }
  return (
    <article className="decision">
      <div className="decision-head">
        <Pill tone={permission ? "orange" : "amber"}>{permission ? "Needs your OK" : decision.kind === "confirm" ? "Confirm" : "Check this"}</Pill>
        {p && <span className="muted small">{p.client.name}</span>}
      </div>
      <h3 className="decision-title">{decision.title}</h3>
      <p className="decision-understood">{decision.understood}</p>
      <p className="decision-why">{decision.uncertainty}</p>
      <Sources ids={decision.sourceIds} />
      <div className="decision-options">
        {decision.options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`btn ${o.recommended ? "btn-primary" : "btn-outline"}`}
            onClick={() => resolveDecision(decision.id, o.id, o.label)}
          >
            <span>{o.label}</span>
            {o.hint && <span className="btn-hint">{o.hint}</span>}
          </button>
        ))}
      </div>
    </article>
  );
}

const KIND_LABEL: Record<AgentActivity["kind"], string> = {
  read: "Read",
  extracted: "Recorded",
  moved: "Moved",
  matched: "Matched",
  noticed: "Noticed",
  asked: "Asked you",
  prepared: "Prepared",
  confirmed: "Confirmed",
  corrected: "Your correction",
  learned: "Learned",
  shared: "Shared",
};

export function ActivityRow({ a, showProject = true }: { a: AgentActivity; showProject?: boolean }) {
  const { project } = useLookups();
  const p = project(a.projectId);
  const tone: Tone = a.status === "awaiting" ? "orange" : a.kind === "corrected" ? "indigo" : a.kind === "noticed" ? "amber" : "green";
  return (
    <li className="activity">
      <span className={`activity-dot ${tone}`} aria-hidden="true" />
      <div className="activity-body">
        <div className="activity-top">
          <span className="activity-title">{a.title}</span>
          <span className="muted small nowrap">{formatDateTime(a.at)}</span>
        </div>
        <p className="activity-why">{a.why}</p>
        <div className="activity-meta">
          <Pill tone={tone}>{a.status === "awaiting" ? "Waiting for you" : KIND_LABEL[a.kind]}</Pill>
          {a.status === "auto" && <span className="muted small">Done automatically</span>}
          {showProject && p && <span className="muted small">{p.client.name}</span>}
        </div>
        <Sources ids={a.sourceIds} />
      </div>
    </li>
  );
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {initials}
    </span>
  );
}
