import { describe, expect, it } from "vitest";
import {
  PITCH_PATH,
  SCENARIO,
  answerDecision,
  discardDraft,
  morningUpdate,
  openDecisions,
  sendDraft,
  waitingDrafts,
  withAgent,
} from "@/lib/agent";
import { projectFinancials } from "@/lib/calc";
import { seedDb } from "@/lib/seed";
import type { DbWithAgent } from "@/lib/agent-types";

const AT = "2026-12-11T12:00:00.000Z";

function fresh(): DbWithAgent {
  return withAgent(seedDb());
}

/** Plays beats 1..n in order, as the demo controls do. */
function play(db: DbWithAgent, upTo: number) {
  SCENARIO.filter((b) => b.n <= upTo).forEach((b) => b.play(db));
}

describe("the agent layer sits on the studio record", () => {
  it("adds an agent state to a plain FrameWorks save without touching its data", () => {
    const plain = seedDb();
    const db = withAgent(plain);
    expect(db.projects).toHaveLength(plain.projects.length);
    expect(db.agent.decisions).toEqual([]);
    expect(db.agent.autonomy.money).toBe("never");
  });

  it("keeps an agent state that is already there", () => {
    const db = fresh();
    play(db, 1);
    const again = withAgent(db);
    expect(again.agent.decisions.length).toBeGreaterThan(0);
  });

  it("names a six-beat pitch path inside the thirteen", () => {
    expect(SCENARIO).toHaveLength(13);
    expect(PITCH_PATH).toEqual([1, 3, 6, 7, 8, 13]);
  });
});

describe("beat 1: a brief becomes a project nobody typed in", () => {
  it("creates the January project, its videos, its asks and a question", () => {
    const db = fresh();
    const before = db.projects.length;
    play(db, 1);

    const project = db.projects.find((p) => p.id === "p-upjan");
    expect(db.projects).toHaveLength(before + 1);
    expect(project?.client.name).toBe("Urban Plant");
    expect(db.deliverables.filter((d) => d.projectId === "p-upjan")).toHaveLength(4);
    expect(db.agent.asks.filter((a) => a.projectId === "p-upjan").length).toBeGreaterThan(0);

    const question = openDecisions(db).find((d) => d.title.startsWith("When does"));
    expect(question).toBeDefined();
    expect(question?.sourceId).toBeTruthy();
    expect(db.agent.messages.find((m) => m.id === question?.sourceId)?.kind).toBe("email");
  });

  it("sets the deadline the owner picks, and nothing else", () => {
    const db = fresh();
    play(db, 1);
    const question = openDecisions(db).find((d) => d.title.startsWith("When does"))!;

    answerDecision(db, question.id, "jan-18", AT);

    expect(db.projects.find((p) => p.id === "p-upjan")?.deadline).toBe("2027-01-18");
    expect(openDecisions(db).some((d) => d.id === question.id)).toBe(false);
    expect(db.agent.log[0].how).toBe("approved");
  });
});

describe("beat 3: a Hinglish voice note becomes an expense on the record", () => {
  it("records ₹8,000 against Urban Plant and shows where it came from", () => {
    const db = fresh();
    play(db, 3);

    const expense = db.expenses.find((e) => e.paidTo.includes("Airbnb"));
    expect(expense?.amount).toBe(800000);
    expect(expense?.projectId).toBe("p-urban");

    const entry = db.agent.log.find((l) => l.what.includes("8,000"));
    expect(entry?.sourceId).toBeTruthy();
    expect(db.agent.messages.find((m) => m.id === entry?.sourceId)?.kind).toBe("voice");
  });

  it("moves the client's spend by the same amount", () => {
    const before = fresh();
    const after = fresh();
    play(after, 3);
    const urban = (db: DbWithAgent) =>
      projectFinancials(db.projects.find((p) => p.id === "p-urban")!, db.expenses).actual;
    expect(urban(after) - urban(before)).toBe(800000);
  });
});

describe("beat 4: a bill with no client waits for the owner", () => {
  it("records nothing until the owner picks a client", () => {
    const db = fresh();
    const lightbox = () => db.expenses.filter((e) => e.paidTo === "Lightbox Rentals" && e.amount === 450000);
    play(db, 4);
    expect(lightbox()).toHaveLength(0);

    const which = openDecisions(db).find((d) => d.title.startsWith("Which client"))!;
    answerDecision(db, which.id, "p-urban", AT);

    expect(lightbox()).toHaveLength(1);
    expect(lightbox()[0].projectId).toBe("p-urban");
  });

  it("keeps it as a studio cost when the owner says no client", () => {
    const db = fresh();
    play(db, 4);
    const which = openDecisions(db).find((d) => d.title.startsWith("Which client"))!;
    answerDecision(db, which.id, "none", AT);
    expect(db.expenses.filter((e) => e.paidTo === "Lightbox Rentals" && e.amount === 450000)).toHaveLength(0);
    expect(db.agent.log[0].what).toContain("studio cost");
  });
});

describe("beat 6: the morning update is a briefing, not a feed", () => {
  it("writes one morning message to the chat", () => {
    const db = fresh();
    play(db, 6);
    const update = morningUpdate(db);
    expect(update?.from).toBe("inhalt");
    expect(update?.text.length).toBeGreaterThan(40);
  });
});

describe("beats 7, 11 and 12: nothing a client reads leaves without a tap", () => {
  it("leaves every client draft waiting", () => {
    const db = fresh();
    play(db, 12);
    const drafts = waitingDrafts(db);
    expect(drafts.length).toBeGreaterThanOrEqual(3);
    expect(drafts.every((d) => d.state === "waiting")).toBe(true);
    expect(db.agent.log.some((l) => l.what.startsWith("Sent:"))).toBe(false);
  });

  it("sends one only when the owner taps send, and answers its decision with it", () => {
    const db = fresh();
    play(db, 7);
    const draft = waitingDrafts(db).find((d) => d.kind === "approval")!;
    const linked = openDecisions(db).find((d) => d.draftId === draft.id);

    sendDraft(db, draft.id, AT);

    expect(db.agent.drafts.find((d) => d.id === draft.id)?.state).toBe("sent");
    expect(db.agent.log[0].what).toContain("Sent:");
    if (linked) expect(openDecisions(db).some((d) => d.id === linked.id)).toBe(false);
  });

  it("records a discard as a correction, not a send", () => {
    const db = fresh();
    play(db, 7);
    const draft = waitingDrafts(db)[0];
    discardDraft(db, draft.id, AT);
    expect(db.agent.drafts.find((d) => d.id === draft.id)?.state).toBe("discarded");
    expect(db.agent.log[0].how).toBe("corrected");
  });

  it("will not send the same draft twice", () => {
    const db = fresh();
    play(db, 7);
    const draft = waitingDrafts(db)[0];
    sendDraft(db, draft.id, AT);
    const logLength = db.agent.log.length;
    sendDraft(db, draft.id, AT);
    expect(db.agent.log).toHaveLength(logLength);
  });
});

describe("beat 8: an editor falls sick and the work moves", () => {
  it("reassigns the video, writes a handover and learns who took it", () => {
    const db = fresh();
    play(db, 8);
    const move = openDecisions(db).find((d) => d.title.startsWith("Move video 5"))!;
    const option = move.options.find((o) => o.id.startsWith("m-"))!;

    answerDecision(db, move.id, option.id, AT);

    const deliverable = db.deliverables.find((d) => d.id === "d-up-5");
    expect(deliverable?.ownerId).toBe(option.id);
    expect(db.agent.reassigned?.from).toBe("Neha Iyer");
    expect(db.agent.facts.some((f) => f.text.includes("Took over promo video 5"))).toBe(true);
  });
});

describe("beat 9: a camera promised twice", () => {
  it("records the owner's choice as a fact about the gear", () => {
    const db = fresh();
    play(db, 9);
    const clash = openDecisions(db).find((d) => d.title.startsWith("Vikram wants"))!;
    answerDecision(db, clash.id, "lend", AT);
    expect(db.agent.facts.find((f) => f.subject.includes("FX3"))?.text).toContain("lent to Vikram");
    expect(db.agent.overruled).toContain("fx3-friday");
  });
});

describe("the owner's rules hold", () => {
  it("never lets money run on its own", () => {
    const db = fresh();
    expect(db.agent.autonomy.money).toBe("never");
    expect(db.agent.autonomy.clientMessage).toBe("ask");
  });

  it("sends call times itself only while that is allowed", () => {
    const auto = fresh();
    play(auto, 10);
    expect(openDecisions(auto).some((d) => d.title.startsWith("Send tomorrow"))).toBe(false);
    expect(auto.agent.log.some((l) => l.what.includes("call time") && l.how === "auto")).toBe(true);

    const asked = fresh();
    asked.agent.autonomy.callTimes = "ask";
    play(asked, 10);
    expect(openDecisions(asked).some((d) => d.title.startsWith("Send tomorrow"))).toBe(true);
  });
});

describe("beat 13: the month closes", () => {
  it("builds a statement and waits before sharing it", () => {
    const db = fresh();
    play(db, 13);
    const statement = db.agent.chat.find((c) => c.kind === "statement");
    expect(statement?.text).toContain("December statement");
    const share = openDecisions(db).find((d) => d.title.startsWith("Share Urban Plant"))!;
    expect(share).toBeDefined();

    answerDecision(db, share.id, "review", AT);
    expect(db.agent.chat.at(-1)?.text).toContain("Shared");
  });
});

describe("every beat leaves a trace the owner can read", () => {
  it("writes a log entry with a reason for each of the thirteen", () => {
    const db = fresh();
    play(db, 13);
    expect(db.agent.log.length).toBeGreaterThanOrEqual(8);
    expect(db.agent.log.every((l) => l.what && l.why && l.at)).toBe(true);
    expect(db.agent.log.every((l) => ["auto", "approved", "asked", "corrected", "manual"].includes(l.how))).toBe(true);
  });

  it("traces every fact it learned to a time, and most to a message", () => {
    const db = fresh();
    play(db, 13);
    expect(db.agent.facts.every((f) => f.learnedAt && f.subject)).toBe(true);
    expect(db.agent.facts.some((f) => f.sourceId)).toBe(true);
  });
});
