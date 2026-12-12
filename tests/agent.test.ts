import { describe, expect, it } from "vitest";
import { agentReducer, JAN_ID, SCENARIO, stageOf, withAgent, type AgentAction } from "@/lib/agent";
import { projectFinancials } from "@/lib/calc";
import { URBAN_PLANT_ID, seedDb } from "@/lib/seed";
import type { Db } from "@/lib/types";

const AT = "2026-12-11T18:00:00.000Z";
const full = (db: Db) => withAgent(db);
const run = (db: Db, ...actions: AgentAction[]) => actions.reduce((d, a) => full(agentReducer(d, a)), full(db));
const process = (id: string): AgentAction[] => [
  { type: "agentReceive", at: AT, itemId: id },
  { type: "agentProcess", at: AT, itemId: id },
];

describe("Inhalt agent", () => {
  it("seeds a record that matches the existing studio data", () => {
    const db = full(seedDb());
    expect(db.inbox.filter((i) => i.status === "upcoming")).toHaveLength(SCENARIO.length);
    expect(db.decisions).toHaveLength(0);
    for (const d of db.deliverables) expect(db.work[d.id]).toBeDefined();
    // Every source an activity or fact cites exists.
    const ids = new Set(db.inbox.map((i) => i.id));
    for (const a of db.agentLog) for (const s of a.sourceIds) expect(ids.has(s)).toBe(true);
    for (const f of db.brain) for (const s of f.sourceIds) expect(ids.has(s)).toBe(true);
  });

  it("reads the January brief into a project and asks about the unclear deadline", () => {
    const db = run(seedDb(), ...process("sc-brief"));
    const jan = db.projects.find((p) => p.id === JAN_ID)!;
    expect(jan.contractValue).toBe(240000 * 100);
    expect(db.deliverables.filter((d) => d.projectId === JAN_ID)).toHaveLength(5);
    expect(db.work["d-jan-5"].blocker).toMatch(/format/);
    const decision = db.decisions.find((d) => d.id === "dec-jan-deadline")!;
    expect(decision.status).toBe("open");

    const after = run(db, { type: "resolveDecision", at: AT, decisionId: "dec-jan-deadline", optionId: "jan-26" });
    expect(after.projects.find((p) => p.id === JAN_ID)!.deadline).toBe("2027-01-26");
    expect(after.decisions[0].status).toBe("resolved");
    expect(after.agentLog.some((a) => a.decisionId === "dec-jan-deadline" && a.status === "awaiting")).toBe(false);
  });

  it("processing a message twice does not duplicate the record", () => {
    const once = run(seedDb(), ...process("sc-brief"));
    const twice = run(once, ...process("sc-brief"));
    expect(twice.projects).toHaveLength(once.projects.length);
    expect(twice.decisions).toHaveLength(1);
  });

  it("moves videos when the approver or editor says so", () => {
    const db = run(seedDb(), ...process("sc-v2"), ...process("sc-v4"));
    const v2 = db.deliverables.find((d) => d.id === "d-up-2")!;
    expect(v2.status).toBe("Delivered");
    expect(stageOf(db, v2)).toBe("Delivered");
    expect(stageOf(db, db.deliverables.find((d) => d.id === "d-up-4")!)).toBe("Review");
  });

  it("logs a voice-note expense to Urban Plant with its source", () => {
    const db = run(seedDb(), ...process("sc-voice"));
    const p = db.projects.find((x) => x.id === URBAN_PLANT_ID)!;
    expect(projectFinancials(p, db.expenses).actual).toBe(128000 * 100);
    expect(db.expenseSources["x-sc-voice"].sourceId).toBe("sc-voice");
  });

  it("asks which client an unlabelled bill is for, and splits it on request", () => {
    let db = run(seedDb(), ...process("sc-bill"));
    expect(db.expenses.some((x) => x.id.startsWith("x-sc-bill"))).toBe(false);
    db = run(db, { type: "resolveDecision", at: AT, decisionId: "dec-bill", optionId: "split" });
    const parts = db.expenses.filter((x) => x.id.startsWith("x-sc-bill"));
    expect(parts.map((x) => x.amount)).toEqual([625000, 625000]);
    expect(new Set(parts.map((x) => x.projectId))).toEqual(new Set([URBAN_PLANT_ID, "p-brew"]));
  });

  it("never changes a client date without the owner", () => {
    let db = run(seedDb(), ...process("sc-change"));
    expect(db.deliverables.find((d) => d.id === "d-up-5")!.dueDate).toBe("2026-12-20");
    db = run(db, { type: "resolveDecision", at: AT, decisionId: "dec-change", optionId: "accept" });
    expect(db.deliverables.find((d) => d.id === "d-up-5")!.dueDate).toBe("2026-12-23");
  });

  it("prepares a statement as a draft and shares it only on approval", () => {
    let db = run(seedDb(), { type: "prepareStatement", at: AT, projectId: URBAN_PLANT_ID });
    const st = db.statements[0];
    expect(st.status).toBe("draft");
    const decision = db.decisions.find((d) => d.kind === "share-statement")!;
    db = run(db, { type: "resolveDecision", at: AT, decisionId: decision.id, optionId: "share" });
    expect(db.statements[0].status).toBe("shared");
  });

  it("keeps the owner's corrections", () => {
    let db = run(seedDb(), { type: "updateFact", at: AT, factId: "f-up-lang", value: "Hindi subtitles on every video" });
    const f = db.brain.find((x) => x.id === "f-up-lang")!;
    expect(f.value).toBe("Hindi subtitles on every video");
    expect(f.editedByOwner).toBe(true);
    db = run(db, { type: "setStage", at: AT, deliverableId: "d-up-5", stage: "Review" });
    const d = db.deliverables.find((x) => x.id === "d-up-5")!;
    expect(d.status).toBe("Client review");
    expect(d.approval).toBe("Pending");
    db = run(db, { type: "removeFact", at: AT, factId: "f-up-lang" });
    expect(db.brain.some((x) => x.id === "f-up-lang")).toBe(false);
  });
});

describe("autonomy settings", () => {
  it("asks before moving a video when the owner turned that off", () => {
    let db = run(seedDb(), { type: "setAutonomy", patch: { moveVideos: false } }, ...process("sc-v2"));
    expect(db.deliverables.find((d) => d.id === "d-up-2")!.status).toBe("Client review");
    db = run(db, { type: "resolveDecision", at: AT, decisionId: "dec-confirm-sc-v2", optionId: "yes" });
    expect(db.deliverables.find((d) => d.id === "d-up-2")!.status).toBe("Delivered");
  });
});

describe("more scripted messages", () => {
  it("matches the January advance, notes Brew's change and logs Sana's payment", () => {
    const db = run(seedDb(), ...process("sc-brief"), ...process("sc-upi"), ...process("sc-ishaan"), ...process("sc-voice2"));
    expect(db.brain.find((f) => f.id === "f-jan-advance")).toBeDefined();
    expect(db.work["d-brew-1"].blocker).toMatch(/latte/);
    expect(db.expenses.find((x) => x.id === "x-sc-voice2")!.projectId).toBe("p-nimbus");
  });

  it("asks before taking on extra Nimbus work, and quotes it on request", () => {
    let db = run(seedDb(), ...process("sc-scope"));
    expect(db.deliverables.some((d) => d.id === "d-nim-4")).toBe(false);
    db = run(db, { type: "resolveDecision", at: AT, decisionId: "dec-scope", optionId: "quote" });
    expect(db.deliverables.some((d) => d.id === "d-nim-4")).toBe(true);
    expect(db.projects.find((p) => p.id === "p-nimbus")!.contractValue).toBe((280000 + 15000) * 100);
  });
});
