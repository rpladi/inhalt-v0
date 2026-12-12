"use client";

import { FileText, Sparkles } from "lucide-react";
import { expenseBreakdown, projectFinancials } from "@/lib/calc";
import { formatDateTime, formatMoney, formatShortDate } from "@/lib/format";
import { useStore, type Full } from "@/lib/store";
import type { Project } from "@/lib/types";
import { stageOf, type ClientGroup } from "@/lib/agent";
import { DecisionCard, Pill, SourceChip, type Tone } from "./ui";
import { Mascot } from "./mascot";

/** One plain line on how a client stands, worst first. */
export function clientHealth(db: Full, c: ClientGroup): { tone: Tone; text: string } {
  const ids = c.projects.map((p) => p.id);
  const needs = db.decisions.filter((d) => d.status === "open" && d.projectId && ids.includes(d.projectId)).length;
  if (needs) return { tone: "orange", text: `${needs} ${needs === 1 ? "thing needs" : "things need"} you` };
  const over = c.projects.find((p) => projectFinancials(p, db.expenses).overrun > 0);
  if (over) return { tone: "red", text: `Over budget by ${formatMoney(projectFinancials(over, db.expenses).overrun)}` };
  const blocked = db.deliverables.filter((d) => ids.includes(d.projectId) && db.work[d.id]?.blocker).length;
  if (blocked) return { tone: "amber", text: `${blocked} ${blocked === 1 ? "video" : "videos"} blocked` };
  if (c.projects.every((p) => p.status === "Delivered")) return { tone: "grey", text: "All delivered" };
  return { tone: "green", text: "On track" };
}

export function Statement({ project }: { project: Project }) {
  const { db, prepareStatement, ui } = useStore();
  const st = db.statements.find((s) => s.projectId === project.id);
  const decision = db.decisions.find((d) => d.kind === "share-statement" && d.projectId === project.id && d.status === "open");
  const f = projectFinancials(project, db.expenses);
  const expenses = db.expenses.filter((x) => x.projectId === project.id).sort((a, b) => a.date.localeCompare(b.date));
  const vids = db.deliverables.filter((d) => d.projectId === project.id);
  const preparing = ui.busy?.itemId === project.id;

  if (!st) {
    return (
      <div className="statement-empty card pad">
        <Mascot state={preparing ? "working" : "idle"} size="md" decorative />
        <div>
          <h3>{preparing ? "Preparing the statement…" : "December statement"}</h3>
          <p className="muted">
            Inhalt puts together the month from the record: videos delivered, money in and every expense with where it came from. You review it before anything goes to {project.client.contactName}.
          </p>
          <button type="button" className="btn btn-primary" disabled={!!ui.busy} onClick={() => void prepareStatement(project.id)}>
            <FileText size={15} aria-hidden="true" /> Prepare statement
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      {decision && <DecisionCard decision={decision} />}
      <article className="statement card">
        <header className="statement-head">
          <div>
            <div className="muted small">FrameWorks Studio, statement for</div>
            <h3>
              {project.client.name}, {st.month}
            </h3>
            <div className="muted small">
              {project.code} {project.name}. Prepared {formatDateTime(st.preparedAt)}
            </div>
          </div>
          {st.status === "shared" ? <Pill tone="green">Marked as shared</Pill> : <Pill tone="amber">Draft, not shared</Pill>}
        </header>

        <section>
          <h4>Videos</h4>
          <table className="table">
            <tbody>
              {vids.map((d) => (
                <tr key={d.id}>
                  <td>{d.name}</td>
                  <td className="muted">{stageOf(db, d)}</td>
                  <td className="num">Due {formatShortDate(d.dueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h4>Money</h4>
          <dl className="statement-money">
            <div>
              <dt>Fee</dt>
              <dd>{formatMoney(f.contract)}</dd>
            </div>
            <div>
              <dt>Spent</dt>
              <dd>{formatMoney(f.actual)}</dd>
            </div>
            <div>
              <dt>Left before overheads</dt>
              <dd>{formatMoney(f.profit)}</dd>
            </div>
          </dl>
          <table className="table">
            <tbody>
              {expenseBreakdown(expenses).map((row) => (
                <tr key={row.category}>
                  <td>{row.category}</td>
                  <td className="num">{formatMoney(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <details className="statement-lines">
            <summary>Every expense and where it came from ({expenses.length})</summary>
            <ul>
              {expenses.map((x) => (
                <li key={x.id}>
                  <span>
                    {formatShortDate(x.date)}: {x.description}, {x.paidTo}
                  </span>
                  <span className="num">{formatMoney(x.amount)}</span>
                  {db.expenseSources[x.id] && <SourceChip id={db.expenseSources[x.id].sourceId} />}
                </li>
              ))}
            </ul>
          </details>
        </section>

        <section className="statement-notes">
          <h4>
            <Sparkles size={14} aria-hidden="true" /> What Inhalt noticed
          </h4>
          <ul>
            {st.observations.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
        <p className="muted small">
          This prototype doesn&apos;t send email. Sharing marks the statement as shared so you can see the approval step.
        </p>
      </article>
    </div>
  );
}
