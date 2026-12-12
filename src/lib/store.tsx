"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { agentReducer, nextScenarioItem, withAgent, workingLabel, type AgentAction } from "./agent";
import { reducer, type Action } from "./reducer";
import { seedDb } from "./seed";
import type { AgentState, Db, InboxItem, WorkStage } from "./types";
import type { MascotState } from "@/components/mascot";

// v1 of Inhalt. A new key so browsers that opened FrameWorks Studio start from the new seed.
const STORAGE_KEY = "inhalt-v1";

export type Full = Db & AgentState;
type AnyAction = Action | AgentAction;
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

const AGENT_TYPES = new Set<AnyAction["type"]>([
  "agentReceive",
  "agentProcess",
  "resolveDecision",
  "updateFact",
  "removeFact",
  "prepareStatement",
  "setStage",
  "moveExpense",
  "setAutonomy",
  "setConnection",
]);

function rootReducer(db: Full, action: AnyAction): Full {
  if (AGENT_TYPES.has(action.type)) return withAgent(agentReducer(db, action as AgentAction));
  if (action.type === "replace") return withAgent(action.db);
  return withAgent(reducer(db, action as Action));
}

function fresh(): Full {
  return withAgent(seedDb());
}

function load(): Full {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return withAgent(JSON.parse(saved) as Db);
  } catch {
    // Storage can be blocked or hold old data. The demo falls back to the seed.
  }
  return fresh();
}

const noop = () => () => {};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface AgentUi {
  /** What Inhalt is doing right now, for the mascot and the status line. */
  busy: null | { mode: "listening" | "thinking" | "working"; label: string; itemId: string };
  /** Brief success flash after something finishes. */
  flash: string | null;
}

interface Store {
  db: Full;
  ui: AgentUi;
  mascot: MascotState;
  status: string;
  /** Deliver the next scripted message and let Inhalt handle it. */
  sendNext(): Promise<void>;
  resolveDecision(decisionId: string, optionId: string, label: string): void;
  updateFact(factId: string, value: string): void;
  removeFact(factId: string): void;
  prepareStatement(projectId: string): Promise<void>;
  setStage(deliverableId: string, stage: WorkStage): void;
  moveExpense(expenseId: string, projectId: string): void;
  setAutonomy(patch: Partial<AgentState["autonomy"]>): void;
  setConnection(id: AgentState["connections"][number]["id"], status: AgentState["connections"][number]["status"]): void;
  notify(text: string): void;
  resetDemo(): void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, dispatch] = useReducer(rootReducer, undefined, () => (typeof window === "undefined" ? fresh() : load()));
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [ui, setUi] = useState<AgentUi>({ busy: null, flash: null });
  const busyRef = useRef(false);
  const dbRef = useRef(db);
  const clockRef = useRef("");
  useEffect(() => {
    dbRef.current = db;
  }, [db]);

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
  const notify = useCallback((text: string) => setToast({ id: Date.now(), text }), []);

  useEffect(() => {
    if (!ui.flash) return;
    const timer = setTimeout(() => setUi((u) => ({ ...u, flash: null })), 1800);
    return () => clearTimeout(timer);
  }, [ui.flash]);

  // The demo lives on one day (TODAY, 11 Dec), so new entries are stamped a minute after the
  // latest thing in the record instead of the real clock. The timeline stays in order.
  const send = useCallback((action: DistributiveOmit<AnyAction, "at">) => {
    const d = dbRef.current;
    const latest = [...d.agentLog.map((a) => a.at), ...d.inbox.filter((i) => i.status === "arrived").map((i) => i.at)].sort().pop() ?? new Date().toISOString();
    const item = "itemId" in action ? d.inbox.find((i) => i.id === action.itemId) : undefined;
    const base = [latest, item?.at ?? "", clockRef.current].sort().pop()!;
    const at = new Date(new Date(base).getTime() + 60_000).toISOString();
    clockRef.current = at;
    dispatch({ ...action, at } as AnyAction);
  }, []);

  const handle = useCallback(
    async (item: InboxItem) => {
      busyRef.current = true;
      send({ type: "agentReceive", itemId: item.id });
      setUi({ busy: { mode: item.channel === "voice" ? "listening" : "thinking", label: workingLabel(item), itemId: item.id }, flash: null });
      await wait(item.channel === "voice" ? 1600 : 1100);
      setUi({ busy: { mode: "working", label: "Updating the record", itemId: item.id }, flash: null });
      await wait(900);
      send({ type: "agentProcess", itemId: item.id });
      busyRef.current = false;
      setUi({ busy: null, flash: "Done" });
    },
    [send],
  );

  const store = useMemo<Store>(() => {
    const openDecisions = db.decisions.filter((d) => d.status === "open").length;
    const broken = db.connections.find((c) => c.status === "error");
    const mascot: MascotState = ui.busy
      ? ui.busy.mode
      : ui.flash
        ? "success"
        : broken
          ? "error"
          : openDecisions
            ? "attention"
            : "idle";
    const status = ui.busy
      ? `${ui.busy.label}…`
      : ui.flash
        ? "Record updated"
        : broken
          ? `Can't reach ${broken.name}`
          : openDecisions
            ? `${openDecisions} ${openDecisions === 1 ? "thing needs" : "things need"} you`
            : "All caught up";

    return {
      db,
      ui,
      mascot,
      status,
      async sendNext() {
        if (busyRef.current) return;
        const item = nextScenarioItem(dbRef.current);
        if (item) await handle(item);
      },
      resolveDecision(decisionId, optionId, label) {
        send({ type: "resolveDecision", decisionId, optionId });
        setUi((u) => ({ ...u, flash: "Done" }));
        notify(`Confirmed: ${label}.`);
      },
      updateFact(factId, value) {
        send({ type: "updateFact", factId, value });
        notify("Saved. Inhalt will use your version.");
      },
      removeFact(factId) {
        send({ type: "removeFact", factId });
        notify("Forgotten.");
      },
      async prepareStatement(projectId) {
        if (busyRef.current) return;
        busyRef.current = true;
        setUi({ busy: { mode: "working", label: "Preparing the statement", itemId: projectId }, flash: null });
        await wait(1200);
        send({ type: "prepareStatement", projectId });
        busyRef.current = false;
        setUi({ busy: null, flash: "Done" });
      },
      setStage(deliverableId, stage) {
        send({ type: "setStage", deliverableId, stage });
        notify(`Moved to ${stage}.`);
      },
      moveExpense(expenseId, projectId) {
        send({ type: "moveExpense", expenseId, projectId });
        notify("Expense moved.");
      },
      setAutonomy(patch) {
        send({ type: "setAutonomy", patch } as DistributiveOmit<AnyAction, "at">);
        notify("Saved.");
      },
      setConnection(id, status) {
        send({ type: "setConnection", id, status } as DistributiveOmit<AnyAction, "at">);
      },
      notify,
      resetDemo() {
        busyRef.current = false;
        setUi({ busy: null, flash: null });
        clockRef.current = "";
        dispatch({ type: "replace", db: seedDb() });
        notify("Demo reset to the start of the story.");
      },
    };
  }, [db, ui, handle, send, notify]);

  return (
    <StoreContext.Provider value={store}>
      {ready ? children : <p className="loading">Opening your studio…</p>}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div key={toast.id} className="toast">
            {toast.text}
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
    project: (id: string | undefined) => db.projects.find((p) => p.id === id),
    member: (id: string | null) => db.members.find((m) => m.id === id),
    item: (id: string | undefined) => db.inbox.find((i) => i.id === id),
  };
}
