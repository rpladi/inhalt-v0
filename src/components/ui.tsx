"use client";

import Link from "next/link";
import { useState } from "react";
import { Mascot } from "./mascot";
import { SOURCE_LABEL, type Confidence, type SourceMessage } from "@/lib/agent-types";
import { formatDateTime } from "@/lib/format";

/** Page title and the row of controls beside it. */
export function PageHead({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
      <div className="min-w-0">
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
        {lead && <p className="text-sm text-base-content/60 mt-0.5">{lead}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 mb-2">
      <h2 className="text-sm font-semibold text-base-content/70">{children}</h2>
      {aside}
    </div>
  );
}

/**
 * The one marker for work the agent did. It opens to show the message Inhalt read,
 * why it concluded what it did, and how sure it is.
 */
export function AgentNote({
  why,
  source,
  confidence = "sure",
  label = "Inhalt",
}: {
  why: string;
  source?: SourceMessage;
  confidence?: Confidence;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className="inline-block align-middle">
      <button
        type="button"
        className="badge badge-soft badge-secondary gap-1 cursor-pointer"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Mascot size={13} />
        {label}
      </button>
      {open && (
        <span className="block mt-2 rounded-box border border-base-300 bg-base-200/60 p-3 text-xs leading-relaxed max-w-prose">
          <span className="block">{why}</span>
          {source && (
            <span className="block mt-2 rounded-field bg-base-100 border border-base-300 p-2">
              <span className="block text-[11px] uppercase tracking-wide text-base-content/50">
                {SOURCE_LABEL[source.kind]} · {source.from} · {formatDateTime(source.at)}
              </span>
              <span className="block mt-1">{source.text}</span>
            </span>
          )}
          <span className="block mt-2 text-base-content/60">
            {confidence === "sure" ? "Sure." : "Worth a check."} Change anything here and I will use your version.
          </span>
        </span>
      )}
    </span>
  );
}

/** A quiet line above a form: the agent can fill this in. */
export function PrefillBanner({
  text,
  actionLabel = "Fill it in",
  onAccept,
}: {
  text: string;
  actionLabel?: string;
  onAccept: () => void;
}) {
  return (
    <div className="alert alert-soft mb-4 flex-wrap">
      <Mascot size={22} />
      <span className="text-sm">{text}</span>
      <button type="button" className="btn btn-sm btn-primary" onClick={onAccept}>
        {actionLabel}
      </button>
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "warning" | "error" | "success";
}) {
  const toneClass = tone === "warning" ? "text-warning" : tone === "error" ? "text-error" : tone === "success" ? "text-success" : "";
  return (
    <div className="card card-border card-sm bg-base-100">
      <div className="card-body gap-1">
        <p className="text-[11px] uppercase tracking-wide text-base-content/50">{label}</p>
        <p className={`text-lg font-semibold ${toneClass}`}>{value}</p>
        {hint && <p className="text-xs text-base-content/60">{hint}</p>}
      </div>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card card-border bg-base-100">
      <div className="card-body items-center text-center gap-2 py-10">
        <Mascot size={44} state="idle" />
        <p className="font-semibold">{title}</p>
        {children && <div className="text-sm text-base-content/60 max-w-sm">{children}</div>}
      </div>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="fieldset">
      <legend className="fieldset-legend">{label}</legend>
      {children}
      {hint && <p className="label">{hint}</p>}
    </fieldset>
  );
}

const SIM = "Simulated in this prototype.";

export function SimulatedNote({ what = "This source" }: { what?: string }) {
  return <p className="text-xs text-base-content/50">{what} is scripted. {SIM}</p>;
}

export function Crumb({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="link link-hover text-sm text-base-content/60">
      {children}
    </Link>
  );
}
