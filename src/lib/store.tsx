"use client";

import { createContext, useContext, useEffect, useReducer, useState, useSyncExternalStore } from "react";
import { reducer, type Action, type DeliverableStep, type NewProject } from "./reducer";
import { seedDb } from "./seed";
import {
  SCENARIO,
  answerDecision as applyAnswer,
  discardDraft as applyDiscard,
  emptyAgent,
  sendDraft as applySend,
  withAgent,
} from "./agent";
import type { AutonomyKey, AutonomyLevel, DbWithAgent, FillLevel } from "./agent-types";
import type { Booking, Db, Deliverable, Expense, ProjectStatus } from "./types";

// v3: the agent layer joined the record, so saved v2 data is upgraded on load.
const STORAGE_KEY = "inhalt-v3";

const TOAST: Record<Action["type"], string> = {
  createProject: "Project created.",
  setProjectStatus: "Project status updated.",
  addDeliverable: "Deliverable added.",
  updateDeliverable: "Deliverable updated.",
  deliverableStep: "Deliverable updated.",
  assignMember: "Team member assigned.",
  unassignMember: "Team member removed from the project.",
  addBooking: "Booking added to the schedule.",
  removeBooking: "Booking removed from the schedule.",
  addExpense: "Expense recorded.",
  removeExpense: "Expense removed.",
  toggleMaintenance: "Equipment status updated.",
  replace: "Demo reset.",
};

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

const noop = () => () => {};

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function freshDb(): DbWithAgent {
  return withAgent(seedDb());
}

function load(): DbWithAgent {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return withAgent(JSON.parse(saved) as Db);
  } catch {
    // Storage can be blocked or hold old data. The demo falls back to the seed.
  }
  return freshDb();
}

/** An agent change: a function over a copy of the whole record. */
type AgentChange = (db: DbWithAgent) => void;

type AnyAction = Action | { type: "agent"; change: AgentChange };

function rootReducer(db: DbWithAgent, action: AnyAction): DbWithAgent {
  if (action.type === "agent") {
    const next = structuredClone(db);
    action.change(next);
    return next;
  }
  const base = reducer(db, action);
  return { ...base, agent: db.agent } as DbWithAgent;
}

/**
 * The demo is pinned to 11 December, so a real clock would put today's date on scripted
 * work. Each new entry is stamped a minute after the latest one the record holds.
 */
function nextStamp(db: DbWithAgent): string {
  const latest = [...db.agent.log.map((l) => l.at), ...db.activity.map((a) => a.at)].sort().pop();
  const base = latest ? new Date(latest) : new Date("2026-12-11T09:00:00.000Z");
  return new Date(base.getTime() + 60_000).toISOString();
}

interface Store {
  db: DbWithAgent;
  /** FrameWorks' own controls, unchanged. */
  createProject(project: Omit<NewProject, "id">): string;
  setProjectStatus(projectId: string, status: ProjectStatus): void;
  addDeliverable(d: Omit<Deliverable, "id" | "status" | "approval" | "revisions">): void;
  updateDeliverable(id: string, patch: Partial<Pick<Deliverable, "ownerId" | "dueDate" | "status">>): void;
  deliverableStep(id: string, step: DeliverableStep): void;
  assignMember(projectId: string, memberId: string, role: string): void;
  unassignMember(projectId: string, memberId: string): void;
  addBooking(booking: Omit<Booking, "id">): void;
  removeBooking(id: string): void;
  addExpense(expense: Omit<Expense, "id">): void;
  removeExpense(id: string): void;
  toggleMaintenance(equipmentId: string): void;
  resetDemo(): void;
  /** The agent layer. */
  playBeat(n: number): void;
  playNext(): void;
  resetAgent(): void;
  answer(decisionId: string, optionId: string): void;
  sendDraft(draftId: string): void;
  editDraft(draftId: string, body: string): void;
  discardDraft(draftId: string): void;
  correctFact(factId: string, text: string): void;
  deleteFact(factId: string): void;
  setAutonomy(key: AutonomyKey, level: AutonomyLevel): void;
  setFill(fill: FillLevel): void;
  setMorningUpdateAt(time: string): void;
  overrule(key: string): void;
  noteManual(what: string, projectId?: string): void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, dispatch] = useReducer(rootReducer, undefined, () =>
    typeof window === "undefined" ? freshDb() : load(),
  );
  const ready = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Private windows can refuse storage. Changes still hold for this tab.
    }
  }, [db]);

  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  const notify = (text: string) => setToast({ id: Date.now(), text });

  const send = (action: DistributiveOmit<Action, "at">) => {
    dispatch({ ...action, at: nextStamp(db) } as Action);
    notify(TOAST[action.type]);
  };

  const change = (text: string, fn: AgentChange) => {
    dispatch({ type: "agent", change: fn });
    if (text) notify(text);
  };

  const store: Store = {
    db,
    createProject(project) {
      const id = newId("p");
      send({ type: "createProject", project: { ...project, id } });
      return id;
    },
    setProjectStatus: (projectId, status) => send({ type: "setProjectStatus", projectId, status }),
    addDeliverable: (d) => send({ type: "addDeliverable", deliverable: { ...d, id: newId("d") } }),
    updateDeliverable: (id, patch) => send({ type: "updateDeliverable", id, patch }),
    deliverableStep: (id, step) => send({ type: "deliverableStep", id, step }),
    assignMember: (projectId, memberId, role) => send({ type: "assignMember", projectId, memberId, role }),
    unassignMember: (projectId, memberId) => send({ type: "unassignMember", projectId, memberId }),
    addBooking: (booking) => send({ type: "addBooking", booking: { ...booking, id: newId("b") } }),
    removeBooking: (id) => send({ type: "removeBooking", id }),
    addExpense: (expense) => send({ type: "addExpense", expense: { ...expense, id: newId("x") } }),
    removeExpense: (id) => send({ type: "removeExpense", id }),
    toggleMaintenance: (equipmentId) => {
      dispatch({ type: "toggleMaintenance", equipmentId });
      notify(TOAST.toggleMaintenance);
    },
    resetDemo: () => {
      dispatch({ type: "replace", db: freshDb() });
      notify(TOAST.replace);
    },
    playBeat(n) {
      const beat = SCENARIO.find((b) => b.n === n);
      if (!beat) return;
      change(`Played: ${beat.title}`, (next) => {
        beat.play(next);
        next.agent.played = Math.max(next.agent.played, n);
      });
    },
    playNext() {
      const beat = SCENARIO.find((b) => b.n === db.agent.played + 1);
      if (!beat) {
        notify("That is the last scripted message.");
        return;
      }
      store.playBeat(beat.n);
    },
    resetAgent() {
      change("Demo reset.", (next) => {
        const base = freshDb();
        next.projects = base.projects;
        next.deliverables = base.deliverables;
        next.members = base.members;
        next.equipment = base.equipment;
        next.bookings = base.bookings;
        next.expenses = base.expenses;
        next.activity = base.activity;
        next.agent = emptyAgent();
      });
    },
    answer(decisionId, optionId) {
      change("Answered.", (next) => applyAnswer(next, decisionId, optionId, nextStamp(next)));
    },
    sendDraft(draftId) {
      change("Sent. (Simulated: nothing left the prototype.)", (next) => applySend(next, draftId, nextStamp(next)));
    },
    editDraft(draftId, body) {
      change("Draft updated.", (next) => {
        const draft = next.agent.drafts.find((d) => d.id === draftId);
        if (draft) draft.body = body;
      });
    },
    discardDraft(draftId) {
      change("Draft discarded.", (next) => applyDiscard(next, draftId, nextStamp(next)));
    },
    correctFact(factId, text) {
      change("Corrected. I will use this from now on.", (next) => {
        const fact = next.agent.facts.find((f) => f.id === factId);
        if (!fact) return;
        fact.previousText = fact.text;
        fact.text = text;
        fact.corrected = true;
        fact.confidence = "sure";
        next.agent.log.unshift({
          id: newId("log"),
          at: nextStamp(next),
          what: `Corrected a fact about ${fact.subject}`,
          why: "You changed what I had recorded",
          projectId: fact.projectId,
          how: "corrected",
        });
      });
    },
    deleteFact(factId) {
      change("Fact removed.", (next) => {
        next.agent.facts = next.agent.facts.filter((f) => f.id !== factId);
      });
    },
    setAutonomy(key, level) {
      change("Rule updated.", (next) => {
        next.agent.autonomy[key] = level;
      });
    },
    setFill(fill) {
      change("Updated.", (next) => {
        next.agent.fill = fill;
      });
    },
    setMorningUpdateAt(time) {
      change("Morning update time saved.", (next) => {
        next.agent.morningUpdateAt = time;
      });
    },
    overrule(key) {
      change("Noted. I will stop warning about this one.", (next) => {
        next.agent.overruled.push(key);
      });
    },
    noteManual(what, projectId) {
      change("", (next) => {
        next.agent.log.unshift({
          id: newId("log"),
          at: nextStamp(next),
          what,
          why: "You did this by hand",
          projectId,
          how: "manual",
        });
      });
    },
  };

  return (
    <StoreContext.Provider value={store}>
      {ready ? children : <div className="p-10 text-base-content/60">Loading the studio…</div>}
      <div className="toast toast-end z-50">
        {toast && (
          <div key={toast.id} className="alert alert-success" role="status" aria-live="polite">
            <span>{toast.text}</span>
          </div>
        )}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

/** Lookups the screens need again and again. */
export function useLookups() {
  const { db } = useStore();
  return {
    project: (id: string) => db.projects.find((p) => p.id === id),
    member: (id: string | null) => db.members.find((m) => m.id === id),
    equipment: (id: string) => db.equipment.find((q) => q.id === id),
    source: (id?: string) => (id ? db.agent.messages.find((m) => m.id === id) : undefined),
  };
}
