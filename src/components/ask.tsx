"use client";

import { useState } from "react";
import { projectFinancials } from "@/lib/calc";
import { stageOf } from "@/lib/agent";
import { formatMoney, formatShortDate } from "@/lib/format";
import { URBAN_PLANT_ID } from "@/lib/seed";
import { useStore, type Full } from "@/lib/store";

/**
 * Ask Inhalt, without a model. Each answer is worked out from the record on screen, so it is
 * always true to the data, but it only understands these questions. It says so plainly.
 */
const QUESTIONS: { q: string; keys: string[]; answer: (db: Full) => string }[] = [
  {
    q: "What's left for Urban Plant this month?",
    keys: ["left", "urban", "remaining", "pending"],
    answer: (db) => {
      const open = db.deliverables.filter((d) => d.projectId === URBAN_PLANT_ID && d.status !== "Delivered");
      if (!open.length) return "Nothing. All five December videos are delivered.";
      return `${open.length} of 5 videos are still open: ${open
        .map((d) => `${d.name.replace(/^Promo video \d: /, "")} (${stageOf(db, d)}, due ${formatShortDate(d.dueDate)})`)
        .join("; ")}.`;
    },
  },
  {
    q: "How much have I spent on Urban Plant?",
    keys: ["spent", "spend", "cost", "expense", "money"],
    answer: (db) => {
      const p = db.projects.find((x) => x.id === URBAN_PLANT_ID)!;
      const f = projectFinancials(p, db.expenses);
      return `${formatMoney(f.actual)} so far against a ${formatMoney(p.estimatedBudget)} plan, on a ${formatMoney(p.contractValue)} fee. That leaves ${formatMoney(f.profit)} before anything else comes in.`;
    },
  },
  {
    q: "What needs me today?",
    keys: ["need", "today", "me", "approve", "decide"],
    answer: (db) => {
      const open = db.decisions.filter((d) => d.status === "open");
      if (!open.length) return "Nothing right now. I'll tell you when something does.";
      return `${open.length} ${open.length === 1 ? "thing" : "things"}: ${open.map((d) => d.title).join(" ")}`;
    },
  },
  {
    q: "Who approves Urban Plant's videos?",
    keys: ["who", "approve", "approver", "ananya"],
    answer: (db) => db.brain.find((f) => f.id === "f-up-approver")?.value ?? "I don't know yet. Tell me in Inhalt Brain.",
  },
];

export function AskInhalt() {
  const { db } = useStore();
  const [log, setLog] = useState<{ q: string; a: string }[]>([]);
  const [text, setText] = useState("");

  const ask = (q: string) => {
    const lower = q.toLowerCase();
    const match = QUESTIONS.find((x) => x.q === q) ?? QUESTIONS.find((x) => x.keys.filter((k) => lower.includes(k)).length >= 2);
    const a = match
      ? match.answer(db)
      : "In this prototype I can only answer the questions below. In the real product you'd ask anything about your studio's record.";
    setLog((l) => [...l, { q, a }]);
  };

  return (
    <div className="ask">
      <div className="ask-log" aria-live="polite">
        {log.length === 0 && <p className="muted small">Answers come from your studio&apos;s record, with nothing made up.</p>}
        {log.map((m, i) => (
          <div key={i} className="ask-pair">
            <div className="ask-q">{m.q}</div>
            <div className="ask-a">{m.a}</div>
          </div>
        ))}
      </div>
      <div className="ask-chips">
        {QUESTIONS.map((x) => (
          <button key={x.q} type="button" className="chip" onClick={() => ask(x.q)}>
            {x.q}
          </button>
        ))}
      </div>
      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) ask(text.trim());
          setText("");
        }}
      >
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about your studio" aria-label="Ask Inhalt" />
        <button type="submit" className="btn btn-dark btn-sm">
          Ask
        </button>
      </form>
    </div>
  );
}
