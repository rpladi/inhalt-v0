"use client";

import { DemoControls } from "@/components/shell";
import { PageHead, SectionTitle } from "@/components/ui";
import { AUTONOMY_ROWS } from "@/lib/agent";
import type { AutonomyLevel, FillLevel } from "@/lib/agent-types";
import { formatMoney } from "@/lib/format";
import { useStore } from "@/lib/store";

const LEVELS: { key: AutonomyLevel; label: string }[] = [
  { key: "auto", label: "On its own" },
  { key: "ask", label: "Ask me" },
  { key: "never", label: "Never" },
];

const FILLS: { key: FillLevel; label: string; help: string }[] = [
  { key: "everything", label: "Fill everything and tell me", help: "Forms open already filled in, with the message they came from." },
  { key: "offer", label: "Offer to fill it", help: "Forms open empty, with a line at the top I can fill in." },
  { key: "manual", label: "Leave the forms to me", help: "I keep reading and recording, but I never pre-fill a form." },
];

const SOURCES = [
  { name: "Gmail · studio inbox", state: "Reading" },
  { name: "6 WhatsApp client groups", state: "Reading" },
  { name: "Voice notes", state: "Reading" },
  { name: "Bills album", state: "Needs reconnecting" },
];

export default function SettingsPage() {
  const { db, setAutonomy, setFill, setMorningUpdateAt, resetDemo } = useStore();

  return (
    <>
      <PageHead title="Settings" lead="Your rules. Inhalt works inside them." />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>What Inhalt may do on its own</SectionTitle>
              <div className="overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Action</th>
                      {LEVELS.map((l) => (
                        <th key={l.key} className="text-center">
                          {l.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {AUTONOMY_ROWS.map((row) => (
                      <tr key={row.key}>
                        <td>
                          <p className="text-sm font-medium">{row.label}</p>
                          <p className="text-xs text-base-content/60">{row.help}</p>
                        </td>
                        {LEVELS.map((level) => {
                          const locked = row.locked?.includes(level.key);
                          return (
                            <td key={level.key} className="text-center">
                              <input
                                type="radio"
                                name={row.key}
                                className="radio radio-sm"
                                checked={db.agent.autonomy[row.key] === level.key}
                                disabled={locked}
                                onChange={() => setAutonomy(row.key, level.key)}
                                aria-label={`${row.label}: ${level.label}`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-base-content/50">
                Client messages can never go out on their own, and money actions always wait for your tap. Those two are locked.
              </p>
            </div>
          </div>

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>How much Inhalt fills in</SectionTitle>
              {FILLS.map((option) => (
                <label key={option.key} className="label justify-start gap-3 cursor-pointer items-start">
                  <input
                    type="radio"
                    name="fill"
                    className="radio radio-sm mt-1"
                    checked={db.agent.fill === option.key}
                    onChange={() => setFill(option.key)}
                  />
                  <span>
                    <span className="block text-sm font-medium">{option.label}</span>
                    <span className="block text-xs text-base-content/60">{option.help}</span>
                  </span>
                </label>
              ))}
              <p className="text-xs text-base-content/50">This never removes a control. It only changes how much is already filled in.</p>
            </div>
          </div>

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>Sources</SectionTitle>
              <ul className="list">
                {SOURCES.map((source) => (
                  <li key={source.name} className="list-row items-center">
                    <span className={`status ${source.state === "Reading" ? "status-success" : "status-warning"}`} />
                    <span className="text-sm grow">{source.name}</span>
                    <span className="badge badge-sm badge-ghost">simulated</span>
                    <button type="button" className="btn btn-xs">
                      Manage
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>Morning update</SectionTitle>
              <label className="label justify-between">
                <span className="text-sm">Every day at</span>
                <input
                  type="time"
                  className="input input-sm w-32"
                  value={db.agent.morningUpdateAt}
                  onChange={(e) => setMorningUpdateAt(e.target.value)}
                  aria-label="Morning update time"
                />
              </label>
              <p className="text-xs text-base-content/60">It arrives in the Inhalt chat and sits at the top of Today.</p>
            </div>
          </div>

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>How I write to your clients</SectionTitle>
              <label className="label justify-between">
                <span className="text-sm">Tone</span>
                <select className="select select-sm w-40" defaultValue="Warm and short" aria-label="Tone">
                  <option>Warm and short</option>
                  <option>Formal</option>
                  <option>Very brief</option>
                </select>
              </label>
              <label className="label justify-between">
                <span className="text-sm">Language</span>
                <select className="select select-sm w-40" defaultValue="Match the client" aria-label="Language">
                  <option>Match the client</option>
                  <option>English only</option>
                  <option>Hinglish</option>
                </select>
              </label>
              <label className="label flex-col items-start gap-1">
                <span className="text-sm">Sign-off</span>
                <input className="input input-sm w-full" defaultValue="Thanks, Aarav · Chaukhat Studio" aria-label="Sign-off" />
              </label>
            </div>
          </div>

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>Studio and team</SectionTitle>
              <div className="overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Person</th>
                      <th>Role</th>
                      <th>Day rate</th>
                      <th>Agent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {db.members.map((m) => (
                      <tr key={m.id}>
                        <td>{m.name}</td>
                        <td>{m.role}</td>
                        <td>{m.dayRate ? formatMoney(m.dayRate) : "On the team"}</td>
                        <td>
                          <input type="checkbox" className="toggle toggle-sm" defaultChecked={m.kind === "Team"} aria-label={`Agent for ${m.name}`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <SectionTitle>Demo</SectionTitle>
              <DemoControls />
              <button type="button" className="btn btn-sm w-fit" onClick={resetDemo}>
                Reset everything
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
