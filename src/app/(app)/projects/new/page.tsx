"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Crumb, Field, PageHead, PrefillBanner } from "@/components/ui";
import { useStore } from "@/lib/store";
import { rupeesToPaise } from "@/lib/format";

const TYPES = ["Social content", "Brand campaign", "Corporate film", "Product film", "Documentary", "Music video", "Event coverage"];

/** What Inhalt offers to fill in, read from a brief it has already seen. */
const PREFILL = {
  name: "Spring Menu Teasers",
  type: "Brand campaign",
  clientName: "Brew & Co. Coffee",
  contactName: "Ishaan Kapoor",
  email: "ishaan@brewandco.in",
  phone: "+91 98111 20304",
  scope: "Three 20-second teasers for the spring menu, shot at the Bandra outlet. Two revisions each. Hindi and English captions.",
  contractValue: 180000,
  estimatedBudget: 120000,
  startDate: "2027-01-08",
  deadline: "2027-01-30",
  deliverables: ["Teaser 1: Cold brew", "Teaser 2: Breakfast plate", "Teaser 3: Outlet walk-through"],
};

const BLANK = {
  name: "",
  type: TYPES[0],
  clientName: "",
  contactName: "",
  email: "",
  phone: "",
  scope: "",
  contractValue: 0,
  estimatedBudget: 0,
  startDate: "2026-12-11",
  deadline: "2027-01-15",
  deliverables: [] as string[],
};

export default function NewProjectPage() {
  const { db, createProject, noteManual } = useStore();
  const router = useRouter();
  const [form, setForm] = useState(BLANK);
  const [prefilled, setPrefilled] = useState(false);
  const [deliverable, setDeliverable] = useState("");

  const set = <K extends keyof typeof BLANK>(key: K, value: (typeof BLANK)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const id = createProject({
      name: form.name,
      type: form.type,
      client: { name: form.clientName, contactName: form.contactName, email: form.email, phone: form.phone },
      scope: form.scope,
      contractValue: rupeesToPaise(form.contractValue),
      estimatedBudget: rupeesToPaise(form.estimatedBudget),
      startDate: form.startDate,
      deadline: form.deadline,
      deliverables: form.deliverables.map((name, i) => ({ id: `d-new-${Date.now()}-${i}`, name, dueDate: form.deadline, ownerId: null })),
    });
    noteManual(`You created ${form.name} by hand`, id);
    router.push(`/projects/${id}`);
  };

  return (
    <>
      <Crumb href="/projects">Projects</Crumb>
      <PageHead
        title="New project"
        lead="Inhalt usually creates these from a brief. This form is here for when you would rather do it yourself."
      />

      {db.agent.fill !== "manual" && !prefilled && (
        <PrefillBanner
          text="I have read a brief from Brew & Co. for three spring teasers. I can fill this in from it."
          onAccept={() => {
            setForm(PREFILL);
            setPrefilled(true);
          }}
        />
      )}
      {prefilled && (
        <div className="alert alert-success alert-soft mb-4">
          <span className="text-sm">Filled in from Ishaan&apos;s email of 10 December. Change anything you like.</span>
        </div>
      )}

      <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2 max-w-4xl">
        <div className="card card-border bg-base-100">
          <div className="card-body gap-2">
            <h2 className="card-title text-base">The project</h2>
            <Field label="Project name">
              <input className="input w-full" value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </Field>
            <Field label="Project type">
              <select className="select w-full" value={form.type} onChange={(e) => set("type", e.target.value)}>
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Scope of work">
              <textarea className="textarea w-full min-h-24" value={form.scope} onChange={(e) => set("scope", e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start date">
                <input type="date" className="input w-full" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
              </Field>
              <Field label="Final deadline">
                <input type="date" className="input w-full" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Contract value (₹)">
                <input
                  type="number"
                  className="input w-full"
                  value={form.contractValue || ""}
                  onChange={(e) => set("contractValue", Number(e.target.value))}
                  min={0}
                />
              </Field>
              <Field label="Estimated budget (₹)">
                <input
                  type="number"
                  className="input w-full"
                  value={form.estimatedBudget || ""}
                  onChange={(e) => set("estimatedBudget", Number(e.target.value))}
                  min={0}
                />
              </Field>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <h2 className="card-title text-base">The client</h2>
              <Field label="Client name">
                <input className="input w-full" value={form.clientName} onChange={(e) => set("clientName", e.target.value)} required />
              </Field>
              <Field label="Contact person">
                <input className="input w-full" value={form.contactName} onChange={(e) => set("contactName", e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Email">
                  <input type="email" className="input w-full" value={form.email} onChange={(e) => set("email", e.target.value)} />
                </Field>
                <Field label="Phone">
                  <input className="input w-full" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                </Field>
              </div>
            </div>
          </div>

          <div className="card card-border bg-base-100">
            <div className="card-body gap-2">
              <h2 className="card-title text-base">Starting deliverables</h2>
              <ul className="list">
                {form.deliverables.map((name, i) => (
                  <li key={`${name}-${i}`} className="list-row items-center py-1">
                    <span className="text-sm grow">{name}</span>
                    <button
                      type="button"
                      className="btn btn-xs btn-ghost"
                      onClick={() => set("deliverables", form.deliverables.filter((_, j) => j !== i))}
                    >
                      Remove
                    </button>
                  </li>
                ))}
                {form.deliverables.length === 0 && <li className="text-sm text-base-content/50">None yet.</li>}
              </ul>
              <div className="join">
                <input
                  className="input input-sm join-item grow"
                  placeholder="Deliverable name"
                  value={deliverable}
                  onChange={(e) => setDeliverable(e.target.value)}
                  aria-label="Deliverable name"
                />
                <button
                  type="button"
                  className="btn btn-sm join-item"
                  onClick={() => {
                    if (!deliverable.trim()) return;
                    set("deliverables", [...form.deliverables, deliverable.trim()]);
                    setDeliverable("");
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            Create project
          </button>
        </div>
      </form>
    </>
  );
}
