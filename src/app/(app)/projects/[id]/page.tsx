"use client";

import Link from "next/link";
import { use, useState } from "react";
import { AgentNote, Crumb, Field, PageHead, SectionTitle, Stat } from "@/components/ui";
import { MascotSays } from "@/components/mascot";
import { VIDEO_STAGES } from "@/lib/agent";
import { attentionFor, conflictsFor, projectFinancials, projectProgress } from "@/lib/calc";
import { formatDate, formatDateTime, formatMoney, formatPercent, relativeDue, rupeesToPaise } from "@/lib/format";
import { useStore } from "@/lib/store";
import { BOOKING_KINDS, EXPENSE_CATEGORIES, PROJECT_STATUSES, type BookingKind, type ExpenseCategory, type ProjectStatus } from "@/lib/types";

const TABS = ["Overview", "Promises and asks", "Deliverables", "Schedule", "Team and resources", "Expenses", "Activity"] as const;
type Tab = (typeof TABS)[number];

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const store = useStore();
  const { db } = store;
  const [tab, setTab] = useState<Tab>("Overview");
  const project = db.projects.find((p) => p.id === id);

  if (!project) {
    return (
      <>
        <Crumb href="/projects">Projects</Crumb>
        <PageHead title="Project not found" lead="It may have been reset with the demo." />
      </>
    );
  }

  const money = projectFinancials(project, db.expenses);
  const progress = projectProgress(project.id, db.deliverables);
  const reasons = attentionFor(project, db);
  const deliverables = db.deliverables.filter((d) => d.projectId === project.id);
  const activity = db.activity.filter((a) => a.projectId === project.id);
  const asks = db.agent.asks.filter((a) => a.projectId === project.id);
  const agentLog = db.agent.log.filter((l) => l.projectId === project.id);

  return (
    <>
      <Crumb href="/projects">Projects</Crumb>
      <PageHead title={project.name} lead={`${project.code} · ${project.client.name} · ${project.type}`}>
        <select
          className="select select-sm w-48"
          value={project.status}
          onChange={(e) => store.setProjectStatus(project.id, e.target.value as ProjectStatus)}
          aria-label="Project status"
        >
          {PROJECT_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <Link href={`/clients/${project.id}`} className="btn btn-sm">
          Client view
        </Link>
      </PageHead>

      {reasons.length > 0 && (
        <div className="alert alert-warning alert-soft mb-4 items-start">
          <MascotSays state="needs-you" size={24} title="What I would look at here">
            {reasons.map((r) => r.label).join(" · ")}
          </MascotSays>
        </div>
      )}

      <div role="tablist" className="tabs tabs-box mb-4 w-fit">
        {TABS.map((name) => (
          <button
            key={name}
            role="tab"
            type="button"
            className={`tab ${tab === name ? "tab-active" : ""}`}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === "Overview" && (
        <>
          <div className="grid gap-3 sm:grid-cols-4 mb-5">
            <Stat label="Contract value" value={formatMoney(money.contract)} />
            <Stat label="Current expenses" value={formatMoney(money.actual)} hint={`${formatPercent(money.budgetUsed)} of budget`} tone={money.budgetUsed >= 0.9 ? "warning" : undefined} />
            <Stat label="Forecast project profit" value={formatMoney(money.forecastProfit)} hint={formatPercent(money.forecastMargin)} />
            <Stat
              label={project.status === "Delivered" ? "Final project profit" : "Current profit before overheads"}
              value={formatMoney(project.status === "Delivered" ? money.realizedProfit : money.profit)}
            />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card card-border bg-base-100">
              <div className="card-body gap-2">
                <h2 className="card-title text-base">Scope</h2>
                <p className="text-sm text-base-content/80">{project.scope}</p>
                <div className="text-sm text-base-content/70 mt-2">
                  <p>Start: {formatDate(project.startDate)}</p>
                  <p>Deadline: {formatDate(project.deadline)} · {relativeDue(project.deadline)}</p>
                </div>
                <progress className="progress progress-primary w-full mt-2" value={progress.ratio} max={1} />
                <p className="text-xs text-base-content/60">
                  {progress.delivered} of {progress.total} deliverables delivered
                </p>
              </div>
            </div>
            <div className="card card-border bg-base-100">
              <div className="card-body gap-2">
                <h2 className="card-title text-base">Timeline</h2>
                <ul className="timeline timeline-vertical timeline-compact timeline-snap-icon">
                  {[...deliverables]
                    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
                    .map((d, i) => (
                      <li key={d.id}>
                        {i > 0 && <hr className={d.status === "Delivered" ? "bg-primary" : ""} />}
                        <div className="timeline-middle">
                          <span className={`status ${d.status === "Delivered" ? "status-success" : "status-neutral"}`} />
                        </div>
                        <div className="timeline-end timeline-box text-sm">
                          <span className="font-medium">{d.name}</span>
                          <span className="block text-xs text-base-content/60">
                            {formatDate(d.dueDate)} · {d.status}
                            {d.dueDate < "2026-12-11" && d.status !== "Delivered" ? " · Inhalt expects this to slip" : ""}
                          </span>
                        </div>
                        {i < deliverables.length - 1 && <hr />}
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {tab === "Promises and asks" && <AsksTab projectId={project.id} asks={asks} />}
      {tab === "Deliverables" && <DeliverablesTab projectId={project.id} />}
      {tab === "Schedule" && <ScheduleTab projectId={project.id} />}
      {tab === "Team and resources" && <TeamTab projectId={project.id} />}
      {tab === "Expenses" && <ExpensesTab projectId={project.id} />}

      {tab === "Activity" && (
        <ul className="list bg-base-100 rounded-box border border-base-300">
          {agentLog.map((entry) => (
            <li key={entry.id} className="list-row">
              <span className={`badge badge-sm ${entry.how === "auto" ? "badge-secondary badge-soft" : "badge-ghost"}`}>
                {entry.how === "auto" ? "Inhalt" : entry.how === "manual" ? "You" : entry.how}
              </span>
              <div className="min-w-0">
                <p className="text-sm">{entry.what}</p>
                <p className="text-xs text-base-content/60">
                  {formatDateTime(entry.at)} · {entry.why}
                </p>
              </div>
            </li>
          ))}
          {activity.map((entry) => (
            <li key={entry.id} className="list-row">
              <span className="badge badge-sm badge-ghost">record</span>
              <div className="min-w-0">
                <p className="text-sm">{entry.text}</p>
                <p className="text-xs text-base-content/60">{formatDateTime(entry.at)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function AsksTab({ projectId, asks }: { projectId: string; asks: { id: string; kind: string; text: string; state: string; sourceId: string }[] }) {
  const { db } = useStore();
  const source = (sid: string) => db.agent.messages.find((m) => m.id === sid);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {(["promise", "ask"] as const).map((kind) => (
        <div key={kind}>
          <SectionTitle>{kind === "promise" ? "Promised in the brief" : "Asked for later"}</SectionTitle>
          <ul className="list bg-base-100 rounded-box border border-base-300">
            {asks.filter((a) => a.kind === kind).map((ask) => (
              <li key={ask.id} className="list-row items-center">
                <span
                  className={`badge badge-sm badge-soft ${
                    ask.state === "done" ? "badge-success" : ask.state === "pending" ? "badge-warning" : "badge-ghost"
                  }`}
                >
                  {ask.state}
                </span>
                <div className="min-w-0">
                  <p className="text-sm">{ask.text}</p>
                  <AgentNote why="Read from the client's own words." source={source(ask.sourceId)} />
                </div>
              </li>
            ))}
            {asks.filter((a) => a.kind === kind).length === 0 && (
              <li className="list-row text-sm text-base-content/50">Nothing recorded yet for {projectId}.</li>
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}

function DeliverablesTab({ projectId }: { projectId: string }) {
  const store = useStore();
  const { db } = store;
  const list = db.deliverables.filter((d) => d.projectId === projectId);
  const [name, setName] = useState("");
  const [due, setDue] = useState("2026-12-31");
  const [owner, setOwner] = useState<string>("");

  return (
    <>
      <div className="overflow-x-auto card card-border bg-base-100 mb-4">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Deliverable</th>
              <th>Stage</th>
              <th>Status</th>
              <th>Approval</th>
              <th>Revisions</th>
              <th>Owner</th>
              <th>Due</th>
              <th>Move it on</th>
            </tr>
          </thead>
          <tbody>
            {list.map((d) => {
              const limit = db.agent.revisionLimits[d.id];
              return (
                <tr key={d.id}>
                  <td className="font-medium">{d.name}</td>
                  <td>
                    <select
                      className="select select-xs w-36"
                      value={db.agent.stages[d.id] ?? "Brief received"}
                      onChange={(e) => store.noteManual(`You set ${d.name} to ${e.target.value}`, projectId)}
                      aria-label="Video stage"
                    >
                      {VIDEO_STAGES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>{d.status}</td>
                  <td>{d.approval}</td>
                  <td className={limit && d.revisions >= limit ? "text-warning font-medium" : ""}>
                    {limit ? `${d.revisions} of ${limit} used` : d.revisions}
                  </td>
                  <td>
                    <select
                      className="select select-xs w-36"
                      value={d.ownerId ?? ""}
                      onChange={(e) => store.updateDeliverable(d.id, { ownerId: e.target.value || null })}
                      aria-label="Owner"
                    >
                      <option value="">Unassigned</option>
                      {db.members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="date"
                      className="input input-xs w-32"
                      value={d.dueDate}
                      onChange={(e) => store.updateDeliverable(d.id, { dueDate: e.target.value })}
                      aria-label="Due date"
                    />
                  </td>
                  <td>
                    <div className="join">
                      <button type="button" className="btn btn-xs join-item" onClick={() => store.deliverableStep(d.id, "send")}>
                        Send
                      </button>
                      <button type="button" className="btn btn-xs join-item" onClick={() => store.deliverableStep(d.id, "changes")}>
                        Changes
                      </button>
                      <button type="button" className="btn btn-xs join-item" onClick={() => store.deliverableStep(d.id, "approve")}>
                        Approve
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card card-border bg-base-100 max-w-2xl">
        <div className="card-body gap-2">
          <h2 className="card-title text-base">Add a deliverable</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Name">
              <input className="input input-sm w-full" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Due date">
              <input type="date" className="input input-sm w-full" value={due} onChange={(e) => setDue(e.target.value)} />
            </Field>
            <Field label="Owner">
              <select className="select select-sm w-full" value={owner} onChange={(e) => setOwner(e.target.value)}>
                <option value="">Unassigned</option>
                {db.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary w-fit"
            disabled={!name.trim()}
            onClick={() => {
              store.addDeliverable({ projectId, name: name.trim(), dueDate: due, ownerId: owner || null });
              setName("");
            }}
          >
            Add deliverable
          </button>
        </div>
      </div>
    </>
  );
}

function ScheduleTab({ projectId }: { projectId: string }) {
  const store = useStore();
  const { db } = store;
  const bookings = db.bookings.filter((b) => b.projectId === projectId);
  const [form, setForm] = useState({
    title: "",
    kind: "Shoot" as BookingKind,
    start: "2026-12-15",
    end: "2026-12-15",
    location: "",
    memberIds: [] as string[],
    equipmentIds: [] as string[],
  });
  const draft = { ...form, id: "draft", projectId };
  const clashes = conflictsFor(draft, db.bookings);

  return (
    <>
      <div className="overflow-x-auto card card-border bg-base-100 mb-4">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Booking</th>
              <th>Kind</th>
              <th>Dates</th>
              <th>Location</th>
              <th>Crew</th>
              <th>Gear</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="font-medium">{b.title}</td>
                <td>{b.kind}</td>
                <td>
                  {formatDate(b.start)}
                  {b.end !== b.start ? ` to ${formatDate(b.end)}` : ""}
                </td>
                <td>{b.location}</td>
                <td className="text-base-content/70">{b.memberIds.length}</td>
                <td className="text-base-content/70">{b.equipmentIds.length}</td>
                <td>
                  <button type="button" className="btn btn-xs btn-ghost" onClick={() => store.removeBooking(b.id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card card-border bg-base-100 max-w-3xl">
        <div className="card-body gap-2">
          <h2 className="card-title text-base">Add to the schedule</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Title">
              <input className="input input-sm w-full" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Kind">
              <select
                className="select select-sm w-full"
                value={form.kind}
                onChange={(e) => setForm({ ...form, kind: e.target.value as BookingKind })}
              >
                {BOOKING_KINDS.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <Field label="Location">
              <input className="input input-sm w-full" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </Field>
            <Field label="Start">
              <input type="date" className="input input-sm w-full" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
            </Field>
            <Field label="End">
              <input type="date" className="input input-sm w-full" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Crew">
              <div className="flex flex-wrap gap-1">
                {db.members.map((m) => (
                  <label key={m.id} className="badge badge-ghost gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-xs"
                      checked={form.memberIds.includes(m.id)}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          memberIds: e.target.checked ? [...form.memberIds, m.id] : form.memberIds.filter((x) => x !== m.id),
                        })
                      }
                    />
                    {m.name}
                  </label>
                ))}
              </div>
            </Field>
            <Field label="Gear">
              <div className="flex flex-wrap gap-1">
                {db.equipment.map((q) => (
                  <label key={q.id} className="badge badge-ghost gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-xs"
                      checked={form.equipmentIds.includes(q.id)}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          equipmentIds: e.target.checked ? [...form.equipmentIds, q.id] : form.equipmentIds.filter((x) => x !== q.id),
                        })
                      }
                    />
                    {q.name}
                    {q.inMaintenance ? " (in maintenance)" : ""}
                  </label>
                ))}
              </div>
            </Field>
          </div>
          {clashes.length > 0 && (
            <div className="alert alert-warning alert-soft">
              <MascotSays state="needs-you" size={22} title="This clashes with something already booked">
                {clashes.map((c) => `${c.resourceType === "member" ? db.members.find((m) => m.id === c.resourceId)?.name : db.equipment.find((q) => q.id === c.resourceId)?.name} on ${formatDate(c.from)}`).join(", ")}
              </MascotSays>
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={!form.title.trim() || clashes.length > 0}
              onClick={() => {
                store.addBooking({ ...form, projectId, title: form.title.trim() });
                setForm({ ...form, title: "", memberIds: [], equipmentIds: [] });
              }}
            >
              Add to schedule
            </button>
            {clashes.length > 0 && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  store.addBooking({ ...form, projectId, title: form.title.trim() });
                  store.overrule(`${form.start}-${form.memberIds.join("-")}`);
                  setForm({ ...form, title: "", memberIds: [], equipmentIds: [] });
                }}
              >
                Book anyway
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function TeamTab({ projectId }: { projectId: string }) {
  const store = useStore();
  const { db } = store;
  const project = db.projects.find((p) => p.id === projectId);
  const [memberId, setMemberId] = useState("");
  const [role, setRole] = useState("");
  if (!project) return null;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card card-border bg-base-100">
        <div className="card-body gap-2">
          <h2 className="card-title text-base">Team</h2>
          <ul className="list">
            {project.team.map((assignment) => {
              const member = db.members.find((m) => m.id === assignment.memberId);
              return (
                <li key={assignment.memberId} className="list-row items-center">
                  <div className="min-w-0 grow">
                    <p className="text-sm font-medium">{member?.name}</p>
                    <p className="text-xs text-base-content/60">
                      {assignment.role} · {member?.kind}
                      {member?.dayRate ? ` · ${formatMoney(member.dayRate)} a day` : ""}
                    </p>
                  </div>
                  <button type="button" className="btn btn-xs btn-ghost" onClick={() => store.unassignMember(projectId, assignment.memberId)}>
                    Remove
                  </button>
                </li>
              );
            })}
            {project.team.length === 0 && <li className="text-sm text-base-content/50">Nobody assigned yet.</li>}
          </ul>
          <div className="join mt-2">
            <select className="select select-sm join-item" value={memberId} onChange={(e) => setMemberId(e.target.value)} aria-label="Person">
              <option value="">Pick someone</option>
              {db.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <input className="input input-sm join-item" placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role" />
            <button
              type="button"
              className="btn btn-sm join-item"
              disabled={!memberId}
              onClick={() => {
                store.assignMember(projectId, memberId, role || "Crew");
                setMemberId("");
                setRole("");
              }}
            >
              Assign
            </button>
          </div>
        </div>
      </div>
      <div className="card card-border bg-base-100">
        <div className="card-body gap-2">
          <h2 className="card-title text-base">Gear on this project</h2>
          <ul className="list">
            {db.equipment
              .filter((q) => db.bookings.some((b) => b.projectId === projectId && b.equipmentIds.includes(q.id)))
              .map((q) => (
                <li key={q.id} className="list-row items-center">
                  <span className={`status ${q.inMaintenance ? "status-warning" : "status-success"}`} />
                  <div className="min-w-0 grow">
                    <p className="text-sm">{q.name}</p>
                    <p className="text-xs text-base-content/60">{q.category}</p>
                  </div>
                  <button type="button" className="btn btn-xs" onClick={() => store.toggleMaintenance(q.id)}>
                    {q.inMaintenance ? "Mark as working" : "Send to maintenance"}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ExpensesTab({ projectId }: { projectId: string }) {
  const store = useStore();
  const { db } = store;
  const project = db.projects.find((p) => p.id === projectId);
  const expenses = db.expenses.filter((e) => e.projectId === projectId);
  const [form, setForm] = useState({
    date: "2026-12-11",
    category: EXPENSE_CATEGORIES[0] as ExpenseCategory,
    description: "",
    paidTo: "",
    amount: 0,
  });
  if (!project) return null;
  const money = projectFinancials(project, db.expenses);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-4 mb-4">
        <Stat label="Estimated budget" value={formatMoney(money.estimated)} />
        <Stat label="Current expenses" value={formatMoney(money.actual)} />
        <Stat label="Budget left" value={formatMoney(money.remainingBudget)} tone={money.remainingBudget < 0 ? "error" : undefined} />
        <Stat label="Forecast project profit" value={formatMoney(money.forecastProfit)} hint={formatPercent(money.forecastMargin)} />
      </div>

      <div className="overflow-x-auto card card-border bg-base-100 mb-4">
        <table className="table table-sm table-zebra">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th>Paid to</th>
              <th className="text-right">Amount</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id}>
                <td>{formatDate(e.date)}</td>
                <td>{e.category}</td>
                <td>{e.description}</td>
                <td>{e.paidTo}</td>
                <td className="text-right">{formatMoney(e.amount)}</td>
                <td>
                  <button type="button" className="btn btn-xs btn-ghost" onClick={() => store.removeExpense(e.id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card card-border bg-base-100 max-w-3xl">
        <div className="card-body gap-2">
          <h2 className="card-title text-base">Add an expense</h2>
          <div className="grid gap-3 sm:grid-cols-5">
            <Field label="Date">
              <input type="date" className="input input-sm w-full" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Category">
              <select
                className="select select-sm w-full"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Description">
              <input className="input input-sm w-full" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <Field label="Vendor or person">
              <input className="input input-sm w-full" value={form.paidTo} onChange={(e) => setForm({ ...form, paidTo: e.target.value })} />
            </Field>
            <Field label="Amount (₹)">
              <input
                type="number"
                className="input input-sm w-full"
                value={form.amount || ""}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                min={0}
              />
            </Field>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary w-fit"
            disabled={!form.description.trim() || form.amount <= 0}
            onClick={() => {
              store.addExpense({ ...form, projectId, amount: rupeesToPaise(form.amount) });
              setForm({ ...form, description: "", paidTo: "", amount: 0 });
            }}
          >
            Record expense
          </button>
        </div>
      </div>
    </>
  );
}
