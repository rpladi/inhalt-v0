"use client";

import { Lock, RotateCcw } from "lucide-react";
import { Avatar, PageHeader, Pill, Simulated } from "@/components/ui";
import { useStore } from "@/lib/store";

function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange?: (v: boolean) => void; label: string; hint: string; disabled?: boolean }) {
  return (
    <label className={`setting ${disabled ? "disabled" : ""}`}>
      <span>
        <span className="setting-label">{label}</span>
        <span className="muted small">{hint}</span>
      </span>
      <input type="checkbox" role="switch" className="switch" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
    </label>
  );
}

export default function SettingsPage() {
  const { db, setAutonomy, setConnection, resetDemo, notify } = useStore();
  const a = db.autonomy;
  return (
    <div className="page narrow">
      <PageHeader title="Settings" sub="Where Inhalt reads from, what it may do on its own, and what always waits for you." />

      <section className="card pad">
        <div className="section-head">
          <h2>Sources</h2>
          <Simulated>All simulated in this prototype</Simulated>
        </div>
        <ul className="sources-list">
          {db.connections.map((c) => (
            <li key={c.id}>
              <div>
                <div className="strong">{c.name}</div>
                <div className="muted small">{c.detail}</div>
              </div>
              {c.status === "connected" ? (
                <>
                  <Pill tone="green">Connected</Pill>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setConnection(c.id, "error");
                      notify(`${c.name} disconnected (simulated).`);
                    }}
                  >
                    Simulate a disconnect
                  </button>
                </>
              ) : (
                <>
                  <Pill tone="red">Can&apos;t reach it</Pill>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setConnection(c.id, "connected");
                      notify(`${c.name} reconnected.`);
                    }}
                  >
                    Reconnect
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        {db.connections.some((c) => c.status === "error") && (
          <p className="callout error">Inhalt can&apos;t read new messages from a disconnected source. Nothing already recorded is lost. Reconnect to catch up.</p>
        )}
      </section>

      <section className="card pad">
        <h2>What Inhalt does on its own</h2>
        <Toggle checked={a.recordWhenSure} onChange={(v) => setAutonomy({ recordWhenSure: v })} label="Record things it's sure about" hint="Expenses and briefs with a clear client and amount. Turn off to confirm each one." />
        <Toggle checked={a.moveVideos} onChange={(v) => setAutonomy({ moveVideos: v })} label="Move videos when the approver or editor says so" hint="For example, Ananya writing 'approved' in the Urban Plant group." />
        <Toggle checked={false} disabled label="Message crew about call times" hint="Coming next. Not in this prototype." />
      </section>

      <section className="card pad">
        <h2>Always waits for you</h2>
        <ul className="locked">
          {["Any message to a client", "Changing a date you promised a client", "Sharing a statement", "Moving money between jobs when it isn't sure"].map((t) => (
            <li key={t}>
              <Lock size={14} aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
        <p className="muted small">These can&apos;t be switched off. Inhalt drafts; you decide.</p>
      </section>

      <section className="card pad">
        <h2>Notifications</h2>
        <label className="setting">
          <span>
            <span className="setting-label">Morning briefing</span>
            <span className="muted small">A short summary on WhatsApp (simulated)</span>
          </span>
          <select className="input input-sm" value={a.briefingTime} onChange={(e) => setAutonomy({ briefingTime: e.target.value })}>
            {["8:00 AM", "9:00 AM", "10:00 AM"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <Toggle checked={a.notifyDecisions} onChange={(v) => setAutonomy({ notifyDecisions: v })} label="Tell me when something needs me" hint="As it happens, not batched." />
        <Toggle checked={a.notifyDaily} onChange={(v) => setAutonomy({ notifyDaily: v })} label="Evening wrap-up" hint="What Inhalt recorded today." />
      </section>

      <section className="card pad">
        <h2>Studio and team</h2>
        <p>
          <span className="strong">FrameWorks Studio</span>
          <span className="muted">, Mumbai. Owner: Aarav Mehta.</span>
        </p>
        <ul className="team">
          {db.members.map((m) => (
            <li key={m.id}>
              <Avatar name={m.name} size={30} />
              <div>
                <div className="strong small">{m.name}</div>
                <div className="muted small">
                  {m.role}
                  {m.kind === "Freelancer" ? ", freelance" : ""}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card pad row-between">
        <div>
          <h2>Demo data</h2>
          <p className="muted small">Saved in this browser only. Reset to play the Urban Plant story from the start.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={resetDemo}>
          <RotateCcw size={15} aria-hidden="true" /> Reset demo
        </button>
      </section>
    </div>
  );
}
