"use client";

import { AUTONOMY_ROWS } from "@/lib/agent";
import type { AutonomyLevel } from "@/lib/agent-types";
import { useStore } from "@/lib/store";

const LEVELS: { key: AutonomyLevel; label: string }[] = [
  { key: "auto", label: "On its own" },
  { key: "ask", label: "Ask me" },
  { key: "never", label: "Never" },
];

const SOURCES = [
  { name: "Gmail · studio inbox", state: "Reading" },
  { name: "6 WhatsApp client groups", state: "Reading" },
  { name: "Voice notes", state: "Reading" },
  { name: "Bills album", state: "Needs reconnecting" },
];

export default function MobileYouPage() {
  const { db, setAutonomy, setMorningUpdateAt } = useStore();

  return (
    <div className="p-4 flex flex-col gap-6">
      <h1 className="text-lg font-semibold">You and Inhalt</h1>

      <section className="flex flex-col gap-2">
        <p className="text-sm font-semibold">What Inhalt may do on its own</p>
        {AUTONOMY_ROWS.map((row) => {
          const level = db.agent.autonomy[row.key];
          return (
            <div key={row.key} className="card card-border card-sm bg-base-100">
              <div className="card-body gap-2">
                <div>
                  <p className="text-sm font-medium">{row.label}</p>
                  <p className="text-xs text-base-content/60">{row.help}</p>
                </div>
                <div className="join">
                  {LEVELS.map((option) => {
                    const locked = row.locked?.includes(option.key);
                    return (
                      <button
                        key={option.key}
                        type="button"
                        disabled={locked}
                        className={`btn btn-xs join-item ${level === option.key ? "btn-primary" : ""}`}
                        onClick={() => setAutonomy(row.key, option.key)}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                {row.locked && row.locked.length > 0 && (
                  <p className="text-[11px] text-base-content/50">
                    {row.locked.includes("ask")
                      ? "Money never moves without you. This one cannot be opened up."
                      : "Anything a client reads waits for your tap."}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Morning update</p>
        <p className="text-xs text-base-content/60">Inhalt sends the day&rsquo;s briefing at this time.</p>
        <input
          type="time"
          className="input input-sm w-32"
          value={db.agent.morningUpdateAt}
          onChange={(e) => setMorningUpdateAt(e.target.value)}
          aria-label="Morning update time"
        />
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-sm font-semibold">What Inhalt reads</p>
        <ul className="flex flex-col gap-1">
          {SOURCES.map((source) => (
            <li key={source.name} className="flex items-center justify-between text-sm gap-2">
              <span>{source.name}</span>
              <span
                className={`badge badge-xs badge-soft ${source.state === "Reading" ? "badge-success" : "badge-warning"}`}
              >
                {source.state}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-base-content/50">
        Every source, message and bill in this prototype is simulated. Nothing is connected.
      </p>
    </div>
  );
}
